// npm run samples
// fixtures/<lang>-<1|2>.json  full AnalysisResult, for building the UI before the pipeline is ready
// lib/samples/<lang>.json     small version for the landing page
import { mkdirSync, writeFileSync } from "node:fs";
import { assembleResult } from "@/lib/analysis/assemble";
import type { AnalysisResult } from "@/lib/analysis/types";
import { SAMPLE_SCRIPTS, synthSample, type SampleKind, type SampleLang } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";

const round = (n: number, digits: number) => Number(n.toFixed(digits));

function analyzeSample(lang: SampleLang, kind: SampleKind): AnalysisResult {
  const sample = synthSample(lang, kind);
  return assembleResult({
    id: `sample-${lang}-${kind}`,
    createdAt: "2026-01-01T12:00:00.000Z",
    source: "demo",
    sample: kind,
    lang,
    signal: analyzeSignal(sample.mono, sample.sampleRate),
    transcript: sample.text,
    serviceWords: sample.words,
    audio: null,
  });
}

/** Two frames become one: 0.1 s per value is enough for a drawing 590 px wide. */
function forLanding(r: AnalysisResult) {
  const level: number[] = [];
  const f0: number[] = [];
  for (let i = 0; i < r.track.level.length; i += 2) {
    level.push(round((r.track.level[i] + (r.track.level[i + 1] ?? r.track.level[i])) / 2, 2));
    f0.push(Math.round(r.track.f0[i] || r.track.f0[i + 1] || 0));
  }
  return {
    durationSec: round(r.durationSec, 2),
    score: r.score,
    band: r.band,
    wordCount: r.words.length,
    segments: r.segments.map((s) => ({ startSec: round(s.startSec, 2), endSec: round(s.endSec, 2) })),
    fillers: r.words.filter((w) => w.filler).map((w) => round((w.startSec + w.endSec) / 2, 2)),
    track: { hopSec: r.track.hopSec * 2, level, f0 },
  };
}

const forFixture = (r: AnalysisResult) => ({
  ...r,
  track: {
    hopSec: r.track.hopSec,
    level: Array.from(r.track.level, (v) => round(v, 3)),
    f0: Array.from(r.track.f0, (v) => round(v, 1)),
  },
});

mkdirSync("fixtures", { recursive: true });
mkdirSync("lib/samples", { recursive: true });
for (const lang of Object.keys(SAMPLE_SCRIPTS) as SampleLang[]) {
  const results = ([1, 2] as const).map((kind) => analyzeSample(lang, kind));
  results.forEach((r, i) => writeFileSync(`fixtures/${lang}-${i + 1}.json`, JSON.stringify(forFixture(r))));
  writeFileSync(`lib/samples/${lang}.json`, JSON.stringify(results.map(forLanding)));
  console.log(lang, results.map((r) => `${r.score} ${r.band}`).join(", "));
}
