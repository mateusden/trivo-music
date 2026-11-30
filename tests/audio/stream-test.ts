import { AudioStream } from "../../src/audio/audio-stream.js";

const filePath = process.argv[2];

if (!filePath) {
  throw new Error("Informe o caminho de um arquivo de áudio.");
}

const stream = new AudioStream();

let frames = 0;

for await (const frame of stream.stream(filePath)) {
  frames++;

  if (frames === 1) {
    console.log("Primeiro quadro recebido:");
    console.log({
      sampleRate: frame.sampleRate,
      channels: frame.channels,
      samplesPerChannel: frame.samplesPerChannel,
    });
  }
}

console.log("\nFluxo concluído!");
console.log(`Total de quadros: ${frames}`);
