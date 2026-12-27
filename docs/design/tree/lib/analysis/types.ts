import type { AcousticFeatures, Pause as RawPause, Segment } from "@/lib/audio/acoustics";
import type { Track } from "@/lib/audio/signal";
import type { Language } from "@/lib/i18n";
import type { LexicalFeatures } from "@/lib/nlp/lexical";
import type { TimedWord } from "@/lib/nlp/timing";
import type { Family, Insight } from "@/lib/scoring/insights";
import type { Biomarker, ScoringResult } from "@/lib/scoring/model";

export type Band = ScoringResult["band"]; // "low" | "moderate" | "elevated"

export type Pause = RawPause & {
  /** 150 to 500 ms, over 500 ms, over 1000 ms. Only the last two are shown as pauses. */
  kind: "micro" | "short" | "long";
  /** Index in `words` of the word before and after. null when that word has no measured time. */
  afterWord: number | null;
  beforeWord: number | null;
};

export type Word = TimedWord & {
  filler: boolean;
  /** Words of one repeated phrase share a number. null = not a repetition. */
  repeat: number | null;
};

export type Measure = Biomarker & { family: Family; measured: boolean };

export type AnalysisResult = {
  id: string;
  createdAt: string; // ISO 8601
  source: "mic" | "demo";
  sample: 0 | 1 | 2; // 0 for the microphone
  lang: Language; // language that was spoken, not the language of the interface
  partial: boolean; // true = voice only, no transcript
  durationSec: number;
  transcript: string; // as received, with capitals and punctuation. "" when partial
  segments: Segment[]; // stretches of speech
  pauses: Pause[]; // silences between them, in order
  track: Track; // loudness and pitch, one value every 50 ms
  words: Word[]; // [] when partial
  acoustic: AcousticFeatures;
  lexical: LexicalFeatures | null;
  score: number; // 0 to 100, whole number
  band: Band;
  measures: Measure[]; // always 15, in the order of the scoring model
  insights: Insight[]; // always 3
  audio: AudioBuffer | null; // memory only. Never stored, never sent
};
