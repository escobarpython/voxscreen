import { RESULT } from "@/lib/copy";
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

/**
 * Half-circle gauge that reads as an alert level, not a grade: "Attention level, 98 of 100", with Low and
 * High at the ends. English shows the three bands from the internal English test; an experimental reading has one neutral track.
 */
export default function ScoreGauge({ score, band, lang }: { score: number; band: string; lang: Language }) {
  const text = RESULT[lang].gauge;
  const isInc = band === "inconclusive";
  const low = MODEL_CARD.highSensThreshold * 100;
  const high = MODEL_CARD.elevatedThreshold * 100;
  const segments =
    band === "experimental" || isInc
      ? ([["neutral", 0, 100]] as const)
      : ([
          ["low", 0, low - 2.4],
          ["moderate", low + 2.4, high - 2.4],
          ["elevated", high + 2.4, 100],
        ] as const);
  const [x, y] = point(score);
  const inconclusive = { en: "inconclusive", pt: "inconclusivo", es: "inconcluso" }[lang];
  return (
    <svg
      className="gauge"
      data-band={band}
      viewBox="0 0 320 206"
      role="img"
      aria-label={isInc ? inconclusive : `${text.level}: ${score} ${text.of}. ${text.hint}.`}
    >
      {segments.map(([name, from, to]) => (
        <path key={name} className={`gauge-track ${name} ${band === name ? "current" : ""}`} d={arc(from, to)} />
      ))}
      {!isInc && <circle className="gauge-marker" cx={x} cy={y} r="13" />}
      {!isInc && (
        <text className="gauge-caption" x={CX} y="78" textAnchor="middle">
          {text.level}
        </text>
      )}
      <text className="gauge-number" x={CX} y="144" textAnchor="middle">
        {isInc ? "—" : score}
      </text>
      <text className="gauge-caption" x={CX} y="170" textAnchor="middle">
        {isInc ? inconclusive : text.of}
      </text>
      {!isInc && (
        <>
          <text className="gauge-end" x={CX - R} y="192" textAnchor="middle">
            {text.low}
          </text>
          <text className="gauge-end" x={CX + R} y="192" textAnchor="middle">
            {text.high}
          </text>
        </>
      )}
    </svg>
  );
}
