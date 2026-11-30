import type { InteracaoDoEvento, ModalDeApp, SugestoesDoAutocompletar } from "../_core/publico.js";
import type { ReplyOptions } from "./interacao.js";
declare const ROTULOS: {
    readonly interaction: "trivo-interaction-v1";
    readonly probe: "trivo-probe-v1";
};
type Proposito = keyof typeof ROTULOS;
/** A janela recomendada. Quem roda com NTP disciplinado pode apertar para 60. */
export declare const TOLERANCIA_PADRAO_SEGUNDOS = 300;
/**
 * O TETO DE ENTRADAS da memória de dedupe — o que impede a janela de virar
 * espaço ilimitado.
 *
 * A memória guarda por `2 × tolerancia` (600 s no padrão), e sem teto o tamanho
 * dela é o TRÁFEGO nessa janela: medidas, 20 000 entregas retidas de uma vez. O número aqui é o que essa janela custa no pior tráfego que o Trivo
 * consegue produzir para UM App:
 *
 *   * a saída do Trivo é de 4 entregas simultâneas por App (o teto de
 *     concorrência de `SAIDA_DE_INTERACAO`), e a mais curta delas — o
 *     autocompletar — tem 1 s de prazo. Com um endpoint muito rápido (~30 ms),
 *     isso são ~133 entregas por segundo, e a janela inteira caberia em ~80 000;
 *   * cada entrada custa ~120 bytes (o uuid da entrega mais o par no `Map`), e
 *     50 000 delas são ~6 MB — que é o que se aceita gastar por padrão;
 *   * no tráfego do exemplo da documentação (uma entrega por segundo) a memória
 *     tem 600 entradas e este teto nunca encosta.
 *
 * **No estouro, quem sai é a MAIS ANTIGA**, e é a escolha certa: pela ordem de
 * inserção ela é a que está mais perto do fim da janela — quase sempre já fora
 * dela. Descartar a mais nova deixaria passar exatamente a reentrega que acabou
 * de chegar. Quem recebe mais do que isto sobe `dedupeMaxEntries`.
 */
export declare const TETO_PADRAO_DE_DEDUPE = 50000;
export type VerificationFailure = "missing_header" | "unsupported_signature_version" | "unknown_application" | "stale_timestamp" | "malformed_signature" | "unknown_key" | "bad_signature" | "malformed_body" | "replayed";
export type VerifiedDelivery = {
    ok: true;
    purpose: "interaction";
    /** O Application ID DA CONFIGURAÇÃO que assinou este preâmbulo. */
    applicationId: string;
    /** `x-trivo-delivery`: a chave de idempotência do lado do App. */
    deliveryId: string;
    interaction: InteracaoDoEvento;
} | {
    ok: true;
    purpose: "probe";
    applicationId: string;
    deliveryId: string;
    /** O valor a ecoar: responda 2xx com `{ "challenge": <isto> }`. */
    challenge: string;
};
export type VerificationResult = VerifiedDelivery | {
    ok: false;
    reason: VerificationFailure;
};
export type CabecalhosDaEntrega = Headers | Record<string, string | string[] | undefined> | Map<string, string>;
export type InteractionVerifierOptions = {
    /**
     * O(s) Application ID que ESTE processo atende. Obrigatório, e é o valor que
     * entra no preâmbulo — `x-trivo-app` só escolhe entre eles.
     */
    applicationId: string | readonly string[];
    /** A origem do Trivo, para buscar as chaves públicas. */
    baseUrl: string;
    fetch?: typeof globalThis.fetch;
    /** Janela do carimbo, em segundos. Padrão 300. */
    toleranceSeconds?: number;
    /** Enquanto o conjunto de chaves for mais novo que isto, ele não é relido. */
    keysTtlMs?: number;
    /** O piso entre duas releituras forçadas por `key_id` desconhecido. */
    keysRefetchFloorMs?: number;
    /**
     * Guardar os `x-trivo-delivery` já vistos, para recusar reentrega.
     *
     * Ligado por padrão porque a receita EXIGE deduplicação por, no mínimo, a
     * janela que se aceita — e um verificador sem ela deixa um buraco entre o fim
     * da memória e o fim da janela, que é por onde o replay entra. A memória é
     * DESTE PROCESSO: quem roda em vários, ou sem estado, precisa da própria (e
     * quem não consegue deduplicar não responde privado pelo corpo do POST —
     * confirma com `defer` e manda a resposta pela REST).
     */
    dedupe?: boolean;
    /**
     * Quantas entregas a memória de dedupe guarda, no máximo. Padrão
     * `TETO_PADRAO_DE_DEDUPE`; ver a justificativa do número lá.
     */
    dedupeMaxEntries?: number;
    now?: () => number;
};
/**
 * `<key_id>=<base64url>[, <key_id>=<base64url>]` — corta na PRIMEIRA `=`.
 *
 * O tamanho vem ANTES do `split`: o cabeçalho é de quem chamou, e dividir um
 * texto do tamanho que ele quiser é o custo que a recusa existe para não pagar.
 * Cada entrada tem a forma que o Trivo emite, e o que não tem é lixo.
 */
export declare function lerCabecalhoDeAssinatura(bruto: string): {
    keyId: string;
    assinatura: string;
}[] | null;
/**
 * Os bytes assinados: rótulo, Application ID, id da entrega e carimbo, unidos
 * por `\n`, e o CORPO CRU no fim — sem `\n` depois dele e sem prefixo de
 * comprimento.
 *
 * Não existe canonicalização de JSON aqui, e é deliberado dos dois lados: o
 * Trivo assina os bytes que envia e o App verifica os bytes que recebeu.
 * Reserializar o corpo antes de verificar é o erro mais comum desta receita.
 */
export declare function montarPreambulo(campos: {
    purpose: Proposito;
    applicationId: string;
    deliveryId: string;
    timestamp: string;
    body: Uint8Array;
}): Uint8Array;
export declare class InteractionVerifier {
    private readonly opcoes;
    private readonly ids;
    private readonly buscar;
    private readonly tolerancia;
    private readonly ttl;
    private readonly piso;
    private readonly agora;
    private readonly vistas;
    private readonly tetoDeVistas;
    /** Quantas entradas a última poda percorreu — ver `dedupeStats`. */
    private visitadasNaPoda;
    private chaves;
    /** Quando a última busca foi TENTADA — ver `garantirChaves`. */
    private tentadasEm;
    private buscando;
    constructor(opcoes: InteractionVerifierOptions);
    /**
     * A memória de dedupe, MEDIDA: quantas entregas ela guarda agora e quantas
     * entradas a última poda precisou percorrer.
     *
     * `lastPruneScanned` é o custo da poda, medido: com a
     * parada na primeira entrada ainda viva ele fica em 1 num mapa cheio de
     * entradas novas, e sem ela vale o mapa INTEIRO a cada entrega. Quem opera o
     * App lê `size` para saber se `dedupeMaxEntries` está apertado.
     */
    dedupeStats(): {
        size: number;
        lastPruneScanned: number;
    };
    verify(pedido: {
        headers: CabecalhosDaEntrega;
        /**
         * O corpo CRU. String só é aceita porque é o que muitos frameworks
         * entregam; ela precisa ser o texto que chegou, nunca um objeto
         * reserializado — reserializar troca os bytes e a assinatura deixa de
         * fechar por um motivo que não é o que parece.
         */
        body: Uint8Array | string;
    }): Promise<VerificationResult>;
    /**
     * O corpo é lido DEPOIS da assinatura, e o RÓTULO que a fechou é quem diz o que
     * ele tem de ser: uma assinatura de sondagem não vale para um corpo que se diz
     * interação, e o contrário também não. É o que impede uma sondagem de ser lida
     * como interação — o domínio da assinatura e o `type` do corpo concordam, ou
     * a entrega é recusada.
     */
    private lerCorpo;
    /**
     * Confere as assinaturas sobre os bytes CRUS. O corpo ainda é desconhecido, e
     * o rótulo do preâmbulo depende do que ele é; então cada assinatura é tentada
     * nos dois domínios, e o que fechar diz qual é. O preâmbulo copia o corpo, e
     * por isso é montado sob demanda, uma vez por domínio.
     */
    private conferir;
    /**
     * A memória guarda por DUAS tolerâncias, e não por uma.
     *
     * A janela ACEITA é `|agora − carimbo| ≤ tolerancia`: ela tem largura
     * `2 × tolerancia`, porque abraça o carimbo dos dois lados. Uma memória de uma
     * tolerância só deixava um buraco do tamanho da outra metade — com o relógio
     * atrasado, a MESMA entrega saía da memória e ainda estava dentro da janela,
     * e passava de novo. A regra é uma só: deduplicar por pelo menos o tamanho
     * da janela que se aceita.
     *
     * ----------------------------------------------------------------------------
     * A PODA PARA NA PRIMEIRA ENTRADA VIVA, e o mapa tem TETO
     * ----------------------------------------------------------------------------
     * O `Map` itera em ordem de INSERÇÃO, e a chave só entra uma vez (repetida sai
     * por cima, sem reinserir), então a ordem de iteração é a ordem cronológica.
     * Como o carimbo gravado é o relógio no momento da inserção, **a primeira
     * entrada que ainda não venceu prova que nenhuma depois dela venceu** — e
     * percorrer o resto é trabalho que não muda nada. Sem a parada, cada `verify`
     * varria o mapa inteiro e o custo crescia com o QUADRADO do tráfego; dobrar a
     * janela (o conserto do achado MÉDIO-1) o quadruplicou.
     */
    private repetida;
    /**
     * O freio da releitura, carimbado na TENTATIVA e não no sucesso.
     *
     * `tentadasEm` é o que os dois prazos comparam, e ele é gravado ANTES da
     * busca. Enquanto o carimbo era o da última leitura bem-sucedida, o freio só
     * passava a existir depois de a primeira leitura funcionar — e com o Trivo
     * fora do ar cada `verify()` disparava duas buscas (a do prazo e a forçada
     * pelo `key_id` desconhecido). Era amplificação contra a máquina no exato
     * momento em que ela já estava mal.
     */
    private garantirChaves;
    private lerChaves;
}
export declare const interactionResponse: {
    /**
     * Responde agora. `content` é obrigatório e não pode ser vazio.
     *
     * `components` NÃO vai junto de `private`: a resposta privada é evento
     * endereçado e não mensagem, então não existe linha para provar de quem o
     * botão é — o Trivo recusa o par, e o tipo daqui recusa antes.
     */
    reply(content: string, options?: ReplyOptions): {
        components?: import("../index.js").MessageBlocks;
        private?: boolean;
        type: "reply";
        content: string;
    };
    /**
     * Abre um FORMULÁRIO na tela de quem acionou, pelo corpo da resposta.
     *
     * A interação fecha aqui, e o ENVIO chega como uma interação nova do tipo
     * `form` — pelo mesmo caminho de entrega, no seu handler de sempre.
     */
    modal(modal: ModalDeApp): {
        type: "modal";
        modal: {
            id: string;
            title: string;
            fields: {
                type: "text" | "paragraph";
                id: string;
                label: string;
                required?: boolean | undefined;
                minLength?: number | undefined;
                maxLength?: number | undefined;
                placeholder?: string | undefined;
            }[];
        };
    };
    /**
     * As SUGESTÕES do autocompletar, pelo corpo — o caminho mais barato que
     * existe para elas, e o que mais importa: a janela é de 1 s, e uma segunda
     * ida à rede não cabe nela.
     */
    suggest(choices: SugestoesDoAutocompletar): {
        type: "suggest";
        choices: {
            name: string;
            value: string | number;
        }[];
    };
    /** "Estou pensando": abre os 60 s da resposta diferida. */
    defer(): {
        type: "defer";
    };
    /** O App decidiu não responder. */
    decline(): {
        type: "decline";
    };
    /** O eco da sondagem: responda 2xx com isto para ativar o endpoint. */
    probe(challenge: string): {
        challenge: string;
    };
};
export {};
