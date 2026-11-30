import type { ConfiguracaoResolvida } from "../configuracao.js";
export declare class FilaDeSaida {
    private readonly teto;
    private rodando;
    private readonly esperando;
    constructor(teto: number);
    /** Quantas chamadas estão com a vaga na mão AGORA. Existe para os dentes. */
    get emVoo(): number;
    entrar(): Promise<void>;
    sair(): void;
}
export type PedidoAoTrivo = {
    method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    path: string;
    query?: Record<string, string | number | undefined>;
    body?: unknown;
    /**
     * O corpo MULTIPART, para a única porta que recebe arquivo (a mídia de App).
     *
     * Ele é campo próprio, e não um `body` de outro tipo, porque o `content-type`
     * de um multipart carrega o separador que o `fetch` sorteia: declará-lo aqui
     * produziria um corpo que o servidor não consegue fatiar. Com o campo
     * separado, a linha do cabeçalho simplesmente não é escrita.
     */
    form?: FormData;
    signal?: AbortSignal | undefined;
};
/** `rota("/api/servidores/:serverId/membros", { serverId })`, ou `TrivoValidationError`. */
export declare function rota(modelo: string, ids: Record<string, unknown>): string;
/**
 * Os segundos que o servidor pediu, do cabeçalho ou do corpo.
 *
 * O cabeçalho vem primeiro por ser HTTP — um proxy ou um WAF no caminho pode
 * responder 429 com `Retry-After` e sem corpo nenhum do Trivo, e nesse caso o
 * corpo não tem o que dizer.
 */
export declare function segundosDeEspera(resposta: Response, corpo: unknown): number | undefined;
export declare class Transporte {
    private readonly config;
    private readonly fila;
    constructor(config: ConfiguracaoResolvida);
    get baseUrl(): string;
    /** O cabeçalho de credencial — só aqui, e nunca em query string. */
    cabecalhoDeCredencial(): Record<string, string>;
    pedir<T>(pedido: PedidoAoTrivo): Promise<T>;
    private pedirComVaga;
}
