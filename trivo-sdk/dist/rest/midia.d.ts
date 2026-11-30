import type { ClasseDeMidiaDeApp } from "../_core/apps/midia.js";
import { type Transporte } from "./transporte.js";
/** O que a rota devolve: a chave, e as medidas do arquivo GRAVADO. */
export type UploadedMedia = {
    /** Os 32 hexadecimais que vão em `imageKey`, `thumbnailKey` ou `iconKey`. */
    key: string;
    width: number;
    height: number;
    bytes: number;
};
/** Os bytes, em qualquer forma que o `fetch` do seu runtime já saiba mandar. */
export type MediaContent = Blob | ArrayBuffer | Uint8Array;
export type UploadOptions = {
    serverId: string;
    file: MediaContent;
    /** Padrão: `imagem-de-cartao`. */
    class?: ClasseDeMidiaDeApp;
    /**
     * O canal onde a imagem vai aparecer, e a escolha tem consequência de
     * privacidade: COM canal, a imagem herda a escada dele; SEM canal, ela é
     * visível para a casa inteira — que é o que o ícone do App precisa ser, porque
     * ele aparece em todo canal onde o App fala.
     */
    channelId?: string;
    /** O nome do arquivo no formulário. Só aparece em log; o Trivo sorteia o dele. */
    filename?: string;
    contentType?: string;
};
export declare class TrivoMedia {
    private readonly transporte;
    constructor(transporte: Transporte);
    /**
     * Sobe uma imagem e devolve a CHAVE.
     *
     * O teto de bytes é conferido AQUI antes de a requisição sair, e é o único
     * lugar em que o SDK recusa mídia: formato, dimensões e cota são decisão do
     * pipeline do Trivo, que decodifica os bytes em vez de acreditar no que o
     * cabeçalho declara. Adiantar o peso vale a pena porque é o erro caro — oito
     * megabytes atravessam o túnel inteiro para voltar como `PAYLOAD_TOO_LARGE`.
     *
     * ```ts
     * const arte = await app.rest.media.upload({ serverId, file: bytes });
     * card().image(arte.key);
     * ```
     */
    upload(options: UploadOptions): Promise<UploadedMedia>;
}
