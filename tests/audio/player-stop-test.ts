
import { AudioPlayer } from "../../src/audio/audio-player.js";

const filePath = process.argv[2];

if (!filePath) {
  throw new Error("Informe o caminho de um arquivo de áudio.");
}

const player = new AudioPlayer();

let frames = 0;

const playback = (async () => {
  for await (const frame of player.play(filePath)) {
    frames++;

    if (frames === 1) {
      console.log("Reprodução iniciada.");
    }
  }
})();

while (frames < 100) {
  await new Promise((resolve) => setTimeout(resolve, 10));
}

player.stop();

console.log("Estado após stop:", player.state);

await playback;

console.log("Quadros recebidos:", frames);
console.log("Estado final:", player.state);
