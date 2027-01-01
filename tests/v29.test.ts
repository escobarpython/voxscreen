import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ScoreGauge from "@/components/ScoreGauge";
import { assembleResult } from "@/lib/analysis/assemble";
import { synthSample } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { HOME, RESULT } from "@/lib/copy";
import type { Language } from "@/lib/i18n";
import { canonicalTokens, extractFeatures } from "@/lib/nlp/canonical";
import { analyzeIcus } from "@/lib/nlp/icu";
import { analyzeLexical } from "@/lib/nlp/lexical";
import { FEATURE_NAMES, extractMlFeatureVector, isOutOfRange } from "@/lib/scoring/onnx";

const LANGS: Language[] = ["en", "pt", "es"];
const SAMPLE = synthSample("en", 1);
const SIGNAL = analyzeSignal(SAMPLE.mono, SAMPLE.sampleRate);
const analyze = (lang: Language, transcript: string) =>
  assembleResult({
    id: "v29", createdAt: "2026-12-30T12:00:00.000Z", source: "mic", sample: 0, lang, signal: SIGNAL, transcript, audio: null,
  });
const ids = (text: string, lang: Language) => analyzeIcus(text, lang, 30).mentioned.map((m) => m.id);

describe("Training and live transcripts reach the model as the same text", () => {
  const live = "Okay, there's a boy on the step-stool. The sink's overflowing, and his sister's reaching out of the way. You know, the mother's drying dishes.";
  const chat = "okay there's a boy on the stepstool . the sink's overflowing and his sister's reaching outof the way . youknow the the mother's drying dishes .";

  it("ignores CHAT spacing, glued words, capitals and punctuation", () => {
    expect(canonicalTokens(live, "en")).toEqual(canonicalTokens(chat, "en"));
  });

  it("does not let hesitation sounds change the model inputs: the training transcripts had them removed", () => {
    const hesitant = live.replace("a boy", "a, um, boy").replace("The sink's", "Uh, the sink's").replace("reaching", "er, reaching");
    expect([...extractMlFeatureVector(hesitant, "en")]).toEqual([...extractMlFeatureVector(live, "en")]);
    expect(analyzeLexical(hesitant, "en", 20).fillers).toBeGreaterThan(analyzeLexical(live, "en", 20).fillers);
  });

  it("handles accents written as separate characters", () => {
    const text = "A mãe está lavando a louça e a água está caindo no chão.";
    expect(canonicalTokens(text.normalize("NFD"), "pt")).toEqual(canonicalTokens(text, "pt"));
  });
});

describe("Scene elements", () => {
  it("finds elements inside contractions", () => {
    expect(ids("His sister's waiting, the mom's washing up and the water's everywhere.", "en")).toEqual(
      expect.arrayContaining(["girl", "mother", "water"]),
    );
  });

  it("counts something the mother did not notice, but not something that is absent", () => {
    expect(ids("She hasn't noticed that the sink is overflowing.", "en")).toEqual(expect.arrayContaining(["sink", "water"]));
    expect(ids("She doesn't see the water.", "en")).toContain("water");
    expect(ids("Ela não viu que a água está caindo.", "pt")).toContain("water");
    expect(ids("No se da cuenta de que el agua se derrama.", "es")).toContain("water");
    expect(ids("There is no water and there isn't a window.", "en")).toEqual([]);
    expect(ids("Não tem água nem janela.", "pt")).toEqual([]);
    expect(ids("No hay agua ni ventana.", "es")).toEqual([]);
  });

  it("knows everyday forms in every language", () => {
    expect(ids("The sink overflows and she washes a plate.", "en")).toEqual(expect.arrayContaining(["water", "dishes"]));
    expect(ids("O banquinho tá virando e a pia transborda.", "pt")).toEqual(expect.arrayContaining(["falling", "water"]));
    expect(ids("El taburete se está volcando, va a caerse.", "es")).toContain("falling");
  });
});

describe("Portuguese and Spanish", () => {
  it("treats colloquial and standard Portuguese the same", () => {
    expect(canonicalTokens("Ele tá num banquinho pra pegar", "pt")).toEqual(canonicalTokens("Ele está em um banquinho para pegar", "pt"));
  });

  it("separates é / e, está / esta and él / el", () => {
    expect(canonicalTokens("é e está esta", "pt")).toEqual(["é", "e", "está", "esta"]);
    expect(extractFeatures("El niño toma el plato y el vaso", "es").vague_word_rate).toBe(0);
    expect(extractFeatures("El niño toma el plato y el vaso", "es").pronoun_rate).toBe(0);
    expect(extractFeatures("Él toma el plato", "es").pronoun_rate).toBeGreaterThan(0);
    expect(analyzeLexical("el niño toma el plato", "es", 10).pronounToContentRatio).toBe(0);
  });

  it.each(["pt", "es"] as const)("keeps English-only measures neutral in %s", (lang) => {
    const vec = extractMlFeatureVector(synthSample(lang, 1).text, lang);
    const other = extractMlFeatureVector(synthSample(lang, 2).text, lang);
    for (const name of ["mean_content_word_len", "article_rate", "be_rate", "pronoun_rate"])
      expect(vec[FEATURE_NAMES.indexOf(name)]).toBe(other[FEATURE_NAMES.indexOf(name)]);
  });

  it("never shows a validated band, whatever the level", () => {
    for (const lang of ["pt", "es"] as const)
      for (const kind of [1, 2] as const) {
        const result = analyze(lang, synthSample(lang, kind).text);
        expect(result.ml).not.toBeNull();
        expect(result.band).toBe("experimental");
      }
    for (const lang of LANGS) expect(RESULT[lang].summary.experimental).toMatch(/ingl[êé]s|English/);
  });
});

describe("Inconclusive instead of an alarm", () => {
  it("asks for a longer recording under 40 words", () => {
    const r = analyze("en", "A boy is standing on a stool taking cookies from the cupboard while his sister waits and the sink overflows.");
    expect([r.band, r.transcriptGateReason, r.ml]).toEqual(["inconclusive", "too_few_words", null]);
  });

  it("does not judge speech unlike the training transcripts", () => {
    const list = Array(9).fill("boy stool cookies sink water window mother dishes").join(" and the ") + " is in the of it";
    expect(isOutOfRange(extractMlFeatureVector(list, "en"))).toBe(true);
    expect(isOutOfRange(extractMlFeatureVector(SAMPLE.text, "en"))).toBe(false);
    const words = "The boy is on the stool and the water is in the sink. " + "The refrigerator manufacturer's electromagnetic instrumentation demonstrates extraordinary characteristics. ".repeat(5);
    expect(analyze("en", words).transcriptGateReason).toBe("out_of_range");
  });

  it("explains every reason in every language", () => {
    const reasons = ["too_few_words", "degenerate_transcript", "unrecognized_language", "off_topic", "few_scene_elements", "out_of_range"];
    for (const lang of LANGS) expect(Object.keys(RESULT[lang].gate).sort()).toEqual([...reasons].sort());
  });
});

describe("Result wording", () => {
  const expected = {
    en: ["Warning-sign level: 98 of 100. Higher means more warning signs.", "Low", "High"],
    pt: ["Nível de sinais de alerta: 98 de 100. Quanto maior, mais sinais de alerta.", "Baixo", "Alto"],
    es: ["Nivel de señales de alerta: 98 de 100. Cuanto más alto, más señales de alerta.", "Bajo", "Alto"],
  } as const;

  it.each(LANGS)("reads as an alert level, not a grade, in %s", (lang) => {
    const html = renderToStaticMarkup(createElement(ScoreGauge, { score: 98, band: lang === "en" ? "elevated" : "experimental", lang }));
    for (const text of expected[lang]) expect(html).toContain(text);
    expect(html.includes("gauge-track elevated")).toBe(lang === "en");
    expect(renderToStaticMarkup(createElement(ScoreGauge, { score: 98, band: "inconclusive", lang }))).not.toContain("98");
  });

  it("never writes a level as a grade or calls it a probability", () => {
    const read = (file: string) => readFileSync(path.resolve(__dirname, "..", file), "utf8");
    const ui = ["ScreenView", "ScoreGauge", "HistoryPanel", "HomeView"].map((f) => read(`components/${f}.tsx`)).join("\n");
    expect(ui).not.toContain("/100");
    expect(ui + JSON.stringify([HOME, RESULT])).not.toMatch(/probabili|probabilidad/i);
    expect(ui).toContain("{r.ageNote}");
  });

  it("says the model was trained on older adults, without an unverified age range", () => {
    expect(RESULT.en.ageNote).toContain("older adults");
    expect(RESULT.pt.ageNote).toContain("idosos");
    expect(RESULT.es.ageNote).toContain("personas mayores");
    for (const lang of LANGS) expect(RESULT[lang].ageNote).not.toMatch(/\d/);
  });
});
