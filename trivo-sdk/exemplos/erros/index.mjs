// O que fazer quando o Trivo recusa.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/erros/index.mjs
//
// A régua é uma: RAMIFIQUE EM `code`. A `message` é frase em português para o
// seu log e vai melhorar com o tempo; `hint` é o que fazer, e também é texto.
// Só `code` é contrato estável.
import { TrivoError, createApp } from "@trivo/sdk";

const app = createApp({ intents: ["messages"] });

app.on("message_create", async (evento, ctx) => {
  if (evento.message.content !== "!eco") return;

  // Perguntar antes de tentar poupa uma recusa que não tem conserto no código:
  // quem dá ao App o cargo que enxerga o canal é o servidor.
  if (!(await ctx.canSend())) {
    console.warn(`[bot] sem permissão de escrever no canal ${ctx.channelId}; nada a fazer aqui`);
    return;
  }

  try {
    await ctx.send("eco", { clientRef: `eco-${evento.message.publicId}` });
  } catch (erro) {
    // Um erro que não é do Trivo (bug seu, falha de rede sem resposta) sobe.
    // Engolir tudo aqui esconderia exatamente o que precisa ser consertado.
    if (!(erro instanceof TrivoError)) throw erro;

    // As recusas que este bot sabe tratar, uma a uma.
    if (erro.is("MISSING_PERMISSION", "CHANNEL_NOT_FOUND")) {
      console.warn(`[bot] ${erro.code}: ${erro.hint}`);
      return;
    }
    if (erro.is("TEXT_BLOCKED")) {
      console.warn("[bot] a moderação do servidor barrou o texto");
      return;
    }
    if (erro.is("RATE_LIMIT_EXCEEDED")) {
      // O SDK já espera sozinho quando a espera é curta. Chegar aqui significa
      // que ela era longa demais para segurar a sua chamada, e o número de
      // segundos vem junto.
      console.warn(`[bot] ritmo: volte em ${erro.retryAfterSeconds ?? "?"} s`);
      return;
    }

    // O que sobra: `retriable` diz se o tempo conserta.
    console.error(`[bot] ${erro.code ?? erro.status}: ${erro.message}`);
    if (erro.hint) console.error(`[bot] ${erro.hint}`);
    if (!erro.retriable) throw erro;
  }
});

// O handler que lança não derruba a conexão — ele cai aqui.
app.onError((erro, { event }) => {
  console.error(`[bot] o handler de ${event} lançou:`, erro instanceof Error ? erro.message : erro);
});

process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));

await app.connect();
