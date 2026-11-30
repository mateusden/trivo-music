import { createRequire } from "node:module";
/** O mesmo anel do navegador (`chaveiro-por-epoca.ts` da web): 16 índices. */
export const TAMANHO_DO_ANEL = 16;
export function indiceDaEpoca(epoca) {
    return ((epoca % TAMANHO_DO_ANEL) + TAMANHO_DO_ANEL) % TAMANHO_DO_ANEL;
}
export class RtcNodeAusente extends Error {
    constructor() {
        super("Para um App entrar em voz é preciso instalar @livekit/rtc-node no projeto dele " +
            "(npm i @livekit/rtc-node). Ele traz binário nativo e não vem no pacote do SDK; " +
            "não há build musl, então imagem Alpine não serve.");
        this.name = "RtcNodeAusente";
    }
}
let moduloCarregado = null;
/** O `import()` de verdade, num lugar só para o dente poder trocá-lo. */
export async function carregarRtcNode() {
    if (moduloCarregado)
        return moduloCarregado;
    try {
        // O especificador é montado para o empacotador de quem integra não tentar
        // resolver um pacote opcional em tempo de build — é o mesmo motivo pelo
        // qual ele não está em `dependencies`.
        const nome = "@livekit/rtc-node";
        const rtc = (await import(/* @vite-ignore */ nome));
        // Resolvido A PARTIR do rtc-node: outra cópia do pacote carregaria outro
        // binário nativo, e o identificador da sala não valeria lá.
        const doRtc = createRequire(createRequire(import.meta.url).resolve(nome));
        moduloCarregado = { ...rtc, nucleo: doRtc("@livekit/rtc-ffi-bindings") };
        return moduloCarregado;
    }
    catch {
        throw new RtcNodeAusente();
    }
}
/**
 * A sala real, sobre o `@livekit/rtc-node`.
 *
 * Tudo o que este adaptador esconde é feio de propósito: o `as` do key
 * provider, o laço do `AudioStream`, a diferença entre `e2ee` (obsoleto) e
 * `encryption` (o campo atual, que também cifra o canal de dados). Quem
 * escreve o bot não deveria ver nada disso.
 */
export async function salaRealDoLiveKit(carregar = carregarRtcNode) {
    const rtc = await carregar();
    const sala = new rtc.Room();
    const fontes = [];
    const trilhasLocais = [];
    let indiceDeEnvio = null;
    /** O índice de envio vale para as trilhas LOCAIS publicadas até agora. */
    const aplicarIndiceDeEnvio = () => {
        if (indiceDeEnvio === null || trilhasLocais.length === 0)
            return;
        const gerente = sala.e2eeManager;
        const eu = sala.localParticipant?.identity;
        const { nucleo } = rtc;
        for (const trackSid of trilhasLocais) {
            nucleo.livekitFfiRequest(new nucleo.FfiRequest({
                message: {
                    case: "e2ee",
                    value: new nucleo.E2eeRequest({
                        roomHandle: gerente.roomHandle,
                        message: {
                            case: "cryptorSetKeyIndex",
                            value: new nucleo.FrameCryptorSetKeyIndexRequest({
                                participantIdentity: eu,
                                trackSid,
                                keyIndex: indiceDeEnvio,
                            }),
                        },
                    }),
                },
            }).toBinary());
        }
        // O núcleo não responde erro quando não acha o cifrador; ler de volta é o
        // único jeito de não cifrar num índice que ninguém mais tem.
        const fora = gerente
            .frameCryptors()
            .some((cada) => cada.participantIdentity === eu && cada.keyIndex !== indiceDeEnvio);
        if (fora) {
            throw new Error("O @livekit/rtc-node não trocou a chave de envio da trilha do App, e o áudio sairia com uma chave que ninguém na sala tem. " +
                "O SDK funciona com o @livekit/rtc-node 1.0.0 e 1.1.0; confira a versão instalada no seu projeto.");
        }
    };
    return {
        async conectar({ url, token }) {
            // ====================================================================
            // `encryption`, E NUNCA `e2ee`.
            // ====================================================================
            // Os dois campos aceitam o mesmo objeto e ligam o mesmo cifrador de
            // quadros, mas só `encryption` cifra TAMBÉM o canal de dados (N1,
            // 14/09/2026). O canal de dados do Trivo está fechado por concessão
            // (`canPublishData: false`), então hoje não há carga a proteger — e é
            // exatamente por isso que a porta se tranca agora, antes de alguém
            // passar por ela.
            //
            // `sharedKey` ALEATÓRIA na conexão. É ela que põe o provedor nativo no
            // modo de chave compartilhada; sem ela o `setSharedKey` de depois não faz
            // nada e o bot fica surdo e mudo, sem erro (medido com o rtc-node 1.1.0).
            // O bot ainda não tem a chave da sala aqui (quem a entrega é quem já está
            // lá dentro), então o índice 0 nasce com lixo que ninguém abre.
            //
            // Os dois números batem com o `ExternalE2EEKeyProvider` do navegador:
            // `ratchetWindowSize: 0` e `failureTolerance: -1`. Com o padrão do
            // rtc-node (janela 16), o bot giraria a chave sozinho ao falhar uma
            // decifragem e sairia do compasso de todo mundo.
            await sala.connect(url, token, {
                autoSubscribe: true,
                dynacast: false,
                encryption: {
                    keyProviderOptions: {
                        ratchetWindowSize: 0,
                        failureTolerance: -1,
                        keyRingSize: TAMANHO_DO_ANEL,
                        sharedKey: crypto.getRandomValues(new Uint8Array(32)),
                    },
                },
            });
        },
        async desconectar() {
            for (const fonte of fontes.splice(0))
                await fonte.encerrar().catch(() => undefined);
            await sala.disconnect();
        },
        instalarChave(indice, chave) {
            const gerente = sala.e2eeManager;
            const provedor = gerente?.keyProvider;
            if (!provedor || typeof provedor.setSharedKey !== "function") {
                throw new Error("esta versão do @livekit/rtc-node não deixa trocar a chave da sala; " +
                    "o App sairia da chamada em silêncio, então ele sai com erro");
            }
            provedor.setSharedKey(chave, indice);
        },
        enviarComIndice(indice) {
            indiceDeEnvio = indice;
            aplicarIndiceDeEnvio();
        },
        aoDadoDoServidor(ouvinte) {
            sala.on(rtc.RoomEvent.DataReceived ?? "dataReceived", ((dados, participante, _tipo, topico) => {
                if (participante === undefined)
                    ouvinte(dados, topico);
            }));
        },
        async publicarAudio({ sampleRate, channels }) {
            const fonte = new rtc.AudioSource(sampleRate, channels);
            const publicarTrilha = async () => {
                const trilha = rtc.LocalAudioTrack.createAudioTrack("trivo-app", fonte);
                return sala.localParticipant?.publishTrack(trilha, new rtc.TrackPublishOptions({ source: rtc.TrackSource.SOURCE_MICROPHONE ?? 2 }));
            };
            const publicacao = await publicarTrilha();
            let sidAtual = publicacao?.sid;
            if (sidAtual)
                trilhasLocais.push(sidAtual);
            // O cifrador da trilha nasce no índice 0: sem isto a trilha publicada
            // depois da troca sairia numa época que ninguém tem.
            aplicarIndiceDeEnvio();
            const publicada = {
                async republicar() {
                    if (sidAtual) {
                        // A fonte é da publicação e sobrevive à trilha: só a trilha calada sai.
                        await sala.localParticipant?.unpublishTrack(sidAtual, false);
                        trilhasLocais.splice(trilhasLocais.indexOf(sidAtual), 1);
                    }
                    const nova = await publicarTrilha();
                    sidAtual = nova?.sid;
                    if (sidAtual)
                        trilhasLocais.push(sidAtual);
                    aplicarIndiceDeEnvio();
                },
                async enviar(quadro) {
                    // O `captureFrame` do rtc-node só aceita o `AudioFrame` dele (lê
                    // `protoInfo()`); o quadro do bot é o formato simples da doc.
                    await fonte.captureFrame(new rtc.AudioFrame(quadro.data, quadro.sampleRate, quadro.channels, quadro.samplesPerChannel));
                },
                async encerrar() {
                    await fonte.close();
                },
            };
            fontes.push(publicada);
            return publicada;
        },
        aoAudio(ouvinte) {
            sala.on(rtc.RoomEvent.TrackSubscribed ?? "trackSubscribed", ((trilha, _publicacao, participante) => {
                void (async () => {
                    for await (const quadro of new rtc.AudioStream(trilha)) {
                        ouvinte(quadro, { identity: participante.identity, name: participante.name });
                    }
                })();
            }));
        },
        aoSilenciada(ouvinte) {
            // O rtc-node não tem silêncio local: toda trilha local calada foi o servidor.
            sala.on(rtc.RoomEvent.TrackMuted ?? "trackMuted", ((_publicacao, participante) => {
                if (participante?.identity === sala.localParticipant?.identity)
                    ouvinte();
            }));
        },
        aoMudarOcupacao(ouvinte) {
            sala.on(rtc.RoomEvent.ParticipantConnected ?? "participantConnected", ouvinte);
            sala.on(rtc.RoomEvent.ParticipantDisconnected ?? "participantDisconnected", ouvinte);
        },
        aoFalharCifra(ouvinte) {
            sala.on(rtc.RoomEvent.EncryptionError ?? "encryptionError", ouvinte);
        },
        aoDesconectar(ouvinte) {
            sala.on(rtc.RoomEvent.Disconnected ?? "disconnected", ouvinte);
        },
    };
}
