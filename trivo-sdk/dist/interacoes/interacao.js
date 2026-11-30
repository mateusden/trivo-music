import { camposDeComponentes, modalParaEnvio, } from "../conteudo/validacao.js";
import { TrivoContext } from "../contexto.js";
import { rota } from "../rest/transporte.js";
import { CommandOptions } from "./opcoes.js";
export class TrivoInteraction {
    dono;
    id;
    type;
    serverId;
    channelId;
    /** Id público da CONTA que acionou. App não aciona interação. */
    userId;
    /** O que o cliente mandou. Nunca vá para log com isto: é entrada de gente. */
    data;
    expiresInMs;
    /** O prazo pelo relógio DAQUI, para log. A decisão continua sendo do servidor. */
    expiresAt;
    /**
     * ONDE isto aconteceu, e o que se pode fazer aqui.
     *
     * É o mesmo objeto que os handlers de evento recebem, e é ele que carrega a
     * `installationKey` — a chave por onde se guarda a configuração desta casa.
     */
    ctx;
    constructor(payload, dono) {
        this.dono = dono;
        this.id = payload.id;
        this.type = payload.type;
        this.serverId = payload.serverId;
        this.channelId = payload.channelId;
        this.userId = payload.userId;
        this.data = payload.data;
        this.expiresInMs = payload.expiresInMs;
        this.expiresAt = new Date(Date.now() + payload.expiresInMs);
        this.ctx = new TrivoContext(dono, {
            serverId: payload.serverId,
            channelId: payload.channelId,
            userId: payload.userId,
        });
    }
    get rest() {
        return this.dono.rest;
    }
    // --------------------------------------------------------------------------
    // O QUE VEIO — a carga, lida por nome em vez de por `as`
    // --------------------------------------------------------------------------
    // `data` continua cru e continua público: a carga muda com o tipo, o Trivo
    // não a congela, e um `z.object` aqui descartaria em silêncio todo campo que
    // uma versão mais nova do servidor acrescentasse. O que os acessores abaixo
    // fazem é ler dele os pedaços que TÊM forma estável, com o `undefined` no
    // lugar certo — em vez de espalhar `(interaction.data as …)` por todo bot.
    /** O comando acionado. `null` em componente e em formulário. */
    get command() {
        const bruto = this.data?.command;
        if (typeof bruto !== "object" || bruto === null)
            return null;
        const comando = bruto;
        if (typeof comando.publicId !== "string" || typeof comando.name !== "string")
            return null;
        return {
            publicId: comando.publicId,
            name: comando.name,
            path: typeof comando.path === "string" ? comando.path : comando.name,
        };
    }
    /** Os argumentos, por nome e por tipo. Vazio quando a interação não tem argumentos. */
    get options() {
        this.argumentos ??= new CommandOptions(this.data?.arguments);
        return this.argumentos;
    }
    argumentos;
    /** O id do componente apertado. `null` fora de uma interação de componente. */
    get componentId() {
        const bruto = this.data?.componentId;
        return typeof bruto === "string" ? bruto : null;
    }
    /**
     * O componente acionado foi um botão ou uma lista? `null` fora de uma
     * interação de componente.
     *
     * Ele vem do Trivo, e não de um palpite sobre `values`: uma lista com
     * `min: 0` de que ninguém escolheu nada chega com `values` vazio, igualzinho
     * a um botão. É este campo que faz `onButton` e `onSelect` serem rotas
     * diferentes em vez de duas leituras da mesma ambiguidade.
     */
    get componentType() {
        const bruto = this.data?.componentType;
        return bruto === "button" || bruto === "select" ? bruto : null;
    }
    /** O que foi escolhido numa lista de seleção. Vazio no botão. */
    get values() {
        const bruto = this.data?.values;
        return Array.isArray(bruto) ? bruto.filter((item) => typeof item === "string") : [];
    }
    /**
     * A mensagem que carrega o componente apertado. `null` num comando, num
     * autocompletar e num formulário aberto fora de um botão.
     *
     * Ela é o alvo de `update()` — mas quem decide o alvo é o Trivo, pela
     * interação, e nunca um id que o App mande: este acessor existe para o App
     * poder EDITAR a mensagem depois, pela rota de edição, quando o prazo da
     * interação já passou.
     */
    get messageId() {
        const bruto = this.data?.messageId;
        return typeof bruto === "string" ? bruto : null;
    }
    /** O id do formulário enviado. `null` fora de uma interação `form`. */
    get modalId() {
        const bruto = this.data?.modalId;
        return typeof bruto === "string" ? bruto : null;
    }
    /**
     * Os campos preenchidos, por id. Campo em branco vem como string vazia — o
     * Trivo não distingue "não mandou" de "mandou vazio", e tratar as duas como
     * fatos diferentes obrigaria todo formulário a lidar com `undefined` e `""`
     * querendo dizer a mesma coisa.
     */
    get fields() {
        const bruto = this.data?.fields;
        const campos = new Map();
        if (!Array.isArray(bruto))
            return campos;
        for (const item of bruto) {
            if (typeof item !== "object" || item === null)
                continue;
            const campo = item;
            if (typeof campo.id === "string" && typeof campo.value === "string") {
                campos.set(campo.id, campo.value);
            }
        }
        return campos;
    }
    /** O argumento em que o cursor está, numa interação `autocomplete`. */
    get focused() {
        const bruto = this.data;
        if (typeof bruto?.focused !== "string")
            return null;
        const valor = this.options.get(bruto.focused);
        return {
            name: bruto.focused,
            value: typeof valor === "string" ? valor : valor === undefined ? "" : String(valor),
            type: typeof bruto.focusedType === "string" ? bruto.focusedType : null,
        };
    }
    async reply(primeiro, options = {}) {
        const texto = typeof primeiro === "string" ? primeiro : "";
        const opcoes = typeof primeiro === "string" ? options : primeiro;
        return this.confirmar({ type: "reply", content: texto, ...this.privado(opcoes) });
    }
    /**
     * Responde só para quem acionou. Ninguém mais no canal vê.
     *
     * É açúcar de `reply(texto, { private: true })`, e ele existe porque o par
     * `private` + `components` é recusado no TIPO: um método próprio diz isso sem
     * precisar de comentário. A resposta privada é evento endereçado e não
     * mensagem — não há linha em `mensagens` para provar de quem um botão ali
     * seria, e ele nunca poderia ser apertado.
     */
    replyPrivate(content) {
        return this.confirmar({ type: "reply", content, private: true });
    }
    /**
     * "Estou pensando": abre a janela da resposta diferida (60 s) e faz aparecer
     * o marcador para quem acionou. A resposta de verdade vai em `deferredReply`.
     *
     * É também o LOCK de quem não guarda estado entre execuções: confirme ANTES
     * de fazer o trabalho com efeito colateral, e a recusa
     * `INTERACTION_ALREADY_CONFIRMED` te diz que outra execução já pegou esta.
     */
    defer() {
        return this.confirmar({ type: "defer" });
    }
    /**
     * TROCA A MESMA MENSAGEM que carrega o botão apertado.
     *
     * É o gesto do painel: a fila ganha mais um nome, o contador sobe, o botão
     * "Entrar" some e o "Sair" aparece — tudo na mensagem que já está lá, sem
     * encher o canal de avisos e sem a tela piscar para quem está lendo.
     *
     * A mensagem NÃO é marcada como editada, e é decisão: a marca existe para
     * avisar quem lê que o texto não é mais o que foi dito, e um cartão que
     * redesenha a contagem a cada clique está fazendo exatamente aquilo para que
     * foi publicado. Quem quer a marca usa `rest.editMessage`.
     *
     * **Dois cliques juntos aplicam UM.** A atualização só vale se o componente
     * que a disparou ainda estiver acionável na mensagem; quando o seu App
     * desabilita o botão na primeira, a segunda colhe `MESSAGE_ALREADY_UPDATED`.
     * O App que só SOMA (contador com o botão sempre ativo) não é alcançado — as
     * duas valem, uma depois da outra, que é o resultado certo.
     */
    async update(options) {
        return this.confirmar({
            type: "update",
            ...(options.content === undefined ? {} : { content: options.content }),
            ...camposDeComponentes(options.components),
        });
    }
    /**
     * "Estou pensando", mas SEM o marcador girando na tela de quem clicou.
     *
     * Abre os mesmos 60 s de `defer()`. A diferença é o que a pessoa vê: quem
     * apertou "Entrar na fila" não precisa ver "o App está pensando" para depois
     * ver o cartão mudar sozinho — e é a única diferença, porque a resposta
     * diferida continua escolhendo entre `deferredReply` (mensagem nova) e `edit`
     * (a mesma mensagem) no momento em que chega.
     */
    deferUpdate() {
        return this.confirmar({ type: "deferUpdate" });
    }
    /**
     * A atualização que vem DEPOIS de `defer()` ou `deferUpdate()`.
     *
     * É para `update()` o que `deferredReply()` é para `reply()`: o mesmo efeito,
     * pela rota da resposta diferida, depois de o App ter pensado.
     */
    async edit(options) {
        return this.rest.request({
            method: "POST",
            path: rota("/api/interacoes/:interactionId/resposta", { interactionId: this.id }),
            body: {
                type: "update",
                ...(options.content === undefined ? {} : { content: options.content }),
                ...camposDeComponentes(options.components),
            },
        });
    }
    /** O App decidiu NÃO responder. É diferente de sumir, e a pessoa vê a frase certa. */
    decline() {
        return this.confirmar({ type: "decline" });
    }
    /**
     * Abre um FORMULÁRIO na tela de quem acionou.
     *
     * A interação fecha aqui: você respondeu, e respondeu com um formulário. O
     * ENVIO chega como uma interação NOVA, do tipo `form`, pelo mesmo caminho de
     * entrega — trate-a no seu handler como qualquer outra.
     *
     * Não vale sobre `autocomplete` nem sobre um `form`: formulário que abre outro
     * formulário é laço sem saída, e o Trivo recusa.
     */
    async showModal(modal) {
        return this.confirmar({ type: "modal", modal: modalParaEnvio(modal) });
    }
    /**
     * As SUGESTÕES do autocompletar, a única resposta que uma interação
     * `autocomplete` aceita, junto de `decline()`.
     *
     * O prazo é de 1 s, e não 3: do outro lado alguém está com o dedo no teclado.
     * Nada aqui vira erro na tela — atrasar, errar o tipo ou não responder faz a
     * lista não aparecer, e só. O que você perde é o balde e a reputação do
     * endpoint, como em qualquer interação.
     *
     * O `value` precisa caber no que a opção declarou: o tipo e a faixa vêm em
     * `focusedType` e `focusedLimits`, dentro do `data` da interação, justamente
     * para você não precisar adivinhá-los.
     */
    suggest(choices) {
        return this.confirmar({ type: "suggest", choices });
    }
    /** A resposta que vem DEPOIS do `defer()`. Sempre pela REST, nos dois caminhos. */
    async deferredReply(content, options = {}) {
        return this.rest.request({
            method: "POST",
            path: rota("/api/interacoes/:interactionId/resposta", { interactionId: this.id }),
            body: { content, ...this.privado(options) },
        });
    }
    /**
     * "Respondi, e tenho mais uma coisa": até 5, dentro de 10 minutos, e sem
     * mudar o estado da interação. O teto existe porque o seguimento alcança a
     * resposta privada — sem ele, o token viraria canal de mensagem direta por
     * fora do funil.
     */
    async followUp(content, options = {}) {
        return this.rest.request({
            method: "POST",
            path: rota("/api/interacoes/:interactionId/seguimento", { interactionId: this.id }),
            body: { content, ...this.privado(options) },
        });
    }
    privado(options) {
        return {
            ...(options.private === true ? { private: true } : {}),
            ...(options.components?.length ? camposDeComponentes(options.components) : {}),
        };
    }
    async confirmar(corpo) {
        return this.rest.request({
            method: "POST",
            path: rota("/api/interacoes/:interactionId/confirmar", { interactionId: this.id }),
            body: corpo,
        });
    }
}
