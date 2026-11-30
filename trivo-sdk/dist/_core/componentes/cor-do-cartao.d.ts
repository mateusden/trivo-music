export declare const CORES_DE_CARTAO: readonly ["neutral", "accent", "success", "danger"];
export type CorDeCartao = (typeof CORES_DE_CARTAO)[number];
export declare const TEMAS: readonly ["escuro", "claro", "brasa"];
export type TemaDoTrivo = (typeof TEMAS)[number];
export declare const FUNDO_DO_CARTAO: Record<TemaDoTrivo, string>;
export declare const PISO_DE_CONTRASTE = 3;
export declare function ehCorHexadecimal(valor: string): boolean;
export declare function contraste(uma: string, outra: string): number;
export declare function corDaBarraPorTema(hex: string): Record<TemaDoTrivo, string | null>;
