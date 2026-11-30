import { z } from "../zod-do-trivo.js";
import { conferirUrlHttps, validarComunicado } from "../comunicados/formato.js";
import { CHAVE_DE_MIDIA_DE_APP } from "../apps/midia.js";
import { CORES_DE_CARTAO } from "./cor-do-cartao.js";
import { emojiDeReacaoCanonico } from "../reacoes.js";
import { bytesUtf8 } from "../texto/bytes.js";
import { falhasDeTextoDosBlocos, falhasDeTextoDoModal } from "../texto/blocos.js";
import { mensagemDaFalhaDeTexto } from "../texto/conteudo.js";
import { LIMITES_DE_COMPONENTE } from "./limites.js";
export { LIMITES_DE_COMPONENTE } from "./limites.js";
export { CORES_DE_CARTAO } from "./cor-do-cartao.js";
export const ESTILOS_DE_BOTAO = ["default", "primary", "danger", "success"];
export const TIPOS_DE_ITEM = ["button", "link", "select"];
export const TIPOS_DE_BLOCO = ["row", "card"];
export const TIPOS_DE_CAMPO = ["text", "paragraph"];
const ADIADO_PARA_M5C = 'só passa a valer quando o servidor tiver emoji personalizado (fatia M5c); até lá `{ kind: "custom" }` é recusado, e o campo existe no esquema para o contrato não mudar depois. Decisão de 14/09/2026.';
function umaLinha() {
    return z.string().trim().min(1);
}
const identificador = z
    .string()
    .min(1)
    .max(LIMITES_DE_COMPONENTE.id)
    .regex(/^[A-Za-z0-9_:-]+$/u, "O id usa só letras, números, `_`, `:` e `-`.");
const rotulo = umaLinha();
const titulo = umaLinha();
const descricaoCurta = z.string().trim();
export const esquemaDaReferenciaDeEmoji = z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("unicode"), value: z.string().min(1).max(64) }),
    z.strictObject({ kind: z.literal("custom"), id: z.string().regex(/^[0-9]{1,20}$/u) }),
]);
export const esquemaDoBotao = z.strictObject({
    type: z.literal("button"),
    id: identificador,
    label: rotulo.optional(),
    style: z.enum(ESTILOS_DE_BOTAO).optional(),
    emoji: esquemaDaReferenciaDeEmoji.optional(),
    disabled: z.boolean().optional(),
});
export const esquemaDoLink = z.strictObject({
    type: z.literal("link"),
    label: rotulo,
    url: z.string(),
    emoji: esquemaDaReferenciaDeEmoji.optional(),
});
export const esquemaDaOpcaoDeSelecao = z.strictObject({
    value: identificador,
    label: rotulo,
    description: descricaoCurta.optional(),
    emoji: esquemaDaReferenciaDeEmoji.optional(),
    default: z.boolean().optional(),
});
export const esquemaDaSelecao = z.strictObject({
    type: z.literal("select"),
    id: identificador,
    placeholder: titulo.optional(),
    options: z.array(esquemaDaOpcaoDeSelecao).min(1).max(LIMITES_DE_COMPONENTE.opcoesPorSelecao),
    min: z.number().int().min(0).max(LIMITES_DE_COMPONENTE.opcoesPorSelecao).optional(),
    max: z.number().int().min(1).max(LIMITES_DE_COMPONENTE.opcoesPorSelecao).optional(),
    disabled: z.boolean().optional(),
});
export const esquemaDoItem = z.union([esquemaDoBotao, esquemaDoLink, esquemaDaSelecao]);
export const esquemaDaLinha = z.strictObject({
    type: z.literal("row"),
    items: z.array(esquemaDoItem).min(1).max(LIMITES_DE_COMPONENTE.itensPorLinha),
});
const textoDoCartao = umaLinha();
const valorDeCampo = umaLinha();
const tituloDoCartao = umaLinha();
const nomeDeCampo = umaLinha();
const chaveDeAnexo = z
    .string()
    .max(32)
    .regex(CHAVE_DE_MIDIA_DE_APP, "A chave de mídia é hex de 32, e vem da rota de mídia de App.");
const corDoCartao = z.union([
    z.enum(CORES_DE_CARTAO),
    z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/u, `A cor é um dos tokens (${CORES_DE_CARTAO.join(", ")}) ou um hexadecimal \`#RRGGBB\`.`),
]);
const instanteIso = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?(Z|[+-]\d{2}:\d{2})$/u, "O `timestamp` é ISO 8601 COM fuso (`2026-09-14T20:00:00Z` ou `…-03:00`).")
    .refine((valor) => !Number.isNaN(Date.parse(valor)), "O `timestamp` não é uma data real.");
export const esquemaDoCampoDeCartao = z.strictObject({
    name: nomeDeCampo,
    value: valorDeCampo,
    inline: z.boolean().optional(),
});
export const esquemaDoAutorDoCartao = z.strictObject({
    name: umaLinha(),
    url: z.string().optional(),
    iconKey: chaveDeAnexo.optional(),
});
export const esquemaDoRodapeDoCartao = z.strictObject({
    text: umaLinha(),
    iconKey: chaveDeAnexo.optional(),
});
export const esquemaDoCartao = z.strictObject({
    type: z.literal("card"),
    title: tituloDoCartao.optional(),
    url: z.string().optional(),
    description: textoDoCartao.optional(),
    color: corDoCartao.optional(),
    timestamp: instanteIso.optional(),
    author: esquemaDoAutorDoCartao.optional(),
    thumbnailKey: chaveDeAnexo.optional(),
    imageKey: chaveDeAnexo.optional(),
    fields: z
        .array(esquemaDoCampoDeCartao)
        .min(1)
        .max(LIMITES_DE_COMPONENTE.camposPorCartao)
        .optional(),
    footer: esquemaDoRodapeDoCartao.optional(),
});
export const esquemaDoBloco = z.discriminatedUnion("type", [esquemaDaLinha, esquemaDoCartao]);
export const esquemaDosComponentes = z.array(esquemaDoBloco).max(LIMITES_DE_COMPONENTE.blocos);
export const esquemaDoCampoDeModal = z.strictObject({
    type: z.enum(TIPOS_DE_CAMPO),
    id: identificador,
    label: rotulo,
    required: z.boolean().optional(),
    minLength: z.number().int().min(0).max(LIMITES_DE_COMPONENTE.textoDeCampo).optional(),
    maxLength: z.number().int().min(1).max(LIMITES_DE_COMPONENTE.textoDeCampo).optional(),
    placeholder: descricaoCurta.optional(),
});
export const esquemaDoModal = z.strictObject({
    id: identificador,
    title: titulo,
    fields: z.array(esquemaDoCampoDeModal).min(1).max(LIMITES_DE_COMPONENTE.camposPorModal),
});
function idsRepetidos(ids) {
    const vistos = new Set();
    const repetidos = [];
    for (const id of ids) {
        if (vistos.has(id))
            repetidos.push(id);
        vistos.add(id);
    }
    return repetidos;
}
function caminhoDoZod(caminho, raiz) {
    let saida = raiz;
    for (const parte of caminho) {
        if (typeof parte === "number")
            saida += `[${parte}]`;
        else
            saida += saida === "" ? String(parte) : `.${String(parte)}`;
    }
    return saida;
}
function falhasDoZod(erro, raiz) {
    return erro.issues.flatMap((issue) => issue.code === "unrecognized_keys"
        ? issue.keys.map((chave) => ({
            campo: caminhoDoZod([...issue.path, chave], raiz),
            erro: "Esse campo não existe aqui.",
        }))
        : [{ campo: caminhoDoZod(issue.path, raiz) || raiz || "components", erro: issue.message }]);
}
function comoFalhaDeComponente(falha) {
    return { campo: falha.campo, erro: mensagemDaFalhaDeTexto(falha), texto: falha };
}
function clonar(entrada) {
    try {
        return structuredClone(entrada);
    }
    catch {
        return entrada;
    }
}
function falhasDoCartao(cartao, onde) {
    const falhas = [];
    const diz = cartao.title !== undefined ||
        cartao.description !== undefined ||
        cartao.author !== undefined ||
        cartao.imageKey !== undefined ||
        cartao.thumbnailKey !== undefined ||
        (cartao.fields?.length ?? 0) > 0;
    if (!diz) {
        falhas.push({
            campo: onde,
            erro: "Um cartão precisa de `title`, `description`, `author`, `fields` ou uma imagem.",
        });
    }
    if (cartao.url !== undefined && cartao.title === undefined) {
        falhas.push({ campo: `${onde}.url`, erro: "`url` torna o `title` clicável, e não há `title`." });
    }
    for (const [caminho, bruta] of [
        [`${onde}.url`, cartao.url],
        [`${onde}.author.url`, cartao.author?.url],
    ]) {
        if (bruta === undefined)
            continue;
        const url = conferirUrlHttps(bruta);
        if (!url.ok)
            falhas.push({ campo: caminho, erro: url.erro });
    }
    if (cartao.description !== undefined) {
        const texto = validarComunicado(cartao.description);
        if (!texto.ok)
            falhas.push({ campo: `${onde}.description`, erro: texto.erro });
    }
    for (const [i, campo] of (cartao.fields ?? []).entries()) {
        const texto = validarComunicado(campo.value);
        if (!texto.ok)
            falhas.push({ campo: `${onde}.fields[${i}].value`, erro: texto.erro });
    }
    return falhas;
}
function falhaDoEmoji(emoji, onde) {
    if (!emoji)
        return null;
    if (emoji.kind === "custom") {
        return { campo: `${onde}.emoji`, erro: `\`emoji\` ${ADIADO_PARA_M5C}` };
    }
    const canonico = emojiDeReacaoCanonico(emoji.value);
    if (!canonico) {
        return { campo: `${onde}.emoji.value`, erro: "Isso não é um emoji Unicode." };
    }
    emoji.value = canonico;
    return null;
}
export function validarComponentes(entrada) {
    const bruto = clonar(entrada);
    const falhasDeTexto = falhasDeTextoDosBlocos(bruto).map(comoFalhaDeComponente);
    if (falhasDeTexto.length > 0)
        return { ok: false, falhas: falhasDeTexto };
    const lido = esquemaDosComponentes.safeParse(bruto);
    if (!lido.success)
        return { ok: false, falhas: falhasDoZod(lido.error, "components") };
    const linhas = lido.data;
    const falhas = [];
    const ids = [];
    const cartoes = linhas.filter((bloco) => bloco.type === "card").length;
    if (cartoes > LIMITES_DE_COMPONENTE.cartoesPorMensagem) {
        falhas.push({
            campo: "components",
            erro: `A mensagem tem ${cartoes} cartões e o teto é ${LIMITES_DE_COMPONENTE.cartoesPorMensagem}.`,
        });
    }
    const linhasDeItens = linhas.length - cartoes;
    if (linhasDeItens > LIMITES_DE_COMPONENTE.linhas) {
        falhas.push({
            campo: "components",
            erro: `A mensagem tem ${linhasDeItens} linhas de componente e o teto é ${LIMITES_DE_COMPONENTE.linhas}.`,
        });
    }
    const peso = bytesUtf8(JSON.stringify(linhas));
    if (peso > LIMITES_DE_COMPONENTE.bytesDosBlocos) {
        falhas.push({
            campo: "components",
            erro: `Os componentes têm ${peso} bytes e o teto é ${LIMITES_DE_COMPONENTE.bytesDosBlocos}.`,
        });
    }
    for (const [i, linha] of linhas.entries()) {
        if (linha.type === "card") {
            falhas.push(...falhasDoCartao(linha, `components[${i}]`));
            continue;
        }
        const temSelecao = linha.items.some((item) => item.type === "select");
        if (temSelecao && linha.items.length > 1) {
            falhas.push({
                campo: `components[${i}].items`,
                erro: "Um `select` ocupa a linha inteira: ponha-o sozinho.",
            });
        }
        for (const [j, item] of linha.items.entries()) {
            const onde = `components[${i}].items[${j}]`;
            if (item.type !== "select") {
                const emoji = falhaDoEmoji(item.emoji, onde);
                if (emoji)
                    falhas.push(emoji);
            }
            if (item.type === "link") {
                const url = conferirUrlHttps(item.url);
                if (!url.ok)
                    falhas.push({ campo: `${onde}.url`, erro: url.erro });
                continue;
            }
            ids.push(item.id);
            if (item.type === "button" && item.label === undefined && item.emoji === undefined) {
                falhas.push({ campo: onde, erro: "Um botão precisa de `label` ou de `emoji`." });
            }
            if (item.type === "select") {
                const maximo = item.max ?? 1;
                const minimo = item.min ?? 0;
                if (minimo > maximo) {
                    falhas.push({ campo: onde, erro: "`min` maior que `max` na seleção." });
                }
                if (maximo > item.options.length) {
                    falhas.push({
                        campo: onde,
                        erro: `A seleção pede até ${maximo} escolhas e só oferece ${item.options.length}.`,
                    });
                }
                for (const repetido of idsRepetidos(item.options.map((o) => o.value))) {
                    falhas.push({ campo: onde, erro: `Há mais de uma opção com o valor "${repetido}".` });
                }
                for (const [k, opcao] of item.options.entries()) {
                    const emoji = falhaDoEmoji(opcao.emoji, `${onde}.options[${k}]`);
                    if (emoji)
                        falhas.push(emoji);
                }
                const marcadas = item.options.filter((opcao) => opcao.default === true).length;
                if (marcadas > maximo) {
                    falhas.push({
                        campo: onde,
                        erro: `A seleção já vem com ${marcadas} opções marcadas e aceita no máximo ${maximo}.`,
                    });
                }
            }
        }
    }
    for (const repetido of idsRepetidos(ids)) {
        falhas.push({ campo: "components", erro: `Há mais de um componente com o id "${repetido}".` });
    }
    if (falhas.length > 0)
        return { ok: false, falhas };
    return { ok: true, componentes: linhas };
}
export function chavesDeMidiaDosBlocos(blocos) {
    const achadas = [];
    for (const [i, bloco] of blocos.entries()) {
        if (bloco.type !== "card")
            continue;
        const onde = `components[${i}]`;
        if (bloco.imageKey !== undefined) {
            achadas.push({ campo: `${onde}.imageKey`, chave: bloco.imageKey, classe: "imagem-de-cartao" });
        }
        if (bloco.thumbnailKey !== undefined) {
            achadas.push({
                campo: `${onde}.thumbnailKey`,
                chave: bloco.thumbnailKey,
                classe: "imagem-de-cartao",
            });
        }
        if (bloco.author?.iconKey !== undefined) {
            achadas.push({
                campo: `${onde}.author.iconKey`,
                chave: bloco.author.iconKey,
                classe: "icone-de-app",
            });
        }
        if (bloco.footer?.iconKey !== undefined) {
            achadas.push({
                campo: `${onde}.footer.iconKey`,
                chave: bloco.footer.iconKey,
                classe: "icone-de-app",
            });
        }
    }
    return achadas;
}
export function textoMencionavelDosBlocos(blocos) {
    if (!blocos)
        return "";
    const pedacos = [];
    for (const bloco of blocos) {
        if (bloco.type !== "card")
            continue;
        if (bloco.description !== undefined)
            pedacos.push(bloco.description);
        for (const campo of bloco.fields ?? [])
            pedacos.push(campo.value);
    }
    return pedacos.join("\n");
}
export function validarModal(entrada) {
    const bruto = clonar(entrada);
    const falhasDeTexto = falhasDeTextoDoModal(bruto).map(comoFalhaDeComponente);
    if (falhasDeTexto.length > 0)
        return { ok: false, falhas: falhasDeTexto };
    const lido = esquemaDoModal.safeParse(bruto);
    if (!lido.success)
        return { ok: false, falhas: falhasDoZod(lido.error, "") };
    const modal = lido.data;
    const falhas = [];
    for (const repetido of idsRepetidos(modal.fields.map((c) => c.id))) {
        falhas.push({ campo: "fields", erro: `Há mais de um campo com o id "${repetido}".` });
    }
    for (const [i, campo] of modal.fields.entries()) {
        if (campo.minLength !== undefined &&
            campo.maxLength !== undefined &&
            campo.minLength > campo.maxLength) {
            falhas.push({ campo: `fields[${i}]`, erro: "`minLength` maior que `maxLength`." });
        }
    }
    if (falhas.length > 0)
        return { ok: false, falhas };
    return { ok: true, modal };
}
export const esquemaDoAcionamentoDeComponente = z.strictObject({
    componentId: identificador,
    values: z.array(identificador).max(LIMITES_DE_COMPONENTE.opcoesPorSelecao).optional(),
});
export const esquemaDoEnvioDeModal = z.strictObject({
    modalId: identificador,
    fields: z
        .array(z.strictObject({
        id: identificador,
        value: z.string().max(LIMITES_DE_COMPONENTE.textoDeCampo),
    }))
        .max(LIMITES_DE_COMPONENTE.camposPorModal),
});
export function validarEnvioDeModal(modal, envio) {
    if (envio.modalId !== modal.id) {
        return { ok: false, erro: "Esse envio não é deste formulário." };
    }
    const declarados = new Map(modal.fields.map((campo) => [campo.id, campo]));
    const enviados = new Map();
    for (const campo of envio.fields) {
        if (!declarados.has(campo.id)) {
            return { ok: false, erro: `O formulário não tem o campo "${campo.id}".` };
        }
        if (enviados.has(campo.id)) {
            return { ok: false, erro: `O campo "${campo.id}" veio mais de uma vez.` };
        }
        enviados.set(campo.id, campo.value);
    }
    const valores = [];
    for (const campo of modal.fields) {
        const valor = enviados.get(campo.id) ?? "";
        if (campo.required === true && valor.trim().length === 0) {
            return { ok: false, erro: `"${campo.label}" é obrigatório.` };
        }
        if (campo.maxLength !== undefined && valor.length > campo.maxLength) {
            return { ok: false, erro: `"${campo.label}" passa de ${campo.maxLength} caracteres.` };
        }
        if (campo.minLength !== undefined && valor.length > 0 && valor.length < campo.minLength) {
            return { ok: false, erro: `"${campo.label}" precisa de ${campo.minLength} caracteres.` };
        }
        valores.push({ id: campo.id, value: valor });
    }
    return { ok: true, valores };
}
