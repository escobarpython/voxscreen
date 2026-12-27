// Voice-Ribbon reference implementation. No dependencies. x is always time.
export const EXCERPT = [
  // seconds. Same thread in every language.
  { k: "voice", a: 0.3, b: 4.1, lvl: 0.64 },
  { k: "short", a: 4.1, b: 4.8 },
  { k: "voice", a: 4.8, b: 5.5, lvl: 0.5 },
  { k: "hes", a: 5.5, b: 6.2 },
  { k: "long", a: 6.2, b: 7.6 },
  { k: "voice", a: 7.6, b: 9.72, lvl: 0.74 },
];
const RGB = {
  deep: [27, 77, 62],
  mid: [47, 115, 96],
  pale: [138, 178, 161],
  short: [191, 125, 18],
  long: [151, 36, 28],
  terra: [200, 100, 50],
};
const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  ss = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const pitch = (s) => 0.58 * Math.sin(s * 1.35 + 0.4) + 0.3 * Math.sin(s * 2.9 + 1.7) + 0.12 * Math.sin(s * 6.1 + 0.3); // -1..1
const syllable = (s) => {
  const k = Math.floor(s * 4.4),
    f = s * 4.4 - k;
  return (0.35 + 0.65 * hash(k)) * Math.sin(Math.PI * f) ** 2;
}; // 4.4 syllables per second, uneven heights
export function createRibbon(canvas, { from = 0, to = 10, seg = EXCERPT, rise = true, spacing = 4 } = {}) {
  const ctx = canvas.getContext("2d"),
    pluck = { x: -1e4, amp: 0, v: 0, target: 0 };
  let W,
    H,
    N,
    X,
    S,
    loud,
    raw,
    pit,
    hes,
    shortP,
    longP,
    grads,
    wave = -1,
    strands = null;
  function resize() {
    const r = canvas.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = strands ?? (W < 700 ? 28 : 48);
    const pps = W / (to - from),
      xs = [];
    for (let x = 0; x <= W + 4;) {
      xs.push(x);
      const s = from + x / pps;
      x += seg.some((g) => g.k === "hes" && s > g.a - 0.1 && s < g.b + 0.1) ? 1.6 : spacing;
    }
    const M = xs.length;
    X = Float32Array.from(xs);
    S = X.map((x) => from + x / pps);
    [loud, raw, pit, hes, shortP, longP] = Array.from({ length: 6 }, () => new Float32Array(M));
    for (let j = 0; j < M; j++) {
      const s = S[j];
      let v = 0;
      for (const g of seg) {
        const w = ss(g.a - 0.08, g.a + 0.2, s) * (1 - ss(g.b - 0.2, g.b + 0.08, s));
        if (g.k === "voice")
          v = Math.max(v, w * g.lvl * (0.66 + 0.34 * Math.sin(Math.PI * clamp((s - g.a) / (g.b - g.a)) ** 0.8)));
        if (g.k === "hes") {
          v = Math.max(v, w * 0.16);
          if (s > g.a && s < g.b) hes[j] = (s - g.a) / (g.b - g.a);
        }
        if (g.k === "short") shortP[j] = Math.max(shortP[j], w);
        if (g.k === "long") longP[j] = Math.max(longP[j], w);
      }
      loud[j] = v;
      raw[j] = loud[j] * (0.55 + 1.05 * syllable(s));
      pit[j] = pitch(s);
    }
    grads = ["pale", "mid", "deep", "terra"].map((key) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      for (let q = 0; q <= 140; q++) {
        const j = Math.min(M - 1, Math.round((q / 140) * (M - 1))),
          p = clamp(X[j] / W);
        let c = mix(RGB[key], RGB.short, ss(0.1, 0.6, shortP[j]));
        c = mix(c, RGB.long, ss(0.1, 0.6, longP[j]));
        g.addColorStop(p, css(c, key === "terra" ? ss(0.35, 0.95, raw[j]) : 1));
      }
      return g;
    });
  }
  const baseY = (s) => {
    const t = (s - from) / (to - from);
    return rise ? H * (0.62 - 0.17 * ss(0.3, 0.95, t)) : H * 0.52;
  };
  const centre = (j) => baseY(S[j]) - pit[j] * H * 0.115; // pitch lifts the whole bundle
  function draw(T, reveal = 1) {
    // T seconds, reveal 0..1
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const hg = seg.find((g) => g.k === "hes"),
      loopR = hg ? Math.min(H * 0.088, (0.42 * (hg.b - hg.a) * W) / (to - from)) : 0;
    const M = X.length,
      edge = reveal * (W + 260) - 60,
      rMax = H * 0.315,
      front = wave < 0 ? -1e4 : (wave / 0.9) * (W + 300) - 150;
    for (let i = 0; i < N; i++) {
      const u = (i / (N - 1)) * 2 - 1,
        au = Math.abs(u),
        rim = Math.sqrt(1 - u * u) * 0.3;
      let px,
        py,
        on = false;
      ctx.beginPath();
      for (let j = 0; j < M; j++) {
        const x0 = X[j];
        if (x0 > edge) break;
        const s = S[j];
        const breath = 1 + 0.06 * Math.sin(T * 0.967 - s * 0.75),
          env = loud[j] + (raw[j] - loud[j]) * au ** 1.3; // 6.5 s breath travels along the thread
        const phi = 0.55 + s * 0.78 + 0.3 * Math.sin(T * 0.29 + s * 0.4) + T * 0.06,
          R = (1.0 + env * rMax * breath) * ss(-40, 190, edge - x0); // slow twist; strands fan out behind the needle
        let x = x0,
          y =
            centre(j) +
            R * (u * Math.cos(phi) + rim * Math.sin(phi)) +
            Math.sin(s * 3.1 + i * 0.5 + T * 0.7) * env * H * 0.01;
        if (hes[j]) {
          const a = TAU * ss(0, 1, hes[j]),
            r = loopR + u * Math.min(5, loopR * 0.13);
          x += Math.sin(a) * r;
          y -= (1 - Math.cos(a)) * r;
        } // hesitation = one loop
        if (pluck.amp) {
          const d = (x - pluck.x) / 95;
          y += Math.exp(-d * d) * pluck.amp * (0.6 + 0.4 * Math.cos(u * 2.2));
        }
        const dw = (x0 - front) / 80;
        if (dw * dw < 9) y += Math.exp(-dw * dw) * H * 0.07 * Math.sin((x0 - front) * 0.045 + u);
        if (on) ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        else {
          ctx.moveTo(x, y);
          on = true;
        }
        px = x;
        py = y;
      }
      const tone = i % 3;
      ctx.strokeStyle = grads[tone];
      ctx.globalAlpha = [0.62, 0.66, 0.86][tone];
      ctx.lineWidth = [0.9, 1.0, 1.2][tone];
      ctx.stroke();
      if (au > 0.86) {
        ctx.strokeStyle = grads[3];
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function step(dt) {
    pluck.v += (-90 * (pluck.amp - pluck.target) - 13 * pluck.v) * dt;
    pluck.amp += pluck.v * dt;
    if (Math.abs(pluck.amp) < 0.02 && !pluck.target) pluck.amp = 0;
    if (wave >= 0 && (wave += dt) > 0.9) wave = -1;
  }
  const at = (s) => {
    let j = 0;
    while (j < S.length - 1 && S[j] < s) j++;
    return { x: X[j], y: centre(j) };
  };
  resize();
  return {
    resize,
    draw,
    step,
    at,
    startWave: () => (wave = 0),
    setPointer: (x, y, on) => {
      pluck.x = x;
      pluck.target = on ? clamp((y - H * 0.55) / H, -0.5, 0.5) * -40 : 0;
    },
    setStrands: (n) => (strands = N = n), // quality governor
    info: () => ({ N, M: X.length, W, H }),
  };
}
