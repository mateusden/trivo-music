export const VERSAO_DO_PROTOCOLO_DE_CHAVE = 3;
export const TOPICO_DA_CIFRA = "trivo.e2ee";
export const PRAZO_DO_ENVIO_MS = 5_000;
export const REQUIRED_ROTATION_MS = 15_000;
export const REENTRY_BLOCK_MS = 60_000;
export const KEY_RING_SIZE = 16;
export const SIGNAL_READ_PACE = { burst: 6, paceMs: 2_500, gapMs: 50 };
export function signalReadGate(pace = SIGNAL_READ_PACE) {
    let paidUntil = 0;
    let last = Number.NEGATIVE_INFINITY;
    return {
        wait(now) {
            return Math.max(0, paidUntil - (pace.burst - 1) * pace.paceMs - now, last + pace.gapMs - now);
        },
        take(now) {
            paidUntil = Math.max(paidUntil, now) + pace.paceMs;
            last = now;
        },
    };
}
const TIPOS = new Set(["epoca", "entrega", "envio", "instalada", "girar"]);
export function sinalEmBytes(sinal) {
    return new TextEncoder().encode(JSON.stringify({ v: VERSAO_DO_PROTOCOLO_DE_CHAVE, ...sinal }));
}
export function lerSinalDaCifra(bytes) {
    let bruto;
    try {
        bruto = JSON.parse(new TextDecoder().decode(bytes));
    }
    catch {
        return null;
    }
    if (typeof bruto !== "object" || bruto === null)
        return null;
    const { v, tipo, epoca, above } = bruto;
    if (v !== VERSAO_DO_PROTOCOLO_DE_CHAVE || typeof tipo !== "string" || !TIPOS.has(tipo))
        return null;
    const ehEpoca = (valor) => typeof valor === "number" && Number.isInteger(valor) && valor >= 1;
    if ((epoca !== undefined && !ehEpoca(epoca)) || (above !== undefined && !ehEpoca(above)))
        return null;
    return {
        tipo: tipo,
        ...(epoca !== undefined ? { epoca } : {}),
        ...(above !== undefined ? { above } : {}),
    };
}
