import { LIMITES_DE_COMPONENTE } from "../componentes/limites.js";
import { falhaDeTexto, normalizarTextoDeConteudo, } from "./conteudo.js";
const UMA_LINHA = (teto) => ({ politica: "uma-linha", teto });
const PARAGRAFO = (teto) => ({ politica: "paragrafo", teto });
function ehObjeto(valor) {
    return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}
function visitarCampo(alvo, chave, caminho, regua, visitar) {
    const valor = alvo[chave];
    if (typeof valor !== "string")
        return;
    const trocado = visitar(caminho, regua, valor);
    if (trocado !== undefined && trocado !== valor)
        alvo[chave] = trocado;
}
function visitarItem(item, onde, visitar) {
    if (!ehObjeto(item))
        return;
    visitarCampo(item, "label", `${onde}.label`, UMA_LINHA(LIMITES_DE_COMPONENTE.rotulo), visitar);
    visitarCampo(item, "placeholder", `${onde}.placeholder`, UMA_LINHA(LIMITES_DE_COMPONENTE.titulo), visitar);
    const opcoes = item.options;
    if (!Array.isArray(opcoes))
        return;
    for (const [k, opcao] of opcoes.entries()) {
        if (!ehObjeto(opcao))
            continue;
        visitarCampo(opcao, "label", `${onde}.options[${k}].label`, UMA_LINHA(LIMITES_DE_COMPONENTE.rotulo), visitar);
        visitarCampo(opcao, "description", `${onde}.options[${k}].description`, UMA_LINHA(LIMITES_DE_COMPONENTE.descricao), visitar);
    }
}
function visitarCartao(cartao, onde, visitar) {
    visitarCampo(cartao, "title", `${onde}.title`, UMA_LINHA(LIMITES_DE_COMPONENTE.tituloDoCartao), visitar);
    visitarCampo(cartao, "description", `${onde}.description`, PARAGRAFO(LIMITES_DE_COMPONENTE.descricaoDoCartao), visitar);
    if (ehObjeto(cartao.author)) {
        visitarCampo(cartao.author, "name", `${onde}.author.name`, UMA_LINHA(LIMITES_DE_COMPONENTE.nomeDoAutor), visitar);
    }
    if (ehObjeto(cartao.footer)) {
        visitarCampo(cartao.footer, "text", `${onde}.footer.text`, UMA_LINHA(LIMITES_DE_COMPONENTE.rodape), visitar);
    }
    const campos = cartao.fields;
    if (!Array.isArray(campos))
        return;
    for (const [j, campo] of campos.entries()) {
        if (!ehObjeto(campo))
            continue;
        visitarCampo(campo, "name", `${onde}.fields[${j}].name`, UMA_LINHA(LIMITES_DE_COMPONENTE.nomeDeCampo), visitar);
        visitarCampo(campo, "value", `${onde}.fields[${j}].value`, PARAGRAFO(LIMITES_DE_COMPONENTE.valorDeCampo), visitar);
    }
}
function percorrerTextosDosBlocos(blocos, visitar, raiz = "components") {
    if (!Array.isArray(blocos))
        return;
    for (const [i, bloco] of blocos.entries()) {
        if (!ehObjeto(bloco))
            continue;
        const onde = `${raiz}[${i}]`;
        if (bloco.type === "card") {
            visitarCartao(bloco, onde, visitar);
            continue;
        }
        const itens = bloco.items;
        if (!Array.isArray(itens))
            continue;
        for (const [j, item] of itens.entries())
            visitarItem(item, `${onde}.items[${j}]`, visitar);
    }
}
function percorrerTextosDoModal(modal, visitar, raiz = "") {
    if (!ehObjeto(modal))
        return;
    const prefixo = raiz === "" ? "" : `${raiz}.`;
    visitarCampo(modal, "title", `${prefixo}title`, UMA_LINHA(LIMITES_DE_COMPONENTE.titulo), visitar);
    const campos = modal.fields;
    if (!Array.isArray(campos))
        return;
    for (const [i, campo] of campos.entries()) {
        if (!ehObjeto(campo))
            continue;
        visitarCampo(campo, "label", `${prefixo}fields[${i}].label`, UMA_LINHA(LIMITES_DE_COMPONENTE.rotulo), visitar);
        visitarCampo(campo, "placeholder", `${prefixo}fields[${i}].placeholder`, UMA_LINHA(LIMITES_DE_COMPONENTE.descricao), visitar);
    }
}
function colher(percorrer) {
    const falhas = [];
    percorrer((campo, regua, valor) => {
        const falha = falhaDeTexto(valor, campo, regua.politica, regua.teto);
        if (!falha)
            return normalizarTextoDeConteudo(valor);
        falhas.push(falha);
        return undefined;
    });
    return falhas;
}
export function textosDosBlocos(blocos) {
    return coletar((visitar) => percorrerTextosDosBlocos(blocos, visitar));
}
export function textosDoModal(modal) {
    return coletar((visitar) => percorrerTextosDoModal(modal, visitar));
}
function coletar(percorrer) {
    const textos = [];
    percorrer((_campo, _regua, valor) => {
        textos.push(valor);
        return undefined;
    });
    return textos;
}
export function falhasDeTextoDosBlocos(blocos, raiz) {
    return colher((visitar) => percorrerTextosDosBlocos(blocos, visitar, raiz));
}
export function falhasDeTextoDoModal(modal, raiz) {
    return colher((visitar) => percorrerTextosDoModal(modal, visitar, raiz));
}
