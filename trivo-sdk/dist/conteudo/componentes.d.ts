import type { BotaoDeApp, EstiloDeBotao, LinhaDeComponentes, LinkDeApp, OpcaoDeSelecao, ReferenciaDeEmoji, SelecaoDeApp } from "../_core/componentes/vocabulario.js";
import type { CampoDeModal, ModalDeApp } from "../_core/componentes/vocabulario.js";
export type ButtonOptions = {
    /**
     * OPCIONAL quando há `emoji`: um botão de ação rápida é um ícone só. Sem
     * rótulo E sem emoji ele é um retângulo vazio, e o Trivo recusa.
     */
    label?: string;
    /** O SENTIDO, nunca a cor: a paleta é do Trivo e acompanha o tema. */
    style?: EstiloDeBotao;
    emoji?: ReferenciaDeEmoji;
    /**
     * Desligado SEM sumir. É como se tira um botão do ar mantendo a mensagem
     * legível para quem chegou depois — e é o que faz dois cliques simultâneos
     * aplicarem um só, porque a segunda atualização encontra o botão desligado.
     */
    disabled?: boolean;
};
/**
 * Um botão. O `id` volta na interação e é ROTEAMENTO, NUNCA autorização: ele
 * veio do cliente, e quem prova de quem o botão é é a mensagem gravada.
 */
export declare function button(id: string, options?: ButtonOptions): BotaoDeApp;
/**
 * Um link. Ele NÃO tem `id` porque não aciona nada no seu App — dar-lhe um
 * sugeriria uma interação que ele não produz. Só `https:`.
 */
export declare function link(label: string, url: string, options?: {
    emoji?: ReferenciaDeEmoji;
}): LinkDeApp;
export type SelectOptionInput = {
    value: string;
    label: string;
    description?: string;
    emoji?: ReferenciaDeEmoji;
    /** Já marcada quando a lista aparece, antes do primeiro toque. */
    default?: boolean;
};
/** Uma opção de lista. Existe para o literal não precisar repetir a forma. */
export declare function option(value: string, label: string, options?: Omit<SelectOptionInput, "value" | "label">): OpcaoDeSelecao;
export type SelectOptions = {
    placeholder?: string;
    /** Quantas escolhas no mínimo e no máximo. Ausentes: uma só. */
    min?: number;
    max?: number;
    disabled?: boolean;
};
/**
 * Uma lista de seleção. Ela OCUPA A LINHA INTEIRA — pôr um botão ao lado é
 * recusado, porque a lista abre por cima do vizinho e espreme o alvo de toque no
 * celular.
 */
export declare function select(id: string, choices: readonly OpcaoDeSelecao[], options?: SelectOptions): SelecaoDeApp;
/** Uma linha de itens, na ordem em que você os escreveu. */
export declare function row(...items: readonly (BotaoDeApp | LinkDeApp | SelecaoDeApp)[]): LinhaDeComponentes;
export declare const emoji: {
    /** O caractere. `emoji.unicode("🔥")`. */
    readonly unicode: (value: string) => ReferenciaDeEmoji;
    /** O emoji personalizado da casa, pelo id público. */
    readonly custom: (id: string) => ReferenciaDeEmoji;
    /**
     * A SINTAXE de texto de um emoji personalizado: `<:festa:7>`, ou `<a:…>` se
     * ele for animado. É o que se escreve dentro de `content`, de uma descrição de
     * cartão ou do valor de um campo — a referência de `emoji.custom` é para
     * botão, link e opção de lista, e as duas não se substituem.
     */
    readonly text: (custom: {
        id: string;
        name: string;
        animated?: boolean;
    }) => string;
    /**
     * A referência de REAÇÃO de um emoji personalizado: `custom:<id>`.
     *
     * Reagir usa uma string, e não o objeto: a identidade de uma reação é
     * mensagem + emoji + quem, e o emoji ali é uma chave de banco. Para reagir com
     * um emoji Unicode, mande o caractere direto.
     */
    readonly reaction: (id: string) => string;
};
export type ModalFieldOptions = {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    placeholder?: string;
};
/** Uma linha de texto. */
export declare function textField(id: string, label: string, options?: ModalFieldOptions): CampoDeModal;
/** Um parágrafo. */
export declare function paragraphField(id: string, label: string, options?: ModalFieldOptions): CampoDeModal;
/** Um formulário. O `id` dele é o que `app.onModal(id, …)` casa no envio. */
export declare function modal(id: string, title: string, fields: readonly CampoDeModal[]): ModalDeApp;
