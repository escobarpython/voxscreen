import { describe, expect, it } from "vitest";
import parityData from "./fixtures/parity.json";
import { analyzeIcus } from "@/lib/nlp/icu";
import { analyzeLexical } from "@/lib/nlp/lexical";
import { canonicalTokens } from "@/lib/nlp/canonical";
import { FEATURE_NAMES, MIN_SCORED_WORDS, extractMlFeatureVector, isOutOfRange, predictDeterministic } from "@/lib/scoring/onnx";
import { scoringEngine } from "@/lib/scoring/model";
import type { Language } from "@/lib/i18n";
import { analyzeSignal } from "@/lib/audio/signal";
import { synthSample } from "@/lib/audio/samples";

type Fixture = { id: string; lang: Language; transcript: string; tokens: string[]; features: number[]; probability: number; out_of_range: boolean };

const MOCK_SAMPLE = synthSample("en", 1);
const MOCK_ACOUSTIC = analyzeSignal(MOCK_SAMPLE.mono, MOCK_SAMPLE.sampleRate);

describe("Python <-> TypeScript ML Feature & ONNX Parity", () => {
  const groups = { ...parityData } as unknown as Record<string, Fixture[]>;
  const fixtures = [...groups.synthetic_fixtures, ...groups.parallel_multilingual, ...groups.edge_cases];

  it.each(fixtures.map((f) => [f.id, f] as const))("matches Python tokens, model inputs, output and range check: %s", (_id, f) => {
    expect(canonicalTokens(f.transcript, f.lang)).toEqual(f.tokens);
    const vec = extractMlFeatureVector(f.transcript, f.lang);
    expect([...FEATURE_NAMES]).toEqual(parityData.feature_names);
    expect(vec.length).toBe(18);
    for (let i = 0; i < vec.length; i++) expect(Math.abs(vec[i] - f.features[i]), FEATURE_NAMES[i]).toBeLessThanOrEqual(1e-5);
    expect(Math.abs(predictDeterministic(vec).probability - f.probability)).toBeLessThanOrEqual(1e-5);
    expect(isOutOfRange(vec)).toBe(f.out_of_range);
  });

  it("is 100% punctuation-invariant across Whisper (punctuated) and Web Speech API (unpunctuated)", () => {
    const sample = parityData.synthetic_fixtures[0].transcript;
    const stripped = sample.replace(/[.!?,;:…]/g, " ");
    expect([...extractMlFeatureVector(stripped.toLowerCase(), "en")]).toEqual([...extractMlFeatureVector(sample, "en")]);
  });

  it("guards against negated ICU mentions", () => {
    const negated = "There is no boy, not a stool, no cookies, and no water in this room.";
    const icu = analyzeIcus(negated, "en", 20);
    expect(icu.icuCount).toBe(0);
  });

  it("blocks degenerate/repetitive ASR loops (e.g. 'Oh oh Ho Oh Oh...') before ONNX scoring", () => {
    const gibberish = "Oh oh ho oh oh um uh oh oh ho oh oh um uh oh oh ho oh";
    const lex = analyzeLexical(gibberish, "en", 20);
    const icu = analyzeIcus(gibberish, "en", 20);
    const scored = scoringEngine.score(MOCK_ACOUSTIC, lex, icu, { transcript: gibberish, lang: "en" });
    expect(scored.mode).toBe("acoustic-only");
    expect(scored.band).toBe("inconclusive");
    expect(scored.insufficientWords).toBe(true);
    expect(scored.transcriptGateReason).toBe("degenerate_transcript");
    expect(scored.ml).toBeNull();
  });

  it("requires at least MIN_SCORED_WORDS (40) words before running the ONNX lexical model and avoids 70/30 heuristic blending", () => {
    const shortText = "A boy is getting cookies from the jar.";
    const shortLex = analyzeLexical(shortText, "en", 12);
    const shortIcu = analyzeIcus(shortText, "en", 12);
    expect(shortLex.tokens.length).toBeLessThan(MIN_SCORED_WORDS);
    const shortScored = scoringEngine.score(MOCK_ACOUSTIC, shortLex, shortIcu, { transcript: shortText, lang: "en" });
    expect(shortScored.mode).toBe("acoustic-only");
    expect(shortScored.band).toBe("inconclusive");
    expect(shortScored.insufficientWords).toBe(true);
    expect(shortScored.ml).toBeNull();

    // Full transcript uses pure calibrated ONNX probability without 70/30 blending
    const fullFixture = parityData.synthetic_fixtures[0];
    const fullLex = analyzeLexical(fullFixture.transcript, "en", 40);
    const fullIcu = analyzeIcus(fullFixture.transcript, "en", 40);
    const fullScored = scoringEngine.score(MOCK_ACOUSTIC, fullLex, fullIcu, {
      transcript: fullFixture.transcript,
      lang: "en",
    });
    expect(fullScored.mode).toBe("full");
    expect(fullScored.ml).not.toBeNull();
    expect(fullScored.score).toBe(Math.round(fullScored.ml!.probability * 100));
  });
  it("blocks varied non-language gibberish ('asdf qwer zxcv...') as inconclusive", () => {
    const gibberish =
      "asdf qwer zxcv hjkl tyui opnm vbnm ghjk rtyu fghj cvbn wert dfgh xcvb yuio jklm";
    const lex = analyzeLexical(gibberish, "en", 25);
    const icu = analyzeIcus(gibberish, "en", 25);
    const scored = scoringEngine.score(MOCK_ACOUSTIC, lex, icu, { transcript: gibberish, lang: "en" });
    expect(scored.band).toBe("inconclusive");
    expect(scored.transcriptGateReason).toBe("unrecognized_language");
    expect(scored.ml).toBeNull();
  });

  it("handles EN contracted negations, non-water 'running', PT 'há'/plurals, and ES sentence-initial 'Este'", () => {
    const negIcu = analyzeIcus("The boy isn't standing on the stool and the boy is running.", "en", 20);
    expect(negIcu.mentioned.some((m) => m.id === "stool")).toBe(false);
    expect(negIcu.mentioned.some((m) => m.id === "water")).toBe(false);

    const ptLex = analyzeLexical("Na cozinha há uma janela e dois meninos e duas meninas perto do armário.", "pt", 20);
    expect(ptLex.fillers).toBe(0);
    const ptIcu = analyzeIcus("Na cozinha há uma janela e dois meninos e duas meninas perto do armário.", "pt", 20);
    expect(ptIcu.mentioned.some((m) => m.id === "boy")).toBe(true);
    expect(ptIcu.mentioned.some((m) => m.id === "girl")).toBe(true);

    const esLex = analyzeLexical("Este niño está en la cocina mirando la ventana con su hermana.", "es", 20);
    expect(esLex.fillers).toBe(0);
  });

  it("does not falsely block natural 3-clause repetitions", () => {
    const natural =
      "The mother is washing the dishes. The boy is washing the dishes. The girl is washing the dishes. The water is running over in the sink and the boy is on the stool getting cookies from the cupboard while his sister waits for one near the window.";
    const lex = analyzeLexical(natural, "en", 20);
    const icu = analyzeIcus(natural, "en", 20);
    const scored = scoringEngine.score(MOCK_ACOUSTIC, lex, icu, { transcript: natural, lang: "en" });
    expect(scored.mode).toBe("full");
    expect(scored.band).not.toBe("inconclusive");
  });
});
