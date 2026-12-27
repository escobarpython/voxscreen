export type Track = { hopSec: number; level: Float32Array; f0: Float32Array };
export function analyzeSignal(mono: Float32Array, sr: number) {
  const n = mono.length,
    frame = Math.round(sr * 0.025),
    hop = Math.round(sr * 0.01),
    F = Math.max(0, Math.floor((n - frame) / hop) + 1);
  const rms = new Float32Array(F);
  let zcrSum = 0;
  for (let i = 0; i < F; i++) {
    let e = 0,
      z = 0,
      p = mono[i * hop];
    for (let j = 0; j < frame; j++) {
      const v = mono[i * hop + j];
      e += v * v;
      if (v >= 0 !== p >= 0) z++;
      p = v;
    }
    rms[i] = Math.sqrt(e / frame);
    zcrSum += z / frame;
  }
  const sorted = Float32Array.from(rms).sort(),
    q = (f: number) => sorted[Math.min(F - 1, Math.floor(F * f))] ?? 0,
    p90 = q(0.9);
  // Noise floor from the quietest 5 %, capped so continuous speech can never raise the gate above itself.
  const gate = Math.max(0.004, Math.min(q(0.05) * 2.5, p90 * 0.2), p90 * 0.075);
  const segs: { startSec: number; endSec: number }[] = [];
  for (let i = 0, open = -1; i <= F; i++) {
    const on = i < F && rms[i] > gate;
    if (on && open < 0) open = i;
    if (!on && open >= 0) {
      const s = { startSec: (open * hop) / sr, endSec: Math.min(n, i * hop + frame * 0.4) / sr };
      const last = segs.at(-1);
      if (last && s.startSec - last.endSec < 0.15) last.endSec = s.endSec;
      else segs.push(s);
      open = -1;
    }
  }
  const voiced = segs.filter((s) => s.endSec - s.startSec >= 0.06);
  // Pitch: box-decimate to ~8 kHz, normalised autocorrelation, first peak within 87 % of the best one (avoids octave-down errors).
  const D = Math.max(1, Math.round(sr / 8000)),
    rate = sr / D,
    x = new Float32Array(Math.floor(n / D));
  for (let i = 0; i < x.length; i++) {
    let a = 0;
    for (let j = 0; j < D; j++) a += mono[i * D + j];
    x[i] = a / D;
  }
  const hopSec = 0.05,
    T = Math.ceil(n / sr / hopSec),
    level = new Float32Array(T),
    f0 = new Float32Array(T),
    win = Math.round(rate * 0.04),
    lo = Math.floor(rate / 400),
    hi = Math.floor(rate / 65),
    c = new Float32Array(hi + 2);
  let k = 0;
  for (let t = 0; t < T; t++) {
    const at = t * hopSec,
      r = rms[Math.min(F - 1, Math.round((at * sr) / hop))] ?? 0;
    level[t] = Math.min(1, r / (p90 * 1.35 || 1));
    while (k < voiced.length && voiced[k].endSec < at) k++;
    if (!(k < voiced.length && at >= voiced[k].startSec)) {
      level[t] = 0;
      continue;
    }
    if (r < gate * 1.4) continue;
    const s = Math.round(at * rate);
    if (s + win + hi + 1 >= x.length) continue;
    let best = 0;
    for (let L = lo - 1; L <= hi + 1; L++) {
      let xy = 0,
        xx = 1e-9,
        yy = 1e-9;
      for (let j = 0; j < win; j++) {
        const a = x[s + j],
          b = x[s + j + L];
        xy += a * b;
        xx += a * a;
        yy += b * b;
      }
      c[L] = xy / Math.sqrt(xx * yy);
      if (L >= lo && L <= hi && c[L] > best) best = c[L];
    }
    if (best < 0.45) continue;
    for (let L = lo; L <= hi; L++)
      if (c[L] >= best * 0.87 && c[L] >= c[L - 1] && c[L] > c[L + 1]) {
        const d = (c[L - 1] - c[L + 1]) / (2 * (c[L - 1] - 2 * c[L] + c[L + 1]) || 1);
        f0[t] = rate / (L + Math.max(-0.5, Math.min(0.5, d)));
        break;
      }
  }
  const raw = Float32Array.from(f0);
  for (let t = 0; t < T; t++)
    if (raw[t]) {
      const w: number[] = [];
      for (let j = t - 2; j <= t + 2; j++) if (raw[j]) w.push(raw[j]);
      w.sort((a, b) => a - b);
      f0[t] = w[w.length >> 1];
    }
  const pauses = voiced
    .slice(1)
    .map((s, i) => ({
      startSec: voiced[i].endSec,
      endSec: s.startSec,
      durationMs: (s.startSec - voiced[i].endSec) * 1000,
    }))
    .filter((p) => p.durationMs >= 150);
  const mean = (a: ArrayLike<number>) => {
      let s = 0;
      for (let i = 0; i < a.length; i++) s += a[i];
      return a.length ? s / a.length : 0;
    },
    sd = (a: ArrayLike<number>) => {
      const m = mean(a);
      let s = 0;
      for (let i = 0; i < a.length; i++) s += (a[i] - m) ** 2;
      return a.length ? Math.sqrt(s / a.length) : 0;
    };
  const hz = f0.filter((v) => v > 0),
    dur = n / sr,
    speech = voiced.reduce((s, v) => s + v.endSec - v.startSec, 0);
  return {
    durationSec: dur,
    pauses,
    pausesOver500: pauses.filter((p) => p.durationMs > 500).length,
    pausesOver1000: pauses.filter((p) => p.durationMs > 1000).length,
    meanPauseMs: mean(pauses.map((p) => p.durationMs)),
    maxPauseMs: Math.max(0, ...pauses.map((p) => p.durationMs)),
    speechSegments: voiced,
    speechToSilenceRatio: speech / Math.max(0.001, dur - speech),
    rmsMean: mean(rms),
    rmsStd: sd(rms),
    zcrMean: F ? zcrSum / F : 0,
    meanF0Hz: mean(hz),
    f0StdHz: sd(hz),
    track: { hopSec, level, f0 } as Track,
  };
}
