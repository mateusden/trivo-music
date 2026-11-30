/** Uma coleção que se percorre item a item ou página a página. */
export type Paginacao<Item, Pagina> = AsyncIterable<Item> & {
    /** As páginas cruas, como a rota as devolve. */
    pages(): AsyncIterableIterator<Pagina>;
    /** Tudo de uma vez, com o teto de páginas valendo. Para lista que você sabe curta. */
    all(): Promise<Item[]>;
};
export type MotorDePaginacao<Item, Pagina> = {
    /** Busca uma página a partir do cursor. `null` na primeira. */
    buscar: (cursor: string | null) => Promise<Pagina>;
    /** Os itens daquela página, na ordem em que devem ser entregues. */
    itens: (pagina: Pagina) => readonly Item[];
    /** O cursor da PRÓXIMA página, ou `null` quando acabou. */
    proximo: (pagina: Pagina, itens: readonly Item[]) => string | null;
    /**
     * Quantas páginas, no máximo.
     *
     * Não é economia: é o que impede o laço infinito no dia em que a rota
     * devolver a mesma página para o mesmo cursor. Um bug do servidor não pode
     * virar um processo que nunca mais responde.
     */
    tetoDePaginas: number;
};
export declare function paginar<Item, Pagina>(motor: MotorDePaginacao<Item, Pagina>): Paginacao<Item, Pagina>;
