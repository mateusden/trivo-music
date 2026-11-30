import { z } from "../zod-do-trivo.js";
export declare const FECHAMENTOS_DO_GATEWAY: {
    readonly TRANSIENT_FAILURE: {
        readonly reconectar: true;
        readonly motivo: "A conexão caiu por um problema passageiro. Reconecte.";
    };
    readonly SERVER_RESTARTING: {
        readonly reconectar: true;
        readonly motivo: "O Trivo está reiniciando. Reconecte daqui a pouco.";
    };
    readonly AUTHORIZATION_LOST: {
        readonly reconectar: true;
        readonly motivo: "O App perdeu a autorização. Reconecte para receber a visão nova.";
    };
    readonly CONNECTION_LIMIT_EXCEEDED: {
        readonly reconectar: true;
        readonly motivo: "Este App passou do teto de conexões do gateway. Espere antes de abrir outra.";
    };
    readonly CREDENTIAL_REVOKED: {
        readonly reconectar: false;
        readonly motivo: "A credencial que abriu esta conexão foi revogada. Reconecte apenas com a credencial nova.";
    };
    readonly APP_DELETED: {
        readonly reconectar: false;
        readonly motivo: "Este App foi excluído. Não existe credencial com que reconectar.";
    };
    readonly OWNER_SANCTIONED: {
        readonly reconectar: false;
        readonly motivo: "A conta dona deste App está sancionada, e as conexões dele ficam fechadas.";
    };
    readonly APP_SANCTIONED: {
        readonly reconectar: false;
        readonly motivo: "Este App está suspenso ou banido pela plataforma. As conexões dele ficam fechadas.";
    };
    readonly FATAL_ERROR: {
        readonly reconectar: false;
        readonly motivo: "A conexão foi encerrada por um erro que tentar de novo não resolve.";
    };
};
export type CodigoDeFechamento = keyof typeof FECHAMENTOS_DO_GATEWAY;
export declare const CODIGOS_DE_FECHAMENTO: CodigoDeFechamento[];
export declare const esquemaDoQuadroDeConexaoEncerrada: z.ZodObject<{
    type: z.ZodLiteral<"connection_close">;
    code: z.ZodLiteral<"TRANSIENT_FAILURE" | "SERVER_RESTARTING" | "AUTHORIZATION_LOST" | "CONNECTION_LIMIT_EXCEEDED" | "CREDENTIAL_REVOKED" | "APP_DELETED" | "OWNER_SANCTIONED" | "APP_SANCTIONED" | "FATAL_ERROR">;
    message: z.ZodString;
    reconnect: z.ZodBoolean;
}, z.core.$strip>;
export type QuadroDeConexaoEncerrada = z.infer<typeof esquemaDoQuadroDeConexaoEncerrada>;
export declare function quadroDeConexaoEncerrada(codigo: CodigoDeFechamento): QuadroDeConexaoEncerrada;
