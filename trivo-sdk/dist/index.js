// ============================================================================
// @trivo/sdk — a fachada pública.
// ============================================================================
// Os NOMES exportados daqui são o contrato de quem integra, e por isso estão em
// inglês, pela mesma régua que faz o evento se chamar `message_create` e o erro
// `MISSING_PERMISSION`. O que está dentro dos arquivos — variável,
// função interna, nome de arquivo, comentário — continua em português, porque
// não atravessa fronteira nenhuma.
export { createApp, start, TrivoApp } from "./app.js";
/**
 * `TrivoClient` é o MESMO `TrivoApp`, sob o nome que quem vem de outra
 * plataforma procura primeiro. Um alias, e não uma segunda classe: duas
 * implementações da mesma coisa seria a ambiguidade que este SDK evita em todo
 * o resto.
 */
export { TrivoApp as TrivoClient } from "./app.js";
/**
 * O contexto é a peça que os handlers recebem, e por isso ele é EXPORTADO como
 * tipo: quem fatora um handler numa função própria precisa poder nomeá-lo.
 */
export { TrivoContext } from "./contexto.js";
export { BASE_URL_ENV_VAR, TOKEN_ENV_VAR } from "./configuracao.js";
export { TrivoError } from "./erros.js";
// ============================================================================
// CARTÕES, COMPONENTES E FORMULÁRIOS — construtores, e o literal continua valendo
// ============================================================================
// Tudo o que sai daqui produz o OBJETO do fio. Nada é uma classe que precise ser
// mantida viva, nada guarda estado entre chamadas, e o objeto literal continua
// sendo aceito em toda porta que recebe blocos — os construtores existem para
// tirar da frente o `type` que só existe para o discriminante, o sufixo `Key` de
// quem nunca viu a rota de mídia, e o `toISOString()` escrito à mão.
export { card, CardBuilder } from "./conteudo/cartao.js";
export { button, emoji, link, modal, option, paragraphField, row, select, textField, } from "./conteudo/componentes.js";
export { TrivoValidationError } from "./conteudo/erro.js";
export { APP_ICONS_PER_INSTALLATION, CONTENT_LIMITS, CUSTOM_EMOJIS_PER_MESSAGE, MEDIA_CLASSES, MEDIA_LIMITS, } from "./conteudo/limites.js";
export { AppVoice } from "./voz/voz.js";
export { RtcNodeAusente as VoiceRuntimeMissing } from "./voz/rtc.js";
export { SemChaveDaSala as VoiceKeyUnavailable, RotationNotCompleted as VoiceRotationNotCompleted } from "./voz/chave.js";
export { TrivoRest } from "./rest/cliente.js";
export { TrivoMedia } from "./rest/midia.js";
export { TrivoInteraction } from "./interacoes/interacao.js";
export { CommandOptions, defineCommand } from "./interacoes/opcoes.js";
// `montarPreambulo` NÃO entra aqui, e a ausência é a regra: ela recebe o
// Application ID cru, e exportá-la devolveria a quem integra o atalho que
// `verificacao.ts` afirma não existir — montar o preâmbulo com o valor do
// cabeçalho `x-trivo-app` em vez do configurado, que é o caminho pelo qual um
// App hostil reencaminha uma entrega legítima e ela verifica. Quem verifica
// usa `InteractionVerifier`.
export { InteractionVerifier, interactionResponse, TETO_PADRAO_DE_DEDUPE as DEFAULT_DEDUPE_MAX_ENTRIES, TOLERANCIA_PADRAO_SEGUNDOS as DEFAULT_TIMESTAMP_TOLERANCE_SECONDS, } from "./interacoes/verificacao.js";
