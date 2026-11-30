// O menor App que faz alguma coisa: responde `pong` a quem escrever `!ping`.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/ping/index.mjs
//
// O import é pelo NOME do pacote, e funciona aqui dentro sem instalar nada: o
// Node resolve a auto-referência de um pacote pelo `exports` dele. No seu
// projeto, o mesmo import funciona depois de instalar o SDK.
import { createApp } from "@trivo/sdk";

const app = createApp({ intents: ["messages"] });

app.on("ready", () => console.log("de pé"));

// O segundo argumento é o CONTEXTO: onde isto aconteceu, e o que dá para fazer
// aqui. `ctx.send` escreve no mesmo canal do evento — nenhum id copiado de um
// lugar para o outro, que é onde nasce o bot que responde no canal errado.
app.on("message_create", async (evento, ctx) => {
  if (evento.message.content !== "!ping") return;
  await ctx.send("pong", {
    // A chave de idempotência: uma retomada de conexão reentrega o evento, e
    // sem ela o bot responde duas vezes. Quem sabe o que torna duas escritas "a
    // mesma" é você, então o SDK nunca a inventa.
    clientRef: `pong-${evento.message.publicId}`,
  });
});

// Fecha a conexão no Ctrl+C, em vez de deixar a vaga presa até o servidor
// perceber. São duas por App.
process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));

await app.connect();
