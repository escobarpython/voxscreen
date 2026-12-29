import type { Language } from "@/lib/i18n";
import { MODEL_CARD } from "@/lib/scoring/model";

const CX = 160;
const CY = 156;
const R = 128;
const point = (value: number) => {
  const a = Math.PI * (1 + value / 100);
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)] as const;
};
const arc = (from: number, to: number) => {
  const [x1, y1] = point(from);
  const [x2, y2] = point(to);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};

/** Half-circle gauge. The three segments follow the published band limits (37.39 and 65). */
export default function ScoreGauge({ score, band, lang }: { score: number; band: string; lang: Language }) {
  const isInc = band === "inconclusive";
  const low = MODEL_CARD.highSensThreshold * 100;
  const segments = [
    ["low", 0, low - 2.4],
    ["moderate", low + 2.4, 62.6],
    ["elevated", 67.4, 100],
  ] as const;
  const [x, y] = point(score);
  return (
    <svg
      className="gauge"
      data-band={band}
      viewBox="0 0 320 206"
      role="img"
      aria-label={isInc ? "Inconclusive" : `${score} / 100`}
    >
      {segments.map(([name, from, to]) => (
        <path key={name} className={`gauge-track ${name} ${band === name ? "current" : ""}`} d={arc(from, to)} />
      ))}
      {!isInc && <circle className="gauge-marker" cx={x} cy={y} r="13" />}
      <text className="gauge-number" x={CX} y="142" textAnchor="middle">
        {isInc ? "—" : score}
      </text>
      <text className="gauge-caption" x={CX} y="174" textAnchor="middle">
        {isInc
          ? lang === "pt"
            ? "resultado inconclusivo"
            : lang === "es"
              ? "resultado inconcluso"
              : "inconclusive result"
          : lang === "en"
            ? "index from 0 to 100"
            : "índice de 0 a 100"}
      </text>
    </svg>
  );
}
