export class TrivoContext {
    /** O App que recebeu isto — o mesmo objeto de `createApp()`. */
    app;
    /** O Application ID, lido do próprio token. */
    applicationId;
    /** O servidor onde aconteceu. `null` em quadro de protocolo (`ready`). */
    serverId;
    /** O canal onde aconteceu, quando o fato tem canal. */
    channelId;
    /** Quem causou, quando o fato tem autor de CONTA. Nunca id de App. */
    userId;
    retrato = null;
    roster = null;
    instalacao = null;
    constructor(dono, endereco) {
        this.app = dono;
        this.applicationId = dono.applicationId;
        this.serverId = endereco.serverId ?? null;
        this.channelId = endereco.channelId ?? null;
        this.userId = endereco.userId ?? null;
    }
    get rest() {
        return this.app.rest;
    }
    /**
     * A CHAVE DA INSTALAÇÃO — por onde se guarda a configuração desta casa.
     *
     * Um App é implantado uma vez e instalado em muitos servidores, cada um com
     * a própria configuração: qual canal tem o painel, quais cargos podem ser
     * escolhidos, qual emoji vale por qual cargo. Essa configuração é do PAR
     * (App, servidor), e é por esse par que ela se guarda.
     *
     * O Application ID entra na chave porque o mesmo banco costuma servir a mais
     * de um App do mesmo desenvolvedor, e um dia serve: sem ele, dois Apps
     * instalados no mesmo servidor dividiriam a mesma linha.
     *
     * `null` fora de um servidor — e aí não há instalação de que falar.
     */
    get installationKey() {
        return this.serverId === null ? null : `${this.applicationId}:${this.serverId}`;
    }
    /**
     * O retrato do servidor, lido uma vez por contexto: identidade, canais,
     * categorias, cargos, a revisão e o que o App alcança aqui.
     */
    server() {
        const servidor = this.exigirServidor("server()");
        // A promessa é guardada, e não o valor: duas chamadas concorrentes no
        // mesmo handler compartilham UMA ida à rede, em vez de disparar duas e
        // ficar com a que voltar por último.
        this.retrato ??= this.rest.getServer({ serverId: servidor });
        return this.retrato;
    }
    /** Relê o retrato e descarta o guardado. É o que se chama depois de mudar a casa. */
    refresh() {
        this.retrato = null;
        this.roster = null;
        this.instalacao = null;
        return this.server();
    }
    /** A revisão que toda mutação administrativa exige, do retrato deste contexto. */
    async revision() {
        return (await this.server()).revision;
    }
    /** Os canais que o App alcança nesta casa. */
    async channels() {
        return (await this.server()).channels;
    }
    /** O canal onde isto aconteceu. `null` quando não há canal, ou o App não o alcança. */
    async channel() {
        if (this.channelId === null)
            return null;
        const canais = await this.channels();
        return canais.find((canal) => canal.publicId === this.channelId) ?? null;
    }
    /** Os cargos desta casa, do retrato. */
    async roles() {
        return (await this.server()).roles;
    }
    /**
     * A INSTALAÇÃO deste App nesta casa: o que ela autorizou, o que continua
     * pendente e o que ele de fato alcança.
     *
     * É a resposta a "por que este gesto foi recusado?" antes de o gesto
     * acontecer: `scopes` é o teto que a casa deu, `pendingScopes` é o que falta
     * pedir ao administrador, e `permissions` é a interseção com os cargos — o
     * que vale de verdade. `null` quando o App já não está aqui.
     */
    installation() {
        const servidor = this.exigirServidor("installation()");
        this.instalacao ??= this.rest.getInstallation({ serverId: servidor });
        return this.instalacao;
    }
    /** O roster inteiro: todas as pessoas mais os Apps instalados. */
    members() {
        const servidor = this.exigirServidor("members()");
        this.roster ??= this.rest.listMembers({ serverId: servidor });
        return this.roster;
    }
    /**
     * Uma linha do roster. Sem argumento, a de quem causou isto.
     *
     * Ela custa a leitura do roster inteiro — não existe rota de UM membro —, e
     * por isso a resposta fica guardada no contexto. Quem só precisa do id usa
     * `ctx.userId` e não paga nada.
     */
    async member(userId = this.userId) {
        if (userId === null)
            return null;
        const lista = await this.members();
        return lista.members.find((linha) => linha.publicId === userId) ?? null;
    }
    /**
     * O que o APP alcança nesta casa — a pergunta "posso fazer isto aqui?" sem
     * reproduzir o algoritmo de autorização no seu código.
     *
     * A resposta é INFORMATIVA. Quem autoriza continua sendo o servidor, a cada
     * chamada: entre a pergunta e o gesto o cargo do App pode ter mudado, e é
     * por isso que a recusa continua existindo mesmo depois de um `true`.
     */
    async can(capacidade) {
        return (await this.server()).can[capacidade] === true;
    }
    /** O App recebe o que acontece neste canal? (`ler` no texto, `entrar` na voz.) */
    async canRead() {
        return (await this.channel())?.canRead === true;
    }
    /** O App pode escrever neste canal? (`enviar` no texto, `falar` na voz.) */
    async canSend() {
        return (await this.channel())?.canSend === true;
    }
    /**
     * Escreve NO MESMO canal onde isto aconteceu.
     *
     * É o atalho que faz o caminho feliz caber numa linha, e ele existe para que
     * ninguém copie `serverId` e `channelId` de um evento para a chamada
     * seguinte — que é onde nasce o bot que responde no canal errado.
     */
    send(content, options = {}) {
        return this.rest.sendMessage({
            ...this.destino("send()"),
            content,
            ...(options.clientRef === undefined ? {} : { clientRef: options.clientRef }),
        });
    }
    /**
     * Replies to a message of this event's channel. `notify` pings the author of
     * the original; it is off by default.
     */
    reply(messageId, content, options = {}) {
        return this.rest.sendMessage({
            ...this.destino("reply()"),
            content,
            replyTo: { messageId, ...(options.notify === undefined ? {} : { notify: options.notify }) },
            ...(options.clientRef === undefined ? {} : { clientRef: options.clientRef }),
        });
    }
    destino(gesto) {
        const serverId = this.exigirServidor(gesto);
        if (this.channelId === null) {
            throw new Error(`${gesto} precisa de um canal, e este contexto não tem um.`);
        }
        return { serverId, channelId: this.channelId };
    }
    exigirServidor(gesto) {
        if (this.serverId === null) {
            throw new Error(`${gesto} precisa de um servidor, e este contexto não tem um (é um quadro de protocolo, como \`ready\`).`);
        }
        return this.serverId;
    }
}
/**
 * Onde aconteceu, lido do próprio evento.
 *
 * Os quatro caminhos são as quatro formas que o catálogo usa para carregar o
 * endereço, e a ordem importa: o campo de topo (`serverId`, `channelId`) vem
 * primeiro porque é o que o funil recorta, e os aninhados são a mesma
 * informação repetida dentro do objeto que o evento traz.
 */
export function enderecoDoEvento(evento) {
    const bruto = evento;
    const texto = (valor) => (typeof valor === "string" ? valor : null);
    // O ator de uma reação pode ser o PRÓPRIO App, e `userId` é campo de conta.
    // Preenchê-lo com um Application ID faria `ctx.member()` procurar no roster
    // de gente um id que nunca está lá, e devolver `null` como se a pessoa
    // tivesse saído.
    const atorPessoa = bruto.actor?.type === "user" ? texto(bruto.actor.id) : null;
    return {
        serverId: texto(bruto.serverId),
        channelId: texto(bruto.channelId) ??
            texto(bruto.channel?.publicId) ??
            texto(bruto.message?.channelId) ??
            texto(bruto.interaction?.channelId),
        userId: texto(bruto.userId) ??
            texto(bruto.interaction?.userId) ??
            texto(bruto.message?.author?.publicId) ??
            texto(bruto.member?.publicId) ??
            atorPessoa,
    };
}
