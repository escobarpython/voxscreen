export type Family = "pauses" | "hesitation" | "pace" | "vocabulary" | "voice";
type Marker = { key: string; value: number; attention: number; weight: number; contribution: number; measured?: boolean };
export type Insight = { family: Family; lead: string; share: number; withinRange: boolean };

export const FAMILY: Record<string, Family> = {
  pausesPerMin: "pauses",
  longPausesPerMin: "pauses",
  pausesOver500: "pauses",
  longPauses: "pauses",
  meanPause: "pauses",
  speechRatio: "pauses",
  fillers: "hesitation",
  repetition: "hesitation",
  wpm: "pace",
  icuCoverage: "vocabulary",
  lexical: "vocabulary",
  pronounRatio: "vocabulary",
  ttr: "vocabulary",
  contentRatio: "vocabulary",
  f0Cv: "voice",
  jitter: "voice",
  meanF0: "voice",
  f0Std: "voice",
  rmsMean: "voice",
  rmsStd: "voice",
  zcr: "voice",
};

const ORDER: Family[] = ["pauses", "hesitation", "vocabulary", "pace", "voice"];
const DEFAULT_LEAD: Record<Family, string> = {
  pauses: "pausesPerMin",
  hesitation: "fillers",
  pace: "wpm",
  vocabulary: "icuCoverage",
  voice: "f0Cv",
};

/** Three insight cards, one per measured family, so the same explanation never appears twice. */
export function buildInsights(markers: Marker[]): Insight[] {
  const measured = markers.filter((m) => m.measured !== false);
  const total = measured.reduce((n, m) => n + m.contribution, 0);
  return ORDER.map((family) => {
    const own = measured.filter((m) => FAMILY[m.key] === family);
    if (own.length === 0) return null;
    const sum = own.reduce((n, m) => n + m.contribution, 0);
    const lead = [...own].sort((a, b) => b.contribution - a.contribution)[0];
    return {
      family,
      lead: sum > 0 && lead ? lead.key : DEFAULT_LEAD[family],
      share: total > 0 ? sum / total : 0,
      withinRange: own.every((m) => m.attention < 0.05),
    };
  })
    .filter((x): x is Insight => x !== null)
    .sort((a, b) => b.share - a.share || ORDER.indexOf(a.family) - ORDER.indexOf(b.family))
    .slice(0, 3);
}
