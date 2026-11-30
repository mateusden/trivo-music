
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

player.pause();

console.log("Estado após pausar:", player.state);

await new Promise((resolve) => setTimeout(resolve, 500));

console.log("Quadros após espera:", frames);

player.resume();

console.log("Estado após retomar:", player.state);

await playback;

console.log("Total de quadros:", frames);
console.log("Estado final:", player.state);
