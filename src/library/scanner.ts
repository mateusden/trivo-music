
import { readdir } from "node:fs/promises";
import path from "node:path";
import { parseFile } from "music-metadata";

const MUSIC_DIR = path.join(
  process.env.HOME!,
  "Músicas/Trivo"
);

async function scanLibrary() {
  const files = await readdir(MUSIC_DIR);

  for (const file of files) {
    if (!/\.(mp3|flac|wav|ogg|m4a)$/i.test(file)) continue;

    const filePath = path.join(MUSIC_DIR, file);
    const metadata = await parseFile(filePath);

    console.log({
      title: metadata.common.title ?? path.parse(file).name,
      artist: metadata.common.artist ?? "Desconhecido",
      album: metadata.common.album ?? "Desconhecido",
      duration: metadata.format.duration ?? 0,
      filePath,
    });
  }
}

scanLibrary().catch(console.error);
