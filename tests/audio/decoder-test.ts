import { AudioDecoder } from "../../src/audio/audio-decoder.js";

const filePath = process.argv[2];

if (!filePath) {
  throw new Error("Informe o caminho de um arquivo de áudio.");
}

const decoder = new AudioDecoder();

let frames = 0;
let totalSamples = 0;

for await (const frame of decoder.decode(filePath)) {
  frames++;
  totalSamples += frame.samplesPerChannel;

  if (frame.sampleRate !== 48_000 || frame.channels !== 1) {
    throw new Error("Formato de áudio inesperado.");
  }

  if (frame.data.length !== frame.samplesPerChannel) {
    throw new Error("Tamanho de quadro inválido.");
  }
}

console.log("Decodificação concluída!");
console.log(`Quadros: ${frames}`);
console.log(`Amostras: ${totalSamples}`);
console.log(`Duração aproximada: ${(totalSamples / 48_000).toFixed(2)} segundos`);
