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
export const INTENT_DOS_DERIVADOS = {
    reaction_add: "reactions",
    reaction_remove: "reactions",
    // `connection_open` é quadro de protocolo: nenhuma declaração de intent o
    // desliga, então não há o que avisar.
    ready: null,
};
