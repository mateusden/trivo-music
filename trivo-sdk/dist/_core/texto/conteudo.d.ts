import { z } from "../zod-do-trivo.js";
export declare const JUNTADOR_DE_EMOJI = 8205;
export declare function pontoInvisivelProibido(ponto: number): boolean;
export declare const MAXIMO_DE_MARCAS_SEGUIDAS = 8;
export declare function posicoesRecusadas(pontos: readonly number[], proibido: (ponto: number, posicao: number) => boolean): Generator<number>;
export declare function temCaractereVisivel(texto: string): boolean;
export declare function pontosDe(valor: string): number[];
export type PoliticaDeTexto = "uma-linha" | "paragrafo";
export type CodigoDeFalhaDeTexto = "CARACTERE_PROIBIDO" | "QUEBRA_NAO_PERMITIDA" | "MUITO_LONGO";
export type FalhaDeTexto = {
    campo: string;
    codigo: CodigoDeFalhaDeTexto;
    ponto?: string;
    posicao?: number;
    tamanho?: {
        tem: number;
        teto: number;
    };
    aceito: string;
};
export declare function grafiaDoPonto(ponto: number): string;
export declare function normalizarTextoDeConteudo(valor: string): string;
export declare function falhaDeTexto(valor: string, campo: string, politica: PoliticaDeTexto, teto?: number): FalhaDeTexto | null;
export declare function mensagemDaFalhaDeTexto(falha: FalhaDeTexto): string;
export declare function textoPelaRegua(politica: PoliticaDeTexto, teto: number): z.ZodPipe<z.ZodString, z.ZodTransform<string, string>>;
