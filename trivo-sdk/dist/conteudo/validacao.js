import { validarComponentes, validarModal } from "../_core/componentes/vocabulario.js";
import { comoIssue, TrivoValidationError } from "./erro.js";
function materializar(valor) {
    if (typeof valor !== "object" || valor === null)
        return valor;
    const comJson = valor;
    return typeof comJson.toJSON === "function"
        ? comJson.toJSON.call(valor)
        : valor;
}
/**
 * Os blocos prontos para viajar: construtores materializados e texto normalizado.
 *
 * Lança `TrivoValidationError` — e o `throw` é a decisão, contra devolver um
 * `{ ok: false }`. Um resultado obrigaria todo App a ramificar em toda
 * publicação, e o caso normal é aquele em que não há o que ramificar: o cartão
 * está certo. Quem quer o ramo tem `try`.
 */
export function blocosParaEnvio(blocos) {
    const crus = blocos.map(materializar);
    const lido = validarComponentes(crus);
    if (!lido.ok)
        throw new TrivoValidationError(lido.falhas.map(comoIssue));
    return lido.componentes;
}
/** O mesmo, para um formulário. */
export function modalParaEnvio(modal) {
    const lido = validarModal(materializar(modal));
    if (!lido.ok)
        throw new TrivoValidationError(lido.falhas.map(comoIssue));
    return lido.modal;
}
/**
 * O que vai no corpo quando `components` foi declarado, e nada quando não foi.
 *
 * A ausência e a lista vazia são coisas DIFERENTES no contrato do Trivo: numa
 * edição, ausente quer dizer "não toque nos botões" e `[]` quer dizer "tire os
 * botões". Por isso o `undefined` passa reto e o `[]` viaja.
 */
export function camposDeComponentes(blocos) {
    if (blocos === undefined)
        return {};
    if (blocos.length === 0)
        return { components: [] };
    return { components: blocosParaEnvio(blocos) };
}
