// ============================================================================
// O DESPACHO — quantos handlers correm juntos, e o que precisa correr em ordem.
// ============================================================================
// Um App atende muitos servidores ao mesmo tempo, e o desenho anterior era
// "dispara e esquece": o laço de leitura chamava o handler, e um handler
// assíncrono simplesmente saía correndo. Isso resolve metade do problema (um
// handler lento não trava os outros) e cria a outra: mil eventos em rajada
// viram mil handlers em voo, mil chamadas REST em voo e nenhum jeito de o SDK
// dizer ao servidor "estou atrasado".
//
// Aqui há UMA fila por CHAVE, e nunca uma fila global:
//
//   `ordem: "none"`     — cada evento ganha uma chave própria, então nada
//                         espera nada. É o padrão, e é o comportamento antigo
//                         com teto;
//   `ordem: "channel"`  — a chave é o canal do evento. Dois eventos do MESMO
//                         canal correm em ordem; canais diferentes correm em
//                         paralelo, e servidores diferentes nem se enxergam.
//
// A GRANULARIDADE É O CANAL de propósito. Uma fila por App serializaria
// trinta servidores por causa de um handler lento em um deles, que é
// exatamente o gargalo global que não se quer.
//
// O TETO DE CONCORRÊNCIA é a memória: sem ele, uma rajada guarda todos os
// eventos como closures vivas e o processo cresce até morrer. Zero desliga o
// teto, para quem tiver medido que precisa.
//
// ----------------------------------------------------------------------------
// A FILA É POR CHAVE; A CONTRAPRESSÃO É GLOBAL — e tem de ser
// ----------------------------------------------------------------------------
// `pressao()` conta os pendentes do DESPACHANTE INTEIRO, não os da chave. A
// consequência é real e precisa estar escrita: em `ordem: "channel"`, um canal
// travado enche a fila e o SDK para de ler o fluxo — o que atrasa canais e
// servidores que não têm nada com aquilo.
//
// Isso não é descuido, e um teto POR CHAVE não consertaria: existe UM socket, e
// não há como parar de ler só um canal dele. O que a contrapressão protege é a
// memória do processo, que também é uma só — com teto por chave, mil canais a
// cinco eventos guardariam cinco mil closures vivas e o teto não teria contido
// nada.
//
// A régua honesta, então, é esta: a FILA é por chave (um canal lento não faz
// outro canal ESPERAR pela vez dele) e a CONTRAPRESSÃO é do processo (um canal
// parado para tudo, porque parar de ler é tudo o que existe). Quando o aviso de
// transbordo aparecer, o conserto é o handler — nunca o teto.
export class Despachante {
    opcoes;
    filas = new Map();
    aguardando = [];
    naFila = new Set();
    ativas = new Set();
    rodando = 0;
    pendentesAgora = 0;
    bombeando = false;
    avisou = false;
    esperandoVaga = [];
    abortado = false;
    proximaChave = 0;
    constructor(opcoes) {
        this.opcoes = opcoes;
    }
    /** Enfileirados mais em voo. É o número que `pressao()` compara com a fila. */
    get pendentes() {
        return this.pendentesAgora;
    }
    get emVoo() {
        return this.rodando;
    }
    /**
     * Põe um gesto para correr.
     *
     * `chaveDeOrdem` é o canal do evento, ou `null` quando ele não tem canal.
     * Sem chave — ou com `ordem: "none"` — o gesto ganha uma chave só dele, e
     * então nada o espera.
     *
     * Com vaga livre, o gesto roda AGORA, na mesma volta síncrona: a entrega
     * imediata é contrato desta casa (quem publica um evento e confere na linha
     * seguinte não deveria precisar de um `await` inventado), e a assincronia
     * aparece só quando o teto ou a ordem obrigam.
     */
    despachar(chaveDeOrdem, gesto) {
        const chave = this.opcoes.ordem === "channel" && chaveDeOrdem !== null
            ? `c:${chaveDeOrdem}`
            : `u:${(this.proximaChave += 1)}`;
        const fila = this.filas.get(chave);
        if (fila)
            fila.push(gesto);
        else
            this.filas.set(chave, [gesto]);
        this.pendentesAgora += 1;
        this.enfileirarChave(chave);
        // O MESMO degrau de `pressao()` (`>=`, e não `>`): com os dois desalinhados,
        // a fila que bloqueia exatamente no limite nunca avisava — o bot ficava
        // "lento" e o log não dizia que quem o segurava era ele mesmo.
        if (this.opcoes.fila > 0 &&
            this.pendentesAgora >= this.opcoes.fila &&
            !this.avisou) {
            this.avisou = true;
            this.opcoes.aoTransbordar?.(this.pendentesAgora);
        }
        this.bombear();
    }
    /**
     * `null` quando há folga; uma promessa quando quem lê precisa esperar.
     *
     * Quem chama é o laço do gateway, entre um pedaço do corpo e o seguinte:
     * parar de ler é o que faz a janela TCP fechar e o Trivo segurar o resto —
     * a contrapressão de verdade, e não um contador que só observa o problema.
     */
    pressao() {
        if (this.abortado)
            return null;
        if (this.opcoes.fila <= 0 || this.pendentesAgora < this.opcoes.fila)
            return null;
        return new Promise((resolver) => {
            this.esperandoVaga.push(resolver);
        });
    }
    /**
     * O bot está desligando: solta quem espera vaga e não segura mais ninguém.
     *
     * Sem isto, `disconnect()` NUNCA RESOLVIA no caso que a contrapressão existe
     * para tratar: com a fila cheia e um handler que não termina, quem lê o fluxo
     * ficava parado num `await` que dependia de o handler acabar — e `parar()`
     * espera o laço de leitura. O desligamento não pode depender do código de
     * quem integra ter terminado.
     *
     * Os handlers em voo NÃO são cancelados: eles são código de terceiro, e matá-
     * los no meio seria pior que deixá-los acabar sozinhos. O que morre aqui é a
     * espera do LEITOR.
     */
    abortar() {
        this.abortado = true;
        const esperando = this.esperandoVaga;
        this.esperandoVaga = [];
        for (const resolver of esperando)
            resolver();
    }
    enfileirarChave(chave) {
        if (this.ativas.has(chave) || this.naFila.has(chave))
            return;
        this.naFila.add(chave);
        this.aguardando.push(chave);
    }
    bombear() {
        // O reentrante é no-op de propósito: um gesto SÍNCRONO termina dentro do
        // laço abaixo e chamaria `bombear` de novo, empilhando uma volta de pilha
        // por evento. O laço de fora já reavalia as condições.
        if (this.bombeando)
            return;
        this.bombeando = true;
        try {
            while ((this.opcoes.concorrencia <= 0 || this.rodando < this.opcoes.concorrencia) &&
                this.aguardando.length > 0) {
                const chave = this.aguardando.shift();
                this.naFila.delete(chave);
                const fila = this.filas.get(chave);
                if (!fila || fila.length === 0) {
                    this.filas.delete(chave);
                    continue;
                }
                const gesto = fila.shift();
                if (fila.length === 0)
                    this.filas.delete(chave);
                this.ativas.add(chave);
                this.rodando += 1;
                this.rodar(chave, gesto);
            }
        }
        finally {
            this.bombeando = false;
        }
    }
    rodar(chave, gesto) {
        let terminado = false;
        const terminou = () => {
            if (terminado)
                return;
            terminado = true;
            this.rodando -= 1;
            this.pendentesAgora -= 1;
            this.ativas.delete(chave);
            // A chave volta para o FIM da fila, e não para a frente: um canal
            // barulhento não pode monopolizar as vagas dos outros.
            if (this.filas.has(chave))
                this.enfileirarChave(chave);
            this.liberar();
            this.bombear();
        };
        let resultado;
        try {
            resultado = gesto();
        }
        catch {
            // Quem passou o gesto já o embrulhou com o próprio relato de erro; aqui
            // só resta devolver a vaga.
            terminou();
            return;
        }
        if (resultado instanceof Promise) {
            void resultado.then(terminou, terminou);
            return;
        }
        terminou();
    }
    liberar() {
        if (this.opcoes.fila > 0 && this.pendentesAgora >= this.opcoes.fila)
            return;
        // O rearme do aviso vem ANTES da saída por "ninguém esperando": preso ao
        // ramo de baixo, uma fila que encheu e esvaziou sem nenhum leitor bloqueado
        // ficava avisada para sempre, e o transbordo seguinte era silencioso.
        this.avisou = false;
        if (this.esperandoVaga.length === 0)
            return;
        const esperando = this.esperandoVaga;
        this.esperandoVaga = [];
        for (const resolver of esperando)
            resolver();
    }
}
/**
 * O canal do evento — a chave da ordem, e NADA além disso.
 *
 * Ela é parente do `canalDoEvento` do core, mas não é o funil: aqui um palpite
 * errado só muda quem espera por quem, nunca quem recebe o quê. É por isso que
 * ela pode viver no SDK sem virar segunda verdade sobre visibilidade.
 */
export function canalParaOrdem(evento) {
    const bruto = evento;
    if (typeof bruto.channelId === "string")
        return bruto.channelId;
    if (typeof bruto.channel?.publicId === "string")
        return bruto.channel.publicId;
    if (typeof bruto.message?.channelId === "string")
        return bruto.message.channelId;
    if (typeof bruto.interaction?.channelId === "string")
        return bruto.interaction.channelId;
    return null;
}
