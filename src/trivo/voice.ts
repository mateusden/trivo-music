import type { TrivoApp, VoiceTarget } from "@trivo/sdk";

import { AudioPlayer } from "../audio/audio-player.js";

export class TrivoVoice {
  private player = new AudioPlayer();
  private currentPlayback: Promise<void> | null = null;

  constructor(private readonly app: TrivoApp) {}

  get state() {
    return this.app.voice.state;
  }

  get playbackState() {
    return this.player.state;
  }

  async join(target: VoiceTarget): Promise<void> {
    await this.app.voice.join(target);
  }

  async play(filePath: string): Promise<void> {
    if (this.app.voice.state !== "live") {
      throw new Error("O bot não está conectado a uma chamada com a chave de voz.");
    }

    if (this.currentPlayback) {
      throw new Error("Já existe uma reprodução em andamento.");
    }

    const playback = this.app.voice.speak(
      this.player.play(filePath),
      {
        sampleRate: 48_000,
        channels: 1,
      },
    );

    this.currentPlayback = playback;

    try {
      await playback;
    } finally {
      if (this.currentPlayback === playback) {
        this.currentPlayback = null;
      }
    }
  }

  pause(): void {
    this.player.pause();
  }

  resume(): void {
    this.player.resume();
  }

  stop(): void {
    this.player.stop();
  }

  async leave(): Promise<void> {
    this.stop();
    await this.app.voice.leave();
  }
}
