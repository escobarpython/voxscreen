import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import benchmark from "@/ml/benchmark.json";
import { CHROME, FLOW, HISTORY_PAGE, HOME, RESULT } from "@/lib/copy";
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
  it.each(Object.entries({ CHROME, FLOW, HISTORY_PAGE, HOME, RESULT }))("%s is complete in every language", (_name, copy) => {
    const keys = leaves(copy.en).sort();
    for (const lang of ["pt", "es"] as const) {
      expect(leaves(copy[lang]).sort()).toEqual(keys);
      for (const key of keys) {
        // English is the validated language, so only it has no experimental-use notice.
        if (key !== "/experimental") expect(String(at(copy.en, key)).trim()).not.toBe("");
        expect(String(at(copy[lang], key)).trim(), `${lang}${key}`).not.toBe("");
      }
    }
  });

  it("shows only published metrics and keeps consent off by default", () => {
    const model = benchmark.models.logistic_regression;
    expect(MODEL_CARD.auc).toBe(model.auc);
    expect(MODEL_CARD.highSensSensitivity).toBe(model.high_sensitivity_operating_point.sensitivity);
    expect(MODEL_CARD.samples).toBe(benchmark.dataset.unique_samples);
    expect((model.high_sensitivity_operating_point.specificity * 100).toFixed(1)).toMatch(/^65\.[12]$/);

    const screen = read("components/ScreenView.tsx");
    expect(screen).toContain("[cloudConsent, setCloudConsent] = useState(false)");
    // Closed sections stay mounted and are hidden on screen only, so the PDF keeps the full report.
    expect(screen).toContain('"tab-panel screen-hide"');
    expect(read("app/globals.css")).toContain("@media screen { .screen-hide { display: none !important; } }");
  });
});
