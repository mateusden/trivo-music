import { emoji } from "./conteudo/componentes.js";
import { resolverConfiguracao } from "./configuracao.js";
import { TrivoContext, enderecoDoEvento } from "./contexto.js";
import { ConexaoDoGateway } from "./gateway/conexao.js";
import { INTENT_DOS_DERIVADOS, } from "./gateway/eventos.js";
import { Despachante, canalParaOrdem } from "./despacho.js";
import { TrivoInteraction } from "./interacoes/interacao.js";
import { TrivoRest } from "./rest/cliente.js";
import { Transporte } from "./rest/transporte.js";
import { AppVoice } from "./voz/voz.js";
export class TrivoApp {
    /** O Application ID, lido do próprio token — ele viaja no prefixo. */
    applicationId;
    rest;
    /**
     * As duas formas de citar um emoji, e a sintaxe de texto dele.
     *
     * **Não há leitura de rede aqui, e a ausência é honesta:** o Trivo não tem
     * rota de emoji para ator App — subir, renomear e apagar são gestos de gente,
     * e listar o acervo da casa pede sessão. Um `emojis.list()` que respondesse
     * sempre `MISSING_CREDENTIAL` seria uma promessa que a primeira pessoa a
     * chamá-la descobriria ser falsa. O que um App precisa é CITAR o emoji, e é
     * isto: o id público vem do evento, da mensagem ou da configuração dele.
     */
    emojis = emoji;
    /**
     * A voz: entrar num canal de voz de servidor, ouvir e falar — com E2EE de
     * verdade (fatia M9).
     *
     * Ela existe SEMPRE, e carregar o `@livekit/rtc-node` acontece no primeiro
     * `join()`: o pacote traz binário nativo de dezenas de megabytes, e um App
     * que só manda mensagem não pode pagar por ele. Quem entra em voz instala o
     * pacote no projeto dele; quem não entra nem fica sabendo que ele existe.
     */
    voice;
    ouvintes = new Map();
    ouvintesDeStatus = new Set();
    ouvintesDeErro = new Set();
    ouvintesDeInteracao = new Set();
    /** Os roteadores de `command`, `component`, `modal` e `autocomplete`. */
    rotas = [];
    conexao;
    /**
     * QUEM DECIDE quantos handlers correm juntos e o que corre em ordem.
     *
     * A entrega nunca foi serial — o laço de leitura chamava o handler e seguia
     * em frente —, e continua não sendo. O que mudou é que agora existe teto,
     * fila e a possibilidade de pedir ordem POR CANAL, que é a granularidade
     * mínima: um handler lento num servidor não pode segurar outro servidor.
     */
    despacho;
    /**
     * A última abertura, guardada — e é o que faz `on("ready", …)` funcionar
     * DEPOIS de `await connect()`.
     *
     * A entrega de `ready` é síncrona e acontece antes de o `await` retomar, então
     * quem registrasse o ouvinte na linha seguinte ficava em silêncio para sempre.
     * Inverter as duas linhas é gesto natural, e o silêncio não teria como ser
     * diagnosticado. Guardar o quadro e reentregá-lo ao ouvinte tardio custa uma
     * referência.
     */
    ultimaAbertura = null;
    estado = "closed";
    /**
     * Quem está esperando `connect()` resolver.
     *
     * LISTA, e não um par de referências: com um par, um segundo `connect()`
     * antes de o primeiro abrir sobrescrevia o resolvedor do primeiro e a
     * promessa dele ficava pendurada para sempre — o `await` que nunca volta, e
     * sem uma linha de log para explicá-lo.
     */
    esperandoAbertura = [];
    constructor(opcoes = {}) {
        const config = resolverConfiguracao(opcoes);
        this.applicationId = config.applicationId;
        const transporte = new Transporte(config);
        this.rest = new TrivoRest(transporte);
        this.voice = new AppVoice(transporte, opcoes.voice ?? {});
        this.despacho = new Despachante({
            concorrencia: config.handlerConcurrency,
            ordem: config.eventOrdering,
            fila: config.eventQueueLimit,
            aoTransbordar: (pendentes) => {
                // Silêncio aqui custaria a tarde de quem integra: o bot fica "lento" e
                // não há nada no log dizendo que quem o segura é ele mesmo.
                console.warn(`[trivo] ${pendentes} eventos pendentes — o SDK parou de ler o gateway até os seus handlers acompanharem.`);
            },
        });
        this.conexao = new ConexaoDoGateway({
            config,
            intents: config.intents,
            aoEvento: (evento) => this.distribuir(evento),
            aoStatus: (status) => this.anunciar(status),
            aoRespirar: () => this.despacho.pressao(),
        });
    }
    get state() {
        return this.estado;
    }
    /**
     * Quantos eventos ainda não terminaram de ser processados — enfileirados mais
     * em voo. É o número que a fila de contrapressão compara, e o que um bot com
     * métrica própria quer exportar.
     */
    get pendingEvents() {
        return this.despacho.pendentes;
    }
    /**
     * Assina um tipo de evento. Devolve a função que desassina.
     *
     * Só compila com tipo que um App de fato recebe: `dm_message_create`,
     * `presence_update` e os outros endereçados a CONTA são recusados pelo
     * compilador, porque registrar ouvinte para o que o funil nunca entrega é um
     * bug que só aparece como silêncio.
     */
    on(tipo, ouvinte) {
        const conjunto = this.ouvintes.get(tipo) ?? new Set();
        conjunto.add(ouvinte);
        this.ouvintes.set(tipo, conjunto);
        // `ready` alcança quem chegou tarde — ver `ultimaAbertura`. Num microtask,
        // para o ouvinte nunca ser chamado antes de `on()` devolver.
        if (tipo === "ready" && this.ultimaAbertura !== null) {
            const abertura = this.ultimaAbertura;
            queueMicrotask(() => {
                if (conjunto.has(ouvinte)) {
                    this.chamar(() => ouvinte(abertura, this.contexto(abertura)), "ready");
                }
            });
        }
        return () => {
            conjunto.delete(ouvinte);
        };
    }
    /** O contexto de um evento — o App mais o lugar onde a coisa aconteceu. */
    contexto(evento) {
        return new TrivoContext(this, typeof evento === "object" && evento !== null
            ? enderecoDoEvento(evento)
            : {});
    }
    /** O ciclo de vida da conexão. Sem ouvinte, uma desistência vira `console.error`. */
    onStatus(ouvinte) {
        this.ouvintesDeStatus.add(ouvinte);
        return () => this.ouvintesDeStatus.delete(ouvinte);
    }
    /**
     * O seu handler lançou. Sem ouvinte, vira `console.error` — nunca silêncio, e
     * nunca a queda da conexão: um erro no seu código não pode desligar o bot.
     */
    onError(ouvinte) {
        this.ouvintesDeErro.add(ouvinte);
        return () => this.ouvintesDeErro.delete(ouvinte);
    }
    /**
     * Alguém acionou algo deste App, e o objeto já vem com `reply`, `defer`,
     * `decline`, `deferredReply` e `followUp`.
     *
     * É o caminho do GATEWAY. Quem recebe interação pelo endpoint HTTP verifica a
     * assinatura e monta o mesmo objeto com `app.interaction(...)`.
     */
    onInteraction(ouvinte) {
        this.ouvintesDeInteracao.add(ouvinte);
        return () => this.ouvintesDeInteracao.delete(ouvinte);
    }
    command(alvo, gesto) {
        const nome = typeof alvo === "string" ? alvo : alvo.name;
        return this.rotear((interacao) => {
            if (interacao.type === "autocomplete")
                return false;
            const comando = interacao.command;
            if (comando === null)
                return false;
            return nome.includes(" ") ? comando.path === nome : comando.name === nome;
        }, gesto);
    }
    /**
     * Um handler para um botão ou uma seleção, pelo id do componente.
     *
     * String casa exato; expressão regular casa o padrão, que é como se trata o
     * id que carrega dado (`cargo:12345`). O id é ROTEAMENTO e nunca
     * autorização: ele voltou do cliente, e quem prova de quem o botão é é a
     * mensagem — o Trivo já conferiu isso antes de a interação chegar aqui.
     */
    component(alvo, gesto) {
        return this.rotear((interacao) => {
            const id = interacao.componentId;
            if (id === null)
                return false;
            return typeof alvo === "string" ? id === alvo : alvo.test(id);
        }, gesto);
    }
    /**
     * Um handler para um BOTÃO, pelo id.
     *
     * É `component` com um filtro a mais, e não um segundo roteador: a pergunta
     * "quem apertou este id?" e a pergunta "quem apertou este BOTÃO?" são
     * diferentes, e a segunda é a que quase todo painel faz. Quem escreve
     * `onButton("entrar", …)` não precisa conferir, dentro do handler, se o que
     * chegou era uma lista com o mesmo id.
     */
    onButton(alvo, gesto) {
        return this.porComponente("button", alvo, gesto);
    }
    /** Um handler para uma LISTA DE SELEÇÃO, pelo id. O escolhido está em `values`. */
    onSelect(alvo, gesto) {
        return this.porComponente("select", alvo, gesto);
    }
    porComponente(tipo, alvo, gesto) {
        return this.rotear((interacao) => {
            if (interacao.componentType !== tipo)
                return false;
            const id = interacao.componentId;
            if (id === null)
                return false;
            return typeof alvo === "string" ? id === alvo : alvo.test(id);
        }, gesto);
    }
    /** Um handler para o ENVIO de um formulário, pelo id do modal. */
    modal(alvo, gesto) {
        return this.rotear((interacao) => {
            if (interacao.type !== "form")
                return false;
            const id = interacao.modalId;
            if (id === null)
                return false;
            return typeof alvo === "string" ? id === alvo : alvo.test(id);
        }, gesto);
    }
    autocomplete(alvo, gesto) {
        const nome = typeof alvo === "string" ? alvo : alvo.name;
        return this.rotear((interacao) => {
            if (interacao.type !== "autocomplete")
                return false;
            const comando = interacao.command;
            if (comando === null)
                return false;
            return nome.includes(" ") ? comando.path === nome : comando.name === nome;
        }, gesto);
    }
    onCommand(alvo, gesto) {
        return this.command(alvo, gesto);
    }
    /** O mesmo que `modal`. */
    onModal(alvo, gesto) {
        return this.modal(alvo, gesto);
    }
    onAutocomplete(alvo, gesto) {
        return this.autocomplete(alvo, gesto);
    }
    rotear(casa, gesto) {
        const rota = { casa, gesto };
        this.rotas.push(rota);
        return () => {
            const posicao = this.rotas.indexOf(rota);
            if (posicao >= 0)
                this.rotas.splice(posicao, 1);
        };
    }
    /** O objeto de resposta a partir de um payload já verificado (caminho HTTP). */
    interaction(payload) {
        return new TrivoInteraction(payload, this);
    }
    /**
     * Entrega uma interação aos roteadores e ao `onInteraction`, e diz se alguém
     * a pegou.
     *
     * É o mesmo despacho dos dois caminhos de entrega: o gateway a chama sozinho,
     * e quem recebe por POST assinado a chama depois de verificar a assinatura —
     * sem isso, o App que troca de caminho de entrega reescreveria o roteamento
     * inteiro, que é justamente o que ter um objeto só existe para evitar.
     */
    dispatchInteraction(interacao) {
        const ctx = interacao.ctx;
        let roteada = false;
        for (const rota of [...this.rotas]) {
            if (!rota.casa(interacao))
                continue;
            roteada = true;
            this.chamar(() => rota.gesto(interacao, ctx), "interaction", ctx.channelId);
        }
        if (roteada)
            return true;
        if (this.ouvintesDeInteracao.size === 0) {
            // Silêncio aqui é o pior desfecho possível: do outro lado alguém clicou e
            // vai ficar olhando o marcador girar até o prazo vencer, sem uma linha
            // no log dizendo que a interação chegou e ninguém a quis.
            //
            // Quem ouve o evento CRU não é avisado: ele optou por tratar a interação
            // por fora do despacho, e um aviso ali seria ruído em toda entrega.
            if (!this.ouvintes.get("interaction_create")?.size) {
                console.warn(`[trivo] nenhuma rota casou a interação ${interacao.type}${interacao.command ? ` de /${interacao.command.path}` : ""} — ninguém vai responder a quem acionou.`);
            }
            return false;
        }
        for (const ouvinte of [...this.ouvintesDeInteracao]) {
            this.chamar(() => ouvinte(interacao, ctx), "interaction_create", ctx.channelId);
        }
        return true;
    }
    /**
     * Abre o gateway e resolve quando a conexão está DE PÉ.
     *
     * Rejeita se o Trivo recusar de um jeito que tentar de novo não conserta —
     * credencial inválida, intent que não existe, endereço errado. Enquanto for
     * problema passageiro, o SDK segue tentando e esta promessa segue pendente;
     * o que conta o que está acontecendo nesse meio-tempo é `onStatus`.
     */
    connect() {
        this.avisarIntentFaltando();
        if (this.estado === "open")
            return Promise.resolve();
        const pronto = new Promise((resolver, rejeitar) => {
            this.esperandoAbertura.push({ resolver, rejeitar });
        });
        this.conexao.iniciar();
        return pronto;
    }
    /** Fecha o gateway e para de tentar. As chamadas REST continuam valendo. */
    async disconnect() {
        // Um `connect()` ainda pendente precisa de desfecho: deixá-lo pendurado
        // para sempre seria o `await` que nunca volta, e quem desligou não tem como
        // adivinhar que a promessa anterior ficou órfã.
        this.desfecharEspera(new Error("disconnect() foi chamado antes de o gateway abrir."));
        // O DESPACHO SOLTA O LEITOR ANTES de a conexão parar. `parar()` espera o
        // laço de leitura, e o laço pode estar bloqueado na contrapressão — que só
        // afrouxa quando um handler termina. Desligar não pode depender disso.
        this.despacho.abortar();
        await this.conexao.parar();
    }
    // --------------------------------------------------------------------------
    // O miolo
    // --------------------------------------------------------------------------
    anunciar(status) {
        this.estado = status.state;
        // A abertura guardada vale enquanto a conexão está aberta. Limpá-la aqui, e
        // não num ramo de `connection_close`: aquele quadro sai do laço de leitura
        // antes de virar evento, e o ramo seria código morto.
        if (status.state !== "open")
            this.ultimaAbertura = null;
        if (status.state === "open")
            this.desfecharEspera(null);
        if (status.state === "closed" && !status.willReconnect) {
            this.desfecharEspera(new Error(status.message ?? "O gateway do Trivo recusou a conexão e não vai tentar de novo."));
        }
        if (this.ouvintesDeStatus.size === 0) {
            // A desistência NÃO pode ser silenciosa: é o caso da credencial revogada,
            // e um bot que para de receber evento sem uma linha no log é a pior
            // versão desse problema. Desligar de propósito, ao contrário, não é
            // incidente — e um SDK que gritasse em todo `disconnect()` ensinaria a
            // ignorar justamente a linha que importa.
            if (status.state === "closed" && !status.willReconnect && !status.requested) {
                console.error(`[trivo] gateway encerrado sem reconexão${status.closeCode ? ` (${status.closeCode})` : ""}: ${status.message ?? "sem motivo declarado"}`);
            }
            return;
        }
        for (const ouvinte of [...this.ouvintesDeStatus]) {
            try {
                ouvinte(status);
            }
            catch (erro) {
                this.relatar(erro, "onStatus");
            }
        }
    }
    /** Resolve (ou rejeita) TODO `connect()` pendente, e esvazia a lista. */
    desfecharEspera(erro) {
        if (this.esperandoAbertura.length === 0)
            return;
        const esperando = this.esperandoAbertura.splice(0, this.esperandoAbertura.length);
        for (const cada of esperando) {
            if (erro === null)
                cada.resolver();
            else
                cada.rejeitar(erro);
        }
    }
    distribuir(evento) {
        // A chave da ORDEM é a mesma para o evento inteiro — o derivado de reação,
        // o `ready` e a interação incluídos —, senão dois handlers do mesmo canal
        // sairiam em ordens diferentes conforme o tipo que os trouxe.
        const canal = canalParaOrdem(evento);
        // UM contexto por evento, e não um por ouvinte: é ele que guarda o retrato
        // do servidor, e um por ouvinte faria três handlers do mesmo evento
        // pedirem o mesmo retrato três vezes.
        const ctx = this.contexto(evento);
        this.entregar(evento.type, evento, canal, ctx);
        // Os derivados saem DEPOIS do evento do protocolo: quem ouve os dois vê
        // primeiro o que aconteceu no fio e depois a leitura que o SDK faz dele.
        if (evento.type === "reaction_update") {
            const derivado = evento["reacted"] === true ? "reaction_add" : "reaction_remove";
            this.entregar(derivado, evento, canal, ctx);
        }
        if (evento.type === "connection_open") {
            this.ultimaAbertura = evento;
            this.entregar("ready", evento, canal, ctx);
        }
        if (evento.type === "interaction_create") {
            const payload = evento["interaction"];
            if (typeof payload === "object" && payload !== null) {
                this.dispatchInteraction(this.interaction(payload));
            }
        }
    }
    entregar(tipo, evento, canal, ctx) {
        const conjunto = this.ouvintes.get(tipo);
        if (!conjunto)
            return;
        for (const ouvinte of [...conjunto]) {
            this.chamar(() => ouvinte(evento, ctx), tipo, canal);
        }
    }
    /**
     * Handler que lança nunca derruba a conexão — nem quando a falha aparece só
     * na promessa. Um `await` esquecido dentro do bot não pode calar o gateway.
     */
    chamar(gesto, evento, canal = null) {
        // O despacho precisa VER a promessa para saber quando a vaga volta, então o
        // erro é embrulhado aqui dentro e a promessa segue inteira para ele.
        this.despacho.despachar(canal, () => {
            try {
                const resultado = gesto();
                if (resultado instanceof Promise) {
                    return resultado.catch((erro) => this.relatar(erro, evento));
                }
                return resultado;
            }
            catch (erro) {
                this.relatar(erro, evento);
                return undefined;
            }
        });
    }
    relatar(erro, evento) {
        if (this.ouvintesDeErro.size === 0) {
            // Só a mensagem, nunca o objeto: o erro do handler é do dev, mas um
            // `console.error` de objeto cru é o molde que vaza token por engano.
            const mensagem = erro instanceof Error ? erro.message : String(erro);
            console.error(`[trivo] o handler de ${evento} lançou: ${mensagem}`);
            return;
        }
        for (const ouvinte of [...this.ouvintesDeErro]) {
            try {
                ouvinte(erro, { event: evento });
            }
            catch {
                // Ouvinte de erro que lança é o fim da linha: não há para onde relatar.
            }
        }
    }
    /**
     * O aviso que economiza uma tarde: ouvir `reaction_add` sem declarar a
     * família `reactions` é silêncio, e silêncio numa API de desenvolvedor custa
     * horas de quem está do outro lado sem log nenhum para olhar.
     */
    avisarIntentFaltando() {
        const declaradas = this.conexao.intentsDeclaradas;
        if (declaradas === undefined)
            return;
        // `onInteraction` também depende de intent, e não é derivado: quem registra
        // um handler de interação sem a família `interactions` recebe o mesmo
        // silêncio — e foi o que a página do primeiro App ensinou por um tempo.
        if ((this.ouvintesDeInteracao.size > 0 || this.rotas.length > 0) &&
            !declaradas.includes("interactions")) {
            console.warn(`[trivo] há um handler de interação, mas a intent "interactions" não foi declarada — ele nunca vai disparar.`);
        }
        for (const [derivado, familia] of Object.entries(INTENT_DOS_DERIVADOS)) {
            if (familia === null)
                continue;
            if (!this.ouvintes.get(derivado)?.size)
                continue;
            if (declaradas.includes(familia))
                continue;
            console.warn(`[trivo] há um ouvinte de ${derivado}, mas a intent "${familia}" não foi declarada — ele nunca vai disparar.`);
        }
    }
}
/** O ponto de partida. Sem argumento nenhum, lê `TRIVO_APP_TOKEN` e `TRIVO_BASE_URL`. */
export function createApp(opcoes = {}) {
    return new TrivoApp(opcoes);
}
/**
 * CRIA, REGISTRA E CONECTA — o App de pé em uma chamada.
 *
 * `createApp()` seguido de `connect()` continua valendo e é o caminho de quem
 * monta handlers ao longo do arquivo. Isto aqui é para o caso comum, e ele
 * resolve de quebra a armadilha da ordem: registrar handler DEPOIS de
 * `connect()` perde os eventos que chegarem no meio, e aqui não há meio.
 *
 * Os comandos são publicados ANTES da conexão de propósito: um comando que
 * aparece no compositor sem o App estar ouvindo é um clique que ninguém
 * responde.
 */
export async function start(opcoes = {}) {
    const { events, onInteraction, commands, pruneCommands, ...configuracao } = opcoes;
    const app = new TrivoApp(configuracao);
    for (const [tipo, gesto] of Object.entries(events ?? {})) {
        app.on(tipo, gesto);
    }
    if (onInteraction)
        app.onInteraction(onInteraction);
    if (commands && commands.length > 0) {
        await app.rest.putCommands({
            commands,
            ...(pruneCommands === undefined ? {} : { prune: pruneCommands }),
        });
    }
    await app.connect();
    return app;
}
