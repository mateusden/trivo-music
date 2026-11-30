import type { CodigoDeFechamento, IntentDoGateway } from "../_core/publico.js";
import type { ConfiguracaoResolvida } from "../configuracao.js";
import type { ErrorCode } from "../erros.js";
export type GatewayState = "connecting" | "open" | "reconnecting" | "closed";
export type GatewayStatus = {
    state: GatewayState;
    /** Quantas tentativas seguidas falharam. Zera na primeira conexão que abre. */
    attempt: number;
    /** O código do quadro de despedida, quando o servidor mandou um. */
    closeCode?: CodigoDeFechamento | string;
    /** O código de erro HTTP da recusa, quando a abertura foi recusada. */
    errorCode?: ErrorCode | null;
    /** Frase em português, do servidor ou do SDK — para o log de quem integra. */
    message?: string;
    /** O SDK vai tentar de novo sozinho? */
    willReconnect: boolean;
    /**
     * Este fecho foi PEDIDO por quem integra (`disconnect()`)?
     *
     * Separado de `willReconnect` de propósito: os dois são `false` no
     * desligamento normal e no desastre, e é essa a diferença entre uma linha de
     * log tranquila e um alarme. Sem o campo, um SDK correto gritaria toda vez
     * que um bot fosse desligado de propósito.
     */
    requested: boolean;
    cause?: unknown;
};
export type OpcoesDaConexao = {
    config: ConfiguracaoResolvida;
    intents: readonly IntentDoGateway[] | undefined;
    /** Um evento do catálogo, já desserializado. */
    aoEvento: (evento: {
        type: string;
    } & Record<string, unknown>) => void;
    aoStatus: (status: GatewayStatus) => void;
    /**
     * A CONTRAPRESSÃO. Devolve uma promessa quando quem processa está atrasado, e
     * `null` quando há folga.
     *
     * Enquanto ela não resolve, este arquivo PARA DE LER o corpo — e parar de ler
     * é a única contrapressão que existe num socket: a janela TCP fecha e o Trivo
     * segura o resto, em vez de o SDK acumular na memória o que não dá conta.
     */
    aoRespirar?: (() => Promise<void> | null) | undefined;
};
export declare class ConexaoDoGateway {
    private readonly opcoes;
    private parado;
    private tentativa;
    /**
     * O relógio que zera o backoff — armado na abertura, disparado só se a
     * conexão DURAR. Ver o bloco em `connection_open`.
     */
    private zerarTentativa;
    private ultimoEventoId;
    private aborto;
    private laco;
    /**
     * Quantas conexões seguidas ABRIRAM e não falaram — a assinatura de um proxy
     * que segura a resposta. Duas bastam para recuar: uma pode ser azar de rede.
     */
    private aberturasMudas;
    /** Já recuou para a caixa? Em `auto`, a volta ao fluxo custa reconectar. */
    private naCaixa;
    /** A caixa aberta agora, para o `DELETE` de despedida devolver a vaga. */
    private caixaAberta;
    constructor(opcoes: OpcoesDaConexao);
    get conectado(): boolean;
    /** `undefined` = o parâmetro não vai, e o gateway entrega o conjunto padrão. */
    get intentsDeclaradas(): readonly IntentDoGateway[] | undefined;
    iniciar(): void;
    parar(): Promise<void>;
    private anunciar;
    /**
     * Zera o backoff SE a conexão durar — a régua dos dois transportes.
     *
     * Uma função e não duas cópias: o caminho de fluxo já tinha o agendamento e o
     * de caixa zerava na hora, e era a mesma frase escrita em um lugar só.
     */
    private agendarEstabilidade;
    private rodar;
    /** O transporte desta volta: a opção manda, e `auto` recua quando precisa. */
    private escolhaDaCaixa;
    private montarUrl;
    private umaConexao;
    private consumirFluxo;
    private umaCaixa;
    /**
     * Uma leitura da caixa. `caixa === null` abre uma nova.
     *
     * O 409 `MAILBOX_EXPIRED` não é erro de quem chama: é a caixa dizendo "abra
     * outra", e é o caminho normal de quem ficou parado tempo demais.
     */
    private lerDaCaixa;
    private devolverACaixa;
    /**
     * A recusa da ABERTURA, e ela é a mesma nos dois transportes: o que decide
     * insistir ou desistir é o status HTTP, não por onde o evento ia chegar.
     */
    private recusaDaAbertura;
    private lerQuadro;
    private despedida;
}
