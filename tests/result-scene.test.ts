import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ResultScene from "@/components/scene/ResultScene";
import { resultMarkup } from "@/components/scene/resultMarkup";
import { RESULT } from "@/lib/copy";
import { KITCHEN_ICUS, type IcuAnalysis, type IcuId } from "@/lib/nlp/icu";

const IDS = KITCHEN_ICUS.map((d) => d.id);
const shapes = (html: string, id: IcuId) => html.match(new RegExp(`<\\w+ data-icu="${id}"[^>]*>|<\\w+[^>]* data-icu="${id}"[^>]*>`, "g")) ?? [];

describe("Result scene", () => {
  it("draws all 12 elements, whatever was mentioned", () => {
    for (const html of [resultMarkup([]), resultMarkup(IDS)]) for (const id of IDS) expect(shapes(html, id).length, id).toBeGreaterThan(0);
  });

  it.each(IDS)("colours only %s when only that was mentioned", (id) => {
    const html = resultMarkup([id]);
    for (const shape of shapes(html, id)) expect(shape).toContain("data-cited");
    for (const other of IDS.filter((x) => x !== id))
      for (const shape of shapes(html, other)) {
        expect(shape).not.toContain("data-cited");
        // An outline: paper inside, the outline colour or a hollow core around it.
        for (const [, colour] of shape.matchAll(/ (?:fill|stroke)="([^"]+)"/g)) expect(["none", "#FBFCFA", "#6F7F77"]).toContain(colour);
      }
  });

  it("shares no ids or animation classes with the test drawing", () => {
    const html = resultMarkup(IDS);
    expect(html).not.toContain("vx-");
    expect(html).not.toContain('class="scene"');
  });

  it.each(["pt", "en", "es"] as const)("names each mentioned element on the drawing in %s", (lang) => {
    const items = KITCHEN_ICUS.map(({ id, label }) => ({ id, label })) as unknown as IcuAnalysis["mentioned"];
    const icu = { mentioned: items.slice(0, 5), missed: items.slice(5), icuCount: 5, totalIcus: 12 } as unknown as IcuAnalysis;
    const html = renderToStaticMarkup(createElement(ResultScene, { icu, lang, copy: RESULT[lang].scene }));
    expect(html.match(/class="scene-label"/g)).toHaveLength(5);
    for (const item of items) expect(html.match(/aria-label="([^"]+)"/)![1]).toContain(item.label[lang].split(" / ")[0]);
  });
});
