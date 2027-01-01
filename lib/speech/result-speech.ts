import type { Language } from "@/lib/i18n";
import copy from "./result-speech.json";

/** What the page shows, in the order it is read aloud. Each name is a file in public/audio/result/<lang>/. */
export type SpokenBand = keyof (typeof copy)["en"]["outcome"];

export function resultClips(band: SpokenBand, count: number | null): string[] {
  // Without a level there is no count to read: the screen does not show one as its headline either.
  return band === "inconclusive" || count === null ? [band] : [`count-${count}`, band];
}

export const clipUrl = (lang: Language, clip: string) => `/audio/result/${lang}/${clip}.mp3`;

export function clipText(lang: Language, clip: string): string {
  return clip.startsWith("count-") ? copy[lang].count[Number(clip.slice(6))] : copy[lang].outcome[clip as SpokenBand];
}
