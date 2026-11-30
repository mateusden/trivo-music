/**
 * Quanto cabe em cada campo de um cartão, de um botão e de uma lista.
 *
 * A régua de `bytesDosBlocos` é BYTES UTF-8; as outras contam caracteres do
 * jeito que `String.length` conta — a mesma medida que o servidor usa, para as
 * duas metades da recusa nunca discordarem sobre o mesmo texto.
 */
export declare const CONTENT_LIMITS: {
    readonly tituloDoCartao: 256;
    readonly descricaoDoCartao: 4000;
    readonly camposPorCartao: 25;
    readonly nomeDeCampo: 256;
    readonly valorDeCampo: 1024;
    readonly rodape: 2048;
    readonly nomeDoAutor: 256;
    readonly cartoesPorMensagem: 10;
    readonly linhas: 5;
    readonly blocos: 15;
    readonly itensPorLinha: 5;
    readonly opcoesPorSelecao: 25;
    readonly camposPorModal: 5;
    readonly id: 100;
    readonly rotulo: 80;
    readonly descricao: 100;
    readonly titulo: 80;
    readonly textoDeCampo: 4000;
    readonly url: 2048;
    readonly bytesDosBlocos: number;
};
/**
 * O que cada classe de mídia de App aceita.
 *
 * `imagem-de-cartao` é conteúdo e vale para UMA mensagem: ela morre com a
 * mensagem, como um anexo. `icone-de-app` é identidade — pequena, quadrada,
 * reaproveitada em toda mensagem que o App publicar, e viva enquanto a
 * instalação viver.
 */
export declare const MEDIA_LIMITS: Record<"imagem-de-cartao" | "icone-de-app", import("../_core/apps/midia.js").LimiteDeMidiaDeApp>;
export declare const MEDIA_CLASSES: readonly ["imagem-de-cartao", "icone-de-app"];
/** Quantos ícones DURÁVEIS um App guarda por servidor onde está instalado. */
export declare const APP_ICONS_PER_INSTALLATION = 16;
/**
 * Quantos emojis personalizados DISTINTOS uma mensagem pode citar.
 *
 * Ele é do servidor e o excedente vira TEXTO em vez de derrubar a mensagem, então
 * o SDK o publica para quem quiser contar antes — e não o transforma em recusa
 * local, que seria mais dura que a do Trivo.
 */
export declare const CUSTOM_EMOJIS_PER_MESSAGE = 20;
