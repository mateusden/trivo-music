export declare const VERSAO_DO_PROTOCOLO_DE_CHAVE = 3;
export declare const TOPICO_DA_CIFRA = "trivo.e2ee";
export declare const PRAZO_DO_ENVIO_MS = 5000;
export declare const REQUIRED_ROTATION_MS = 15000;
export declare const REENTRY_BLOCK_MS = 60000;
export declare const KEY_RING_SIZE = 16;
export type SignalReadPace = {
    burst: number;
    paceMs: number;
    gapMs: number;
};
export declare const SIGNAL_READ_PACE: SignalReadPace;
export declare function signalReadGate(pace?: SignalReadPace): {
    wait(now: number): number;
    take(now: number): void;
};
export type RequiredRotation = {
    above: number;
    until: string;
};
export type TipoDeSinalDaCifra = "epoca" | "entrega" | "envio" | "instalada" | "girar";
export type SinalDaCifra = {
    tipo: TipoDeSinalDaCifra;
    epoca?: number;
    above?: number;
};
export declare function sinalEmBytes(sinal: SinalDaCifra): Uint8Array;
export declare function lerSinalDaCifra(bytes: Uint8Array): SinalDaCifra | null;
export type EpocaDaSalaParaApp = {
    epoch: number;
    envelopes: {
        fingerprint: string;
        envelope: string;
    }[];
    sendEpoch: number | null;
    sendDeadline: string;
    reason: "entrada" | "saida" | "remocao" | "pos_entrada" | null;
    commitment: string | null;
};
export type CifraDaSalaParaApp = {
    encryptionRequired: boolean;
    requiredRotation?: RequiredRotation | null;
    keySession?: number;
    serverTime: string;
    epoch: EpocaDaSalaParaApp | null;
    senders: Record<string, string>;
};
