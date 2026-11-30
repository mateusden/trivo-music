export declare const PERMISSOES: readonly ["administrador", "gerenciar_cargos", "gerenciar_canais", "gerenciar_mensagens", "publicar_avisos", "mencionar_todos", "criar_convite", "gerenciar_convites", "gerenciar_servidor", "gerenciar_apps", "expulsar_membros", "banir_membros", "desbanir_membros", "desconectar_de_chamada", "mutar_microfone", "mutar_audio", "ver_registro"];
export type Permissao = (typeof PERMISSOES)[number];
export declare function ehPermissao(valor: string): valor is Permissao;
export type CargoParaAvaliacao = {
    id: string;
    posicao: number;
    ehBase: boolean;
    permissoes: readonly Permissao[];
};
export type MembroParaAvaliacao = {
    contaId: string;
    ehDono: boolean;
    banido: boolean;
    cargos: readonly CargoParaAvaliacao[];
    tetoDoApp?: readonly Permissao[];
};
export declare const POSTO_DO_DONO = 1000000;
export declare const POSTO_DE_BANIDO = -1;
export declare function temPermissao(membro: MembroParaAvaliacao | null, permissao: Permissao): boolean;
export declare function permissoesEfetivas(membro: MembroParaAvaliacao | null): Set<Permissao>;
export declare function postoDoMembro(membro: MembroParaAvaliacao | null): number;
export declare function atorSuperaAlvo(ator: MembroParaAvaliacao, alvo: MembroParaAvaliacao): boolean;
export declare function permissoesAlemDoAlcance(ator: MembroParaAvaliacao, pedidas: readonly Permissao[], jaTinha?: readonly Permissao[]): Permissao[];
export declare function mudancaExigeDono(pedidas: readonly Permissao[], jaTinha?: readonly Permissao[]): boolean;
