import { abrirDePublica, derivarChaveDeMidiaDaSala, fingerprintDaPublica, } from "../_core/e2ee/envelope-de-aparelho.js";
import { deriveKeyConfirmation } from "../_core/e2ee/key-confirmation.js";
/**
 * Um par novo.
 *
 * NÃO EXTRAÍVEL: a privada só precisa derivar, e `false` tira da mão de
 * qualquer código no processo — uma dependência curiosa, um `console.log`
 * distraído — a única peça que reabre os envelopes deste bot.
 *
 * A consequência é que o par MORRE COM O PROCESSO, e isso é escolha e não
 * limitação: guardar a privada em disco pede um cofre, e um cofre pede uma
 * senha que ia acabar num `.env` comitado. Subir de novo custa um par novo e
 * um registro; o que se paga é uma vaga das duas, e o bot revoga a antiga
 * quando quiser.
 */
export async function gerarParDeAparelho() {
    const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, [
        "deriveBits",
        "deriveKey",
    ]);
    const jwk = await crypto.subtle.exportKey("jwk", par.publicKey);
    const publicaJwk = JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y });
    return {
        privada: par.privateKey,
        publicaJwk,
        fingerprint: await fingerprintDaPublica(publicaJwk),
    };
}
export class SemChaveDaSala extends Error {
    constructor(motivo) {
        super(motivo);
        this.name = "SemChaveDaSala";
    }
}
/**
 * The room owed a key rotation after a removal and did not complete it in time (or restarted its key session): the App
 * left rather than keep speaking on a key someone who was removed still knows. Join again to continue.
 */
export class RotationNotCompleted extends Error {
    code = "ROTATION_NOT_COMPLETED";
    constructor() {
        super("the room did not rotate its key in time after a removal, so the App left the call");
        this.name = "RotationNotCompleted";
    }
}
/** The sender is known and the envelope still fails to open or misses the key commitment: refuse it. */
export class UnopenableRoomKey extends Error {
    constructor() {
        super("the room key sealed for this App does not open or does not match its commitment");
        this.name = "UnopenableRoomKey";
    }
}
/**
 * A chave de mídia desta sala, a partir do que o Trivo entregou.
 *
 * Lança em vez de devolver `null` de propósito: um bot que segue em frente sem
 * chave é o pior modo de falha que existe neste desenho — ele entra na sala,
 * publica quadros que ninguém decifra e não recebe erro nenhum. A doc do
 * LiveKit descreve esse sintoma com todas as letras para quem conecta com a
 * chave errada ("entra normalmente e fica mudo"), e a M9 existe para nunca
 * chegar lá.
 */
export async function abrirChaveDaSala(pedido) {
    const meu = pedido.epoca.envelopes.find((cada) => cada.fingerprint === pedido.par.fingerprint);
    if (!meu)
        throw new SemChaveDaSala("ninguém selou a chave desta sala para este App ainda");
    let de;
    try {
        de = JSON.parse(meu.envelope).de;
    }
    catch {
        throw new SemChaveDaSala("o envelope da sala não é legível");
    }
    if (typeof de !== "string")
        throw new SemChaveDaSala("o envelope da sala não diz de quem veio");
    const publicaDoRemetenteJwk = pedido.remetentes[de];
    if (publicaDoRemetenteJwk === undefined) {
        throw new SemChaveDaSala("a pública de quem selou a chave não está nesta época");
    }
    const segredo = await abrirDePublica({
        envelope: meu.envelope,
        minha: {
            privada: pedido.par.privada,
            publicaJwk: pedido.par.publicaJwk,
        },
        publicaDoRemetenteJwk,
        contexto: {
            finalidade: "chave-de-sala",
            sob: "aparelho",
            canalId: pedido.canalPublico,
            epoca: pedido.epoca.epoch,
        },
    }).catch(() => {
        throw new UnopenableRoomKey();
    });
    const { proof, commitment } = await deriveKeyConfirmation(segredo, {
        kind: "room",
        id: pedido.canalPublico,
        epoch: pedido.epoca.epoch,
    });
    if (pedido.epoca.commitment !== null && commitment !== pedido.epoca.commitment)
        throw new UnopenableRoomKey();
    return {
        epoca: pedido.epoca.epoch,
        chaveDeMidia: await derivarChaveDeMidiaDaSala(segredo, pedido.canalPublico, pedido.epoca.epoch),
        proof,
    };
}
/**
 * A chave de mídia em BYTES, do jeito que o cifrador nativo a espera.
 *
 * ============================================================================
 * O DETALHE QUE DECIDE SE O BOT OUVE ALGUÉM, e ele não é óbvio.
 * ============================================================================
 * O navegador entrega a chave ao LiveKit como SENHA: `setKey(hex)` do
 * `livekit-client` roda PBKDF2 sobre os bytes UTF-8 daquele TEXTO (sal
 * "LKFrameEncryptionKey", SHA-256, 100 000 voltas, AES de 128 bits). O
 * `setSharedKey` do `@livekit/rtc-node` roda a MESMA derivação sobre os bytes
 * que recebe.
 *
 * Então o que viaja tem de ser o texto, e não os 32 bytes que ele representa.
 * Mandar os bytes crus daqui compila, conecta, publica e não levanta erro
 * nenhum: as duas pontas ficam com chaves diferentes e ninguém se ouve. É o
 * modo de falha que esta função existe para não deixar acontecer, e é por isso
 * que ele está escrito aqui e não num comentário de uma linha.
 */
export function chaveDeMidiaEmBytes(chaveDeMidiaHex) {
    return new TextEncoder().encode(chaveDeMidiaHex);
}
