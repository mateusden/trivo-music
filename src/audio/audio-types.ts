export interface AudioFrame {
  data: Int16Array;
  sampleRate: number;
  channels: number;
  samplesPerChannel: number;
}

export interface AudioFormat {
  sampleRate: number;
  channels: number;
  bitDepth: 16;
}

export const DEFAULT_AUDIO_FORMAT: AudioFormat = {
  sampleRate: 48_000,
  channels: 1,
  bitDepth: 16,
};

export const FRAME_DURATION_MS = 10;

export const SAMPLES_PER_FRAME =
  (DEFAULT_AUDIO_FORMAT.sampleRate * FRAME_DURATION_MS) / 1000;
