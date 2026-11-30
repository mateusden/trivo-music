import type { CodigoDeErro } from "./_core/publico.js";
/**
 * O código do catálogo — ou um código NOVO, de um Trivo mais recente que este
 * SDK.
 *
 * O `string & {}` não é enfeite: o autocompletar oferece os códigos conhecidos do catálogo e o
 * compilador ainda aceita o próximo, que vai existir antes de o SDK ser atualizado.
 * Fechar a união aqui obrigaria a publicar uma versão do SDK a cada código novo
 * do servidor, e faria um `switch` exaustivo mentir sobre o futuro.
 *
 * **No pacote publicado, `CodigoDeErro` é a fatia que um App pode RECEBER.** O
 * Trivo tem recusas que só existem em superfícies que credencial de App não
 * alcança, e oferecê-las no autocompletar de quem integra seria vocabulário que
 * nunca vai chegar naquele `catch`. Quem estreita é o build (o embutidor do
 * núcleo), a partir da lista que o próprio núcleo declara — não há uma segunda
 * cópia a manter, e `publicacao.test.ts` recusa qualquer divergência.
 */
export type ErrorCode = CodigoDeErro | (string & {});
export declare const ACOES_SUGERIDAS: Partial<Record<CodigoDeErro, string>>;
export type TrivoErrorDetails = {
    /**
     * `null` quando a resposta NÃO carregava o contrato de erro do Trivo: um
     * proxy no meio, um balanceador, uma falha de rede antes de chegar. Nesses
     * casos o que vale é `status` (e `0` quando nem resposta houve).
     */
    code: ErrorCode | null;
    status: number;
    /** O `Retry-After` da resposta, em segundos, quando ele veio. */
    retryAfterSeconds?: number | undefined;
    /** O corpo desserializado, com os extras do catálogo (`currentRevision`, `validIntents`, `ref`…). */
    body?: unknown;
    cause?: unknown;
};
export declare class TrivoError extends Error {
    readonly name = "TrivoError";
    readonly code: ErrorCode | null;
    readonly status: number;
    readonly retryAfterSeconds: number | undefined;
    readonly body: unknown;
    constructor(message: string, details: TrivoErrorDetails);
    /**
     * O açúcar que evita a comparação torta. `erro.is("MISSING_PERMISSION")` lê
     * melhor do que `erro.code === "MISSING_PERMISSION"` numa cadeia de `else if`,
     * e aceita uma lista para o caso comum de tratar dois códigos igual.
     */
    is(...codes: readonly ErrorCode[]): boolean;
    /**
     * O QUE FAZER — uma frase de orientação, quando o código tem uma.
     *
     * `null` para recusa sem contrato do Trivo (proxy no meio, rede) e para
     * código que este SDK ainda não conhece. Ela é texto, e nenhuma decisão do
     * seu código deve depender dela: quem ramifica ramifica em `code`.
     */
    get hint(): string | null;
    /**
     * Repetir esta chamada tem chance de dar certo sem ninguém mexer em nada?
     *
     * É a mesma régua que o transporte cumpre sozinho, publicada para quem
     * escreve fila própria por cima do SDK. `MISSING_PERMISSION` é `false`
     * porque só um humano no servidor conserta; `RATE_LIMIT_EXCEEDED` é `true`
     * porque o tempo conserta.
     */
    get retriable(): boolean;
    /**
     * A revisão que o servidor tem AGORA, quando a recusa foi `STALE_REVISION`.
     *
     * Ela existe para quem for reenviar decidir o que fazer — e não para o SDK
     * reenviar sozinho: a revisão é controle de concorrência otimista, e repetir
     * a mutação com a revisão nova é exatamente sobrescrever cegamente a mudança
     * de outra pessoa, que é o que a revisão existe para impedir.
     */
    get currentRevision(): string | null;
    /**
     * ONDE o texto foi recusado, quando a recusa foi `INVALID_TEXT`.
     *
     * `field` é o caminho na grafia que você digitou
     * (`components[0].fields[2].value`), `codePoint` é a grafia Unicode do
     * caractere (`U+0000`) e `position` é o índice dele contando PONTOS DE
     * CÓDIGO a partir do zero — não unidades UTF-16, para um emoji antes do erro
     * não deslocar a conta em dois.
     *
     * Acessor, e não campo do construtor, pela mesma razão de `currentRevision`:
     * é extra de UMA recusa, e um campo sempre `null` em todas as outras seria
     * ruído em cada erro que quem integra inspeciona.
     */
    get textIssue(): {
        field: string;
        codePoint: string;
        position: number;
    } | null;
    /**
     * O INSTANTE da liberação do balde (ISO-8601), quando a recusa foi
     * `RATE_LIMIT_EXCEEDED` e o servidor o conhecia.
     *
     * Ele é acessor, e não campo do construtor, pela mesma razão que
     * `currentRevision`: é extra de UMA recusa, e um campo sempre `undefined` em
     * todas as outras seria ruído em cada erro que quem integra inspeciona.
     *
     * `null` também quando o balde NÃO sabe a hora — `consumirLimite` responde
     * sim/não sobre uma janela fixa e não guarda o instante. Nesses casos o que
     * existe é `retryAfterSeconds`, e é por ele que se espera.
     */
    get resetAt(): string | null;
}
/** O corpo de erro do Trivo, lido sem confiar em nada. */
export declare function lerCorpoDeErro(corpo: unknown): {
    code: string | null;
    message: string | null;
};
