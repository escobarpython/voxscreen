const STEP = 16;
const ROWS = 5;

/** Brand motif: columns of dots under a slow swell that grows to the right, as on the brand board. Decoration only. */
function columns(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const swell = 0.5 + 0.5 * Math.sin(t * Math.PI * 6 - 1.2);
    const height = 14 + (22 + 62 * t * t) * swell + 26 * t * t;
    return Array.from({ length: ROWS }, (_, row) => ({
      cy: Math.round((126 - (height * row) / (ROWS - 1)) * 10) / 10,
      r: Math.round((1.3 + 3 * t * (0.45 + 0.55 * swell)) * (1 - row * 0.13) * 10) / 10,
    }));
  });
}

export default function DottedWave({ className, count = 110 }: { className: string; count?: number }) {
  return (
    <svg className={`dotted-wave ${className}`} viewBox={`0 0 ${count * STEP} 136`} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      {columns(count).map((dots, i) => (
        <g key={i} style={{ animationDelay: `${-((i * 3) % 128) / 10}s` }}>
          {dots.map((dot, row) => (
            <circle key={row} cx={i * STEP + STEP / 2} cy={dot.cy} r={dot.r} />
          ))}
        </g>
      ))}
    </svg>
  );
}
