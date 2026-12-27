// Recording visuals. Both draw in CSS pixels; the caller sets the DPR transform.
const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** Dial: `levels.length` ticks (180 desktop, 90 mobile) on a 324 degree arc. 0 s is lower left, 60 s lower right, clockwise. */
export function drawDial(ctx, { size, inner, minLen, maxLen, levels, elapsed, live }) {
  const n = levels.length,
    c = size / 2,
    A0 = (108 * Math.PI) / 180,
    ARC = (324 * Math.PI) / 180,
    head = Math.min(n - 1, Math.floor((elapsed / 60) * n));
  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = A0 + ((i + 0.5) / n) * ARC,
      cos = Math.cos(a),
      sin = Math.sin(a),
      past = i <= head && elapsed > 0,
      sec5 = i % (n / 12) === 0;
    const len = past ? minLen + (maxLen - minLen) * levels[i] : sec5 ? minLen * 1.6 : minLen;
    ctx.strokeStyle = past ? (levels[i] > 0.04 ? "#177B5C" : "#4A534E") : "#B9B19E";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(c + cos * inner, c + sin * inner);
    ctx.lineTo(c + cos * (inner + len), c + sin * (inner + len));
    ctx.stroke();
  }
  if (live) {
    // the terracotta "now"
    const a = A0 + clamp(elapsed / 60) * ARC,
      r = inner - 9;
    ctx.fillStyle = "#C86432";
    ctx.beginPath();
    ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 4.5, 0, TAU);
    ctx.fill();
  }
}

/** Visualizer: spectrum bars behind, scrolling thread of the last `span` seconds in front. */
export function drawVisualizer(ctx, { W, H, bands, history, hopSec, now, span = 4 }) {
  ctx.clearRect(0, 0, W, H);
  const n = bands.length,
    gap = 3,
    bw = (W - gap * (n - 1)) / n;
  ctx.fillStyle = "rgba(23,123,92,.20)";
  for (let i = 0; i < n; i++) {
    const h = Math.max(bw, bands[i] * H * 0.94);
    ctx.beginPath();
    ctx.roundRect(i * (bw + gap), H - h, bw, h, [bw / 2, bw / 2, 0, 0]);
    ctx.fill();
  }
  const right = W - 14,
    pps = right / span,
    mid = H * 0.46,
    amp = H * 0.34,
    N = history.length;
  ctx.lineJoin = ctx.lineCap = "round";
  for (const [u, w, col] of [
    [-1, 1.4, "#1B4D3E"],
    [-0.5, 1, "#2F7360"],
    [0, 1.2, "#1B4D3E"],
    [0.5, 1, "#2F7360"],
    [1, 1.4, "#1B4D3E"],
  ]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    let px, py;
    for (let k = N - 1; k >= 0; k--) {
      const t = k * hopSec,
        x = right - (now - t) * pps;
      if (x < -8) break;
      if (t > now) continue;
      const y = mid + u * (0.8 + history[k] * amp) + Math.sin(t * 5.2 + u) * history[k] * 3;
      if (px === undefined) ctx.moveTo(x, y);
      else ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    ctx.stroke();
  }
  ctx.fillStyle = "#C86432";
  ctx.beginPath();
  ctx.arc(right, mid, 5.5, 0, TAU);
  ctx.fill();
}
