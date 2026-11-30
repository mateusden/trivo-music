export const NOME_DE_EMOJI = /^[a-z0-9_]{2,32}$/;
export const TAMANHO_MINIMO_DO_NOME_DE_EMOJI = 2;
export const TAMANHO_MAXIMO_DO_NOME_DE_EMOJI = 32;
export function ehNomeDeEmoji(valor) {
    return NOME_DE_EMOJI.test(valor);
}
export const EMOJIS_PERSONALIZADOS_POR_MENSAGEM = 20;
export const LIMITE_DO_EMOJI = {
    envioBytes: 256 * 1024,
    gravadoBytes: 64 * 1024,
    ladoServido: 128,
};
export function sintaxeDeEmoji(emoji) {
    return `<${emoji.animated ? "a" : ""}:${emoji.name}:${emoji.id}>`;
}
export const EMOJI_PERSONALIZADO = /<(a?):([a-z0-9_]{2,32}):([1-9][0-9]{0,19})>/g;
export function emojisPersonalizadosNoTexto(conteudo) {
    const achados = new Map();
    for (const achado of conteudo.matchAll(EMOJI_PERSONALIZADO)) {
        const idPublico = achado[3];
        const nome = achado[2];
        if (!idPublico || !nome || achados.has(idPublico))
            continue;
        achados.set(idPublico, { idPublico, nome, animado: achado[1] === "a" });
    }
    return [...achados.values()];
}
