export const CORES_DE_CARTAO = ["neutral", "accent", "success", "danger"];
export const TEMAS = ["escuro", "claro", "brasa"];
export const FUNDO_DO_CARTAO = {
    escuro: "#161817",
    claro: "#fcfdfe",
    brasa: "#111c2a",
};
export const PISO_DE_CONTRASTE = 3;
const HEXADECIMAL = /^#[0-9a-fA-F]{6}$/u;
export function ehCorHexadecimal(valor) {
    return HEXADECIMAL.test(valor);
}
function canais(hex) {
    return [
        Number.parseInt(hex.slice(1, 3), 16),
        Number.parseInt(hex.slice(3, 5), 16),
        Number.parseInt(hex.slice(5, 7), 16),
    ];
}
function luminancia(hex) {
    const [r, g, b] = canais(hex).map((canal) => {
        const proporcao = canal / 255;
        return proporcao <= 0.04045 ? proporcao / 12.92 : ((proporcao + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contraste(uma, outra) {
    const a = luminancia(uma);
    const b = luminancia(outra);
    const clara = Math.max(a, b);
    const escura = Math.min(a, b);
    return (clara + 0.05) / (escura + 0.05);
}
export function corDaBarraPorTema(hex) {
    const passa = (tema) => contraste(hex, FUNDO_DO_CARTAO[tema]) >= PISO_DE_CONTRASTE ? hex : null;
    return { escuro: passa("escuro"), claro: passa("claro"), brasa: passa("brasa") };
}
