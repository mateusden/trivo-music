/**
 * O irmão MACIO de cada `require*`, nomeado para a mensagem de erro.
 *
 * Era um encadeado de ternários dentro da própria mensagem, e ele já estava no
 * limite com três leitores; com seis, a linha deixaria de ser legível e a
 * sétima entrada seria esquecida em silêncio — a mensagem apontaria o leitor
 * errado, que é pior do que não apontar nenhum.
 */
const LEITOR_MACIO = {
    texto: "getString()",
    número: "getNumber()",
    booleano: "getBoolean()",
    pessoa: "getUser()",
    canal: "getChannel()",
    cargo: "getRole()",
};
/**
 * Guarda a definição com os literais intactos, para o handler saber os nomes.
 *
 * Sem ela, `{ name: "cidade" }` num objeto comum vira `string` e o compilador
 * não tem o que oferecer. O `const` do parâmetro de tipo é o que preserva a
 * árvore inteira; em execução a função devolve o mesmo objeto e não faz nada.
 */
export function defineCommand(definicao) {
    return definicao;
}
/**
 * Os argumentos de uma interação de comando, lidos por nome e por tipo.
 *
 * `get*` devolve `undefined` no argumento ausente ou de outro tipo; `require*`
 * lança. A diferença existe porque as duas são legítimas: um argumento
 * opcional PODE não vir, e um obrigatório que não veio é bug de quem chamou —
 * e a exceção com o nome do campo dentro é melhor do que um `undefined`
 * viajando três funções adiante.
 */
export class CommandOptions {
    porNome = new Map();
    constructor(brutos) {
        if (!Array.isArray(brutos))
            return;
        for (const item of brutos) {
            if (typeof item !== "object" || item === null)
                continue;
            const argumento = item;
            if (typeof argumento.name !== "string")
                continue;
            const valor = argumento.value;
            if (typeof valor !== "string" && typeof valor !== "number" && typeof valor !== "boolean") {
                continue;
            }
            this.porNome.set(argumento.name, {
                name: argumento.name,
                type: typeof argumento.type === "string" ? argumento.type : typeof valor,
                value: valor,
            });
        }
    }
    /** O valor cru, sem conferir tipo. */
    get(name) {
        return this.porNome.get(name)?.value;
    }
    has(name) {
        return this.porNome.has(name);
    }
    getString(name) {
        const valor = this.get(name);
        return typeof valor === "string" ? valor : undefined;
    }
    /**
     * `integer` e `number` chegam os dois como número — a diferença entre eles é
     * do que o Trivo ACEITA na entrada, e não da forma do valor.
     */
    getNumber(name) {
        const valor = this.get(name);
        return typeof valor === "number" ? valor : undefined;
    }
    getBoolean(name) {
        const valor = this.get(name);
        return typeof valor === "boolean" ? valor : undefined;
    }
    // ==========================================================================
    // AS TRÊS REFERÊNCIAS — `user`, `channel` e `role`.
    // ==========================================================================
    // Elas devolvem o ID PÚBLICO, e não um objeto pronto. Buscar a pessoa para
    // entregar um retrato seria uma ida à rede escondida dentro de um getter
    // síncrono — o tipo de surpresa que faz um handler de três linhas estourar o
    // prazo da interação. Quem quer o retrato pede: `rest.getMember(...)`.
    //
    // O `type` da carga é o que separa um id de pessoa de um id de canal, e por
    // isso ele é conferido: sem essa linha, `getUser("onde")` num argumento
    // `channel` devolveria um id de canal com cara de pessoa, e o bot agiria
    // sobre o alvo errado sem nenhum erro no caminho.
    /** O id público da pessoa escolhida num argumento `user`. */
    getUser(name) {
        return this.referencia(name, "user");
    }
    /** O id público do canal escolhido num argumento `channel`. */
    getChannel(name) {
        return this.referencia(name, "channel");
    }
    /** O id público do cargo escolhido num argumento `role`. */
    getRole(name) {
        return this.referencia(name, "role");
    }
    requireUser(name) {
        return this.exigir(name, this.getUser(name), "pessoa");
    }
    requireChannel(name) {
        return this.exigir(name, this.getChannel(name), "canal");
    }
    requireRole(name) {
        return this.exigir(name, this.getRole(name), "cargo");
    }
    referencia(name, tipo) {
        const argumento = this.porNome.get(name);
        if (!argumento || argumento.type !== tipo)
            return undefined;
        return typeof argumento.value === "string" ? argumento.value : undefined;
    }
    requireString(name) {
        return this.exigir(name, this.getString(name), "texto");
    }
    requireNumber(name) {
        return this.exigir(name, this.getNumber(name), "número");
    }
    requireBoolean(name) {
        return this.exigir(name, this.getBoolean(name), "booleano");
    }
    /** Tudo o que veio, na ordem em que veio. Para log e para depuração. */
    all() {
        return [...this.porNome.values()];
    }
    exigir(name, valor, oQue) {
        if (valor === undefined) {
            throw new Error(`O argumento "${name}" não veio como ${oQue} nesta interação. Declare-o com \`required: true\` na definição do comando, ou trate a ausência com ${LEITOR_MACIO[oQue] ?? "get()"}.`);
        }
        return valor;
    }
}
