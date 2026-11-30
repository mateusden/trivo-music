import { type ParametrosDoCofre } from "./parametros-do-cofre.js";
export declare function paraBase64Url(bytes: ArrayBuffer | Uint8Array): string;
export declare function deBase64Url(texto: string): Uint8Array;
export declare function concatenar(...partes: readonly Uint8Array[]): Uint8Array<ArrayBuffer>;
export declare function importarPublica(publicaJwk: string): Promise<CryptoKey>;
export declare function fingerprintDaPublica(publicaJwk: string): Promise<string>;
export declare function pontoBruto(publica: CryptoKey): Promise<Uint8Array>;
export declare function chaveDoEnvelopeV2(efemero: {
    privada: CryptoKey;
    publica: CryptoKey;
}, estatico: {
    privada: CryptoKey;
    publica: CryptoKey;
}, contexto: Uint8Array<ArrayBuffer>): Promise<CryptoKey>;
export declare const VERSAO_DO_ENVELOPE_DO_COFRE = 3;
export type SobQualChave = "chave-do-cofre" | "chave-de-conta" | "aparelho" | "conta-remota";
export type FinalidadeDoEnvelope = "chave-de-conta" | "privada-de-conta" | "chave-de-epoca" | "chave-de-sala" | "chave-de-conta-anterior" | "prova-de-posse";
export type ContextoDoCofre = {
    finalidade: FinalidadeDoEnvelope;
    sob: SobQualChave;
    contaId?: string;
    dmId?: string;
    canalId?: string;
    epoca?: number;
    versaoDaChaveDeConta?: number;
    parametros?: ParametrosDoCofre;
};
export type CabecalhoDoCofre = {
    finalidade: FinalidadeDoEnvelope;
    sob: SobQualChave;
    conta: string | null;
    dm: string | null;
    epoca: number | null;
    ak: number | null;
    kdf: string | null;
    canal?: string | null;
};
export type CorpoSimetrico = {
    v: number;
    tipo: "simetrico";
    h: CabecalhoDoCofre;
    iv: string;
    ct: string;
};
export type CorpoAssimetrico = {
    v: number;
    tipo: "assimetrico";
    h: CabecalhoDoCofre;
    de: string;
    ek: string;
    iv: string;
    ct: string;
};
export declare function cabecalhoDe(contexto: ContextoDoCofre): CabecalhoDoCofre;
export declare function aadDoCabecalho(cabecalho: CabecalhoDoCofre): Uint8Array<ArrayBuffer>;
export declare function conferirCabecalho(recebido: CabecalhoDoCofre, esperado: CabecalhoDoCofre): void;
export declare function corpoDe(envelope: string): CorpoSimetrico | CorpoAssimetrico;
export declare function selarParaPublica(pedido: {
    segredo: Uint8Array;
    publicaDoDestinoJwk: string;
    remetente: {
        privada: CryptoKey;
        publicaJwk: string;
    };
    contexto: ContextoDoCofre;
}): Promise<string>;
export declare function abrirDePublica(pedido: {
    envelope: string;
    minha: {
        privada: CryptoKey;
        publicaJwk: string;
    };
    publicaDoRemetenteJwk: string;
    contexto: ContextoDoCofre;
}): Promise<Uint8Array>;
export declare function derivarChaveDeMidiaDaSala(segredoDaEpoca: Uint8Array, canalPublico: string, epoca: number): Promise<string>;
