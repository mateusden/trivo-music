
import { AudioPlayer } from "../../src/audio/audio-player.js";

const filePath = process.argv[2];

if (!filePath) {
  throw new Error("Informe o caminho de um arquivo de áudio.");
}

const player = new AudioPlayer();

let frames = 0;

console.log("Estado inicial:", player.state);

for await (const frame of player.play(filePath)) {
  frames++;

  if (frames === 1) {
    console.log("Primeiro quadro recebido:", {
      sampleRate: frame.sampleRate,
      channels: frame.channels,
      samplesPerChannel: frame.samplesPerChannel,
    });
  }
}

console.log("Quadros recebidos:", frames);
console.log("Estado final:", player.state);
