import type { Transporte } from "../rest/transporte.js";
import { RotationNotCompleted } from "./chave.js";
import { type FabricaDeSala, type ParticipanteRemoto, type QuadroDeAudio } from "./rtc.js";
export type VoiceTarget = {
    /** O id público do servidor. */
    serverId: string;
    /** O id público do canal de voz. */
    channelId: string;
};
export type VoiceState = "idle"
/** Conectado e ESPERANDO alguém selar a chave. Surdo e mudo. */
 | "waiting_key"
/** Com a chave: ouve e pode falar. */
 | "live";
export type AudioListener = (quadro: QuadroDeAudio, de: ParticipanteRemoto) => void;
/** Fires when the App leaves on its own because the room's key did not rotate after a removal. */
export type VoiceErrorListener = (erro: RotationNotCompleted) => void;
export type VoiceOptions = {
    /**
     * Quanto esperar pela chave antes de desistir e sair da sala.
     *
     * Trinta segundos é folgado para o caminho normal (a reconciliação de quem
     * está na sala roda no evento de ocupação, em menos de um segundo) e curto o
     * bastante para o bot não ficar pendurado numa sala em que ele nunca vai
     * ouvir nada — o caso da sala VAZIA, em que não há ninguém para selar.
     */
    keyTimeoutMs?: number;
    /** Só para os dentes: a sala de mentira no lugar do `@livekit/rtc-node`. */
    roomFactory?: FabricaDeSala;
};
export declare class AppVoice {
    private readonly transporte;
    private par;
    private sessao;
    private readonly ouvintesDeAudio;
    private readonly ouvintesDeErro;
    private readonly prazoDaChave;
    private readonly fabrica;
    constructor(transporte: Transporte, opcoes?: VoiceOptions);
    get state(): VoiceState;
    /** Onde o App está agora, ou `null`. */
    get channel(): VoiceTarget | null;
    /** A impressão digital do aparelho deste processo, depois do registro. */
    get deviceFingerprint(): string | null;
    /**
     * Registra a chave pública deste processo no Trivo.
     *
     * Chamado sozinho por `join()`. Fica público porque um bot que sobe e só
     * entra em voz mais tarde pode querer falhar cedo — descobrir na hora da
     * partida que as duas vagas de aparelho estão ocupadas é descobrir tarde.
     */
    register(): Promise<string>;
    /** Revoga um aparelho deste App. Sem argumento, o deste processo. */
    unregister(fingerprint?: string): Promise<void>;
    /**
     * Entra numa sala de voz.
     *
     * Resolve quando o App está CONECTADO E COM A CHAVE — nunca antes. Uma
     * resolução no `connect` seria a mentira mais cara deste módulo: quem
     * escreveu o bot chamaria `speak()` na linha seguinte, publicaria com a
     * chave errada e não veria erro nenhum.
     */
    join(alvo: VoiceTarget): Promise<void>;
    leave(): Promise<void>;
    /**
     * Avisa quando o App sai sozinho porque a sala não trocou a chave a tempo depois de uma remoção, ou reiniciou a
     * sessão de chaves. O App não cria época: só sai, e entra de novo quando quiser. Devolve o cancelamento.
     */
    onError(ouvinte: VoiceErrorListener): () => void;
    /** Recebe os quadros de áudio de quem fala na sala. Devolve o cancelamento. */
    onAudio(ouvinte: AudioListener): () => void;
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
    speak(fonte: AsyncIterable<QuadroDeAudio>, opcoes?: {
        sampleRate?: number;
        channels?: number;
    }): Promise<void>;
    private esperarChave;
    private encerrarSessao;
    /** Um silêncio imposto pelo servidor ou o sinal `girar`: pausa já, e a leitura que segue confirma ou desfaz. */
    private suspeitar;
    /**
     * The signal names an epoch this App has not read, an envelope of an epoch it does not hold, or a send epoch above its own:
     * it has something to give, and an App that waits for it hears nothing. Only the Trivo's own events make one (a creation, a
     * delivery, a release), so the loop of a member does not, and the pace is for what repeats what the App already has.
     */
    private bringsNews;
    /**
     * A signal asks for a read, and what a member does can send any number of them, while the bucket is per App. They start
     * reads at the pace of `signalGate`; the ones past it wait and become a single read, and the ones that arrive during a
     * pass that already owes another after itself are covered by it.
     */
    private readOnSignal;
    private pausar;
    /** Uma releitura; se a troca ainda não veio, o App sai em vez de seguir na chave antiga. */
    private aoPrazo;
    private sairPorRotacao;
    /**
     * Tira a pausa e, se o servidor calou a trilha, publica outra (o rtc-node não tem `unmute` local). Com `desfazer` a
     * suspeita era falsa: o piso cai e a época de envio volta na próxima leitura; sem ele a troca chegou e o piso fica.
     */
    private sairDaPausa;
    private agendar;
    /**
     * Lê a época vigente, instala o que falta, confirma e troca o envio quando
     * a sala liberou. Uma passada de cada vez: um pedido no meio vira mais uma
     * passada no fim. `true` = o bot tem época de envio.
     */
    private reconciliarChave;
    private passo;
    private expirar;
    /** The authenticated refusal of an envelope that does not open; the server drops or blocks the epoch. */
    private refuseEpoch;
}
