import type { AcousticFeatures } from "@/lib/audio/acoustics";
import type { Language } from "@/lib/i18n";
import type { IcuAnalysis } from "@/lib/nlp/icu";
import type { LexicalFeatures } from "@/lib/nlp/lexical";
import {
  MODEL_CARD,
  extractMlFeatureVector,
  predictDeterministic,
  type MlPrediction,
} from "@/lib/scoring/onnx";

export { MODEL_CARD, type MlPrediction };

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
  band: "low" | "moderate" | "elevated";
  mode: AnalysisMode;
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

function statusFor(value: number, min: number, max: number, attention: number): BiomarkerStatus {
  if (attention < 0.05) return "in_range";
  if (value < min) return "below_range";
  if (value > max) return "above_range";
  return "in_range";
}

export class HeuristicScoringEngine implements ScoringEngine {
  readonly version = "voxscreen-v2.0-heuristic";

  score(
    a: AcousticFeatures,
    l: LexicalFeatures | null,
    icu: IcuAnalysis | null = null
  ): ScoringResult {
    const hasWords = l !== null;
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
        status: measured ? statusFor(value, referenceMin, referenceMax, att) : "in_range",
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

    // Sex- and age-invariant acoustic & linguistic biomarkers (no absolute F0 penalty)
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
      band: score < 35 ? "low" : score < 65 ? "moderate" : "elevated",
      mode,
      algorithmVersion: this.version,
      ml: null,
      top: [...measuredMarkers].sort((x, y) => y.contribution - x.contribution).slice(0, 3),
      biomarkers: markers,
    };
  }
}

/**
 * Production ONNX Scoring Engine:
 * Uses the DementiaBank Pitt Corpus model (voxscreen_model.onnx, n=497, 5-fold CV AUC 0.8488)
 * combined with the bias-free acoustic pause/prosody layer when a transcript is available.
 * In acoustic-only mode (no transcript), renormalizes strictly over measured acoustic features.
 */
export class OnnxScoringEngine implements ScoringEngine {
  readonly version = "voxscreen-pitt-onnx-v1";
  private readonly acousticBase = new HeuristicScoringEngine();

  score(
    a: AcousticFeatures,
    l: LexicalFeatures | null,
    icu: IcuAnalysis | null = null,
    ctx?: ScoringContext
  ): ScoringResult {
    const base = this.acousticBase.score(a, l, icu);
    if (!l || !icu) {
      return {
        ...base,
        algorithmVersion: "voxscreen-acoustic-v2",
        ml: null,
      };
    }

    const ml =
      ctx?.mlOverride ??
      predictDeterministic(extractMlFeatureVector(ctx?.transcript ?? l.tokens.join(" "), ctx?.lang ?? "en", l, icu));

    // Combine trained ML linguistic/ICU model (70%) with normalized acoustic pause/prosody score (30%)
    const acousticOnly = this.acousticBase.score(a, null, null);
    const combined = Math.round(ml.probability * 100 * 0.7 + acousticOnly.score * 0.3);
    const score = Math.min(100, Math.max(0, combined));

    return {
      ...base,
      score,
      band: score < 35 ? "low" : score < 65 ? "moderate" : "elevated",
      algorithmVersion: ml.engine === "onnxruntime-web" ? "voxscreen-pitt-onnx-v1 (WASM)" : "voxscreen-pitt-onnx-v1",
      ml,
    };
  }
}

export const scoringEngine: ScoringEngine = new OnnxScoringEngine();
