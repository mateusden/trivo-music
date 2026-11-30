import { z } from "../zod-do-trivo.js";
export declare const TIPOS_DE_COMANDO: readonly ["chat", "user", "message"];
export type TipoDeComando = (typeof TIPOS_DE_COMANDO)[number];
export declare const TIPOS_DE_OPCAO: readonly ["subcommand", "subcommand_group", "string", "integer", "number", "boolean", "user", "channel", "role"];
export type TipoDeOpcao = (typeof TIPOS_DE_OPCAO)[number];
export declare const TIPOS_DE_OPCAO_SIMPLES: readonly ["string", "integer", "number", "boolean", "user", "channel", "role"];
export type TipoDeOpcaoSimples = (typeof TIPOS_DE_OPCAO_SIMPLES)[number];
export declare const TIPOS_DE_OPCAO_DE_REFERENCIA: readonly ["user", "channel", "role"];
export type TipoDeOpcaoDeReferencia = (typeof TIPOS_DE_OPCAO_DE_REFERENCIA)[number];
export declare function ehOpcaoDeReferencia(tipo: string): tipo is TipoDeOpcaoDeReferencia;
export declare const LIMITES_DE_COMANDO: {
    readonly nome: 32;
    readonly descricao: 100;
    readonly opcoesPorNivel: 25;
    readonly escolhasPorOpcao: 25;
    readonly nosDaArvore: 100;
    readonly rotuloDeEscolha: 100;
    readonly valorDeEscolha: 200;
    readonly textoDeArgumento: 2000;
    readonly globaisPorApp: 100;
    readonly porServidorPorApp: 100;
    readonly visiveisPorServidor: 200;
    readonly listadosPorApp: 500;
    readonly bytesDaDefinicao: number;
};
export declare const esquemaDoNumeroDeComando: z.ZodNumber;
export declare const esquemaDaEscolha: z.ZodObject<{
    name: z.ZodString;
    value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
}, z.core.$strict>;
export type EscolhaDeOpcao = z.infer<typeof esquemaDaEscolha>;
export declare const esquemaDaOpcaoSimples: z.ZodObject<{
    type: z.ZodEnum<{
        string: "string";
        number: "number";
        boolean: "boolean";
        user: "user";
        integer: "integer";
        channel: "channel";
        role: "role";
    }>;
    name: z.ZodString;
    description: z.ZodString;
    required: z.ZodOptional<z.ZodBoolean>;
    choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    }, z.core.$strict>>>;
    autocomplete: z.ZodOptional<z.ZodBoolean>;
    minLength: z.ZodOptional<z.ZodNumber>;
    maxLength: z.ZodOptional<z.ZodNumber>;
    minValue: z.ZodOptional<z.ZodNumber>;
    maxValue: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>;
export type OpcaoSimples = z.infer<typeof esquemaDaOpcaoSimples>;
export type ArgumentoDeComando = OpcaoSimples;
export declare const esquemaDoSubcomando: z.ZodObject<{
    type: z.ZodLiteral<"subcommand">;
    name: z.ZodString;
    description: z.ZodString;
    options: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            string: "string";
            number: "number";
            boolean: "boolean";
            user: "user";
            integer: "integer";
            channel: "channel";
            role: "role";
        }>;
        name: z.ZodString;
        description: z.ZodString;
        required: z.ZodOptional<z.ZodBoolean>;
        choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        }, z.core.$strict>>>;
        autocomplete: z.ZodOptional<z.ZodBoolean>;
        minLength: z.ZodOptional<z.ZodNumber>;
        maxLength: z.ZodOptional<z.ZodNumber>;
        minValue: z.ZodOptional<z.ZodNumber>;
        maxValue: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>>>;
}, z.core.$strict>;
export type Subcomando = z.infer<typeof esquemaDoSubcomando>;
export declare const esquemaDoGrupoDeSubcomandos: z.ZodObject<{
    type: z.ZodLiteral<"subcommand_group">;
    name: z.ZodString;
    description: z.ZodString;
    options: z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<"subcommand">;
        name: z.ZodString;
        description: z.ZodString;
        options: z.ZodOptional<z.ZodArray<z.ZodObject<{
            type: z.ZodEnum<{
                string: "string";
                number: "number";
                boolean: "boolean";
                user: "user";
                integer: "integer";
                channel: "channel";
                role: "role";
            }>;
            name: z.ZodString;
            description: z.ZodString;
            required: z.ZodOptional<z.ZodBoolean>;
            choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
            }, z.core.$strict>>>;
            autocomplete: z.ZodOptional<z.ZodBoolean>;
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            minValue: z.ZodOptional<z.ZodNumber>;
            maxValue: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strict>>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type GrupoDeSubcomandos = z.infer<typeof esquemaDoGrupoDeSubcomandos>;
export declare const esquemaDaOpcao: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"subcommand_group">;
    name: z.ZodString;
    description: z.ZodString;
    options: z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<"subcommand">;
        name: z.ZodString;
        description: z.ZodString;
        options: z.ZodOptional<z.ZodArray<z.ZodObject<{
            type: z.ZodEnum<{
                string: "string";
                number: "number";
                boolean: "boolean";
                user: "user";
                integer: "integer";
                channel: "channel";
                role: "role";
            }>;
            name: z.ZodString;
            description: z.ZodString;
            required: z.ZodOptional<z.ZodBoolean>;
            choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
            }, z.core.$strict>>>;
            autocomplete: z.ZodOptional<z.ZodBoolean>;
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            minValue: z.ZodOptional<z.ZodNumber>;
            maxValue: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strict>>>;
    }, z.core.$strict>>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"subcommand">;
    name: z.ZodString;
    description: z.ZodString;
    options: z.ZodOptional<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            string: "string";
            number: "number";
            boolean: "boolean";
            user: "user";
            integer: "integer";
            channel: "channel";
            role: "role";
        }>;
        name: z.ZodString;
        description: z.ZodString;
        required: z.ZodOptional<z.ZodBoolean>;
        choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        }, z.core.$strict>>>;
        autocomplete: z.ZodOptional<z.ZodBoolean>;
        minLength: z.ZodOptional<z.ZodNumber>;
        maxLength: z.ZodOptional<z.ZodNumber>;
        minValue: z.ZodOptional<z.ZodNumber>;
        maxValue: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>>>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodEnum<{
        string: "string";
        number: "number";
        boolean: "boolean";
        user: "user";
        integer: "integer";
        channel: "channel";
        role: "role";
    }>;
    name: z.ZodString;
    description: z.ZodString;
    required: z.ZodOptional<z.ZodBoolean>;
    choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    }, z.core.$strict>>>;
    autocomplete: z.ZodOptional<z.ZodBoolean>;
    minLength: z.ZodOptional<z.ZodNumber>;
    maxLength: z.ZodOptional<z.ZodNumber>;
    minValue: z.ZodOptional<z.ZodNumber>;
    maxValue: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>]>;
export type OpcaoDeComando = z.infer<typeof esquemaDaOpcao>;
export declare const esquemaDaDefinicaoDeComando: z.ZodObject<{
    type: z.ZodEnum<{
        message: "message";
        chat: "chat";
        user: "user";
    }>;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    options: z.ZodOptional<z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"subcommand_group">;
        name: z.ZodString;
        description: z.ZodString;
        options: z.ZodArray<z.ZodObject<{
            type: z.ZodLiteral<"subcommand">;
            name: z.ZodString;
            description: z.ZodString;
            options: z.ZodOptional<z.ZodArray<z.ZodObject<{
                type: z.ZodEnum<{
                    string: "string";
                    number: "number";
                    boolean: "boolean";
                    user: "user";
                    integer: "integer";
                    channel: "channel";
                    role: "role";
                }>;
                name: z.ZodString;
                description: z.ZodString;
                required: z.ZodOptional<z.ZodBoolean>;
                choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
                }, z.core.$strict>>>;
                autocomplete: z.ZodOptional<z.ZodBoolean>;
                minLength: z.ZodOptional<z.ZodNumber>;
                maxLength: z.ZodOptional<z.ZodNumber>;
                minValue: z.ZodOptional<z.ZodNumber>;
                maxValue: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strict>>>;
        }, z.core.$strict>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"subcommand">;
        name: z.ZodString;
        description: z.ZodString;
        options: z.ZodOptional<z.ZodArray<z.ZodObject<{
            type: z.ZodEnum<{
                string: "string";
                number: "number";
                boolean: "boolean";
                user: "user";
                integer: "integer";
                channel: "channel";
                role: "role";
            }>;
            name: z.ZodString;
            description: z.ZodString;
            required: z.ZodOptional<z.ZodBoolean>;
            choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
            }, z.core.$strict>>>;
            autocomplete: z.ZodOptional<z.ZodBoolean>;
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            minValue: z.ZodOptional<z.ZodNumber>;
            maxValue: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strict>>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodEnum<{
            string: "string";
            number: "number";
            boolean: "boolean";
            user: "user";
            integer: "integer";
            channel: "channel";
            role: "role";
        }>;
        name: z.ZodString;
        description: z.ZodString;
        required: z.ZodOptional<z.ZodBoolean>;
        choices: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        }, z.core.$strict>>>;
        autocomplete: z.ZodOptional<z.ZodBoolean>;
        minLength: z.ZodOptional<z.ZodNumber>;
        maxLength: z.ZodOptional<z.ZodNumber>;
        minValue: z.ZodOptional<z.ZodNumber>;
        maxValue: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>]>>>;
    requiredPermission: z.ZodOptional<z.ZodNullable<z.ZodEnum<{
        administrador: "administrador";
        gerenciar_cargos: "gerenciar_cargos";
        gerenciar_canais: "gerenciar_canais";
        gerenciar_mensagens: "gerenciar_mensagens";
        publicar_avisos: "publicar_avisos";
        mencionar_todos: "mencionar_todos";
        criar_convite: "criar_convite";
        gerenciar_convites: "gerenciar_convites";
        gerenciar_servidor: "gerenciar_servidor";
        gerenciar_apps: "gerenciar_apps";
        expulsar_membros: "expulsar_membros";
        banir_membros: "banir_membros";
        desbanir_membros: "desbanir_membros";
        desconectar_de_chamada: "desconectar_de_chamada";
        mutar_microfone: "mutar_microfone";
        mutar_audio: "mutar_audio";
        ver_registro: "ver_registro";
    }>>>;
}, z.core.$strict>;
export type DefinicaoDeComando = z.infer<typeof esquemaDaDefinicaoDeComando>;
export type FalhaDeComando = {
    campo: string;
    erro: string;
};
export type ResultadoDaValidacao = {
    ok: true;
    comando: DefinicaoDeComando;
} | {
    ok: false;
    falhas: FalhaDeComando[];
};
export declare function textosDoComando(comando: DefinicaoDeComando): string[];
export declare function validarDefinicaoDeComando(entrada: unknown): ResultadoDaValidacao;
export declare function comandoEhExecutavel(comando: DefinicaoDeComando): boolean;
export type FolhaDeComando = {
    caminho: string;
    descricao: string;
    argumentos: readonly OpcaoSimples[];
};
export declare function folhasDoComando(comando: DefinicaoDeComando): FolhaDeComando[];
export declare const esquemaDasSugestoes: z.ZodArray<z.ZodObject<{
    name: z.ZodString;
    value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
}, z.core.$strict>>;
export type SugestoesDoAutocompletar = z.infer<typeof esquemaDasSugestoes>;
export type ValidacaoDeSugestoes = {
    ok: true;
} | {
    ok: false;
    erro: string;
};
export type LimitesDaOpcaoFocada = {
    minLength?: number;
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
};
export declare function validarSugestoes(sugestoes: SugestoesDoAutocompletar, tipoDaOpcao: TipoDeOpcao, limites?: LimitesDaOpcaoFocada): ValidacaoDeSugestoes;
