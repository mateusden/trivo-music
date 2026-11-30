export const TETO_DE_EMOJIS_POR_MENSAGEM = 20;
export const EMOJIS_DE_REACAO = ["👍", "❤️", "😂", "😮", "😢", "🎉"];
const VARIACAO = "️";
let regi;
function regexDoRgi() {
    if (regi === undefined) {
        try {
            regi = new RegExp("^\\p{RGI_Emoji}$", "v");
        }
        catch {
            regi = null;
        }
    }
    return regi;
}
export const PREFIXO_DE_EMOJI_CUSTOM = "custom:";
export function emojiDeReacaoCanonico(valor) {
    const rgi = regexDoRgi();
    if (!rgi)
        return null;
    if (valor.length === 0 || valor.length > 64)
        return null;
    if (rgi.test(valor))
        return valor;
    const sem = valor.replaceAll(VARIACAO, "");
    if (sem !== valor && rgi.test(sem))
        return sem;
    const com = `${valor}${VARIACAO}`;
    if (!valor.includes(VARIACAO) && rgi.test(com))
        return com;
    return null;
}
export function ehEmojiDeReacao(valor) {
    return emojiDeReacaoCanonico(valor) !== null;
}
const ID_DO_CUSTOM = /^[1-9][0-9]{0,19}$/;
export function referenciaDeReacaoCanonica(valor) {
    if (valor.startsWith(PREFIXO_DE_EMOJI_CUSTOM)) {
        const idPublico = valor.slice(PREFIXO_DE_EMOJI_CUSTOM.length);
        return ID_DO_CUSTOM.test(idPublico) ? { tipo: "custom", idPublico } : null;
    }
    const emoji = emojiDeReacaoCanonico(valor);
    return emoji === null ? null : { tipo: "unicode", emoji };
}
export function guardadoDaReacao(referencia) {
    return referencia.tipo === "unicode"
        ? referencia.emoji
        : `${PREFIXO_DE_EMOJI_CUSTOM}${referencia.idPublico}`;
}
export function ehReferenciaDeReacao(valor) {
    return referenciaDeReacaoCanonica(valor) !== null;
}
