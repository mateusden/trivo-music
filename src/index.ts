import { createTrivoClient } from "./trivo/client.js";
import { TrivoVoice } from "./trivo/voice.js";

async function main(): Promise<void> {
  const app = createTrivoClient();
  const voice = new TrivoVoice(app);

  app.onStatus((status) => {
    console.log("[Trivo]", status.state, status.message ?? "");
  });

  app.onError((error, context) => {
    console.error(`[Erro: ${context.event}]`, error);
  });

  voiceStateLog(voice);

  let shuttingDown = false;

  async function shutdown(signal: string): Promise<void> {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`\n[Trivo Music] Encerrando (${signal})...`);

    try {
      await voice.leave();
    } catch (error) {
      console.error("[Trivo Music] Erro ao sair da chamada:", error);
    }

    try {
      await app.disconnect();
    } catch (error) {
      console.error("[Trivo Music] Erro ao desconectar:", error);
    }

    process.exitCode = 0;
  }

  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));

  console.log("[Trivo Music] Conectando...");

  await app.connect();

  console.log("[Trivo Music] Gateway conectado.");
}

function voiceStateLog(voice: TrivoVoice): void {
  console.log("[Trivo Music] Estado inicial da voz:", voice.state);
}

main().catch((error) => {
  console.error("[Trivo Music] Falha na inicialização:", error);
  process.exitCode = 1;
});
