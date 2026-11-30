import type { EventoDeReacao, EventoDoTrivo, INTENTS_DO_GATEWAY, IntentDoGateway, TIPOS_FORA_DE_INTENT } from "../_core/publico.js";
type TipoEmFamilia = (typeof INTENTS_DO_GATEWAY)[IntentDoGateway][number];
type TipoDeProtocolo = (typeof TIPOS_FORA_DE_INTENT)[number];
/** Os tipos do protocolo que um App de fato recebe. */
export type TrivoEventName = TipoEmFamilia | TipoDeProtocolo;
type PorTipo = {
    [E in EventoDoTrivo as E["type"]]: E;
};
export type TrivoDerivedEventName = "reaction_add" | "reaction_remove" | "ready";
export type TrivoEventMap = {
    [T in TrivoEventName]: PorTipo[T];
} & {
    reaction_add: EventoDeReacao & {
        reacted: true;
    };
    reaction_remove: EventoDeReacao & {
        reacted: false;
    };
    /**
     * O TERCEIRO derivado, e o de sempre: `ready` é `connection_open`.
     *
     * Ele não inventa nada — `connection_open` é evento do protocolo, está em
     * `TIPOS_FORA_DE_INTENT` e sempre pôde ser ouvido pelo nome dele. O apelido
     * existe porque é o primeiro `.on()` que qualquer pessoa escreve, e obrigá-la
     * a descobrir o nome do quadro de abertura é atrito sem troco.
     *
     * **A retomada NÃO dispara `ready`.** Uma queda curta volta dentro da janela
     * do `Last-Event-ID`, e o servidor manda `connection_resume` — evento
     * separado, de propósito. `ready` só volta quando a retomada não coube, e a
     * conexão nasceu de novo. Quem quer "voltei" em toda queda ouve os dois.
     */
    ready: PorTipo["connection_open"];
};
export type AnyEventName = keyof TrivoEventMap;
/**
 * A família de intent que cada nome derivado exige. Só serve à documentação e
 * ao aviso do SDK — quem filtra é o gateway, pelo `?intents=`.
 */
/**
 * `Record` COMPLETO com `null` para quem não exige intent — e não um `Partial`.
 *
 * O `Partial` deixava um derivado novo ficar de fora da tabela em silêncio, que
 * é justamente o silêncio que este aviso existe para acabar. Com o `Record`
 * inteiro, esquecer a entrada não compila.
 */
export declare const INTENT_DOS_DERIVADOS: Record<TrivoDerivedEventName, IntentDoGateway | null>;
export {};
