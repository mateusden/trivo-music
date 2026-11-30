import type { TrivoRest } from "./rest/cliente.js";
import type { Channel, InstalledApp, MemberList, MemberRow, MessageResult, Role, ServerCapabilities, ServerSnapshot } from "./rest/tipos.js";
/** O que um contexto precisa saber sobre quem o criou, sem importar `TrivoApp`. */
export type DonoDoContexto = {
    readonly applicationId: string;
    readonly rest: TrivoRest;
};
/** Os endereços que um evento ou uma interação trazem consigo. */
export type EnderecoDoContexto = {
    serverId?: string | null;
    channelId?: string | null;
    userId?: string | null;
};
export declare class TrivoContext<Dono extends DonoDoContexto = DonoDoContexto> {
    /** O App que recebeu isto — o mesmo objeto de `createApp()`. */
    readonly app: Dono;
    /** O Application ID, lido do próprio token. */
    readonly applicationId: string;
    /** O servidor onde aconteceu. `null` em quadro de protocolo (`ready`). */
    readonly serverId: string | null;
    /** O canal onde aconteceu, quando o fato tem canal. */
    readonly channelId: string | null;
    /** Quem causou, quando o fato tem autor de CONTA. Nunca id de App. */
    readonly userId: string | null;
    private retrato;
    private roster;
    private instalacao;
    constructor(dono: Dono, endereco: EnderecoDoContexto);
    get rest(): TrivoRest;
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
    get installationKey(): string | null;
    /**
     * O retrato do servidor, lido uma vez por contexto: identidade, canais,
     * categorias, cargos, a revisão e o que o App alcança aqui.
     */
    server(): Promise<ServerSnapshot>;
    /** Relê o retrato e descarta o guardado. É o que se chama depois de mudar a casa. */
    refresh(): Promise<ServerSnapshot>;
    /** A revisão que toda mutação administrativa exige, do retrato deste contexto. */
    revision(): Promise<string>;
    /** Os canais que o App alcança nesta casa. */
    channels(): Promise<Channel[]>;
    /** O canal onde isto aconteceu. `null` quando não há canal, ou o App não o alcança. */
    channel(): Promise<Channel | null>;
    /** Os cargos desta casa, do retrato. */
    roles(): Promise<Role[]>;
    /**
     * A INSTALAÇÃO deste App nesta casa: o que ela autorizou, o que continua
     * pendente e o que ele de fato alcança.
     *
     * É a resposta a "por que este gesto foi recusado?" antes de o gesto
     * acontecer: `scopes` é o teto que a casa deu, `pendingScopes` é o que falta
     * pedir ao administrador, e `permissions` é a interseção com os cargos — o
     * que vale de verdade. `null` quando o App já não está aqui.
     */
    installation(): Promise<InstalledApp | null>;
    /** O roster inteiro: todas as pessoas mais os Apps instalados. */
    members(): Promise<MemberList>;
    /**
     * Uma linha do roster. Sem argumento, a de quem causou isto.
     *
     * Ela custa a leitura do roster inteiro — não existe rota de UM membro —, e
     * por isso a resposta fica guardada no contexto. Quem só precisa do id usa
     * `ctx.userId` e não paga nada.
     */
    member(userId?: string | null): Promise<MemberRow | null>;
    /**
     * O que o APP alcança nesta casa — a pergunta "posso fazer isto aqui?" sem
     * reproduzir o algoritmo de autorização no seu código.
     *
     * A resposta é INFORMATIVA. Quem autoriza continua sendo o servidor, a cada
     * chamada: entre a pergunta e o gesto o cargo do App pode ter mudado, e é
     * por isso que a recusa continua existindo mesmo depois de um `true`.
     */
    can(capacidade: keyof ServerCapabilities): Promise<boolean>;
    /** O App recebe o que acontece neste canal? (`ler` no texto, `entrar` na voz.) */
    canRead(): Promise<boolean>;
    /** O App pode escrever neste canal? (`enviar` no texto, `falar` na voz.) */
    canSend(): Promise<boolean>;
    /**
     * Escreve NO MESMO canal onde isto aconteceu.
     *
     * É o atalho que faz o caminho feliz caber numa linha, e ele existe para que
     * ninguém copie `serverId` e `channelId` de um evento para a chamada
     * seguinte — que é onde nasce o bot que responde no canal errado.
     */
    send(content: string, options?: {
        clientRef?: string;
    }): Promise<MessageResult>;
    /**
     * Replies to a message of this event's channel. `notify` pings the author of
     * the original; it is off by default.
     */
    reply(messageId: string, content: string, options?: {
        notify?: boolean;
        clientRef?: string;
    }): Promise<MessageResult>;
    private destino;
    private exigirServidor;
}
/**
 * Onde aconteceu, lido do próprio evento.
 *
 * Os quatro caminhos são as quatro formas que o catálogo usa para carregar o
 * endereço, e a ordem importa: o campo de topo (`serverId`, `channelId`) vem
 * primeiro porque é o que o funil recorta, e os aninhados são a mesma
 * informação repetida dentro do objeto que o evento traz.
 */
export declare function enderecoDoEvento(evento: Record<string, unknown>): EnderecoDoContexto;
