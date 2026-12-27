import type { Language } from "@/lib/i18n";
import type { IcuAnalysis } from "@/lib/nlp/icu";
import type { LexicalFeatures } from "@/lib/nlp/lexical";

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
  modelName: string;
  contributions: MlFeatureContribution[];
};

export const MODEL_CARD = {
  modelName: "voxscreen-pitt-logreg-v1",
  modelFile: "/models/voxscreen_model.onnx",
  modelBytes: 698,
  dataset: "DementiaBank Pitt Corpus (Cookie Theft)",
  samples: 497,
  dementiaCount: 256,
  controlCount: 241,
  auc: 0.8488,
  aucCi95: [0.8133, 0.8824] as const,
  sensitivity: 0.7383,
  specificity: 0.805,
  f1: 0.7683,
  brier: 0.1563,
  icuAucGain: 0.0633,
  lexicalOnlyAuc: 0.7855,
  icuOnlyAuc: 0.8011,
  scope: "Trained on English Cookie Theft clinical transcripts (Pitt Corpus). PT/ES use multilingual ICU & lexical alignment and are experimental.",
} as const;

// Exact parameters from public/models/model_metadata.json (verified parity <= 1.2e-7 with voxscreen_model.onnx)
export const FEATURE_NAMES = [
  "ttr",
  "mattr",
  "repetition_rate",
  "content_function_ratio",
  "filler_rate",
  "word_count",
  "mean_content_word_len",
  "vague_word_rate",
  "mean_utterance_len",
  "icu_count",
  "icu_density",
  "action_icu_count",
] as const;

const MEAN = [
  0.630298, 0.826206, 0.024812, 1.512407, 0.992156, 100.444668,
  5.146042, 3.922454, 8.617072, 9.947686, 11.677903, 3.476861,
];

const STD = [
  0.093754, 0.051548, 0.032072, 0.385778, 1.186722, 55.073624,
  0.295757, 3.394855, 2.740941, 2.904461, 4.900121, 0.827087,
];

const INTERCEPT = 0.316138;

const COEF = [
  -0.760177, 0.240088, 0.306919, -0.09084, 0.345401, 0.096687,
  -0.7109, 0.205205, -0.243625, -1.251439, 0.470709, -0.468657,
];

const VAGUE_WORDS: Record<Language, Set<string>> = {
  en: new Set(["thing", "things", "stuff", "something", "somebody", "someone", "whatever", "anything", "there", "here", "this", "that", "these", "those", "it"]),
  pt: new Set(["coisa", "coisas", "negócio", "algo", "alguém", "aquilo", "isso", "isto", "ali", "lá", "aqui", "ele", "ela"]),
  es: new Set(["cosa", "cosas", "algo", "alguien", "eso", "esto", "aquello", "allí", "ahí", "aquí", "él", "ella"]),
};

const ACTION_ICU_IDS = new Set(["stool", "sink_overflow", "dishes", "cookies"]);

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

export function extractMlFeatureVector(
  transcript: string,
  lang: Language,
  lexical: LexicalFeatures,
  icu: IcuAnalysis
): Float32Array {
  const n = lexical.tokens.length;
  const fillerRate = (lexical.fillers / Math.max(1, n)) * 100;
  const fillerSet = new Set(lexical.fillerPositions);
  const contentTokens = lexical.tokens.filter((_, i) => !fillerSet.has(i) && lexical.tokens[i].length > 2);
  const meanContentWordLen =
    contentTokens.length > 0
      ? contentTokens.reduce((sum, tok) => sum + tok.length, 0) / contentTokens.length
      : 4.5;
  const vagueCount = lexical.tokens.filter((tok) => VAGUE_WORDS[lang].has(tok)).length;
  const vagueWordRate = (vagueCount / Math.max(1, n)) * 100;

  const utterances = transcript
    .split(/[.!?…]+/)
    .map((u) => u.trim())
    .filter((u) => u.length > 0);
  const meanUtteranceLen =
    utterances.length > 0
      ? utterances.reduce((sum, u) => sum + u.split(/\s+/).filter(Boolean).length, 0) / utterances.length
      : n;

  // Scale 12-ICU VoxScreen kitchen coverage to the 15-ICU Pitt Corpus scale used during training
  const scaledIcuCount = icu.icuCoverage * 15;
  const icuDensity = scaledIcuCount / Math.max(0.1, n / 100);
  const actionIcuCount = icu.mentioned.filter((item) => ACTION_ICU_IDS.has(item.id)).length;

  return new Float32Array([
    lexical.ttr,
    lexical.mattr,
    lexical.repetitionRate,
    lexical.contentFunctionRatio,
    fillerRate,
    n,
    meanContentWordLen,
    vagueWordRate,
    meanUtteranceLen,
    scaledIcuCount,
    icuDensity,
    actionIcuCount,
  ]);
}

/** Deterministic standardized logistic regression (exact mathematical parity with voxscreen_model.onnx). */
export function predictDeterministic(features: Float32Array): MlPrediction {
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
    modelName: MODEL_CARD.modelName,
    contributions: contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)),
  };
}

// Optional browser-side onnxruntime-web session cache
type OrtModule = typeof import("onnxruntime-web");
let cachedSession: Awaited<ReturnType<OrtModule["InferenceSession"]["create"]>> | null = null;
let cachedOrt: OrtModule | null = null;
let loadAttempted = false;

/** Warm up onnxruntime-web in the browser; safe no-op in SSR / Node. */
export async function preloadOnnxSession(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (cachedSession) return true;
  if (loadAttempted) return false;
  loadAttempted = true;
  try {
    const ort = await import("onnxruntime-web");
    cachedOrt = ort;
    cachedSession = await ort.InferenceSession.create(MODEL_CARD.modelFile, {
      executionProviders: ["wasm"],
    });
    return true;
  } catch {
    cachedSession = null;
    return false;
  }
}

/** Runs onnxruntime-web inference when loaded in the browser, with exact deterministic fallback. */
export async function predictWithOnnx(features: Float32Array): Promise<MlPrediction> {
  const det = predictDeterministic(features);
  if (typeof window === "undefined") return det;
  if (!cachedSession) await preloadOnnxSession();
  if (!cachedSession || !cachedOrt) return det;
  try {
    const tensor = new cachedOrt.Tensor("float32", features, [1, FEATURE_NAMES.length]);
    const output = await cachedSession.run({ features: tensor });
    const probs = output.probabilities?.data as Float32Array | undefined;
    const p = probs && probs.length >= 2 ? Number(probs[1]) : det.probability;
    if (!Number.isFinite(p)) return det;
    const clamped = Math.min(1, Math.max(0, p));
    return {
      ...det,
      probability: clamped,
      score: Math.round(clamped * 100),
      engine: "onnxruntime-web",
    };
  } catch {
    return det;
  }
}
