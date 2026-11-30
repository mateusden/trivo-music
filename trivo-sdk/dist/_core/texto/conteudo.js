import { z } from "../zod-do-trivo.js";
export const JUNTADOR_DE_EMOJI = 0x200d;
export function pontoInvisivelProibido(ponto) {
    if (ponto >= 0x7f && ponto <= 0x9f)
        return true;
    if (ponto < 0xad)
        return false;
    if (ponto >= 0xd800 && ponto <= 0xdfff)
        return true;
    if (ponto === JUNTADOR_DE_EMOJI || (ponto >= 0xfe00 && ponto <= 0xfe0f))
        return false;
    if (IGNORAVEL.test(String.fromCodePoint(ponto)))
        return true;
    if (ponto === 0x2028 || ponto === 0x2029)
        return true;
    if (ponto >= 0xfff9 && ponto <= 0xfffb)
        return true;
    return ponto === 0x2800;
}
const IGNORAVEL = /\p{Default_Ignorable_Code_Point}/u;
const MARCA = /\p{M}/u;
export const MAXIMO_DE_MARCAS_SEGUIDAS = 8;
export function* posicoesRecusadas(pontos, proibido) {
    let marcas = 0;
    for (const [posicao, ponto] of pontos.entries()) {
        marcas = ponto >= 0x300 && MARCA.test(String.fromCodePoint(ponto)) ? marcas + 1 : 0;
        if (marcas > MAXIMO_DE_MARCAS_SEGUIDAS || proibido(ponto, posicao))
            yield posicao;
    }
}
const SEM_DESENHO = /^[\p{White_Space}\p{M}\p{Cc}\p{Cf}\u{FE00}-\u{FE0F}]*$/u;
export function temCaractereVisivel(texto) {
    return !SEM_DESENHO.test(texto);
}
export function pontosDe(valor) {
    return Array.from(valor, (caractere) => caractere.codePointAt(0) ?? 0);
}
export function grafiaDoPonto(ponto) {
    return `U+${ponto.toString(16).toUpperCase().padStart(4, "0")}`;
}
const ACEITO = {
    "uma-linha": "Este campo é de uma linha: aceita qualquer texto Unicode, inclusive emoji, mas não quebra de linha nem caractere invisível.",
    paragrafo: "Este campo aceita parágrafos: qualquer texto Unicode, quebra de linha, linha em branco e emoji. Só caractere invisível ou enganoso é recusado.",
};
export function normalizarTextoDeConteudo(valor) {
    return valor.replace(/\r\n?/gu, "\n").replace(/\t/gu, " ");
}
const PICTOGRAMA = /\p{Extended_Pictographic}/u;
const SELETOR_DE_VARIACAO = 0xfe0f;
function ehVizinhoDeEmoji(ponto) {
    if (ponto === undefined)
        return false;
    if (ponto === SELETOR_DE_VARIACAO)
        return true;
    if (ponto >= 0x1f3fb && ponto <= 0x1f3ff)
        return true;
    return PICTOGRAMA.test(String.fromCodePoint(ponto));
}
export function falhaDeTexto(valor, campo, politica, teto) {
    const normalizado = normalizarTextoDeConteudo(valor);
    if (teto !== undefined && normalizado.length > teto) {
        return {
            campo,
            codigo: "MUITO_LONGO",
            tamanho: { tem: normalizado.length, teto },
            aceito: ACEITO[politica],
        };
    }
    const pontos = pontosDe(normalizado);
    const recusada = posicoesRecusadas(pontos, (ponto, posicao) => {
        if (ponto === 0x0a)
            return politica !== "paragrafo";
        if (ponto < 0x20)
            return true;
        if (ponto === JUNTADOR_DE_EMOJI) {
            return !(ehVizinhoDeEmoji(pontos[posicao - 1]) && ehVizinhoDeEmoji(pontos[posicao + 1]));
        }
        return pontoInvisivelProibido(ponto);
    }).next();
    if (recusada.done)
        return null;
    const posicao = recusada.value;
    const ponto = pontos[posicao];
    return {
        campo,
        codigo: ponto === 0x0a ? "QUEBRA_NAO_PERMITIDA" : "CARACTERE_PROIBIDO",
        ponto: grafiaDoPonto(ponto),
        posicao,
        aceito: ACEITO[politica],
    };
}
export function mensagemDaFalhaDeTexto(falha) {
    if (falha.codigo === "MUITO_LONGO") {
        return `${falha.campo} tem ${falha.tamanho?.tem} caracteres e o teto é ${falha.tamanho?.teto}.`;
    }
    if (falha.codigo === "QUEBRA_NAO_PERMITIDA") {
        return `${falha.campo} é de uma linha e tem uma quebra de linha na posição ${falha.posicao}.`;
    }
    return `${falha.campo} contém o caractere não permitido ${falha.ponto} na posição ${falha.posicao}.`;
}
export function textoPelaRegua(politica, teto) {
    return z
        .string()
        .trim()
        .max(teto)
        .transform(normalizarTextoDeConteudo)
        .refine((valor) => falhaDeTexto(valor, "texto", politica) === null, "Esse texto tem caracteres que não funcionam aqui.");
}
