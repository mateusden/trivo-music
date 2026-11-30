const encoder = new TextEncoder();
const HEX_32_BYTES = /^[0-9a-f]{64}$/;
function toHex(bytes) {
    return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
export function isKeyConfirmationValue(value) {
    return typeof value === "string" && HEX_32_BYTES.test(value);
}
export async function commitmentOf(proof) {
    return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(`trivo:key-commitment:v3:${proof}`)));
}
export async function deriveKeyConfirmation(epochSecret, scope) {
    const material = await crypto.subtle.importKey("raw", epochSecret.slice().buffer, "HKDF", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({
        name: "HKDF",
        hash: "SHA-256",
        salt: new Uint8Array(32),
        info: encoder.encode(`trivo:key-confirmation:v3:${scope.kind}:${scope.id}:${scope.epoch}`),
    }, material, 256);
    const proof = toHex(bits);
    return { proof, commitment: await commitmentOf(proof) };
}
