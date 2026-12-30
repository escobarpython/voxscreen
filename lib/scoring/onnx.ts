import type { Language } from "@/lib/i18n";
import { FUNCTION_WORDS, extractFeatures } from "@/lib/nlp/canonical";
import type { LexicalFeatures } from "@/lib/nlp/lexical";
import { hasSceneRelevance } from "@/lib/nlp/relevance";
// Written by ml/export_onnx.py. Weights, limits and metrics are never copied by hand.
import model from "./model.json";

/** Below this there is nothing to analyze at all; between this and MIN_SCORED_WORDS we can still say why. */
const MIN_CHECKED_WORDS = 15;
/** Only 2 of the 241 control transcripts in the training data are shorter than this. */
export const MIN_SCORED_WORDS = model.gates.minWords;
/** No control transcript in the training data names fewer scene elements than this. */
export const MIN_SCENE_ELEMENTS = model.gates.minSceneElements;
/** Portuguese and Spanish have no clinical validation data, so they get no low/moderate/elevated band. */
export const hasValidatedBands = (lang: Language) => lang === "en";

export type TranscriptGateReason =
  | "too_few_words"
  | "degenerate_transcript"
  | "unrecognized_language"
  | "off_topic"
  | "few_scene_elements"
  | "out_of_range";
export type TranscriptGateResult = { ok: boolean; reason?: TranscriptGateReason };

/** Decides whether the model can judge a transcript. Anything else is "inconclusive", never an alarm. */
export function checkTranscriptQuality(lexical: LexicalFeatures, lang: Language = "en"): TranscriptGateResult {
  const reject = (reason: TranscriptGateReason) => ({ ok: false, reason });
  const n = lexical.tokens.length;
  if (n < MIN_CHECKED_WORDS) return reject("too_few_words");
  if (new Set(lexical.normTokens).size < 6) return reject("degenerate_transcript");
  if ((lexical.fillers + lexical.repetitionPositions.length) / n > 0.6) return reject("degenerate_transcript");
  const known = lexical.normTokens.filter((t) => FUNCTION_WORDS[lang].has(t)).length;
  if (known < Math.max(2, Math.ceil(n * 0.12))) return reject("unrecognized_language");

  const text = lexical.tokens.join(" ");
  const features = extractFeatures(text, lang);
  if (features.icu_count === 0 && !hasSceneRelevance(lexical.normTokens, lang)) return reject("off_topic");
  if (features.word_count < MIN_SCORED_WORDS) return reject("too_few_words");
  if (features.icu_count < MIN_SCENE_ELEMENTS) return reject("few_scene_elements");
  if (isOutOfRange(extractMlFeatureVector(text, lang))) return reject("out_of_range");
  return { ok: true };
}

export type MlFeatureContribution = {
  name: string;
  value: number;
  zScore: number;
  contribution: number; // log-odds contribution: coef * zScore
};

export type MlPrediction = {
  probability: number; // 0..1
  score: number; // 0..100
  engine: "onnxruntime-web" | "standardized-logreg";
  fallbackReason?: string;
  modelName: string;
  contributions: MlFeatureContribution[];
};

export const MODEL_CARD = {
  modelName: model.modelName,
  modelFile: "/models/voxscreen_model.onnx",
  modelBytes: model.modelBytes,
  dataset: "DementiaBank Pitt Corpus (Cookie Theft)",
  ...model.metrics,
  highSensThreshold: model.thresholds.highSensitivity,
  elevatedThreshold: model.thresholds.elevated,
} as const;

export const SCORING_VERSION = model.scoringVersion;
export const FEATURE_NAMES: readonly string[] = model.featureNames;
const { mean: MEAN, std: STD, coef: COEF, intercept: INTERCEPT, ood: OOD } = model;
const ENGLISH_ONLY = new Set(model.englishOnlyFeatures);

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

/**
 * Model inputs, in FEATURE_NAMES order (same as model_vector in ml/features.py). English norms for word
 * length, articles, pronouns and clauses do not transfer, so in Portuguese and Spanish those inputs stay
 * at the training mean and neither raise nor lower the result.
 */
export function extractMlFeatureVector(transcript: string, lang: Language): Float32Array {
  const features = extractFeatures(transcript, lang);
  return new Float32Array(
    FEATURE_NAMES.map((name, i) => (lang !== "en" && ENGLISH_ONLY.has(name) ? MEAN[i] : features[name])),
  );
}

/** True when speech is unlike every training transcript: one measure far outside its range, or an unusual mix. */
export function isOutOfRange(vector: Float32Array): boolean {
  const z = Array.from(vector, (v, i) => (v - MEAN[i]) / STD[i]);
  if (vector.some((v, i) => v < OOD.low[i] - 1e-6 || v > OOD.high[i] + 1e-6)) return true;
  const distanceSq = z.reduce((sum, zi, i) => sum + zi * OOD.precision[i].reduce((row, p, j) => row + p * z[j], 0), 0);
  return distanceSq > OOD.maxDistanceSq;
}

/** Deterministic standardized logistic regression (exact mathematical parity with voxscreen_model.onnx). */
export function predictDeterministic(features: Float32Array, fallbackReason?: string): MlPrediction {
  let logit = INTERCEPT;
  const contributions: MlFeatureContribution[] = [];
  for (let i = 0; i < FEATURE_NAMES.length; i++) {
    const value = features[i] ?? 0;
    const zScore = (value - MEAN[i]) / STD[i];
    const contribution = COEF[i] * zScore;
    logit += contribution;
    contributions.push({
      name: FEATURE_NAMES[i],
      value,
      zScore,
      contribution,
    });
  }
  const probability = sigmoid(logit);
  return {
    probability,
    score: Math.round(probability * 100),
    engine: "standardized-logreg",
    fallbackReason,
    modelName: MODEL_CARD.modelName,
    contributions: contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)),
  };
}

// Browser-side onnxruntime-web session cache with race-free shared promise
type OrtModule = typeof import("onnxruntime-web");
let cachedSession: Awaited<ReturnType<OrtModule["InferenceSession"]["create"]>> | null = null;
let cachedOrt: OrtModule | null = null;
let loadPromise: Promise<boolean> | null = null;
let lastLoadError: string | undefined;

/** Warm up onnxruntime-web in the browser; race-free and safe no-op in SSR / Node. */
export async function preloadOnnxSession(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (cachedSession) return true;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    try {
      const ort = await import("onnxruntime-web");
      cachedOrt = ort;
      cachedSession = await ort.InferenceSession.create(MODEL_CARD.modelFile, {
        executionProviders: ["wasm"],
      });
      lastLoadError = undefined;
      return true;
    } catch (err) {
      cachedSession = null;
      lastLoadError = err instanceof Error ? err.message : "ONNX WASM initialization failed";
      loadPromise = null;
      return false;
    }
  })();

  return loadPromise;
}

/** Runs onnxruntime-web inference when loaded in the browser, with visible deterministic fallback. */
export async function predictWithOnnx(features: Float32Array): Promise<MlPrediction> {
  if (typeof window === "undefined") {
    return predictDeterministic(features, "Server-side execution");
  }
  if (!cachedSession) await preloadOnnxSession();
  if (!cachedSession || !cachedOrt) {
    return predictDeterministic(features, lastLoadError ?? "WASM session unavailable");
  }
  try {
    const tensor = new cachedOrt.Tensor("float32", features, [1, FEATURE_NAMES.length]);
    const output = await cachedSession.run({ features: tensor });
    const probs = output.probabilities?.data as Float32Array | undefined;
    const det = predictDeterministic(features);
    const p = probs && probs.length >= 2 ? Number(probs[1]) : det.probability;
    if (!Number.isFinite(p)) {
      return predictDeterministic(features, "Non-finite ONNX probability output");
    }
    const clamped = Math.min(1, Math.max(0, p));
    return {
      ...det,
      probability: clamped,
      score: Math.round(clamped * 100),
      engine: "onnxruntime-web",
      fallbackReason: undefined,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "ONNX inference error";
    return predictDeterministic(features, msg);
  }
}
