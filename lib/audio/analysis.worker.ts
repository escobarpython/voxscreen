import { synthSample, type SampleKind, type SampleLang } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import type { ServiceWord } from "@/lib/nlp/timing";

export type WorkerRequest = { id: number } & (
  | { mono: Float32Array<ArrayBuffer>; sampleRate: number }
  | { lang: SampleLang; kind: SampleKind }
);
export type WorkerReply = {
  id: number;
  signal: ReturnType<typeof analyzeSignal>;
  mono: Float32Array<ArrayBuffer>;
  sampleRate: number;
  text: string; // only for samples
  words: ServiceWord[]; // only for samples
};

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  const source = "kind" in data ? synthSample(data.lang, data.kind) : { ...data, text: "", words: [] };
  const { mono, sampleRate, text, words } = source;
  const signal = analyzeSignal(mono, sampleRate);
  const reply: WorkerReply = { id: data.id, signal, mono, sampleRate, text, words };
  const transfer = [mono.buffer, signal.track.level.buffer, signal.track.f0.buffer];
  (self as unknown as { postMessage(message: WorkerReply, transfer: ArrayBufferLike[]): void }).postMessage(reply, transfer);
};
