import { analyzeSignal } from "@/lib/audio/signal";

export type Pause = { startSec: number; endSec: number; durationMs: number };
export type Segment = { startSec: number; endSec: number };
export type AcousticFeatures = {
  durationSec: number;
  pauses: Pause[];
  pausesOver500: number;
  pausesOver1000: number;
  meanPauseMs: number;
  maxPauseMs: number;
  speechSegments: Segment[];
  speechToSilenceRatio: number;
  rmsMean: number;
  rmsStd: number;
  zcrMean: number;
  meanF0Hz: number;
  f0StdHz: number;
};

export function toMono(buffer: AudioBuffer): Float32Array<ArrayBuffer> {
  const mono = new Float32Array(buffer.length);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < mono.length; i++) mono[i] += data[i] / buffer.numberOfChannels;
  }
  return mono;
}

/** Same name and result as v1, so the old screen keeps working. New code uses the worker. */
export const extractAcoustics = (buffer: AudioBuffer): AcousticFeatures =>
  analyzeSignal(toMono(buffer), buffer.sampleRate);
