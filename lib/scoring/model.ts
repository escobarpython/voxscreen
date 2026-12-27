import type { AcousticFeatures } from "@/lib/audio/acoustics";
import type { Language } from "@/lib/i18n";
import type { IcuAnalysis } from "@/lib/nlp/icu";
import type { LexicalFeatures } from "@/lib/nlp/lexical";
import {
  MIN_ONNX_WORDS,
  MODEL_CARD,
  checkTranscriptQuality,
  type TranscriptGateResult,
  extractMlFeatureVector,
  predictDeterministic,
  type MlPrediction,
} from "@/lib/scoring/onnx";

export { MIN_ONNX_WORDS, MODEL_CARD, checkTranscriptQuality, type MlPrediction, type TranscriptGateResult };

export type BiomarkerStatus = "in_range" | "below_range" | "above_range";

export type Biomarker = {
  key: string;
  value: number;
  unit: string;
  reference: string;
  attention: number;
  status: BiomarkerStatus;
  measured: boolean;
  weight: number;
  contribution: number;
  axisMin: number;
  axisMax: number;
  referenceMin: number;
  referenceMax: number;
  explanationKey: "explanationPause" | "explanationFiller" | "explanationLexical";
};

export type AnalysisMode = "full" | "acoustic-only";

export type ScoringResult = {
  score: number;
  acousticScore: number;
  band: "low" | "moderate" | "elevated" | "inconclusive";
  mode: AnalysisMode;
  insufficientWords: boolean;
  transcriptGateReason?: TranscriptGateResult["reason"];
  algorithmVersion: string;
  ml: MlPrediction | null;
  top: Biomarker[];
  biomarkers: Biomarker[];
};

export type ScoringContext = {
  transcript?: string;
  lang?: Language;
  mlOverride?: MlPrediction | null;
};

export type ScoringEngine = {
  readonly version: string;
  score(
    acoustic: AcousticFeatures,
    lexical: LexicalFeatures | null,
    icu?: IcuAnalysis | null,
    ctx?: ScoringContext
  ): ScoringResult;
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));

function outside(value: number, min: number, max: number, scale = max - min): number {
  return clamp(Math.max(min - value, value - max, 0) / Math.max(0.001, scale));
}

function statusFor(value: number, min: number, max: number): BiomarkerStatus {
  if (value < min) return "below_range";
  if (value > max) return "above_range";
  return "in_range";
}

export class HeuristicScoringEngine implements ScoringEngine {
  readonly version = "voxscreen-acoustic-v2";

  score(
    a: AcousticFeatures,
    l: LexicalFeatures | null,
    icu: IcuAnalysis | null = null
  ): ScoringResult {
    const hasWords = l !== null && l.tokens.length > 0;
    const mode: AnalysisMode = hasWords ? "full" : "acoustic-only";

    const makeMarker = (
      key: string,
      value: number,
      unit: string,
      reference: string,
      attention: number,
      weight: number,
      axisMin: number,
      axisMax: number,
      referenceMin: number,
      referenceMax: number,
      explanationKey: Biomarker["explanationKey"],
      measured: boolean
    ): Biomarker => {
      const att = measured ? clamp(attention) : 0;
      return {
        key,
        value: measured ? value : 0,
        unit,
        reference,
        attention: att,
        status: measured ? statusFor(value, referenceMin, referenceMax) : "in_range",
        measured,
        weight,
        contribution: measured ? att * weight : 0,
        axisMin,
        axisMax,
        referenceMin,
        referenceMax,
        explanationKey,
      };
    };

    const icuCoverage = icu ? icu.icuCoverage : 0;
    const fillersPerMin = l && a.durationSec > 0 ? l.fillers / Math.max(1 / 60, a.durationSec / 60) : 0;

    // Acoustic & linguistic biomarkers (no absolute F0 penalty; relative F0 CV instead)
    const markers: Biomarker[] = [
      makeMarker("pausesPerMin", a.pausesPerMin, "/min", "0–10", outside(a.pausesPerMin, 0, 10, 18), 0.22, 0, 30, 0, 10, "explanationPause", true),
      makeMarker("longPausesPerMin", a.longPausesPerMin, "/min", "0–4", outside(a.longPausesPerMin, 0, 4, 10), 0.24, 0, 16, 0, 4, "explanationPause", true),
      makeMarker("meanPause", a.meanPauseMs / 1000, "s", "0.2–0.8", outside(a.meanPauseMs / 1000, 0.2, 0.8, 1.4), 0.13, 0, 2.5, 0.2, 0.8, "explanationPause", true),
      makeMarker("speechRatio", a.speechToSilenceRatio, "", "> 1.5", clamp((1.5 - a.speechToSilenceRatio) / 1.5), 0.11, 0, 4, 1.5, 4, "explanationPause", true),
      makeMarker("f0Cv", a.f0Cv, "", "0.08–0.35", outside(a.f0Cv, 0.08, 0.35, 0.25), 0.04, 0, 0.5, 0.08, 0.35, "explanationPause", true),
      makeMarker("jitter", a.jitter, "", "0–0.06", outside(a.jitter, 0, 0.06, 0.08), 0.03, 0, 0.15, 0, 0.06, "explanationPause", true),
      makeMarker("rmsStd", a.rmsStd, "", "0.02–0.12", outside(a.rmsStd, 0.02, 0.12, 0.1), 0.02, 0, 0.18, 0.02, 0.12, "explanationPause", true),
      makeMarker("zcr", a.zcrMean, "", "0.02–0.20", outside(a.zcrMean, 0.02, 0.2, 0.18), 0.01, 0, 0.25, 0.02, 0.2, "explanationPause", true),
      makeMarker("icuCoverage", icuCoverage * 100, "%", "50–100", clamp((0.5 - icuCoverage) / 0.5), 0.18, 0, 100, 50, 100, "explanationLexical", hasWords && icu !== null),
      makeMarker("fillers", fillersPerMin, "/min", "0–6", outside(fillersPerMin, 0, 6, 12), 0.18, 0, 20, 0, 6, "explanationFiller", hasWords),
      makeMarker("repetition", (l?.repetitionRate ?? 0) * 100, "%", "0–8", clamp(((l?.repetitionRate ?? 0) * 100 - 8) / 22), 0.10, 0, 35, 0, 8, "explanationFiller", hasWords),
      makeMarker("lexical", l?.mattr ?? 0, "", "0.65–0.95", outside(l?.mattr ?? 0, 0.65, 0.95, 0.35), 0.09, 0, 1, 0.65, 0.95, "explanationLexical", hasWords),
      makeMarker("wpm", l?.wpm ?? 0, "wpm", "90–180", outside(l?.wpm ?? 0, 90, 180, 90), 0.07, 0, 240, 90, 180, "explanationLexical", hasWords),
      makeMarker("pronounRatio", l?.pronounToContentRatio ?? 0, "", "0–0.45", outside(l?.pronounToContentRatio ?? 0, 0, 0.45, 0.55), 0.05, 0, 1.2, 0, 0.45, "explanationLexical", hasWords),
      makeMarker("ttr", l?.ttr ?? 0, "", "0.35–0.85", outside(l?.ttr ?? 0, 0.35, 0.85, 0.5), 0.02, 0, 1, 0.35, 0.85, "explanationLexical", hasWords),
      makeMarker("contentRatio", l?.contentFunctionRatio ?? 0, "", "0.5–2.5", outside(l?.contentFunctionRatio ?? 0, 0.5, 2.5, 2), 0.02, 0, 4, 0.5, 2.5, "explanationLexical", hasWords),
    ];

    const measuredMarkers = markers.filter((m) => m.measured);
    const totalWeight = measuredMarkers.reduce((sum, m) => sum + m.weight, 0);
    const weightedAttention =
      totalWeight > 0 ? measuredMarkers.reduce((sum, m) => sum + m.contribution, 0) / totalWeight : 0;
    const score = Math.round(Math.min(1, weightedAttention * 1.55) * 100);

    return {
      score,
      acousticScore: score,
      band: score < 35 ? "low" : score < 65 ? "moderate" : "elevated",
      mode,
      insufficientWords: false,
      algorithmVersion: this.version,
      ml: null,
      top: [...measuredMarkers].sort((x, y) => y.contribution - x.contribution).slice(0, 3),
      biomarkers: markers,
    };
  }
}

/**
 * Production ONNX Scoring Engine:
 * When a transcript has >= MIN_ONNX_WORDS (15 words), outputs the pure calibrated probability
 * from the validated DementiaBank Pitt Corpus ONNX model (n=497, 5-fold CV AUC 0.8524) as the
 * primary score — with NO unvalidated heuristic blending. Acoustic pause/prosody metrics are
 * computed separately as a complementary Acoustic Biomarkers & Quality panel.
 * When no transcript or < 15 words are present, falls back explicitly to acoustic-only mode.
 */
export class OnnxScoringEngine implements ScoringEngine {
  readonly version = "voxscreen-pitt-onnx-v2";
  private readonly acousticBase = new HeuristicScoringEngine();

  score(
    a: AcousticFeatures,
    l: LexicalFeatures | null,
    icu: IcuAnalysis | null = null,
    ctx?: ScoringContext
  ): ScoringResult {
    const acousticOnly = this.acousticBase.score(a, null, null);
    const gate = l && l.tokens.length > 0 ? checkTranscriptQuality(l, ctx?.lang ?? "en") : null;
    const canRunOnnx = l !== null && icu !== null && gate !== null && gate.ok;
    const insufficientWords = gate !== null && !gate.ok;

    if (!canRunOnnx) {
      return {
        ...acousticOnly,
        acousticScore: acousticOnly.score,
        // Never emit a reassuring "low" band when transcript quality gate rejected the transcript
        band: insufficientWords ? "inconclusive" : acousticOnly.band,
        mode: "acoustic-only",
        insufficientWords,
        transcriptGateReason: gate?.reason,
        algorithmVersion: "voxscreen-acoustic-v2",
        ml: null,
      };
    }

    const base = this.acousticBase.score(a, l, icu);
    const ml =
      ctx?.mlOverride ??
      predictDeterministic(
        extractMlFeatureVector(ctx?.transcript ?? l.tokens.join(" "), ctx?.lang ?? "en", l, icu)
      );

    // Pure validated ONNX calibrated probability (0-100), without unvalidated heuristic blending
    const score = Math.min(100, Math.max(0, Math.round(ml.probability * 100)));

    return {
      ...base,
      score,
      acousticScore: acousticOnly.score,
      band: ml.probability < MODEL_CARD.highSensThreshold ? "low" : ml.probability < 0.65 ? "moderate" : "elevated",
      mode: "full",
      insufficientWords: false,
      algorithmVersion:
        ml.engine === "onnxruntime-web"
          ? "voxscreen-pitt-onnx-v2 (ONNX WASM)"
          : "voxscreen-pitt-onnx-v2 (Linear Fallback)",
      ml,
    };
  }
}

export const scoringEngine: ScoringEngine = new OnnxScoringEngine();
