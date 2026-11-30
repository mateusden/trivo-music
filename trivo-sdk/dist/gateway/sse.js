// ============================================================================
// O ANALISADOR DE SSE — pequeno, e nosso, por um motivo prático.
// ============================================================================
// O `EventSource` do Node existe, e não serve: ele não deixa mandar cabeçalho,
// e a credencial do App é `Authorization: Bearer` por decisão de segurança —
// token em query string entraria no access log do túnel, que não passa por
// `redigir`. Sem cabeçalho, não há como autenticar; com `fetch`, há.
//
// O que ele precisa entender do protocolo, e nada além: linha de comentário
// (`:` — é o batimento do Trivo), `id:` (a marca opaca que a retomada usa) e
// `data:` (o evento). Quadro termina em linha em branco.
/**
 * O teto do que um quadro pode acumular antes de o SDK desistir.
 *
 * Sem teto, o acumulador cresce para sempre — e o VIGIA DE SILÊNCIO não salva,
 * porque qualquer byte o adia: um intermediário que mande bytes sem nunca
 * fechar linha come a memória do processo com a conexão parecendo saudável.
 * Um megabyte é folgado para todo evento do catálogo (o maior conjunto de
 * blocos de uma mensagem tem teto de 8 KB) e apertado o bastante para o
 * estouro ser sinal de que a outra ponta não está falando SSE.
 */
const TETO_DO_QUADRO = 1_000_000;
/** O estouro do teto acima. Quem lê o corpo o trata como queda de fluxo. */
export class QuadroGrandeDemais extends Error {
    constructor() {
        super("O gateway mandou mais de 1 MB sem fechar um quadro. O SDK derrubou a " +
            "conexão em vez de acumular — quase sempre é um intermediário quebrando o SSE.");
        this.name = "QuadroGrandeDemais";
    }
}
export class LeitorDeSse {
    resto = "";
    dados = [];
    id;
    /** O tamanho do quadro em curso: o resto de linha mais o que já é `data:`. */
    acumulado = 0;
    /**
     * Come um pedaço do corpo e devolve os quadros COMPLETOS que ele fechou.
     *
     * O pedaço pode cortar uma linha no meio — é o caso normal num fluxo — e por
     * isso o que sobra fica guardado até o próximo.
     */
    consumir(pedaco) {
        this.resto += pedaco;
        if (this.acumulado + this.resto.length > TETO_DO_QUADRO)
            throw new QuadroGrandeDemais();
        const quadros = [];
        // `\r\n` e `\r` sozinho também terminam linha na especificação.
        const linhas = this.resto.split(/\r\n|\r|\n/);
        this.resto = linhas.pop() ?? "";
        for (const linha of linhas) {
            if (linha === "") {
                const quadro = this.fechar();
                if (quadro)
                    quadros.push(quadro);
                continue;
            }
            // Comentário. É por aqui que o batimento do Trivo chega, e ele não vira
            // quadro nenhum — quem o usa é o vigia de silêncio, contando bytes.
            if (linha.startsWith(":"))
                continue;
            const corte = linha.indexOf(":");
            const campo = corte === -1 ? linha : linha.slice(0, corte);
            let valor = corte === -1 ? "" : linha.slice(corte + 1);
            if (valor.startsWith(" "))
                valor = valor.slice(1);
            if (campo === "data") {
                this.dados.push(valor);
                this.acumulado += valor.length + 1;
                if (this.acumulado > TETO_DO_QUADRO)
                    throw new QuadroGrandeDemais();
            }
            else if (campo === "id" && !valor.includes("\0"))
                this.id = valor;
            // `event` e `retry` não são usados pelo Trivo: o tipo viaja DENTRO do
            // JSON (é campo do catálogo) e o ritmo da reconexão é do SDK, não do
            // servidor. Ignorá-los é honesto — inventar um significado seria pior.
        }
        return quadros;
    }
    fechar() {
        if (this.dados.length === 0) {
            // Quadro só com `id:` não é evento; a especificação manda descartar o
            // buffer de dados mas GUARDAR o id, e é o que acontece por omissão.
            this.acumulado = 0;
            return null;
        }
        const quadro = { id: this.id, data: this.dados.join("\n") };
        this.dados = [];
        this.acumulado = 0;
        return quadro;
    }
}
