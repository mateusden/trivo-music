import { parametrosEmTexto } from "./parametros-do-cofre.js";
const utf8 = new TextEncoder();
export function paraBase64Url(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let binario = "";
    for (const byte of arr)
        binario += String.fromCharCode(byte);
    return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function deBase64Url(texto) {
    const base64 = texto.replace(/-/g, "+").replace(/_/g, "/");
    const preenchido = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binario = atob(preenchido);
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i += 1)
        bytes[i] = binario.charCodeAt(i);
    return bytes;
}
export function concatenar(...partes) {
    const total = partes.reduce((soma, parte) => soma + parte.length, 0);
    const junto = new Uint8Array(new ArrayBuffer(total));
    let posicao = 0;
    for (const parte of partes) {
        junto.set(parte, posicao);
        posicao += parte.length;
    }
    return junto;
}
export async function importarPublica(publicaJwk) {
    const jwk = JSON.parse(publicaJwk);
    return crypto.subtle.importKey("jwk", jwk, { name: "ECDH", namedCurve: "P-256" }, true, []);
}
export async function fingerprintDaPublica(publicaJwk) {
    const hash = await crypto.subtle.digest("SHA-256", utf8.encode(publicaJwk));
    return [...new Uint8Array(hash)]
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 16);
}
export async function pontoBruto(publica) {
    return new Uint8Array(await crypto.subtle.exportKey("raw", publica));
}
export async function chaveDoEnvelopeV2(efemero, estatico, contexto) {
    const [doEfemero, doEstatico] = await Promise.all([
        crypto.subtle.deriveBits({ name: "ECDH", public: efemero.publica }, efemero.privada, 256),
        crypto.subtle.deriveBits({ name: "ECDH", public: estatico.publica }, estatico.privada, 256),
    ]);
    const juntos = concatenar(new Uint8Array(doEfemero), new Uint8Array(doEstatico));
    const material = await crypto.subtle.importKey("raw", juntos.slice().buffer, "HKDF", false, [
        "deriveKey",
    ]);
    return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: contexto }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export const VERSAO_DO_ENVELOPE_DO_COFRE = 3;
const PREFIXO_DO_CONTEXTO = "trivo:cofre:v3";
const SEPARADOR = ":";
const AUSENTE = "-";
function semSeparador(valor, campo) {
    if (valor.includes(SEPARADOR)) {
        throw new Error(`${campo} não pode conter "${SEPARADOR}" no contexto do cofre`);
    }
    return valor;
}
export function cabecalhoDe(contexto) {
    return {
        finalidade: contexto.finalidade,
        sob: contexto.sob,
        conta: contexto.contaId === undefined ? null : semSeparador(contexto.contaId, "contaId"),
        dm: contexto.dmId === undefined ? null : semSeparador(contexto.dmId, "dmId"),
        epoca: contexto.epoca ?? null,
        ak: contexto.versaoDaChaveDeConta ?? null,
        kdf: contexto.parametros === undefined ? null : parametrosEmTexto(contexto.parametros),
        canal: contexto.canalId === undefined ? null : semSeparador(contexto.canalId, "canalId"),
    };
}
export function aadDoCabecalho(cabecalho) {
    const campos = [
        PREFIXO_DO_CONTEXTO,
        cabecalho.finalidade,
        cabecalho.sob,
        cabecalho.conta ?? AUSENTE,
        cabecalho.dm ?? AUSENTE,
        cabecalho.epoca === null ? AUSENTE : String(cabecalho.epoca),
        cabecalho.ak === null ? AUSENTE : String(cabecalho.ak),
        cabecalho.kdf ?? AUSENTE,
        ...(cabecalho.canal ? [cabecalho.canal] : []),
    ];
    return utf8.encode(campos.join(SEPARADOR));
}
export function conferirCabecalho(recebido, esperado) {
    for (const campo of ["finalidade", "sob", "conta", "dm", "epoca", "ak", "kdf"]) {
        if (recebido[campo] !== esperado[campo]) {
            throw new Error(`envelope do cofre com ${campo} fora do contexto: esperado ${String(esperado[campo])}, veio ${String(recebido[campo])}`);
        }
    }
    if ((recebido.canal ?? null) !== (esperado.canal ?? null)) {
        throw new Error(`envelope do cofre com canal fora do contexto: esperado ${String(esperado.canal)}, veio ${String(recebido.canal)}`);
    }
}
export function corpoDe(envelope) {
    const corpo = JSON.parse(envelope);
    if (corpo.v !== VERSAO_DO_ENVELOPE_DO_COFRE) {
        throw new Error(`versão de envelope do cofre desconhecida: ${String(corpo.v)}`);
    }
    if (corpo.tipo !== "simetrico" && corpo.tipo !== "assimetrico") {
        throw new Error(`tipo de envelope do cofre desconhecido: ${String(corpo.tipo)}`);
    }
    if (typeof corpo.h !== "object" || corpo.h === null) {
        throw new Error("envelope do cofre sem cabeçalho");
    }
    return corpo;
}
function contextoAssimetrico(cabecalho, pontos) {
    return concatenar(aadDoCabecalho(cabecalho), utf8.encode(SEPARADOR), pontos.efemera, pontos.destino, pontos.remetente);
}
export async function selarParaPublica(pedido) {
    const cabecalho = cabecalhoDe(pedido.contexto);
    const publicaDoDestino = await importarPublica(pedido.publicaDoDestinoJwk);
    const publicaDoRemetente = await importarPublica(pedido.remetente.publicaJwk);
    const efemero = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, [
        "deriveBits",
    ]);
    const efemeraBruta = await pontoBruto(efemero.publicKey);
    const contexto = contextoAssimetrico(cabecalho, {
        efemera: efemeraBruta,
        destino: await pontoBruto(publicaDoDestino),
        remetente: await pontoBruto(publicaDoRemetente),
    });
    const chave = await chaveDoEnvelopeV2({ privada: efemero.privateKey, publica: publicaDoDestino }, { privada: pedido.remetente.privada, publica: publicaDoDestino }, contexto);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: contexto.buffer }, chave, pedido.segredo.slice().buffer);
    const corpo = {
        v: VERSAO_DO_ENVELOPE_DO_COFRE,
        tipo: "assimetrico",
        h: cabecalho,
        de: await fingerprintDaPublica(pedido.remetente.publicaJwk),
        ek: paraBase64Url(efemeraBruta),
        iv: paraBase64Url(iv),
        ct: paraBase64Url(ct),
    };
    return JSON.stringify(corpo);
}
export async function abrirDePublica(pedido) {
    const corpo = corpoDe(pedido.envelope);
    if (corpo.tipo !== "assimetrico") {
        throw new Error("envelope do cofre simétrico onde se esperava assimétrico");
    }
    const esperado = cabecalhoDe(pedido.contexto);
    conferirCabecalho(corpo.h, esperado);
    const deQuem = await fingerprintDaPublica(pedido.publicaDoRemetenteJwk);
    if (corpo.de !== deQuem) {
        throw new Error(`envelope do cofre de outro remetente: ${corpo.de}`);
    }
    if (typeof corpo.ek !== "string")
        throw new Error("envelope do cofre sem chave efêmera");
    const efemeraBruta = deBase64Url(corpo.ek);
    const efemera = await crypto.subtle.importKey("raw", efemeraBruta.slice().buffer, { name: "ECDH", namedCurve: "P-256" }, true, []);
    const publicaDoRemetente = await importarPublica(pedido.publicaDoRemetenteJwk);
    const minhaPublica = await importarPublica(pedido.minha.publicaJwk);
    const contexto = contextoAssimetrico(esperado, {
        efemera: efemeraBruta,
        destino: await pontoBruto(minhaPublica),
        remetente: await pontoBruto(publicaDoRemetente),
    });
    const chave = await chaveDoEnvelopeV2({ privada: pedido.minha.privada, publica: efemera }, { privada: pedido.minha.privada, publica: publicaDoRemetente }, contexto);
    const aberto = await crypto.subtle.decrypt({
        name: "AES-GCM",
        iv: deBase64Url(corpo.iv).slice().buffer,
        additionalData: contexto.buffer,
    }, chave, deBase64Url(corpo.ct).slice().buffer);
    return new Uint8Array(aberto);
}
export async function derivarChaveDeMidiaDaSala(segredoDaEpoca, canalPublico, epoca) {
    const material = await crypto.subtle.importKey("raw", segredoDaEpoca.slice().buffer, "HKDF", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(32),
        info: utf8.encode(`trivo:midia:sala:v1:${canalPublico}:${epoca}`),
    }, material, 256);
    return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
