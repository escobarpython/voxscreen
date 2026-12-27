export type Segment = { startSec: number; endSec: number };
export type ServiceWord = { word: string; start: number; end: number };
export type TimedWord = {
  index: number;
  text: string;
  charStart: number;
  charEnd: number;
  startSec: number;
  endSec: number;
  timing: "measured" | "estimated";
};

const WORD = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu; // identical to the tokenizer in lib/nlp/lexical.ts, so indexes match
const norm = (s: string) =>
  s
    .toLocaleLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}'’-]/gu, "");
const weight = (s: string) => Math.max(1, (s.toLowerCase().match(/[aeiouyáéíóúâêôãõàü]+/g) ?? []).length) + 0.35; // syllables + a little per word

/** Gives every token a time. Service timestamps win; the rest is spread over the voiced parts between its timed neighbours. */
export function timeWords(
  text: string,
  segments: Segment[],
  durationSec: number,
  service: ServiceWord[] = [],
): TimedWord[] {
  const words: TimedWord[] = [...text.matchAll(WORD)].map((m, index) => ({
    index,
    text: m[0],
    charStart: m.index!,
    charEnd: m.index! + m[0].length,
    startSec: NaN,
    endSec: NaN,
    timing: "estimated",
  }));
  let k = 0;
  for (const w of words)
    for (let j = k; j < Math.min(service.length, k + 4); j++)
      if (norm(service[j].word) === norm(w.text)) {
        w.startSec = service[j].start;
        w.endSec = service[j].end;
        w.timing = "measured";
        k = j + 1;
        break;
      }
  for (let i = 0; i < words.length;) {
    if (words[i].timing === "measured") {
      i++;
      continue;
    }
    let j = i;
    while (j < words.length && words[j].timing === "estimated") j++;
    const from = i ? words[i - 1].endSec : 0,
      to = j < words.length ? words[j].startSec : durationSec;
    const parts = segments
      .map((s) => ({ a: Math.max(from, s.startSec), b: Math.min(to, s.endSec) }))
      .filter((p) => p.b > p.a);
    if (!parts.length) parts.push({ a: from, b: Math.max(from + 0.05 * (j - i), to) });
    const speech = parts.reduce((n, p) => n + p.b - p.a, 0),
      total = words.slice(i, j).reduce((n, w) => n + weight(w.text), 0);
    const at = (x: number, end: boolean) => {
      let left = x;
      for (const p of parts) {
        const len = p.b - p.a;
        if (left < len - 1e-6 || (end && left <= len + 1e-6)) return p.a + left;
        left -= len;
      }
      return parts.at(-1)!.b;
    };
    let done = 0;
    for (let n = i; n < j; n++) {
      const w = words[n];
      w.startSec = at((done / total) * speech, false);
      done += weight(w.text);
      w.endSec = at((done / total) * speech, true);
    }
    i = j;
  }
  return words;
}

/** Word before and after each pause. Uses starts only, because services often stretch a word's end over the silence. */
export function pauseContext(
  pause: Segment,
  words: TimedWord[],
): { afterWord: number | null; beforeWord: number | null } {
  let after = -1;
  for (const w of words)
    if (w.startSec < pause.startSec) after = w.index;
    else break;
  const a = words[after],
    b = words[after + 1];
  return {
    afterWord: a?.timing === "measured" ? after : null,
    beforeWord: b?.timing === "measured" ? after + 1 : null,
  };
}
