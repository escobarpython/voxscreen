export type Family = "pauses" | "hesitation" | "pace" | "vocabulary" | "voice";
type Marker = { key: string; value: number; attention: number; weight: number; contribution: number };
export type Insight = { family: Family; lead: string; share: number; withinRange: boolean };

export const FAMILY: Record<string, Family> = {
  pausesOver500: "pauses",
  longPauses: "pauses",
  meanPause: "pauses",
  speechRatio: "pauses",
  fillers: "hesitation",
  repetition: "hesitation",
  wpm: "pace",
  lexical: "vocabulary",
  ttr: "vocabulary",
  contentRatio: "vocabulary",
  meanF0: "voice",
  f0Std: "voice",
  rmsMean: "voice",
  rmsStd: "voice",
  zcr: "voice",
};
const ORDER: Family[] = ["pauses", "hesitation", "pace", "vocabulary", "voice"]; // also breaks ties
const DEFAULT_LEAD: Record<Family, string> = {
  pauses: "pausesOver500",
  hesitation: "fillers",
  pace: "wpm",
  vocabulary: "lexical",
  voice: "meanF0",
};

/** Three insight cards, one per family, so the same explanation can never appear twice. */
export function buildInsights(markers: Marker[]): Insight[] {
  const total = markers.reduce((n, m) => n + m.contribution, 0);
  return ORDER.map((family) => {
    const own = markers.filter((m) => FAMILY[m.key] === family);
    const sum = own.reduce((n, m) => n + m.contribution, 0);
    const lead = [...own].sort((a, b) => b.contribution - a.contribution)[0];
    return {
      family,
      lead: sum > 0 && lead ? lead.key : DEFAULT_LEAD[family],
      share: total > 0 ? sum / total : 0,
      withinRange: own.every((m) => m.attention < 0.05),
    };
  })
    .sort((a, b) => b.share - a.share || ORDER.indexOf(a.family) - ORDER.indexOf(b.family))
    .slice(0, 3);
}
