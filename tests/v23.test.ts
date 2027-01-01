import { describe, expect, it } from "vitest";
import { assembleResultAsync, toSession } from "@/lib/analysis/assemble";
import { synthSample } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { computeBaseline, type Session } from "@/lib/history/sessions";
import type { Language } from "@/lib/i18n";
import { analyzeIcus } from "@/lib/nlp/icu";
import { analyzeLexical } from "@/lib/nlp/lexical";
import { CURRENT_MODEL_VERSION, scoringEngine } from "@/lib/scoring/model";
import { MODEL_CARD, predictDeterministic, extractMlFeatureVector } from "@/lib/scoring/onnx";

const LANGS: Language[] = ["en", "pt", "es"];

function input(lang: Language, transcript?: string) {
  const sample = synthSample(lang, 1);
  return {
    id: "v23-session",
    createdAt: "2026-12-27T12:00:00.000Z",
    source: "mic" as const,
    sample: 1 as const,
    lang,
    signal: analyzeSignal(sample.mono, sample.sampleRate),
    transcript: transcript ?? sample.text,
    audio: null,
  };
}

const offTopic: Record<Language, string[]> = {
  en: [
    "I went to the store yesterday morning and bought some tickets for my friends before returning home.",
    "The weather is nice today and I went to the football match with my friends yesterday afternoon and we ate pizza afterwards.",
  ],
  pt: [
    "Ontem eu fui ao mercado com meus amigos e depois assistimos ao jogo de futebol durante a tarde inteira.",
  ],
  es: [
    "Ayer fui al mercado con mis amigos y después vimos el partido de fútbol durante toda la tarde.",
  ],
};

const vague: Record<Language, string> = {
  en: "Well I don't really know what this is but someone is doing something and the other one is just standing there.",
  pt: "Bom eu não sei muito bem o que é isso mas alguém está fazendo alguma coisa e o outro está ali parado.",
  es: "Bueno no sé muy bien qué es esto pero alguien está haciendo alguna cosa y el otro está ahí parado.",
};

describe("Transcript safety and longitudinal versions", () => {
  it.each(LANGS)("makes a cleared transcript inconclusive in %s", async (lang) => {
    const original = await assembleResultAsync(input(lang));
    expect(original.mode).toBe("full");
    expect(original.band).not.toBe("inconclusive");

    for (const cleared of ["", "   \n\t ", "... !!!"]) {
      const result = await assembleResultAsync({ ...input(lang), transcript: cleared });
      expect(result.band).toBe("inconclusive");
      expect(result.ml).toBeNull();
      expect(result.mode).toBe("acoustic-only");
      expect(result.insufficientWords).toBe(true);
      expect(result.transcriptGateReason).toBe("too_few_words");
      const session = toSession(result);
      expect(session.band).toBe("inconclusive");
      expect(computeBaseline([session], "self").count).toBe(0);
    }
  });

  it.each(LANGS)("marks coherent off-topic speech as inconclusive in %s", async (lang) => {
    for (const text of offTopic[lang]) {
      const data = input(lang, text);
      const lexical = analyzeLexical(text, lang, data.signal.durationSec);
      const icu = analyzeIcus(text, lang, data.signal.durationSec);
      expect(icu.icuCount).toBe(0);
      const override = predictDeterministic(extractMlFeatureVector(text, lang));
      const sync = scoringEngine.score(data.signal, lexical, icu, { transcript: text, lang, mlOverride: override });
      expect(sync.band).toBe("inconclusive");
      expect(sync.transcriptGateReason).toBe("off_topic");
      expect(sync.ml).toBeNull();

      const result = await assembleResultAsync(data);
      expect(result.band).toBe("inconclusive");
      expect(result.transcriptGateReason).toBe("off_topic");
      expect(result.ml).toBeNull();
      expect(computeBaseline([toSession(result)], "self").count).toBe(0);
    }
  });

  it.each(LANGS)("does not turn a vague description without scene elements into an alarm in %s", async (lang) => {
    const result = await assembleResultAsync(input(lang, `${vague[lang]} ${vague[lang]}`));
    expect(result.icu?.icuCount).toBeLessThan(3);
    expect(result.band).toBe("inconclusive");
    expect(result.transcriptGateReason).toBe("few_scene_elements");
    expect(result.ml).toBeNull();
  });

  it("separates current baselines from sessions scored by earlier versions", async () => {
    const current = toSession(await assembleResultAsync(input("en")));
    expect(CURRENT_MODEL_VERSION).toBe("voxscreen-pitt-onnx-v2.9.1");
    expect(current.algorithmVersion).toBe("voxscreen-pitt-onnx-v2.9.1 (Linear Fallback)");

    const mk = (id: string, score: number, algorithmVersion: string): Session => ({
      ...current, id, score, band: "low", algorithmVersion,
    });
    const legacy = [
      mk("legacy-a", 90, "voxscreen-pitt-onnx-v2 (ONNX WASM)"),
      mk("legacy-b", 80, "voxscreen-pitt-onnx-v2 (Linear Fallback)"),
      mk("v22", 70, "voxscreen-pitt-onnx-v2.2 (ONNX WASM)"),
      mk("v23", 70, "voxscreen-pitt-onnx-v2.3 (ONNX WASM)"),
    ];
    const filter = { lang: "en" as const, mode: "full" as const, algorithmVersion: current.algorithmVersion };
    expect(computeBaseline(legacy, "self", "new", 30, filter).count).toBe(0);

    const sessions = [
      ...legacy,
      mk("new-a", 20, "voxscreen-pitt-onnx-v2.9.1 (ONNX WASM)"),
      mk("new-b", 24, "voxscreen-pitt-onnx-v2.9.1 (Linear Fallback)"),
    ];
    const baseline = computeBaseline(sessions, "self", "new", 30, filter);
    expect(baseline.count).toBe(2);
    expect(baseline.meanScore).toBe(22);
  });

  it("uses the published high-sensitivity threshold for triage", () => {
    const data = input("en");
    const lexical = analyzeLexical(data.transcript, "en", data.signal.durationSec);
    const icu = analyzeIcus(data.transcript, "en", data.signal.durationSec);
    const base = predictDeterministic(extractMlFeatureVector(data.transcript, "en"));
    const bandAt = (probability: number) =>
      scoringEngine.score(data.signal, lexical, icu, {
        transcript: data.transcript,
        lang: "en",
        mlOverride: { ...base, probability, score: Math.round(probability * 100) },
      }).band;
    expect(MODEL_CARD.highSensThreshold).toBe(0.393);
    expect(bandAt(0.3929)).toBe("low");
    expect(bandAt(0.393)).toBe("moderate");
    expect(bandAt(0.39304)).toBe("moderate");
  });
});
