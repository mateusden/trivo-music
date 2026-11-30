export class CardBuilder {
    cartao = { type: "card" };
    /** O título. Com `url`, ele vira o link — e o Trivo exige `https:`. */
    title(text, options = {}) {
        this.cartao.title = text;
        if (options.url !== undefined)
            this.cartao.url = options.url;
        return this;
    }
    /** O texto do cartão: negrito, listas e links `https:`, a gramática do Trivo. */
    description(text) {
        this.cartao.description = text;
        return this;
    }
    author(author) {
        this.cartao.author = {
            name: author.name,
            ...(author.url === undefined ? {} : { url: author.url }),
            ...(author.iconKey === undefined ? {} : { iconKey: author.iconKey }),
        };
        return this;
    }
    /** Uma linha de dado. Chame quantas vezes precisar; elas entram na ordem. */
    field(name, value, options = {}) {
        this.cartao.fields ??= [];
        this.cartao.fields.push({
            name,
            value,
            ...(options.inline === undefined ? {} : { inline: options.inline }),
        });
        return this;
    }
    /** As linhas de dado de uma vez, SUBSTITUINDO as que já estavam. */
    fields(list) {
        this.cartao.fields = list.map((campo) => ({
            name: campo.name,
            value: campo.value,
            ...(campo.inline === undefined ? {} : { inline: campo.inline }),
        }));
        return this;
    }
    color(color) {
        this.cartao.color = color;
        return this;
    }
    /**
     * O instante do cartão. `Date` é o caminho normal; string só se você já tem o
     * ISO 8601 **com fuso** na mão — sem fuso o Trivo recusa, e recusar é certo:
     * `2026-09-14T20:00:00` lido como hora local mostraria horários diferentes
     * para duas pessoas no mesmo canal.
     */
    timestamp(instant = new Date()) {
        this.cartao.timestamp = instant instanceof Date ? instant.toISOString() : instant;
        return this;
    }
    /** A imagem larga do rodapé do cartão. CHAVE de mídia de App, nunca URL. */
    image(key) {
        this.cartao.imageKey = key;
        return this;
    }
    /** A miniatura do canto. CHAVE de mídia de App, nunca URL. */
    thumbnail(key) {
        this.cartao.thumbnailKey = key;
        return this;
    }
    /** A linha miúda do pé. Sem markdown: rodapé com link seria link escondido. */
    footer(footer, options = {}) {
        const texto = typeof footer === "string" ? footer : footer.text;
        const icone = typeof footer === "string" ? options.iconKey : footer.iconKey;
        this.cartao.footer = { text: texto, ...(icone === undefined ? {} : { iconKey: icone }) };
        return this;
    }
    /**
     * O objeto do fio. `JSON.stringify` o chama sozinho, e é por isso que um
     * construtor pode ir direto para dentro de `components` sem ninguém converter
     * nada — mas a publicação o materializa antes, para VALIDAR o que vai sair.
     */
    toJSON() {
        return this.cartao;
    }
}
/** Abre um cartão. Encadeie o que ele vai dizer. */
export function card() {
    return new CardBuilder();
}
