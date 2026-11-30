import type { IntentDoGateway } from "./_core/publico.js";
import type { OrdemDeEntrega } from "./despacho.js";
import type { VoiceOptions } from "./voz/voz.js";
export declare const TOKEN_ENV_VAR = "TRIVO_APP_TOKEN";
export declare const BASE_URL_ENV_VAR = "TRIVO_BASE_URL";
export type TrivoAppOptions = {
    /** O token do App. Padrão: `process.env.TRIVO_APP_TOKEN`. */
    token?: string;
    /** A origem do Trivo (`https://…`). Padrão: `process.env.TRIVO_BASE_URL`. */
    baseUrl?: string;
    /**
     * As famílias de evento que este App quer receber.
     *
     * Omitir é diferente de declarar vazio, e a diferença é do protocolo: sem o
     * parâmetro o gateway entrega o conjunto padrão (tudo menos `typing`);
     * declarar uma lista vazia é bug de quem integra e o gateway recusa dizendo
     * isso. O SDK repassa a decisão em vez de escondê-la.
     */
    intents?: readonly IntentDoGateway[];
    /** Quantas tentativas no total (a primeira inclusive) uma chamada REST faz. */
    maxAttempts?: number;
    /**
     * O TETO da espera que o SDK cumpre sozinho. Acima disso ele devolve o erro
     * com `retryAfterSeconds` e sai da frente — dormir dez minutos dentro de uma
     * chamada que quem escreveu acha que é rápida é pior do que a recusa.
     */
    maxRetryDelayMs?: number;
    /**
     * Quanto silêncio no gateway conta como conexão morta.
     *
     * O servidor bate a cada 25 s (`: batimento`), e quem detecta o silêncio é o
     * cliente — é o sentido inverso do handshake que quem vem de outra plataforma
     * espera. O padrão são dois batimentos perdidos mais folga.
     */
    gatewaySilenceMs?: number;
    /**
     * COMO os eventos chegam.
     *
     * `"stream"` é o fluxo SSE, e é o que se quer sempre que a rede deixa.
     * `"mailbox"` é o recuo em JSON: o Trivo guarda os eventos numa caixa e o SDK
     * pergunta de tempos em tempos.
     *
     * `"auto"` (o padrão) começa no fluxo e RECUA sozinho quando ele não flui —
     * o caso é concreto e não hipotético: um proxy que segura a resposta inteira
     * antes de entregá-la faz o `GET` responder 200 e nenhum byte chegar. Sem o
     * recuo, o SDK reconecta para sempre contra uma porta que abre e não fala.
     */
    transport?: "auto" | "stream" | "mailbox";
    /**
     * De quanto em quanto tempo perguntar à caixa. O balde do servidor é de 90
     * leituras por minuto, e o padrão de 1 s cabe nele com folga — é também a
     * cadência que a caixa foi desenhada para servir.
     */
    mailboxPollMs?: number;
    /**
     * Quantos handlers seus podem estar em voo ao mesmo tempo.
     *
     * O SDK nunca esperou um handler terminar para entregar o próximo — um
     * handler lento não trava os outros, e isso continua igual. O que este teto
     * acrescenta é o CHÃO: sem ele, uma rajada de mil eventos vira mil handlers
     * vivos, mil chamadas REST em voo e um processo que cresce até morrer.
     *
     * `0` desliga o teto. O padrão é folgado de propósito: ele existe para o
     * pico patológico, não para regular o uso normal.
     */
    handlerConcurrency?: number;
    /**
     * O que precisa chegar EM ORDEM.
     *
     * `"none"` (o padrão) não promete ordem nenhuma entre dois handlers: eles
     * começam na ordem do fio e terminam quando terminarem. `"channel"` promete
     * ordem DENTRO de um canal — dois `message_create` do mesmo canal são
     * processados um depois do outro —, e mantém canais e servidores diferentes
     * correndo em paralelo.
     *
     * Não existe modo "tudo em ordem", e a ausência é decisão: uma fila só para o
     * App inteiro faria trinta servidores esperarem por um handler lento em um
     * deles.
     *
     * **A fila é por canal; a CONTRAPRESSÃO não.** Um canal travado não faz outro
     * canal esperar a vez dele, mas os eventos dele contam no `eventQueueLimit` —
     * e cheio o limite, o SDK para de ler o fluxo INTEIRO. Existe um socket só, e
     * não há como parar de ler um canal dele.
     */
    eventOrdering?: OrdemDeEntrega;
    /**
     * A partir de quantos eventos pendentes o SDK PARA DE LER o gateway.
     *
     * É a contrapressão de verdade: parar de ler fecha a janela TCP e o Trivo
     * segura o resto, em vez de o SDK acumular na memória o que não consegue
     * processar. `0` desliga.
     *
     * O número é do PROCESSO, e não de um canal: é a memória dele que está sendo
     * protegida, e ela é uma só. Com `eventOrdering: "channel"`, um canal travado
     * enche este limite e para a leitura de todos — o conserto é o handler.
     */
    eventQueueLimit?: number;
    /**
     * Quantas chamadas REST o SDK deixa em voo ao mesmo tempo.
     *
     * O excedente ESPERA na fila em vez de abrir socket: cem handlers chamando a
     * API juntos abriam cem conexões e colhiam cem 429 ao mesmo tempo. `0`
     * desliga.
     */
    maxConcurrentRequests?: number;
    /** O `fetch` usado em tudo. Existe para os ensaios e para quem tem proxy próprio. */
    fetch?: typeof globalThis.fetch;
    /**
     * A voz (fatia M9): prazo da chave e a sala de mentira dos ensaios.
     *
     * Fica num objeto próprio, e não solto ao lado de `mailboxPollMs`, porque
     * voz é uma superfície INTEIRA que a maioria dos Apps não usa — e porque ela
     * é a única que depende de um pacote que não vem no zip.
     */
    voice?: VoiceOptions;
};
export type ConfiguracaoResolvida = {
    token: string;
    applicationId: string;
    baseUrl: string;
    intents: readonly IntentDoGateway[] | undefined;
    maxAttempts: number;
    maxRetryDelayMs: number;
    gatewaySilenceMs: number;
    transport: "auto" | "stream" | "mailbox";
    mailboxPollMs: number;
    handlerConcurrency: number;
    eventOrdering: OrdemDeEntrega;
    eventQueueLimit: number;
    maxConcurrentRequests: number;
    fetch: typeof globalThis.fetch;
};
/**
 * O Application ID sai do PRÓPRIO token, e é isso que o prefixo dele existe
 * para permitir: o id público viaja no token, então quem
 * tem a credencial não precisa configurar o id duas vezes e não pode configurar
 * um id que não é o dele.
 */
export declare function resolverConfiguracao(opcoes?: TrivoAppOptions): ConfiguracaoResolvida;
