import { PREFIXO_DE_EMOJI_CUSTOM } from "../_core/reacoes.js";
import { sintaxeDeEmoji } from "../_core/emojis/vocabulario.js";
/**
 * Um botão. O `id` volta na interação e é ROTEAMENTO, NUNCA autorização: ele
 * veio do cliente, e quem prova de quem o botão é é a mensagem gravada.
 */
export function button(id, options = {}) {
    return {
        type: "button",
        id,
        ...(options.label === undefined ? {} : { label: options.label }),
        ...(options.style === undefined ? {} : { style: options.style }),
        ...(options.emoji === undefined ? {} : { emoji: options.emoji }),
        ...(options.disabled === undefined ? {} : { disabled: options.disabled }),
    };
}
/**
 * Um link. Ele NÃO tem `id` porque não aciona nada no seu App — dar-lhe um
 * sugeriria uma interação que ele não produz. Só `https:`.
 */
export function link(label, url, options = {}) {
    return {
        type: "link",
        label,
        url,
        ...(options.emoji === undefined ? {} : { emoji: options.emoji }),
    };
}
/** Uma opção de lista. Existe para o literal não precisar repetir a forma. */
export function option(value, label, options = {}) {
    return {
        value,
        label,
        ...(options.description === undefined ? {} : { description: options.description }),
        ...(options.emoji === undefined ? {} : { emoji: options.emoji }),
        ...(options.default === undefined ? {} : { default: options.default }),
    };
}
/**
 * Uma lista de seleção. Ela OCUPA A LINHA INTEIRA — pôr um botão ao lado é
 * recusado, porque a lista abre por cima do vizinho e espreme o alvo de toque no
 * celular.
 */
export function select(id, choices, options = {}) {
    return {
        type: "select",
        id,
        options: [...choices],
        ...(options.placeholder === undefined ? {} : { placeholder: options.placeholder }),
        ...(options.min === undefined ? {} : { min: options.min }),
        ...(options.max === undefined ? {} : { max: options.max }),
        ...(options.disabled === undefined ? {} : { disabled: options.disabled }),
    };
}
/** Uma linha de itens, na ordem em que você os escreveu. */
export function row(...items) {
    return { type: "row", items: [...items] };
}
// ----------------------------------------------------------------------------
// O EMOJI — duas formas, e o nome nunca decide nada
// ----------------------------------------------------------------------------
// `unicode` é o CARACTERE. Ele é canonicalizado na validação (o `⚠` com e sem
// seletor de variação vira uma grafia só), para o mesmo símbolo não ter duas
// formas gravadas e o cliente não desenhar dois.
//
// `custom` é o Snowflake do emoji da casa, e SÓ ele: o App nunca manda nome nem
// URL, porque quem resolve o arquivo e confere a autorização é o servidor. O id
// é público e ordenável por tempo — ele não é o controle, e é por isso que a
// pergunta "posso usar este?" é respondida lá, no envio.
export const emoji = {
    /** O caractere. `emoji.unicode("🔥")`. */
    unicode(value) {
        return { kind: "unicode", value };
    },
    /** O emoji personalizado da casa, pelo id público. */
    custom(id) {
        return { kind: "custom", id };
    },
    /**
     * A SINTAXE de texto de um emoji personalizado: `<:festa:7>`, ou `<a:…>` se
     * ele for animado. É o que se escreve dentro de `content`, de uma descrição de
     * cartão ou do valor de um campo — a referência de `emoji.custom` é para
     * botão, link e opção de lista, e as duas não se substituem.
     */
    text(custom) {
        return sintaxeDeEmoji(custom);
    },
    /**
     * A referência de REAÇÃO de um emoji personalizado: `custom:<id>`.
     *
     * Reagir usa uma string, e não o objeto: a identidade de uma reação é
     * mensagem + emoji + quem, e o emoji ali é uma chave de banco. Para reagir com
     * um emoji Unicode, mande o caractere direto.
     */
    reaction(id) {
        return `${PREFIXO_DE_EMOJI_CUSTOM}${id}`;
    },
};
function campo(type, id, label, options) {
    return {
        type,
        id,
        label,
        ...(options.required === undefined ? {} : { required: options.required }),
        ...(options.minLength === undefined ? {} : { minLength: options.minLength }),
        ...(options.maxLength === undefined ? {} : { maxLength: options.maxLength }),
        ...(options.placeholder === undefined ? {} : { placeholder: options.placeholder }),
    };
}
/** Uma linha de texto. */
export function textField(id, label, options = {}) {
    return campo("text", id, label, options);
}
/** Um parágrafo. */
export function paragraphField(id, label, options = {}) {
    return campo("paragraph", id, label, options);
}
/** Um formulário. O `id` dele é o que `app.onModal(id, …)` casa no envio. */
export function modal(id, title, fields) {
    return { id, title, fields: [...fields] };
}
