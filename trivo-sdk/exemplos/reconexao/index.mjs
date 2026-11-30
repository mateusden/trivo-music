// A conexão vista de fora: reconexão, ritmo e contrapressão.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/reconexao/index.mjs
//
// Você não precisa escrever nada disto para um bot funcionar: o SDK reconecta,
// retoma o que perdeu, obedece o `Retry-After` e para de ler quando os seus
// handlers não acompanham. Este exemplo existe para MOSTRAR o que acontece, que
// é o que falta quando um bot fica mudo e ninguém sabe por quê.
import { createApp } from "@trivo/sdk";

const app = createApp({
  intents: ["messages"],
  // A régua da espera que o SDK cumpre sozinho. Acima dela ele devolve o erro
  // com `retryAfterSeconds` e sai da frente, em vez de dormir dez minutos
  // dentro de uma chamada que você acha rápida.
  maxRetryDelayMs: 30_000,
  // Passado este número de eventos pendentes, o SDK PARA DE LER o gateway: a
  // janela TCP fecha e o Trivo segura o resto. É contrapressão de verdade, e
  // não uma fila crescendo na sua memória.
  eventQueueLimit: 1000,
  maxConcurrentRequests: 32,
});

// O ciclo de vida da conexão. Sem nenhum `onStatus` registrado, o SDK escreve
// UMA linha de erro quando desiste — nunca silêncio.
app.onStatus((status) => {
  if (status.state === "open") {
    console.log("[bot] de pé");
    return;
  }
  if (status.state === "reconnecting") {
    // A espera cresce a cada tentativa, com ruído, e nunca volta antes do
    // prazo que o servidor pediu num 429.
    console.warn(`[bot] caiu; tentativa ${status.attempt}`);
    return;
  }
  if (status.state === "closed" && !status.willReconnect && !status.requested) {
    // O SDK desiste do que só muda se um humano mexer: credencial revogada,
    // intent que não existe, endereço errado. Reconectar em laço contra isso
    // seria bater numa porta que não vai abrir.
    console.error(`[bot] o gateway desistiu (${status.closeCode ?? "sem código"}): ${status.message}`);
    process.exitCode = 1;
  }
});

// `ready` é a conexão NOVA. Uma queda curta volta pela retomada e traz
// `connection_resume` — o intervalo perdido é reentregue, e é por isso que
// escrever com `clientRef` importa: sem ele, o bot responde duas vezes.
app.on("ready", () => console.log("[bot] conexão nova"));
app.on("connection_resume", () => console.log("[bot] retomei de onde parei"));

app.on("message_create", async (evento, ctx) => {
  if (evento.message.content !== "!ping") return;
  await ctx.send("pong", { clientRef: `pong-${evento.message.publicId}` });
});

// A métrica que diz se o conserto é o handler ou o teto.
setInterval(() => {
  if (app.pendingEvents > 100) console.warn(`[bot] ${app.pendingEvents} eventos pendentes`);
}, 5_000).unref();

process.on("SIGINT", () => void app.disconnect().then(() => process.exit(0)));

await app.connect();
