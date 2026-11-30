export type QuadroDeSse = {
    /** O `id:` do quadro, quando ele veio. É o que volta em `Last-Event-ID`. */
    id: string | undefined;
    /** As linhas `data:` juntas por `\n`, como manda a especificação. */
    data: string;
};
/** O estouro do teto acima. Quem lê o corpo o trata como queda de fluxo. */
export declare class QuadroGrandeDemais extends Error {
    constructor();
}
export declare class LeitorDeSse {
    private resto;
    private dados;
    private id;
    /** O tamanho do quadro em curso: o resto de linha mais o que já é `data:`. */
    private acumulado;
    /**
     * Come um pedaço do corpo e devolve os quadros COMPLETOS que ele fechou.
     *
     * O pedaço pode cortar uma linha no meio — é o caso normal num fluxo — e por
     * isso o que sobra fica guardado até o próximo.
     */
    consumir(pedaco: string): QuadroDeSse[];
    private fechar;
}
