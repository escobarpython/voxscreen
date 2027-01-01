import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import MarketScene, { MARKET_PARTS } from "@/components/scene/MarketScene";
import benchmark from "@/ml/benchmark.json";
import { assembleResultAsync } from "@/lib/analysis/assemble";
import { SAMPLE_SCRIPTS, synthSample } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { HOME } from "@/lib/copy";
import type { Language } from "@/lib/i18n";
import { LANDING_SAMPLES, type LandingSample, type WordMark } from "@/lib/landing/samples";
import { analyzeIcus, KITCHEN_ICUS, stripDiacritics } from "@/lib/nlp/icu";
import { FEATURE_NAMES, MIN_SCENE_ELEMENTS, MIN_SCORED_WORDS } from "@/lib/scoring/onnx";

const LANGS = ["en", "pt", "es"] as const;
const read = (file: string) => readFileSync(path.resolve(__dirname, "..", file), "utf8");

/** Scripted phrases quoted on the page, as [from, to), for samples 1 and 2. */
const EXCERPT = { 1: [2, 3], 2: [5, 9] } as const;

/** Runs a synthetic sample through the same pipeline call the screening page makes. */
async function buildSample(lang: Language, kind: 1 | 2): Promise<LandingSample> {
  const sample = synthSample(lang, kind);
  const r = await assembleResultAsync({
    id: "landing",
    createdAt: "2026-12-27T12:00:00.000Z",
    source: "demo",
    sample: kind,
    lang,
    signal: analyzeSignal(sample.mono, sample.sampleRate),
    transcript: sample.text,
    serviceWords: sample.words,
    audio: null,
  });
  const marked = r.words.map((w, i): [string, WordMark] => {
    const text = r.transcript.slice(w.charStart, r.words[i + 1]?.charStart ?? r.transcript.length).trim();
    if (w.filler) return [text, "hesitation"];
    if (w.repeat !== null) return [text, "repetition"];
    const scene =
      KITCHEN_ICUS.some((d) => d.terms[lang].includes(stripDiacritics(w.text))) && analyzeIcus(w.text, lang, 60).icuCount > 0;
    return [text, scene ? "scene" : ""];
  });
  const starts = [0];
  for (const [phrase] of SAMPLE_SCRIPTS[lang][kind]) starts.push(starts.at(-1)! + phrase.split(" ").length);
  const [from, to] = EXCERPT[kind];
  expect(r.ml).not.toBeNull();
  const fillers = (r.lexical!.fillers / r.lexical!.tokens.length) * 100;
  return {
    score: r.score,
    icuCount: r.icu!.icuCount,
    fillerRate: Math.round(fillers * 10) / 10,
    excerpt: marked.slice(starts[from], starts[to]),
  };
}

describe("Landing page", () => {
  it.each(LANGS)("shows samples that match the real pipeline in %s", async (lang) => {
    for (const kind of [1, 2] as const) expect(LANDING_SAMPLES[lang][kind - 1]).toEqual(await buildSample(lang, kind));
  }, 30000);

  it.each(LANGS)("quotes only published figures in %s", (lang) => {
    const c = HOME[lang];
    const model = benchmark.models.logistic_regression;
    const point = model.high_sensitivity_operating_point;
    const { tp, fn, tn, fp } = point.confusion_matrix;
    const n = (value: number, digits: number) => (lang === "en" ? value.toFixed(digits) : value.toFixed(digits).replace(".", ","));

    expect(c.evidence.auc).toContain(`${n(model.auc_ci95[0], 3)}–${n(model.auc_ci95[1], 3)}`);
    expect(c.evidence.auc).toContain(String(benchmark.dataset.unique_samples));
    for (const count of [tp, tp + fn, fn]) expect(c.evidence.sensitivity[1]).toMatch(new RegExp(`\\b${count}\\b`));
    for (const count of [tn, tn + fp, fp]) expect(c.evidence.specificity[1]).toMatch(new RegExp(`\\b${count}\\b`));
    expect(tp / (tp + fn)).toBeCloseTo(point.sensitivity, 4);
    expect(tn / (tn + fp)).toBeCloseTo(point.specificity, 4);
    expect(c.evidence.threshold).toContain(n(point.threshold * 100, 1));

    const card = read("ml/MODEL_CARD.md").replaceAll("**", "");
    const ppv = benchmark.estimated_ppv_at_high_sensitivity;
    const [low, high] = [ppv["5%"] * 100, ppv["10%"] * 100];
    expect(card).toContain(`${low.toFixed(1)}%–${high.toFixed(1)}%`);
    expect(card).toContain("5%–10% prevalence");
    expect(c.evidence.limits[2][1]).toContain(`${n(low, 1)}–${n(high, 1)}%`);
    expect(c.evidence.limits[2][1]).toContain("5–10%");

    const readme = read("README.md").replaceAll("**", "");
    for (const fact of ["57 million people", "nearly 10 million new cases every year", "over 60% of them in low- and middle-income countries", "84.3% of people aged 60+ with dementia had no diagnosis in 2024"])
      expect(readme).toContain(fact);
    expect(c.why.facts[0][0]).toContain("57");
    expect(c.why.facts[1][0]).toContain("10");
    expect(c.why.gaps.map(([value]) => value.match(/\d+/)![0])).toEqual(["84", "60"]);
    expect(read("components/HomeView.tsx")).toContain("const UNDIAGNOSED = 84;");
    expect(c.faq[2][1]).toContain(String(MIN_SCORED_WORDS));
    expect(c.faq[2][1]).toContain(String(MIN_SCENE_ELEMENTS));
    expect(c.faq[3][1]).toContain(String(FEATURE_NAMES.length));
    // The plain sentence about the AUC says the same as the figure beside it.
    expect(c.evidence.plain).toContain(` ${Math.round(model.auc * 100)} `);
  });

  it("has six blocks in the planned order, with the most private option first", () => {
    const home = read("components/HomeView.tsx");
    expect([...home.matchAll(/<Hero |data-block="(\w+)"/g)].map((m) => m[1] ?? "hero")).toEqual(["hero", "how", "why", "evidence", "privacy", "closing"]);
    expect(read("components/Hero.tsx")).toContain('data-block="hero"');
    expect(LANGS.map((lang) => HOME[lang].compare.names[1])).toEqual(["Speech with fewer details", "Fala com menos detalhes", "Habla con menos detalles"]);
    expect(LANGS.map((lang) => HOME[lang].privacy.routes[0][2])).toEqual(["Stays on device", "Fica no aparelho", "Queda en el equipo"]);
    expect(JSON.stringify(HOME)).not.toMatch(/esquecid|perdid|forgotten|olvidad/i);
  });

  it("keeps the kitchen drawing inside the screening flow", () => {
    expect(read("app/page.tsx") + read("components/HomeView.tsx")).not.toContain("KitchenScene");
    expect(read("components/ScreenView.tsx") + read("app/screen/page.tsx")).toContain("KitchenScene");
  });

  it("opens on a different scene, with five separate elements and some of them in colour", () => {
    const { parts, description } = HOME.en.scene;
    const html = renderToStaticMarkup(createElement(MarketScene, { cited: ["stand", "girl"], labels: parts, description }));
    expect(MARKET_PARTS).toHaveLength(5);
    for (const part of MARKET_PARTS) expect(html).toContain(`data-part="${part}"`);
    expect(html.match(/data-cited/g)).toHaveLength(2);
    // Colour never stands alone: a cited element also carries its name.
    for (const part of MARKET_PARTS) expect(html.includes(`>${parts[part]}<`)).toBe(part === "stand" || part === "girl");
    expect(Object.values(HOME).map((c) => c.scene.description).join(" ")).not.toMatch(/kitchen|cozinha|cocina/i);
  });
});
