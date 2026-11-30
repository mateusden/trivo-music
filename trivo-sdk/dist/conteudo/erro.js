export class TrivoValidationError extends Error {
    name = "TrivoValidationError";
    /** Todas as falhas. A primeira é a que dá o `message` deste erro. */
    issues;
    constructor(issues) {
        const primeira = issues[0];
        super(primeira?.message ?? "O conteúdo não passou na validação local do SDK.");
        this.issues = issues;
    }
    /** O caminho do primeiro problema. É o que quase todo `catch` quer. */
    get field() {
        return this.issues[0]?.field ?? "";
    }
    get reason() {
        return this.issues[0]?.reason;
    }
    /** O teto do campo que estourou, quando a recusa foi de tamanho. */
    get limit() {
        return this.issues[0]?.limit;
    }
    get actual() {
        return this.issues[0]?.actual;
    }
    get codePoint() {
        return this.issues[0]?.codePoint;
    }
    get position() {
        return this.issues[0]?.position;
    }
}
/**
 * A falha do Trivo na forma que este SDK publica.
 *
 * O `texto` do núcleo carrega tamanho, ponto e posição em campos aninhados; aqui
 * eles sobem um nível, porque quem escreve `catch` ramifica em campo e não em
 * objeto opcional dentro de objeto opcional.
 */
export function comoIssue(falha) {
    const texto = falha.texto;
    return {
        field: falha.campo,
        message: falha.erro,
        ...(texto === undefined ? {} : { reason: texto.codigo }),
        ...(texto?.tamanho === undefined
            ? {}
            : { limit: texto.tamanho.teto, actual: texto.tamanho.tem }),
        ...(texto?.ponto === undefined ? {} : { codePoint: texto.ponto }),
        ...(texto?.posicao === undefined ? {} : { position: texto.posicao }),
        ...(texto?.aceito === undefined ? {} : { accepts: texto.aceito }),
    };
}
