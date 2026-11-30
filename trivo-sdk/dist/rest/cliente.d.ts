import type { EmojiDeReacao, Permissao } from "../_core/publico.js";
import { type MessageBlocks } from "../conteudo/validacao.js";
import { TrivoMedia } from "./midia.js";
import { type Paginacao } from "./paginacao.js";
import { type PedidoAoTrivo, type Transporte } from "./transporte.js";
import type { AppCommand, AppsResult, Channel, ChannelsAndCategoriesResult, ChannelsResult, CommandDefinition, CommandResult, CommandsResult, Identity, InstallationsResult, InstalledApp, MemberList, Message, MessagePage, MessageResult, ReactionToggle, RolesResult, ServerSnapshot, SigningKeys } from "./tipos.js";
export type MessageAddress = {
    serverId: string;
    channelId: string;
    messageId: string;
};
export type AttachmentToSend = {
    /** A chave devolvida pelo upload — o App não sobe arquivo (ver o README). */
    key: string;
    spoiler?: boolean;
    name?: string;
};
export declare class TrivoRest {
    private readonly transporte;
    /**
     * A última revisão vista de cada servidor.
     *
     * Ela serve a UM consumidor — os `ensure*` — e a nenhum outro. Guardá-la é o
     * que faz "garanta este cargo" custar uma chamada em vez de duas, e o que a
     * mantém honesta é ela nunca decidir nada: numa recusa por revisão velha, a
     * entrada é substituída pela que o servidor mandou e a chamada se repete;
     * numa recusa de outro tipo, a entrada é APAGADA, para o próximo gesto reler
     * em vez de insistir com um número em que já não se pode confiar.
     */
    private readonly revisoes;
    /**
     * A mídia de App: suba os bytes, receba uma CHAVE, escreva a chave no cartão.
     *
     * Ela é objeto separado, e não mais quatro métodos aqui, porque o ciclo dela é
     * outro: o que sobe não é mensagem, o que volta não é endereço, e a única
     * porta do Trivo que recebe arquivo é esta.
     */
    readonly media: TrivoMedia;
    constructor(transporte: Transporte);
    /**
     * A escotilha: qualquer rota, com o mesmo tratamento de 429 e o mesmo
     * `TrivoError`. Existe porque a API cresce mais rápido do que o SDK, e o
     * caminho de quem precisa de algo novo não pode ser reimplementar o
     * transporte com o token na mão.
     */
    request<T>(pedido: PedidoAoTrivo): Promise<T>;
    /** O smoke da credencial: a primeira chamada de quem acabou de gerar o token. */
    whoAmI(): Promise<Identity>;
    /**
     * As chaves públicas com que o Trivo assina as entregas de interação.
     *
     * Rota PÚBLICA — não precisa de credencial, e por isso o verificador de quem
     * roda o endpoint HTTP pode buscá-la sem token nenhum.
     */
    getSigningKeys(): Promise<SigningKeys>;
    /**
     * As casas onde este App está instalado.
     *
     * É a leitura que um App faz na subida para reconciliar o próprio banco: a
     * lista de instalações que ele guarda contra a que o Trivo tem. Antes dela, a
     * única forma de descobrir onde ele estava era o quadro de abertura do
     * gateway — e quem recebe por endpoint HTTP não tinha nem isso.
     *
     * **Confira `truncated`.** Reconciliar contra uma lista cortada em silêncio
     * apaga a configuração de servidores que continuam instalados.
     */
    listInstallations(): Promise<InstallationsResult>;
    /**
     * A instalação DESTE App numa casa: escopos, pendências e o efetivo.
     *
     * A rota devolve os Apps daquele servidor, e com credencial de App ela
     * devolve UM — o próprio. Nenhum outro App aparece: os escopos de um vizinho
     * são o mapa de quem pode o quê ali.
     *
     * `null` quando o App não está instalado — que na rota é o mesmo 404 do
     * servidor inexistente, e aqui vira ausência em vez de erro, porque
     * "descobrir que não estou mais lá" é resposta e não falha.
     */
    getInstallation(params: {
        serverId: string;
    }): Promise<InstalledApp | null>;
    /** Os seus comandos, os globais e os de servidor, numa lista só. */
    listCommands(): Promise<CommandsResult>;
    /**
     * Registra um comando NOVO. Sem `serverId` ele é GLOBAL.
     *
     * Vale **na hora**: não há espera de propagação. O nome é único por escopo, e
     * registrar um que já existe é `NAME_TAKEN` — para trocar a definição de um
     * comando que já está lá, use `updateCommand`, e para publicar a lista inteira
     * na subida do processo use `putCommands`, que decide entre os dois.
     */
    createCommand(params: {
        command: CommandDefinition;
        serverId?: string;
    }): Promise<CommandResult>;
    /**
     * Troca a definição de um comando. A versão sobe, e o cliente recarrega.
     *
     * A definição SUBSTITUI a anterior por inteiro — inclusive
     * `requiredPermission`, que vira `null` se você não o mandar de novo.
     */
    updateCommand(params: {
        commandId: string;
        command: CommandDefinition;
    }): Promise<CommandResult>;
    /**
     * Apaga. As interações já abertas seguem o próprio prazo.
     *
     * Devolve `void`: a rota responde 204 sem corpo, ao contrário de
     * `deleteMessage`, que responde `{ ok: true }`.
     */
    deleteCommand(params: {
        commandId: string;
    }): Promise<void>;
    /** O retrato inteiro: identidade, canais, categorias, cargos e a revisão. */
    getServer(params: {
        serverId: string;
    }): Promise<ServerSnapshot>;
    /**
     * O roster inteiro, sem paginação e sem teto (`truncated` sai sempre
     * `false`); os Apps instalados vêm na mesma lista, com `isApp: true`.
     */
    listMembers(params: {
        serverId: string;
    }): Promise<MemberList>;
    /**
     * A página de mensagens, em ordem cronológica crescente, 50 por vez.
     *
     * `beforeId` é o snowflake da mensagem mais antiga que você já tem — é assim
     * que se sobe o histórico. A rota ainda chama esse parâmetro de `antesDe`, em
     * português; a tradução acontece nesta linha e em nenhuma outra, e ela some
     * no dia em que a rota falar a língua do resto do contrato.
     */
    listMessages(params: {
        serverId: string;
        channelId: string;
        beforeId?: string;
    }): Promise<MessagePage>;
    /**
     * O histórico do canal como uma COLEÇÃO, do mais novo para o mais antigo.
     *
     * ```ts
     * for await (const mensagem of app.rest.messages({ serverId, channelId })) {
     *   if (mensagem.createdAt < ontem) break;   // parar é sair do laço
     * }
     * ```
     *
     * A ordem é a de quem sobe o histórico, e é o inverso da página crua: dentro
     * de uma página `listMessages` devolve cronológico crescente, e aqui a
     * coleção inteira desce no tempo. Sair do laço para de buscar — cada página
     * só é pedida quando a anterior acabou.
     *
     * `.pages()` entrega a página crua, que é onde vêm as reações agregadas.
     * `maxPages` existe para o laço ter fim mesmo se a rota repetir a página.
     */
    messages(params: {
        serverId: string;
        channelId: string;
        /** Começar antes desta mensagem, em vez de no fim do canal. */
        beforeId?: string;
        maxPages?: number;
    }): Paginacao<Message, MessagePage>;
    /**
     * Escreve no canal.
     *
     * `clientRef` é a chave de idempotência: o mesmo valor no mesmo canal não
     * grava duas mensagens. Vale a pena mandá-lo sempre que a mensagem for
     * consequência de um evento que pode chegar duas vezes (uma retomada de
     * gateway reentrega o intervalo perdido).
     *
     * **O alfabeto dele é `A-Z a-z 0-9 _ -`, até 64 caracteres.** Dois-pontos,
     * barra e espaço são recusados, e a recusa fala do TEXTO da mensagem
     * (`INVALID_INPUT`) — então componha a chave com `-`, e não com `:`.
     */
    sendMessage(params: {
        serverId: string;
        channelId: string;
        /** Opcional QUANDO há `components`: um cartão é mensagem inteira. */
        content?: string;
        clientRef?: string;
        attachments?: readonly AttachmentToSend[];
        /**
         * Os cartões e as linhas de botão. Eles são validados AQUI, antes de a
         * requisição sair, pela mesma função que o Trivo usa para recusar — um
         * cartão torto lança `TrivoValidationError` com o campo dentro, e não gasta
         * a ida e a volta para descobrir isso.
         */
        components?: MessageBlocks;
        /** Reply to a message of the same channel. `notify` is off by default: the author is only pinged on `true`. */
        replyTo?: {
            messageId: string;
            notify?: boolean;
        };
    }): Promise<MessageResult>;
    /**
     * Editar só alcança mensagem do PRÓPRIO App (`NOT_MESSAGE_AUTHOR` no resto).
     *
     * **Ausente e `[]` são coisas diferentes em `components`**: ausente não toca
     * nos botões, e `[]` os remove. É como se tira um painel do ar sem apagar a
     * mensagem que explica o que ele era.
     */
    editMessage(params: MessageAddress & {
        content?: string;
        components?: MessageBlocks;
    }): Promise<MessageResult>;
    /** A própria mensagem sempre; a dos outros só com `gerenciar_mensagens`. */
    deleteMessage(params: MessageAddress): Promise<{
        ok: true;
    }>;
    /**
     * ALTERNA a reação deste App: chamar de novo com o mesmo emoji a tira.
     *
     * Não existe rota de "pôr" e outra de "tirar" — a identidade de uma reação é
     * mensagem+emoji+quem, e o App só alcança a linha DELE. `reacted` na resposta
     * diz de que lado o gesto caiu.
     */
    toggleReaction(params: MessageAddress & {
        emoji: EmojiDeReacao;
    }): Promise<ReactionToggle>;
    /**
     * DECLARA o estado da reação deste App: presente ou ausente.
     *
     * É a operação que uma automação quer, e `toggleReaction` não é. Um evento
     * reentregue depois de uma reconexão chama o handler duas vezes, e duas
     * alternâncias voltam ao começo — a reação que devia estar lá some, sem erro
     * nenhum no log. Declarar o estado final chega no mesmo lugar quantas vezes
     * for chamada.
     *
     * Custa uma chamada quando o estado já é o pedido e duas quando não é: o
     * Trivo tem uma rota de alternância só, porque a identidade de uma reação é
     * mensagem + emoji + quem, e o App só alcança a linha dele. A resposta é a
     * do último gesto, e `reacted` nela é o estado que ficou.
     */
    setReaction(params: MessageAddress & {
        emoji: EmojiDeReacao;
        present: boolean;
    }): Promise<ReactionToggle>;
    /**
     * DECLARA que uma pessoa tem (ou não tem) um cargo, e cuida da revisão.
     *
     * As duas rotas por baixo já são idempotentes — dar de novo o mesmo cargo
     * não é erro. O que faltava era a revisão: buscá-la a cada gesto é uma ida à
     * rede a mais, e guardá-la é ficar com um número velho na mão no primeiro
     * canal que alguém criar. Aqui ela é lida uma vez, guardada, e RENOVADA
     * quando o servidor recusa por estar velha — o que é seguro exatamente
     * porque esta operação declara um estado final, e não uma mudança sobre um
     * valor anterior.
     */
    ensureMemberRole(params: {
        serverId: string;
        userId: string;
        roleId: string;
        present: boolean;
    }): Promise<RolesResult>;
    /** O mesmo, para um cargo de um APP instalado. */
    ensureAppRole(params: {
        serverId: string;
        appId: string;
        roleId: string;
        present: boolean;
    }): Promise<AppsResult>;
    /**
     * CRIA OU ATUALIZA um conjunto de comandos de uma vez.
     *
     * É o caminho de quem publica comandos na subida do processo: manda a lista
     * inteira e não pensa em qual deles já estava lá. **O nome é único por
     * escopo no Trivo**, e criar um que já existe é `NAME_TAKEN` — então este
     * método lê o que está registrado uma vez e decide, por nome, entre criar e
     * atualizar. Sem essa leitura, todo App com `start({ commands })` subia na
     * primeira vez e morria com 409 na segunda (medido em 13/09/2026 contra um
     * Trivo de verdade, com o exemplo `cargos-por-reacao`).
     *
     * `prune: true` APAGA o que está registrado naquele escopo e não está na
     * lista — é o que fecha o ciclo de um comando renomeado, que sem isso ficaria
     * para sempre no compositor de quem já tinha o App instalado. Ele é opcional
     * porque o gesto é destrutivo, e um App que registra comandos de dois lugares
     * do código apagaria os do outro sem perceber.
     */
    putCommands(params: {
        commands: readonly CommandDefinition[];
        /** Ausente = escopo GLOBAL. */
        serverId?: string;
        prune?: boolean;
    }): Promise<{
        commands: AppCommand[];
        deleted: string[];
    }>;
    /**
     * O laço da revisão: lê uma vez, guarda, e renova quando o servidor recusa.
     *
     * O teto de tentativas não é economia — é o que impede o laço eterno no dia
     * em que duas mãos administram a mesma casa ao mesmo tempo. Esgotado o teto,
     * o erro sobe inteiro, com `currentRevision` dentro, e a decisão volta para
     * quem escreveu o bot.
     */
    private comRevisao;
    createChannel(params: {
        serverId: string;
        name: string;
        type: Channel["type"];
        revision: string;
        voiceLimit?: number | null;
    }): Promise<ChannelsResult>;
    /**
     * Nome, teto de voz e restrição de idade. MOVER de categoria é `moveChannel`.
     *
     * Os dois gestos são métodos separados porque a rota os trata como
     * mutuamente exclusivos (mandar os dois juntos é `INVALID_INPUT`) e porque a
     * resposta do movimento carrega `categories` além de `channels`. Um método só
     * teria um tipo de retorno que às vezes mente e uma combinação que só falha
     * em produção.
     */
    updateChannel(params: {
        serverId: string;
        channelId: string;
        revision: string;
        name?: string;
        voiceLimit?: number | null;
        ageRestricted?: boolean;
    }): Promise<ChannelsResult>;
    /** `categoryId: null` solta o canal no topo da barra. */
    moveChannel(params: {
        serverId: string;
        channelId: string;
        revision: string;
        categoryId: string | null;
    }): Promise<ChannelsAndCategoriesResult>;
    /**
     * Arquiva o canal. O nome é o do gesto real: a linha não some do banco (a
     * moderação e a retenção precisam do histórico), mas ela some do produto.
     */
    archiveChannel(params: {
        serverId: string;
        channelId: string;
        revision: string;
    }): Promise<ChannelsResult>;
    createRole(params: {
        serverId: string;
        name: string;
        permissions: readonly Permissao[];
        revision: string;
        color?: string;
        displaySeparately?: boolean;
    }): Promise<RolesResult>;
    updateRole(params: {
        serverId: string;
        roleId: string;
        revision: string;
        name?: string;
        color?: string;
        permissions?: readonly Permissao[];
        displaySeparately?: boolean;
    }): Promise<RolesResult>;
    deleteRole(params: {
        serverId: string;
        roleId: string;
        revision: string;
    }): Promise<RolesResult>;
    /**
     * Dá um cargo a uma PESSOA. `userId` é o id público da conta — o mesmo que
     * chega em `member_add`, em `member_update` e em `message.author.publicId`.
     */
    addMemberRole(params: {
        serverId: string;
        userId: string;
        roleId: string;
        revision: string;
    }): Promise<RolesResult>;
    removeMemberRole(params: {
        serverId: string;
        userId: string;
        roleId: string;
        revision: string;
    }): Promise<RolesResult>;
    /** Dá um cargo a um APP instalado. A resposta é a lista de Apps, não a de cargos. */
    addAppRole(params: {
        serverId: string;
        appId: string;
        roleId: string;
        revision: string;
    }): Promise<AppsResult>;
    removeAppRole(params: {
        serverId: string;
        appId: string;
        roleId: string;
        revision: string;
    }): Promise<AppsResult>;
}
