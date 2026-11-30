import type { AnexoPublico, CanalDoEvento, CargoDoEvento, EmojiDeReacao, MensagemPublica, OpcaoDeComando, Permissao, ReacaoAgregada, TipoDeComando } from "../_core/publico.js";
/**
 * O canal como as rotas de SERVIDOR o devolvem — o retrato do evento MAIS a
 * visibilidade.
 *
 * O `+ visibility` não é enfeite: era exatamente o campo que faltava a um bot
 * para saber que um canal é restrito, e o tipo dizia que ele não existia
 * (`snapshot.channels[0].visibility` não compilava) enquanto a rota o mandava.
 * Um campo que a resposta traz e o tipo esconde é pior que um campo ausente: o
 * desenvolvedor conclui que o Trivo não informa a restrição, e escreve o bot
 * contra uma limitação que não existe.
 *
 * Ele NÃO entra em `CanalDoEvento` — `channel_create` e `channel_update` não o
 * carregam, e acrescentá-lo lá seria fazer o catálogo prometer no fio o que o
 * fio não manda. O retrato de REST é maior que o do evento, e é aqui que a
 * diferença mora.
 */
export type Channel = CanalDoEvento & {
    /** `restricted` = só quem tem concessão o alcança. */
    visibility: "public" | "restricted";
    /**
     * O seu App recebe o que ACONTECE neste canal?
     *
     * Ver o canal e ler nele são perguntas diferentes: com `canRead: false` o
     * canal continua na lista e continua mandando `channel_update` e
     * `channel_delete` — o que não chega é mensagem, reação, digitação e
     * interação. Num canal de TEXTO isto é a capacidade `ler`; num de VOZ,
     * `entrar` (a ocupação de sala não é entregue a App em caso nenhum, então na
     * voz `canRead` diz o que o App PODERIA receber, e não o que ele recebe).
     *
     * Perguntar antes de tentar poupa um `MISSING_PERMISSION`.
     */
    canRead: boolean;
    /**
     * O seu App pode participar deste canal? `enviar` no texto, `falar` na voz.
     *
     * `canRead: false` com `canSend: true` é uma configuração legítima — a caixa
     * de sugestões: o App posta e não lê o que os outros escrevem, nem o próprio
     * eco pelo gateway.
     */
    canSend: boolean;
};
/** O cargo como as rotas de cargo o devolvem — o mesmo retrato do evento. */
export type Role = CargoDoEvento;
export type Message = MensagemPublica;
export type Attachment = AnexoPublico;
export type Reaction = ReacaoAgregada;
export type Category = {
    publicId: string;
    name: string;
    position: number;
};
export type Server = {
    publicId: string;
    name: string;
    official: boolean;
    verified: boolean;
    discoverable: boolean;
    category: string | null;
    description: string | null;
    /** A CHAVE da mídia, não o caminho: quem monta a URL é quem exibe. */
    iconKey: string | null;
    bannerKey: string | null;
    /**
     * O aviso que a casa SUGERE a quem entra.
     *
     * É o último degrau da cascata de notificação, e só vale para quem nunca
     * escolheu nada em canal, servidor ou conta — quem escolheu continua com o
     * que escolheu. Nunca `nada`: calar o servidor para todo membro novo não é
     * sugestão. Vem para TODO membro (e para o App instalado), porque é o que a
     * pessoa recebe e não decisão de moderação reservada como `discoveryRemoved`.
     */
    notificationDefault: "tudo" | "mencoes";
    /**
     * Fora da vitrine PELA PLATAFORMA (sanção `descoberta`): `null` quando não
     * há sanção — e também para quem não administra a casa, que não recebe o
     * aviso. `expiresAt` nulo = sem prazo.
     */
    discoveryRemoved: {
        expiresAt: string | null;
    } | null;
};
/**
 * O que o ATOR desta chamada alcança neste servidor.
 *
 * Para um App é o retrato dos cargos REAIS dele cruzados com os escopos da
 * instalação (posição e capacidade são separadas desde 30/08/2026: o posto é o
 * do cargo mais alto, como o de qualquer membro). É informação para DESENHAR,
 * nunca para autorizar: quem decide continua sendo o servidor, a cada mutação.
 */
export type ServerCapabilities = {
    manageChannels: boolean;
    manageRoles: boolean;
    createInvite: boolean;
    manageInvites: boolean;
    manageServer: boolean;
    manageApps: boolean;
    viewAuditLog: boolean;
    kick: boolean;
    ban: boolean;
    mentionEveryone: boolean;
};
export type ServerSnapshot = {
    server: Server;
    /** O que o ATOR desta chamada VÊ. É esta a lista que desenha a barra lateral. */
    channels: Channel[];
    /**
     * A superfície de ADMINISTRAÇÃO: os canais que existem, restritos inclusive,
     * para quem tem `gerenciar_canais`. AUSENTE quando o ator não
     * tem a permissão — e ausente é diferente de vazia, que seria "você
     * administra e não há canal nenhum".
     *
     * Existência, nunca conteúdo: um canal aqui e não em `channels` é um canal
     * que o ator pode mudar e não pode ler.
     */
    managedChannels?: Channel[];
    categories: Category[];
    roles: Role[];
    /** A revisão que toda mutação administrativa precisa devolver. */
    revision: string;
    can: ServerCapabilities;
    myRank: number;
    isOwner: boolean;
};
export type MemberRow = {
    publicId: string;
    username: string;
    displayName: string;
    isOwner: boolean;
    joinedAt: string;
    roles: string[];
    isApp?: false;
} | {
    publicId: string;
    displayName: string;
    joinedAt: string;
    roles: string[];
    isApp: true;
};
export type MemberList = {
    members: MemberRow[];
    /** O cargo SEM `permissions`, que esta rota não devolve. */
    roles: Omit<Role, "permissions">[];
    /** A lista bateu no teto de 500 pessoas (Apps não contam). */
    truncated: boolean;
};
export type InstalledApp = {
    publicId: string;
    name: string;
    description: string;
    scopes: Permissao[];
    requestedScopes: Permissao[];
    pendingScopes: Permissao[];
    permissions: Permissao[];
    installedBy: string | null;
    createdAt: string;
};
/**
 * Uma casa onde este App está instalado — a linha da coleção do próprio App.
 *
 * Ela é o par de `InstalledApp` visto do outro lado: aquele responde "que Apps
 * estão neste servidor?", este responde "em que servidores este App está?".
 *
 * `permissions` NÃO vem aqui, e a ausência é do servidor: o efetivo é a
 * interseção dos cargos daquela casa com o teto, e calculá-lo por servidor
 * faria o custo da lista crescer com o número de instalações — justamente na
 * rota que existe para quem tem muitas. Quem precisa do efetivo de UMA casa
 * chama `getInstallation` com o `serverId` dela.
 */
export type Installation = {
    /** Id público do servidor — metade da chave por onde se guarda a configuração. */
    serverId: string;
    name: string;
    /** O TETO autorizado ali. */
    scopes: Permissao[];
    /** O que o App pede e aquela casa ainda não autorizou. */
    pendingScopes: Permissao[];
    installedAt: string;
};
/**
 * `truncated` é `true` quando o App está em mais casas do que a rota lista.
 *
 * Ignorá-lo aqui tem uma consequência específica e ruim: quem reconcilia o
 * próprio banco contra esta lista apagaria a configuração de servidores que
 * continuam instalados.
 */
export type InstallationsResult = {
    installations: Installation[];
    truncated: boolean;
};
export type MessagePage = {
    messages: Message[];
    /** Chaveado pelo `publicId` da mensagem; mensagem sem reação não aparece. */
    reactions: Record<string, Reaction[]>;
};
export type MessageResult = {
    message: Message;
    /** Só existe quando a moderação preventiva quis avisar sem barrar. */
    moderationWarning?: string;
};
export type ReactionToggle = {
    emoji: EmojiDeReacao;
    count: number;
    /** `true` = acabou de pôr; `false` = acabou de tirar. É um toggle. */
    reacted: boolean;
};
export type Identity = {
    app: {
        publicId: string;
        name: string;
    };
};
/**
 * Uma chave pública de assinatura da PLATAFORMA (não do App).
 *
 * `key_id` com sublinhado no meio de um contrato camelCase é decisão
 * registrada, não descuido: é a MESMA palavra que aparece dentro do cabeçalho
 * `x-trivo-signature`, e duas grafias do mesmo conceito seriam o defeito.
 */
export type SigningKey = {
    key_id: string;
    /** Os 32 bytes crus da Ed25519 em base64url sem preenchimento (43 caracteres). */
    key: string;
    state: "current" | "previous";
    since?: string;
    until?: string;
};
export type SigningKeys = {
    keys: SigningKey[];
};
export type ChannelsResult = {
    channels: Channel[];
    revision: string;
};
export type ChannelsAndCategoriesResult = ChannelsResult & {
    categories: Category[];
};
export type RolesResult = {
    roles: Role[];
    revision: string;
};
export type AppsResult = {
    apps: InstalledApp[];
    revision: string;
};
/**
 * Um comando registrado — o que a rota devolve depois de gravar.
 *
 * `serverId` nulo é comando GLOBAL. `requiredPermission` é o que ele exige de
 * quem aciona: `null` é qualquer membro, e `"desconhecida"` é **ninguém** — o
 * terceiro valor existe porque traduzi-lo para `null` abriria o comando para o
 * servidor inteiro justamente quando o Trivo não sabe o que ele exige.
 */
export type AppCommand = {
    publicId: string;
    serverId: string | null;
    type: TipoDeComando;
    name: string;
    description: string;
    options: OpcaoDeComando[];
    requiredPermission: Permissao | "desconhecida" | null;
    version: number;
    updatedAt: string;
};
/**
 * `truncated` é `true` quando o App tem mais comandos do que a rota lista. Ele
 * está aqui porque ignorá-lo faz o App não achar um comando e registrá-lo de
 * novo — o defeito que o campo existe para impedir.
 */
export type CommandsResult = {
    commands: AppCommand[];
    truncated: boolean;
};
export type CommandResult = {
    command: AppCommand;
};
/**
 * A definição que você manda para registrar ou trocar.
 *
 * **`requiredPermission` viaja SEMPRE que importa.** A troca substitui a
 * definição inteira: omitir o campo grava `null`, e um `/banir` que exigia
 * `banir_membros` passa a ser acionável por qualquer membro. Mande-o de novo em
 * toda troca, mesmo quando não é ele que está mudando.
 *
 * Os comandos de MENU não têm argumentos — é a união abaixo que impede montar
 * um, em vez de descobrir pela recusa do servidor.
 */
export type CommandDefinition = {
    type: "chat";
    name: string;
    description: string;
    options?: OpcaoDeComando[];
    requiredPermission?: Permissao | null;
} | {
    type: "user" | "message";
    name: string;
    description: string;
    requiredPermission?: Permissao | null;
};
