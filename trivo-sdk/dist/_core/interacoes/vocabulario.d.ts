export declare const TIPOS_DE_INTERACAO: readonly ["command", "command_on_user", "command_on_message", "autocomplete", "component", "form"];
export type TipoDeInteracao = (typeof TIPOS_DE_INTERACAO)[number];
export declare const ESTADOS_DA_INTERACAO: readonly ["open", "confirmed", "answered", "declined"];
export type EstadoDaInteracao = (typeof ESTADOS_DA_INTERACAO)[number];
export declare const MODOS_DE_ENTREGA: readonly ["gateway", "http"];
export type ModoDeEntrega = (typeof MODOS_DE_ENTREGA)[number];
export declare const TIPOS_DE_ENTREGA: readonly ["interaction", "probe"];
export type TipoDeEntrega = (typeof TIPOS_DE_ENTREGA)[number];
export declare const PORTAS_DA_CONFIRMACAO: readonly ["body", "rest"];
export type PortaDaConfirmacao = (typeof PORTAS_DA_CONFIRMACAO)[number];
export declare const TIPOS_DE_CONFIRMACAO: readonly ["reply", "defer", "decline", "modal", "suggest", "update", "deferUpdate"];
export type TipoDeConfirmacao = (typeof TIPOS_DE_CONFIRMACAO)[number];
export declare const ESTADOS_DO_ENDPOINT: readonly ["off", "probing", "active", "suspended"];
export type EstadoDoEndpoint = (typeof ESTADOS_DO_ENDPOINT)[number];
export declare const CABECALHOS_DA_ENTREGA: {
    readonly app: "x-trivo-app";
    readonly entrega: "x-trivo-delivery";
    readonly timestamp: "x-trivo-timestamp";
    readonly versao: "x-trivo-version";
    readonly assinatura: "x-trivo-signature";
};
export declare const VERSAO_DA_ASSINATURA = "1";
export declare const TETO_DA_CARGA_DA_INTERACAO: number;
export declare const TETO_DO_CORPO_DA_ENTREGA: number;
export declare const MAXIMO_DE_ASSINATURAS_NA_ENTREGA = 4;
export declare const FORMATO_DA_ENTREGA: {
    readonly entrega: RegExp;
    readonly timestamp: RegExp;
    readonly keyId: RegExp;
    readonly assinatura: RegExp;
};
export declare const TETO_DO_CABECALHO_DE_ASSINATURA: number;
export declare const CABECALHO_DA_VERSAO = "x-trivo-api-version";
export declare const VERSOES_DA_API: readonly [1];
export type VersaoDaApi = (typeof VERSOES_DA_API)[number];
export declare const VERSAO_ATUAL_DA_API: VersaoDaApi;
export type LeituraDaVersao = {
    ok: true;
    versao: VersaoDaApi;
} | {
    ok: false;
    pedida: string;
};
export declare function analisarVersaoDaApi(valor: string | null | undefined): LeituraDaVersao;
