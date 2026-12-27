// npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { assembleResult, toSession } from "@/lib/analysis/assemble";
import { synthSample, type SampleKind, type SampleLang } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { summaryOf, type Session } from "@/lib/history/sessions";
import { analyzeLexical } from "@/lib/nlp/lexical";

const LANGS: SampleLang[] = ["pt", "en", "es"];
const analyze = (lang: SampleLang, kind: SampleKind, transcript?: string) => {
  const s = synthSample(lang, kind);
  return assembleResult({
    id: "test",
    createdAt: "2026-01-01T12:00:00.000Z",
    source: "demo",
    sample: kind,
    lang,
    signal: analyzeSignal(s.mono, s.sampleRate),
    transcript: transcript ?? s.text,
    serviceWords: s.words,
    audio: null,
  });
};
/** Buzz with ten harmonics, loud for `on` seconds and silent for `off`. */
const tone = (hz: number, seconds: number, on = seconds, off = 0) => {
  const rate = 48000;
  return Float32Array.from({ length: rate * seconds }, (_, i) => {
    const t = i / rate;
    if (off && t % (on + off) > on) return 0;
    let v = 0;
    for (let k = 1; k <= 10; k++) v += Math.sin(2 * Math.PI * hz * k * t) / k;
    return v * 0.1;
  });
};

test("the two samples keep their index in every language", () => {
  const expected = { pt: [9, 70], en: [9, 69], es: [9, 69] };
  for (const lang of LANGS) {
    const [one, two] = [analyze(lang, 1), analyze(lang, 2)];
    assert.deepEqual([one.score, two.score], expected[lang]);
    assert.deepEqual([one.band, two.band], ["low", "elevated"]);
  }
});

test("pitch is measured in the right octave", () => {
  for (const hz of [90, 110, 150, 200, 240, 300]) {
    assert.ok(Math.abs(analyzeSignal(tone(hz, 2), 48000).meanF0Hz - hz) < 1, `${hz} Hz`);
  }
});

test("speech with almost no silence is still speech", () => {
  const r = analyzeSignal(tone(150, 20, 4.6, 0.4), 48000);
  assert.equal(r.speechSegments.length, 4);
  assert.ok(r.speechToSilenceRatio > 8);
});

test("without words the index is partial and only the voice counts", () => {
  const r = analyze("pt", 2, "");
  assert.equal(r.partial, true);
  assert.equal(r.measures.filter((m) => m.measured).length, 9);
  assert.equal(r.measures.filter((m) => !m.measured && m.contribution > 0).length, 0);
  assert.deepEqual([r.words.length, r.lexical, r.score], [0, null, 61]);
});

test("repetition needs the words to be close to each other", () => {
  const far = "Tem um gato na janela e depois, no outro lado da cozinha, tem um cachorro.";
  assert.equal(analyzeLexical(far, "pt", 10).repetitionPositions.length, 0);
  assert.deepEqual(analyzeLexical("A pia… a pia está cheia.", "pt", 10).repetitionPositions, [2, 3]);
});

test("a two-word hesitation counts once", () => {
  assert.equal(analyzeLexical("The boy, you know, is up there.", "en", 10).fillers, 1);
  assert.equal(analyzeLexical("El niño, o sea, está arriba.", "es", 10).fillers, 1);
});

test("history entries stay small and old ones stay readable", () => {
  assert.ok(JSON.stringify(toSession(analyze("pt", 2))).length < 1024);
  const old = { summary: "6 / 2 pauses, 3 fillers, MATTR 0.81, speech ratio 2.4" } as Session;
  assert.deepEqual(summaryOf(old), { pauses: 6, longPauses: 2, fillers: 3, mattr: 0.81, speechRatio: 2.4 });
});
