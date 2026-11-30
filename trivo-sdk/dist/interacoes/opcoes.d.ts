import type { CommandDefinition } from "../rest/tipos.js";
/** O que o Trivo manda por argumento preenchido. */
export type OptionValue = string | number | boolean;
type ArgumentoRecebido = {
    name: string;
    type: string;
    value: OptionValue;
};
type NomesDeOpcoes<Opcoes> = Opcoes extends readonly (infer Opcao)[] ? Opcao extends {
    name: infer Nome extends string;
} ? Opcao extends {
    options?: infer Dentro;
} ? Nome | NomesDeOpcoes<Dentro> : Nome : never : never;
/**
 * Os nomes de argumento que esta definição declara.
 *
 * `string` quando a definição não foi capturada literalmente (`defineCommand`
 * é o que a captura): sem ela não há o que conferir, e recusar tudo faria a
 * versão sem tipos parar de compilar.
 */
export type CommandOptionName<D> = D extends {
    options: infer Opcoes;
} ? [NomesDeOpcoes<Opcoes>] extends [never] ? string : NomesDeOpcoes<Opcoes> : string;
/**
 * Guarda a definição com os literais intactos, para o handler saber os nomes.
 *
 * Sem ela, `{ name: "cidade" }` num objeto comum vira `string` e o compilador
 * não tem o que oferecer. O `const` do parâmetro de tipo é o que preserva a
 * árvore inteira; em execução a função devolve o mesmo objeto e não faz nada.
 */
export declare function defineCommand<const D extends CommandDefinition>(definicao: D): D;
/**
 * Os argumentos de uma interação de comando, lidos por nome e por tipo.
 *
 * `get*` devolve `undefined` no argumento ausente ou de outro tipo; `require*`
 * lança. A diferença existe porque as duas são legítimas: um argumento
 * opcional PODE não vir, e um obrigatório que não veio é bug de quem chamou —
 * e a exceção com o nome do campo dentro é melhor do que um `undefined`
 * viajando três funções adiante.
 */
export declare class CommandOptions<Nome extends string = string> {
    private readonly porNome;
    constructor(brutos: unknown);
    /** O valor cru, sem conferir tipo. */
    get(name: Nome): OptionValue | undefined;
    has(name: Nome): boolean;
    getString(name: Nome): string | undefined;
    /**
     * `integer` e `number` chegam os dois como número — a diferença entre eles é
     * do que o Trivo ACEITA na entrada, e não da forma do valor.
     */
    getNumber(name: Nome): number | undefined;
    getBoolean(name: Nome): boolean | undefined;
    /** O id público da pessoa escolhida num argumento `user`. */
    getUser(name: Nome): string | undefined;
    /** O id público do canal escolhido num argumento `channel`. */
    getChannel(name: Nome): string | undefined;
    /** O id público do cargo escolhido num argumento `role`. */
    getRole(name: Nome): string | undefined;
    requireUser(name: Nome): string;
    requireChannel(name: Nome): string;
    requireRole(name: Nome): string;
    private referencia;
    requireString(name: Nome): string;
    requireNumber(name: Nome): number;
    requireBoolean(name: Nome): boolean;
    /** Tudo o que veio, na ordem em que veio. Para log e para depuração. */
    all(): ArgumentoRecebido[];
    private exigir;
}
export {};
