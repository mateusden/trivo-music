import { z } from "../zod-do-trivo.js";
import { type FalhaDeTexto } from "../texto/conteudo.js";
export { LIMITES_DE_COMPONENTE } from "./limites.js";
export type { LimitesDeComponente } from "./limites.js";
export { CORES_DE_CARTAO } from "./cor-do-cartao.js";
export type { CorDeCartao } from "./cor-do-cartao.js";
export declare const ESTILOS_DE_BOTAO: readonly ["default", "primary", "danger", "success"];
export type EstiloDeBotao = (typeof ESTILOS_DE_BOTAO)[number];
export declare const TIPOS_DE_ITEM: readonly ["button", "link", "select"];
export type TipoDeItem = (typeof TIPOS_DE_ITEM)[number];
export declare const TIPOS_DE_BLOCO: readonly ["row", "card"];
export type TipoDeBloco = (typeof TIPOS_DE_BLOCO)[number];
export declare const TIPOS_DE_CAMPO: readonly ["text", "paragraph"];
export type TipoDeCampo = (typeof TIPOS_DE_CAMPO)[number];
export declare const esquemaDaReferenciaDeEmoji: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"unicode">;
    value: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"custom">;
    id: z.ZodString;
}, z.core.$strict>], "kind">;
export type ReferenciaDeEmoji = z.infer<typeof esquemaDaReferenciaDeEmoji>;
export declare const esquemaDoBotao: z.ZodObject<{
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
}, z.core.$strict>;
export type BotaoDeApp = z.infer<typeof esquemaDoBotao>;
export declare const esquemaDoLink: z.ZodObject<{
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
}, z.core.$strict>;
export type LinkDeApp = z.infer<typeof esquemaDoLink>;
export declare const esquemaDaOpcaoDeSelecao: z.ZodObject<{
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
}, z.core.$strict>;
export type OpcaoDeSelecao = z.infer<typeof esquemaDaOpcaoDeSelecao>;
export declare const esquemaDaSelecao: z.ZodObject<{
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
}, z.core.$strict>;
export type SelecaoDeApp = z.infer<typeof esquemaDaSelecao>;
export declare const esquemaDoItem: z.ZodUnion<readonly [z.ZodObject<{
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
}, z.core.$strict>]>;
export type ItemDeComponente = z.infer<typeof esquemaDoItem>;
export declare const esquemaDaLinha: z.ZodObject<{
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
}, z.core.$strict>;
export type LinhaDeComponentes = z.infer<typeof esquemaDaLinha>;
export declare const esquemaDoCampoDeCartao: z.ZodObject<{
    name: z.ZodString;
    value: z.ZodString;
    inline: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strict>;
export type CampoDeCartao = z.infer<typeof esquemaDoCampoDeCartao>;
export declare const esquemaDoAutorDoCartao: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodOptional<z.ZodString>;
    iconKey: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type AutorDoCartao = z.infer<typeof esquemaDoAutorDoCartao>;
export declare const esquemaDoRodapeDoCartao: z.ZodObject<{
    text: z.ZodString;
    iconKey: z.ZodOptional<z.ZodString>;
}, z.core.$strict>;
export type RodapeDoCartao = z.infer<typeof esquemaDoRodapeDoCartao>;
export declare const esquemaDoCartao: z.ZodObject<{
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
}, z.core.$strict>;
export type CartaoDeApp = z.infer<typeof esquemaDoCartao>;
export declare const esquemaDoBloco: z.ZodDiscriminatedUnion<[z.ZodObject<{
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
}, z.core.$strict>], "type">;
export type BlocoDeComponentes = z.infer<typeof esquemaDoBloco>;
export declare const esquemaDosComponentes: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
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
}, z.core.$strict>], "type">>;
export type ComponentesDaMensagem = z.infer<typeof esquemaDosComponentes>;
export declare const esquemaDoCampoDeModal: z.ZodObject<{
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
}, z.core.$strict>;
export type CampoDeModal = z.infer<typeof esquemaDoCampoDeModal>;
export declare const esquemaDoModal: z.ZodObject<{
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
export type ModalDeApp = z.infer<typeof esquemaDoModal>;
export type FalhaDeComponente = {
    campo: string;
    erro: string;
    texto?: FalhaDeTexto;
};
export type ValidacaoDeComponentes = {
    ok: true;
    componentes: ComponentesDaMensagem;
} | {
    ok: false;
    falhas: FalhaDeComponente[];
};
export declare function validarComponentes(entrada: unknown): ValidacaoDeComponentes;
export type ChaveDeMidiaDoCartao = {
    campo: string;
    chave: string;
    classe: "imagem-de-cartao" | "icone-de-app";
};
export declare function chavesDeMidiaDosBlocos(blocos: readonly BlocoDeComponentes[]): ChaveDeMidiaDoCartao[];
export declare function textoMencionavelDosBlocos(blocos: readonly BlocoDeComponentes[] | null | undefined): string;
export type ValidacaoDeModal = {
    ok: true;
    modal: ModalDeApp;
} | {
    ok: false;
    falhas: FalhaDeComponente[];
};
export declare function validarModal(entrada: unknown): ValidacaoDeModal;
export declare const esquemaDoAcionamentoDeComponente: z.ZodObject<{
    componentId: z.ZodString;
    values: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strict>;
export type AcionamentoDeComponente = z.infer<typeof esquemaDoAcionamentoDeComponente>;
export declare const esquemaDoEnvioDeModal: z.ZodObject<{
    modalId: z.ZodString;
    fields: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        value: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type EnvioDeModal = z.infer<typeof esquemaDoEnvioDeModal>;
export type ValidacaoDoEnvioDeModal = {
    ok: true;
    valores: {
        id: string;
        value: string;
    }[];
} | {
    ok: false;
    erro: string;
};
export declare function validarEnvioDeModal(modal: ModalDeApp, envio: EnvioDeModal): ValidacaoDoEnvioDeModal;
