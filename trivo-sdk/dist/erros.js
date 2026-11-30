// ============================================================================
// A AÇÃO SUGERIDA — a frase que falta dentro de um `catch`.
// ============================================================================
// `code` diz O QUE o Trivo recusou e `message` diz isso em português para o
// log. Nenhum dos dois diz o que FAZER, e é essa a pergunta de quem está
// olhando o erro: reenviar? pedir cargo ao servidor? esperar? consertar o
// código? Sem uma resposta, cada integrador reconstrói a mesma tabela lendo a
// documentação código por código.
//
// A frase é ORIENTAÇÃO, e nunca contrato: ela pode melhorar como a `message`
// melhora, e ramificar nela é o mesmo defeito de ramificar na frase do
// servidor. Quem ramifica ramifica em `code`.
//
// A lista cobre os códigos que uma credencial de App PODE receber, e só eles —
// o catálogo do Trivo é da plataforma inteira, e oferecer aqui a recusa de uma
// superfície que Bearer não alcança seria conselho para um `catch` que nunca
// acontece. Quem prende a cobertura é `contrato-com-o-core.test.ts`, contra a
// lista que o próprio núcleo declara.
export const ACOES_SUGERIDAS = {
    MISSING_CREDENTIAL: "Confira TRIVO_APP_TOKEN. A credencial anterior morre no instante em que você gera outra.",
    UNSUPPORTED_VERSION: "Atualize o SDK: a versão da API que ele declara não é mais servida. `validVersions` traz as que valem.",
    SERVER_NOT_FOUND: "O App não está instalado nesse servidor, ou o servidor não existe. A recusa é a mesma nos dois casos, de propósito.",
    CHANNEL_NOT_FOUND: "O canal não existe ou o App não o alcança. Confira `canRead` no retrato do servidor antes de tentar de novo.",
    MESSAGE_NOT_FOUND: "A mensagem foi apagada ou está em outro canal.",
    ROLE_NOT_FOUND: "O cargo foi apagado. Releia o retrato do servidor.",
    CATEGORY_NOT_FOUND: "A categoria foi apagada. Releia o retrato do servidor.",
    APP_NOT_FOUND: "Esse Application ID não existe ou não está instalado aqui.",
    TARGET_NOT_MEMBER: "Essa pessoa saiu do servidor.",
    INTERACTION_NOT_FOUND: "A interação venceu e foi apagada, ou é de outro App.",
    COMMAND_NOT_FOUND: "O comando foi apagado, é de outro App, ou o App perdeu o escopo que ele exige.",
    COMPONENT_NOT_FOUND: "A mensagem que carregava esse componente sumiu, ou o App foi desinstalado.",
    FORM_NOT_FOUND: "O formulário venceu, já foi enviado, ou é de outra pessoa.",
    MISSING_PERMISSION: "Quem conserta é o servidor: ele precisa dar ao App um cargo com essa permissão. Não há nada a fazer no código.",
    APP_MISSING_SCOPE: "O servidor autorizou menos do que o App pede. Peça ao administrador para reautorizar a instalação.",
    ROLE_OUTRANKS_YOU: "Esse cargo está acima do cargo mais alto do App. Suba o cargo do App, ou escolha outro.",
    MEMBER_OUTRANKS_YOU: "Essa pessoa está acima do App na hierarquia de cargos.",
    CANNOT_GRANT_PERMISSION: "O App não pode conceder uma permissão que ele mesmo não tem.",
    OWNER_ONLY: "Só quem é dono do servidor faz isso. Um App nunca é dono.",
    TARGET_PROTECTED: "O alvo é protegido pela plataforma.",
    SERVER_PROTECTED: "O servidor é protegido pela plataforma.",
    NOT_MESSAGE_AUTHOR: "Editar só alcança mensagem do próprio App.",
    SERVER_SUSPENDED: "O servidor está suspenso. Nada escrito por App entra nele enquanto durar.",
    SERVER_BANNED: "O servidor foi banido. A instalação não volta.",
    APP_RESTRICTED: "O App está sob restrição. O painel do portal explica o que ela alcança.",
    FEATURE_DISABLED: "O recurso está desligado na plataforma agora. Tente mais tarde.",
    STALE_REVISION: "Outra pessoa mudou o servidor. Releia com `getServer`, decida se a sua mudança ainda faz sentido e só então reenvie.",
    NAME_TAKEN: "Já existe algo com esse nome. Escolha outro.",
    CHANNEL_TYPE_TAKEN: "Esse servidor já tem um canal desse tipo, e só cabe um. Edite o que existe ou crie um canal de texto comum.",
    MAILBOX_EXPIRED: "A caixa venceu. O SDK abre outra sozinha — é o caminho normal de quem ficou parado.",
    INTERACTION_EXPIRED: "O prazo acabou antes da confirmação. Chame `defer()` como primeira linha do handler e faça o trabalho depois.",
    INTERACTION_ALREADY_CONFIRMED: "Outra execução já respondeu esta interação. É a resposta certa a uma entrega repetida, não uma falha.",
    MESSAGE_ALREADY_UPDATED: "Outra atualização chegou primeiro: o componente que abriu esta interação já não está acionável. É o que acontece quando dois cliques entram juntos e o seu App desabilita o botão. Releia o estado antes de tentar de novo.",
    INVALID_INPUT: "O corpo não passou na validação. O campo está no corpo da recusa.",
    INVALID_TEXT: "Um campo de texto tem caractere que ele não aceita. O corpo traz `details` com o campo, o ponto de código e a posição — troque aquele caractere e reenvie.",
    PAYLOAD_TOO_LARGE: "O corpo do pedido passou do teto de bytes daquela porta. Repetir não adianta: mande menos de uma vez — menos anexos, texto mais curto, ou o lote partido em dois.",
    INVALID_IMAGE: "O arquivo não é uma imagem que o Trivo aceite.",
    EMOJI_NOT_FOUND: "Esse emoji foi apagado, é de outra casa ou está fora do alcance de quem o citou. A mesma recusa vale para os três, de propósito: o id público não autoriza nada.",
    EMOJI_LIMIT_EXCEEDED: "A casa chegou ao teto de emojis. Quem conserta é o servidor, apagando um antes de subir outro.",
    STICKER_NOT_FOUND: "Essa figurinha foi apagada ou é de outra casa.",
    STICKER_LIMIT_EXCEEDED: "A casa chegou ao teto de figurinhas. Apagar uma libera a vaga na hora.",
    PIN_LIMIT_EXCEEDED: "A conversa chegou ao teto de mensagens fixadas. Desafixar uma libera a vaga na hora.",
    APP_MEDIA_LIMIT_EXCEEDED: "O App chegou ao teto de ícones DURÁVEIS neste servidor. Imagem de cartão não conta — ela morre com a mensagem. Reaproveite a chave de um ícone que você já subiu.",
    DEVICE_NOT_FOUND: "Esse aparelho de cifra não existe mais. Registre a chave pública de novo com voice.register() antes de entrar na sala.",
    DEVICE_LIMIT_REACHED: "O App já tem dois aparelhos de cifra ativos. Revogue o antigo depois de subir o processo novo.",
    APP_VOICE_NOT_ALLOWED: "A casa não ligou \"Este App pode entrar em chamadas\" para você. Quem liga é alguém de lá, com gerenciar_apps, na área de Apps do servidor.",
    VOICE_ROOM_FULL: "Essa sala está lotada. Tente de novo quando alguém sair.",
    APP_VOICE_LIMIT_EXCEEDED: "A sala já está com o número máximo de Apps ao mesmo tempo. Espere outro bot sair, ou peça mais capacidade a quem cuida da casa.",
    CANNOT_TARGET_SELF: "O App não pode fazer isso consigo mesmo.",
    BASE_ROLE_IMMUTABLE: "O cargo base do servidor não se apaga nem se move.",
    APP_ROLE_IMMUTABLE: "O cargo automático de uma instalação não se apaga. Editar continua valendo.",
    SCOPE_NOT_REQUESTED: "O App precisa declarar esse escopo no portal antes de um servidor autorizá-lo.",
    ADMIN_CONFIRMATION_REQUIRED: "Autorizar `administrador` exige o gesto separado de quem instala.",
    NAME_MISMATCH: "O nome digitado não confere com o que a confirmação pede.",
    TEXT_BLOCKED: "A moderação do servidor barrou esse texto.",
    CHANNEL_LIMIT_EXCEEDED: "O servidor chegou ao teto de canais.",
    ROLE_LIMIT_EXCEEDED: "O servidor chegou ao teto de cargos.",
    CATEGORY_LIMIT_EXCEEDED: "O servidor chegou ao teto de categorias.",
    STORAGE_LIMIT_EXCEEDED: "O espaço guardado acabou — o da conta ou o do servidor. Repetir não adianta: só apagar mensagem com imagem devolve espaço.",
    FOLLOWUP_LIMIT_EXCEEDED: "São cinco seguimentos por interação. Junte o resto numa mensagem só.",
    COMMAND_LIMIT_EXCEEDED: "O teto de comandos foi atingido. Apague os que não usa antes de registrar outro.",
    ENDPOINT_REJECTED: "O seu endpoint respondeu, e a resposta não fecha. Confira a verificação de assinatura.",
    ENDPOINT_UNREACHABLE: "O Trivo não alcançou o seu endpoint. Ele precisa ser público, em HTTPS na porta 443.",
    EMPTY_INTENTS: "Lista de intents vazia. Omita `intents` para receber o conjunto padrão.",
    UNKNOWN_INTENT: "Essa família de intent não existe. `validIntents` traz as que valem.",
    RATE_LIMIT_EXCEEDED: "Você chegou ao teto de ritmo. O SDK já espera pelo prazo curto; para o longo, espere `retryAfterSeconds`.",
    INTERNAL_ERROR: "Falha nossa. Tentar de novo costuma resolver.",
    SERVICE_UNAVAILABLE: "O Trivo está indisponível agora. O SDK repete sozinho.",
    UNDER_MAINTENANCE: "O Trivo está em manutenção. Volte em alguns minutos.",
};
/**
 * Os status em que repetir é a resposta certa — a mesma régua que o transporte
 * já aplica sozinho, publicada para quem escreve a própria fila de retentativa
 * por cima do SDK.
 *
 * `0` é a falha de REDE (não houve resposta). Ela é retentável do ponto de
 * vista do transporte e mesmo assim o SDK só a repete em método idempotente:
 * um POST que expirou pode ter escrito.
 */
const STATUS_QUE_PEDEM_ESPERA = new Set([0, 429, 500, 502, 503, 504]);
export class TrivoError extends Error {
    name = "TrivoError";
    code;
    status;
    retryAfterSeconds;
    body;
    constructor(message, details) {
        super(message, details.cause === undefined ? undefined : { cause: details.cause });
        this.code = details.code;
        this.status = details.status;
        this.retryAfterSeconds = details.retryAfterSeconds;
        this.body = details.body;
    }
    /**
     * O açúcar que evita a comparação torta. `erro.is("MISSING_PERMISSION")` lê
     * melhor do que `erro.code === "MISSING_PERMISSION"` numa cadeia de `else if`,
     * e aceita uma lista para o caso comum de tratar dois códigos igual.
     */
    is(...codes) {
        return this.code !== null && codes.includes(this.code);
    }
    /**
     * O QUE FAZER — uma frase de orientação, quando o código tem uma.
     *
     * `null` para recusa sem contrato do Trivo (proxy no meio, rede) e para
     * código que este SDK ainda não conhece. Ela é texto, e nenhuma decisão do
     * seu código deve depender dela: quem ramifica ramifica em `code`.
     */
    get hint() {
        if (this.code === null)
            return null;
        return ACOES_SUGERIDAS[this.code] ?? null;
    }
    /**
     * Repetir esta chamada tem chance de dar certo sem ninguém mexer em nada?
     *
     * É a mesma régua que o transporte cumpre sozinho, publicada para quem
     * escreve fila própria por cima do SDK. `MISSING_PERMISSION` é `false`
     * porque só um humano no servidor conserta; `RATE_LIMIT_EXCEEDED` é `true`
     * porque o tempo conserta.
     */
    get retriable() {
        return STATUS_QUE_PEDEM_ESPERA.has(this.status);
    }
    /**
     * A revisão que o servidor tem AGORA, quando a recusa foi `STALE_REVISION`.
     *
     * Ela existe para quem for reenviar decidir o que fazer — e não para o SDK
     * reenviar sozinho: a revisão é controle de concorrência otimista, e repetir
     * a mutação com a revisão nova é exatamente sobrescrever cegamente a mudança
     * de outra pessoa, que é o que a revisão existe para impedir.
     */
    get currentRevision() {
        const corpo = this.body;
        if (typeof corpo !== "object" || corpo === null)
            return null;
        const valor = corpo.currentRevision;
        return typeof valor === "string" ? valor : null;
    }
    /**
     * ONDE o texto foi recusado, quando a recusa foi `INVALID_TEXT`.
     *
     * `field` é o caminho na grafia que você digitou
     * (`components[0].fields[2].value`), `codePoint` é a grafia Unicode do
     * caractere (`U+0000`) e `position` é o índice dele contando PONTOS DE
     * CÓDIGO a partir do zero — não unidades UTF-16, para um emoji antes do erro
     * não deslocar a conta em dois.
     *
     * Acessor, e não campo do construtor, pela mesma razão de `currentRevision`:
     * é extra de UMA recusa, e um campo sempre `null` em todas as outras seria
     * ruído em cada erro que quem integra inspeciona.
     */
    get textIssue() {
        const corpo = this.body;
        if (typeof corpo !== "object" || corpo === null)
            return null;
        const detalhe = corpo.details;
        if (typeof detalhe !== "object" || detalhe === null)
            return null;
        const { field, codePoint, position } = detalhe;
        if (typeof field !== "string" || typeof codePoint !== "string")
            return null;
        if (typeof position !== "number")
            return null;
        return { field, codePoint, position };
    }
    /**
     * O INSTANTE da liberação do balde (ISO-8601), quando a recusa foi
     * `RATE_LIMIT_EXCEEDED` e o servidor o conhecia.
     *
     * Ele é acessor, e não campo do construtor, pela mesma razão que
     * `currentRevision`: é extra de UMA recusa, e um campo sempre `undefined` em
     * todas as outras seria ruído em cada erro que quem integra inspeciona.
     *
     * `null` também quando o balde NÃO sabe a hora — `consumirLimite` responde
     * sim/não sobre uma janela fixa e não guarda o instante. Nesses casos o que
     * existe é `retryAfterSeconds`, e é por ele que se espera.
     */
    get resetAt() {
        const corpo = this.body;
        if (typeof corpo !== "object" || corpo === null)
            return null;
        const valor = corpo.resetAt;
        return typeof valor === "string" ? valor : null;
    }
}
/** O corpo de erro do Trivo, lido sem confiar em nada. */
export function lerCorpoDeErro(corpo) {
    if (typeof corpo !== "object" || corpo === null)
        return { code: null, message: null };
    const lido = corpo;
    const message = typeof lido.message === "string"
        ? lido.message
        : typeof lido.erro === "string"
            ? lido.erro
            : null;
    return { code: typeof lido.code === "string" ? lido.code : null, message };
}
