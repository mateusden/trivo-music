import { TrivoError } from "../erros.js";
import { dormir } from "../espera.js";
import { abrirChaveDaSala, chaveDeMidiaEmBytes, gerarParDeAparelho, RotationNotCompleted, SemChaveDaSala, UnopenableRoomKey, } from "./chave.js";
import { lerSinalDaCifra, REQUIRED_ROTATION_MS, signalReadGate, TOPICO_DA_CIFRA, VERSAO_DO_PROTOCOLO_DE_CHAVE, } from "../_core/chamadas/protocolo-de-chave.js";
import { indiceDaEpoca, salaRealDoLiveKit, } from "./rtc.js";
/** Quanto a época anterior ainda abre depois da troca de envio (a mesma da web). */
const SOBREPOSICAO_MS = 4_000;
const SOBREPOSICAO_NA_REMOCAO_MS = 1_500;
const RELEITURA_PERIODICA_MS = 30_000;
const RECUOS_MS = [1_000, 2_000, 4_000, 8_000, 15_000];
/** How long the read at the deadline waits for the Trivo before the App leaves anyway. */
const LAST_READ_MS = 500;
export class AppVoice {
    transporte;
    par = null;
    sessao = null;
    ouvintesDeAudio = new Set();
    ouvintesDeErro = new Set();
    prazoDaChave;
    fabrica;
    constructor(transporte, opcoes = {}) {
        this.transporte = transporte;
        this.prazoDaChave = opcoes.keyTimeoutMs ?? 30_000;
        this.fabrica = opcoes.roomFactory ?? salaRealDoLiveKit;
    }
    get state() {
        if (!this.sessao)
            return "idle";
        return this.sessao.envio === null ? "waiting_key" : "live";
    }
    /** Onde o App está agora, ou `null`. */
    get channel() {
        return this.sessao?.alvo ?? null;
    }
    /** A impressão digital do aparelho deste processo, depois do registro. */
    get deviceFingerprint() {
        return this.par?.fingerprint ?? null;
    }
    /**
     * Registra a chave pública deste processo no Trivo.
     *
     * Chamado sozinho por `join()`. Fica público porque um bot que sobe e só
     * entra em voz mais tarde pode querer falhar cedo — descobrir na hora da
     * partida que as duas vagas de aparelho estão ocupadas é descobrir tarde.
     */
    async register() {
        if (!this.par)
            this.par = await gerarParDeAparelho();
        await this.transporte.pedir({
            method: "PUT",
            path: "/api/apps/me/aparelho",
            body: { publicKey: this.par.publicaJwk },
        });
        return this.par.fingerprint;
    }
    /** Revoga um aparelho deste App. Sem argumento, o deste processo. */
    async unregister(fingerprint) {
        const alvo = fingerprint ?? this.par?.fingerprint;
        if (!alvo)
            return;
        await this.transporte.pedir({
            method: "DELETE",
            path: "/api/apps/me/aparelho",
            body: { fingerprint: alvo },
        });
    }
    /**
     * Entra numa sala de voz.
     *
     * Resolve quando o App está CONECTADO E COM A CHAVE — nunca antes. Uma
     * resolução no `connect` seria a mentira mais cara deste módulo: quem
     * escreveu o bot chamaria `speak()` na linha seguinte, publicaria com a
     * chave errada e não veria erro nenhum.
     */
    async join(alvo) {
        if (this.sessao)
            await this.leave();
        await this.register();
        const ingresso = await this.transporte.pedir({
            method: "POST",
            path: "/api/apps/me/voz/ingresso",
            // A versão do protocolo de chave: um SDK que não a diz é recusado, e é
            // isso que impede uma sala com bots falando outra cifra.
            body: { serverId: alvo.serverId, channelId: alvo.channelId, protocol: VERSAO_DO_PROTOCOLO_DE_CHAVE },
        });
        // O campo vem do servidor e hoje é sempre `true`. A guarda existe para o
        // dia em que ele não for: um App que entrasse numa sala em claro por
        // decisão do servidor estaria numa sala em claro, e isso precisa passar
        // por uma decisão de produto e não por uma omissão do SDK.
        if (!ingresso.encryptionRequired) {
            throw new Error("o Trivo respondeu que esta sala não exige cifra; o App não entra assim");
        }
        const sala = await this.fabrica();
        const sessao = {
            alvo,
            sala,
            instaladas: new Set(),
            retidas: new Map(),
            confirmadas: new Set(),
            proofs: new Map(),
            refused: new Set(),
            envio: null,
            publicacao: null,
            pausa: null,
            ultimoAviso: 0,
            piso: 0,
            prazoDaPausa: null,
            silenciada: false,
            keySession: null,
            ultimaVigente: 0,
            podeFalar: ingresso.canPublishAudio,
            recuo: 0,
            relogios: new Set(),
            periodico: null,
            emVoo: null,
            deNovo: false,
            signalGate: signalReadGate(),
            signalReadWaiting: false,
        };
        this.sessao = sessao;
        sala.aoFalharCifra(() => {
            // No protocolo v2 um quadro que não abre é, quase sempre, uma época que
            // chegou antes do aviso: reler resolve. Sair (a v1) derrubava o bot a
            // cada rotação da sala.
            this.readOnSignal(sessao);
        });
        sala.aoDesconectar(() => {
            if (this.sessao === sessao)
                this.encerrarSessao(sessao);
        });
        sala.aoAudio((quadro, de) => {
            // Enquanto não há chave, o que chega é ruído — entregá-lo a quem escreveu
            // o bot seria entregar lixo com cara de conversa.
            if (sessao.instaladas.size === 0)
                return;
            for (const ouvinte of this.ouvintesDeAudio)
                ouvinte(quadro, de);
        });
        sala.aoMudarOcupacao(() => {
            // Alguém entrou ou saiu: a época pode ter girado. Reler é barato e não
            // reler é falar sozinho.
            void this.reconciliarChave().catch(() => undefined);
        });
        sala.aoDadoDoServidor((dados, topico) => {
            // O aviso do Trivo pelo LiveKit ("releia a chave"). Ele nunca carrega a
            // chave; a verdade vem da rota autenticada.
            const sinal = topico === TOPICO_DA_CIFRA ? lerSinalDaCifra(dados) : null;
            if (sinal) {
                // `above`: a época que a troca precisa superar. Quem já envia além dela guarda um reenvio que a troca
                // ultrapassou e só relê; sem o campo (réplica antiga) vale como sempre.
                let urgent = false;
                if (sinal.tipo === "girar" && (sinal.above === undefined || sessao.envio === null || sessao.envio <= sinal.above)) {
                    this.suspeitar(sessao);
                    urgent = true;
                }
                if (urgent || this.bringsNews(sessao, sinal))
                    void this.reconciliarChave().catch(() => undefined);
                else
                    this.readOnSignal(sessao);
            }
        });
        sala.aoSilenciada(() => {
            sessao.silenciada = true;
            this.suspeitar(sessao);
        });
        await sala.conectar({ url: ingresso.url, token: ingresso.token });
        sessao.periodico = setInterval(() => void this.reconciliarChave().catch(() => undefined), RELEITURA_PERIODICA_MS);
        try {
            await this.esperarChave();
        }
        catch (erro) {
            await this.leave();
            throw erro;
        }
    }
    async leave() {
        const sessao = this.sessao;
        if (!sessao)
            return;
        this.encerrarSessao(sessao);
        await sessao.publicacao?.encerrar().catch(() => undefined);
        await sessao.sala.desconectar().catch(() => undefined);
    }
    /**
     * Avisa quando o App sai sozinho porque a sala não trocou a chave a tempo depois de uma remoção, ou reiniciou a
     * sessão de chaves. O App não cria época: só sai, e entra de novo quando quiser. Devolve o cancelamento.
     */
    onError(ouvinte) {
        this.ouvintesDeErro.add(ouvinte);
        return () => this.ouvintesDeErro.delete(ouvinte);
    }
    /** Recebe os quadros de áudio de quem fala na sala. Devolve o cancelamento. */
    onAudio(ouvinte) {
        this.ouvintesDeAudio.add(ouvinte);
        return () => this.ouvintesDeAudio.delete(ouvinte);
    }
    /**
     * Publica áudio na sala.
     *
     * A fonte é um iterável assíncrono de quadros PCM 16 bits — o que um
     * decodificador de MP3, um sintetizador de fala ou um gerador de tom
     * produzem. O SDK não decodifica nada: escolher o decodificador é do bot, e
     * embutir um no pacote seria carregar um codec para todo mundo por causa dos
     * bots de música.
     *
     * Recusa sem chave, e a recusa é o ponto.
     */
    async speak(fonte, opcoes = {}) {
        const sessao = this.sessao;
        if (!sessao)
            throw new Error("o App não está numa sala de voz");
        if (sessao.envio === null) {
            throw new Error("o App ainda não tem a chave desta sala; publicar agora seria falar em claro");
        }
        if (!sessao.podeFalar) {
            throw new Error("este canal não dá permissão de falar a este App");
        }
        sessao.publicacao ??= await sessao.sala.publicarAudio({
            sampleRate: opcoes.sampleRate ?? 48_000,
            channels: opcoes.channels ?? 1,
        });
        for await (const quadro of fonte) {
            if (this.sessao !== sessao)
                return;
            // Na pausa depois de uma remoção o que se diz se perde: a trilha está calada e a chave de envio saiu do anel.
            if (sessao.envio === null)
                continue;
            await sessao.publicacao.enviar(quadro);
        }
    }
    // -------------------------------------------------------------------------
    async esperarChave() {
        const limite = Date.now() + this.prazoDaChave;
        // O passo cresce até dois segundos: a entrega normal chega no primeiro
        // laço (a reconciliação de quem está na sala dispara no evento de
        // ocupação), e uma sala vazia não fica sendo perguntada trinta vezes.
        let passo = 250;
        for (;;) {
            if (await this.reconciliarChave())
                return;
            if (Date.now() >= limite) {
                throw new SemChaveDaSala("ninguém selou a chave desta sala para o App dentro do prazo. " +
                    "Numa sala vazia isso é esperado: quem entrega a chave é quem já está lá dentro.");
            }
            await new Promise((pronto) => setTimeout(pronto, passo));
            passo = Math.min(passo * 2, 2_000);
        }
    }
    encerrarSessao(sessao) {
        if (this.sessao === sessao)
            this.sessao = null;
        for (const relogio of sessao.relogios)
            clearTimeout(relogio);
        sessao.relogios.clear();
        if (sessao.periodico !== null)
            clearInterval(sessao.periodico);
        if (sessao.prazoDaPausa !== null)
            clearTimeout(sessao.prazoDaPausa);
        sessao.prazoDaPausa = null;
    }
    // -------------------------------------------------------------------------
    // A FALHA FECHADA DEPOIS DE UMA REMOÇÃO — o mesmo desenho da web, sem criar época.
    // -------------------------------------------------------------------------
    /** Um silêncio imposto pelo servidor ou o sinal `girar`: pausa já, e a leitura que segue confirma ou desfaz. */
    suspeitar(sessao) {
        if (this.sessao !== sessao)
            return;
        sessao.ultimoAviso = Date.now();
        if (sessao.pausa)
            return;
        const maior = Math.max(sessao.ultimaVigente, sessao.envio ?? 0, ...sessao.instaladas, ...sessao.retidas.keys());
        this.pausar(sessao, maior, Date.now() + REQUIRED_ROTATION_MS, false);
        void this.reconciliarChave().catch(() => undefined);
    }
    /**
     * The signal names an epoch this App has not read, an envelope of an epoch it does not hold, or a send epoch above its own:
     * it has something to give, and an App that waits for it hears nothing. Only the Trivo's own events make one (a creation, a
     * delivery, a release), so the loop of a member does not, and the pace is for what repeats what the App already has.
     */
    bringsNews(sessao, { tipo, epoca }) {
        if (epoca === undefined)
            return false;
        if (tipo === "epoca")
            return epoca > sessao.ultimaVigente;
        if (tipo === "entrega")
            return !sessao.instaladas.has(epoca) && !sessao.retidas.has(epoca);
        return tipo === "envio" && (sessao.envio === null || epoca > sessao.envio);
    }
    /**
     * A signal asks for a read, and what a member does can send any number of them, while the bucket is per App. They start
     * reads at the pace of `signalGate`; the ones past it wait and become a single read, and the ones that arrive during a
     * pass that already owes another after itself are covered by it.
     */
    readOnSignal(sessao) {
        if (sessao.signalReadWaiting || (sessao.emVoo !== null && sessao.deNovo))
            return;
        const start = () => {
            sessao.signalReadWaiting = false;
            sessao.signalGate.take(Date.now());
            void this.reconciliarChave().catch(() => undefined);
        };
        const wait = sessao.signalGate.wait(Date.now());
        if (wait > 0) {
            sessao.signalReadWaiting = true;
            this.agendar(sessao, wait, start);
        }
        else
            start();
    }
    pausar(sessao, above, until, confirmed) {
        const antes = sessao.pausa;
        sessao.pausa = { above, until, confirmed: confirmed || antes?.confirmed === true };
        sessao.piso = above + 1;
        // Sem época de envio até a troca: a de antes é a que o removido conhece.
        sessao.envio = null;
        this.expirar(sessao, [...sessao.instaladas, ...sessao.retidas.keys()].filter((cada) => cada <= above));
        // O prazo corre uma vez por pausa, e de novo quando o Trivo confirma o que era só suspeita: rearmá-lo a cada
        // leitura, depois de vencido, faria cada leitura do prazo disparar outra.
        if (!antes || (confirmed && !antes.confirmed)) {
            if (sessao.prazoDaPausa !== null)
                clearTimeout(sessao.prazoDaPausa);
            sessao.prazoDaPausa = setTimeout(() => void this.aoPrazo(sessao), Math.max(0, until - Date.now()));
        }
    }
    /** Uma releitura; se a troca ainda não veio, o App sai em vez de seguir na chave antiga. */
    async aoPrazo(sessao) {
        sessao.prazoDaPausa = null;
        if (this.sessao !== sessao)
            return;
        // Bounded and never rejected: with the Trivo stalled or failing, the deadline holds without it.
        await Promise.race([this.reconciliarChave().catch(() => false), dormir(LAST_READ_MS)]);
        if (this.sessao !== sessao || !sessao.pausa)
            return;
        if (Date.now() < sessao.pausa.until) {
            sessao.prazoDaPausa = setTimeout(() => void this.aoPrazo(sessao), sessao.pausa.until - Date.now());
            return;
        }
        await this.sairPorRotacao(sessao);
    }
    async sairPorRotacao(sessao) {
        if (this.sessao !== sessao)
            return;
        await this.leave();
        const erro = new RotationNotCompleted();
        for (const ouvinte of [...this.ouvintesDeErro])
            ouvinte(erro);
    }
    /**
     * Tira a pausa e, se o servidor calou a trilha, publica outra (o rtc-node não tem `unmute` local). Com `desfazer` a
     * suspeita era falsa: o piso cai e a época de envio volta na próxima leitura; sem ele a troca chegou e o piso fica.
     */
    async sairDaPausa(sessao, desfazer) {
        sessao.pausa = null;
        if (sessao.prazoDaPausa !== null)
            clearTimeout(sessao.prazoDaPausa);
        sessao.prazoDaPausa = null;
        if (desfazer) {
            sessao.piso = 0;
            sessao.deNovo = true;
        }
        if (!sessao.silenciada)
            return;
        sessao.silenciada = false;
        await sessao.publicacao?.republicar().catch(() => undefined);
    }
    agendar(sessao, ms, gesto) {
        const relogio = setTimeout(() => {
            sessao.relogios.delete(relogio);
            if (this.sessao === sessao)
                gesto();
        }, Math.max(0, ms));
        sessao.relogios.add(relogio);
    }
    /**
     * Lê a época vigente, instala o que falta, confirma e troca o envio quando
     * a sala liberou. Uma passada de cada vez: um pedido no meio vira mais uma
     * passada no fim. `true` = o bot tem época de envio.
     */
    reconciliarChave() {
        const sessao = this.sessao;
        if (!sessao)
            return Promise.resolve(false);
        if (sessao.emVoo) {
            sessao.deNovo = true;
            return sessao.emVoo;
        }
        sessao.emVoo = (async () => {
            do {
                sessao.deNovo = false;
                await this.passo(sessao);
            } while (sessao.deNovo && this.sessao === sessao);
            return sessao.envio !== null;
        })().finally(() => {
            sessao.emVoo = null;
        });
        return sessao.emVoo;
    }
    async passo(sessao) {
        const par = this.par;
        if (!par)
            return;
        let resposta;
        const saiuEm = Date.now();
        try {
            resposta = await this.transporte.pedir({
                method: "GET",
                path: "/api/apps/me/voz/e2ee",
                query: { serverId: sessao.alvo.serverId, channelId: sessao.alvo.channelId },
            });
        }
        catch (erro) {
            // Um 403 aqui é a casa tendo desligado a voz do App no meio da sessão: a
            // conexão vai cair na revalidação do Trivo de qualquer jeito, e insistir
            // só gastaria o balde. O resto (rede, 5xx, 429) tenta de novo com recuo.
            if (erro instanceof TrivoError && erro.status === 403) {
                await this.leave();
                return;
            }
            const espera = RECUOS_MS[Math.min(sessao.recuo, RECUOS_MS.length - 1)];
            sessao.recuo += 1;
            this.agendar(sessao, espera, () => void this.reconciliarChave().catch(() => undefined));
            return;
        }
        sessao.recuo = 0;
        // O número mudar no meio da sessão é o reinício das chaves da sala: as épocas deste App já foram aposentadas.
        if (resposta.keySession !== undefined) {
            if (sessao.keySession === null)
                sessao.keySession = resposta.keySession;
            else if (resposta.keySession !== sessao.keySession) {
                await this.sairPorRotacao(sessao);
                return;
            }
        }
        const epoca = resposta.epoch;
        if (!epoca)
            return;
        sessao.ultimaVigente = Math.max(sessao.ultimaVigente, epoca.epoch);
        const desvio = Date.parse(resposta.serverTime) - Date.now();
        // O Trivo sempre prevalece sobre um aviso: campo ausente (réplica antiga) mantém o que o App sabe, `null` desfaz a
        // suspeita, mas só se a leitura saiu depois do último aviso: uma que saiu antes dele descreve o banco de antes da remoção.
        const devida = resposta.requiredRotation;
        if (devida && (epoca.sendEpoch === null || epoca.sendEpoch <= devida.above)) {
            const ate = Date.parse(devida.until) - desvio;
            this.pausar(sessao, devida.above, Number.isNaN(ate) ? Date.now() + REQUIRED_ROTATION_MS : ate, true);
        }
        else if (devida === null && sessao.pausa && !sessao.pausa.confirmed && saiuEm >= sessao.ultimoAviso) {
            const concluida = epoca.sendEpoch !== null && epoca.sendEpoch > sessao.pausa.above;
            if (!concluida)
                await this.sairDaPausa(sessao, true);
        }
        if (epoca.epoch >= sessao.piso && !sessao.instaladas.has(epoca.epoch) && !sessao.retidas.has(epoca.epoch)) {
            const chave = await abrirChaveDaSala({
                par,
                canalPublico: sessao.alvo.channelId,
                epoca,
                remetentes: resposta.senders,
            }).catch(async (erro) => {
                // Época que este aparelho não abre: ele ainda não foi coberto (o caso
                // comum logo depois de entrar) ou a época é de antes dele. A resposta é
                // esperar a entrega; nunca seguir com a chave errada.
                if (erro instanceof SemChaveDaSala)
                    return null;
                if (erro instanceof UnopenableRoomKey) {
                    const envelope = epoca.envelopes.find((cada) => cada.fingerprint === par.fingerprint)?.envelope ?? "";
                    await this.refuseEpoch(sessao, par.fingerprint, epoca.epoch, envelope);
                    return null;
                }
                throw erro;
            });
            if (!chave)
                return;
            const bytes = chaveDeMidiaEmBytes(chave.chaveDeMidia);
            // A 16ª época acima da de envio cai no índice dela: gravar ali trocaria a chave de cifrar sem liberação.
            const noIndiceDeEnvio = sessao.envio !== null && indiceDaEpoca(chave.epoca) === indiceDaEpoca(sessao.envio);
            if (noIndiceDeEnvio && chave.epoca !== sessao.envio) {
                sessao.retidas.set(chave.epoca, bytes);
            }
            else {
                sessao.sala.instalarChave(indiceDaEpoca(chave.epoca), bytes);
                sessao.instaladas.add(chave.epoca);
            }
            sessao.proofs.set(chave.epoca, chave.proof);
        }
        if (sessao.instaladas.has(epoca.epoch) && !sessao.confirmadas.has(epoca.epoch)) {
            const confirmada = await this.transporte
                .pedir({
                method: "POST",
                path: "/api/apps/me/voz/e2ee/instalada",
                body: {
                    serverId: sessao.alvo.serverId,
                    channelId: sessao.alvo.channelId,
                    epoch: epoca.epoch,
                    fingerprint: par.fingerprint,
                    proof: sessao.proofs.get(epoca.epoch),
                },
            })
                .catch(() => null);
            if (confirmada) {
                sessao.confirmadas.add(epoca.epoch);
                if (confirmada.liberouEnvio)
                    sessao.deNovo = true;
            }
        }
        // Only the server moves the send epoch (protocol v3): an epoch past its deadline may still be
        // unreleased, and switching on the local clock would activate it. It never moves back.
        const prazo = Date.parse(epoca.sendDeadline);
        const desejada = epoca.sendEpoch;
        const retida = desejada === null ? undefined : sessao.retidas.get(desejada);
        if (desejada !== null &&
            (sessao.instaladas.has(desejada) || retida) &&
            (sessao.envio === null || desejada > sessao.envio)) {
            if (retida) {
                // A troca de envio é o único gesto que toma o índice de envio de outra época.
                sessao.sala.instalarChave(indiceDaEpoca(desejada), retida);
                sessao.instaladas.add(desejada);
                sessao.retidas.delete(desejada);
            }
            sessao.sala.enviarComIndice(indiceDaEpoca(desejada));
            sessao.envio = desejada;
            const anteriores = [...sessao.instaladas].filter((cada) => cada < desejada);
            const sobreposicao = epoca.reason === "remocao" ? SOBREPOSICAO_NA_REMOCAO_MS : SOBREPOSICAO_MS;
            this.agendar(sessao, sobreposicao, () => this.expirar(sessao, anteriores));
            if (sessao.pausa)
                await this.sairDaPausa(sessao, false);
        }
        // Pendente abaixo da vigente foi superada ou recusada: ninguém a libera mais.
        this.expirar(sessao, [...sessao.instaladas, ...sessao.retidas.keys()].filter((cada) => cada > (desejada ?? 0) && cada < epoca.epoch));
        if (desejada !== epoca.epoch && prazo > Date.now() + desvio) {
            this.agendar(sessao, prazo - (Date.now() + desvio) + 100, () => void this.reconciliarChave().catch(() => undefined));
        }
    }
    expirar(sessao, epocas) {
        for (const velha of epocas) {
            if (velha === sessao.envio)
                continue;
            sessao.instaladas.delete(velha);
            sessao.retidas.delete(velha);
            // Outra época no mesmo índice (a troca de envio tomou o dele): lixo ali apagaria a chave viva.
            if ([...sessao.instaladas].some((cada) => indiceDaEpoca(cada) === indiceDaEpoca(velha)))
                continue;
            // Expirar é pôr lixo no índice: o worker não tem "apagar chave".
            sessao.sala.instalarChave(indiceDaEpoca(velha), crypto.getRandomValues(new Uint8Array(64)));
        }
    }
    /** The authenticated refusal of an envelope that does not open; the server drops or blocks the epoch. */
    async refuseEpoch(sessao, fingerprint, epoch, envelope) {
        const key = `${epoch}:${envelope}`;
        if (sessao.refused.has(key))
            return;
        sessao.refused.add(key);
        await this.transporte
            .pedir({
            method: "POST",
            path: "/api/apps/me/voz/e2ee/instalada",
            body: { serverId: sessao.alvo.serverId, channelId: sessao.alvo.channelId, epoch, fingerprint, refused: true },
        })
            .catch(() => null);
        sessao.deNovo = true;
    }
}
