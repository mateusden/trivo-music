export const PARAMETROS_DO_COFRE_V1 = {
    versao: 1,
    kdf: "argon2id",
    memoriaKib: 131_072,
    iteracoes: 3,
    paralelismo: 1,
};
export const PARAMETROS_DE_FALLBACK_V0 = {
    versao: 0,
    kdf: "pbkdf2-sha256",
    iteracoes: 1_300_000,
};
export const TAMANHO_DO_SAL_DO_COFRE = 16;
export const TAMANHO_DA_RAIZ_DO_COFRE = 32;
export const PISO_DE_MEMORIA_KIB = 65_536;
export const PISO_DE_ITERACOES_ARGON2 = 1;
export const PISO_DE_ITERACOES_PBKDF2 = 600_000;
export const TETO_DE_MEMORIA_KIB = 262_144;
export const TETO_DE_ITERACOES_ARGON2 = 10;
export const TETO_DE_PARALELISMO = 4;
export const TETO_DE_ITERACOES_PBKDF2 = 10_000_000;
export function validarParametrosDoCofre(valor) {
    if (typeof valor !== "object" || valor === null) {
        throw new Error("parâmetros do cofre ausentes");
    }
    const bruto = valor;
    if (bruto.versao === 1 && bruto.kdf === "argon2id") {
        return {
            versao: 1,
            kdf: "argon2id",
            memoriaKib: inteiroNaFaixa(bruto.memoriaKib, PISO_DE_MEMORIA_KIB, TETO_DE_MEMORIA_KIB, "memória"),
            iteracoes: inteiroNaFaixa(bruto.iteracoes, PISO_DE_ITERACOES_ARGON2, TETO_DE_ITERACOES_ARGON2, "iterações"),
            paralelismo: inteiroNaFaixa(bruto.paralelismo, 1, TETO_DE_PARALELISMO, "paralelismo"),
        };
    }
    if (bruto.versao === 0 && bruto.kdf === "pbkdf2-sha256") {
        return {
            versao: 0,
            kdf: "pbkdf2-sha256",
            iteracoes: inteiroNaFaixa(bruto.iteracoes, PISO_DE_ITERACOES_PBKDF2, TETO_DE_ITERACOES_PBKDF2, "iterações"),
        };
    }
    throw new Error(`parâmetros do cofre desconhecidos: versão ${String(bruto.versao)}, kdf ${String(bruto.kdf)}`);
}
function inteiroNaFaixa(valor, piso, teto, campo) {
    if (!Number.isInteger(valor) || valor < piso || valor > teto) {
        throw new Error(`${campo} do cofre fora da faixa do formato: ${String(valor)}`);
    }
    return valor;
}
export function parametrosEmTexto(parametros) {
    if (parametros.kdf === "argon2id") {
        return `1/argon2id/${parametros.memoriaKib}/${parametros.iteracoes}/${parametros.paralelismo}`;
    }
    return `0/pbkdf2-sha256/${parametros.iteracoes}`;
}
