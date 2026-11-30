import { LIMITES_DE_COMPONENTE } from "../_core/componentes/limites.js";
import { ICONES_DE_APP_POR_INSTALACAO, LIMITES_DA_MIDIA_DE_APP, CLASSES_DE_MIDIA_DE_APP, } from "../_core/apps/midia.js";
import { EMOJIS_PERSONALIZADOS_POR_MENSAGEM } from "../_core/emojis/vocabulario.js";
// ============================================================================
// OS TETOS, LIDOS DO TRIVO — nunca digitados aqui.
// ============================================================================
// O SDK recusa antes de a requisição sair, e uma recusa local só serve se ela
// concordar com a do servidor: um teto copiado a mão envelhece na primeira vez
// que o Trivo sobe um número, e o sintoma é o pior possível — o seu App para de
// mandar o que a plataforma passou a aceitar, sem nenhuma recusa para ler.
//
// Por isso estes três objetos não declaram valor nenhum: eles renomeiam o que o
// Trivo declara. As CHAVES continuam sendo as do Trivo, e isso é decisão: uma
// tabela de tradução de vinte nomes seria a segunda verdade que este arquivo
// existe para não ter.
/**
 * Quanto cabe em cada campo de um cartão, de um botão e de uma lista.
 *
 * A régua de `bytesDosBlocos` é BYTES UTF-8; as outras contam caracteres do
 * jeito que `String.length` conta — a mesma medida que o servidor usa, para as
 * duas metades da recusa nunca discordarem sobre o mesmo texto.
 */
export const CONTENT_LIMITS = LIMITES_DE_COMPONENTE;
/**
 * O que cada classe de mídia de App aceita.
 *
 * `imagem-de-cartao` é conteúdo e vale para UMA mensagem: ela morre com a
 * mensagem, como um anexo. `icone-de-app` é identidade — pequena, quadrada,
 * reaproveitada em toda mensagem que o App publicar, e viva enquanto a
 * instalação viver.
 */
export const MEDIA_LIMITS = LIMITES_DA_MIDIA_DE_APP;
export const MEDIA_CLASSES = CLASSES_DE_MIDIA_DE_APP;
/** Quantos ícones DURÁVEIS um App guarda por servidor onde está instalado. */
export const APP_ICONS_PER_INSTALLATION = ICONES_DE_APP_POR_INSTALACAO;
/**
 * Quantos emojis personalizados DISTINTOS uma mensagem pode citar.
 *
 * Ele é do servidor e o excedente vira TEXTO em vez de derrubar a mensagem, então
 * o SDK o publica para quem quiser contar antes — e não o transforma em recusa
 * local, que seria mais dura que a do Trivo.
 */
export const CUSTOM_EMOJIS_PER_MESSAGE = EMOJIS_PERSONALIZADOS_POR_MENSAGEM;
