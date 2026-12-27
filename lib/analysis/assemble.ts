import type { AnalysisResult, Measure, Pause, Word } from "@/lib/analysis/types";
import type { AcousticFeatures } from "@/lib/audio/acoustics";
import type { Track } from "@/lib/audio/signal";
import type { Session } from "@/lib/history/sessions";
import type { Language } from "@/lib/i18n";
import { analyzeIcus } from "@/lib/nlp/icu";
import { analyzeLexical } from "@/lib/nlp/lexical";
import { pauseContext, timeWords, type ServiceWord } from "@/lib/nlp/timing";
import { FAMILY, buildInsights } from "@/lib/scoring/insights";
import { checkTranscriptQuality, scoringEngine, type MlPrediction } from "@/lib/scoring/model";
import { extractMlFeatureVector, predictWithOnnx } from "@/lib/scoring/onnx";

export type AnalysisInput = {
  id: string;
  createdAt: string;
  source: "mic" | "demo";
  sample: 0 | 1 | 2;
  lang: Language;
  profileId?: string;
  signal: AcousticFeatures & { track: Track };
  transcript: string;
  serviceWords?: ServiceWord[];
  mlOverride?: MlPrediction | null;
  audio: AudioBuffer | null;
};

export function assembleResult(input: AnalysisInput): AnalysisResult {
  const { signal, lang } = input;
  const { track, ...acoustic } = signal;
  const transcript = input.transcript.trim();
  const hasText = transcript !== "";
  const lexical = hasText
    ? analyzeLexical(transcript, lang, acoustic.durationSec, input.serviceWords)
    : null;
  const icu = hasText ? analyzeIcus(transcript, lang, acoustic.durationSec) : null;
  const scored = scoringEngine.score(acoustic, lexical, icu, {
    transcript,
    lang,
    mlOverride: input.mlOverride,
  });
  const partial = scored.mode === "acoustic-only";

  const timed = hasText
    ? timeWords(transcript, acoustic.speechSegments, acoustic.durationSec, input.serviceWords)
    : [];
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
    family: FAMILY[marker.key] ?? "voice",
  }));

  return {
    id: input.id,
    createdAt: input.createdAt,
    source: input.source,
    sample: input.sample,
    lang,
    profileId: input.profileId ?? "self",
    partial,
    insufficientWords: scored.insufficientWords,
    transcriptGateReason: scored.transcriptGateReason,
    mode: scored.mode,
    algorithmVersion: scored.algorithmVersion,
    ml: scored.ml,
    acousticScore: scored.acousticScore,
    quality: acoustic.quality,
    durationSec: acoustic.durationSec,
    transcript,
    segments: acoustic.speechSegments,
    pauses,
    track,
    words,
    acoustic,
    lexical,
    icu,
    score: scored.score,
    band: scored.band,
    measures,
    insights: buildInsights(measures),
    audio: input.audio,
  };
}

/** Browser helper: runs onnxruntime-web on voxscreen_model.onnx before assembling the result. */
export async function assembleResultAsync(input: AnalysisInput): Promise<AnalysisResult> {
  const transcript = input.transcript.trim();
  if (!transcript) return assembleResult(input);
  const lexical = analyzeLexical(transcript, input.lang, input.signal.durationSec, input.serviceWords);
  if (!checkTranscriptQuality(lexical, input.lang).ok) {
    return assembleResult(input);
  }
  const icu = analyzeIcus(transcript, input.lang, input.signal.durationSec);
  const features = extractMlFeatureVector(transcript, input.lang, lexical, icu);
  const mlOverride = await predictWithOnnx(features);
  return assembleResult({ ...input, mlOverride });
}

export function toSession(r: AnalysisResult): Session {
  const perSec = Math.round(1 / r.track.hopSec);
  const level: number[] = [];
  for (let i = 0; i < r.track.level.length; i += perSec) {
    let sum = 0;
    let count = 0;
    for (let j = i; j < Math.min(i + perSec, r.track.level.length); j++) {
      sum += r.track.level[j];
      count++;
    }
    level.push(Math.round((sum / Math.max(1, count)) * 100));
  }
  const pauses: [number, number][] = r.pauses
    .filter((p) => p.durationMs > 500)
    .map((p) => [Math.round(p.startSec * 10) / 10, Math.round(p.durationMs / 100) / 10]);

  return {
    id: r.id,
    date: r.createdAt,
    lang: r.lang,
    source: r.source,
    isDemo: r.source === "demo",
    profileId: r.profileId,
    sample: r.sample,
    score: r.score,
    band: r.band,
    summary: {
      pauses: r.acoustic.pausesOver500,
      longPauses: r.acoustic.pausesOver1000,
      fillers: r.lexical?.fillers ?? 0,
      mattr: Math.round((r.lexical?.mattr ?? 0) * 100) / 100,
      speechRatio: Math.round(r.acoustic.speechToSilenceRatio * 10) / 10,
    },
    v: 2,
    partial: r.partial,
    mode: r.mode,
    icuCount: r.icu?.icuCount,
    snrDb: r.quality.snrDb,
    algorithmVersion: r.algorithmVersion,
    durationSec: Math.round(r.durationSec * 10) / 10,
    insights: r.insights.map((x) => ({ family: x.family, share: Math.round(x.share * 100) / 100 })),
    glyph: { level, pauses },
  };
}
