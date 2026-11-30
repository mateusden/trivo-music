import type { ComponentesDaMensagem, ModalDeApp } from "../_core/publico.js";
/** O que um bloco pode ser: o objeto pronto, ou um construtor que o monta. */
export type BlockLike<T> = T | {
    toJSON(): T;
};
export type MessageBlock = BlockLike<ComponentesDaMensagem[number]>;
/** A lista que `sendMessage`, `reply`, `update` e `edit` aceitam. */
export type MessageBlocks = readonly MessageBlock[];
export type ModalLike = BlockLike<ModalDeApp>;
/**
 * Os blocos prontos para viajar: construtores materializados e texto normalizado.
 *
 * Lança `TrivoValidationError` — e o `throw` é a decisão, contra devolver um
 * `{ ok: false }`. Um resultado obrigaria todo App a ramificar em toda
 * publicação, e o caso normal é aquele em que não há o que ramificar: o cartão
 * está certo. Quem quer o ramo tem `try`.
 */
export declare function blocosParaEnvio(blocos: MessageBlocks): ComponentesDaMensagem;
/** O mesmo, para um formulário. */
export declare function modalParaEnvio(modal: ModalLike): ModalDeApp;
/**
 * O que vai no corpo quando `components` foi declarado, e nada quando não foi.
 *
 * A ausência e a lista vazia são coisas DIFERENTES no contrato do Trivo: numa
 * edição, ausente quer dizer "não toque nos botões" e `[]` quer dizer "tire os
 * botões". Por isso o `undefined` passa reto e o `[]` viaja.
 */
export declare function camposDeComponentes(blocos: MessageBlocks | undefined): {
    components?: ComponentesDaMensagem;
};
