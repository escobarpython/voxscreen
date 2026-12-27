import type { AcousticFeatures, Pause as RawPause, Segment } from "@/lib/audio/acoustics";
import type { AudioQuality, Track } from "@/lib/audio/signal";
import type { Language } from "@/lib/i18n";
import type { IcuAnalysis } from "@/lib/nlp/icu";
import type { LexicalFeatures } from "@/lib/nlp/lexical";
import type { TimedWord } from "@/lib/nlp/timing";
import type { Family, Insight } from "@/lib/scoring/insights";
import type { AnalysisMode, Biomarker, MlPrediction, ScoringResult } from "@/lib/scoring/model";

export type Band = ScoringResult["band"];

export type Pause = RawPause & {
  kind: "micro" | "short" | "long";
  afterWord: number | null;
  beforeWord: number | null;
};

export type Word = TimedWord & {
  filler: boolean;
  repeat: number | null;
};

export type Measure = Biomarker & { family: Family };

export type AnalysisResult = {
  id: string;
  createdAt: string;
  source: "mic" | "demo";
  sample: 0 | 1 | 2;
  lang: Language;
  profileId: string;
  partial: boolean;
  insufficientWords: boolean;
  transcriptGateReason?: "too_few_words" | "degenerate_transcript" | "unrecognized_language" | "off_topic";
  mode: AnalysisMode;
  algorithmVersion: string;
  ml: MlPrediction | null;
  acousticScore: number;
  quality: AudioQuality;
  durationSec: number;
  transcript: string;
  segments: Segment[];
  pauses: Pause[];
  track: Track;
  words: Word[];
  acoustic: AcousticFeatures;
  lexical: LexicalFeatures | null;
  icu: IcuAnalysis | null;
  score: number;
  band: Band;
  measures: Measure[];
  insights: Insight[];
  audio: AudioBuffer | null;
};
