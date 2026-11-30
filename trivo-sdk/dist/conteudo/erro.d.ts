import type { FalhaDeComponente } from "../_core/componentes/vocabulario.js";
/** Uma falha, no vocabulário que o servidor também usa. */
export type ValidationIssue = {
    /** O caminho como você o digitou: `components[0].fields[2].value`. */
    field: string;
    /** A frase da recusa, em português, a MESMA que o Trivo devolveria. */
    message: string;
    /**
     * O vocabulário FECHADO da recusa de texto, quando é dela que se trata.
     * Ausente nas outras — um cartão vazio, um `select` largo demais, uma URL que
     * não é `https:` não são falha de um caractere.
     */
    reason?: "MUITO_LONGO" | "CARACTERE_PROIBIDO" | "QUEBRA_NAO_PERMITIDA";
    /** O que o campo aceita, quando a recusa é de tamanho. */
    limit?: number;
    /** O que o campo tem, quando a recusa é de tamanho. */
    actual?: number;
    /** `U+0000`, quando um caractere foi o problema. */
    codePoint?: string;
    /** O índice dele contando PONTOS DE CÓDIGO a partir do zero. */
    position?: number;
    /**
     * Uma frase dizendo o que aquele campo aceita — "é de uma linha", "aceita
     * parágrafos". Ela vem do Trivo e responde a pergunta seguinte à recusa, que
     * é sempre a mesma: então o que cabe aqui?
     */
    accepts?: string;
};
export declare class TrivoValidationError extends Error {
    readonly name = "TrivoValidationError";
    /** Todas as falhas. A primeira é a que dá o `message` deste erro. */
    readonly issues: readonly ValidationIssue[];
    constructor(issues: readonly ValidationIssue[]);
    /** O caminho do primeiro problema. É o que quase todo `catch` quer. */
    get field(): string;
    get reason(): ValidationIssue["reason"];
    /** O teto do campo que estourou, quando a recusa foi de tamanho. */
    get limit(): number | undefined;
    get actual(): number | undefined;
    get codePoint(): string | undefined;
    get position(): number | undefined;
}
/**
 * A falha do Trivo na forma que este SDK publica.
 *
 * O `texto` do núcleo carrega tamanho, ponto e posição em campos aninhados; aqui
 * eles sobem um nível, porque quem escreve `catch` ramifica em campo e não em
 * objeto opcional dentro de objeto opcional.
 */
export declare function comoIssue(falha: FalhaDeComponente): ValidationIssue;
