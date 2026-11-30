export declare const NOME_DE_EMOJI: RegExp;
export declare const TAMANHO_MINIMO_DO_NOME_DE_EMOJI = 2;
export declare const TAMANHO_MAXIMO_DO_NOME_DE_EMOJI = 32;
export declare function ehNomeDeEmoji(valor: string): boolean;
export declare const EMOJIS_PERSONALIZADOS_POR_MENSAGEM = 20;
export declare const LIMITE_DO_EMOJI: {
    readonly envioBytes: number;
    readonly gravadoBytes: number;
    readonly ladoServido: 128;
};
export type EmojiPublico = {
    id: string;
    name: string;
    animated: boolean;
    serverId: string;
};
export declare function sintaxeDeEmoji(emoji: {
    name: string;
    id: string;
    animated?: boolean;
}): string;
export declare const EMOJI_PERSONALIZADO: RegExp;
export type ReferenciaDeEmojiNoTexto = {
    idPublico: string;
    nome: string;
    animado: boolean;
};
export declare function emojisPersonalizadosNoTexto(conteudo: string): ReferenciaDeEmojiNoTexto[];
