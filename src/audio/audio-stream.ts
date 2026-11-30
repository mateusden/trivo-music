
import type { AudioFrame } from "./audio-types.js";
import { AudioDecoder } from "./audio-decoder.js";

export class AudioStream {
  private decoder = new AudioDecoder();
  private stopped = false;

  async *stream(filePath: string): AsyncGenerator<AudioFrame> {
    this.stopped = false;

    for await (const frame of this.decoder.decode(filePath)) {
      if (this.stopped) {
        return;
      }

      yield frame;
    }
  }

  stop(): void {
    this.stopped = true;
  }
}
