export declare const TETO_DE_EMOJIS_POR_MENSAGEM = 20;
export declare const EMOJIS_DE_REACAO: readonly ["👍", "❤️", "😂", "😮", "😢", "🎉"];
export type EmojiDeReacao = string;
export declare const PREFIXO_DE_EMOJI_CUSTOM = "custom:";
export declare function emojiDeReacaoCanonico(valor: string): string | null;
export declare function ehEmojiDeReacao(valor: string): valor is EmojiDeReacao;
export type ReferenciaDeReacao = {
    tipo: "unicode";
    emoji: string;
} | {
    tipo: "custom";
    idPublico: string;
};
export declare function referenciaDeReacaoCanonica(valor: string): ReferenciaDeReacao | null;
export declare function guardadoDaReacao(referencia: ReferenciaDeReacao): string;
export declare function ehReferenciaDeReacao(valor: string): boolean;
export type ReacaoAgregada = {
    emoji: EmojiDeReacao;
    count: number;
    reacted: boolean;
};
