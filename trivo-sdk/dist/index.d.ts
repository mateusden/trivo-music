export { createApp, start, TrivoApp } from "./app.js";
/**
 * `TrivoClient` é o MESMO `TrivoApp`, sob o nome que quem vem de outra
 * plataforma procura primeiro. Um alias, e não uma segunda classe: duas
 * implementações da mesma coisa seria a ambiguidade que este SDK evita em todo
 * o resto.
 */
export { TrivoApp as TrivoClient } from "./app.js";
export type { ErrorHandler, EventHandler, InteractionHandler, StatusHandler, TrivoEventContext, TrivoStartOptions, } from "./app.js";
/**
 * O contexto é a peça que os handlers recebem, e por isso ele é EXPORTADO como
 * tipo: quem fatora um handler numa função própria precisa poder nomeá-lo.
 */
export { TrivoContext } from "./contexto.js";
export type { TrivoAppOptions } from "./configuracao.js";
export type { OrdemDeEntrega as EventOrdering } from "./despacho.js";
export { BASE_URL_ENV_VAR, TOKEN_ENV_VAR } from "./configuracao.js";
export { TrivoError } from "./erros.js";
export type { ErrorCode } from "./erros.js";
export type { GatewayState, GatewayStatus } from "./gateway/conexao.js";
export type { AnyEventName, TrivoDerivedEventName, TrivoEventMap, TrivoEventName, } from "./gateway/eventos.js";
export type { ComponentesDaMensagem as MessageComponents, EmojiDeReacao as ReactionEmoji, IntentDoGateway as GatewayIntent, ModalDeApp as AppModal, OpcaoDeComando as CommandOption, Permissao as Permission, SugestoesDoAutocompletar as AutocompleteSuggestions, TipoDeInteracao as InteractionType, } from "./_core/publico.js";
/**
 * As peças de um cartão e de uma linha, nomeáveis.
 *
 * Elas vêm do vocabulário de componentes, e não da porta pública do núcleo, pela
 * mesma razão que os construtores acima existem: quem fatora `function
 * painelDaFila(): AppCard` precisa poder escrever o tipo, e o literal sem nome
 * vira `any` no lugar exato em que o contrato é fechado.
 */
export type { BotaoDeApp as AppButton, CampoDeCartao as CardField, CampoDeModal as ModalField, CartaoDeApp as AppCard, ClasseDeMidiaDeApp as MediaClass, CorDeCartao as CardColorToken, EstiloDeBotao as ButtonStyle, LinhaDeComponentes as ComponentRow, LinkDeApp as AppLink, OpcaoDeSelecao as SelectOption, ReferenciaDeEmoji as EmojiReference, SelecaoDeApp as AppSelect, } from "./conteudo/tipos.js";
export { card, CardBuilder } from "./conteudo/cartao.js";
export type { CardAuthor, CardColor, CardFieldOptions } from "./conteudo/cartao.js";
export { button, emoji, link, modal, option, paragraphField, row, select, textField, } from "./conteudo/componentes.js";
export type { ButtonOptions, ModalFieldOptions, SelectOptions, SelectOptionInput, } from "./conteudo/componentes.js";
export { TrivoValidationError } from "./conteudo/erro.js";
export type { ValidationIssue } from "./conteudo/erro.js";
export type { MessageBlock, MessageBlocks, ModalLike } from "./conteudo/validacao.js";
export { APP_ICONS_PER_INSTALLATION, CONTENT_LIMITS, CUSTOM_EMOJIS_PER_MESSAGE, MEDIA_CLASSES, MEDIA_LIMITS, } from "./conteudo/limites.js";
export { AppVoice } from "./voz/voz.js";
export type { AudioListener, VoiceOptions, VoiceState, VoiceTarget } from "./voz/voz.js";
export { RtcNodeAusente as VoiceRuntimeMissing } from "./voz/rtc.js";
export type { ParticipanteRemoto as VoiceParticipant, QuadroDeAudio as AudioFrameLike } from "./voz/rtc.js";
export { SemChaveDaSala as VoiceKeyUnavailable, RotationNotCompleted as VoiceRotationNotCompleted } from "./voz/chave.js";
export { TrivoRest } from "./rest/cliente.js";
export { TrivoMedia } from "./rest/midia.js";
export type { MediaContent, UploadedMedia, UploadOptions } from "./rest/midia.js";
export type { AttachmentToSend, MessageAddress } from "./rest/cliente.js";
export type { Paginacao as Pagination } from "./rest/paginacao.js";
export type { PedidoAoTrivo as TrivoRequest } from "./rest/transporte.js";
export type * from "./rest/tipos.js";
export { TrivoInteraction } from "./interacoes/interacao.js";
export type { InteractionCommand, InteractionOutcome, ReplyOptions, UpdateOptions, } from "./interacoes/interacao.js";
export { CommandOptions, defineCommand } from "./interacoes/opcoes.js";
export type { CommandOptionName, OptionValue } from "./interacoes/opcoes.js";
export { InteractionVerifier, interactionResponse, TETO_PADRAO_DE_DEDUPE as DEFAULT_DEDUPE_MAX_ENTRIES, TOLERANCIA_PADRAO_SEGUNDOS as DEFAULT_TIMESTAMP_TOLERANCE_SECONDS, } from "./interacoes/verificacao.js";
export type { CabecalhosDaEntrega as DeliveryHeaders, InteractionVerifierOptions, VerificationFailure, VerificationResult, VerifiedDelivery, } from "./interacoes/verificacao.js";
