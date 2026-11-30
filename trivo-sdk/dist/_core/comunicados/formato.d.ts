export type TrechoDoComunicado = {
    tipo: "texto";
    texto: string;
} | {
    tipo: "quebra";
} | {
    tipo: "negrito";
    filhos: TrechoDoComunicado[];
} | {
    tipo: "link";
    url: string;
    filhos: TrechoDoComunicado[];
};
export type BlocoDoComunicado = {
    tipo: "paragrafo";
    filhos: TrechoDoComunicado[];
} | {
    tipo: "lista";
    itens: TrechoDoComunicado[][];
};
export type ComunicadoAnalisado = {
    blocos: BlocoDoComunicado[];
};
export type ValidacaoDeComunicado = {
    ok: true;
} | {
    ok: false;
    erro: string;
};
export type ConferenciaDeUrl = {
    ok: true;
    href: string;
} | {
    ok: false;
    erro: string;
};
export declare function conferirUrlHttps(bruta: string): ConferenciaDeUrl;
export declare function analisarComunicado(corpo: string): ComunicadoAnalisado;
export declare function validarComunicado(corpo: string): ValidacaoDeComunicado;
