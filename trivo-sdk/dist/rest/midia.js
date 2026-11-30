import { LIMITES_DA_MIDIA_DE_APP } from "../_core/apps/midia.js";
import { TrivoValidationError } from "../conteudo/erro.js";
import { rota } from "./transporte.js";
function tamanhoEmBytes(conteudo) {
    if (typeof Blob !== "undefined" && conteudo instanceof Blob)
        return conteudo.size;
    if (conteudo instanceof ArrayBuffer)
        return conteudo.byteLength;
    if (ArrayBuffer.isView(conteudo))
        return conteudo.byteLength;
    return null;
}
function comoBlob(conteudo, contentType) {
    if (typeof Blob !== "undefined" && conteudo instanceof Blob)
        return conteudo;
    return new Blob([conteudo], { type: contentType });
}
export class TrivoMedia {
    transporte;
    constructor(transporte) {
        this.transporte = transporte;
    }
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
    async upload(options) {
        const classe = options.class ?? "imagem-de-cartao";
        const teto = LIMITES_DA_MIDIA_DE_APP[classe].envioBytes;
        const tamanho = tamanhoEmBytes(options.file);
        if (tamanho !== null && tamanho > teto) {
            throw new TrivoValidationError([
                {
                    field: "file",
                    message: `A imagem tem ${tamanho} bytes e o teto de \`${classe}\` é ${teto}.`,
                    reason: "MUITO_LONGO",
                    limit: teto,
                    actual: tamanho,
                },
            ]);
        }
        const tipo = options.contentType ?? "application/octet-stream";
        const formulario = new FormData();
        formulario.append("arquivo", comoBlob(options.file, tipo), options.filename ?? "imagem");
        return this.transporte.pedir({
            method: "POST",
            path: rota("/api/servidores/:serverId/apps/me/midia", options),
            query: {
                class: classe,
                ...(options.channelId === undefined ? {} : { channel: options.channelId }),
            },
            form: formulario,
        });
    }
}
