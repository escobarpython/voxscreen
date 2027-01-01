import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import benchmark from "@/ml/benchmark.json";
import metadata from "@/public/models/model_metadata.json";
import { CHROME, FLOW, HISTORY_PAGE, HOME, META, RESULT } from "@/lib/copy";
import { EVIDENCE } from "@/lib/evidence";
import { MODEL_CARD } from "@/lib/scoring/model";

const read = (file: string) => readFileSync(path.resolve(__dirname, "..", file), "utf8");

/** Every leaf path in a copy tree, so languages can be compared key by key. */
function leaves(value: unknown, at = ""): string[] {
  if (value === null || typeof value !== "object") return [at];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, `${at}/${key}`));
}
const at = (tree: unknown, leaf: string) =>
  leaf.split("/").slice(1).reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], tree);

describe("Interface copy and disclosure", () => {
  it.each(Object.entries({ CHROME, EVIDENCE, FLOW, HISTORY_PAGE, HOME, META, RESULT }))("%s is complete in every language", (_name, copy) => {
    const keys = leaves(copy.en).sort();
    for (const lang of ["pt", "es"] as const) {
      expect(leaves(copy[lang]).sort()).toEqual(keys);
      for (const key of keys) {
        expect(String(at(copy.en, key)).trim()).not.toBe("");
        expect(String(at(copy[lang], key)).trim(), `${lang}${key}`).not.toBe("");
      }
    }
  });

  it("names the model Vox-1 in every language without changing its internal ids", () => {
    for (const lang of ["en", "pt", "es"] as const)
      for (const text of [HOME[lang].faq[3][1], HOME[lang].evidence.plain, HOME[lang].evidence.link, RESULT[lang].scope]) expect(text).toContain("Vox-1");
    expect(read("components/ScreenView.tsx").match(/modelCardTitle: "Vox-1: /g)).toHaveLength(3);
    expect([benchmark.display_name, metadata.display_name]).toEqual(["Vox-1", "Vox-1"]);
    expect([benchmark.model_version, metadata.model_name]).toEqual([MODEL_CARD.modelName, MODEL_CARD.modelName]);
    // Saved sessions are compared by this id, so it must not follow the display name.
    expect(metadata.scoring_version).toBe("voxscreen-pitt-onnx-v2.9");
  });

  it("shows only published metrics and keeps consent off by default", () => {
    const model = benchmark.models.logistic_regression;
    expect(MODEL_CARD.auc).toBe(model.auc);
    expect(MODEL_CARD.highSensSensitivity).toBe(model.high_sensitivity_operating_point.sensitivity);
    expect(MODEL_CARD.samples).toBe(benchmark.dataset.unique_samples);
    expect(MODEL_CARD.highSensSpecificity).toBe(model.high_sensitivity_operating_point.specificity);
    expect(MODEL_CARD.highSensThreshold).toBe(model.high_sensitivity_operating_point.threshold);

    const screen = read("components/ScreenView.tsx");
    expect(screen).toContain("[cloudConsent, setCloudConsent] = useState(false)");
    // Closed sections stay mounted and are hidden on screen only, so the PDF keeps the full report.
    expect(screen).toContain('"tab-panel screen-hide"');
    expect(read("app/globals.css")).toContain("@media screen { .screen-hide { display: none !important; } }");
  });

  it("leads the result with a neutral count, never with what was left out", () => {
    expect([RESULT.pt.count, RESULT.en.count, RESULT.es.count]).toEqual([
      "{n} de {total} elementos citados",
      "{n} of {total} details mentioned",
      "{n} de {total} elementos mencionados",
    ]);
    expect(JSON.stringify([RESULT, FLOW]) + read("components/ScreenView.tsx")).not.toMatch(/esquecid|perdid|forgotten|olvidad/i);
  });

  it("does not call a built-in sample the visitor's speech", () => {
    const own = { pt: /sua fala/i, en: /your speech/i, es: /tu habla/i };
    const sample = { pt: "fala do exemplo", en: "sample's speech", es: "habla del ejemplo" };
    for (const lang of ["pt", "en", "es"] as const)
      for (const text of [...Object.values(RESULT[lang].sampleSummary), RESULT[lang].sampleClinicalLow]) {
        expect(text).not.toMatch(own[lang]);
        expect(text).toContain(sample[lang]);
      }
  });
});
