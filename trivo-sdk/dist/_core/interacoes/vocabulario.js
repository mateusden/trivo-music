export const TIPOS_DE_INTERACAO = [
    "command",
    "command_on_user",
    "command_on_message",
    "autocomplete",
    "component",
    "form",
];
export const ESTADOS_DA_INTERACAO = ["open", "confirmed", "answered", "declined"];
export const MODOS_DE_ENTREGA = ["gateway", "http"];
export const TIPOS_DE_ENTREGA = ["interaction", "probe"];
export const PORTAS_DA_CONFIRMACAO = ["body", "rest"];
export const TIPOS_DE_CONFIRMACAO = [
    "reply",
    "defer",
    "decline",
    "modal",
    "suggest",
    "update",
    "deferUpdate",
];
export const ESTADOS_DO_ENDPOINT = ["off", "probing", "active", "suspended"];
export const CABECALHOS_DA_ENTREGA = {
    app: "x-trivo-app",
    entrega: "x-trivo-delivery",
    timestamp: "x-trivo-timestamp",
    versao: "x-trivo-version",
    assinatura: "x-trivo-signature",
};
export const VERSAO_DA_ASSINATURA = "1";
export const TETO_DA_CARGA_DA_INTERACAO = 64 * 1024;
export const TETO_DO_CORPO_DA_ENTREGA = TETO_DA_CARGA_DA_INTERACAO * 3 + 1024;
export const MAXIMO_DE_ASSINATURAS_NA_ENTREGA = 4;
export const FORMATO_DA_ENTREGA = {
    entrega: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    timestamp: /^[0-9]{1,12}$/,
    keyId: /^ed25519-[A-Za-z0-9_-]{22}$/,
    assinatura: /^[A-Za-z0-9_-]{86}$/,
};
export const TETO_DO_CABECALHO_DE_ASSINATURA = MAXIMO_DE_ASSINATURAS_NA_ENTREGA * (30 + 1 + 86) + (MAXIMO_DE_ASSINATURAS_NA_ENTREGA - 1) * 2;
export const CABECALHO_DA_VERSAO = "x-trivo-api-version";
export const VERSOES_DA_API = [1];
export const VERSAO_ATUAL_DA_API = 1;
export function analisarVersaoDaApi(valor) {
    if (valor === null || valor === undefined || valor.trim() === "") {
        return { ok: true, versao: VERSAO_ATUAL_DA_API };
    }
    const pedacos = valor.split(",").map((cada) => cada.trim());
    const primeiro = pedacos[0] ?? "";
    const pedida = pedacos.every((cada) => cada === primeiro) ? primeiro : valor.trim();
    if (!/^(0|[1-9][0-9]*)$/.test(pedida))
        return { ok: false, pedida };
    const numero = Number(pedida);
    if (!VERSOES_DA_API.includes(numero))
        return { ok: false, pedida };
    return { ok: true, versao: numero };
}
