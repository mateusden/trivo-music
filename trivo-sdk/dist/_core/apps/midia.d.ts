export declare const CHAVE_DE_MIDIA_DE_APP: RegExp;
export declare const CLASSES_DE_MIDIA_DE_APP: readonly ["imagem-de-cartao", "icone-de-app"];
export type ClasseDeMidiaDeApp = (typeof CLASSES_DE_MIDIA_DE_APP)[number];
export declare function ehClasseDeMidiaDeApp(valor: string): valor is ClasseDeMidiaDeApp;
export type LimiteDeMidiaDeApp = {
    envioBytes: number;
    gravadoBytes: number;
    ladoServido: number;
    quadrado: boolean;
    presaAMensagem: boolean;
};
export declare const LIMITES_DA_MIDIA_DE_APP: Record<ClasseDeMidiaDeApp, LimiteDeMidiaDeApp>;
export declare const ICONES_DE_APP_POR_INSTALACAO = 16;
