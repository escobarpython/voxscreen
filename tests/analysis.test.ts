import { describe, expect, it } from "vitest";
import { assembleResult, toSession } from "@/lib/analysis/assemble";
import { synthSample } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { computeBaseline, summaryOf, type Session , resolveSessionProfileName } from "@/lib/history/sessions";
import type { Language } from "@/lib/i18n";
import { analyzeIcus } from "@/lib/nlp/icu";
import { analyzeLexical } from "@/lib/nlp/lexical";
import { HeuristicScoringEngine, OnnxScoringEngine } from "@/lib/scoring/model";

const LANGS: Language[] = ["pt", "en", "es"];

function makeTone(hz: number, seconds: number, onSec = seconds, offSec = 0, sr = 48000): Float32Array {
  const out = new Float32Array(Math.round(seconds * sr));
  const period = onSec + offSec;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    if (offSec === 0 || t % period < onSec) {
      out[i] = 0.2 * Math.sin(2 * Math.PI * hz * t);
    }
  }
  return out;
}

function makeWhiteNoise(seconds: number, amp = 0.15, sr = 16000): Float32Array {
  const out = new Float32Array(Math.round(seconds * sr));
  let seed = 42;
  for (let i = 0; i < out.length; i++) {
    seed = (seed * 16807) % 2147483647;
    out[i] = ((seed / 2147483647) * 2 - 1) * amp;
  }
  return out;
}

function runDemo(lang: Language, kind: 1 | 2, transcriptOverride?: string) {
  const sample = synthSample(lang, kind);
  const signal = analyzeSignal(sample.mono, sample.sampleRate);
  return assembleResult({
    id: `test-${lang}-${kind}`,
    createdAt: "2026-12-27T12:00:00.000Z",
    source: "demo",
    sample: kind,
    lang,
    signal,
    transcript: transcriptOverride ?? sample.text,
    serviceWords: sample.words,
    audio: null,
  });
}

describe("DSP, Audio Quality Gate & Normalization", () => {
  it("rejects absolute silence via Audio Quality Gate", () => {
    const silence = new Float32Array(16000 * 15);
    const sig = analyzeSignal(silence, 16000);
    expect(sig.quality.status).toBe("rejected");
    expect(sig.quality.reasons).toContain("silence");
    expect(sig.speechDurationSec).toBe(0);
  });

  it("rejects constant white noise via Audio Quality Gate", () => {
    const noise = makeWhiteNoise(20, 0.15, 16000);
    const sig = analyzeSignal(noise, 16000);
    expect(sig.quality.status).toBe("rejected");
    expect(sig.quality.reasons).toContain("low_snr");
  });

  it("normalizes low volume (0.02x) and preserves score stability", () => {
    const base = synthSample("en", 2);
    const quiet = new Float32Array(base.mono.length);
    for (let i = 0; i < base.mono.length; i++) quiet[i] = base.mono[i] * 0.02;

    const sigNormal = analyzeSignal(base.mono, base.sampleRate);
    const sigQuiet = analyzeSignal(quiet, base.sampleRate);

    expect(sigQuiet.quality.status).not.toBe("rejected");
    expect(Math.abs(sigQuiet.pausesPerMin - sigNormal.pausesPerMin)).toBeLessThan(2);

    const resNormal = assembleResult({
      id: "n", createdAt: "2026-12-27T00:00:00Z", source: "mic", sample: 0, lang: "en",
      signal: sigNormal, transcript: base.text, serviceWords: base.words, audio: null,
    });
    const resQuiet = assembleResult({
      id: "q", createdAt: "2026-12-27T00:00:00Z", source: "mic", sample: 0, lang: "en",
      signal: sigQuiet, transcript: base.text, serviceWords: base.words, audio: null,
    });
    expect(Math.abs(resQuiet.score - resNormal.score)).toBeLessThanOrEqual(3);
  });

  it("preserves pause detection under moderate constant background noise", () => {
    const base = synthSample("en", 2);
    const noisy = new Float32Array(base.mono.length);
    const noise = makeWhiteNoise(base.mono.length / base.sampleRate, 0.008, base.sampleRate);
    for (let i = 0; i < base.mono.length; i++) noisy[i] = base.mono[i] + (noise[i] ?? 0);

    const sigNoisy = analyzeSignal(noisy, base.sampleRate);
    expect(sigNoisy.pausesOver500).toBeGreaterThan(0);
    expect(sigNoisy.quality.status).not.toBe("rejected");
  });

  it("normalizes pauses per minute identically across 15s and 60s recordings", () => {
    // 3s speech + 2s silence repeated: 12 long pauses per minute regardless of total length
    const shortSig = analyzeSignal(makeTone(160, 18, 3, 2, 16000), 16000);
    const longSig = analyzeSignal(makeTone(160, 63, 3, 2, 16000), 16000);
    expect(Math.abs(shortSig.pausesPerMin - longSig.pausesPerMin)).toBeLessThan(3);
    expect(Math.abs(shortSig.longPausesPerMin - longSig.longPausesPerMin)).toBeLessThan(3);
  });

  it("measures pitch in the right octave and does not bias score by absolute F0", () => {
    for (const hz of [90, 110, 150, 200, 240, 300]) {
      expect(Math.abs(analyzeSignal(makeTone(hz, 2), 48000).meanF0Hz - hz)).toBeLessThan(1.5);
    }
    const deep = analyzeSignal(makeTone(95, 16, 3.5, 0.5, 16000), 16000);
    const high = analyzeSignal(makeTone(260, 16, 3.5, 0.5, 16000), 16000);
    const engine = new HeuristicScoringEngine();
    expect(Math.abs(engine.score(deep, null).score - engine.score(high, null).score)).toBeLessThanOrEqual(2);
  });

  it("detects continuous speech with minimal silence cleanly", () => {
    const sig = analyzeSignal(makeTone(150, 20, 4.6, 0.4), 48000);
    expect(sig.speechSegments.length).toBe(4);
    expect(sig.speechToSilenceRatio).toBeGreaterThan(8);
  });
});

describe("Semantic Scene ICUs & Lexical Analysis", () => {
  it("detects kitchen ICUs accurately across EN, PT, and ES", () => {
    const en = analyzeIcus(
      "A boy on a wobbling stool reaches for cookies in the cupboard while his sister watches. The mother is at the sink where water is overflowing while washing dishes. Outside the window you can see the sunny garden.",
      "en",
      40
    );
    const pt = analyzeIcus(
      "Um menino no banquinho caindo pega biscoitos no armário e a menina olha. A mãe está na pia com água transbordando lavando louça. Pela janela vê-se o jardim ensolarado lá fora.",
      "pt",
      40
    );
    const es = analyzeIcus(
      "Un niño en un taburete tambaleando toma galletas del armario y su hermana espera. La madre está en el fregadero con agua desbordando lavando platos. Por la ventana se ve el jardín soleado afuera.",
      "es",
      40
    );
    expect(en.icuCount).toBe(12);
    expect(pt.icuCount).toBe(12);
    expect(es.icuCount).toBe(12);
    expect(en.icuCoverage).toBe(1);
  });

  it("captures immediate content-word and n-gram repetitions without penalizing distant words (1-to-1 Python parity)", () => {
    expect(analyzeLexical("the boy boy reaches reaches for cookies.", "en", 10).repetitionPositions.length).toBeGreaterThanOrEqual(2);
    expect(analyzeLexical("o menino menino sobe no banco banco.", "pt", 10).repetitionPositions.length).toBeGreaterThanOrEqual(2);
    const far = "Tem um gato na janela e depois, no outro lado da cozinha, tem um cachorro.";
    expect(analyzeLexical(far, "pt", 10).repetitionPositions.length).toBe(0);
  });

  it("avoids PT/ES filler false positives and counts two-word hesitations once", () => {
    expect(analyzeLexical("Isso é um tipo de bolo na cozinha.", "pt", 10).fillers).toBe(0);
    expect(analyzeLexical("La niña mira pues el niño sube.", "es", 10).fillers).toBe(0);
    expect(analyzeLexical("The boy, you know, is up there.", "en", 10).fillers).toBe(1);
    expect(analyzeLexical("El niño, o sea, está arriba.", "es", 10).fillers).toBe(1);
  });

  it("computes inter-word pauses from Whisper word timestamps", () => {
    const lex = analyzeLexical("the boy climbs the stool", "en", 10, [
      { word: "the", start: 0.0, end: 0.2 },
      { word: "boy", start: 0.8, end: 1.1 },
      { word: "climbs", start: 2.5, end: 2.9 },
      { word: "the", start: 3.0, end: 3.1 },
      { word: "stool", start: 3.2, end: 3.6 },
    ]);
    expect(lex.interWordPausesOver400).toBe(2);
    expect(lex.interWordPausesOver1000).toBe(1);
  });
});

describe("Scoring, Biomarker Status, Acoustic-Only & Longitudinal Baseline", () => {
  it("distinguishes below_range vs above_range vs in_range accurately", () => {
    const sample = synthSample("en", 1);
    const sig = analyzeSignal(sample.mono, sample.sampleRate);
    const slowLex = analyzeLexical("boy stool.", "en", 60); // very low WPM (~2 wpm < 90)
    const icu = analyzeIcus("boy stool.", "en", 60); // very low ICU coverage (< 50%)
    const scored = new HeuristicScoringEngine().score(sig, slowLex, icu);

    const wpm = scored.biomarkers.find((m) => m.key === "wpm");
    const icuMarker = scored.biomarkers.find((m) => m.key === "icuCoverage");
    expect(wpm?.status).toBe("below_range");
    expect(icuMarker?.status).toBe("below_range");

    const fastLex = analyzeLexical(Array(230).fill("kitchen").join(" "), "en", 60); // 230 wpm > 180
    const scoredFast = new HeuristicScoringEngine().score(sig, fastLex, icu);
    expect(scoredFast.biomarkers.find((m) => m.key === "wpm")?.status).toBe("above_range");
  });

  it("renormalizes strictly over acoustic features in acoustic-only mode without lexical padding", () => {
    const r = runDemo("pt", 2, "");
    expect(r.partial).toBe(true);
    expect(r.mode).toBe("acoustic-only");
    expect(r.lexical).toBeNull();
    expect(r.icu).toBeNull();
    expect(r.ml).toBeNull();
    expect(r.measures.filter((m) => !m.measured && m.contribution > 0).length).toBe(0);
    expect(r.measures.filter((m) => m.measured).length).toBe(8);
    expect(r.score).toBeGreaterThan(25);
  });

  it("separates fluent Sample 1 from hesitant Sample 2 via OnnxScoringEngine across EN/PT/ES", () => {
    for (const lang of LANGS) {
      const s1 = runDemo(lang, 1);
      const s2 = runDemo(lang, 2);
      expect(s1.ml).not.toBeNull();
      expect(s2.ml).not.toBeNull();
      expect(s2.score).toBeGreaterThan(s1.score + 20);
      expect(s2.band).toBe(lang === "en" ? "elevated" : "experimental");
    }
    expect(new OnnxScoringEngine().version).toContain("onnx");
  });

  it("excludes demo sessions from longitudinal personal baseline and keeps sessions compact", () => {
    const demoSession = toSession(runDemo("pt", 2));
    expect(JSON.stringify(demoSession).length).toBeLessThan(1200);
    expect(demoSession.isDemo).toBe(true);

    const real1: Session = { ...demoSession, id: "r1", source: "mic", isDemo: false, profileId: "self", score: 20 };
    const real2: Session = { ...demoSession, id: "r2", source: "mic", isDemo: false, profileId: "self", score: 30 };
    const enAcoustic: Session = { ...demoSession, id: "r3", lang: "en", mode: "acoustic-only", source: "mic", isDemo: false, profileId: "self", score: 90 };
    const baseline = computeBaseline([demoSession, enAcoustic, real2, real1], "self", undefined, 45, { lang: "pt", mode: "full" });
    expect(baseline.count).toBe(2);
    expect(baseline.meanScore).toBe(25);
    expect(baseline.latestDelta).toBe(20);
    expect(baseline.significantShift).toBe(true);

    const old = { summary: "6 / 2 pauses, 3 fillers, MATTR 0.81, speech ratio 2.4" } as Session;
    expect(summaryOf(old)).toEqual({ pauses: 6, longPauses: 2, fillers: 3, mattr: 0.81, speechRatio: 2.4 });
  });
  it("resolves PDF participant name from the session's own profileId, never an unrelated active profile", () => {
    const profiles = [
      { id: "self", name: "Self", createdAt: "2026-12-27T00:00:00Z" },
      { id: "p-maria", name: "Maria Silva", createdAt: "2026-12-27T00:01:00Z" },
    ];
    expect(resolveSessionProfileName(profiles, "self", "en")).toBe("Self");
    expect(resolveSessionProfileName(profiles, "p-maria", "pt")).toBe("Maria Silva");
    expect(resolveSessionProfileName(profiles, "self", "pt")).toBe("Próprio");
  });

  it("filters computeBaseline by algorithmVersion family and excludes inconclusive sessions", () => {
    const base: Omit<Session, "id" | "score" | "algorithmVersion" | "band"> = {
      date: "2026-12-27T12:00:00Z",
      lang: "en",
      source: "mic",
      isDemo: false,
      profileId: "self",
      sample: 0,
      mode: "full",
      summary: { pauses: 2, longPauses: 0, fillers: 1, mattr: 0.85, speechRatio: 2.5 },
    };
    const sessions: Session[] = [
      { ...base, id: "s-old", score: 92, band: "elevated", algorithmVersion: "voxscreen-pitt-onnx-v1" },
      { ...base, id: "s-inc", score: 5, band: "inconclusive", algorithmVersion: "voxscreen-pitt-onnx-v2 (ONNX WASM)" },
      { ...base, id: "s-v2a", score: 22, band: "low", algorithmVersion: "voxscreen-pitt-onnx-v2 (ONNX WASM)" },
      { ...base, id: "s-v2b", score: 26, band: "low", algorithmVersion: "voxscreen-pitt-onnx-v2 (Linear Fallback)" },
    ];
    const baseline = computeBaseline(sessions, "self", "s-current", 28, {
      lang: "en",
      mode: "full",
      algorithmVersion: "voxscreen-pitt-onnx-v2 (ONNX WASM)",
    });
    expect(baseline.count).toBe(2);
    expect(baseline.meanScore).toBe(24);
    expect(baseline.latestDelta).toBe(4);
    expect(baseline.significantShift).toBe(false);
  });
});
