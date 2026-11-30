// Um comando de barra, do registro à resposta.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/comando/index.mjs
//
// `start()` faz as três coisas numa chamada: cria o App, publica os comandos e
// abre a conexão. A ordem importa e é por isso que ela existe pronta — um
// comando que aparece no compositor antes de o App estar ouvindo é um clique
// que ninguém responde.
import { defineCommand, start } from "@trivo/sdk";

// `defineCommand` guarda os nomes dos argumentos para o compilador. Em
// JavaScript ela devolve o objeto e mais nada; em TypeScript é ela que faz
// `options.getString("cidade")` compilar e `options.getString("cidde")` não.
const tempo = defineCommand({
  type: "chat",
  name: "tempo",
  description: "O tempo em uma cidade",
  options: [
    { type: "string", name: "cidade", description: "Qual cidade", required: true },
    { type: "boolean", name: "detalhado", description: "Traz a semana inteira" },
  ],
});

// Os três tipos que apontam para algo do SERVIDOR: `user`, `channel` e `role`.
// Quem escolhe é a lista do compositor, e o que chega ao handler é o ID PÚBLICO
// já resolvido — a pessoa é membro daquela casa, o canal é visível para quem
// acionou, o cargo é de lá. Não há nome para adivinhar nem id para copiar à mão.
const lembrete = defineCommand({
  type: "chat",
  name: "lembrete",
  description: "Avisa alguém em um canal",
  options: [
    { type: "user", name: "quem", description: "A pessoa avisada", required: true },
    { type: "channel", name: "onde", description: "O canal do aviso", required: true },
    { type: "string", name: "recado", description: "O que dizer" },
  ],
});

const app = await start({
  intents: ["interactions"],
  commands: [tempo, lembrete],
  // Apaga do escopo global os comandos deste App que saíram da lista acima.
  // Sem isto, um comando renomeado fica para sempre no compositor de quem já
  // tinha o App instalado.
  pruneCommands: true,
});

app.command(tempo, async (interaction) => {
  const cidade = interaction.options.requireString("cidade");
  const detalhado = interaction.options.getBoolean("detalhado") === true;

  // Confirme ANTES do trabalho: o prazo é de três segundos e conta desde o
  // servidor, o que não cabe num processo que acabou de subir. `defer()` compra
  // sessenta segundos e é também o lock de quem roda em mais de uma réplica.
  await interaction.defer();
  const resposta = await consultar(cidade, detalhado);
  await interaction.deferredReply(resposta);
});

app.command(lembrete, async (interaction) => {
  // `requireUser` e `requireChannel` devolvem STRING — o id público. Eles não
  // vão buscar o retrato: isso seria uma ida à rede escondida num getter, e o
  // prazo da interação é de três segundos. Quem precisa do nome pede à REST.
  const quem = interaction.options.requireUser("quem");
  const onde = interaction.options.requireChannel("onde");
  const recado = interaction.options.getString("recado") ?? "não esqueça";
  // `<@id>` é a menção a uma pessoa (e `<@&id>` a um cargo). Canal não tem
  // forma de menção no texto: o id vai como id.
  await interaction.reply(`Vou avisar <@${quem}> no canal ${onde}: ${recado}`);
});

// O autocompletar é rota separada: o prazo é de UM segundo, a única resposta é
// `suggest()`, e cair no handler do comando faria um `defer()` ser chamado
// sobre uma interação que o recusa.
app.autocomplete(tempo, async (interaction) => {
  const digitado = (interaction.focused?.value ?? "").toLowerCase();
  const cidades = ["Maringá", "Marabá", "Manaus", "Belém"];
  await interaction.suggest(
    cidades
      .filter((cidade) => cidade.toLowerCase().startsWith(digitado))
      .slice(0, 25)
      .map((cidade) => ({ name: cidade, value: cidade })),
  );
});

async function consultar(cidade, detalhado) {
  return detalhado ? `Semana inteira de ${cidade}: sol.` : `Agora em ${cidade}: sol.`;
}

process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));
