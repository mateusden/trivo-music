export type QuadroDeAudio = {
    data: Int16Array;
    sampleRate: number;
    channels: number;
    samplesPerChannel: number;
};
export type ParticipanteRemoto = {
    identity: string;
    name?: string | undefined;
};
/**
 * A sala do LiveKit, vista pelo SDK (protocolo de chave v2).
 *
 * Cada época da sala mora num índice do anel (`epoca % 16`), e o quadro
 * carrega o índice: `instalarChave` só faz DECIFRAR aquela época, e
 * `enviarComIndice` troca o índice com que o bot CIFRA. A chave anterior não
 * some quando a próxima chega; quem a expira é o SDK, depois da sobreposição.
 *
 * `instalarChave` encosta em algo que o `@livekit/rtc-node` 1.0.0 não expõe:
 * `Room.e2eeManager.keyProvider` é `private` no `.d.ts` (e campo comum em tempo
 * de execução). Não há API pública para pôr uma chave numa sala já conectada,
 * e o Trivo precisa. O acesso está NUM lugar só, com guarda em tempo de
 * execução: se o campo sumir numa versão futura, a ponte falha ALTO em vez de
 * seguir muda.
 *
 * `enviarComIndice` também contorna o pacote: o `FrameCryptor.setKeyIndex` do
 * rtc-node (1.0.0 e 1.1.0) monta o pedido sem o `trackSid`, que o núcleo nativo
 * exige, e lança "required field not set". O pedido vai direto ao núcleo, com o
 * `trackSid` de cada trilha publicada, e o índice é conferido depois.
 */
export type SalaDeVozDoLiveKit = {
    conectar(pedido: {
        url: string;
        token: string;
    }): Promise<void>;
    desconectar(): Promise<void>;
    instalarChave(indice: number, chave: Uint8Array): void;
    enviarComIndice(indice: number): void;
    /** Os dados que o SERVIDOR manda à sala (sem participante remetente), por tópico. */
    aoDadoDoServidor(ouvinte: (dados: Uint8Array, topico: string | undefined) => void): void;
    publicarAudio(fonte: {
        sampleRate: number;
        channels: number;
    }): Promise<{
        enviar(quadro: QuadroDeAudio): Promise<void>;
        encerrar(): Promise<void>;
        /**
         * Despublica a trilha e publica outra da mesma fonte. O `@livekit/rtc-node` 1.1.0 não tem `unmute` na trilha
         * local, e o servidor nunca tira o silêncio que impõe depois de uma remoção: voltar a falar é publicar de novo.
         */
        republicar(): Promise<void>;
    }>;
    /** O servidor calou a trilha deste App: uma remoção está trocando a chave da sala. */
    aoSilenciada(ouvinte: () => void): void;
    aoAudio(ouvinte: (quadro: QuadroDeAudio, de: ParticipanteRemoto) => void): void;
    aoMudarOcupacao(ouvinte: () => void): void;
    aoFalharCifra(ouvinte: (erro: Error) => void): void;
    aoDesconectar(ouvinte: () => void): void;
};
export type FabricaDeSala = () => Promise<SalaDeVozDoLiveKit>;
/** O mesmo anel do navegador (`chaveiro-por-epoca.ts` da web): 16 índices. */
export declare const TAMANHO_DO_ANEL = 16;
export declare function indiceDaEpoca(epoca: number): number;
export declare class RtcNodeAusente extends Error {
    constructor();
}
type ModuloRtc = {
    Room: new () => Record<string, unknown>;
    AudioSource: new (sampleRate: number, channels: number) => Record<string, unknown>;
    AudioStream: new (trilha: unknown) => AsyncIterable<QuadroDeAudio>;
    AudioFrame: new (data: Int16Array, sampleRate: number, channels: number, samplesPerChannel: number) => QuadroDeAudio;
    LocalAudioTrack: {
        createAudioTrack(nome: string, fonte: unknown): unknown;
    };
    TrackPublishOptions: new (opcoes: Record<string, unknown>) => unknown;
    TrackSource: Record<string, number>;
    RoomEvent: Record<string, string>;
    /** O `@livekit/rtc-ffi-bindings` que o PRÓPRIO rtc-node carrega (ver `enviarComIndice`). */
    nucleo: {
        livekitFfiRequest(pedido: Uint8Array): Uint8Array;
        FfiRequest: new (campos: unknown) => {
            toBinary(): Uint8Array;
        };
        E2eeRequest: new (campos: unknown) => unknown;
        FrameCryptorSetKeyIndexRequest: new (campos: unknown) => unknown;
    };
};
/** O `import()` de verdade, num lugar só para o dente poder trocá-lo. */
export declare function carregarRtcNode(): Promise<ModuloRtc>;
/**
 * A sala real, sobre o `@livekit/rtc-node`.
 *
 * Tudo o que este adaptador esconde é feio de propósito: o `as` do key
 * provider, o laço do `AudioStream`, a diferença entre `e2ee` (obsoleto) e
 * `encryption` (o campo atual, que também cifra o canal de dados). Quem
 * escreve o bot não deveria ver nada disso.
 */
export declare function salaRealDoLiveKit(carregar?: () => Promise<ModuloRtc>): Promise<SalaDeVozDoLiveKit>;
export {};
