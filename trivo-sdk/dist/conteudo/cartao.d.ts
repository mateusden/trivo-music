import type { CartaoDeApp, CorDeCartao } from "../_core/componentes/vocabulario.js";
/** A cor de destaque: um dos tokens do Trivo, ou `#RRGGBB` da sua marca. */
export type CardColor = CorDeCartao | (string & {});
export type CardAuthor = {
    name: string;
    url?: string;
    /** CHAVE de mídia de App, classe `icone-de-app`. Nunca uma URL. */
    iconKey?: string;
};
export type CardFieldOptions = {
    /** Lado a lado com o vizinho, quando couber. O cliente decide se cabe. */
    inline?: boolean;
};
export declare class CardBuilder {
    private readonly cartao;
    /** O título. Com `url`, ele vira o link — e o Trivo exige `https:`. */
    title(text: string, options?: {
        url?: string;
    }): this;
    /** O texto do cartão: negrito, listas e links `https:`, a gramática do Trivo. */
    description(text: string): this;
    author(author: CardAuthor): this;
    /** Uma linha de dado. Chame quantas vezes precisar; elas entram na ordem. */
    field(name: string, value: string, options?: CardFieldOptions): this;
    /** As linhas de dado de uma vez, SUBSTITUINDO as que já estavam. */
    fields(list: readonly {
        name: string;
        value: string;
        inline?: boolean;
    }[]): this;
    color(color: CardColor): this;
    /**
     * O instante do cartão. `Date` é o caminho normal; string só se você já tem o
     * ISO 8601 **com fuso** na mão — sem fuso o Trivo recusa, e recusar é certo:
     * `2026-09-14T20:00:00` lido como hora local mostraria horários diferentes
     * para duas pessoas no mesmo canal.
     */
    timestamp(instant?: Date | string): this;
    /** A imagem larga do rodapé do cartão. CHAVE de mídia de App, nunca URL. */
    image(key: string): this;
    /** A miniatura do canto. CHAVE de mídia de App, nunca URL. */
    thumbnail(key: string): this;
    /** A linha miúda do pé. Sem markdown: rodapé com link seria link escondido. */
    footer(footer: string | {
        text: string;
        iconKey?: string;
    }, options?: {
        iconKey?: string;
    }): this;
    /**
     * O objeto do fio. `JSON.stringify` o chama sozinho, e é por isso que um
     * construtor pode ir direto para dentro de `components` sem ninguém converter
     * nada — mas a publicação o materializa antes, para VALIDAR o que vai sair.
     */
    toJSON(): CartaoDeApp;
}
/** Abre um cartão. Encadeie o que ele vai dizer. */
export declare function card(): CardBuilder;
