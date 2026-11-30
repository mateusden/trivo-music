// EXEMPLO LOCAL DE CINCO MINUTOS — para ver um evento chegar, e nada além.
//
// ┌──────────────────────────────────────────────────────────────────────────┐
// │ ESTE NÃO É O DESENHO DE UM APP DE VERDADE.                               │
// │                                                                          │
// │ Ele fixa UM servidor e UM canal no ambiente, e um App que faz isso não   │
// │ escala: cada comunidade nova exigiria outra implantação e outra edição   │
// │ do `.env`. O modelo que escala está em `exemplos/cargos-por-reacao` —    │
// │ um processo, muitas casas, a configuração escolhida dentro do Trivo por  │
// │ quem administra cada uma.                                                │
// │                                                                          │
// │ Use este aqui para responder "o token funciona? o evento chega?" e       │
// │ apague-o em seguida.                                                     │
// └──────────────────────────────────────────────────────────────────────────┘
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   export SERVIDOR_DE_TESTE='...'   # exemplo-local-do-desenvolvedor
//   export CANAL_DE_TESTE='...'      # exemplo-local-do-desenvolvedor
//   node exemplos/local-de-cinco-minutos/index.mjs
import { createApp } from "@trivo/sdk";

const servidor = process.env["SERVIDOR_DE_TESTE"];
const canal = process.env["CANAL_DE_TESTE"];
if (!servidor || !canal) {
  console.error("Defina SERVIDOR_DE_TESTE e CANAL_DE_TESTE — este exemplo é só para conferir o token.");
  process.exit(2);
}

const app = createApp({ intents: ["messages"] });

// A primeira chamada de quem acabou de gerar a credencial: se ela responder, o
// token está certo e o endereço também.
console.log("[bot] sou:", (await app.rest.whoAmI()).app.name);

app.on("ready", async () => {
  await app.rest.sendMessage({
    serverId: servidor,
    channelId: canal,
    content: "de pé",
    clientRef: `subida-${Date.now()}`,
  });
});

// Repare que o handler abaixo NÃO usa as duas variáveis acima: o evento já diz
// onde ele aconteceu. É essa a diferença que o exemplo de produção leva até o
// fim.
app.on("message_create", (evento, ctx) => {
  console.log(`[bot] ${ctx.serverId}/${ctx.channelId}: ${evento.message.content}`);
});

process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));

await app.connect();
