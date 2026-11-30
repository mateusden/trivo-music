const TETO_DE_URL = 2048;
function citar(texto) {
    return texto.length > 60 ? `${texto.slice(0, 60)}…` : texto;
}
export function conferirUrlHttps(bruta) {
    if (bruta.length > TETO_DE_URL) {
        return { ok: false, erro: "O endereço é longo demais (o teto é 2048 caracteres)." };
    }
    if (/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(bruta)) {
        return {
            ok: false,
            erro: `O endereço "${citar(bruta)}" tem caracteres invisíveis e não funciona.`,
        };
    }
    let url;
    try {
        url = new URL(bruta);
    }
    catch {
        return {
            ok: false,
            erro: `O endereço "${citar(bruta)}" não está completo. Use o endereço inteiro, começando por https://.`,
        };
    }
    if (url.protocol !== "https:") {
        return {
            ok: false,
            erro: `O endereço "${citar(bruta)}" usa ${url.protocol}. Só https:// é aceito.`,
        };
    }
    if (url.username !== "" || url.password !== "") {
        return {
            ok: false,
            erro: `O endereço "${citar(bruta)}" carrega usuário e senha, e isso não é aceito.`,
        };
    }
    if (url.hostname === "") {
        return { ok: false, erro: `O endereço "${citar(bruta)}" não aponta para site nenhum.` };
    }
    return { ok: true, href: url.href };
}
function empurrarTexto(trechos, pedaco) {
    if (pedaco === "")
        return;
    const ultimo = trechos[trechos.length - 1];
    if (ultimo?.tipo === "texto") {
        ultimo.texto += pedaco;
        return;
    }
    trechos.push({ tipo: "texto", texto: pedaco });
}
function analisarTrechos(texto, contexto) {
    const trechos = [];
    let i = 0;
    while (i < texto.length) {
        const atual = texto[i];
        if (atual === "\n") {
            trechos.push({ tipo: "quebra" });
            i += 1;
            continue;
        }
        if (contexto.negrito && texto.startsWith("**", i)) {
            const fecho = texto.indexOf("**", i + 2);
            if (fecho === -1) {
                contexto.problemas.push("Tem um negrito sem fechar: cada ** aberto precisa do ** de fechamento.");
                empurrarTexto(trechos, "**");
                i += 2;
                continue;
            }
            if (fecho === i + 2) {
                empurrarTexto(trechos, "****");
                i = fecho + 2;
                continue;
            }
            trechos.push({
                tipo: "negrito",
                filhos: analisarTrechos(texto.slice(i + 2, fecho), { ...contexto, negrito: false }),
            });
            i = fecho + 2;
            continue;
        }
        if (contexto.link && atual === "[" && texto[i - 1] !== "!") {
            const fechaRotulo = texto.indexOf("]", i + 1);
            const abreUrl = fechaRotulo === -1 ? -1 : fechaRotulo + 1;
            const fechaUrl = abreUrl !== -1 && texto[abreUrl] === "(" ? texto.indexOf(")", abreUrl + 1) : -1;
            if (fechaRotulo === -1 || texto[abreUrl] !== "(" || fechaUrl === -1) {
                empurrarTexto(trechos, "[");
                i += 1;
                continue;
            }
            const rotulo = texto.slice(i + 1, fechaRotulo);
            const bruta = texto.slice(abreUrl + 1, fechaUrl).trim();
            const conferida = conferirUrlHttps(bruta);
            if (!conferida.ok) {
                contexto.problemas.push(conferida.erro);
                empurrarTexto(trechos, texto.slice(i, fechaUrl + 1));
                i = fechaUrl + 1;
                continue;
            }
            trechos.push({
                tipo: "link",
                url: conferida.href,
                filhos: rotulo.trim() === ""
                    ? [{ tipo: "texto", texto: conferida.href }]
                    : analisarTrechos(rotulo, { ...contexto, link: false }),
            });
            i = fechaUrl + 1;
            continue;
        }
        empurrarTexto(trechos, atual);
        i += 1;
    }
    return trechos;
}
function analisarBlocos(corpo, problemas) {
    const linhas = corpo.replace(/\r\n?/g, "\n").split("\n");
    const blocos = [];
    let paragrafo = [];
    let itens = [];
    const fecharParagrafo = () => {
        if (paragrafo.length === 0)
            return;
        blocos.push({
            tipo: "paragrafo",
            filhos: analisarTrechos(paragrafo.join("\n"), { problemas, negrito: true, link: true }),
        });
        paragrafo = [];
    };
    const fecharLista = () => {
        if (itens.length === 0)
            return;
        blocos.push({
            tipo: "lista",
            itens: itens.map((item) => analisarTrechos(item, { problemas, negrito: true, link: true })),
        });
        itens = [];
    };
    for (const linha of linhas) {
        if (linha.trim() === "") {
            fecharParagrafo();
            fecharLista();
            continue;
        }
        if (linha.startsWith("- ")) {
            fecharParagrafo();
            itens.push(linha.slice(2));
            continue;
        }
        fecharLista();
        paragrafo.push(linha);
    }
    fecharParagrafo();
    fecharLista();
    return blocos;
}
export function analisarComunicado(corpo) {
    return { blocos: analisarBlocos(corpo, []) };
}
export function validarComunicado(corpo) {
    const problemas = [];
    analisarBlocos(corpo, problemas);
    const primeiro = problemas[0];
    return primeiro === undefined ? { ok: true } : { ok: false, erro: primeiro };
}
