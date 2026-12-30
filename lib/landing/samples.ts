import type { Language } from "@/lib/i18n";
import data from "./samples.json";

export type WordMark = "" | "scene" | "hesitation" | "repetition";

/** Precomputed from the synthetic samples so the landing page never loads the scorer.
 *  tests/landing.test.ts rebuilds it with the real pipeline and compares. */
export type LandingSample = {
  score: number;
  icuCount: number;
  fillerRate: number;
  excerpt: [text: string, mark: WordMark][];
};

export const LANDING_SAMPLES = data as unknown as Record<Language, LandingSample[]>;
