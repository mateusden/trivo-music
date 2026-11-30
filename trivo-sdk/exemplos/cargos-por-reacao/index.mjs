// CARGOS POR REAÇÃO — um processo, muitos servidores, nenhum id no código.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/cargos-por-reacao/index.mjs
//
// Este é o exemplo RECOMENDADO PARA PRODUÇÃO, e a diferença dele para um
// tutorial de cinco minutos é a linha inteira do desenho:
//
//   * nenhum servidor, canal, cargo ou mensagem está escrito aqui nem no
//     ambiente. Quem escolhe cada um deles é o administrador de cada casa,
//     dentro do Trivo, pelo comando de configuração;
//   * a configuração é guardada por INSTALAÇÃO (`ctx.installationKey`), então
//     duas casas têm dois painéis diferentes com o mesmo código;
//   * as escritas declaram o ESTADO FINAL (`ensureMemberRole`), porque uma
//     reconexão reentrega eventos e uma operação que alterna desfaria o
//     próprio trabalho.
//
// A persistência aqui é um arquivo JSON, para o exemplo rodar sem banco. Num
// App de verdade troque `Deposito` por uma tabela — a forma da chave é a
// mesma, e é ela que importa.
import { readFile, writeFile } from "node:fs/promises";
import { defineCommand, start } from "@trivo/sdk";

const ARQUIVO = new URL("./configuracoes.json", import.meta.url);

// ---------------------------------------------------------------------------
// O depósito, particionado pela instalação
// ---------------------------------------------------------------------------
// A chave é `<Application ID>:<servidor>`. O Application ID entra porque um dia
// o mesmo banco serve a mais de um App seu; o servidor entra porque a
// configuração é de cada casa. Guardar isto por SERVIDOR só, ou pior, num
// objeto global, é o que faz um App parar de escalar na segunda instalação.
const Deposito = {
  async ler(chave) {
    const tudo = await this.tudo();
    return tudo[chave] ?? null;
  },
  async gravar(chave, valor) {
    const tudo = await this.tudo();
    tudo[chave] = valor;
    await writeFile(ARQUIVO, JSON.stringify(tudo, null, 2));
  },
  async apagar(chave) {
    const tudo = await this.tudo();
    delete tudo[chave];
    await writeFile(ARQUIVO, JSON.stringify(tudo, null, 2));
  },
  async tudo() {
    try {
      return JSON.parse(await readFile(ARQUIVO, "utf8"));
    } catch {
      return {};
    }
  },
  /** Quem é o painel de uma mensagem, sem saber de que casa ela é. */
  async porMensagem(messageId) {
    const tudo = await this.tudo();
    for (const [chave, painel] of Object.entries(tudo)) {
      if (painel.messageId === messageId) return { chave, painel };
    }
    return null;
  },
};

// ---------------------------------------------------------------------------
// O comando de configuração
// ---------------------------------------------------------------------------
// Ele não pede id nenhum digitado: o servidor e o canal vêm do CONTEXTO da
// interação, e o cargo é escolhido pelo nome dentro daquela casa — a lista de
// cargos vem do retrato, então cada servidor vê os seus.
const painel = defineCommand({
  type: "chat",
  name: "painel-de-cargos",
  description: "Publica neste canal um painel de cargos por reação",
  // Só quem administra cargos configura o painel. Quem confere é o Trivo,
  // antes de a interação chegar aqui — e o comando some da lista de quem não
  // pode, em vez de falhar no clique.
  requiredPermission: "gerenciar_cargos",
  options: [
    { type: "string", name: "emoji", description: "O emoji da linha", required: true },
    {
      type: "string",
      name: "cargo",
      description: "O nome do cargo que esse emoji dá",
      required: true,
      autocomplete: true,
    },
  ],
});

const app = await start({
  // `reactions` para o gesto de quem reage; `interactions` para o comando.
  // `installations` vem no conjunto padrão, e é dela que sai o `app_uninstall`
  // lá embaixo — não é preciso declará-la.
  intents: ["reactions", "interactions", "installations"],
  commands: [painel],
});

// ---------------------------------------------------------------------------
// A configuração não sobrevive à desinstalação
// ---------------------------------------------------------------------------
// Sem este handler, um painel configurado numa casa da qual o App foi removido
// fica no depósito para sempre: ninguém mais reage àquela mensagem, e nada
// avisa que ela deixou de existir para nós. É o critério que fecha o ciclo —
// instalar, configurar, usar, sair.
app.on("app_uninstall", async (_evento, ctx) => {
  await Deposito.apagar(ctx.installationKey);
  console.log(`[bot] removido de ${ctx.serverId}; configuração apagada`);
});

// E a volta: quando a casa muda o que o App pode, vale reler o que ainda dá
// para fazer ali antes de tentar e colher a recusa.
app.on("app_install_update", (evento, ctx) => {
  console.log(`[bot] ${ctx.serverId} agora autoriza: ${evento.scopes.join(", ") || "nada"}`);
});

// Na subida, o depósito é reconciliado com a verdade do Trivo: um servidor que
// desinstalou enquanto o processo estava fora não mandou evento nenhum.
const { installations, truncated } = await app.rest.listInstallations();
if (!truncated) {
  const vivas = new Set(installations.map((casa) => `${app.applicationId}:${casa.serverId}`));
  for (const chave of Object.keys(await Deposito.tudo())) {
    if (!vivas.has(chave)) await Deposito.apagar(chave);
  }
}

// O autocompletar do cargo lê os cargos DAQUELA casa. É isto que substitui
// "cole aqui o id do cargo": o administrador escolhe o que ele já conhece.
app.autocomplete(painel, async (interaction) => {
  const digitado = (interaction.focused?.value ?? "").toLowerCase();
  const cargos = await interaction.ctx.roles();
  await interaction.suggest(
    cargos
      .filter((cargo) => cargo.name.toLowerCase().includes(digitado))
      .slice(0, 25)
      .map((cargo) => ({ name: cargo.name, value: cargo.name })),
  );
});

app.command(painel, async (interaction, ctx) => {
  await interaction.defer();

  const emoji = interaction.options.requireString("emoji");
  const nomeDoCargo = interaction.options.requireString("cargo");

  const cargos = await ctx.roles();
  const cargo = cargos.find((cada) => cada.name === nomeDoCargo);
  if (!cargo) {
    await interaction.deferredReply(`Não achei o cargo "${nomeDoCargo}" neste servidor.`, {
      private: true,
    });
    return;
  }

  // A configuração ANTERIOR desta casa, se houver: configurar de novo
  // acrescenta uma linha ao painel em vez de recomeçar do zero.
  const chave = ctx.installationKey;
  const anterior = await Deposito.ler(chave);
  const linhas = [
    ...(anterior?.linhas ?? []).filter((linha) => linha.emoji !== emoji),
    { emoji, roleId: cargo.publicId, roleName: cargo.name },
  ];

  const corpo = ["**Escolha os seus cargos**", ...linhas.map((l) => `${l.emoji} — ${l.roleName}`)].join(
    "\n",
  );

  // O painel é UMA mensagem por instalação: editar a que já existe evita
  // deixar painéis órfãos com botões que ninguém atualiza.
  let messageId = anterior?.messageId ?? null;
  if (messageId) {
    await app.rest
      .editMessage({ serverId: ctx.serverId, channelId: anterior.channelId, messageId, content: corpo })
      .catch(() => {
        // A mensagem foi apagada por alguém da casa. Publicar outra é o certo.
        messageId = null;
      });
  }
  if (!messageId) {
    const { message } = await ctx.send(corpo);
    messageId = message.publicId;
  }

  // As reações do próprio painel, declaradas: chamar de novo não as tira.
  for (const linha of linhas) {
    await app.rest.setReaction({
      serverId: ctx.serverId,
      channelId: ctx.channelId,
      messageId,
      emoji: linha.emoji,
      present: true,
    });
  }

  await Deposito.gravar(chave, {
    serverId: ctx.serverId,
    channelId: ctx.channelId,
    messageId,
    linhas,
    atualizadoEm: new Date().toISOString(),
  });

  await interaction.deferredReply(`Painel atualizado com ${linhas.length} cargo(s).`, {
    private: true,
  });
});

// ---------------------------------------------------------------------------
// O uso diário
// ---------------------------------------------------------------------------
// O evento diz servidor, canal, mensagem, emoji e quem — e é só com isso que
// este handler trabalha. Ele não sabe em quantas casas o App está, e não
// precisa saber.
app.on("reaction_add", (evento, ctx) => aplicar(evento, ctx, true));
app.on("reaction_remove", (evento, ctx) => aplicar(evento, ctx, false));

async function aplicar(evento, ctx, presente) {
  // O ator pode ser o próprio App — a reação que ele mesmo pôs no painel.
  if (evento.actor?.type !== "user") return;

  const achado = await Deposito.porMensagem(evento.messageId);
  if (!achado || achado.chave !== ctx.installationKey) return;

  const linha = achado.painel.linhas.find((cada) => cada.emoji === evento.emoji);
  if (!linha) return;

  // Declarar o estado final, e não "adicionar" nem "alternar": este handler vai
  // rodar duas vezes no dia em que a conexão cair e a retomada reentregar o
  // intervalo, e duas execuções precisam chegar no mesmo lugar.
  await app.rest.ensureMemberRole({
    serverId: ctx.serverId,
    userId: evento.actor.id,
    roleId: linha.roleId,
    present: presente,
  });
}

process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));
