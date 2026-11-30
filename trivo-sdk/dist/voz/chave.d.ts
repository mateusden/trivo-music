import type { EpocaDaSalaParaApp } from "../_core/chamadas/protocolo-de-chave.js";
export type ParDeAparelho = {
    /**
     * A privada, OPACA no tipo público de propósito.
     *
     * Ela é uma `CryptoKey` não extraível, e o nome não aparece aqui por um
     * motivo prático: o `.d.ts` publicado é compilado na casa de quem integra, e
     * `CryptoKey` só existe no espaço global de tipos de quem carrega a lib do
     * DOM. Um bot em Node com a configuração padrão não tem, e o SDK não pode
     * exigir uma lib do navegador para quem só quer tocar áudio.
     *
     * Nada se faz com ela fora deste módulo — ela existe para ser passada de
     * volta ao abridor de envelope.
     */
    privada: unknown;
    /** O JSON canônico da pública, que é o texto registrado no diretório. */
    publicaJwk: string;
    /** SHA-256 do JSON acima, 16 hex — o id do aparelho no Trivo. */
    fingerprint: string;
};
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
export declare function gerarParDeAparelho(): Promise<ParDeAparelho>;
/** A época como a rota a manda: o contrato mora no núcleo, escrito uma vez. */
export type EpocaDaSala = Pick<EpocaDaSalaParaApp, "epoch" | "envelopes" | "commitment">;
export declare class SemChaveDaSala extends Error {
    constructor(motivo: string);
}
/**
 * The room owed a key rotation after a removal and did not complete it in time (or restarted its key session): the App
 * left rather than keep speaking on a key someone who was removed still knows. Join again to continue.
 */
export declare class RotationNotCompleted extends Error {
    readonly code = "ROTATION_NOT_COMPLETED";
    constructor();
}
/** The sender is known and the envelope still fails to open or misses the key commitment: refuse it. */
export declare class UnopenableRoomKey extends Error {
    constructor();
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
export declare function abrirChaveDaSala(pedido: {
    par: ParDeAparelho;
    canalPublico: string;
    epoca: EpocaDaSala;
    /** As públicas de quem selou esta época, por impressão digital. */
    remetentes: Record<string, string>;
}): Promise<{
    epoca: number;
    chaveDeMidia: string;
    proof: string;
}>;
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
export declare function chaveDeMidiaEmBytes(chaveDeMidiaHex: string): Uint8Array;
