import type { MarketPart } from "@/components/scene/MarketScene";
import type { Language } from "@/lib/i18n";
import data from "./example.json";

/** One sentence of the spoken example. `phrase` marks the words, as [from, to), that name the scene element `part`. */
export type ExampleLine = {
  start: number;
  end: number;
  words: [text: string, start: number][];
  part?: MarketPart;
  phrase?: [from: number, to: number];
};

/** What the synthetic voice says in public/audio/example-*.mp3, with the second each word starts, measured on those files. */
export const EXAMPLE = data as unknown as Record<Language, ExampleLine[]>;

/** Where the example is at `time`: the sentence on screen, how many of its words have started, and the elements named so far. */
export function exampleAt(lines: ExampleLine[], time: number) {
  const line = Math.max(0, lines.findLastIndex((l) => l.start <= time));
  const said = lines[line].words.filter(([, start]) => start <= time).length;
  const cited = lines.slice(0, line + 1).flatMap((l, i) => (l.part && l.phrase && (i < line || said > l.phrase[0]) ? [l.part] : []));
  return { line, said, cited };
}
