/** The thread of one recording, as SVG path strings in CSS pixels.
 *  One function for every size: minute strip, timeline, sample pair, history glyph and print.
 *  from, to      seconds shown in this row
 *  centre        y of the middle line; pitch: px for 5 semitones up or down; half: px at full loudness */
export function threadGeometry({ segments, pauses, track, durationSec }, { from, to, width, centre, pitch, half }) {
  const { hopSec, level, f0 } = track;
  const x = (t) => ((t - from) / (to - from)) * width;
  const voiced = Array.from(f0).filter((v) => v > 0).sort((a, b) => a - b);
  const median = voiced[voiced.length >> 1] || 1;
  const offset = (hz) => Math.max(-1, Math.min(1, (12 * Math.log2(hz / median)) / 5)) * pitch;

  // Pitch height for every frame. Gaps are filled only from the same stretch of speech.
  const rise = new Float32Array(level.length);
  for (const s of segments) {
    const a = Math.max(0, Math.floor(s.startSec / hopSec)), b = Math.min(level.length - 1, Math.ceil(s.endSec / hopSec));
    let last = -1;
    for (let i = a; i <= b; i++) {
      if (!f0[i]) continue;
      const here = offset(f0[i]);
      const start = last < 0 ? here : rise[last];
      for (let j = last < 0 ? a : last + 1; j <= i; j++) rise[j] = last < 0 ? here : start + ((here - start) * (j - last)) / (i - last);
      last = i;
    }
    if (last >= 0) for (let j = last + 1; j <= b; j++) rise[j] = rise[last];
  }
  if (segments.length) {
    const first = Math.floor(segments[0].startSec / hopSec), end = Math.min(level.length - 1, Math.ceil(segments.at(-1).endSec / hopSec));
    rise.fill(rise[first], 0, first);
    rise.fill(rise[end], end);
  }
  const at = (list, t) => {
    const p = Math.max(0, Math.min(list.length - 1, t / hopSec)), i = Math.floor(p);
    return list[i] + ((list[i + 1] ?? list[i]) - list[i]) * (p - i);
  };
  const y = (t) => centre - at(rise, t);
  const n = (v) => +v.toFixed(1);

  const speech = [];
  for (const s of segments) {
    if (s.endSec <= from || s.startSec >= to) continue;
    const a = Math.max(from, s.startSec), b = Math.min(to, s.endSec), times = [a];
    for (let i = Math.floor(a / hopSec) + 1; i * hopSec < b; i++) times.push(i * hopSec);
    times.push(b);
    const points = times.map((t) => {
      const p = (t - s.startSec) / (s.endSec - s.startSec);
      return [n(x(t)), y(t), 1.4 + half * at(level, t) * Math.sin(Math.PI * Math.min(1, Math.max(0, p))) ** 0.35];
    });
    const line = (k) => points.map(([px, py, h]) => `${px} ${n(py + k * h)}`);
    speech.push({
      outline: `M${line(-1).join("L")}L${line(1).reverse().join("L")}Z`,
      strands: [-0.5, 0, 0.5].map((k) => `M${line(k).join("L")}`),
    });
  }

  // Everything that is not speech is one line, so the thread never breaks.
  const line = (a, b, kind) => {
    const c = Math.max(from, a), d = Math.min(to, b);
    if (d <= c) return null;
    const mix = (t) => y(a) + (y(b) - y(a)) * ((t - a) / (b - a || 1));
    return { kind, x1: n(x(c)), y1: n(mix(c)), x2: n(x(d)), y2: n(mix(d)) };
  };
  const ends = segments.length
    ? [line(0, segments[0].startSec, "rest"), line(segments.at(-1).endSec, durationSec, "rest")]
    : [line(0, durationSec, "rest")];
  const lines = [
    ...ends,
    ...segments.slice(1).map((s, i) => {
      const a = segments[i].endSec, ms = (s.startSec - a) * 1000;
      return line(a, s.startSec, ms > 1000 ? "long" : ms > 500 ? "short" : "micro");
    }),
  ].filter(Boolean);

  // The length is written in the row that holds the middle of the pause.
  const labels = pauses
    .filter((p) => p.durationMs > 1000)
    .map((p) => ({ mid: (p.startSec + p.endSec) / 2, a: p.startSec, b: p.endSec, seconds: p.durationMs / 1000 }))
    .filter((p) => p.mid >= from && p.mid < to)
    .map((p) => ({ x: n(Math.min(width - 18, Math.max(18, (x(Math.max(from, p.a)) + x(Math.min(to, p.b))) / 2))), seconds: p.seconds }));
  return { x, y, speech, lines, labels };
}
