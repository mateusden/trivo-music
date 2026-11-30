import { lerCorpoDeErro } from "../erros.js";
import { CABECALHO_DA_VERSAO, VERSAO_ATUAL_DA_API, } from "../_core/interacoes/vocabulario.js";
import { atrasoDaTentativa, dormir, esperaPedidaPeloServidor, esperarOuAbortar, segundosPedidosPeloServidor, } from "../espera.js";
import { LeitorDeSse } from "./sse.js";
/**
 * Quantos tropeços seguidos a caixa aguenta antes de valer a pena reabrir.
 *
 * Três porque o tropeço tem custo baixo (uma ficha do balde de 90) e reabrir
 * tem custo alto (uma ficha do balde de 10). Passado isso, insistir vira teimar
 * com uma caixa que provavelmente já morreu do outro lado.
 */
const TROPECOS_ANTES_DE_REABRIR = 3;
/** O que o SDK reconecta sem perguntar: teto de ritmo e problema temporário. */
function recusaPassageira(status) {
    return status === 408 || status === 429 || status >= 500;
}
/**
 * Quanto tempo uma conexão precisa durar para contar como estável.
 *
 * Ela é a diferença entre "abriu" e "está de pé". Cinco segundos é mais que o
 * batimento de abertura e menos que o de manutenção (25 s do servidor): uma
 * conexão que passa daqui já trocou dado de verdade, e uma que cai antes é o
 * laço que o backoff existe para espaçar.
 */
const ESTAVEL_APOS_MS = 5_000;
export class ConexaoDoGateway {
    opcoes;
    parado = true;
    tentativa = 0;
    /**
     * O relógio que zera o backoff — armado na abertura, disparado só se a
     * conexão DURAR. Ver o bloco em `connection_open`.
     */
    zerarTentativa = null;
    ultimoEventoId;
    aborto;
    laco;
    /**
     * Quantas conexões seguidas ABRIRAM e não falaram — a assinatura de um proxy
     * que segura a resposta. Duas bastam para recuar: uma pode ser azar de rede.
     */
    aberturasMudas = 0;
    /** Já recuou para a caixa? Em `auto`, a volta ao fluxo custa reconectar. */
    naCaixa = false;
    /** A caixa aberta agora, para o `DELETE` de despedida devolver a vaga. */
    caixaAberta = null;
    constructor(opcoes) {
        this.opcoes = opcoes;
    }
    get conectado() {
        return !this.parado;
    }
    /** `undefined` = o parâmetro não vai, e o gateway entrega o conjunto padrão. */
    get intentsDeclaradas() {
        return this.opcoes.intents;
    }
    iniciar() {
        if (!this.parado)
            return;
        this.parado = false;
        this.tentativa = 0;
        this.laco = this.rodar();
    }
    async parar() {
        // O relógio de estabilidade morre com a conexão: um bot que está desligando
        // não deixa temporizador segurando nada, e um que reconecta rearma o dele.
        if (this.zerarTentativa !== null) {
            clearTimeout(this.zerarTentativa);
            this.zerarTentativa = null;
        }
        if (this.parado)
            return;
        this.parado = true;
        this.aborto?.abort();
        await this.laco?.catch(() => { });
        this.laco = undefined;
    }
    anunciar(state, extra) {
        this.opcoes.aoStatus({ requested: false, ...extra, state, attempt: this.tentativa });
    }
    /**
     * Zera o backoff SE a conexão durar — a régua dos dois transportes.
     *
     * Uma função e não duas cópias: o caminho de fluxo já tinha o agendamento e o
     * de caixa zerava na hora, e era a mesma frase escrita em um lugar só.
     */
    agendarEstabilidade() {
        if (this.zerarTentativa !== null)
            clearTimeout(this.zerarTentativa);
        this.zerarTentativa = setTimeout(() => {
            this.tentativa = 0;
            this.zerarTentativa = null;
        }, ESTAVEL_APOS_MS);
        if (typeof this.zerarTentativa.unref === "function")
            this.zerarTentativa.unref();
    }
    async rodar() {
        while (!this.parado) {
            this.anunciar(this.tentativa === 0 ? "connecting" : "reconnecting", { willReconnect: true });
            const desfecho = this.escolhaDaCaixa() ? await this.umaCaixa() : await this.umaConexao();
            if (desfecho.fim === "parado" || this.parado)
                break;
            if (desfecho.fim === "desistir") {
                this.parado = true;
                this.anunciar("closed", { ...desfecho.status, willReconnect: false });
                return;
            }
            const espera = desfecho.esperaMs ?? atrasoDaTentativa(this.tentativa, this.opcoes.config.maxRetryDelayMs);
            this.tentativa += 1;
            this.anunciar("reconnecting", { ...desfecho.status, willReconnect: true });
            await dormir(espera, this.aborto?.signal);
        }
        if (this.parado) {
            this.anunciar("closed", {
                willReconnect: false,
                requested: true,
                message: "Conexão encerrada a pedido de disconnect().",
            });
        }
    }
    /** O transporte desta volta: a opção manda, e `auto` recua quando precisa. */
    escolhaDaCaixa() {
        const modo = this.opcoes.config.transport;
        if (modo === "mailbox")
            return true;
        if (modo === "stream")
            return false;
        return this.naCaixa;
    }
    montarUrl() {
        const url = new URL(`${this.opcoes.config.baseUrl}/api/apps/eventos`);
        // Parâmetro AUSENTE e parâmetro VAZIO são coisas diferentes no gateway
        // (ausente = conjunto padrão; vazio = recusa que ensina), e o SDK preserva
        // a diferença em vez de escolher por quem integra.
        if (this.opcoes.intents !== undefined) {
            url.searchParams.set("intents", this.opcoes.intents.join(","));
        }
        return url.toString();
    }
    async umaConexao() {
        const aborto = new AbortController();
        this.aborto = aborto;
        let resposta;
        try {
            resposta = await this.opcoes.config.fetch(this.montarUrl(), {
                method: "GET",
                headers: {
                    authorization: `Bearer ${this.opcoes.config.token}`,
                    // A versão que este SDK foi escrito contra — a mesma razão do REST:
                    // um cliente publicado que não declara nada é promovido em silêncio
                    // no dia em que a versão atual mudar.
                    [CABECALHO_DA_VERSAO]: String(VERSAO_ATUAL_DA_API),
                    accept: "text/event-stream",
                    ...(this.ultimoEventoId === undefined
                        ? {}
                        : { "last-event-id": this.ultimoEventoId }),
                },
                signal: aborto.signal,
            });
        }
        catch (erro) {
            if (this.parado)
                return { fim: "parado" };
            return {
                fim: "reconectar",
                status: { message: "Não foi possível abrir o gateway.", willReconnect: true, cause: erro },
            };
        }
        if (!resposta.ok)
            return await this.recusaDaAbertura(resposta);
        if (!resposta.body) {
            return {
                fim: "reconectar",
                status: { message: "O gateway abriu sem corpo.", willReconnect: true },
            };
        }
        return this.consumirFluxo(resposta.body, aborto);
    }
    async consumirFluxo(corpo, aborto) {
        const leitor = corpo.getReader();
        const decodificador = new TextDecoder();
        const sse = new LeitorDeSse();
        let despedida = null;
        /**
         * Chegou ALGUM byte? É o que separa "a rede caiu" de "o proxy segurou a
         * resposta": no segundo caso o `GET` responde 200, o corpo abre, e nada
         * atravessa — nem o batimento, que existe justamente para atravessar.
         */
        let falou = false;
        // O VIGIA DO SILÊNCIO. Qualquer byte o adia — inclusive o comentário do
        // batimento, que é justamente o byte que existe para adiá-lo.
        let vigia;
        const rearmar = () => {
            if (vigia)
                clearTimeout(vigia);
            vigia = setTimeout(() => aborto.abort(), this.opcoes.config.gatewaySilenceMs);
            vigia.unref?.();
        };
        rearmar();
        try {
            for (;;) {
                const { done, value } = await leitor.read();
                if (done)
                    break;
                falou = true;
                rearmar();
                for (const quadro of sse.consumir(decodificador.decode(value, { stream: true }))) {
                    if (quadro.id !== undefined)
                        this.ultimoEventoId = quadro.id;
                    const lido = this.lerQuadro(quadro.data);
                    if (lido === null)
                        continue;
                    if (lido.type === "connection_close") {
                        despedida = this.despedida(lido);
                        aborto.abort();
                        break;
                    }
                    if (lido.type === "connection_open" || lido.type === "connection_resume") {
                        // ================================================================
                        // ABRIR NÃO É ESTABILIZAR — e zerar aqui fazia o backoff nunca
                        // crescer.
                        // ================================================================
                        // A contagem zerava no primeiro quadro, e não na resposta HTTP (um
                        // 200 que não entrega evento nenhum é o que o proxy bufferizando
                        // produz, e não é sucesso). Faltava a outra metade: num laço em que
                        // a conexão ABRE e cai logo depois — túnel cortando SSE, que é a
                        // razão de o caminho de caixa existir; a reconexão em massa de uma
                        // desinstalação —, o quadro de abertura CHEGA todas as vezes. O
                        // backoff ficava preso no primeiro degrau e o SDK abria umas
                        // sessenta vezes por minuto, estourando o balde de ritmo do
                        // servidor em dez segundos.
                        //
                        // Agora o zeramento é AGENDADO: ele só acontece se a conexão
                        // durar. Caiu antes disso, a próxima espera é a dobrada.
                        this.anunciar("open", { willReconnect: true });
                        this.agendarEstabilidade();
                    }
                    this.opcoes.aoEvento(lido);
                }
                if (despedida)
                    break;
                // O VIGIA DORME junto: enquanto somos NÓS que não lemos, silêncio no
                // corpo não é sinal de socket morto, e derrubar a conexão por causa da
                // própria contrapressão seria o laço que ela existe para evitar.
                const respiro = this.opcoes.aoRespirar?.();
                if (respiro) {
                    if (vigia)
                        clearTimeout(vigia);
                    // CONTRA O ABORTO, e não só contra o respiro: `parar()` aborta e
                    // depois ESPERA este laço. Um `await` que só termina quando o handler
                    // de quem integra termina fazia `disconnect()` nunca resolver — e o
                    // caso é exatamente o que a contrapressão trata (fila cheia, handler
                    // travado). O desligamento não pode depender do código de terceiro.
                    await esperarOuAbortar(respiro, aborto.signal);
                    if (this.parado || aborto.signal.aborted)
                        break;
                    rearmar();
                }
            }
        }
        catch (erro) {
            if (this.parado)
                return { fim: "parado" };
            if (despedida === null) {
                despedida = {
                    fim: "reconectar",
                    status: { message: "O fluxo do gateway caiu.", willReconnect: true, cause: erro },
                };
            }
        }
        finally {
            if (vigia)
                clearTimeout(vigia);
            await leitor.cancel().catch(() => { });
            // A CONTAGEM DO RECUO. Um fluxo que falou zera; um que abriu e ficou mudo
            // soma. Duas seguidas e o SDK passa a perguntar em vez de escutar.
            if (falou)
                this.aberturasMudas = 0;
            else if (this.opcoes.config.transport === "auto") {
                this.aberturasMudas += 1;
                if (this.aberturasMudas >= 2 && !this.naCaixa) {
                    this.naCaixa = true;
                    console.warn("[trivo] o fluxo de eventos abriu e não entregou nada duas vezes seguidas — recuando para a caixa (JSON). É o sintoma de um proxy que segura a resposta.");
                }
            }
        }
        if (this.parado)
            return { fim: "parado" };
        return (despedida ?? {
            fim: "reconectar",
            status: { message: "O gateway fechou sem se despedir.", willReconnect: true },
        });
    }
    // ==========================================================================
    // O RECUO EM JSON — a caixa (página Gateway da documentação do portal).
    // ==========================================================================
    // Alguns caminhos de rede seguram a resposta inteira antes de entregá-la, e um
    // fluxo aberto nunca flui. Para esses, a MESMA rota responde em JSON e o Trivo
    // guarda os eventos numa caixa do lado de lá; o SDK pergunta de tempos em
    // tempos, com o cursor `since` andando só para a frente.
    //
    // A caixa não é um segundo protocolo: são os mesmos eventos, na mesma ordem,
    // com o mesmo funil e as mesmas intents. O que muda é quem carrega o quadro.
    async umaCaixa() {
        const aborto = new AbortController();
        this.aborto = aborto;
        try {
            const abertura = await this.lerDaCaixa(null, 0, aborto);
            if (abertura.fim !== "seguir")
                return abertura.desfecho;
            this.caixaAberta = abertura.caixa;
            this.anunciar("open", { willReconnect: true });
            // ABRIR NÃO É ESTABILIZAR, aqui também. O zeramento na hora é o mesmo
            // defeito que o caminho de FLUXO já consertou: num laço em que a caixa
            // abre e a primeira leitura falha, a abertura acontece todas as vezes e o
            // backoff ficava preso no primeiro degrau — queimando o balde de
            // abertura, que é o de dez por minuto. Agendado, ele só vale se a conexão
            // durar; caiu antes, a próxima espera é a dobrada.
            this.agendarEstabilidade();
            let desde = abertura.proxima;
            let tropecos = 0;
            for (;;) {
                if (this.parado)
                    return { fim: "parado" };
                await dormir(this.opcoes.config.mailboxPollMs, aborto.signal);
                if (this.parado)
                    return { fim: "parado" };
                const volta = await this.lerDaCaixa(this.caixaAberta, desde, aborto);
                if (volta.fim === "seguir") {
                    tropecos = 0;
                    desde = volta.proxima;
                    continue;
                }
                if (volta.fim === "esperar") {
                    // ================================================================
                    // O 429 E O SOLUÇO DE REDE NÃO DERRUBAM A CAIXA.
                    // ================================================================
                    // Perguntar gasta do balde da caixa (90 por minuto); ABRIR gasta do
                    // balde de abertura, que é de dez. Reabrir a cada tropeço trocaria
                    // uma ficha barata por uma cara, e dez trancariam o App para fora.
                    tropecos += 1;
                    if (tropecos > TROPECOS_ANTES_DE_REABRIR)
                        return volta.desfecho;
                    await dormir(volta.esperaMs, aborto.signal);
                    continue;
                }
                return volta.desfecho;
            }
        }
        finally {
            // A vaga volta na despedida. Sem isto ela fica presa até o prazo da caixa,
            // e são duas por App — uma presa é metade do orçamento.
            await this.devolverACaixa();
        }
    }
    /**
     * Uma leitura da caixa. `caixa === null` abre uma nova.
     *
     * O 409 `MAILBOX_EXPIRED` não é erro de quem chama: é a caixa dizendo "abra
     * outra", e é o caminho normal de quem ficou parado tempo demais.
     */
    async lerDaCaixa(caixa, desde, aborto) {
        const url = new URL(this.montarUrl());
        url.searchParams.set("format", "json");
        if (caixa !== null) {
            url.searchParams.set("mailbox", caixa);
            url.searchParams.set("since", String(desde));
        }
        let resposta;
        try {
            resposta = await this.opcoes.config.fetch(url.toString(), {
                method: "GET",
                headers: {
                    authorization: `Bearer ${this.opcoes.config.token}`,
                    [CABECALHO_DA_VERSAO]: String(VERSAO_ATUAL_DA_API),
                    accept: "application/json",
                },
                signal: aborto.signal,
            });
        }
        catch (erro) {
            if (this.parado)
                return { fim: "sair", desfecho: { fim: "parado" } };
            const desfecho = {
                fim: "reconectar",
                status: { message: "A caixa do gateway não respondeu.", willReconnect: true, cause: erro },
            };
            // Numa LEITURA vale insistir na mesma caixa; na ABERTURA não há caixa em
            // que insistir, e o laço de fora já sabe esperar e tentar de novo.
            return caixa === null
                ? { fim: "sair", desfecho }
                : { fim: "esperar", esperaMs: this.opcoes.config.mailboxPollMs, desfecho };
        }
        if (resposta.status === 409) {
            // A caixa passou do ponto. Reabrir é o contrato, e não é falha: some do
            // meio o que ela já podou, e o SDK recomeça com um snapshot novo.
            this.caixaAberta = null;
            return {
                fim: "sair",
                desfecho: {
                    fim: "reconectar",
                    esperaMs: 0,
                    status: { message: "A caixa expirou; abrindo outra.", willReconnect: true },
                },
            };
        }
        if (!resposta.ok) {
            const desfecho = await this.recusaDaAbertura(resposta);
            // O 429 é o servidor dizendo quando voltar, e a caixa continua de pé: o
            // que ele recusou foi a pergunta, não a assinatura.
            if (caixa !== null && desfecho.fim === "reconectar" && recusaPassageira(resposta.status)) {
                return {
                    fim: "esperar",
                    esperaMs: desfecho.esperaMs ?? this.opcoes.config.mailboxPollMs,
                    desfecho,
                };
            }
            return { fim: "sair", desfecho };
        }
        const corpo = (await resposta.json().catch(() => null));
        if (corpo === null || typeof corpo.next !== "number") {
            return {
                fim: "sair",
                desfecho: {
                    fim: "reconectar",
                    status: { message: "A caixa respondeu um corpo que o SDK não entendeu.", willReconnect: true },
                },
            };
        }
        for (const evento of corpo.events ?? []) {
            const lido = this.lerQuadro(typeof evento === "string" ? evento : JSON.stringify(evento));
            if (lido !== null)
                this.opcoes.aoEvento(lido);
        }
        // A caixa respira como o fluxo: enquanto os handlers estão atrasados, a
        // próxima pergunta espera — perguntar de novo só encheria a memória mais
        // depressa, e ainda gastaria o balde da caixa para fazê-lo.
        // A mesma corrida do fluxo, pela mesma razão: `parar()` aborta e espera.
        const respiro = this.opcoes.aoRespirar?.();
        if (respiro)
            await esperarOuAbortar(respiro, aborto.signal);
        if (this.parado)
            return { fim: "sair", desfecho: { fim: "parado" } };
        const id = caixa ?? corpo.mailbox;
        if (id === undefined) {
            return {
                fim: "sair",
                desfecho: {
                    fim: "reconectar",
                    status: { message: "A caixa abriu sem id.", willReconnect: true },
                },
            };
        }
        return { fim: "seguir", caixa: id, proxima: corpo.next };
    }
    async devolverACaixa() {
        const id = this.caixaAberta;
        if (id === null)
            return;
        this.caixaAberta = null;
        const url = new URL(`${this.opcoes.config.baseUrl}/api/apps/eventos`);
        url.searchParams.set("mailbox", id);
        await this.opcoes.config
            .fetch(url.toString(), {
            method: "DELETE",
            headers: {
                authorization: `Bearer ${this.opcoes.config.token}`,
                [CABECALHO_DA_VERSAO]: String(VERSAO_ATUAL_DA_API),
            },
        })
            .catch(() => {
            // Devolver a vaga é cortesia: falhar aqui só faz a caixa morrer pelo
            // próprio prazo, e derrubar a despedida por causa disso seria pior.
        });
    }
    /**
     * A recusa da ABERTURA, e ela é a mesma nos dois transportes: o que decide
     * insistir ou desistir é o status HTTP, não por onde o evento ia chegar.
     */
    async recusaDaAbertura(resposta) {
        const corpo = await resposta.json().catch(() => null);
        const { code, message } = lerCorpoDeErro(corpo);
        if (!recusaPassageira(resposta.status)) {
            // 401 (credencial), 400 (`EMPTY_INTENTS`/`UNKNOWN_INTENT`), 404
            // (endereço errado): nenhum deles muda sozinho. Insistir seria bater
            // numa porta que só uma pessoa abre, e é exatamente o laço que este SDK
            // existe para ninguém precisar escrever.
            return {
                fim: "desistir",
                status: {
                    errorCode: code,
                    ...(message === null ? {} : { message }),
                    willReconnect: false,
                },
            };
        }
        // ====================================================================
        // O `Retry-After` NÃO É APARADO PELO TETO DE BACKOFF.
        // ====================================================================
        // O teto existe para a espera que o SDK INVENTA (dobrar sem limite faria
        // a sexta tentativa dormir meia hora e o bot parecer morto). O
        // `Retry-After` não é invenção: é o servidor dizendo quando a vaga volta,
        // e voltar antes é bater na porta fechada e gastar o balde de novo.
        //
        // Com o teto de 30 s aplicado aqui, um 429 de `Retry-After: 60` fazia o
        // SDK voltar aos 30 — ainda dentro da janela, levando outro 429 e
        // queimando mais uma abertura do balde de ritmo.
        // O ruído em cima do `Retry-After` é o que impede a tempestade: sem ele,
        // todo processo que levou 429 na mesma janela volta no mesmo milissegundo
        // e colhe o 429 seguinte junto. Só para cima — voltar antes do prazo seria
        // desobedecer o servidor.
        const retry = segundosPedidosPeloServidor(resposta.headers.get("retry-after"));
        const esperaMs = retry === undefined ? undefined : esperaPedidaPeloServidor(retry);
        return {
            fim: "reconectar",
            ...(esperaMs === undefined ? {} : { esperaMs }),
            status: {
                errorCode: code,
                ...(message === null ? {} : { message }),
                willReconnect: true,
            },
        };
    }
    lerQuadro(dado) {
        let lido;
        try {
            lido = JSON.parse(dado);
        }
        catch {
            return null;
        }
        if (typeof lido !== "object" || lido === null)
            return null;
        const tipo = lido.type;
        if (typeof tipo !== "string")
            return null;
        // ------------------------------------------------------------------------
        // O QUADRO VAI INTEIRO, e não passa por esquema.
        // ------------------------------------------------------------------------
        // Validar aqui com o zod do catálogo pareceria mais seguro e seria o
        // contrário: `z.object` DESCARTA campo desconhecido, e um SDK atrasado em
        // relação ao servidor apagaria em silêncio todo campo novo. O contrato da
        // casa é que, dentro de uma versão, nada é removido nem renomeado — só
        // acrescentado —, e é justamente o acréscimo que o filtro comeria. O tipo
        // vem do catálogo em tempo de compilação; em tempo de execução o objeto
        // chega como veio.
        return lido;
    }
    despedida(quadro) {
        const codigo = typeof quadro["code"] === "string" ? quadro["code"] : undefined;
        const frase = typeof quadro["message"] === "string" ? quadro["message"] : undefined;
        // `reconnect` AUSENTE ou torto vale como `true`, e a régua é a do servidor:
        // causa desconhecida nunca vira "pare de tentar", porque a reconexão diz a
        // verdade (401 se a credencial morreu, visão nova se ela vive). Só um
        // `false` explícito desiste.
        const reconectar = quadro["reconnect"] !== false;
        const status = {
            ...(codigo === undefined ? {} : { closeCode: codigo }),
            ...(frase === undefined ? {} : { message: frase }),
            willReconnect: reconectar,
        };
        return reconectar ? { fim: "reconectar", status } : { fim: "desistir", status };
    }
}
