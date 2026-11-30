export type OrdemDeEntrega = "none" | "channel";
export type OpcoesDoDespacho = {
    /** Quantos handlers podem estar em voo. `0` = sem teto. */
    concorrencia: number;
    ordem: OrdemDeEntrega;
    /** A partir de quantos pendentes `pressao()` segura quem lê. `0` = nunca. */
    fila: number;
    /** Chamado UMA vez por transbordo, para o log de quem integra. */
    aoTransbordar?: ((pendentes: number) => void) | undefined;
};
export declare class Despachante {
    private readonly opcoes;
    private readonly filas;
    private readonly aguardando;
    private readonly naFila;
    private readonly ativas;
    private rodando;
    private pendentesAgora;
    private bombeando;
    private avisou;
    private esperandoVaga;
    private abortado;
    private proximaChave;
    constructor(opcoes: OpcoesDoDespacho);
    /** Enfileirados mais em voo. É o número que `pressao()` compara com a fila. */
    get pendentes(): number;
    get emVoo(): number;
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
    despachar(chaveDeOrdem: string | null, gesto: () => unknown): void;
    /**
     * `null` quando há folga; uma promessa quando quem lê precisa esperar.
     *
     * Quem chama é o laço do gateway, entre um pedaço do corpo e o seguinte:
     * parar de ler é o que faz a janela TCP fechar e o Trivo segurar o resto —
     * a contrapressão de verdade, e não um contador que só observa o problema.
     */
    pressao(): Promise<void> | null;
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
    abortar(): void;
    private enfileirarChave;
    private bombear;
    private rodar;
    private liberar;
}
/**
 * O canal do evento — a chave da ordem, e NADA além disso.
 *
 * Ela é parente do `canalDoEvento` do core, mas não é o funil: aqui um palpite
 * errado só muda quem espera por quem, nunca quem recebe o quê. É por isso que
 * ela pode viver no SDK sem virar segunda verdade sobre visibilidade.
 */
export declare function canalParaOrdem(evento: Record<string, unknown>): string | null;
