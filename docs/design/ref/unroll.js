/** Length-preserving unroll. k = 0 is a circle of radius R0, k = 1 a straight line of width W.
 *  t runs 0..60 s. Start the animation at k = 0.1: that is exactly the dial's 324 degree arc.
 *  Returns the point on the curve and the outward normal, so ticks can be drawn at any stage. */
export function place(t, k, { cx, cy0, cy1, R0, W }) {
  const u = t / 60 - 0.5,
    L = 2 * Math.PI * R0 * (1 - k) + W * k,
    turn = 2 * Math.PI * (1 - k),
    s = u * L;
  if (turn < 1e-3) return { x: cx + s, y: cy1, nx: 0, ny: -1 };
  const R = L / turn,
    a = u * turn,
    top = cy0 - R0 + (cy1 - (cy0 - R0)) * k;
  return { x: cx + R * Math.sin(a), y: top + R * (1 - Math.cos(a)), nx: Math.sin(a), ny: -Math.cos(a) };
}
