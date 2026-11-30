import { createPublicKey, verify as verificarEd25519 } from "node:crypto";
import { CABECALHOS_DA_ENTREGA, FORMATO_DA_ENTREGA, MAXIMO_DE_ASSINATURAS_NA_ENTREGA, TETO_DO_CABECALHO_DE_ASSINATURA, TETO_DO_CORPO_DA_ENTREGA, VERSAO_DA_ASSINATURA, } from "../_core/interacoes/vocabulario.js";
// ============================================================================
// A VERIFICAÇÃO DA ENTREGA ASSINADA — segurança POR CONSTRUÇÃO.
// ============================================================================
// O ataque que este arquivo fecha é concreto: um App hostil que RECEBE uma
// entrega legítima pode reencaminhá-la ao endpoint de outro App. A chave é da
// PLATAFORMA, então a assinatura confere lá também. O que impede o segundo App
// de aceitar é ele montar o preâmbulo com o Application ID DELE — a assinatura,
// feita sobre o id do primeiro, não fecha.
//
// Uma receita que mandasse "confira que `x-trivo-app` é o seu Application ID"
// DEPOIS de montar o preâmbulo com o valor do cabeçalho não serve: ela troca
// segurança por construção por segurança que depende de quem integra lembrar
// de escrever um `if`. Aqui esse passo não existe, porque não há como pulá-lo.
//
// É por isso que, neste arquivo, `applicationId` é PARÂMETRO OBRIGATÓRIO e o
// cabeçalho `x-trivo-app` só existe como ÍNDICE: ele seleciona qual dos ids
// configurados entra no preâmbulo, e o valor que entra é sempre o configurado.
// Não há caminho — nem opção, nem sobrecarga, nem atalho de conveniência — em
// que o id do cabeçalho alcance os bytes assinados. Um App que não está na
// configuração é recusado ANTES de qualquer conta ser feita.
//
// **E `montarPreambulo` NÃO É EXPORTADA pela fachada** (`src/index.ts`), o que
// é a outra metade da mesma frase: ela recebe um `applicationId` cru, e uma
// fachada que a oferecesse ofereceria de volta exatamente o atalho que o
// parágrafo acima diz não existir — bastava alguém passar o cabeçalho para
// dentro dela. Quem verifica usa `InteractionVerifier`; quem quer a receita crua
// tem os passos escritos na página Assinatura do portal, e monta os bytes no
// próprio código.
// O dente que prende isto é `test/fachada.test.ts`.
const ROTULOS = {
    interaction: "trivo-interaction-v1",
    probe: "trivo-probe-v1",
};
const PROPOSITOS = Object.keys(ROTULOS);
/** A janela recomendada. Quem roda com NTP disciplinado pode apertar para 60. */
export const TOLERANCIA_PADRAO_SEGUNDOS = 300;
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
export const TETO_PADRAO_DE_DEDUPE = 50_000;
function lerCabecalho(cabecalhos, nome) {
    if (cabecalhos instanceof Headers)
        return cabecalhos.get(nome);
    if (cabecalhos instanceof Map)
        return cabecalhos.get(nome) ?? cabecalhos.get(nome.toLowerCase()) ?? null;
    const direto = cabecalhos[nome] ?? cabecalhos[nome.toLowerCase()];
    if (Array.isArray(direto))
        return direto[0] ?? null;
    return direto ?? null;
}
/**
 * `<key_id>=<base64url>[, <key_id>=<base64url>]` — corta na PRIMEIRA `=`.
 *
 * O tamanho vem ANTES do `split`: o cabeçalho é de quem chamou, e dividir um
 * texto do tamanho que ele quiser é o custo que a recusa existe para não pagar.
 * Cada entrada tem a forma que o Trivo emite, e o que não tem é lixo.
 */
export function lerCabecalhoDeAssinatura(bruto) {
    if (bruto.length > TETO_DO_CABECALHO_DE_ASSINATURA)
        return null;
    const entradas = bruto
        .split(",")
        .map((cada) => cada.trim())
        .filter((cada) => cada.length > 0);
    if (entradas.length === 0 || entradas.length > MAXIMO_DE_ASSINATURAS_NA_ENTREGA)
        return null;
    const lidas = [];
    for (const entrada of entradas) {
        const corte = entrada.indexOf("=");
        if (corte <= 0)
            return null;
        const keyId = entrada.slice(0, corte);
        const assinatura = entrada.slice(corte + 1);
        // `key_id` é base64url sem preenchimento — não contém `=`, e é isso que
        // torna o corte na primeira ocorrência inequívoco.
        if (!FORMATO_DA_ENTREGA.keyId.test(keyId) || !FORMATO_DA_ENTREGA.assinatura.test(assinatura)) {
            return null;
        }
        lidas.push({ keyId, assinatura });
    }
    return lidas;
}
/**
 * Os bytes assinados: rótulo, Application ID, id da entrega e carimbo, unidos
 * por `\n`, e o CORPO CRU no fim — sem `\n` depois dele e sem prefixo de
 * comprimento.
 *
 * Não existe canonicalização de JSON aqui, e é deliberado dos dois lados: o
 * Trivo assina os bytes que envia e o App verifica os bytes que recebeu.
 * Reserializar o corpo antes de verificar é o erro mais comum desta receita.
 */
export function montarPreambulo(campos) {
    const prefixo = new TextEncoder().encode(`${ROTULOS[campos.purpose]}\n${campos.applicationId}\n${campos.deliveryId}\n${campos.timestamp}\n`);
    const preambulo = new Uint8Array(prefixo.length + campos.body.length);
    preambulo.set(prefixo, 0);
    preambulo.set(campos.body, prefixo.length);
    return preambulo;
}
/** A pública crua (32 bytes em base64url) vira chave verificável, via JWK. */
function chaveDe(key) {
    try {
        return createPublicKey({
            key: { kty: "OKP", crv: "Ed25519", x: key },
            format: "jwk",
        });
    }
    catch {
        return null;
    }
}
export class InteractionVerifier {
    opcoes;
    ids;
    buscar;
    tolerancia;
    ttl;
    piso;
    agora;
    vistas;
    tetoDeVistas;
    /** Quantas entradas a última poda percorreu — ver `dedupeStats`. */
    visitadasNaPoda = 0;
    chaves = new Map();
    /** Quando a última busca foi TENTADA — ver `garantirChaves`. */
    tentadasEm = 0;
    buscando = null;
    constructor(opcoes) {
        this.opcoes = opcoes;
        const ids = typeof opcoes.applicationId === "string" ? [opcoes.applicationId] : opcoes.applicationId;
        if (ids.length === 0) {
            throw new Error("InteractionVerifier precisa de pelo menos um applicationId. Ele é o que entra no preâmbulo — o cabeçalho x-trivo-app só escolhe entre os configurados.");
        }
        this.ids = [...ids];
        this.buscar = opcoes.fetch ?? globalThis.fetch;
        this.tolerancia = opcoes.toleranceSeconds ?? TOLERANCIA_PADRAO_SEGUNDOS;
        this.ttl = opcoes.keysTtlMs ?? 300_000;
        this.piso = opcoes.keysRefetchFloorMs ?? 60_000;
        this.agora = opcoes.now ?? Date.now;
        this.vistas = opcoes.dedupe === false ? null : new Map();
        this.tetoDeVistas = Math.max(1, Math.floor(opcoes.dedupeMaxEntries ?? TETO_PADRAO_DE_DEDUPE));
    }
    /**
     * A memória de dedupe, MEDIDA: quantas entregas ela guarda agora e quantas
     * entradas a última poda precisou percorrer.
     *
     * `lastPruneScanned` é o custo da poda, medido: com a
     * parada na primeira entrada ainda viva ele fica em 1 num mapa cheio de
     * entradas novas, e sem ela vale o mapa INTEIRO a cada entrega. Quem opera o
     * App lê `size` para saber se `dedupeMaxEntries` está apertado.
     */
    dedupeStats() {
        return { size: this.vistas?.size ?? 0, lastPruneScanned: this.visitadasNaPoda };
    }
    async verify(pedido) {
        const cabecalhos = pedido.headers;
        const app = lerCabecalho(cabecalhos, CABECALHOS_DA_ENTREGA.app);
        const entrega = lerCabecalho(cabecalhos, CABECALHOS_DA_ENTREGA.entrega);
        const carimbo = lerCabecalho(cabecalhos, CABECALHOS_DA_ENTREGA.timestamp);
        const versao = lerCabecalho(cabecalhos, CABECALHOS_DA_ENTREGA.versao);
        const assinatura = lerCabecalho(cabecalhos, CABECALHOS_DA_ENTREGA.assinatura);
        if (!app || !entrega || !carimbo || !versao || !assinatura) {
            return { ok: false, reason: "missing_header" };
        }
        if (versao !== VERSAO_DA_ASSINATURA)
            return { ok: false, reason: "unsupported_signature_version" };
        // ------------------------------------------------------------------------
        // A CORREÇÃO A-2, na única linha em que ela pode existir.
        // ------------------------------------------------------------------------
        // O cabeçalho SELECIONA; o que segue adiante é o valor configurado. Se o id
        // do cabeçalho não estiver na configuração, a recusa acontece aqui — antes
        // de qualquer conta, como manda o passo 3 da receita.
        const applicationId = this.ids.find((cada) => cada === app);
        if (applicationId === undefined)
            return { ok: false, reason: "unknown_application" };
        // ------------------------------------------------------------------------
        // O TAMANHO E A FORMA, ANTES DE QUALQUER CONTA.
        // ------------------------------------------------------------------------
        // Nada daqui foi verificado ainda, e quem chega é qualquer um que alcance o
        // endpoint. O que o Trivo emite tem tamanho e forma conhecidos
        // (`FORMATO_DA_ENTREGA`), e o que não tem não gasta decodificação, `split`,
        // `JSON.parse` nem cópia de corpo: é recusado na porta.
        if (!FORMATO_DA_ENTREGA.timestamp.test(carimbo))
            return { ok: false, reason: "stale_timestamp" };
        if (Math.abs(this.agora() / 1000 - Number(carimbo)) > this.tolerancia) {
            return { ok: false, reason: "stale_timestamp" };
        }
        if (!FORMATO_DA_ENTREGA.entrega.test(entrega))
            return { ok: false, reason: "missing_header" };
        const assinaturas = lerCabecalhoDeAssinatura(assinatura);
        if (!assinaturas)
            return { ok: false, reason: "malformed_signature" };
        const tamanhoDoCorpo = typeof pedido.body === "string" ? Buffer.byteLength(pedido.body) : pedido.body.byteLength;
        if (tamanhoDoCorpo > TETO_DO_CORPO_DA_ENTREGA)
            return { ok: false, reason: "malformed_body" };
        const corpo = typeof pedido.body === "string" ? new TextEncoder().encode(pedido.body) : pedido.body;
        const conferida = await this.conferir((proposito) => montarPreambulo({
            purpose: proposito,
            applicationId,
            deliveryId: entrega,
            timestamp: carimbo,
            body: corpo,
        }), assinaturas);
        if (typeof conferida === "string")
            return { ok: false, reason: conferida };
        // O corpo só é lido DEPOIS de a assinatura fechar: antes disso ele é
        // desconhecido, e o JSON de um desconhecido é trabalho que o atacante escolhe.
        const lido = this.lerCorpo(corpo, conferida.proposito);
        if (typeof lido === "string")
            return { ok: false, reason: lido };
        // A deduplicação vem DEPOIS da assinatura: guardar id de entrega não
        // verificada deixaria qualquer um encher a memória mandando cabeçalho.
        if (this.repetida(entrega))
            return { ok: false, reason: "replayed" };
        return lido.purpose === "probe"
            ? { ok: true, purpose: "probe", applicationId, deliveryId: entrega, challenge: lido.challenge }
            : {
                ok: true,
                purpose: "interaction",
                applicationId,
                deliveryId: entrega,
                interaction: lido.interaction,
            };
    }
    /**
     * O corpo é lido DEPOIS da assinatura, e o RÓTULO que a fechou é quem diz o que
     * ele tem de ser: uma assinatura de sondagem não vale para um corpo que se diz
     * interação, e o contrário também não. É o que impede uma sondagem de ser lida
     * como interação — o domínio da assinatura e o `type` do corpo concordam, ou
     * a entrega é recusada.
     */
    lerCorpo(corpo, proposito) {
        let lido;
        try {
            lido = JSON.parse(new TextDecoder().decode(corpo));
        }
        catch {
            return "malformed_body";
        }
        if (typeof lido !== "object" || lido === null)
            return "malformed_body";
        const objeto = lido;
        if (objeto.type !== "probe" && objeto.type !== "interaction")
            return "malformed_body";
        if (objeto.type !== proposito)
            return "bad_signature";
        if (proposito === "probe") {
            return typeof objeto.challenge === "string"
                ? { purpose: "probe", challenge: objeto.challenge }
                : "malformed_body";
        }
        if (typeof objeto.interaction === "object" && objeto.interaction !== null) {
            return { purpose: "interaction", interaction: objeto.interaction };
        }
        return "malformed_body";
    }
    /**
     * Confere as assinaturas sobre os bytes CRUS. O corpo ainda é desconhecido, e
     * o rótulo do preâmbulo depende do que ele é; então cada assinatura é tentada
     * nos dois domínios, e o que fechar diz qual é. O preâmbulo copia o corpo, e
     * por isso é montado sob demanda, uma vez por domínio.
     */
    async conferir(montar, assinaturas) {
        const feitos = {};
        const preambuloDe = (proposito) => (feitos[proposito] ??= montar(proposito));
        await this.garantirChaves(false);
        let conhecida = assinaturas.some(({ keyId }) => this.chaves.has(keyId));
        if (!conhecida) {
            // `key_id` desconhecido é o sinal de rotação, e o único que justifica
            // reler o conjunto fora do prazo — com piso, para uma enxurrada de
            // cabeçalho inventado não virar enxurrada de pedidos ao Trivo.
            await this.garantirChaves(true);
            conhecida = assinaturas.some(({ keyId }) => this.chaves.has(keyId));
        }
        if (!conhecida)
            return "unknown_key";
        for (const { keyId, assinatura } of assinaturas) {
            const publicada = this.chaves.get(keyId);
            if (!publicada)
                continue;
            const chave = chaveDe(publicada.key);
            if (!chave)
                continue;
            const bytes = Buffer.from(assinatura, "base64url");
            for (const proposito of PROPOSITOS) {
                if (verificarEd25519(null, preambuloDe(proposito), chave, bytes))
                    return { proposito };
            }
        }
        return "bad_signature";
    }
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
    repetida(entrega) {
        if (!this.vistas)
            return false;
        const agora = this.agora();
        const limite = this.tolerancia * 2000;
        let visitadas = 0;
        for (const [id, quando] of this.vistas) {
            visitadas += 1;
            if (agora - quando <= limite)
                break;
            this.vistas.delete(id);
        }
        this.visitadasNaPoda = visitadas;
        if (this.vistas.has(entrega))
            return true;
        // O ESTOURO: sai a mais antiga, que pela ordem de inserção é a mais perto do
        // fim da janela. Ver `TETO_PADRAO_DE_DEDUPE`.
        while (this.vistas.size >= this.tetoDeVistas) {
            const maisAntiga = this.vistas.keys().next();
            if (maisAntiga.done === true)
                break;
            this.vistas.delete(maisAntiga.value);
        }
        this.vistas.set(entrega, agora);
        return false;
    }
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
    async garantirChaves(forcar) {
        const idade = this.agora() - this.tentadasEm;
        if (!forcar && this.chaves.size > 0 && idade < this.ttl)
            return;
        if (forcar && this.tentadasEm > 0 && idade < this.piso)
            return;
        // Uma busca por vez: sem isto, uma rajada de entregas com chave nova
        // dispararia uma requisição por entrega.
        this.buscando ??= this.lerChaves().finally(() => {
            this.buscando = null;
        });
        await this.buscando;
    }
    async lerChaves() {
        const url = `${this.opcoes.baseUrl.replace(/\/+$/, "")}/api/chaves-de-assinatura`;
        this.tentadasEm = this.agora();
        try {
            const resposta = await this.buscar(url, { headers: { accept: "application/json" } });
            if (!resposta.ok)
                return;
            const corpo = (await resposta.json());
            const lidas = new Map();
            for (const chave of corpo.keys ?? []) {
                if (typeof chave?.key_id === "string" && typeof chave.key === "string") {
                    lidas.set(chave.key_id, chave);
                }
            }
            // Conjunto vazio NÃO substitui o que já se tem: o Trivo devolve vazio
            // quando o chaveiro está desligado ou quebrado, e trocar chaves boas por
            // nada transformaria um problema do lado de lá numa recusa de tudo aqui.
            if (lidas.size === 0)
                return;
            this.chaves = lidas;
        }
        catch {
            // Rede caiu: fica com o conjunto anterior. Sem conjunto nenhum, tudo é
            // recusado — que é o lado seguro de falhar.
        }
    }
}
// ============================================================================
// AS RESPOSTAS QUE O ENDPOINT HTTP DEVOLVE NO PRÓPRIO CORPO.
// ============================================================================
// O SEGUNDO ARGUMENTO DE `interactionResponse.reply` é `ReplyOptions` — o
// MESMO tipo do `interaction.reply()` do gateway, e não um gêmeo.
//
// Ele era uma segunda definição estruturalmente idêntica (`OpcoesDaResposta`),
// sem nome do lado de fora: quem quisesse fatorar
// `function responder(texto, opcoes)` no caminho HTTP — o que a página
// "Primeiro App" recomenda a quem não mantém conexão aberta — caía no `any`
// que a fachada existe para evitar. Uma definição só, sob o nome que a fachada
// já publica.
// O corpo da resposta do POST assinado é um ATALHO para
// `POST /api/interacoes/<id>/confirmar` — é literalmente o mesmo JSON —, e usá-lo
// economiza uma ida à rede dentro de um prazo de 3 segundos. Estas funções
// existem para o JSON sair certo sem ninguém decorar o formato.
export const interactionResponse = {
    /**
     * Responde agora. `content` é obrigatório e não pode ser vazio.
     *
     * `components` NÃO vai junto de `private`: a resposta privada é evento
     * endereçado e não mensagem, então não existe linha para provar de quem o
     * botão é — o Trivo recusa o par, e o tipo daqui recusa antes.
     */
    reply(content, options = {}) {
        return {
            type: "reply",
            content,
            ...(options.private === true ? { private: true } : {}),
            ...(options.components?.length ? { components: options.components } : {}),
        };
    },
    /**
     * Abre um FORMULÁRIO na tela de quem acionou, pelo corpo da resposta.
     *
     * A interação fecha aqui, e o ENVIO chega como uma interação nova do tipo
     * `form` — pelo mesmo caminho de entrega, no seu handler de sempre.
     */
    modal(modal) {
        return { type: "modal", modal };
    },
    /**
     * As SUGESTÕES do autocompletar, pelo corpo — o caminho mais barato que
     * existe para elas, e o que mais importa: a janela é de 1 s, e uma segunda
     * ida à rede não cabe nela.
     */
    suggest(choices) {
        return { type: "suggest", choices };
    },
    /** "Estou pensando": abre os 60 s da resposta diferida. */
    defer() {
        return { type: "defer" };
    },
    /** O App decidiu não responder. */
    decline() {
        return { type: "decline" };
    },
    /** O eco da sondagem: responda 2xx com isto para ativar o endpoint. */
    probe(challenge) {
        return { challenge };
    },
};
