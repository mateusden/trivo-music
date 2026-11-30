import { CABECALHO_DA_VERSAO, VERSAO_ATUAL_DA_API, } from "../_core/interacoes/vocabulario.js";
import { TrivoValidationError } from "../conteudo/erro.js";
import { TrivoError, lerCorpoDeErro } from "../erros.js";
import { atrasoDaTentativa, dormir, esperaPedidaPeloServidor, segundosPedidosPeloServidor, } from "../espera.js";
// ============================================================================
// O TRANSPORTE: UMA PORTA, E O 429 RESOLVIDO ANTES DE CHEGAR EM QUEM ESCREVEU.
// ============================================================================
// Toda chamada REST do SDK passa por aqui, e é aqui que o `Retry-After` do
// Trivo vira sono em vez de virar problema de quem integra. O contrato do
// servidor é explícito: TODO teto do produto responde `RATE_LIMIT_EXCEEDED`
// porque a decisão do cliente é sempre a mesma — esperar —, e QUANTO esperar se
// lê do `Retry-After` (e do `retryAfterSeconds` do corpo), nunca da frase.
//
// ----------------------------------------------------------------------------
// O QUE SE REPETE, E O QUE NÃO SE REPETE — a distinção que evita duplicata
// ----------------------------------------------------------------------------
// 429 e 503 são o servidor dizendo "não processei": repetir é seguro em
// qualquer método. Falha de REDE é outra coisa — o pedido pode ter chegado e a
// resposta ter se perdido, e repetir um POST de mensagem nesse estado escreve
// duas vezes. Por isso o SDK só repete falha de rede em método idempotente.
//
// Mensagem tem `clientRef`, e com ele a repetição volta a ser segura; mas quem
// decide usá-lo é quem escreve o bot, e o SDK não pode presumir que ele está lá.
//
// 500 também não se repete: `INTERNAL_ERROR` pode ter acontecido DEPOIS do
// efeito, e o corpo traz `ref` para quem for investigar.
// ============================================================================
// A FILA DE SAÍDA — cem handlers não abrem cem sockets.
// ============================================================================
// O `fetch` do Node não recusa nada: cem chamadas juntas viram cem conexões, o
// balde do Trivo devolve cem 429 e o SDK dorme cem vezes o mesmo `Retry-After`.
// Com a fila, o excedente ESPERA de graça — sem socket, sem 429 e sem gastar o
// balde para descobrir o que já se sabia.
//
// Ela não é ordenação: quem entra primeiro sai primeiro, mas nada aqui promete
// que a resposta chega em ordem. É teto de concorrência, e só.
export class FilaDeSaida {
    teto;
    rodando = 0;
    esperando = [];
    constructor(teto) {
        this.teto = teto;
    }
    /** Quantas chamadas estão com a vaga na mão AGORA. Existe para os dentes. */
    get emVoo() {
        return this.rodando;
    }
    async entrar() {
        if (this.teto <= 0)
            return;
        // `esperando.length === 0` faz parte da condição, e não é zelo: sem ela, uma
        // chamada nova entra na frente de quem já está na fila — e quem está na fila
        // é quem chegou primeiro. Fila que deixa furar não é fila.
        if (this.rodando < this.teto && this.esperando.length === 0) {
            this.rodando += 1;
            return;
        }
        // A vaga chega JÁ CONTADA por `sair()`. Incrementar aqui era o defeito:
        // `sair()` decrementava, resolvia o esperante e devolvia o controle — e o
        // esperante só voltava um tique depois. Nesse intervalo `rodando` estava
        // abaixo do teto, e uma chamada nova pegava a mesma vaga: com teto 2, três
        // sockets em voo.
        await new Promise((resolver) => this.esperando.push(resolver));
    }
    sair() {
        if (this.teto <= 0)
            return;
        // A VAGA É TRANSFERIDA, nunca devolvida e retomada: enquanto houver alguém
        // esperando, `rodando` não desce.
        const proximo = this.esperando.shift();
        if (proximo) {
            proximo();
            return;
        }
        this.rodando -= 1;
    }
}
const METODOS_IDEMPOTENTES = new Set(["GET", "HEAD", "DELETE"]);
// ============================================================================
// O ENDEREÇO SE MONTA AQUI, e um id nunca escolhe a rota.
// ============================================================================
// `encodeURIComponent` não escapa `.`, e a URL normaliza `..` (e `%2e%2e`) antes
// do `fetch`: um id vindo de texto livre trocava "tirar o cargo da pessoa" por
// "apagar o cargo", com a permissão do próprio App. Por isso todo método monta o
// caminho por `rota()`, e o id é conferido contra a gramática que o Trivo aceita
// naquele lugar — nenhuma delas tem `.`, `/`, `\` ou `%`.
//
// As gramáticas espelham as do servidor e não podem ser mais duras que elas:
// `seg-owasp-sdk.test.ts` confronta cada uma com a régua de lá.
const TETO_DO_SNOWFLAKE = 9223372036854775807n;
const SNOWFLAKE = {
    aceita: (valor) => /^[1-9][0-9]{0,19}$/.test(valor) && BigInt(valor) <= TETO_DO_SNOWFLAKE,
    frase: "precisa ser um id do Trivo: o número em texto, só dígitos e sem zero à esquerda.",
};
const GRAMATICA_DOS_IDS = {
    serverId: SNOWFLAKE,
    channelId: SNOWFLAKE,
    messageId: SNOWFLAKE,
    roleId: SNOWFLAKE,
    userId: SNOWFLAKE,
    appId: SNOWFLAKE,
    commandId: SNOWFLAKE,
    interactionId: {
        aceita: (valor) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor),
        frase: "precisa ser o id de interação que o Trivo entregou (um UUID).",
    },
};
/** `rota("/api/servidores/:serverId/membros", { serverId })`, ou `TrivoValidationError`. */
export function rota(modelo, ids) {
    return modelo.replace(/:(\w+)/g, (_marca, campo) => {
        const gramatica = GRAMATICA_DOS_IDS[campo];
        if (!gramatica)
            throw new Error(`a rota ${modelo} não tem gramática para :${campo}`);
        const valor = String(ids[campo]);
        if (!gramatica.aceita(valor)) {
            throw new TrivoValidationError([{ field: campo, message: `\`${campo}\` ${gramatica.frase}` }]);
        }
        return valor;
    });
}
/**
 * A última porta, e a única de `request()`, que recebe o caminho inteiro de quem
 * integra: sem a `/` inicial o caminho vira HOST (`.outro`, `@outro`, `:porta`) e
 * leva o Bearer junto; e um segmento que, decodificado em quantas camadas
 * houver e normalizado, é `.`, `..`, vazio ou tem separador ou controle troca
 * a rota no parser de alguém no caminho (a URL descarta tab e quebra de linha
 * e lê `\` como `/`).
 */
function caminhoTorto(path) {
    if (!path.startsWith("/"))
        return true;
    const trecho = path.split(/[?#]/, 1)[0] ?? "";
    return trecho
        .slice(1)
        .split("/")
        .some((bruto) => {
        let segmento = bruto;
        for (let camada = 0; camada < 4; camada += 1) {
            let proximo;
            try {
                proximo = decodeURIComponent(segmento).normalize("NFKC");
            }
            catch {
                return true;
            }
            if (proximo === segmento) {
                return segmento === "" || segmento === "." || segmento === ".." || /[/\\\u0000-\u001f\u007f]/.test(segmento);
            }
            segmento = proximo;
        }
        return true;
    });
}
function montarUrl(base, pedido) {
    if (caminhoTorto(pedido.path)) {
        throw new TrivoValidationError([
            {
                field: "path",
                message: "O caminho precisa começar com `/`, e nenhum segmento pode ser vazio, `.` ou `..`, nem ter barra, barra invertida ou caractere de controle — codificados ou não.",
            },
        ]);
    }
    const url = new URL(`${base}${pedido.path}`);
    for (const [chave, valor] of Object.entries(pedido.query ?? {})) {
        if (valor === undefined)
            continue;
        url.searchParams.set(chave, String(valor));
    }
    return url.toString();
}
/**
 * Os segundos que o servidor pediu, do cabeçalho ou do corpo.
 *
 * O cabeçalho vem primeiro por ser HTTP — um proxy ou um WAF no caminho pode
 * responder 429 com `Retry-After` e sem corpo nenhum do Trivo, e nesse caso o
 * corpo não tem o que dizer.
 */
export function segundosDeEspera(resposta, corpo) {
    const cabecalho = segundosPedidosPeloServidor(resposta.headers.get("retry-after"));
    if (cabecalho !== undefined)
        return cabecalho;
    if (typeof corpo === "object" && corpo !== null) {
        const doCorpo = corpo.retryAfterSeconds;
        if (typeof doCorpo === "number" && Number.isFinite(doCorpo) && doCorpo >= 0)
            return doCorpo;
    }
    return undefined;
}
async function lerCorpo(resposta) {
    if (resposta.status === 204)
        return undefined;
    const texto = await resposta.text().catch(() => "");
    if (texto === "")
        return undefined;
    try {
        return JSON.parse(texto);
    }
    catch {
        // Não é JSON: um proxy, uma página de erro, um túnel de mau humor. O texto
        // vira o corpo cru para quem for depurar, e o `code` fica nulo.
        return texto;
    }
}
export class Transporte {
    config;
    fila;
    constructor(config) {
        this.config = config;
        this.fila = new FilaDeSaida(config.maxConcurrentRequests);
    }
    get baseUrl() {
        return this.config.baseUrl;
    }
    /** O cabeçalho de credencial — só aqui, e nunca em query string. */
    cabecalhoDeCredencial() {
        return {
            authorization: `Bearer ${this.config.token}`,
            // ====================================================================
            // A VERSÃO QUE ESTE SDK FOI ESCRITO CONTRA, declarada sempre.
            // ====================================================================
            // "Não declarar nada" significa "a versão atual", e é a escolha certa
            // para quem escreve o primeiro bot à mão — mas é a errada para um cliente
            // publicado: no dia em que a versão atual virar 2, todo App que usa este
            // SDK seria promovido em silêncio, que é exatamente "todo mundo quebrar
            // ao mesmo tempo" — o mal que a negociação existe para evitar.
            //
            // Ele manda a versão do CORE que veio junto no pacote, e não uma constante
            // copiada: as duas coisas sobem no mesmo `pnpm add`.
            [CABECALHO_DA_VERSAO]: String(VERSAO_ATUAL_DA_API),
        };
    }
    async pedir(pedido) {
        const url = montarUrl(this.config.baseUrl, pedido);
        // A vaga é tomada uma vez e vale para as TENTATIVAS todas: soltá-la para
        // dormir o `Retry-After` deixaria a fila inteira entrar no mesmo balde
        // esgotado, que é o contrário do que ela existe para fazer.
        await this.fila.entrar();
        try {
            return await this.pedirComVaga(pedido, url);
        }
        finally {
            this.fila.sair();
        }
    }
    async pedirComVaga(pedido, url) {
        const idempotente = METODOS_IDEMPOTENTES.has(pedido.method);
        let ultimo;
        for (let tentativa = 0; tentativa < this.config.maxAttempts; tentativa += 1) {
            const ultimaChance = tentativa === this.config.maxAttempts - 1;
            let resposta;
            try {
                resposta = await this.config.fetch(url, {
                    method: pedido.method,
                    // Nenhuma rota da API do Trivo redireciona. Seguir um 3xx seria reenviar o
                    // Bearer e o corpo para onde a resposta mandar; parado aqui, ele volta
                    // como `TrivoError` com o status, sem repetição.
                    redirect: "manual",
                    headers: {
                        ...this.cabecalhoDeCredencial(),
                        accept: "application/json",
                        ...(pedido.body === undefined || pedido.form !== undefined
                            ? {}
                            : { "content-type": "application/json" }),
                    },
                    ...(pedido.form !== undefined
                        ? { body: pedido.form }
                        : pedido.body === undefined
                            ? {}
                            : { body: JSON.stringify(pedido.body) }),
                    ...(pedido.signal ? { signal: pedido.signal } : {}),
                });
            }
            catch (erro) {
                if (pedido.signal?.aborted)
                    throw erro;
                ultimo = erro;
                if (!idempotente || ultimaChance) {
                    throw new TrivoError(`O pedido a ${pedido.method} ${pedido.path} não chegou ao Trivo.`, { code: null, status: 0, cause: erro });
                }
                await dormir(atrasoDaTentativa(tentativa, this.config.maxRetryDelayMs), pedido.signal);
                continue;
            }
            const corpo = await lerCorpo(resposta);
            if (resposta.ok)
                return corpo;
            const { code, message } = lerCorpoDeErro(corpo);
            const espera = segundosDeEspera(resposta, corpo);
            // 429 e 503: o servidor afirma que NÃO processou. Repetir é seguro, e o
            // prazo é o que ele mandou — desde que caiba no teto que o SDK cumpre
            // sozinho. Espera longa demais volta como erro, com o número dentro.
            const podeEsperar = !ultimaChance &&
                (resposta.status === 429 || resposta.status === 503) &&
                (espera === undefined || espera * 1000 <= this.config.maxRetryDelayMs);
            if (podeEsperar) {
                const ms = espera === undefined
                    ? atrasoDaTentativa(tentativa, this.config.maxRetryDelayMs)
                    : esperaPedidaPeloServidor(espera);
                await dormir(ms, pedido.signal);
                continue;
            }
            throw new TrivoError(message ?? `${pedido.method} ${pedido.path} falhou (${resposta.status}).`, {
                code,
                status: resposta.status,
                retryAfterSeconds: espera,
                body: corpo,
            });
        }
        // Inalcançável com `maxAttempts >= 1`; existe para o compilador e para o
        // dia em que alguém configurar zero.
        throw new TrivoError(`${pedido.method} ${pedido.path} não foi tentado.`, {
            code: null,
            status: 0,
            cause: ultimo,
        });
    }
}
