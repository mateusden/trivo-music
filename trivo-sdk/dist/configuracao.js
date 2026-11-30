// ============================================================================
// A CREDENCIAL VEM DO AMBIENTE, E O SDK NÃO DÁ OUTRO CAMINHO CONFORTÁVEL.
// ============================================================================
// A regra do produto é uma frase: a secret vive em variável de ambiente no
// servidor de quem integra, nunca no frontend e nunca junto do código. O SDK
// lê `TRIVO_APP_TOKEN` por padrão exatamente para que o caminho preguiçoso seja
// também o certo — quem quiser passar a string na mão consegue (há cofres que
// entregam segredo em memória, e recusá-los seria empurrar gente para o `.env`
// comitado), mas ele tem de digitar `token:` e ver o que está fazendo.
//
// O que o SDK NÃO faz: ler arquivo, procurar `.env`, aceitar token em URL. As
// três seriam formas de o segredo acabar num lugar que ninguém lembra que
// existe — e token em query string é o que o gateway recusa por escrito, porque
// o access log do túnel não passa por `redigir`.
/** `trivo_app.<Application ID>.<segredo>` — o mesmo formato que o servidor aceita. */
const FORMATO_DO_TOKEN = /^trivo_app\.([1-9][0-9]{0,19})\.[A-Za-z0-9_-]{20,}$/;
export const TOKEN_ENV_VAR = "TRIVO_APP_TOKEN";
export const BASE_URL_ENV_VAR = "TRIVO_BASE_URL";
function exigir(valor, variavel, oQue) {
    if (typeof valor === "string" && valor.length > 0)
        return valor;
    throw new Error(`Falta ${oQue}. Defina a variável de ambiente ${variavel} ou passe a opção correspondente a createApp(). Nunca escreva a credencial dentro do código.`);
}
/**
 * Um teto que quem integra escreveu, ou o padrão.
 *
 * `Infinity` é "sem teto" DITO POR EXTENSO, e vira o `0` que já significa isso —
 * caía no padrão, que é o contrário do que a pessoa pediu. Fração é engano de
 * digitação e volta ao padrão: `0.5` truncava para `0`, que aqui significa
 * DESLIGAR o teto — o valor mais permissivo possível saindo do número mais
 * restritivo que alguém tentou escrever.
 */
function tetoDeclarado(valor, padrao) {
    if (valor === undefined)
        return padrao;
    if (valor === Number.POSITIVE_INFINITY)
        return 0;
    if (!Number.isInteger(valor) || valor < 0)
        return padrao;
    return valor;
}
/** Sem barra final: todo caminho do SDK começa com `/`, e `//api` não é o mesmo endereço. */
/** `localhost`, `127.0.0.0/8` e `[::1]` — onde não existe rede para escutar. */
function ehLacoLocal(hostname) {
    const nome = hostname.toLowerCase().replace(/^\[|\]$/g, "");
    return nome === "localhost" || nome === "::1" || /^127\.\d+\.\d+\.\d+$/.test(nome);
}
function normalizarBase(bruta) {
    let url;
    try {
        url = new URL(bruta);
    }
    catch {
        throw new Error(`${BASE_URL_ENV_VAR} precisa ser uma URL absoluta (ex.: https://trivo.app.br).`);
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error(`${BASE_URL_ENV_VAR} precisa ser http: ou https:.`);
    }
    // `http:` só em laço local. Um `.env` de produção com `http://` entrega o
    // Bearer do App em texto claro na rede e deixa um intermediário servir as
    // chaves públicas de assinatura dele — a verificação de webhook passaria a
    // confiar em quem estiver no meio. Em `localhost` não há rede a interceptar,
    // e exigir TLS ali quebraria o desenvolvimento de todo mundo.
    if (url.protocol === "http:" && !ehLacoLocal(url.hostname)) {
        throw new Error(`${BASE_URL_ENV_VAR} precisa ser https: fora de localhost — em http: a credencial do App viaja em claro.`);
    }
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}
/**
 * O Application ID sai do PRÓPRIO token, e é isso que o prefixo dele existe
 * para permitir: o id público viaja no token, então quem
 * tem a credencial não precisa configurar o id duas vezes e não pode configurar
 * um id que não é o dele.
 */
export function resolverConfiguracao(opcoes = {}) {
    const token = exigir(opcoes.token ?? process.env[TOKEN_ENV_VAR], TOKEN_ENV_VAR, "a credencial do App");
    const partes = FORMATO_DO_TOKEN.exec(token);
    if (!partes?.[1]) {
        throw new Error("A credencial não tem o formato de um token do Trivo (trivo_app.<Application ID>.<segredo>). Copie-a de novo no portal de desenvolvedores.");
    }
    const baseUrl = normalizarBase(exigir(opcoes.baseUrl ?? process.env[BASE_URL_ENV_VAR], BASE_URL_ENV_VAR, "o endereço do Trivo"));
    const resolvida = {
        token,
        applicationId: partes[1],
        baseUrl,
        intents: opcoes.intents,
        maxAttempts: opcoes.maxAttempts ?? 3,
        maxRetryDelayMs: opcoes.maxRetryDelayMs ?? 30_000,
        gatewaySilenceMs: opcoes.gatewaySilenceMs ?? 60_000,
        transport: opcoes.transport ?? "auto",
        mailboxPollMs: opcoes.mailboxPollMs ?? 1_000,
        handlerConcurrency: tetoDeclarado(opcoes.handlerConcurrency, 256),
        eventOrdering: opcoes.eventOrdering ?? "none",
        eventQueueLimit: tetoDeclarado(opcoes.eventQueueLimit, 1_000),
        maxConcurrentRequests: tetoDeclarado(opcoes.maxConcurrentRequests, 32),
        fetch: opcoes.fetch ?? globalThis.fetch,
    };
    // ==========================================================================
    // O TOKEN SAI DA ENUMERAÇÃO — `console.log` e `JSON.stringify` não o veem.
    // ==========================================================================
    // `private` do TypeScript some na compilação, e esta configuração é o objeto
    // que o transporte e a conexão guardam: `console.log(app.rest)` e
    // `JSON.stringify(app)` chegavam ao campo por caminho comum e imprimiam a
    // credencial INTEIRA. São os dois gestos que qualquer um faz depurando, e é
    // assim que um logger estruturado ou uma telemetria de terceiro leva o
    // segredo junto do objeto.
    //
    // O SDK já tinha o cuidado escrito do outro lado — "só a mensagem, nunca o
    // objeto" no `console.error` do handler de quem integra —, e depois deixava o
    // objeto serializável. Uma propriedade não-enumerável fecha os dois de uma
    // vez, e fecha também `Object.keys`, `Object.entries` e o espalhamento: a
    // leitura por nome (`config.token`) continua exatamente como era, que é a
    // única coisa que o SDK faz com ele.
    //
    // Não é `toJSON`: aquele cobre só `JSON.stringify`, e o vazamento mais
    // provável é o `console.log` de quem está depurando às duas da manhã.
    Object.defineProperty(resolvida, "token", { value: token, enumerable: false });
    return resolvida;
}
