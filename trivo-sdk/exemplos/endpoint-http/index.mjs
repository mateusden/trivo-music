// Interações por POST assinado, sem gateway: o Trivo entrega no SEU endereço e
// você verifica a assinatura antes de olhar o corpo.
//
//   export TRIVO_APP_TOKEN='trivo_app.SEU_APPLICATION_ID.o-segredo'
//   export TRIVO_BASE_URL='https://o-endereco-do-seu-trivo'
//   node exemplos/endpoint-http/index.mjs
//
// O endereço que o Trivo chama é o do SEU servidor, cadastrado no portal.
// Enquanto você escreve o bot, ele é o da sua máquina exposta por um túnel:
// http://localhost:8787/trivo (exemplo-local-do-desenvolvedor: o laço é o seu).
import { createServer } from "node:http";
import { createApp, InteractionVerifier, interactionResponse } from "@trivo/sdk";

const app = createApp();

const verifier = new InteractionVerifier({
  // OBRIGATÓRIO, e é ele que entra no material assinado. A chave de assinatura
  // é da PLATAFORMA, uma só para todos os Apps: sem o Application ID de destino
  // no preâmbulo, um App hostil poderia reencaminhar uma entrega legítima ao
  // seu endereço e ela verificaria.
  applicationId: app.applicationId,
  baseUrl: process.env["TRIVO_BASE_URL"],
});

// O teto do corpo. A assinatura só pode ser conferida com o corpo INTEIRO na
// mão, então tudo que chega antes dela é memória gasta por quem ainda não
// provou nada — e o `node:http` não impõe limite nenhum sozinho. O endereço do
// seu endpoint é conhecido do Trivo e de quem descobrir o túnel; sem teto, um
// POST de gigabytes derruba o seu processo sem assinar uma linha.
// O Trivo entrega no máximo 64 KB de carga; 256 KB é essa carga com folga para
// o envelope, e o ponto em que a leitura para.
const TETO_DO_CORPO = 256 * 1024;

createServer((pedido, resposta) => {
  const pedacos = [];
  let lidos = 0;
  let recusado = false;
  pedido.on("data", (pedaco) => {
    if (recusado) return;
    lidos += pedaco.length;
    if (lidos > TETO_DO_CORPO) {
      recusado = true;
      pedacos.length = 0;
      resposta.statusCode = 413;
      resposta.setHeader("content-type", "application/json");
      resposta.end(JSON.stringify({ reason: "body_too_large" }));
      pedido.destroy();
      return;
    }
    pedacos.push(pedaco);
  });
  pedido.on("end", async () => {
    if (recusado) return;
    // O corpo CRU. Nunca `JSON.parse` seguido de `JSON.stringify`: reserializar
    // troca os bytes e a assinatura deixa de fechar por um motivo que não é o
    // que parece.
    const corpo = Buffer.concat(pedacos);
    const resultado = await verifier.verify({ headers: pedido.headers, body: corpo });

    resposta.setHeader("content-type", "application/json");
    if (!resultado.ok) {
      resposta.statusCode = 401;
      resposta.end(JSON.stringify({ reason: resultado.reason }));
      return;
    }

    // A sonda é o Trivo perguntando "você está de pé e sabe assinar de volta".
    if (resultado.purpose === "probe") {
      resposta.end(JSON.stringify(interactionResponse.probe(resultado.challenge)));
      return;
    }

    // Responder no CORPO é o atalho que cabe no prazo de confirmação de três
    // segundos: é o mesmo JSON do POST de confirmação, sem uma segunda ida à
    // rede dentro do prazo.
    resposta.end(JSON.stringify(interactionResponse.reply("pong")));
  });
}).listen(8787, () => console.log("ouvindo em /trivo na porta 8787"));
