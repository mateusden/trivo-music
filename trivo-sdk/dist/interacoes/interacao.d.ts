import type { SugestoesDoAutocompletar, EstadoDaInteracao, InteracaoDoEvento, TipoDeInteracao } from "../_core/publico.js";
import { type MessageBlocks, type ModalLike } from "../conteudo/validacao.js";
import { TrivoContext, type DonoDoContexto } from "../contexto.js";
import { CommandOptions } from "./opcoes.js";
export type InteractionOutcome = {
    interaction: {
        /** O MESMO uuid que a entrega trouxe — uma identidade só para a interação. */
        id: string;
        state: EstadoDaInteracao;
        followups: number;
        expiresAt: string;
        /**
         * O endereço da mensagem que a resposta PÚBLICA acabou de escrever — o que
         * fecha o ciclo `interaction → resposta → follow-up → edit/delete`, porque
         * `editMessage` e `deleteMessage` já aceitam credencial de App e só
         * faltava o App saber para onde apontar.
         *
         * Opcional porque ele legitimamente NÃO vem: na resposta privada não há
         * linha em `mensagens`, e no `decline` e no `defer` não há resposta ainda.
         * Devolver `null` ali sugeriria uma mensagem que se perdeu.
         */
        messageId?: string;
    };
};
/**
 * O que uma resposta carrega além do texto.
 *
 * `private` e `components` são MUTUAMENTE EXCLUSIVOS **no tipo**, e não só na
 * recusa do servidor: quem integra descobre no editor, e não num 422. A razão é
 * de desenho — a resposta privada é evento endereçado e não mensagem, então não
 * existe linha em `mensagens` para provar de quem o botão é, e ele nunca
 * poderia ser apertado.
 */
export type ReplyOptions = {
    private?: boolean;
    components?: undefined;
} | {
    private?: false | undefined;
    components?: MessageBlocks;
};
/**
 * O que uma ATUALIZAÇÃO da mensagem original carrega.
 *
 * Não há `private` aqui, e a ausência é o contrato: a mensagem original é
 * pública e visível para o canal inteiro, e não existe atualizar em segredo o
 * que todo mundo lê. Quem quer falar só com quem clicou usa `followUp` privado.
 *
 * Pelo menos um dos dois precisa vir. **`components: []` conta** — é como o App
 * tira os botões do ar sem apagar a mensagem que explica o que eles eram.
 */
export type UpdateOptions = {
    content?: string;
    components?: MessageBlocks;
};
/** O comando que produziu esta interação, como o Trivo o identifica. */
export type InteractionCommand = {
    /** O id público do comando registrado. */
    publicId: string;
    /** O nome de topo: `config`. */
    name: string;
    /** A FOLHA acionada: `config cargos adicionar`. Igual a `name` sem subcomandos. */
    path: string;
};
export declare class TrivoInteraction<Nome extends string = string> {
    private readonly dono;
    readonly id: string;
    readonly type: TipoDeInteracao;
    readonly serverId: string;
    readonly channelId: string;
    /** Id público da CONTA que acionou. App não aciona interação. */
    readonly userId: string;
    /** O que o cliente mandou. Nunca vá para log com isto: é entrada de gente. */
    readonly data: unknown;
    readonly expiresInMs: number;
    /** O prazo pelo relógio DAQUI, para log. A decisão continua sendo do servidor. */
    readonly expiresAt: Date;
    /**
     * ONDE isto aconteceu, e o que se pode fazer aqui.
     *
     * É o mesmo objeto que os handlers de evento recebem, e é ele que carrega a
     * `installationKey` — a chave por onde se guarda a configuração desta casa.
     */
    readonly ctx: TrivoContext;
    constructor(payload: InteracaoDoEvento, dono: DonoDoContexto);
    private get rest();
    /** O comando acionado. `null` em componente e em formulário. */
    get command(): InteractionCommand | null;
    /** Os argumentos, por nome e por tipo. Vazio quando a interação não tem argumentos. */
    get options(): CommandOptions<Nome>;
    private argumentos;
    /** O id do componente apertado. `null` fora de uma interação de componente. */
    get componentId(): string | null;
    /**
     * O componente acionado foi um botão ou uma lista? `null` fora de uma
     * interação de componente.
     *
     * Ele vem do Trivo, e não de um palpite sobre `values`: uma lista com
     * `min: 0` de que ninguém escolheu nada chega com `values` vazio, igualzinho
     * a um botão. É este campo que faz `onButton` e `onSelect` serem rotas
     * diferentes em vez de duas leituras da mesma ambiguidade.
     */
    get componentType(): "button" | "select" | null;
    /** O que foi escolhido numa lista de seleção. Vazio no botão. */
    get values(): string[];
    /**
     * A mensagem que carrega o componente apertado. `null` num comando, num
     * autocompletar e num formulário aberto fora de um botão.
     *
     * Ela é o alvo de `update()` — mas quem decide o alvo é o Trivo, pela
     * interação, e nunca um id que o App mande: este acessor existe para o App
     * poder EDITAR a mensagem depois, pela rota de edição, quando o prazo da
     * interação já passou.
     */
    get messageId(): string | null;
    /** O id do formulário enviado. `null` fora de uma interação `form`. */
    get modalId(): string | null;
    /**
     * Os campos preenchidos, por id. Campo em branco vem como string vazia — o
     * Trivo não distingue "não mandou" de "mandou vazio", e tratar as duas como
     * fatos diferentes obrigaria todo formulário a lidar com `undefined` e `""`
     * querendo dizer a mesma coisa.
     */
    get fields(): Map<string, string>;
    /** O argumento em que o cursor está, numa interação `autocomplete`. */
    get focused(): {
        name: string;
        value: string;
        type: string | null;
    } | null;
    /**
     * Responde agora. A interação fecha em `answered`.
     *
     * O texto é opcional desde a 0.1.0: um cartão é resposta inteira, e exigir uma
     * legenda ao lado obrigava todo bot de placar a inventar uma frase para a
     * própria tabela. A régua que continua de pé é "uma resposta precisa DIZER
     * alguma coisa" — agora o cartão conta.
     */
    reply(content: string, options?: ReplyOptions): Promise<InteractionOutcome>;
    reply(options: ReplyOptions & {
        components: MessageBlocks;
    }): Promise<InteractionOutcome>;
    /**
     * Responde só para quem acionou. Ninguém mais no canal vê.
     *
     * É açúcar de `reply(texto, { private: true })`, e ele existe porque o par
     * `private` + `components` é recusado no TIPO: um método próprio diz isso sem
     * precisar de comentário. A resposta privada é evento endereçado e não
     * mensagem — não há linha em `mensagens` para provar de quem um botão ali
     * seria, e ele nunca poderia ser apertado.
     */
    replyPrivate(content: string): Promise<InteractionOutcome>;
    /**
     * "Estou pensando": abre a janela da resposta diferida (60 s) e faz aparecer
     * o marcador para quem acionou. A resposta de verdade vai em `deferredReply`.
     *
     * É também o LOCK de quem não guarda estado entre execuções: confirme ANTES
     * de fazer o trabalho com efeito colateral, e a recusa
     * `INTERACTION_ALREADY_CONFIRMED` te diz que outra execução já pegou esta.
     */
    defer(): Promise<InteractionOutcome>;
    /**
     * TROCA A MESMA MENSAGEM que carrega o botão apertado.
     *
     * É o gesto do painel: a fila ganha mais um nome, o contador sobe, o botão
     * "Entrar" some e o "Sair" aparece — tudo na mensagem que já está lá, sem
     * encher o canal de avisos e sem a tela piscar para quem está lendo.
     *
     * A mensagem NÃO é marcada como editada, e é decisão: a marca existe para
     * avisar quem lê que o texto não é mais o que foi dito, e um cartão que
     * redesenha a contagem a cada clique está fazendo exatamente aquilo para que
     * foi publicado. Quem quer a marca usa `rest.editMessage`.
     *
     * **Dois cliques juntos aplicam UM.** A atualização só vale se o componente
     * que a disparou ainda estiver acionável na mensagem; quando o seu App
     * desabilita o botão na primeira, a segunda colhe `MESSAGE_ALREADY_UPDATED`.
     * O App que só SOMA (contador com o botão sempre ativo) não é alcançado — as
     * duas valem, uma depois da outra, que é o resultado certo.
     */
    update(options: UpdateOptions): Promise<InteractionOutcome>;
    /**
     * "Estou pensando", mas SEM o marcador girando na tela de quem clicou.
     *
     * Abre os mesmos 60 s de `defer()`. A diferença é o que a pessoa vê: quem
     * apertou "Entrar na fila" não precisa ver "o App está pensando" para depois
     * ver o cartão mudar sozinho — e é a única diferença, porque a resposta
     * diferida continua escolhendo entre `deferredReply` (mensagem nova) e `edit`
     * (a mesma mensagem) no momento em que chega.
     */
    deferUpdate(): Promise<InteractionOutcome>;
    /**
     * A atualização que vem DEPOIS de `defer()` ou `deferUpdate()`.
     *
     * É para `update()` o que `deferredReply()` é para `reply()`: o mesmo efeito,
     * pela rota da resposta diferida, depois de o App ter pensado.
     */
    edit(options: UpdateOptions): Promise<InteractionOutcome>;
    /** O App decidiu NÃO responder. É diferente de sumir, e a pessoa vê a frase certa. */
    decline(): Promise<InteractionOutcome>;
    /**
     * Abre um FORMULÁRIO na tela de quem acionou.
     *
     * A interação fecha aqui: você respondeu, e respondeu com um formulário. O
     * ENVIO chega como uma interação NOVA, do tipo `form`, pelo mesmo caminho de
     * entrega — trate-a no seu handler como qualquer outra.
     *
     * Não vale sobre `autocomplete` nem sobre um `form`: formulário que abre outro
     * formulário é laço sem saída, e o Trivo recusa.
     */
    showModal(modal: ModalLike): Promise<InteractionOutcome>;
    /**
     * As SUGESTÕES do autocompletar, a única resposta que uma interação
     * `autocomplete` aceita, junto de `decline()`.
     *
     * O prazo é de 1 s, e não 3: do outro lado alguém está com o dedo no teclado.
     * Nada aqui vira erro na tela — atrasar, errar o tipo ou não responder faz a
     * lista não aparecer, e só. O que você perde é o balde e a reputação do
     * endpoint, como em qualquer interação.
     *
     * O `value` precisa caber no que a opção declarou: o tipo e a faixa vêm em
     * `focusedType` e `focusedLimits`, dentro do `data` da interação, justamente
     * para você não precisar adivinhá-los.
     */
    suggest(choices: SugestoesDoAutocompletar): Promise<InteractionOutcome>;
    /** A resposta que vem DEPOIS do `defer()`. Sempre pela REST, nos dois caminhos. */
    deferredReply(content: string, options?: ReplyOptions): Promise<InteractionOutcome>;
    /**
     * "Respondi, e tenho mais uma coisa": até 5, dentro de 10 minutos, e sem
     * mudar o estado da interação. O teto existe porque o seguimento alcança a
     * resposta privada — sem ele, o token viraria canal de mensagem direta por
     * fora do funil.
     */
    followUp(content: string, options?: ReplyOptions): Promise<InteractionOutcome>;
    private privado;
    private confirmar;
}
