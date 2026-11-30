export function bytesUtf8(texto) {
    let total = 0;
    for (const caractere of texto) {
        const ponto = caractere.codePointAt(0) ?? 0;
        total += ponto < 0x80 ? 1 : ponto < 0x800 ? 2 : ponto < 0x10000 ? 3 : 4;
    }
    return total;
}
