import type { AnalysisResult, Measure, Pause, Word } from "@/lib/analysis/types";
import type { AcousticFeatures } from "@/lib/audio/acoustics";
import type { Track } from "@/lib/audio/signal";
import type { Session } from "@/lib/history/sessions";
import type { Language } from "@/lib/i18n";
import { analyzeLexical, type LexicalFeatures } from "@/lib/nlp/lexical";
import { pauseContext, timeWords, type ServiceWord } from "@/lib/nlp/timing";
import { FAMILY, buildInsights } from "@/lib/scoring/insights";
import { scoringEngine } from "@/lib/scoring/model";

const WORD_MEASURES = new Set(["fillers", "lexical", "repetition", "ttr", "wpm", "contentRatio"]);

/** Every value sits inside its reference range, so a voice-only analysis adds nothing for words. */
const NO_WORDS: LexicalFeatures = {
  tokens: [],
  ttr: 0.6,
  mattr: 0.8,
  wpm: 130,
  repetitionRate: 0,
  repetitionPositions: [],
  fillerPositions: [],
  contentFunctionRatio: 1,
  fillers: 0,
};

export type AnalysisInput = {
  id: string;
  createdAt: string;
  source: "mic" | "demo";
  sample: 0 | 1 | 2;
  lang: Language;
  signal: AcousticFeatures & { track: Track };
  transcript: string;
  serviceWords?: ServiceWord[];
  audio: AudioBuffer | null;
};

/** Pure: same input, same result. Runs on the main thread in about a millisecond. */
export function assembleResult(input: AnalysisInput): AnalysisResult {
  const { signal, lang } = input;
  const { track, ...acoustic } = signal;
  const transcript = input.transcript.trim();
  const partial = transcript === "";
  const lexical = partial ? null : analyzeLexical(transcript, lang, acoustic.durationSec);
  const scored = scoringEngine.score(acoustic, lexical ?? NO_WORDS);

  const timed = partial
    ? []
    : timeWords(transcript, acoustic.speechSegments, acoustic.durationSec, input.serviceWords);
  const fillers = new Set(lexical?.fillerPositions);
  const repeats = new Set(lexical?.repetitionPositions);
  let group = -1;
  const words: Word[] = timed.map((word, i) => {
    const filler = fillers.has(i);
    const repeated = repeats.has(i) && !filler;
    if (repeated && !(repeats.has(i - 1) && !fillers.has(i - 1))) group++;
    return { ...word, filler, repeat: repeated ? group : null };
  });
  const pauses: Pause[] = acoustic.pauses.map((pause) => ({
    ...pause,
    kind: pause.durationMs > 1000 ? "long" : pause.durationMs > 500 ? "short" : "micro",
    ...pauseContext(pause, timed),
  }));
  const measures: Measure[] = scored.biomarkers.map((marker) => ({
    ...marker,
    family: FAMILY[marker.key],
    measured: !partial || !WORD_MEASURES.has(marker.key),
  }));

  return {
    id: input.id,
    createdAt: input.createdAt,
    source: input.source,
    sample: input.sample,
    lang,
    partial,
    durationSec: acoustic.durationSec,
    transcript,
    segments: acoustic.speechSegments,
    pauses,
    track,
    words,
    acoustic,
    lexical,
    score: scored.score,
    band: scored.band,
    measures,
    insights: buildInsights(measures),
    audio: input.audio,
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** What history keeps. Under 1 KB, no audio, no words. */
export function toSession(result: AnalysisResult): Session {
  const { track, acoustic, lexical } = result;
  const perSecond = Math.round(1 / track.hopSec);
  const level = Array.from({ length: Math.ceil(result.durationSec) }, (_, second) => {
    const slice = track.level.slice(second * perSecond, (second + 1) * perSecond);
    return Math.round((slice.reduce((sum, v) => sum + v, 0) / (slice.length || 1)) * 100);
  });
  return {
    v: 2,
    id: result.id,
    date: result.createdAt,
    lang: result.lang,
    source: result.source,
    score: result.score,
    band: result.band,
    partial: result.partial,
    durationSec: round1(result.durationSec),
    summary: {
      pauses: acoustic.pausesOver500,
      longPauses: acoustic.pausesOver1000,
      fillers: lexical?.fillers ?? 0,
      mattr: lexical?.mattr ?? 0,
      speechRatio: acoustic.speechToSilenceRatio,
    },
    insights: result.insights.map(({ family, share }) => ({ family, share: Math.round(share * 1000) / 1000 })),
    glyph: {
      level,
      pauses: result.pauses
        .filter((p) => p.kind !== "micro")
        .map((p) => [round1(p.startSec), round1(p.durationMs / 1000)]),
    },
  };
}
