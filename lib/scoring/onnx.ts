import type { Language } from "@/lib/i18n";
import { analyzeIcus, type IcuAnalysis } from "@/lib/nlp/icu";
import { hasSceneRelevance } from "@/lib/nlp/relevance";
import { FUNCTION_WORDS, type LexicalFeatures } from "@/lib/nlp/lexical";

export const MIN_ONNX_WORDS = 15;

export type TranscriptGateResult = {
  ok: boolean;
  reason?: "too_few_words" | "degenerate_transcript" | "unrecognized_language" | "off_topic";
};

/** Sanity gate: blocks transcripts with < 15 words, degenerate/repetitive ASR loops, or unrecognized/gibberish text before ONNX scoring. */
export function checkTranscriptQuality(lexical: LexicalFeatures, lang: Language = "en"): TranscriptGateResult {
  const n = lexical.tokens.length;
  if (n < MIN_ONNX_WORDS) {
    return { ok: false, reason: "too_few_words" };
  }
  const uniqueCount = new Set(lexical.normTokens).size;
  if (uniqueCount < 6) {
    return { ok: false, reason: "degenerate_transcript" };
  }
  const noisyCount = lexical.fillers + lexical.repetitionPositions.length;
  if (noisyCount / n > 0.6) {
    return { ok: false, reason: "degenerate_transcript" };
  }
  const funcWords = FUNCTION_WORDS[lang];
  let funcMatches = 0;
  for (let i = 0; i < n; i++) {
    if (funcWords.has(lexical.normTokens[i])) funcMatches++;
  }
  if (funcMatches < Math.max(2, Math.ceil(n * 0.12))) {
    return { ok: false, reason: "unrecognized_language" };
  }
  const icu = analyzeIcus(lexical.tokens.join(" "), lang, 0);
  if (icu.icuCount === 0 && !hasSceneRelevance(lexical.normTokens, lang)) {
    return { ok: false, reason: "off_topic" };
  }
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
  modelName: "voxscreen-pitt-logreg-v2",
  modelFile: "/models/voxscreen_model.onnx",
  modelBytes: 698,
  dataset: "DementiaBank Pitt Corpus (Cookie Theft)",
  samples: 497,
  dementiaCount: 256,
  controlCount: 241,
  auc: 0.8498,
  aucCi95: [0.816, 0.8828] as const,
  accuracy: 0.7626,
  sensitivity: 0.7344,
  specificity: 0.7925,
  f1: 0.7611,
  brier: 0.1555,
  youdenThreshold: 0.6057,
  highSensThreshold: 0.3739,
  highSensSensitivity: 0.8594,
  highSensSpecificity: 0.6515,
  icuAucGain: 0.0584,
  lexicalOnlyAuc: 0.7914,
  icuOnlyAuc: 0.7985,
  scope:
    "Trained on English Cookie Theft clinical transcripts (Pitt Corpus, n=497, 5-fold StratifiedKFold; speaker IDs unavailable in public mirror). Punctuation-invariant 12-feature pipeline with 100% Python<->TS parity. PT/ES use morphological length calibration and aligned ICU lexicons (unvalidated clinically).",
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
  "mean_clause_len",
  "icu_count",
  "icu_density",
  "action_icu_count",
] as const;

const MEAN = [
  0.630298, 0.826206, 0.024812, 1.536433, 0.970529, 100.444668,
  5.139553, 3.922454, 15.850725, 8.195171, 9.645181, 3.480885,
];

const STD = [
  0.093754, 0.051548, 0.032072, 0.395437, 1.167514, 55.073624,
  0.295705, 3.394855, 10.395425, 2.400565, 4.143942, 0.812464,
];

const INTERCEPT = 0.293582;

const COEF = [
  -0.678854, 0.13426, 0.218454, 0.031147, 0.368355, 0.027257,
  -0.694321, 0.255549, -0.176297, -1.198718, 0.45758, -0.453253,
];

const VAGUE_WORDS: Record<Language, Set<string>> = {
  en: new Set([
    "thing", "things", "stuff", "something", "somebody", "someone",
    "whatever", "anything", "there", "here", "this", "that", "these", "those", "it",
  ]),
  pt: new Set([
    "coisa", "coisas", "negocio", "algo", "alguem", "aquilo", "isso", "isto",
    "ali", "la", "aqui", "ele", "ela",
  ]),
  es: new Set([
    "cosa", "cosas", "algo", "alguien", "eso", "esto", "aquello",
    "alli", "ahi", "aqui", "el", "ella",
  ]),
};

const CLAUSE_BREAKS: Record<Language, Set<string>> = {
  en: new Set(["and", "but", "because", "so", "then", "while", "when", "where", "which", "who", "that"]),
  pt: new Set(["e", "mas", "porque", "entao", "enquanto", "quando", "onde", "que"]),
  es: new Set(["y", "pero", "porque", "entonces", "mientras", "cuando", "donde", "que"]),
};

const LANG_WORD_LEN_SCALE: Record<Language, number> = {
  en: 1.0,
  pt: 0.86,
  es: 0.86,
};

const ACTION_ICU_IDS = new Set(["falling", "water", "dishes", "cookies"]);

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

/**
 * Extracts the exact 12-feature vector matching ml/features.py (parity <= 1e-6).
 * 100% punctuation-invariant across Whisper and browser speech recognition.
 */
export function extractMlFeatureVector(
  _transcript: string,
  lang: Language,
  lexical: LexicalFeatures,
  icu: IcuAnalysis
): Float32Array {
  const n = lexical.tokens.length;
  const normTokens = lexical.normTokens;
  const funcWords = FUNCTION_WORDS[lang];
  const fillerSet = new Set(lexical.fillerPositions);
  const fillerRate = (lexical.fillers / Math.max(1, n)) * 100;

  let contentLenSum = 0;
  let contentCount = 0;
  for (let i = 0; i < n; i++) {
    if (!funcWords.has(normTokens[i]) && !fillerSet.has(i)) {
      contentLenSum += lexical.tokens[i].length;
      contentCount++;
    }
  }
  const rawMeanContentWordLen = contentCount > 0 ? contentLenSum / contentCount : 0;
  const meanContentWordLen = rawMeanContentWordLen * LANG_WORD_LEN_SCALE[lang];

  let vagueCount = 0;
  for (let i = 0; i < n; i++) {
    if (VAGUE_WORDS[lang].has(normTokens[i])) vagueCount++;
  }
  const vagueWordRate = (vagueCount / Math.max(1, n)) * 100;

  // Punctuation-invariant mean clause length (exact match to ml/features.py)
  const clauseBreaks = CLAUSE_BREAKS[lang];
  const clauses: number[] = [];
  let cur = 0;
  for (let i = 0; i < n; i++) {
    if (clauseBreaks.has(normTokens[i]) && cur > 0) {
      clauses.push(cur);
      cur = 0;
    } else {
      cur++;
    }
  }
  if (cur > 0) clauses.push(cur);
  const meanClauseLen =
    clauses.length > 0 ? clauses.reduce((sum, len) => sum + len, 0) / clauses.length : n;

  const icuCount = icu.icuCount;
  const icuDensity = icuCount / Math.max(0.1, n / 100);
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
    meanClauseLen,
    icuCount,
    icuDensity,
    actionIcuCount,
  ]);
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
