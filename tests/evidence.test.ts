import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import benchmark from "@/ml/benchmark.json";
import { CHROME, HOME, META, RESULT } from "@/lib/copy";
import { EVIDENCE, FIGURES } from "@/lib/evidence";
import { clipText, clipUrl, resultClips, type SpokenBand } from "@/lib/speech/result-speech";

const LANGS = ["en", "pt", "es"] as const;
const DOCS = ["README.md", "docs/DEVPOST_SUBMISSION.md"];
const BANDS: SpokenBand[] = ["low", "moderate", "elevated", "experimental", "inconclusive"];
const file = (name: string) => path.resolve(__dirname, "..", name);
const read = (name: string) => readFileSync(file(name), "utf8");

describe("Science page and public claims", () => {
  it("shows only published figures", () => {
    const model = benchmark.models.logistic_regression;
    const { sensitivity, specificity } = model.high_sensitivity_operating_point;
    expect(FIGURES).toEqual({
      auc: Number(model.auc.toFixed(3)),
      sens: Number((sensitivity * 100).toFixed(1)),
      spec: Number((specificity * 100).toFixed(1)),
      samples: benchmark.dataset.unique_samples,
      dementia: benchmark.dataset.dementia_count,
      control: benchmark.dataset.control_count,
    });
    expect([FIGURES.auc, FIGURES.sens, FIGURES.spec]).toEqual([0.874, 85.2, 73.9]);
    for (const lang of LANGS) {
      expect(EVIDENCE[lang].results.rates[0][1]).toContain(` ${Math.round(sensitivity * 100)} `);
      expect(EVIDENCE[lang].results.rates[1][1]).toContain(` ${Math.round(specificity * 100)} `);
      for (const [, key] of JSON.stringify(EVIDENCE[lang]).matchAll(/\{(\w+)\}/g)) expect(FIGURES).toHaveProperty(key);
    }
  });

  it("never claims clinical validation, clearance or a diagnosis", () => {
    const site = JSON.stringify([CHROME, HOME, META, RESULT, EVIDENCE]);
    for (const text of [site, ...DOCS.map(read)])
      expect(text).not.toMatch(/clinically (validated|proven)|validado clinicamente|validado clínicamente|(FDA|ANVISA)[- ](approved|cleared)|replaces? (the|your) doctor|substitui o médico/i);
  });

  it("ships finished pitch documents with the test named beside the accuracy", () => {
    for (const name of DOCS) {
      const text = read(name);
      expect(text, name).not.toMatch(/\[PEDRO|TODO|free, open/i);
      for (const fact of ["https://voxscreen.sterra.dev", "497 English", "cross-validation", "85.2%", "non-commercial"]) expect(text, name).toContain(fact);
    }
  });

  it("keeps exactly one short disclaimer on the result screen", () => {
    expect(LANGS.map((l) => RESULT[l].aid)).toEqual(["A screening aid, not a diagnosis.", "Um apoio à triagem, não um diagnóstico.", "Un apoyo al cribado, no un diagnóstico."]);
    expect(read("components/ScreenView.tsx").match(/\{r\.aid\}/g)).toHaveLength(1);
  });

  it("marks built-in samples as examples, on screen and in the PDF", () => {
    expect(read("components/ScreenView.tsx").match(/\{r\.demoNote\}/g)).toHaveLength(2);
    for (const lang of LANGS) expect(RESULT[lang].demoNote).toMatch(/^(Example|Exemplo|Ejemplo)\./);
  });

  it("uses one name for the 0-100 number", () => {
    for (const name of [...DOCS, "ml/MODEL_CARD.md", "lib/copy.ts", "components/ScreenView.tsx", "lib/speech/result-speech.json"])
      expect(read(name), name).not.toMatch(/attention level|nível de atenção|nivel de atención|low attention|elevated attention/i);
  });
});

describe("Spoken result", () => {
  it.each(LANGS)("has a playable clip and matching text for every outcome in %s", (lang) => {
    for (const band of BANDS)
      for (let count = 0; count <= 12; count++) {
        const clips = resultClips(band, count);
        expect(clips).toEqual(band === "inconclusive" ? ["inconclusive"] : [`count-${count}`, band]);
        for (const clip of clips) {
          const mp3 = file(`public${clipUrl(lang, clip)}`);
          expect(existsSync(mp3), mp3).toBe(true);
          expect(statSync(mp3).size).toBeGreaterThan(8_000);
          expect(clipText(lang, clip).length).toBeGreaterThan(20);
        }
      }
    expect(new Set(Array.from({ length: 13 }, (_, n) => clipText(lang, `count-${n}`))).size).toBe(13);
  });

  it("names the same level as the screen, and always points to a health professional", () => {
    const screen = read("components/ScreenView.tsx");
    const words = { en: ["low", "moderate", "high"], pt: ["baixo", "moderado", "alto"], es: ["bajo", "moderado", "alto"] };
    for (const label of ["Low level", "Moderate level", "High level", "Nível baixo", "Nivel alto"]) expect(screen).toContain(label);
    for (const lang of LANGS) (["low", "moderate", "elevated"] as const).forEach((band, i) => expect(clipText(lang, band).split(".")[0]).toContain(words[lang][i]));
    const care = { en: "talk to a health professional", pt: "converse com um profissional de saúde", es: "habla con un profesional de salud" };
    const aid = { en: "not a diagnosis", pt: "não um diagnóstico", es: "no un diagnóstico" };
    for (const lang of LANGS) {
      expect(clipText(lang, "low")).toContain(care[lang]);
      for (const band of ["low", "moderate", "elevated", "experimental"]) expect(clipText(lang, band)).toContain(aid[lang]);
    }
  });

  it("plays only on request and says the voice is synthetic", () => {
    const source = read("components/ResultSpeech.tsx");
    expect(source).not.toMatch(/autoplay/i);
    expect(source).toContain("onClick={playing ? stop : start}");
    for (const lang of LANGS) expect(RESULT[lang].speech.voice).toMatch(/sint[ée]tica|synthetic/i);
  });
});
