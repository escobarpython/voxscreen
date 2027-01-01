import { describe, expect, it } from "vitest";
import pairs from "@/ml/fairness/informal_pairs.json";
import results from "@/ml/fairness/results.json";
import type { Language } from "@/lib/i18n";
import { synthSample } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { canonicalTokens, extractFeatures, matchedIcus } from "@/lib/nlp/canonical";
import { SCORING_VERSION, extractMlFeatureVector, predictDeterministic } from "@/lib/scoring/onnx";

const same = (informal: string, standard: string) =>
  expect(canonicalTokens(informal, "en")).toEqual(canonicalTokens(standard, "en"));
const details = (text: string) => matchedIcus(canonicalTokens(text, "en"), "en");

describe("Informal English", () => {
  it("reads casual and dialect forms as the standard form with the same meaning", () => {
    same("He's tryna reach it 'cause he's gonna fall", "He is trying to reach it because he is going to fall");
    same("The stool's fixin' to tip", "The stool is going to tip");
    same("She ain't payin' attention and the water's a-runnin'", "She is not paying attention and the water is running");
    same("He reaching up and they laughing", "He is reaching up and they are laughing");
  });

  it("does not let a double negative hide the next scene detail", () => {
    same("She don't see nothing", "She do not see anything");
    expect(details("She don't see nothing. Water's on the floor.")).toContain("water");
    // A plain negative still counts as one.
    expect(details("There is no water and nothing on the stool")).toEqual([]);
  });

  it("leaves standard English and other languages alone", () => {
    expect(canonicalTokens("he sees something and they fix it to the wall", "en")).toEqual("he sees something and they fix it to the wall".split(" "));
    expect(canonicalTokens("she brings nothing", "en")).toEqual(["she", "brings", "nothing"]);
    expect(canonicalTokens("ya no hay nada", "es")).toEqual(["ya", "no", "hay", "nada"]);
  });
});

describe("Fairness test set", () => {
  it("has at least 20 English pairs and some Portuguese ones, half of them held out", () => {
    const en = pairs.filter((p) => p.lang === "en");
    expect(en.length).toBeGreaterThanOrEqual(20);
    expect(en.filter((p) => p.split === "heldout")).toHaveLength(en.length / 2);
    expect(pairs.length - en.length).toBeGreaterThanOrEqual(5);
    expect(results.scoring_version_after).toBe(SCORING_VERSION);
  });

  it.each(pairs.map((p, i) => [p.id, i] as const))("gives the same level in TypeScript as in Python: %s", (id, i) => {
    const row = results.pairs[i];
    expect(row.id).toBe(id);
    for (const side of ["standard", "informal"] as const) {
      const lang = pairs[i].lang as Language;
      const p = predictDeterministic(extractMlFeatureVector(pairs[i][side], lang)).probability;
      expect(Math.abs(p - row.after[side].probability)).toBeLessThanOrEqual(1e-5);
      expect(extractFeatures(pairs[i][side], lang).icu_count).toBe(row.after[side].details);
    }
  });

  it("never widens the average gap", () => {
    for (const g of Object.values(results.groups)) expect(g.after.mean_gap).toBeLessThanOrEqual(g.before.mean_gap);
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
