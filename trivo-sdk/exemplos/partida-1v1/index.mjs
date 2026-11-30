// Uma partida 1v1 ou 2v2, do comando ao resultado, sempre no MESMO cartão.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/partida-1v1/index.mjs
//
// O ciclo inteiro:
//
//   /criar-partida  → cartão com a fila e os botões
//   Entrar / Sair   → o MESMO cartão é redesenhado, sem mensagem nova
//   Cancelar        → só quem abriu; o cartão vira "cancelada" e os botões somem
//   fila cheia      → o App ENTRA no canal de voz, e aparece "Registrar resultado"
//   Registrar       → formulário; o envio encerra a partida e reescreve o cartão
//
// ============================================================================
// O QUE ESTE EXEMPLO ENSINA, ALÉM DO JOGO
// ============================================================================
//   * `update()` troca a mensagem que carrega o botão apertado. É o gesto do
//     painel: sem ele, cada clique viraria uma mensagem nova e o canal viraria
//     um log de quem entrou na fila;
//   * **desabilitar é melhor que remover.** O botão apagado faz a mensagem
//     remontar e a tela piscar, e quem chegou depois não vê que houve um
//     controle ali. `disabled` deixa a história legível;
//   * **dois cliques simultâneos aplicam UM.** Quando o segundo lugar é
//     preenchido, esta função desabilita "Entrar" na mesma atualização — e a
//     atualização do clique que já estava no ar encontra o botão desligado e
//     colhe `MESSAGE_ALREADY_UPDATED`. Não há trava a escrever aqui;
//   * **o estado mora no seu App**, e não na mensagem. O cartão é o desenho de
//     um estado que é seu; lê-lo de volta seria confiar no que voltou do cliente.
//
// ============================================================================
// A VOZ
// ============================================================================
// Quando a fila enche, este App ENTRA no canal de voz da partida — ouvindo e
// podendo falar, com a mídia cifrada de ponta a ponta —, e sai quando a partida
// encerra ou é cancelada.
//
// TRÊS COISAS PRECISAM ESTAR DE PÉ, e nenhuma delas é do seu código:
//
//   1. `npm i @livekit/rtc-node` no SEU projeto. O pacote traz binário nativo e
//      não vem no zip do SDK; não há build musl, então imagem Alpine não serve;
//   2. alguém da casa liga "Este App pode entrar em chamadas" na área de Apps
//      do servidor. Sem isso, `voice.join()` recusa com APP_VOICE_NOT_ALLOWED;
//   3. o canal precisa dar `entrar` (para ficar) e `falar` (para o microfone) ao
//      cargo do App, como daria a uma pessoa.
//
// E UMA QUE É DO DESENHO: o App só ouve depois que alguém da sala lhe entrega a
// chave da época. Numa sala VAZIA não há quem entregue, e `join()` desiste
// depois do prazo — por isso ele entra quando a FILA ENCHE (os jogadores já
// estão lá), e não quando a partida abre.
//
// O que este exemplo NÃO faz: tocar áudio. `voice.speak()` recebe quadros PCM,
// e escolher o decodificador (MP3, Opus, síntese de fala) é do seu bot — o SDK
// não embute codec para não cobrar isso de quem só manda mensagem.
import {
  button,
  card,
  defineCommand,
  modal,
  paragraphField,
  row,
  start,
  textField,
  TrivoError,
} from "@trivo/sdk";

const MODOS = { "1v1": 2, "2v2": 4 };

const criarPartida = defineCommand({
  type: "chat",
  name: "criar-partida",
  description: "Abre uma partida e chama gente para a fila",
  options: [
    {
      type: "string",
      name: "modo",
      description: "Quantos de cada lado",
      choices: [
        { name: "1v1", value: "1v1" },
        { name: "2v2", value: "2v2" },
      ],
    },
    {
      type: "channel",
      name: "voz",
      description: "O canal de voz onde a partida acontece",
    },
  ],
});

/** As partidas abertas, por id de mensagem. Num App de verdade, isto é o banco. */
const partidas = new Map();

const app = await start({
  intents: ["interactions"],
  commands: [criarPartida],
  pruneCommands: true,
});

app.on("ready", () => console.log("arena de pé"));

// ----------------------------------------------------------------------------
// /criar-partida
// ----------------------------------------------------------------------------
app.onCommand(criarPartida, async (interaction) => {
  const modo = interaction.options.getString("modo") ?? "1v1";
  const partida = {
    modo,
    vagas: MODOS[modo] ?? 2,
    fila: [interaction.userId],
    dono: interaction.userId,
    voz: interaction.options.getChannel("voz") ?? null,
    estado: "aberta",
    placar: null,
  };

  // A resposta JÁ é o cartão. `reply` aceita blocos sem texto ao lado desde a
  // 0.1.0 — antes, todo painel precisava inventar uma legenda para a própria
  // tabela.
  const desfecho = await interaction.reply({ components: desenhar(partida) });

  // O endereço da mensagem que a resposta acabou de escrever. É por ele que as
  // interações seguintes reencontram esta partida.
  const mensagem = desfecho.interaction.messageId;
  if (mensagem) partidas.set(mensagem, partida);
  // O endereço da partida, para o App reencontrar a mensagem depois de entrar
  // na voz — a entrada demora mais do que o prazo de uma interação.
  partida.servidor = interaction.serverId;
  partida.canal = interaction.channelId;
  partida.mensagem = mensagem;
});

// ----------------------------------------------------------------------------
// Entrar / Sair / Cancelar
// ----------------------------------------------------------------------------
app.onButton("entrar", async (interaction) => {
  const partida = achar(interaction);
  if (!partida) return interaction.replyPrivate("Essa partida não está mais aberta.");
  if (partida.fila.includes(interaction.userId)) {
    return interaction.replyPrivate("Você já está na fila.");
  }
  if (partida.fila.length >= partida.vagas) {
    return interaction.replyPrivate("A fila encheu antes de o seu clique chegar.");
  }

  partida.fila.push(interaction.userId);
  await atualizar(interaction, partida);
  // A ENTRADA NA VOZ NÃO CABE DENTRO DA INTERAÇÃO, e é por isso que ela
  // acontece depois: o App conecta, espera alguém da sala lhe entregar a chave
  // da época e só então está de fato lá dentro — segundos, não milissegundos, e
  // a interação tem prazo. O cartão é reescrito no fim, pela REST.
  if (partida.fila.length >= partida.vagas) {
    void entrarNaVoz(partida).then(() => redesenhar(partida));
  }
});

app.onButton("sair", async (interaction) => {
  const partida = achar(interaction);
  if (!partida) return interaction.replyPrivate("Essa partida não está mais aberta.");
  if (!partida.fila.includes(interaction.userId)) {
    return interaction.replyPrivate("Você não está na fila.");
  }

  partida.fila = partida.fila.filter((quem) => quem !== interaction.userId);
  await atualizar(interaction, partida);
});

app.onButton("cancelar", async (interaction) => {
  const partida = achar(interaction);
  if (!partida) return interaction.replyPrivate("Essa partida não está mais aberta.");
  // A autorização é do SEU App, e ela é sobre quem acionou — nunca sobre o id do
  // componente, que voltou do cliente e é só roteamento.
  if (interaction.userId !== partida.dono) {
    return interaction.replyPrivate("Só quem abriu a partida pode cancelá-la.");
  }

  partida.estado = "cancelada";
  await atualizar(interaction, partida);
  await sairDaVoz(partida);
  if (interaction.messageId) partidas.delete(interaction.messageId);
});

// ----------------------------------------------------------------------------
// O resultado, por formulário
// ----------------------------------------------------------------------------
app.onButton("resultado", async (interaction) => {
  const partida = achar(interaction);
  if (!partida) return interaction.replyPrivate("Essa partida não está mais aberta.");
  if (!partida.fila.includes(interaction.userId)) {
    return interaction.replyPrivate("Só quem está jogando registra o resultado.");
  }

  // O formulário abre na tela de quem clicou, e o ENVIO chega como uma interação
  // NOVA. O `update()` dela já sabe qual mensagem trocar (o Trivo guarda o alvo
  // na interação que abriu o formulário), mas a CARGA do envio não carrega o id
  // da mensagem — então o id do formulário o leva, que é o padrão do Trivo para
  // identificador que precisa de contexto (`cargo:12345`, e a rota casa por
  // expressão regular). O id é ROTEAMENTO, e nunca autorização: o que ele dá é
  // a chave para reencontrar o estado, e quem autoriza é o `userId` abaixo.
  await interaction.showModal(
    modal(`resultado:${interaction.messageId}`, "Resultado da partida", [
      textField("placar", "Placar", { required: true, placeholder: "2 x 1", maxLength: 20 }),
      paragraphField("observacao", "Alguma observação", { maxLength: 200 }),
    ]),
  );
});

app.onModal(/^resultado:/, async (interaction) => {
  const mensagem = (interaction.modalId ?? "").slice("resultado:".length);
  const partida = partidas.get(mensagem);
  if (!partida) return interaction.replyPrivate("Essa partida já foi encerrada.");
  if (!partida.fila.includes(interaction.userId)) {
    return interaction.replyPrivate("Só quem está jogando registra o resultado.");
  }

  partida.estado = "encerrada";
  partida.placar = interaction.fields.get("placar") ?? "";
  partida.observacao = interaction.fields.get("observacao") ?? "";
  await atualizar(interaction, partida);
  await sairDaVoz(partida);
  partidas.delete(mensagem);
});

// ----------------------------------------------------------------------------
// O desenho, que é uma função PURA do estado
// ----------------------------------------------------------------------------
// Ela é pura de propósito: com o cartão saindo de um lugar só, "entrar",
// "sair", "cancelar" e "encerrar" viram quatro linhas que mexem no estado e
// chamam a mesma função. Montar o cartão dentro de cada handler é como nascem os
// quatro cartões que discordam sobre o mesmo jogo.
function desenhar(partida) {
  const cheia = partida.fila.length >= partida.vagas;
  const acabou = partida.estado !== "aberta";

  const cartao = card()
    .title(`Partida ${partida.modo}`)
    .color(corDe(partida))
    .field("Modo", partida.modo, { inline: true })
    .field("Fila", `${partida.fila.length}/${partida.vagas}`, { inline: true })
    .field("Jogadores", partida.fila.map((quem) => `<@${quem}>`).join("\n") || "ninguém ainda")
    .footer("Arena do Trivo")
    .timestamp();

  if (partida.estado === "cancelada") {
    cartao.description("Partida cancelada por quem a abriu.");
  } else if (partida.estado === "encerrada") {
    cartao.description("Partida encerrada.").field("Placar", partida.placar || "sem placar");
    if (partida.observacao) cartao.field("Observação", partida.observacao);
  } else if (cheia) {
    cartao.description(
      salaDaPartida(partida) ??
        "Fila completa. Combinem a chamada e registrem o resultado quando acabar.",
    );
  } else {
    cartao.description("Dois lugares de cada lado.\n\n**Entre** e aguarde o adversário.");
  }

  // Partida que acabou fica SEM linha de botão: a mensagem continua legível, e a
  // ausência diz que não há mais nada a apertar.
  if (acabou) return [cartao];

  return [
    cartao,
    row(
      button("entrar", { label: "Entrar", style: "success", disabled: cheia }),
      button("sair", { label: "Sair", disabled: partida.fila.length === 0 }),
      button("cancelar", { label: "Cancelar", style: "danger" }),
      ...(cheia ? [button("resultado", { label: "Registrar resultado", style: "primary" })] : []),
    ),
  ];
}

function corDe(partida) {
  if (partida.estado === "cancelada") return "danger";
  if (partida.estado === "encerrada") return "success";
  return partida.fila.length >= partida.vagas ? "success" : "accent";
}

/**
 * A linha do cartão que conta o que o App fez com a voz.
 *
 * Ela é escrita a partir do ESTADO REAL (`app.voice.state`), e não da intenção:
 * um cartão que dissesse "estou na chamada" enquanto o bot está mudo seria pior
 * do que não dizer nada.
 */
function salaDaPartida(partida) {
  if (!partida.voz) return null;
  if (partida.vozEntrou) return `Fila completa. Estou no canal de voz **${partida.voz}**.`;
  if (partida.vozRecusada) {
    return `Fila completa. A chamada é no canal de voz **${partida.voz}** — eu não consegui entrar (${partida.vozRecusada}).`;
  }
  return `Fila completa. A chamada é no canal de voz **${partida.voz}**.`;
}

/**
 * O App entra na voz da partida.
 *
 * A RECUSA NÃO DERRUBA A PARTIDA, e isso é decisão: a maioria das casas nunca
 * vai ligar a voz para este App, e um jogo que parasse de funcionar por causa
 * disso seria um jogo pior. O que acontece é o cartão contar o motivo.
 */
async function entrarNaVoz(partida) {
  if (!partida.voz || !partida.servidor || partida.vozEntrou) return;
  try {
    await app.voice.join({ serverId: partida.servidor, channelId: partida.voz });
    partida.vozEntrou = true;
    partida.vozRecusada = null;
  } catch (erro) {
    // `hint` responde "o que eu faço agora" para toda recusa do Trivo; para as
    // de fora dele (o pacote nativo que falta, a chave que ninguém selou) o que
    // há é a mensagem.
    partida.vozRecusada =
      erro instanceof TrivoError ? (erro.hint ?? erro.message) : String(erro.message ?? erro);
  }
}

async function sairDaVoz(partida) {
  if (!partida.vozEntrou) return;
  partida.vozEntrou = false;
  await app.voice.leave();
}

/** O cartão reescrito FORA de uma interação — é a REST que o alcança. */
async function redesenhar(partida) {
  if (!partida.servidor || !partida.canal || !partida.mensagem) return;
  try {
    await app.rest.editMessage({
      serverId: partida.servidor,
      channelId: partida.canal,
      messageId: partida.mensagem,
      components: desenhar(partida),
    });
  } catch {
    // A mensagem pode ter sido apagada no meio. O cartão desatualizado é um
    // problema menor do que um bot que morre por causa de um `catch` faltando.
  }
}

function achar(interaction) {
  const mensagem = interaction.messageId;
  return mensagem ? partidas.get(mensagem) : undefined;
}

/**
 * Troca o cartão, e trata a corrida como resposta em vez de como falha.
 *
 * `MESSAGE_ALREADY_UPDATED` quer dizer que outra atualização chegou primeiro e o
 * botão que abriu esta já não está acionável. Não é erro do seu App: é o Trivo
 * dizendo que dois cliques entraram juntos e um ganhou.
 */
async function atualizar(interaction, partida) {
  try {
    await interaction.update({ components: desenhar(partida) });
  } catch (erro) {
    if (erro instanceof TrivoError && erro.is("MESSAGE_ALREADY_UPDATED")) {
      await interaction.replyPrivate("Alguém clicou um instante antes. Olhe o cartão de novo.");
      return;
    }
    throw erro;
  }
}

process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));
