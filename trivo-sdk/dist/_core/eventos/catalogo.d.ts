import { z } from "../zod-do-trivo.js";
export declare const esquemaDoParticipanteDeSala: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    microphoneMuted: z.ZodDefault<z.ZodBoolean>;
    camera: z.ZodDefault<z.ZodBoolean>;
    screen: z.ZodDefault<z.ZodBoolean>;
    deafened: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const MAXIMO_DE_PARTICIPANTES_NO_RESUMO = 64;
export declare const esquemaDoEventoDeOcupacao: z.ZodObject<{
    type: z.ZodLiteral<"channel_occupancy_update">;
    channelId: z.ZodString;
    serverId: z.ZodOptional<z.ZodString>;
    participants: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        microphoneMuted: z.ZodDefault<z.ZodBoolean>;
        camera: z.ZodDefault<z.ZodBoolean>;
        screen: z.ZodDefault<z.ZodBoolean>;
        deafened: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>;
    total: z.ZodOptional<z.ZodInt>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMudancaDeSala: z.ZodObject<{
    type: z.ZodLiteral<"voice_move">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    fromChannelId: z.ZodString;
    actionId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoEventoDoPalco: z.ZodObject<{
    type: z.ZodLiteral<"stage_update">;
    serverId: z.ZodString;
    channelId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeRotacaoDaSala: z.ZodObject<{
    type: z.ZodLiteral<"voice_key_rotation">;
    channelId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeServidorAtualizado: z.ZodObject<{
    type: z.ZodLiteral<"server_update">;
    serverId: z.ZodString;
    revision: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeServidorExcluido: z.ZodObject<{
    type: z.ZodLiteral<"server_delete">;
    serverId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoMembroDoEvento: z.ZodObject<{
    publicId: z.ZodString;
    displayName: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMembroEntrou: z.ZodObject<{
    type: z.ZodLiteral<"member_add">;
    serverId: z.ZodString;
    member: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const MOTIVOS_DE_SAIDA_DE_MEMBRO: readonly ["left", "kicked", "banned"];
export type MotivoDeSaidaDeMembro = (typeof MOTIVOS_DE_SAIDA_DE_MEMBRO)[number];
export declare const esquemaDoEventoDeMembroSaiu: z.ZodObject<{
    type: z.ZodLiteral<"member_remove">;
    serverId: z.ZodString;
    member: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
    reason: z.ZodEnum<{
        left: "left";
        kicked: "kicked";
        banned: "banned";
    }>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMembroAtualizado: z.ZodObject<{
    type: z.ZodLiteral<"member_update">;
    serverId: z.ZodString;
    member: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
    roles: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoCanalDoEvento: z.ZodObject<{
    publicId: z.ZodString;
    type: z.ZodEnum<{
        text: "text";
        voice: "voice";
        rules: "rules";
        announcements: "announcements";
        stage: "stage";
    }>;
    name: z.ZodString;
    position: z.ZodNumber;
    categoryId: z.ZodNullable<z.ZodString>;
    voiceLimit: z.ZodNullable<z.ZodNumber>;
    voiceBitrate: z.ZodNullable<z.ZodNumber>;
    topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    slowmodeSeconds: z.ZodOptional<z.ZodNumber>;
    ageRestricted: z.ZodBoolean;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCanalCriado: z.ZodObject<{
    type: z.ZodLiteral<"channel_create">;
    serverId: z.ZodString;
    channel: z.ZodObject<{
        publicId: z.ZodString;
        type: z.ZodEnum<{
            text: "text";
            voice: "voice";
            rules: "rules";
            announcements: "announcements";
            stage: "stage";
        }>;
        name: z.ZodString;
        position: z.ZodNumber;
        categoryId: z.ZodNullable<z.ZodString>;
        voiceLimit: z.ZodNullable<z.ZodNumber>;
        voiceBitrate: z.ZodNullable<z.ZodNumber>;
        topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        slowmodeSeconds: z.ZodOptional<z.ZodNumber>;
        ageRestricted: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCanalAtualizado: z.ZodObject<{
    type: z.ZodLiteral<"channel_update">;
    serverId: z.ZodString;
    channel: z.ZodObject<{
        publicId: z.ZodString;
        type: z.ZodEnum<{
            text: "text";
            voice: "voice";
            rules: "rules";
            announcements: "announcements";
            stage: "stage";
        }>;
        name: z.ZodString;
        position: z.ZodNumber;
        categoryId: z.ZodNullable<z.ZodString>;
        voiceLimit: z.ZodNullable<z.ZodNumber>;
        voiceBitrate: z.ZodNullable<z.ZodNumber>;
        topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        slowmodeSeconds: z.ZodOptional<z.ZodNumber>;
        ageRestricted: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCanalRemovido: z.ZodObject<{
    type: z.ZodLiteral<"channel_delete">;
    serverId: z.ZodString;
    channelId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoCargoDoEvento: z.ZodObject<{
    publicId: z.ZodString;
    name: z.ZodString;
    color: z.ZodString;
    position: z.ZodNumber;
    isBase: z.ZodBoolean;
    displaySeparately: z.ZodBoolean;
    permissions: z.ZodArray<z.ZodEnum<{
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
    }>>;
    fromApp: z.ZodBoolean;
    mentionable: z.ZodBoolean;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCargoCriado: z.ZodObject<{
    type: z.ZodLiteral<"role_create">;
    serverId: z.ZodString;
    role: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
        color: z.ZodString;
        position: z.ZodNumber;
        isBase: z.ZodBoolean;
        displaySeparately: z.ZodBoolean;
        permissions: z.ZodArray<z.ZodEnum<{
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
        }>>;
        fromApp: z.ZodBoolean;
        mentionable: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCargoAtualizado: z.ZodObject<{
    type: z.ZodLiteral<"role_update">;
    serverId: z.ZodString;
    role: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
        color: z.ZodString;
        position: z.ZodNumber;
        isBase: z.ZodBoolean;
        displaySeparately: z.ZodBoolean;
        permissions: z.ZodArray<z.ZodEnum<{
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
        }>>;
        fromApp: z.ZodBoolean;
        mentionable: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCargoRemovido: z.ZodObject<{
    type: z.ZodLiteral<"role_delete">;
    serverId: z.ZodString;
    roleId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDePresenca: z.ZodObject<{
    type: z.ZodLiteral<"presence_update">;
    userId: z.ZodString;
    presence: z.ZodEnum<{
        available: "available";
        away: "away";
        do_not_disturb: "do_not_disturb";
        offline: "offline";
    }>;
    servers: z.ZodDefault<z.ZodArray<z.ZodString>>;
    users: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDePresencaDeApp: z.ZodObject<{
    type: z.ZodLiteral<"app_presence_update">;
    appId: z.ZodString;
    presence: z.ZodEnum<{
        offline: "offline";
        online: "online";
    }>;
    servers: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeConexao: z.ZodObject<{
    type: z.ZodLiteral<"connection_open">;
    connectionId: z.ZodString;
    version: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeConexaoRetomada: z.ZodObject<{
    type: z.ZodLiteral<"connection_resume">;
    connectionId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoAnexoPublico: z.ZodObject<{
    key: z.ZodString;
    mimeType: z.ZodEnum<{
        "image/png": "image/png";
        "image/jpeg": "image/jpeg";
        "image/webp": "image/webp";
        "image/gif": "image/gif";
    }>;
    width: z.ZodNumber;
    height: z.ZodNumber;
    name: z.ZodString;
    spoiler: z.ZodBoolean;
    size: z.ZodOptional<z.ZodNumber>;
    hasPreview: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const esquemaDaMensagemPublica: z.ZodObject<{
    publicId: z.ZodString;
    channelId: z.ZodString;
    author: z.ZodNullable<z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
        app: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strip>>;
    content: z.ZodString;
    createdAt: z.ZodString;
    editedAt: z.ZodNullable<z.ZodString>;
    pinnedAt: z.ZodOptional<z.ZodString>;
    attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        mimeType: z.ZodEnum<{
            "image/png": "image/png";
            "image/jpeg": "image/jpeg";
            "image/webp": "image/webp";
            "image/gif": "image/gif";
        }>;
        width: z.ZodNumber;
        height: z.ZodNumber;
        name: z.ZodString;
        spoiler: z.ZodBoolean;
        size: z.ZodOptional<z.ZodNumber>;
        hasPreview: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>>>;
    components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        type: z.ZodLiteral<"row">;
        items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"button">;
            id: z.ZodString;
            label: z.ZodOptional<z.ZodString>;
            style: z.ZodOptional<z.ZodEnum<{
                success: "success";
                default: "default";
                danger: "danger";
                primary: "primary";
            }>>;
            emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"unicode">;
                value: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"custom">;
                id: z.ZodString;
            }, z.core.$strict>], "kind">>;
            disabled: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"link">;
            label: z.ZodString;
            url: z.ZodString;
            emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"unicode">;
                value: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"custom">;
                id: z.ZodString;
            }, z.core.$strict>], "kind">>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"select">;
            id: z.ZodString;
            placeholder: z.ZodOptional<z.ZodString>;
            options: z.ZodArray<z.ZodObject<{
                value: z.ZodString;
                label: z.ZodString;
                description: z.ZodOptional<z.ZodString>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                default: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>;
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
            disabled: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strict>]>>;
    }, z.core.$strict>, z.ZodObject<{
        type: z.ZodLiteral<"card">;
        title: z.ZodOptional<z.ZodString>;
        url: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
            success: "success";
            neutral: "neutral";
            accent: "accent";
            danger: "danger";
        }>, z.ZodString]>>;
        timestamp: z.ZodOptional<z.ZodString>;
        author: z.ZodOptional<z.ZodObject<{
            name: z.ZodString;
            url: z.ZodOptional<z.ZodString>;
            iconKey: z.ZodOptional<z.ZodString>;
        }, z.core.$strict>>;
        thumbnailKey: z.ZodOptional<z.ZodString>;
        imageKey: z.ZodOptional<z.ZodString>;
        fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            value: z.ZodString;
            inline: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strict>>>;
        footer: z.ZodOptional<z.ZodObject<{
            text: z.ZodString;
            iconKey: z.ZodOptional<z.ZodString>;
        }, z.core.$strict>>;
    }, z.core.$strict>], "type">>>;
    type: z.ZodOptional<z.ZodEnum<{
        normal: "normal";
        call: "call";
    }>>;
    clientRef: z.ZodOptional<z.ZodString>;
    franking: z.ZodOptional<z.ZodObject<{
        c: z.ZodString;
        t: z.ZodString;
    }, z.core.$strip>>;
    roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
    broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        everyone: "everyone";
        here: "here";
    }>>>;
    emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
    sticker: z.ZodOptional<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        serverId: z.ZodString;
    }, z.core.$strip>>;
    gif: z.ZodOptional<z.ZodObject<{
        provider: z.ZodLiteral<"klipy">;
        slug: z.ZodString;
        title: z.ZodOptional<z.ZodString>;
        url: z.ZodString;
        posterUrl: z.ZodOptional<z.ZodString>;
        format: z.ZodEnum<{
            webp: "webp";
            gif: "gif";
            mp4: "mp4";
            webm: "webm";
        }>;
        width: z.ZodInt;
        height: z.ZodInt;
    }, z.core.$strip>>;
    replyTo: z.ZodOptional<z.ZodObject<{
        messageId: z.ZodNullable<z.ZodString>;
        message: z.ZodNullable<z.ZodObject<{
            author: z.ZodNullable<z.ZodObject<{
                publicId: z.ZodString;
                displayName: z.ZodString;
                app: z.ZodOptional<z.ZodLiteral<true>>;
            }, z.core.$strip>>;
            content: z.ZodString;
            media: z.ZodOptional<z.ZodEnum<{
                gif: "gif";
                card: "card";
                attachment: "attachment";
                sticker: "sticker";
            }>>;
        }, z.core.$strip>>;
        notify: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMensagemCriada: z.ZodObject<{
    type: z.ZodLiteral<"message_create">;
    serverId: z.ZodString;
    message: z.ZodObject<{
        publicId: z.ZodString;
        channelId: z.ZodString;
        author: z.ZodNullable<z.ZodObject<{
            publicId: z.ZodString;
            displayName: z.ZodString;
            app: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
        content: z.ZodString;
        createdAt: z.ZodString;
        editedAt: z.ZodNullable<z.ZodString>;
        pinnedAt: z.ZodOptional<z.ZodString>;
        attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            mimeType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "image/gif": "image/gif";
            }>;
            width: z.ZodNumber;
            height: z.ZodNumber;
            name: z.ZodString;
            spoiler: z.ZodBoolean;
            size: z.ZodOptional<z.ZodNumber>;
            hasPreview: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>>>;
        components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"row">;
            items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
                type: z.ZodLiteral<"button">;
                id: z.ZodString;
                label: z.ZodOptional<z.ZodString>;
                style: z.ZodOptional<z.ZodEnum<{
                    success: "success";
                    default: "default";
                    danger: "danger";
                    primary: "primary";
                }>>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"link">;
                label: z.ZodString;
                url: z.ZodString;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"select">;
                id: z.ZodString;
                placeholder: z.ZodOptional<z.ZodString>;
                options: z.ZodArray<z.ZodObject<{
                    value: z.ZodString;
                    label: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                    emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"unicode">;
                        value: z.ZodString;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"custom">;
                        id: z.ZodString;
                    }, z.core.$strict>], "kind">>;
                    default: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"card">;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
                success: "success";
                neutral: "neutral";
                accent: "accent";
                danger: "danger";
            }>, z.ZodString]>>;
            timestamp: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodObject<{
                name: z.ZodString;
                url: z.ZodOptional<z.ZodString>;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
            thumbnailKey: z.ZodOptional<z.ZodString>;
            imageKey: z.ZodOptional<z.ZodString>;
            fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodString;
                inline: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>>;
            footer: z.ZodOptional<z.ZodObject<{
                text: z.ZodString;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "type">>>;
        type: z.ZodOptional<z.ZodEnum<{
            normal: "normal";
            call: "call";
        }>>;
        clientRef: z.ZodOptional<z.ZodString>;
        franking: z.ZodOptional<z.ZodObject<{
            c: z.ZodString;
            t: z.ZodString;
        }, z.core.$strip>>;
        roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>>;
        emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sticker: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            serverId: z.ZodString;
        }, z.core.$strip>>;
        gif: z.ZodOptional<z.ZodObject<{
            provider: z.ZodLiteral<"klipy">;
            slug: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            posterUrl: z.ZodOptional<z.ZodString>;
            format: z.ZodEnum<{
                webp: "webp";
                gif: "gif";
                mp4: "mp4";
                webm: "webm";
            }>;
            width: z.ZodInt;
            height: z.ZodInt;
        }, z.core.$strip>>;
        replyTo: z.ZodOptional<z.ZodObject<{
            messageId: z.ZodNullable<z.ZodString>;
            message: z.ZodNullable<z.ZodObject<{
                author: z.ZodNullable<z.ZodObject<{
                    publicId: z.ZodString;
                    displayName: z.ZodString;
                    app: z.ZodOptional<z.ZodLiteral<true>>;
                }, z.core.$strip>>;
                content: z.ZodString;
                media: z.ZodOptional<z.ZodEnum<{
                    gif: "gif";
                    card: "card";
                    attachment: "attachment";
                    sticker: "sticker";
                }>>;
            }, z.core.$strip>>;
            notify: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    mentions: z.ZodOptional<z.ZodObject<{
        broad: z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>;
        users: z.ZodArray<z.ZodString>;
        roles: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMensagemEditada: z.ZodObject<{
    type: z.ZodLiteral<"message_update">;
    serverId: z.ZodString;
    message: z.ZodObject<{
        publicId: z.ZodString;
        channelId: z.ZodString;
        author: z.ZodNullable<z.ZodObject<{
            publicId: z.ZodString;
            displayName: z.ZodString;
            app: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
        content: z.ZodString;
        createdAt: z.ZodString;
        editedAt: z.ZodNullable<z.ZodString>;
        pinnedAt: z.ZodOptional<z.ZodString>;
        attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            mimeType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "image/gif": "image/gif";
            }>;
            width: z.ZodNumber;
            height: z.ZodNumber;
            name: z.ZodString;
            spoiler: z.ZodBoolean;
            size: z.ZodOptional<z.ZodNumber>;
            hasPreview: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>>>;
        components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"row">;
            items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
                type: z.ZodLiteral<"button">;
                id: z.ZodString;
                label: z.ZodOptional<z.ZodString>;
                style: z.ZodOptional<z.ZodEnum<{
                    success: "success";
                    default: "default";
                    danger: "danger";
                    primary: "primary";
                }>>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"link">;
                label: z.ZodString;
                url: z.ZodString;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"select">;
                id: z.ZodString;
                placeholder: z.ZodOptional<z.ZodString>;
                options: z.ZodArray<z.ZodObject<{
                    value: z.ZodString;
                    label: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                    emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"unicode">;
                        value: z.ZodString;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"custom">;
                        id: z.ZodString;
                    }, z.core.$strict>], "kind">>;
                    default: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"card">;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
                success: "success";
                neutral: "neutral";
                accent: "accent";
                danger: "danger";
            }>, z.ZodString]>>;
            timestamp: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodObject<{
                name: z.ZodString;
                url: z.ZodOptional<z.ZodString>;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
            thumbnailKey: z.ZodOptional<z.ZodString>;
            imageKey: z.ZodOptional<z.ZodString>;
            fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodString;
                inline: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>>;
            footer: z.ZodOptional<z.ZodObject<{
                text: z.ZodString;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "type">>>;
        type: z.ZodOptional<z.ZodEnum<{
            normal: "normal";
            call: "call";
        }>>;
        clientRef: z.ZodOptional<z.ZodString>;
        franking: z.ZodOptional<z.ZodObject<{
            c: z.ZodString;
            t: z.ZodString;
        }, z.core.$strip>>;
        roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>>;
        emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sticker: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            serverId: z.ZodString;
        }, z.core.$strip>>;
        gif: z.ZodOptional<z.ZodObject<{
            provider: z.ZodLiteral<"klipy">;
            slug: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            posterUrl: z.ZodOptional<z.ZodString>;
            format: z.ZodEnum<{
                webp: "webp";
                gif: "gif";
                mp4: "mp4";
                webm: "webm";
            }>;
            width: z.ZodInt;
            height: z.ZodInt;
        }, z.core.$strip>>;
        replyTo: z.ZodOptional<z.ZodObject<{
            messageId: z.ZodNullable<z.ZodString>;
            message: z.ZodNullable<z.ZodObject<{
                author: z.ZodNullable<z.ZodObject<{
                    publicId: z.ZodString;
                    displayName: z.ZodString;
                    app: z.ZodOptional<z.ZodLiteral<true>>;
                }, z.core.$strip>>;
                content: z.ZodString;
                media: z.ZodOptional<z.ZodEnum<{
                    gif: "gif";
                    card: "card";
                    attachment: "attachment";
                    sticker: "sticker";
                }>>;
            }, z.core.$strip>>;
            notify: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMensagemApagada: z.ZodObject<{
    type: z.ZodLiteral<"message_delete">;
    serverId: z.ZodString;
    channelId: z.ZodString;
    messageId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoAtorDaReacao: z.ZodObject<{
    type: z.ZodEnum<{
        app: "app";
        user: "user";
    }>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeReacao: z.ZodObject<{
    type: z.ZodLiteral<"reaction_update">;
    serverId: z.ZodString;
    channelId: z.ZodString;
    messageId: z.ZodString;
    emoji: z.ZodString;
    count: z.ZodNumber;
    actor: z.ZodObject<{
        type: z.ZodEnum<{
            app: "app";
            user: "user";
        }>;
        id: z.ZodString;
    }, z.core.$strip>;
    reacted: z.ZodBoolean;
}, z.core.$strip>;
export declare const esquemaDoEventoDeDigitacao: z.ZodObject<{
    type: z.ZodLiteral<"typing_start">;
    serverId: z.ZodOptional<z.ZodString>;
    channelId: z.ZodOptional<z.ZodString>;
    dmId: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodArray<z.ZodString>>;
    userId: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeRelacao: z.ZodObject<{
    type: z.ZodLiteral<"relationship_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const TETO_DO_ENVELOPE_DE_DM = 32000;
export declare const esquemaDoEventoDeMensagemDeDm: z.ZodObject<{
    type: z.ZodLiteral<"dm_message_create">;
    to: z.ZodArray<z.ZodString>;
    message: z.ZodObject<{
        publicId: z.ZodString;
        channelId: z.ZodString;
        author: z.ZodNullable<z.ZodObject<{
            publicId: z.ZodString;
            displayName: z.ZodString;
            app: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
        createdAt: z.ZodString;
        editedAt: z.ZodNullable<z.ZodString>;
        pinnedAt: z.ZodOptional<z.ZodString>;
        attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            mimeType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "image/gif": "image/gif";
            }>;
            width: z.ZodNumber;
            height: z.ZodNumber;
            name: z.ZodString;
            spoiler: z.ZodBoolean;
            size: z.ZodOptional<z.ZodNumber>;
            hasPreview: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>>>;
        components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"row">;
            items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
                type: z.ZodLiteral<"button">;
                id: z.ZodString;
                label: z.ZodOptional<z.ZodString>;
                style: z.ZodOptional<z.ZodEnum<{
                    success: "success";
                    default: "default";
                    danger: "danger";
                    primary: "primary";
                }>>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"link">;
                label: z.ZodString;
                url: z.ZodString;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"select">;
                id: z.ZodString;
                placeholder: z.ZodOptional<z.ZodString>;
                options: z.ZodArray<z.ZodObject<{
                    value: z.ZodString;
                    label: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                    emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"unicode">;
                        value: z.ZodString;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"custom">;
                        id: z.ZodString;
                    }, z.core.$strict>], "kind">>;
                    default: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"card">;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
                success: "success";
                neutral: "neutral";
                accent: "accent";
                danger: "danger";
            }>, z.ZodString]>>;
            timestamp: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodObject<{
                name: z.ZodString;
                url: z.ZodOptional<z.ZodString>;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
            thumbnailKey: z.ZodOptional<z.ZodString>;
            imageKey: z.ZodOptional<z.ZodString>;
            fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodString;
                inline: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>>;
            footer: z.ZodOptional<z.ZodObject<{
                text: z.ZodString;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "type">>>;
        type: z.ZodOptional<z.ZodEnum<{
            normal: "normal";
            call: "call";
        }>>;
        clientRef: z.ZodOptional<z.ZodString>;
        franking: z.ZodOptional<z.ZodObject<{
            c: z.ZodString;
            t: z.ZodString;
        }, z.core.$strip>>;
        roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>>;
        emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sticker: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            serverId: z.ZodString;
        }, z.core.$strip>>;
        gif: z.ZodOptional<z.ZodObject<{
            provider: z.ZodLiteral<"klipy">;
            slug: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            posterUrl: z.ZodOptional<z.ZodString>;
            format: z.ZodEnum<{
                webp: "webp";
                gif: "gif";
                mp4: "mp4";
                webm: "webm";
            }>;
            width: z.ZodInt;
            height: z.ZodInt;
        }, z.core.$strip>>;
        content: z.ZodString;
        replyTo: z.ZodOptional<z.ZodObject<{
            messageId: z.ZodNullable<z.ZodString>;
            message: z.ZodNullable<z.ZodObject<{
                author: z.ZodNullable<z.ZodObject<{
                    publicId: z.ZodString;
                    displayName: z.ZodString;
                    app: z.ZodOptional<z.ZodLiteral<true>>;
                }, z.core.$strip>>;
                content: z.ZodString;
                media: z.ZodOptional<z.ZodEnum<{
                    gif: "gif";
                    card: "card";
                    attachment: "attachment";
                    sticker: "sticker";
                }>>;
            }, z.core.$strip>>;
            notify: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeMensagemDeDmApagada: z.ZodObject<{
    type: z.ZodLiteral<"dm_message_delete">;
    to: z.ZodArray<z.ZodString>;
    dmId: z.ZodString;
    messageId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeReacaoDeDm: z.ZodObject<{
    type: z.ZodLiteral<"dm_reaction_update">;
    to: z.ZodArray<z.ZodString>;
    dmId: z.ZodString;
    messageId: z.ZodString;
    emoji: z.ZodString;
    count: z.ZodNumber;
    userId: z.ZodString;
    reacted: z.ZodBoolean;
}, z.core.$strip>;
export declare const esquemaDoEventoDePerfilAtualizado: z.ZodObject<{
    type: z.ZodLiteral<"profile_update">;
    userId: z.ZodString;
    revision: z.ZodNumber;
    servers: z.ZodArray<z.ZodString>;
    users: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeRecurso: z.ZodObject<{
    type: z.ZodLiteral<"feature_update">;
    key: z.ZodString;
    enabled: z.ZodBoolean;
    publicReason: z.ZodDefault<z.ZodString>;
    regime: z.ZodDefault<z.ZodEnum<{
        produto: "produto";
        manutencao: "manutencao";
    }>>;
    until: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeManutencao: z.ZodObject<{
    type: z.ZodLiteral<"maintenance_update">;
    state: z.ZodEnum<{
        active: "active";
        normal: "normal";
        scheduled: "scheduled";
    }>;
    startsAt: z.ZodOptional<z.ZodString>;
    resumesAt: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    publicReason: z.ZodDefault<z.ZodString>;
    mode: z.ZodDefault<z.ZodEnum<{
        graceful: "graceful";
        immediate: "immediate";
    }>>;
    graceEndsAt: z.ZodOptional<z.ZodString>;
    readsAllowed: z.ZodDefault<z.ZodBoolean>;
    newSessions: z.ZodDefault<z.ZodBoolean>;
    now: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeCapacidades: z.ZodObject<{
    type: z.ZodLiteral<"capabilities_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoEventoDePreferenciaDeAviso: z.ZodObject<{
    type: z.ZodLiteral<"notification_settings_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeListaDeDms: z.ZodObject<{
    type: z.ZodLiteral<"dm_list_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeChamadaRecebida: z.ZodObject<{
    type: z.ZodLiteral<"call_ring_start">;
    to: z.ZodArray<z.ZodString>;
    callId: z.ZodString;
    dmId: z.ZodString;
    from: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
    remainingMs: z.ZodNumber;
}, z.core.$strip>;
export declare const MOTIVOS_DE_FIM_DE_CHAMADA: readonly ["accepted", "declined", "canceled", "expired", "unavailable"];
export type MotivoDeFimDeChamada = (typeof MOTIVOS_DE_FIM_DE_CHAMADA)[number];
export declare const esquemaDoEventoDeChamadaEncerrada: z.ZodObject<{
    type: z.ZodLiteral<"call_ring_end">;
    to: z.ZodArray<z.ZodString>;
    callId: z.ZodString;
    dmId: z.ZodString;
    reason: z.ZodEnum<{
        declined: "declined";
        accepted: "accepted";
        canceled: "canceled";
        expired: "expired";
        unavailable: "unavailable";
    }>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeComunicadoPublicado: z.ZodObject<{
    type: z.ZodLiteral<"announcement_publish">;
}, z.core.$strip>;
export declare const esquemaDoEventoDeItemDeAutomod: z.ZodObject<{
    type: z.ZodLiteral<"automod_item_pendente">;
    itemId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDoEventoDeLeituraDeComunicado: z.ZodObject<{
    type: z.ZodLiteral<"announcement_read_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeEstadoDeLeitura: z.ZodObject<{
    type: z.ZodLiteral<"read_state_update">;
    to: z.ZodArray<z.ZodString>;
    readChannel: z.ZodOptional<z.ZodString>;
    readServers: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeAvisoDeResposta: z.ZodObject<{
    type: z.ZodLiteral<"reply_notice">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    messageId: z.ZodString;
}, z.core.$strip>;
export declare const esquemaDaInteracaoDoEvento: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<{
        autocomplete: "autocomplete";
        command: "command";
        command_on_user: "command_on_user";
        command_on_message: "command_on_message";
        component: "component";
        form: "form";
    }>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    userId: z.ZodString;
    data: z.ZodUnknown;
    expiresInMs: z.ZodNumber;
}, z.core.$strip>;
export declare const esquemaDoEventoDeInteracaoCriada: z.ZodObject<{
    type: z.ZodLiteral<"interaction_create">;
    appId: z.ZodString;
    serverId: z.ZodString;
    interaction: z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            autocomplete: "autocomplete";
            command: "command";
            command_on_user: "command_on_user";
            command_on_message: "command_on_message";
            component: "component";
            form: "form";
        }>;
        serverId: z.ZodString;
        channelId: z.ZodString;
        userId: z.ZodString;
        data: z.ZodUnknown;
        expiresInMs: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeRespostaDeInteracao: z.ZodObject<{
    type: z.ZodLiteral<"interaction_response">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    app: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    content: z.ZodString;
    followup: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeSugestoes: z.ZodObject<{
    type: z.ZodLiteral<"interaction_suggestions">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    choices: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    }, z.core.$strict>>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeAceiteDeInteracao: z.ZodObject<{
    type: z.ZodLiteral<"interaction_accepted">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    expiresInMs: z.ZodNumber;
    quiet: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeModalDeInteracao: z.ZodObject<{
    type: z.ZodLiteral<"interaction_modal">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    app: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    modal: z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        fields: z.ZodArray<z.ZodObject<{
            type: z.ZodEnum<{
                text: "text";
                paragraph: "paragraph";
            }>;
            id: z.ZodString;
            label: z.ZodString;
            required: z.ZodOptional<z.ZodBoolean>;
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            placeholder: z.ZodOptional<z.ZodString>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strip>;
export declare const esquemaDoEventoDeAppInstalado: z.ZodObject<{
    scopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    pendingScopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    appId: z.ZodString;
    serverId: z.ZodString;
    actorId: z.ZodNullable<z.ZodString>;
    at: z.ZodString;
    type: z.ZodLiteral<"app_install">;
}, z.core.$strip>;
export declare const esquemaDoEventoDeAppAtualizado: z.ZodObject<{
    scopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    pendingScopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    appId: z.ZodString;
    serverId: z.ZodString;
    actorId: z.ZodNullable<z.ZodString>;
    at: z.ZodString;
    type: z.ZodLiteral<"app_install_update">;
}, z.core.$strip>;
export declare const esquemaDoEventoDeAppRemovido: z.ZodObject<{
    appId: z.ZodString;
    serverId: z.ZodString;
    actorId: z.ZodNullable<z.ZodString>;
    at: z.ZodString;
    type: z.ZodLiteral<"app_uninstall">;
}, z.core.$strip>;
export declare const esquemaDoEventoDoTrivo: z.ZodDiscriminatedUnion<[z.ZodObject<{
    scopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    pendingScopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    appId: z.ZodString;
    serverId: z.ZodString;
    actorId: z.ZodNullable<z.ZodString>;
    at: z.ZodString;
    type: z.ZodLiteral<"app_install">;
}, z.core.$strip>, z.ZodObject<{
    scopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    pendingScopes: z.ZodArray<z.ZodEnum<{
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
    }>>;
    appId: z.ZodString;
    serverId: z.ZodString;
    actorId: z.ZodNullable<z.ZodString>;
    at: z.ZodString;
    type: z.ZodLiteral<"app_install_update">;
}, z.core.$strip>, z.ZodObject<{
    appId: z.ZodString;
    serverId: z.ZodString;
    actorId: z.ZodNullable<z.ZodString>;
    at: z.ZodString;
    type: z.ZodLiteral<"app_uninstall">;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"notification_settings_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"dm_list_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"profile_update">;
    userId: z.ZodString;
    revision: z.ZodNumber;
    servers: z.ZodArray<z.ZodString>;
    users: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"feature_update">;
    key: z.ZodString;
    enabled: z.ZodBoolean;
    publicReason: z.ZodDefault<z.ZodString>;
    regime: z.ZodDefault<z.ZodEnum<{
        produto: "produto";
        manutencao: "manutencao";
    }>>;
    until: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"maintenance_update">;
    state: z.ZodEnum<{
        active: "active";
        normal: "normal";
        scheduled: "scheduled";
    }>;
    startsAt: z.ZodOptional<z.ZodString>;
    resumesAt: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    publicReason: z.ZodDefault<z.ZodString>;
    mode: z.ZodDefault<z.ZodEnum<{
        graceful: "graceful";
        immediate: "immediate";
    }>>;
    graceEndsAt: z.ZodOptional<z.ZodString>;
    readsAllowed: z.ZodDefault<z.ZodBoolean>;
    newSessions: z.ZodDefault<z.ZodBoolean>;
    now: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"capabilities_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"reply_notice">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    messageId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"channel_occupancy_update">;
    channelId: z.ZodString;
    serverId: z.ZodOptional<z.ZodString>;
    participants: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        microphoneMuted: z.ZodDefault<z.ZodBoolean>;
        camera: z.ZodDefault<z.ZodBoolean>;
        screen: z.ZodDefault<z.ZodBoolean>;
        deafened: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>>;
    total: z.ZodOptional<z.ZodInt>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"voice_move">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    fromChannelId: z.ZodString;
    actionId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"stage_update">;
    serverId: z.ZodString;
    channelId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"voice_key_rotation">;
    channelId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"server_update">;
    serverId: z.ZodString;
    revision: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"server_delete">;
    serverId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"member_add">;
    serverId: z.ZodString;
    member: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"member_remove">;
    serverId: z.ZodString;
    member: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
    reason: z.ZodEnum<{
        left: "left";
        kicked: "kicked";
        banned: "banned";
    }>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"member_update">;
    serverId: z.ZodString;
    member: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
    roles: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"channel_create">;
    serverId: z.ZodString;
    channel: z.ZodObject<{
        publicId: z.ZodString;
        type: z.ZodEnum<{
            text: "text";
            voice: "voice";
            rules: "rules";
            announcements: "announcements";
            stage: "stage";
        }>;
        name: z.ZodString;
        position: z.ZodNumber;
        categoryId: z.ZodNullable<z.ZodString>;
        voiceLimit: z.ZodNullable<z.ZodNumber>;
        voiceBitrate: z.ZodNullable<z.ZodNumber>;
        topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        slowmodeSeconds: z.ZodOptional<z.ZodNumber>;
        ageRestricted: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"channel_update">;
    serverId: z.ZodString;
    channel: z.ZodObject<{
        publicId: z.ZodString;
        type: z.ZodEnum<{
            text: "text";
            voice: "voice";
            rules: "rules";
            announcements: "announcements";
            stage: "stage";
        }>;
        name: z.ZodString;
        position: z.ZodNumber;
        categoryId: z.ZodNullable<z.ZodString>;
        voiceLimit: z.ZodNullable<z.ZodNumber>;
        voiceBitrate: z.ZodNullable<z.ZodNumber>;
        topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        slowmodeSeconds: z.ZodOptional<z.ZodNumber>;
        ageRestricted: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"channel_delete">;
    serverId: z.ZodString;
    channelId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"role_create">;
    serverId: z.ZodString;
    role: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
        color: z.ZodString;
        position: z.ZodNumber;
        isBase: z.ZodBoolean;
        displaySeparately: z.ZodBoolean;
        permissions: z.ZodArray<z.ZodEnum<{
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
        }>>;
        fromApp: z.ZodBoolean;
        mentionable: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"role_update">;
    serverId: z.ZodString;
    role: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
        color: z.ZodString;
        position: z.ZodNumber;
        isBase: z.ZodBoolean;
        displaySeparately: z.ZodBoolean;
        permissions: z.ZodArray<z.ZodEnum<{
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
        }>>;
        fromApp: z.ZodBoolean;
        mentionable: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"role_delete">;
    serverId: z.ZodString;
    roleId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"presence_update">;
    userId: z.ZodString;
    presence: z.ZodEnum<{
        available: "available";
        away: "away";
        do_not_disturb: "do_not_disturb";
        offline: "offline";
    }>;
    servers: z.ZodDefault<z.ZodArray<z.ZodString>>;
    users: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"app_presence_update">;
    appId: z.ZodString;
    presence: z.ZodEnum<{
        offline: "offline";
        online: "online";
    }>;
    servers: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"connection_open">;
    connectionId: z.ZodString;
    version: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"connection_resume">;
    connectionId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"message_create">;
    serverId: z.ZodString;
    message: z.ZodObject<{
        publicId: z.ZodString;
        channelId: z.ZodString;
        author: z.ZodNullable<z.ZodObject<{
            publicId: z.ZodString;
            displayName: z.ZodString;
            app: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
        content: z.ZodString;
        createdAt: z.ZodString;
        editedAt: z.ZodNullable<z.ZodString>;
        pinnedAt: z.ZodOptional<z.ZodString>;
        attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            mimeType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "image/gif": "image/gif";
            }>;
            width: z.ZodNumber;
            height: z.ZodNumber;
            name: z.ZodString;
            spoiler: z.ZodBoolean;
            size: z.ZodOptional<z.ZodNumber>;
            hasPreview: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>>>;
        components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"row">;
            items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
                type: z.ZodLiteral<"button">;
                id: z.ZodString;
                label: z.ZodOptional<z.ZodString>;
                style: z.ZodOptional<z.ZodEnum<{
                    success: "success";
                    default: "default";
                    danger: "danger";
                    primary: "primary";
                }>>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"link">;
                label: z.ZodString;
                url: z.ZodString;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"select">;
                id: z.ZodString;
                placeholder: z.ZodOptional<z.ZodString>;
                options: z.ZodArray<z.ZodObject<{
                    value: z.ZodString;
                    label: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                    emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"unicode">;
                        value: z.ZodString;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"custom">;
                        id: z.ZodString;
                    }, z.core.$strict>], "kind">>;
                    default: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"card">;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
                success: "success";
                neutral: "neutral";
                accent: "accent";
                danger: "danger";
            }>, z.ZodString]>>;
            timestamp: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodObject<{
                name: z.ZodString;
                url: z.ZodOptional<z.ZodString>;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
            thumbnailKey: z.ZodOptional<z.ZodString>;
            imageKey: z.ZodOptional<z.ZodString>;
            fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodString;
                inline: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>>;
            footer: z.ZodOptional<z.ZodObject<{
                text: z.ZodString;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "type">>>;
        type: z.ZodOptional<z.ZodEnum<{
            normal: "normal";
            call: "call";
        }>>;
        clientRef: z.ZodOptional<z.ZodString>;
        franking: z.ZodOptional<z.ZodObject<{
            c: z.ZodString;
            t: z.ZodString;
        }, z.core.$strip>>;
        roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>>;
        emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sticker: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            serverId: z.ZodString;
        }, z.core.$strip>>;
        gif: z.ZodOptional<z.ZodObject<{
            provider: z.ZodLiteral<"klipy">;
            slug: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            posterUrl: z.ZodOptional<z.ZodString>;
            format: z.ZodEnum<{
                webp: "webp";
                gif: "gif";
                mp4: "mp4";
                webm: "webm";
            }>;
            width: z.ZodInt;
            height: z.ZodInt;
        }, z.core.$strip>>;
        replyTo: z.ZodOptional<z.ZodObject<{
            messageId: z.ZodNullable<z.ZodString>;
            message: z.ZodNullable<z.ZodObject<{
                author: z.ZodNullable<z.ZodObject<{
                    publicId: z.ZodString;
                    displayName: z.ZodString;
                    app: z.ZodOptional<z.ZodLiteral<true>>;
                }, z.core.$strip>>;
                content: z.ZodString;
                media: z.ZodOptional<z.ZodEnum<{
                    gif: "gif";
                    card: "card";
                    attachment: "attachment";
                    sticker: "sticker";
                }>>;
            }, z.core.$strip>>;
            notify: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    mentions: z.ZodOptional<z.ZodObject<{
        broad: z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>;
        users: z.ZodArray<z.ZodString>;
        roles: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"message_update">;
    serverId: z.ZodString;
    message: z.ZodObject<{
        publicId: z.ZodString;
        channelId: z.ZodString;
        author: z.ZodNullable<z.ZodObject<{
            publicId: z.ZodString;
            displayName: z.ZodString;
            app: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
        content: z.ZodString;
        createdAt: z.ZodString;
        editedAt: z.ZodNullable<z.ZodString>;
        pinnedAt: z.ZodOptional<z.ZodString>;
        attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            mimeType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "image/gif": "image/gif";
            }>;
            width: z.ZodNumber;
            height: z.ZodNumber;
            name: z.ZodString;
            spoiler: z.ZodBoolean;
            size: z.ZodOptional<z.ZodNumber>;
            hasPreview: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>>>;
        components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"row">;
            items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
                type: z.ZodLiteral<"button">;
                id: z.ZodString;
                label: z.ZodOptional<z.ZodString>;
                style: z.ZodOptional<z.ZodEnum<{
                    success: "success";
                    default: "default";
                    danger: "danger";
                    primary: "primary";
                }>>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"link">;
                label: z.ZodString;
                url: z.ZodString;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"select">;
                id: z.ZodString;
                placeholder: z.ZodOptional<z.ZodString>;
                options: z.ZodArray<z.ZodObject<{
                    value: z.ZodString;
                    label: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                    emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"unicode">;
                        value: z.ZodString;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"custom">;
                        id: z.ZodString;
                    }, z.core.$strict>], "kind">>;
                    default: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"card">;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
                success: "success";
                neutral: "neutral";
                accent: "accent";
                danger: "danger";
            }>, z.ZodString]>>;
            timestamp: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodObject<{
                name: z.ZodString;
                url: z.ZodOptional<z.ZodString>;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
            thumbnailKey: z.ZodOptional<z.ZodString>;
            imageKey: z.ZodOptional<z.ZodString>;
            fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodString;
                inline: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>>;
            footer: z.ZodOptional<z.ZodObject<{
                text: z.ZodString;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "type">>>;
        type: z.ZodOptional<z.ZodEnum<{
            normal: "normal";
            call: "call";
        }>>;
        clientRef: z.ZodOptional<z.ZodString>;
        franking: z.ZodOptional<z.ZodObject<{
            c: z.ZodString;
            t: z.ZodString;
        }, z.core.$strip>>;
        roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>>;
        emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sticker: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            serverId: z.ZodString;
        }, z.core.$strip>>;
        gif: z.ZodOptional<z.ZodObject<{
            provider: z.ZodLiteral<"klipy">;
            slug: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            posterUrl: z.ZodOptional<z.ZodString>;
            format: z.ZodEnum<{
                webp: "webp";
                gif: "gif";
                mp4: "mp4";
                webm: "webm";
            }>;
            width: z.ZodInt;
            height: z.ZodInt;
        }, z.core.$strip>>;
        replyTo: z.ZodOptional<z.ZodObject<{
            messageId: z.ZodNullable<z.ZodString>;
            message: z.ZodNullable<z.ZodObject<{
                author: z.ZodNullable<z.ZodObject<{
                    publicId: z.ZodString;
                    displayName: z.ZodString;
                    app: z.ZodOptional<z.ZodLiteral<true>>;
                }, z.core.$strip>>;
                content: z.ZodString;
                media: z.ZodOptional<z.ZodEnum<{
                    gif: "gif";
                    card: "card";
                    attachment: "attachment";
                    sticker: "sticker";
                }>>;
            }, z.core.$strip>>;
            notify: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"message_delete">;
    serverId: z.ZodString;
    channelId: z.ZodString;
    messageId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"reaction_update">;
    serverId: z.ZodString;
    channelId: z.ZodString;
    messageId: z.ZodString;
    emoji: z.ZodString;
    count: z.ZodNumber;
    actor: z.ZodObject<{
        type: z.ZodEnum<{
            app: "app";
            user: "user";
        }>;
        id: z.ZodString;
    }, z.core.$strip>;
    reacted: z.ZodBoolean;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"typing_start">;
    serverId: z.ZodOptional<z.ZodString>;
    channelId: z.ZodOptional<z.ZodString>;
    dmId: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodArray<z.ZodString>>;
    userId: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"relationship_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"dm_message_create">;
    to: z.ZodArray<z.ZodString>;
    message: z.ZodObject<{
        publicId: z.ZodString;
        channelId: z.ZodString;
        author: z.ZodNullable<z.ZodObject<{
            publicId: z.ZodString;
            displayName: z.ZodString;
            app: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
        createdAt: z.ZodString;
        editedAt: z.ZodNullable<z.ZodString>;
        pinnedAt: z.ZodOptional<z.ZodString>;
        attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
            key: z.ZodString;
            mimeType: z.ZodEnum<{
                "image/png": "image/png";
                "image/jpeg": "image/jpeg";
                "image/webp": "image/webp";
                "image/gif": "image/gif";
            }>;
            width: z.ZodNumber;
            height: z.ZodNumber;
            name: z.ZodString;
            spoiler: z.ZodBoolean;
            size: z.ZodOptional<z.ZodNumber>;
            hasPreview: z.ZodOptional<z.ZodBoolean>;
        }, z.core.$strip>>>;
        components: z.ZodOptional<z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            type: z.ZodLiteral<"row">;
            items: z.ZodArray<z.ZodUnion<readonly [z.ZodObject<{
                type: z.ZodLiteral<"button">;
                id: z.ZodString;
                label: z.ZodOptional<z.ZodString>;
                style: z.ZodOptional<z.ZodEnum<{
                    success: "success";
                    default: "default";
                    danger: "danger";
                    primary: "primary";
                }>>;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"link">;
                label: z.ZodString;
                url: z.ZodString;
                emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"unicode">;
                    value: z.ZodString;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"custom">;
                    id: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>, z.ZodObject<{
                type: z.ZodLiteral<"select">;
                id: z.ZodString;
                placeholder: z.ZodOptional<z.ZodString>;
                options: z.ZodArray<z.ZodObject<{
                    value: z.ZodString;
                    label: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                    emoji: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"unicode">;
                        value: z.ZodString;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"custom">;
                        id: z.ZodString;
                    }, z.core.$strict>], "kind">>;
                    default: z.ZodOptional<z.ZodBoolean>;
                }, z.core.$strict>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
                disabled: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>]>>;
        }, z.core.$strict>, z.ZodObject<{
            type: z.ZodLiteral<"card">;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
            description: z.ZodOptional<z.ZodString>;
            color: z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
                success: "success";
                neutral: "neutral";
                accent: "accent";
                danger: "danger";
            }>, z.ZodString]>>;
            timestamp: z.ZodOptional<z.ZodString>;
            author: z.ZodOptional<z.ZodObject<{
                name: z.ZodString;
                url: z.ZodOptional<z.ZodString>;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
            thumbnailKey: z.ZodOptional<z.ZodString>;
            imageKey: z.ZodOptional<z.ZodString>;
            fields: z.ZodOptional<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                value: z.ZodString;
                inline: z.ZodOptional<z.ZodBoolean>;
            }, z.core.$strict>>>;
            footer: z.ZodOptional<z.ZodObject<{
                text: z.ZodString;
                iconKey: z.ZodOptional<z.ZodString>;
            }, z.core.$strict>>;
        }, z.core.$strict>], "type">>>;
        type: z.ZodOptional<z.ZodEnum<{
            normal: "normal";
            call: "call";
        }>>;
        clientRef: z.ZodOptional<z.ZodString>;
        franking: z.ZodOptional<z.ZodObject<{
            c: z.ZodString;
            t: z.ZodString;
        }, z.core.$strip>>;
        roleMentions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        broadMentions: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            everyone: "everyone";
            here: "here";
        }>>>;
        emojis: z.ZodOptional<z.ZodArray<z.ZodString>>;
        sticker: z.ZodOptional<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
            serverId: z.ZodString;
        }, z.core.$strip>>;
        gif: z.ZodOptional<z.ZodObject<{
            provider: z.ZodLiteral<"klipy">;
            slug: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            posterUrl: z.ZodOptional<z.ZodString>;
            format: z.ZodEnum<{
                webp: "webp";
                gif: "gif";
                mp4: "mp4";
                webm: "webm";
            }>;
            width: z.ZodInt;
            height: z.ZodInt;
        }, z.core.$strip>>;
        content: z.ZodString;
        replyTo: z.ZodOptional<z.ZodObject<{
            messageId: z.ZodNullable<z.ZodString>;
            message: z.ZodNullable<z.ZodObject<{
                author: z.ZodNullable<z.ZodObject<{
                    publicId: z.ZodString;
                    displayName: z.ZodString;
                    app: z.ZodOptional<z.ZodLiteral<true>>;
                }, z.core.$strip>>;
                content: z.ZodString;
                media: z.ZodOptional<z.ZodEnum<{
                    gif: "gif";
                    card: "card";
                    attachment: "attachment";
                    sticker: "sticker";
                }>>;
            }, z.core.$strip>>;
            notify: z.ZodOptional<z.ZodLiteral<true>>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"dm_message_delete">;
    to: z.ZodArray<z.ZodString>;
    dmId: z.ZodString;
    messageId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"dm_reaction_update">;
    to: z.ZodArray<z.ZodString>;
    dmId: z.ZodString;
    messageId: z.ZodString;
    emoji: z.ZodString;
    count: z.ZodNumber;
    userId: z.ZodString;
    reacted: z.ZodBoolean;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"call_ring_start">;
    to: z.ZodArray<z.ZodString>;
    callId: z.ZodString;
    dmId: z.ZodString;
    from: z.ZodObject<{
        publicId: z.ZodString;
        displayName: z.ZodString;
    }, z.core.$strip>;
    remainingMs: z.ZodNumber;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"call_ring_end">;
    to: z.ZodArray<z.ZodString>;
    callId: z.ZodString;
    dmId: z.ZodString;
    reason: z.ZodEnum<{
        declined: "declined";
        accepted: "accepted";
        canceled: "canceled";
        expired: "expired";
        unavailable: "unavailable";
    }>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"announcement_publish">;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"automod_item_pendente">;
    itemId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"announcement_read_update">;
    to: z.ZodArray<z.ZodString>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"read_state_update">;
    to: z.ZodArray<z.ZodString>;
    readChannel: z.ZodOptional<z.ZodString>;
    readServers: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"interaction_create">;
    appId: z.ZodString;
    serverId: z.ZodString;
    interaction: z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<{
            autocomplete: "autocomplete";
            command: "command";
            command_on_user: "command_on_user";
            command_on_message: "command_on_message";
            component: "component";
            form: "form";
        }>;
        serverId: z.ZodString;
        channelId: z.ZodString;
        userId: z.ZodString;
        data: z.ZodUnknown;
        expiresInMs: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"interaction_response">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    app: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    content: z.ZodString;
    followup: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"interaction_modal">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    app: z.ZodObject<{
        publicId: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    modal: z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        fields: z.ZodArray<z.ZodObject<{
            type: z.ZodEnum<{
                text: "text";
                paragraph: "paragraph";
            }>;
            id: z.ZodString;
            label: z.ZodString;
            required: z.ZodOptional<z.ZodBoolean>;
            minLength: z.ZodOptional<z.ZodNumber>;
            maxLength: z.ZodOptional<z.ZodNumber>;
            placeholder: z.ZodOptional<z.ZodString>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"interaction_accepted">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    expiresInMs: z.ZodNumber;
    quiet: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"interaction_suggestions">;
    to: z.ZodArray<z.ZodString>;
    serverId: z.ZodString;
    channelId: z.ZodString;
    interactionId: z.ZodString;
    choices: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    }, z.core.$strict>>;
}, z.core.$strip>], "type">;
export type ParticipanteDeSala = z.infer<typeof esquemaDoParticipanteDeSala>;
export type EventoDeServidorAtualizado = z.infer<typeof esquemaDoEventoDeServidorAtualizado>;
export type MembroDoEvento = z.infer<typeof esquemaDoMembroDoEvento>;
export type CanalDoEvento = z.infer<typeof esquemaDoCanalDoEvento>;
export type CargoDoEvento = z.infer<typeof esquemaDoCargoDoEvento>;
export type EventoDePresenca = z.infer<typeof esquemaDoEventoDePresenca>;
export type EventoDePresencaDeApp = z.infer<typeof esquemaDoEventoDePresencaDeApp>;
export type PresencaDeAppPublica = EventoDePresencaDeApp["presence"];
export type MensagemPublica = z.infer<typeof esquemaDaMensagemPublica>;
export type AnexoPublico = z.infer<typeof esquemaDoAnexoPublico>;
export type AtorDaReacao = z.infer<typeof esquemaDoAtorDaReacao>;
export type EventoDeReacao = z.infer<typeof esquemaDoEventoDeReacao>;
export type EventoDeDigitacao = z.infer<typeof esquemaDoEventoDeDigitacao>;
export type EventoDeOcupacao = z.infer<typeof esquemaDoEventoDeOcupacao>;
export type EventoDeMudancaDeSala = z.infer<typeof esquemaDoEventoDeMudancaDeSala>;
export type EventoDoPalco = z.infer<typeof esquemaDoEventoDoPalco>;
export type EventoDeRotacaoDaSala = z.infer<typeof esquemaDoEventoDeRotacaoDaSala>;
export type EventoDeRecurso = z.infer<typeof esquemaDoEventoDeRecurso>;
export type EventoDeManutencao = z.infer<typeof esquemaDoEventoDeManutencao>;
export type EventoDeCapacidades = z.infer<typeof esquemaDoEventoDeCapacidades>;
export type EventoDeAvisoDeResposta = z.infer<typeof esquemaDoEventoDeAvisoDeResposta>;
export type EventoDePreferenciaDeAviso = z.infer<typeof esquemaDoEventoDePreferenciaDeAviso>;
export type EventoDeChamadaRecebida = z.infer<typeof esquemaDoEventoDeChamadaRecebida>;
export type EventoDeChamadaEncerrada = z.infer<typeof esquemaDoEventoDeChamadaEncerrada>;
export type EventoDeComunicadoPublicado = z.infer<typeof esquemaDoEventoDeComunicadoPublicado>;
export type EventoDeLeituraDeComunicado = z.infer<typeof esquemaDoEventoDeLeituraDeComunicado>;
export type EventoDeEstadoDeLeitura = z.infer<typeof esquemaDoEventoDeEstadoDeLeitura>;
export type InteracaoDoEvento = z.infer<typeof esquemaDaInteracaoDoEvento>;
export type EventoDeInteracaoCriada = z.infer<typeof esquemaDoEventoDeInteracaoCriada>;
export type EventoDeRespostaDeInteracao = z.infer<typeof esquemaDoEventoDeRespostaDeInteracao>;
export type EventoDeAppInstalado = z.infer<typeof esquemaDoEventoDeAppInstalado>;
export type EventoDeAppAtualizado = z.infer<typeof esquemaDoEventoDeAppAtualizado>;
export type EventoDeAppRemovido = z.infer<typeof esquemaDoEventoDeAppRemovido>;
export type EventoDoTrivo = z.infer<typeof esquemaDoEventoDoTrivo>;
type SemOServidor<T> = T extends unknown ? Omit<T, "serverId"> : never;
export type MudancaDoServidor = SemOServidor<Extract<EventoDoTrivo, {
    type: "member_add" | "member_remove" | "member_update" | "channel_create" | "channel_update" | "channel_delete" | "role_create" | "role_update" | "role_delete";
}>>;
export {};
