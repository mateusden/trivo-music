export declare const ATRASO_INICIAL_MS = 1000;
/** Dobra a cada tentativa, para no teto, e sorteia ±20% em cima. */
export declare function atrasoDaTentativa(tentativa: number, tetoMs: number): number;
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
export declare function dormir(ms: number, sinal?: AbortSignal): Promise<void>;
export declare const TETO_DA_ESPERA_PEDIDA_MS: number;
export declare function esperaPedidaPeloServidor(segundos: number): number;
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
export declare function segundosPedidosPeloServidor(bruto: string | null): number | undefined;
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
export declare function esperarOuAbortar(promessa: Promise<void>, sinal: AbortSignal | undefined): Promise<void>;
