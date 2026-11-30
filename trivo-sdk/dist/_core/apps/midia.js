export const CHAVE_DE_MIDIA_DE_APP = /^[0-9a-f]{32}$/;
export const CLASSES_DE_MIDIA_DE_APP = ["imagem-de-cartao", "icone-de-app"];
export function ehClasseDeMidiaDeApp(valor) {
    return CLASSES_DE_MIDIA_DE_APP.includes(valor);
}
export const LIMITES_DA_MIDIA_DE_APP = {
    "imagem-de-cartao": {
        envioBytes: 8 * 1024 * 1024,
        gravadoBytes: 8 * 1024 * 1024,
        ladoServido: 4096,
        quadrado: false,
        presaAMensagem: true,
    },
    "icone-de-app": {
        envioBytes: 1024 * 1024,
        gravadoBytes: 512 * 1024,
        ladoServido: 256,
        quadrado: true,
        presaAMensagem: false,
    },
};
export const ICONES_DE_APP_POR_INSTALACAO = 16;
