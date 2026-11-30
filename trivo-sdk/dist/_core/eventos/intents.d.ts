import { type EventoDoTrivo } from "./catalogo.js";
export type TipoDeEvento = EventoDoTrivo["type"];
export declare const INTENTS_DO_GATEWAY: {
    readonly messages: readonly ["message_create", "message_update", "message_delete"];
    readonly reactions: readonly ["reaction_update"];
    readonly typing: readonly ["typing_start"];
    readonly members: readonly ["member_add", "member_remove", "member_update"];
    readonly channels: readonly ["channel_create", "channel_update", "channel_delete"];
    readonly roles: readonly ["role_create", "role_update", "role_delete"];
    readonly server: readonly ["server_update", "server_delete"];
    readonly profiles: readonly ["profile_update"];
    readonly interactions: readonly ["interaction_create"];
    readonly installations: readonly ["app_install", "app_install_update", "app_uninstall"];
    readonly platform: readonly ["feature_update", "maintenance_update", "announcement_publish"];
};
export type IntentDoGateway = keyof typeof INTENTS_DO_GATEWAY;
export declare const INTENTS_VALIDAS: IntentDoGateway[];
export declare const INTENTS_PADRAO: readonly IntentDoGateway[];
export declare const INTENTS_DO_APP_SEM_ESCOPO: readonly IntentDoGateway[];
export declare const TIPOS_FORA_DE_INTENT: readonly ["connection_open", "connection_resume"];
export declare const TIPOS_SO_DE_SERVICO: readonly ["automod_item_pendente"];
export declare const TIPOS_QUE_NAO_ALCANCAM_APP: readonly TipoDeEvento[];
export declare const TIPOS_QUE_SO_ALCANCAM_APP: readonly TipoDeEvento[];
export declare const TIPOS_QUE_SO_INTERESSAM_A_APP: readonly TipoDeEvento[];
export declare function ehIntentDoGateway(valor: string): valor is IntentDoGateway;
export declare function tiposDasIntents(intents: readonly IntentDoGateway[]): ReadonlySet<TipoDeEvento>;
export type LeituraDeIntents = {
    ok: true;
    intents: IntentDoGateway[];
    tipos: ReadonlySet<TipoDeEvento>;
} | {
    ok: false;
    motivo: "vazia";
} | {
    ok: false;
    motivo: "desconhecidas";
    invalidas: string[];
};
export declare function analisarIntents(bruto: string | null): LeituraDeIntents;
export declare function tiposDoCatalogo(): TipoDeEvento[];
