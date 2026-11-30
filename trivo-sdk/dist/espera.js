// A espera crescente, num lugar só — o REST e o gateway usam a mesma régua.
//
// TETO e RUÍDO não são enfeite. Sem teto, a sexta tentativa dorme meia hora e o
// bot parece morto; sem ruído, dez processos derrubados pelo mesmo deploy
// voltam no mesmo milissegundo e derrubam de novo o que acabou de subir.
export const ATRASO_INICIAL_MS = 1_000;
/** Dobra a cada tentativa, para no teto, e sorteia ±20% em cima. */
export function atrasoDaTentativa(tentativa, tetoMs) {
    const dobrado = ATRASO_INICIAL_MS * 2 ** Math.max(0, tentativa);
    const base = Math.min(dobrado, tetoMs);
    const ruido = base * 0.2 * (Math.random() * 2 - 1);
    return Math.max(0, Math.round(base + ruido));
}
/**
 * Dormir SEGURANDO o processo de pé, e sem ignorar o cancelamento: um bot que
 * está desligando não pode ficar preso trinta segundos num `setTimeout`.
 *
 * O temporizador daqui NÃO leva `unref()`, e a ausência é o conserto de um
 * defeito real: quem chama esta função é o backoff de reconexão, a espera do
 * `Retry-After` e a sondagem da caixa — as três esperas em que a única
 * pendência do processo é justamente ela. Com `unref()`, um bot que só ouvia
 * eventos SAÍA COM CÓDIGO 0 no meio do `await`: nenhum supervisor reiniciava,
 * o último log dizia "reconectando", e a chamada de 429 evaporava sem erro.
 *
 * O vigia de silêncio, que é quem de fato não pode segurar o processo, tem
 * `unref()` próprio em `gateway/conexao.ts` — ele nunca passou por aqui.
 */
export function dormir(ms, sinal) {
    if (sinal?.aborted)
        return Promise.resolve();
    return new Promise((resolver) => {
        const relogio = setTimeout(() => {
            sinal?.removeEventListener("abort", aoAbortar);
            resolver();
        }, ms);
        function aoAbortar() {
            clearTimeout(relogio);
            resolver();
        }
        sinal?.addEventListener("abort", aoAbortar, { once: true });
    });
}
// ============================================================================
// A ESPERA QUE O SERVIDOR PEDIU — e por que ela também leva ruído.
// ============================================================================
// `Retry-After` não é invenção do SDK, então o teto de backoff não a apara. Mas
// ela é o MESMO número para todo mundo: cem chamadas que levaram 429 juntas
// leem "60" juntas e voltam no mesmo milissegundo, e o segundo 429 é garantido.
// O ruído aqui é SÓ PARA CIMA — voltar antes do prazo seria desobedecer o
// servidor; voltar espalhado dentro do segundo seguinte não é.
//
// E ela tem TETO DE SANIDADE. O caminho REST já recusa espera maior que
// `maxRetryDelayMs` antes de chegar aqui, mas a abertura do gateway não recusa
// nada: um `Retry-After: 86400` — de um proxy confuso, de um WAF ou de um
// servidor com defeito — parava o bot por um dia, sem log e sem nada que quem
// integra pudesse fazer. Acima de cinco minutos o SDK volta ANTES do prazo, de
// propósito: o 429 seguinte é uma resposta, e um bot parado por um dia não é.
export const TETO_DA_ESPERA_PEDIDA_MS = 5 * 60_000;
export function esperaPedidaPeloServidor(segundos) {
    const pedido = Number.isFinite(segundos) ? Math.max(0, segundos) * 1000 : 0;
    const base = Math.min(pedido, TETO_DA_ESPERA_PEDIDA_MS);
    return Math.round(base + base * 0.2 * Math.random());
}
/**
 * Os segundos de um `Retry-After`, ou `undefined` quando ele não veio.
 *
 * `Number(null)` É ZERO, e era esse o defeito: `Headers.get` devolve `null`
 * quando o cabeçalho falta, e `Number.isFinite(0) && 0 >= 0` dizia "o servidor
 * pediu zero segundo". O resultado era uma espera ZERO onde devia haver
 * backoff — todo 503 sem cabeçalho reconectava na hora, em laço, contra um
 * servidor que já estava doente. É a mesma família do `??` que não cai no outro
 * ramo porque `""` não é `null` (o primeiro defeito da negociação de
 * versão).
 *
 * Ausente, vazio e não-numérico respondem a MESMA coisa: `undefined`, que é o
 * que faz quem chama voltar para a régua dele. O `Retry-After` do HTTP também
 * admite data, e nenhuma porta do Trivo a emite — data vira `NaN` e cai aqui,
 * que é o lado certo de errar.
 */
export function segundosPedidosPeloServidor(bruto) {
    if (bruto === null)
        return undefined;
    const texto = bruto.trim();
    if (texto === "")
        return undefined;
    const segundos = Number(texto);
    return Number.isFinite(segundos) && segundos >= 0 ? segundos : undefined;
}
/**
 * Espera a promessa, ou o aborto — o que vier primeiro — E LIMPA O OUVINTE.
 *
 * Existe para as esperas que NÃO têm relógio próprio: `dormir` já ouve o sinal
 * porque tem prazo, e uma promessa de contrapressão não tem. Sem ela, todo
 * `await` sem prazo vira um desligamento que não desliga.
 *
 * A LIMPEZA é o ponto, e a ausência dela era um defeito de verdade. A forma
 * anterior (`Promise.race([respiro, ateAbortar(sinal)])`) pendurava um ouvinte
 * de `abort` a cada volta e nunca o tirava: no transporte de caixa isso é UM
 * POR SEGUNDO no mesmo sinal, que vive a conexão inteira — memória que só
 * cresce, mais o aviso de teto de ouvintes do Node no log de quem integra. O
 * `once: true` só recolhe o ouvinte que DISPARA, e o que vence essa corrida
 * quase sempre é o outro lado.
 */
export function esperarOuAbortar(promessa, sinal) {
    if (sinal === undefined)
        return promessa;
    if (sinal.aborted)
        return Promise.resolve();
    return new Promise((resolver) => {
        const aoAbortar = () => resolver();
        sinal.addEventListener("abort", aoAbortar, { once: true });
        promessa
            .catch(() => { })
            .finally(() => {
            sinal.removeEventListener("abort", aoAbortar);
            resolver();
        });
    });
}
