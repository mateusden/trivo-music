import type { InteracaoDoEvento } from "./_core/publico.js";
import { type TrivoAppOptions } from "./configuracao.js";
import { TrivoContext } from "./contexto.js";
import type { CommandOptionName } from "./interacoes/opcoes.js";
import type { CommandDefinition } from "./rest/tipos.js";
import { type GatewayState, type GatewayStatus } from "./gateway/conexao.js";
import { type AnyEventName, type TrivoEventMap } from "./gateway/eventos.js";
import { TrivoInteraction } from "./interacoes/interacao.js";
import { TrivoRest } from "./rest/cliente.js";
import { AppVoice } from "./voz/voz.js";
/** O contexto que os handlers recebem — o App mais o lugar. */
export type TrivoEventContext = TrivoContext<TrivoApp>;
export type EventHandler<T extends AnyEventName> = (evento: TrivoEventMap[T], ctx: TrivoEventContext) => unknown;
export type StatusHandler = (status: GatewayStatus) => unknown;
export type ErrorHandler = (erro: unknown, contexto: {
    event: string;
}) => unknown;
export type InteractionHandler<Nome extends string = string> = (interacao: TrivoInteraction<Nome>, ctx: TrivoEventContext) => unknown;
export declare class TrivoApp {
    /** O Application ID, lido do próprio token — ele viaja no prefixo. */
    readonly applicationId: string;
    readonly rest: TrivoRest;
    /**
     * As duas formas de citar um emoji, e a sintaxe de texto dele.
     *
     * **Não há leitura de rede aqui, e a ausência é honesta:** o Trivo não tem
     * rota de emoji para ator App — subir, renomear e apagar são gestos de gente,
     * e listar o acervo da casa pede sessão. Um `emojis.list()` que respondesse
     * sempre `MISSING_CREDENTIAL` seria uma promessa que a primeira pessoa a
     * chamá-la descobriria ser falsa. O que um App precisa é CITAR o emoji, e é
     * isto: o id público vem do evento, da mensagem ou da configuração dele.
     */
    readonly emojis: {
        readonly unicode: (value: string) => import("./_core/componentes/vocabulario.js").ReferenciaDeEmoji;
        readonly custom: (id: string) => import("./_core/componentes/vocabulario.js").ReferenciaDeEmoji;
        readonly text: (custom: {
            id: string;
            name: string;
            animated?: boolean;
        }) => string;
        readonly reaction: (id: string) => string;
    };
    /**
     * A voz: entrar num canal de voz de servidor, ouvir e falar — com E2EE de
     * verdade (fatia M9).
     *
     * Ela existe SEMPRE, e carregar o `@livekit/rtc-node` acontece no primeiro
     * `join()`: o pacote traz binário nativo de dezenas de megabytes, e um App
     * que só manda mensagem não pode pagar por ele. Quem entra em voz instala o
     * pacote no projeto dele; quem não entra nem fica sabendo que ele existe.
     */
    readonly voice: AppVoice;
    private readonly ouvintes;
    private readonly ouvintesDeStatus;
    private readonly ouvintesDeErro;
    private readonly ouvintesDeInteracao;
    /** Os roteadores de `command`, `component`, `modal` e `autocomplete`. */
    private readonly rotas;
    private readonly conexao;
    /**
     * QUEM DECIDE quantos handlers correm juntos e o que corre em ordem.
     *
     * A entrega nunca foi serial — o laço de leitura chamava o handler e seguia
     * em frente —, e continua não sendo. O que mudou é que agora existe teto,
     * fila e a possibilidade de pedir ordem POR CANAL, que é a granularidade
     * mínima: um handler lento num servidor não pode segurar outro servidor.
     */
    private readonly despacho;
    /**
     * A última abertura, guardada — e é o que faz `on("ready", …)` funcionar
     * DEPOIS de `await connect()`.
     *
     * A entrega de `ready` é síncrona e acontece antes de o `await` retomar, então
     * quem registrasse o ouvinte na linha seguinte ficava em silêncio para sempre.
     * Inverter as duas linhas é gesto natural, e o silêncio não teria como ser
     * diagnosticado. Guardar o quadro e reentregá-lo ao ouvinte tardio custa uma
     * referência.
     */
    private ultimaAbertura;
    private estado;
    /**
     * Quem está esperando `connect()` resolver.
     *
     * LISTA, e não um par de referências: com um par, um segundo `connect()`
     * antes de o primeiro abrir sobrescrevia o resolvedor do primeiro e a
     * promessa dele ficava pendurada para sempre — o `await` que nunca volta, e
     * sem uma linha de log para explicá-lo.
     */
    private readonly esperandoAbertura;
    constructor(opcoes?: TrivoAppOptions);
    get state(): GatewayState;
    /**
     * Quantos eventos ainda não terminaram de ser processados — enfileirados mais
     * em voo. É o número que a fila de contrapressão compara, e o que um bot com
     * métrica própria quer exportar.
     */
    get pendingEvents(): number;
    /**
     * Assina um tipo de evento. Devolve a função que desassina.
     *
     * Só compila com tipo que um App de fato recebe: `dm_message_create`,
     * `presence_update` e os outros endereçados a CONTA são recusados pelo
     * compilador, porque registrar ouvinte para o que o funil nunca entrega é um
     * bug que só aparece como silêncio.
     */
    on<T extends AnyEventName>(tipo: T, ouvinte: EventHandler<T>): () => void;
    /** O contexto de um evento — o App mais o lugar onde a coisa aconteceu. */
    private contexto;
    /** O ciclo de vida da conexão. Sem ouvinte, uma desistência vira `console.error`. */
    onStatus(ouvinte: StatusHandler): () => void;
    /**
     * O seu handler lançou. Sem ouvinte, vira `console.error` — nunca silêncio, e
     * nunca a queda da conexão: um erro no seu código não pode desligar o bot.
     */
    onError(ouvinte: ErrorHandler): () => void;
    /**
     * Alguém acionou algo deste App, e o objeto já vem com `reply`, `defer`,
     * `decline`, `deferredReply` e `followUp`.
     *
     * É o caminho do GATEWAY. Quem recebe interação pelo endpoint HTTP verifica a
     * assinatura e monta o mesmo objeto com `app.interaction(...)`.
     */
    onInteraction(ouvinte: InteractionHandler): () => void;
    /**
     * Um handler para um comando, pelo nome ou pela definição.
     *
     * Passando a definição feita com `defineCommand`, os nomes dos argumentos
     * viram tipo: `interaction.options.getString("cidade")` compila, e
     * `getString("cidde")` não.
     *
     * O nome com ESPAÇO casa a folha inteira (`"config cargos adicionar"`); sem
     * espaço, casa o comando de topo e recebe todas as folhas dele. É a
     * diferença entre um handler por subcomando e um handler que ramifica em
     * `interaction.command.path`.
     */
    command<const D extends CommandDefinition>(definicao: D, gesto: InteractionHandler<CommandOptionName<D>>): () => void;
    command(nome: string, gesto: InteractionHandler<string>): () => void;
    /**
     * Um handler para um botão ou uma seleção, pelo id do componente.
     *
     * String casa exato; expressão regular casa o padrão, que é como se trata o
     * id que carrega dado (`cargo:12345`). O id é ROTEAMENTO e nunca
     * autorização: ele voltou do cliente, e quem prova de quem o botão é é a
     * mensagem — o Trivo já conferiu isso antes de a interação chegar aqui.
     */
    component(alvo: string | RegExp, gesto: InteractionHandler<string>): () => void;
    /**
     * Um handler para um BOTÃO, pelo id.
     *
     * É `component` com um filtro a mais, e não um segundo roteador: a pergunta
     * "quem apertou este id?" e a pergunta "quem apertou este BOTÃO?" são
     * diferentes, e a segunda é a que quase todo painel faz. Quem escreve
     * `onButton("entrar", …)` não precisa conferir, dentro do handler, se o que
     * chegou era uma lista com o mesmo id.
     */
    onButton(alvo: string | RegExp, gesto: InteractionHandler<string>): () => void;
    /** Um handler para uma LISTA DE SELEÇÃO, pelo id. O escolhido está em `values`. */
    onSelect(alvo: string | RegExp, gesto: InteractionHandler<string>): () => void;
    private porComponente;
    /** Um handler para o ENVIO de um formulário, pelo id do modal. */
    modal(alvo: string | RegExp, gesto: InteractionHandler<string>): () => void;
    /**
     * Um handler para o autocompletar de um comando.
     *
     * Ele é rota separada de propósito: o prazo é de 1 s, a única resposta é
     * `suggest()`, e cair no mesmo handler do comando faria um `defer()` ser
     * chamado sobre uma interação que o recusa. Qual argumento está em foco vem
     * em `interaction.focused`.
     */
    autocomplete<const D extends CommandDefinition>(definicao: D, gesto: InteractionHandler<CommandOptionName<D>>): () => void;
    autocomplete(nome: string, gesto: InteractionHandler<string>): () => void;
    /** O mesmo que `command`. */
    onCommand<const D extends CommandDefinition>(definicao: D, gesto: InteractionHandler<CommandOptionName<D>>): () => void;
    onCommand(nome: string, gesto: InteractionHandler<string>): () => void;
    /** O mesmo que `modal`. */
    onModal(alvo: string | RegExp, gesto: InteractionHandler<string>): () => void;
    /** O mesmo que `autocomplete`. */
    onAutocomplete<const D extends CommandDefinition>(definicao: D, gesto: InteractionHandler<CommandOptionName<D>>): () => void;
    onAutocomplete(nome: string, gesto: InteractionHandler<string>): () => void;
    private rotear;
    /** O objeto de resposta a partir de um payload já verificado (caminho HTTP). */
    interaction(payload: InteracaoDoEvento): TrivoInteraction;
    /**
     * Entrega uma interação aos roteadores e ao `onInteraction`, e diz se alguém
     * a pegou.
     *
     * É o mesmo despacho dos dois caminhos de entrega: o gateway a chama sozinho,
     * e quem recebe por POST assinado a chama depois de verificar a assinatura —
     * sem isso, o App que troca de caminho de entrega reescreveria o roteamento
     * inteiro, que é justamente o que ter um objeto só existe para evitar.
     */
    dispatchInteraction(interacao: TrivoInteraction): boolean;
    /**
     * Abre o gateway e resolve quando a conexão está DE PÉ.
     *
     * Rejeita se o Trivo recusar de um jeito que tentar de novo não conserta —
     * credencial inválida, intent que não existe, endereço errado. Enquanto for
     * problema passageiro, o SDK segue tentando e esta promessa segue pendente;
     * o que conta o que está acontecendo nesse meio-tempo é `onStatus`.
     */
    connect(): Promise<void>;
    /** Fecha o gateway e para de tentar. As chamadas REST continuam valendo. */
    disconnect(): Promise<void>;
    private anunciar;
    /** Resolve (ou rejeita) TODO `connect()` pendente, e esvazia a lista. */
    private desfecharEspera;
    private distribuir;
    private entregar;
    /**
     * Handler que lança nunca derruba a conexão — nem quando a falha aparece só
     * na promessa. Um `await` esquecido dentro do bot não pode calar o gateway.
     */
    private chamar;
    private relatar;
    /**
     * O aviso que economiza uma tarde: ouvir `reaction_add` sem declarar a
     * família `reactions` é silêncio, e silêncio numa API de desenvolvedor custa
     * horas de quem está do outro lado sem log nenhum para olhar.
     */
    private avisarIntentFaltando;
}
/** O ponto de partida. Sem argumento nenhum, lê `TRIVO_APP_TOKEN` e `TRIVO_BASE_URL`. */
export declare function createApp(opcoes?: TrivoAppOptions): TrivoApp;
/** O App inteiro declarado numa chamada só. */
export type TrivoStartOptions = TrivoAppOptions & {
    /** Um handler por nome de evento — o mesmo que `app.on(nome, …)`. */
    events?: {
        [T in AnyEventName]?: EventHandler<T>;
    };
    /** O caminho de sobra das interações que nenhuma rota casou. */
    onInteraction?: InteractionHandler;
    /**
     * Os comandos GLOBAIS deste App, registrados antes de a conexão abrir.
     *
     * Registrar o mesmo nome de novo atualiza a definição, então mandar a lista
     * inteira a cada subida é o caminho normal — não há passo de propagação nem
     * espera. `pruneCommands` apaga do escopo global o que não está na lista.
     */
    commands?: readonly CommandDefinition[];
    pruneCommands?: boolean;
};
/**
 * CRIA, REGISTRA E CONECTA — o App de pé em uma chamada.
 *
 * `createApp()` seguido de `connect()` continua valendo e é o caminho de quem
 * monta handlers ao longo do arquivo. Isto aqui é para o caso comum, e ele
 * resolve de quebra a armadilha da ordem: registrar handler DEPOIS de
 * `connect()` perde os eventos que chegarem no meio, e aqui não há meio.
 *
 * Os comandos são publicados ANTES da conexão de propósito: um comando que
 * aparece no compositor sem o App estar ouvindo é um clique que ninguém
 * responde.
 */
export declare function start(opcoes?: TrivoStartOptions): Promise<TrivoApp>;
