export type ParametrosArgon2id = {
    readonly versao: 1;
    readonly kdf: "argon2id";
    readonly memoriaKib: number;
    readonly iteracoes: number;
    readonly paralelismo: number;
};
export type ParametrosPbkdf2 = {
    readonly versao: 0;
    readonly kdf: "pbkdf2-sha256";
    readonly iteracoes: number;
};
export type ParametrosDoCofre = ParametrosArgon2id | ParametrosPbkdf2;
export declare const PARAMETROS_DO_COFRE_V1: ParametrosArgon2id;
export declare const PARAMETROS_DE_FALLBACK_V0: ParametrosPbkdf2;
export declare const TAMANHO_DO_SAL_DO_COFRE = 16;
export declare const TAMANHO_DA_RAIZ_DO_COFRE = 32;
export declare const PISO_DE_MEMORIA_KIB = 65536;
export declare const PISO_DE_ITERACOES_ARGON2 = 1;
export declare const PISO_DE_ITERACOES_PBKDF2 = 600000;
export declare const TETO_DE_MEMORIA_KIB = 262144;
export declare const TETO_DE_ITERACOES_ARGON2 = 10;
export declare const TETO_DE_PARALELISMO = 4;
export declare const TETO_DE_ITERACOES_PBKDF2 = 10000000;
export declare function validarParametrosDoCofre(valor: unknown): ParametrosDoCofre;
export declare function parametrosEmTexto(parametros: ParametrosDoCofre): string;
