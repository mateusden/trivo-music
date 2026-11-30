import { camposDeComponentes } from "../conteudo/validacao.js";
import { TrivoError } from "../erros.js";
import { TrivoMedia } from "./midia.js";
import { paginar } from "./paginacao.js";
import { rota } from "./transporte.js";
export class TrivoRest {
    transporte;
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
    revisoes = new Map();
    /**
     * A mídia de App: suba os bytes, receba uma CHAVE, escreva a chave no cartão.
     *
     * Ela é objeto separado, e não mais quatro métodos aqui, porque o ciclo dela é
     * outro: o que sobe não é mensagem, o que volta não é endereço, e a única
     * porta do Trivo que recebe arquivo é esta.
     */
    media;
    constructor(transporte) {
        this.transporte = transporte;
        this.media = new TrivoMedia(transporte);
    }
    /**
     * A escotilha: qualquer rota, com o mesmo tratamento de 429 e o mesmo
     * `TrivoError`. Existe porque a API cresce mais rápido do que o SDK, e o
     * caminho de quem precisa de algo novo não pode ser reimplementar o
     * transporte com o token na mão.
     */
    request(pedido) {
        return this.transporte.pedir(pedido);
    }
    // --------------------------------------------------------------------------
    // Identidade
    // --------------------------------------------------------------------------
    /** O smoke da credencial: a primeira chamada de quem acabou de gerar o token. */
    whoAmI() {
        return this.request({ method: "GET", path: "/api/apps/me" });
    }
    /**
     * As chaves públicas com que o Trivo assina as entregas de interação.
     *
     * Rota PÚBLICA — não precisa de credencial, e por isso o verificador de quem
     * roda o endpoint HTTP pode buscá-la sem token nenhum.
     */
    getSigningKeys() {
        return this.request({ method: "GET", path: "/api/chaves-de-assinatura" });
    }
    // --------------------------------------------------------------------------
    // Instalações — onde este App está, e o que cada casa autorizou a ele
    // --------------------------------------------------------------------------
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
    listInstallations() {
        return this.request({ method: "GET", path: "/api/apps/me/instalacoes" });
    }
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
    async getInstallation(params) {
        try {
            const { apps } = await this.request({
                method: "GET",
                path: rota("/api/servidores/:serverId/apps", params),
            });
            return apps[0] ?? null;
        }
        catch (erro) {
            if (erro instanceof TrivoError && erro.status === 404)
                return null;
            throw erro;
        }
    }
    // --------------------------------------------------------------------------
    // Comandos
    // --------------------------------------------------------------------------
    /** Os seus comandos, os globais e os de servidor, numa lista só. */
    listCommands() {
        return this.request({ method: "GET", path: "/api/apps/me/comandos" });
    }
    /**
     * Registra um comando NOVO. Sem `serverId` ele é GLOBAL.
     *
     * Vale **na hora**: não há espera de propagação. O nome é único por escopo, e
     * registrar um que já existe é `NAME_TAKEN` — para trocar a definição de um
     * comando que já está lá, use `updateCommand`, e para publicar a lista inteira
     * na subida do processo use `putCommands`, que decide entre os dois.
     */
    createCommand(params) {
        return this.request({
            method: "POST",
            path: "/api/apps/me/comandos",
            body: {
                command: params.command,
                ...(params.serverId !== undefined ? { serverId: params.serverId } : {}),
            },
        });
    }
    /**
     * Troca a definição de um comando. A versão sobe, e o cliente recarrega.
     *
     * A definição SUBSTITUI a anterior por inteiro — inclusive
     * `requiredPermission`, que vira `null` se você não o mandar de novo.
     */
    async updateCommand(params) {
        return this.request({
            method: "PATCH",
            path: rota("/api/apps/me/comandos/:commandId", params),
            body: { command: params.command },
        });
    }
    /**
     * Apaga. As interações já abertas seguem o próprio prazo.
     *
     * Devolve `void`: a rota responde 204 sem corpo, ao contrário de
     * `deleteMessage`, que responde `{ ok: true }`.
     */
    async deleteCommand(params) {
        return this.request({
            method: "DELETE",
            path: rota("/api/apps/me/comandos/:commandId", params),
        });
    }
    // --------------------------------------------------------------------------
    // Servidor
    // --------------------------------------------------------------------------
    /** O retrato inteiro: identidade, canais, categorias, cargos e a revisão. */
    async getServer(params) {
        const retrato = await this.request({
            method: "GET",
            path: rota("/api/servidores/:serverId", params),
        });
        this.revisoes.set(params.serverId, retrato.revision);
        return retrato;
    }
    /**
     * O roster inteiro, sem paginação e sem teto (`truncated` sai sempre
     * `false`); os Apps instalados vêm na mesma lista, com `isApp: true`.
     */
    async listMembers(params) {
        return this.request({ method: "GET", path: rota("/api/servidores/:serverId/membros", params) });
    }
    // --------------------------------------------------------------------------
    // Mensagens
    // --------------------------------------------------------------------------
    /**
     * A página de mensagens, em ordem cronológica crescente, 50 por vez.
     *
     * `beforeId` é o snowflake da mensagem mais antiga que você já tem — é assim
     * que se sobe o histórico. A rota ainda chama esse parâmetro de `antesDe`, em
     * português; a tradução acontece nesta linha e em nenhuma outra, e ela some
     * no dia em que a rota falar a língua do resto do contrato.
     */
    async listMessages(params) {
        return this.request({
            method: "GET",
            path: rota("/api/servidores/:serverId/canais/:channelId/mensagens", params),
            ...(params.beforeId === undefined ? {} : { query: { antesDe: params.beforeId } }),
        });
    }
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
    messages(params) {
        return paginar({
            buscar: (cursor) => this.listMessages({
                serverId: params.serverId,
                channelId: params.channelId,
                ...(cursor === null
                    ? params.beforeId === undefined
                        ? {}
                        : { beforeId: params.beforeId }
                    : { beforeId: cursor }),
            }),
            // A página vem crescente e a coleção desce: inverter aqui é o que faz o
            // `for await` andar para trás no tempo sem quem escreve pensar nisso.
            itens: (pagina) => [...pagina.messages].reverse(),
            // O cursor é a mensagem MAIS ANTIGA da página — depois da inversão, a
            // última. Tirá-lo do primeiro item devolveria a mesma página para
            // sempre, que é o laço infinito clássico deste padrão.
            proximo: (_pagina, itens) => itens.at(-1)?.publicId ?? null,
            tetoDePaginas: params.maxPages ?? 200,
        });
    }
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
    async sendMessage(params) {
        return this.request({
            method: "POST",
            path: rota("/api/servidores/:serverId/canais/:channelId/mensagens", params),
            body: {
                content: params.content ?? "",
                ...(params.clientRef === undefined ? {} : { clientRef: params.clientRef }),
                ...(params.replyTo === undefined ? {} : { replyTo: params.replyTo }),
                ...(params.attachments === undefined ? {} : { attachments: params.attachments }),
                ...camposDeComponentes(params.components),
            },
        });
    }
    /**
     * Editar só alcança mensagem do PRÓPRIO App (`NOT_MESSAGE_AUTHOR` no resto).
     *
     * **Ausente e `[]` são coisas diferentes em `components`**: ausente não toca
     * nos botões, e `[]` os remove. É como se tira um painel do ar sem apagar a
     * mensagem que explica o que ele era.
     */
    async editMessage(params) {
        return this.request({
            method: "PATCH",
            path: rota("/api/servidores/:serverId/canais/:channelId/mensagens/:messageId", params),
            body: {
                ...(params.content === undefined ? {} : { content: params.content }),
                ...camposDeComponentes(params.components),
            },
        });
    }
    /** A própria mensagem sempre; a dos outros só com `gerenciar_mensagens`. */
    async deleteMessage(params) {
        return this.request({
            method: "DELETE",
            path: rota("/api/servidores/:serverId/canais/:channelId/mensagens/:messageId", params),
        });
    }
    /**
     * ALTERNA a reação deste App: chamar de novo com o mesmo emoji a tira.
     *
     * Não existe rota de "pôr" e outra de "tirar" — a identidade de uma reação é
     * mensagem+emoji+quem, e o App só alcança a linha DELE. `reacted` na resposta
     * diz de que lado o gesto caiu.
     */
    async toggleReaction(params) {
        return this.request({
            method: "POST",
            path: rota("/api/servidores/:serverId/canais/:channelId/mensagens/:messageId/reacoes", params),
            body: { emoji: params.emoji },
        });
    }
    // --------------------------------------------------------------------------
    // Operações idempotentes — declare o estado final, não o gesto
    // --------------------------------------------------------------------------
    // Um App vive de reconexão, reentrega e concorrência: o mesmo evento chega
    // duas vezes, o mesmo handler roda em dois processos, a mesma interação é
    // confirmada por duas portas. Sob isso, "alternar" é a operação errada —
    // repetir inverte o resultado —, e "adicionar com a revisão de agora" é uma
    // ida à rede a mais em toda linha.
    //
    // Os métodos abaixo expressam INTENÇÃO: garanta que a reação esteja lá,
    // garanta que o cargo esteja lá, deixe estes comandos registrados. Por baixo
    // eles usam as rotas primitivas que já existem, e chamá-los duas vezes chega
    // no mesmo lugar que chamá-los uma.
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
    async setReaction(params) {
        const { present, ...endereco } = params;
        const estado = await this.toggleReaction(endereco);
        if (estado.reacted === present)
            return estado;
        return this.toggleReaction(endereco);
    }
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
    ensureMemberRole(params) {
        return this.comRevisao(params.serverId, (revision) => params.present
            ? this.addMemberRole({ ...params, revision })
            : this.removeMemberRole({ ...params, revision }));
    }
    /** O mesmo, para um cargo de um APP instalado. */
    ensureAppRole(params) {
        return this.comRevisao(params.serverId, (revision) => params.present
            ? this.addAppRole({ ...params, revision })
            : this.removeAppRole({ ...params, revision }));
    }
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
    async putCommands(params) {
        const escopo = params.serverId ?? null;
        const { commands: registrados } = await this.listCommands();
        const jaLa = new Map(registrados.filter((comando) => comando.serverId === escopo).map((c) => [c.name, c]));
        const escritos = [];
        for (const command of params.commands) {
            const existente = jaLa.get(command.name);
            const resultado = existente
                ? await this.updateCommand({ commandId: existente.publicId, command })
                : await this.createCommand({
                    command,
                    ...(params.serverId === undefined ? {} : { serverId: params.serverId }),
                });
            escritos.push(resultado.command);
        }
        if (params.prune !== true)
            return { commands: escritos, deleted: [] };
        const nomes = new Set(escritos.map((comando) => comando.name));
        const deleted = [];
        for (const comando of jaLa.values()) {
            if (nomes.has(comando.name))
                continue;
            await this.deleteCommand({ commandId: comando.publicId });
            deleted.push(comando.name);
        }
        return { commands: escritos, deleted };
    }
    /**
     * O laço da revisão: lê uma vez, guarda, e renova quando o servidor recusa.
     *
     * O teto de tentativas não é economia — é o que impede o laço eterno no dia
     * em que duas mãos administram a mesma casa ao mesmo tempo. Esgotado o teto,
     * o erro sobe inteiro, com `currentRevision` dentro, e a decisão volta para
     * quem escreveu o bot.
     */
    async comRevisao(serverId, gesto) {
        let revisao = this.revisoes.get(serverId) ?? (await this.getServer({ serverId })).revision;
        for (let tentativa = 0;; tentativa += 1) {
            try {
                const resultado = await gesto(revisao);
                this.revisoes.set(serverId, resultado.revision);
                return resultado;
            }
            catch (erro) {
                const atual = erro instanceof TrivoError && erro.is("STALE_REVISION") ? erro.currentRevision : null;
                if (atual === null || tentativa >= 2) {
                    this.revisoes.delete(serverId);
                    throw erro;
                }
                revisao = atual;
            }
        }
    }
    // --------------------------------------------------------------------------
    // Canais
    // --------------------------------------------------------------------------
    async createChannel(params) {
        return this.request({
            method: "POST",
            path: rota("/api/servidores/:serverId/canais", params),
            body: {
                name: params.name,
                type: params.type,
                revision: params.revision,
                ...(params.voiceLimit === undefined ? {} : { voiceLimit: params.voiceLimit }),
            },
        });
    }
    /**
     * Nome, teto de voz e restrição de idade. MOVER de categoria é `moveChannel`.
     *
     * Os dois gestos são métodos separados porque a rota os trata como
     * mutuamente exclusivos (mandar os dois juntos é `INVALID_INPUT`) e porque a
     * resposta do movimento carrega `categories` além de `channels`. Um método só
     * teria um tipo de retorno que às vezes mente e uma combinação que só falha
     * em produção.
     */
    async updateChannel(params) {
        return this.request({
            method: "PATCH",
            path: rota("/api/servidores/:serverId/canais/:channelId", params),
            body: {
                revision: params.revision,
                ...(params.name === undefined ? {} : { name: params.name }),
                ...(params.voiceLimit === undefined ? {} : { voiceLimit: params.voiceLimit }),
                ...(params.ageRestricted === undefined ? {} : { ageRestricted: params.ageRestricted }),
            },
        });
    }
    /** `categoryId: null` solta o canal no topo da barra. */
    async moveChannel(params) {
        return this.request({
            method: "PATCH",
            path: rota("/api/servidores/:serverId/canais/:channelId", params),
            body: { revision: params.revision, categoryId: params.categoryId },
        });
    }
    /**
     * Arquiva o canal. O nome é o do gesto real: a linha não some do banco (a
     * moderação e a retenção precisam do histórico), mas ela some do produto.
     */
    async archiveChannel(params) {
        return this.request({
            method: "DELETE",
            path: rota("/api/servidores/:serverId/canais/:channelId", params),
            body: { revision: params.revision },
        });
    }
    // --------------------------------------------------------------------------
    // Cargos
    // --------------------------------------------------------------------------
    async createRole(params) {
        return this.request({
            method: "POST",
            path: rota("/api/servidores/:serverId/cargos", params),
            body: {
                name: params.name,
                permissions: params.permissions,
                revision: params.revision,
                ...(params.color === undefined ? {} : { color: params.color }),
                ...(params.displaySeparately === undefined
                    ? {}
                    : { displaySeparately: params.displaySeparately }),
            },
        });
    }
    async updateRole(params) {
        return this.request({
            method: "PATCH",
            path: rota("/api/servidores/:serverId/cargos/:roleId", params),
            body: {
                revision: params.revision,
                ...(params.name === undefined ? {} : { name: params.name }),
                ...(params.color === undefined ? {} : { color: params.color }),
                ...(params.permissions === undefined ? {} : { permissions: params.permissions }),
                ...(params.displaySeparately === undefined
                    ? {}
                    : { displaySeparately: params.displaySeparately }),
            },
        });
    }
    async deleteRole(params) {
        return this.request({
            method: "DELETE",
            path: rota("/api/servidores/:serverId/cargos/:roleId", params),
            body: { revision: params.revision },
        });
    }
    /**
     * Dá um cargo a uma PESSOA. `userId` é o id público da conta — o mesmo que
     * chega em `member_add`, em `member_update` e em `message.author.publicId`.
     */
    async addMemberRole(params) {
        return this.request({
            method: "PUT",
            path: rota("/api/servidores/:serverId/membros/:userId/cargos/:roleId", params),
            body: { revision: params.revision },
        });
    }
    async removeMemberRole(params) {
        return this.request({
            method: "DELETE",
            path: rota("/api/servidores/:serverId/membros/:userId/cargos/:roleId", params),
            body: { revision: params.revision },
        });
    }
    /** Dá um cargo a um APP instalado. A resposta é a lista de Apps, não a de cargos. */
    async addAppRole(params) {
        return this.request({
            method: "PUT",
            path: rota("/api/servidores/:serverId/apps/:appId/cargos/:roleId", params),
            body: { revision: params.revision },
        });
    }
    async removeAppRole(params) {
        return this.request({
            method: "DELETE",
            path: rota("/api/servidores/:serverId/apps/:appId/cargos/:roleId", params),
            body: { revision: params.revision },
        });
    }
}
