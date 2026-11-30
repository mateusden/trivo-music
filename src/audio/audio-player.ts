
import { AudioStream } from "./audio-stream.js";
import type { AudioFrame } from "./audio-types.js";

export type PlayerState = "idle" | "playing" | "paused" | "stopped";

export class AudioPlayer {
  private audioStream = new AudioStream();

  private currentState: PlayerState = "idle";

  private pausePromise: Promise<void> | null = null;
  private resumePause: (() => void) | null = null;

  get state(): PlayerState {
    return this.currentState;
  }

  get isPlaying(): boolean {
    return this.currentState === "playing";
  }

  get isPaused(): boolean {
    return this.currentState === "paused";
  }

  private getState(): PlayerState {
    return this.currentState;
  }

  async *play(filePath: string): AsyncGenerator<AudioFrame> {
    if (this.getState() === "playing" || this.getState() === "paused") {
      throw new Error("Já existe uma reprodução em andamento.");
    }

    this.currentState = "playing";

    const iterator = this.audioStream
      .stream(filePath)[Symbol.asyncIterator]();

    try {
      while (this.getState() !== "stopped") {
        if (this.getState() === "paused" && this.pausePromise) {
          await this.pausePromise;
        }

        if (this.getState() === "stopped") {
          break;
        }

        const result = await iterator.next();

        if (result.done) {
          break;
        }

        if (this.getState() === "stopped") {
          break;
        }

        yield result.value;
      }
    } finally {
      await iterator.return?.(undefined);

      this.currentState = "idle";
      this.pausePromise = null;
      this.resumePause = null;
    }
  }

  pause(): void {
    if (this.getState() !== "playing") {
      return;
    }

    this.currentState = "paused";

    this.pausePromise = new Promise<void>((resolve) => {
      this.resumePause = resolve;
    });
  }

  resume(): void {
    if (this.getState() !== "paused") {
      return;
    }

    this.currentState = "playing";

    this.resumePause?.();

    this.resumePause = null;
    this.pausePromise = null;
  }

  stop(): void {
    if (this.getState() !== "playing" && this.getState() !== "paused") {
      return;
    }

    this.currentState = "stopped";

    this.resumePause?.();

    this.resumePause = null;
    this.pausePromise = null;
  }
}
