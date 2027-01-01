import { describe, expect, it } from "vitest";
import pairs from "@/ml/fairness/informal_pairs.json";
import lexicon from "@/lib/nlp/lexicon.json";
import results from "@/ml/fairness/results.json";
import type { Language } from "@/lib/i18n";
import { synthSample } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { extractFeatures } from "@/lib/nlp/canonical";
import { SCORING_VERSION, extractMlFeatureVector, predictDeterministic } from "@/lib/scoring/onnx";

describe("Fairness test set", () => {
  it("has at least 20 English pairs and some Portuguese ones, half of them held out", () => {
    const en = pairs.filter((p) => p.lang === "en");
    expect(en.length).toBeGreaterThanOrEqual(20);
    expect(en.filter((p) => p.split === "heldout")).toHaveLength(en.length / 2);
    expect(pairs.length - en.length).toBeGreaterThanOrEqual(5);
    expect(results.scoring_version).toBe(SCORING_VERSION);
  });

  it.each(pairs.map((p, i) => [p.id, i] as const))("gives the same level in the app as in Python: %s", (id, i) => {
    const row = results.pairs[i];
    expect(row.id).toBe(id);
    for (const side of ["standard", "informal"] as const) {
      const lang = pairs[i].lang as Language;
      const p = predictDeterministic(extractMlFeatureVector(pairs[i][side], lang)).probability;
      expect(Math.abs(p - row.before[side].probability)).toBeLessThanOrEqual(1e-5);
      expect(extractFeatures(pairs[i][side], lang).icu_count).toBe(row.before[side].details);
    }
  });

  it("keeps the candidate fix out of the app while it fails the limit set in advance", () => {
    const held = results.groups["en/all/heldout"];
    const fall = 1 - held.after.median_gap / held.before.median_gap;
    expect(results.ship_gate.passed).toBe(fall >= 0.3);
    expect(results.ship_gate.passed).toBe(false);
    expect(lexicon).not.toHaveProperty("informal");
  });
});

describe("Built-in samples", () => {
  it.each(["en", "pt", "es"] as const)("are clean recordings, with no sound warning, in %s", (lang) => {
    for (const kind of [1, 2] as const) {
      const sample = synthSample(lang, kind);
      expect(analyzeSignal(sample.mono, sample.sampleRate).quality.status).toBe("ok");
    }
  });
});
