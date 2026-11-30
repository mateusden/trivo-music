import {
  spawn,
  type ChildProcessWithoutNullStreams,
} from "node:child_process";
import { access } from "node:fs/promises";

import {
  DEFAULT_AUDIO_FORMAT,
  SAMPLES_PER_FRAME,
  type AudioFrame,
} from "./audio-types.js";

const BYTES_PER_SAMPLE = 2;

const BYTES_PER_FRAME =
  SAMPLES_PER_FRAME *
  DEFAULT_AUDIO_FORMAT.channels *
  BYTES_PER_SAMPLE;

export class AudioDecoder {
  async *decode(filePath: string): AsyncGenerator<AudioFrame> {
    await access(filePath);

    const child = spawn("ffmpeg", [
      "-hide_banner",
      "-loglevel", "error",
      "-i", filePath,
      "-f", "s16le",
      "-acodec", "pcm_s16le",
      "-ar", String(DEFAULT_AUDIO_FORMAT.sampleRate),
      "-ac", String(DEFAULT_AUDIO_FORMAT.channels),
      "pipe:1",
    ]);

    const completion = new Promise<number | null>((resolve, reject) => {
      child.once("error", reject);
      child.once("close", (code) => resolve(code));
    });

    let stderr = "";

    child.stderr.setEncoding("utf8");

    child.stderr.on("data", (chunk: string) => {
      stderr = (stderr + chunk).slice(-8192);
    });

    try {
      yield* this.readFrames(child, completion, () => stderr);
    } finally {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill("SIGTERM");
      }

      await completion.catch(() => undefined);
    }
  }

  private async *readFrames(
    child: ChildProcessWithoutNullStreams,
    completion: Promise<number | null>,
    getStderr: () => string,
  ): AsyncGenerator<AudioFrame> {
    let buffer = Buffer.alloc(0);

    for await (const chunk of child.stdout) {
      buffer = Buffer.concat([buffer, chunk as Buffer]);

      while (buffer.length >= BYTES_PER_FRAME) {
        const frameBuffer = buffer.subarray(0, BYTES_PER_FRAME);

        buffer = buffer.subarray(BYTES_PER_FRAME);

        yield this.createFrame(frameBuffer);
      }
    }

    const exitCode = await completion;

    if (exitCode !== 0) {
      throw new Error(
        `FFmpeg terminou com código ${exitCode}: ${getStderr().trim()}`,
      );
    }

    if (buffer.length > 0) {
      if (buffer.length % BYTES_PER_SAMPLE !== 0) {
        throw new Error("FFmpeg retornou uma quantidade inválida de bytes PCM.");
      }

      const finalBuffer = Buffer.alloc(BYTES_PER_FRAME);

      buffer.copy(finalBuffer);

      yield this.createFrame(finalBuffer);
    }
  }

  private createFrame(buffer: Buffer): AudioFrame {
    const data = new Int16Array(
      SAMPLES_PER_FRAME,
    );

    for (let i = 0; i < SAMPLES_PER_FRAME; i++) {
      data[i] = buffer.readInt16LE(i * BYTES_PER_SAMPLE);
    }

    return {
      data,
      sampleRate: DEFAULT_AUDIO_FORMAT.sampleRate,
      channels: DEFAULT_AUDIO_FORMAT.channels,
      samplesPerChannel: SAMPLES_PER_FRAME,
    };
  }
}
