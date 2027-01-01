import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import benchmark from "@/ml/benchmark.json";
import pairs from "@/ml/fairness/informal_pairs.json";
import results from "@/ml/fairness/results.json";
import { RESULT } from "@/lib/copy";
import { ESTIMATE, EVIDENCE, FAIRNESS, METHOD } from "@/lib/evidence";
import { clipText, clipUrl, resultClips, type SpokenBand } from "@/lib/speech/result-speech";

const LANGS = ["en", "pt", "es"] as const;
const BANDS: SpokenBand[] = ["low", "moderate", "elevated", "experimental", "inconclusive"];
const file = (name: string) => path.resolve(__dirname, "..", name);
const read = (name: string) => readFileSync(file(name), "utf8");

describe("Evidence page", () => {
  it("derives the 1,000-person estimate from the published rates", () => {
    const { sensitivity, specificity } = benchmark.models.logistic_regression.high_sensitivity_operating_point;
    expect(ESTIMATE.found).toBe(Math.round(100 * sensitivity));
    expect(ESTIMATE.falseAlarms).toBe(Math.round(900 * (1 - specificity)));
    expect([ESTIMATE.found, ESTIMATE.missed, ESTIMATE.falseAlarms, ESTIMATE.flagged, ESTIMATE.notFlagged]).toEqual([85, 15, 235, 320, 680]);
    expect(Math.round(ESTIMATE.flagged / ESTIMATE.found)).toBe(4);
  });

  it("reports the bias exactly as measured on the shipped model", () => {
    const all = results.groups["en/all/all"];
    expect([FAIRNESS.pairs, FAIRNESS.flaggedStandard, FAIRNESS.flaggedInformal]).toEqual([all.pairs, all.before.flagged_standard, all.before.flagged_informal]);
    expect([FAIRNESS.medianGap, FAIRNESS.worstGap]).toEqual([all.before.median_gap, all.before.worst_gap]);
    expect(results.ship_gate.passed).toBe(false);
    expect(FAIRNESS.fixFall).toBe(Math.round(results.ship_gate.fall * 100));
    expect(results.ship_gate.rule).toContain(`at least ${FAIRNESS.fixNeeded}%`);
    const row = results.pairs.findIndex((p) => p.id === "en_r05");
    const { standard, informal } = results.pairs[row].before;
    expect(FAIRNESS.example).toEqual({ standard: standard.level, informal: informal.level, details: standard.details });
    expect(informal.details).toBe(standard.details);
    for (const lang of LANGS) {
      const [a, b] = EVIDENCE[lang].bias.quotes.map((q) => q.slice(1, -2));
      expect(pairs[row].standard).toContain(a);
      expect(pairs[row].informal).toContain(b);
    }
  });

  it("says how firm the figures are, with published numbers only", () => {
    const card = read("ml/MODEL_CARD.md").replaceAll("**", "");
    expect(card).toContain(`comparing ${METHOD.candidates} candidates`);
    expect(card).toContain(`${METHOD.incDementia} of ${METHOD.dementia} dementia and ${METHOD.incControl} of ${METHOD.control} control`);
    expect([METHOD.sens, METHOD.spec, METHOD.nestedSens, METHOD.nestedSpec]).toEqual([85.2, 73.9, 85.2, 72]);
    const known = { ...ESTIMATE, ...FAIRNESS, ...METHOD };
    for (const lang of LANGS) for (const [, key] of JSON.stringify(EVIDENCE[lang]).matchAll(/\{(\w+)\}/g)) expect(known).toHaveProperty(key);
  });

  it("never calls the model validated in the pitch documents", () => {
    for (const name of ["README.md", "docs/DEVPOST_SUBMISSION.md"]) expect(read(name)).not.toMatch(/validated in English|fixed a small part|31 points/i);
  });

  it("ships no unfinished text or unqualified claim in the pitch documents", () => {
    for (const name of ["README.md", "docs/DEVPOST_SUBMISSION.md"]) {
      const text = read(name);
      expect(text).not.toMatch(/\[PEDRO|60-second|free, open/i);
      expect(text).toMatch(/free app; MIT code; model weights non-commercial/i);
      for (const fact of ["## Evidence at a glance", "497 English transcripts", "85.2% sensitivity, 73.9% specificity"]) expect(text).toContain(fact);
    }
  });

  it("labels the built-in samples as synthetic beside the level", () => {
    expect(read("components/ScreenView.tsx").match(/isSample && <span className="tag">\{c\.demo\}/g)).toHaveLength(2);
    for (const lang of LANGS) expect(RESULT[lang].demoNote).toMatch(/synthetic|sint[ée]tico/i);
  });

  it("uses one name for the 0-100 number, and says what it is not", () => {
    for (const name of ["README.md", "docs/DEVPOST_SUBMISSION.md", "ml/MODEL_CARD.md", "lib/copy.ts", "components/ScreenView.tsx", "lib/speech/result-speech.json"])
      expect(read(name), name).not.toMatch(/attention level|nível de atenção|nivel de atención|low attention|elevated attention/i);
    for (const lang of LANGS) expect(RESULT[lang].evidence.rows[0][1]).toMatch(/not the chance of having dementia|Não é a chance de ter demência|No es la posibilidad de tener demencia/);
  });

  it("shows the evidence limits beside every result and links samples to them", () => {
    const screen = read("components/ScreenView.tsx");
    expect(screen).toContain("r.evidence.rows.map");
    expect(screen.match(/href="\/evidence"/g)).toHaveLength(2);
    expect(read("components/HomeView.tsx")).toContain('{c.compare.note} <Link href="/evidence">');
    for (const lang of LANGS) {
      const text = JSON.stringify(RESULT[lang].evidence);
      for (const key of ["{samples}", "{threshold}", "{sens}", "{spec}"]) expect(text).toContain(key);
    }
  });

  it("states the assumptions wherever the 1,000-person estimate appears", () => {
    for (const name of ["README.md", "docs/DEVPOST_SUBMISSION.md"])
      for (const fact of ["Hypothetical, not observed", "10%", "85.2% sensitivity", "73.9% specificity", "235", "missed"]) expect(read(name), name).toContain(fact);
  });

  it("calls the estimate an estimate and the pilot a plan", () => {
    expect(LANGS.map((l) => EVIDENCE[l].estimate.tag)).toEqual(["Hypothetical estimate, not observed", "Estimativa hipotética, não observada", "Estimación hipotética, no observada"]);
    expect(LANGS.map((l) => EVIDENCE[l].pilot.tag)).toEqual(["Planned, no partner yet", "Planejado, ainda sem parceiro", "Planificado, aún sin socio"]);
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

  it("names the same level as the screen, and never rules dementia out", () => {
    const screen = read("components/ScreenView.tsx");
    const words = { en: ["low", "moderate", "high"], pt: ["baixo", "moderado", "alto"], es: ["bajo", "moderado", "alto"] };
    for (const label of ["Low level", "Moderate level", "High level", "Nível baixo", "Nivel alto"]) expect(screen).toContain(label);
    for (const lang of LANGS) (["low", "moderate", "elevated"] as const).forEach((band, i) => expect(clipText(lang, band).split(".")[0]).toContain(words[lang][i]));
    expect(clipText("en", "low")).toContain("does not rule out dementia");
    expect(clipText("pt", "low")).toContain("não descarta demência");
    expect(clipText("es", "low")).toContain("no descarta una demencia");
  });

  it("plays only on request and says the voice is synthetic", () => {
    const source = read("components/ResultSpeech.tsx");
    expect(source).not.toMatch(/autoplay/i);
    expect(source).toContain("onClick={playing ? stop : start}");
    for (const lang of LANGS) expect(RESULT[lang].speech.voice).toMatch(/sint[ée]tica|synthetic/i);
  });
});
