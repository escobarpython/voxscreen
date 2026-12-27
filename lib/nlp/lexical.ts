import type { Language } from "@/lib/i18n";
import type { ServiceWord } from "@/lib/nlp/timing";

export type LexicalFeatures = {
  tokens: string[];
  ttr: number;
  mattr: number;
  wpm: number;
  repetitionRate: number;
  repetitionPositions: number[];
  fillerPositions: number[];
  contentFunctionRatio: number;
  pronounToContentRatio: number;
  fillers: number;
  interWordPausesOver400: number;
  interWordPausesOver1000: number;
  meanInterWordPauseMs: number;
};

const FUNCTION_WORDS: Record<Language, Set<string>> = {
  pt: new Set(
    "a o as os um uma uns umas de do da dos das em no na nos nas por para com e ou mas que se como ao à é está ser ter foi são eu você ele ela eles elas seu sua isso muito mais não sim te me nos também".split(" ")
  ),
  en: new Set(
    "a an the and or but if to of in on at for with by from is are was were be been being have has had do does did i you he she it we they my your their this that as so very more not yes".split(" ")
  ),
  es: new Set(
    "a el la los las un una unos unas de del en por para con y o pero que si como al es está ser tener fue son yo tú usted él ella ellos ellas su sus esto muy más no sí me te se también".split(" ")
  ),
};

const PRONOUNS: Record<Language, Set<string>> = {
  pt: new Set(
    "eu tu ele ela nós vós eles elas você vocês isso isto aquilo algo alguém ninguém tudo nada me te se lhe nos lhes dele dela deles delas".split(" ")
  ),
  en: new Set(
    "i me my mine you your yours he him his she her hers it its we us our ours they them their theirs this that these those something someone anything anyone".split(" ")
  ),
  es: new Set(
    "yo tú usted él ella nosotros nosotras vosotros ellos ellas esto eso aquello algo alguien nadie todo nada me te se le nos les".split(" ")
  ),
};

const FILLERS: Record<Language, Set<string>> = {
  pt: new Set(["éé", "éh", "hã", "ahn", "hum", "tipo", "né"]),
  en: new Set(["um", "uh", "uhm", "er", "erm", "like"]),
  es: new Set(["eh", "este", "pues", "em", "mmm"]),
};

const PT_TIPO_DETERMINERS = new Set([
  "um", "uma", "esse", "este", "aquele", "outro", "todo", "qual", "que", "de", "do", "da", "algum", "nenhum",
]);

const REPEAT_WINDOW = 6;

export function analyzeLexical(
  text: string,
  lang: Language,
  durationSec: number,
  serviceWords?: ServiceWord[]
): LexicalFeatures {
  const lower = text.toLocaleLowerCase();
  const matches = [...lower.matchAll(/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu)];
  const tokens = matches.map((m) => m[0]);
  const n = tokens.length;
  const unique = new Set(tokens).size;
  const windowSize = Math.min(20, n);
  const windows =
    n >= windowSize && windowSize > 0
      ? Array.from(
          { length: n - windowSize + 1 },
          (_, i) => new Set(tokens.slice(i, i + windowSize)).size / windowSize
        )
      : [];

  const fillerPositions: number[] = [];
  const usedInTwoWord = new Set<number>();
  let twoWordCount = 0;

  for (let i = 0; i < n; i++) {
    if (lang === "en" && tokens[i] === "you" && tokens[i + 1] === "know") {
      fillerPositions.push(i, i + 1);
      usedInTwoWord.add(i);
      usedInTwoWord.add(i + 1);
      twoWordCount++;
      i++;
      continue;
    }
    if (lang === "es" && tokens[i] === "o" && tokens[i + 1] === "sea") {
      fillerPositions.push(i, i + 1);
      usedInTwoWord.add(i);
      usedInTwoWord.add(i + 1);
      twoWordCount++;
      i++;
      continue;
    }

    const token = tokens[i];
    const startIdx = matches[i].index ?? 0;
    const before = lower.slice(0, startIdx);
    const after = lower.slice(startIdx + token.length);
    const markedByPause = /[.…,]\s*$/.test(before) || /^\s*(?:[,.!?…]|$)/.test(after);
    const atClauseStart = /(?:^|[.!?…]\s*)$/.test(before);

    if (FILLERS[lang].has(token)) {
      if (lang === "en" && token === "like") {
        if (markedByPause) fillerPositions.push(i);
      } else if (lang === "es" && token === "este") {
        if (markedByPause) fillerPositions.push(i);
      } else if (lang === "es" && token === "pues") {
        if (atClauseStart || markedByPause) fillerPositions.push(i);
      } else if (lang === "pt" && token === "tipo") {
        const prev = i > 0 ? tokens[i - 1] : "";
        const next = i + 1 < n ? tokens[i + 1] : "";
        const isNounUse = PT_TIPO_DETERMINERS.has(prev) || next === "de";
        if (!isNounUse && (markedByPause || atClauseStart)) fillerPositions.push(i);
      } else {
        fillerPositions.push(i);
      }
    }

    if (lang === "pt" && token === "é" && /^\s*(?:…|\.{2,})/.test(after)) {
      fillerPositions.push(i);
    }
  }

  if (lang === "pt") {
    tokens.forEach((token, i) => {
      if (/^é{2,}$/.test(token) || /^éh+$/.test(token)) {
        if (!fillerPositions.includes(i)) fillerPositions.push(i);
      }
    });
  }

  // Immediate adjacent repetitions capture stuttering even on function words ("I I I", "the the", "eu eu", "o o")
  const repSet = new Set<number>();
  for (let i = 1; i < n; i++) {
    if (tokens[i] === tokens[i - 1]) {
      repSet.add(i);
    } else if (i >= 2 && tokens[i] === tokens[i - 2] && !FUNCTION_WORDS[lang].has(tokens[i])) {
      repSet.add(i);
    }
  }
  for (const size of [2, 3]) {
    const seen = new Map<string, number>();
    for (let i = 0; i + size <= n; i++) {
      const gram = tokens.slice(i, i + size);
      const key = gram.join(" ");
      if (gram.some((token) => !FUNCTION_WORDS[lang].has(token))) {
        const prevAt = seen.get(key);
        if (prevAt !== undefined && i - prevAt <= REPEAT_WINDOW) {
          for (let j = i; j < i + size; j++) repSet.add(j);
        }
        seen.set(key, i);
      }
    }
  }
  const repetitionPositions = [...repSet].sort((a, b) => a - b);

  const uniqueFillers = new Set(fillerPositions);
  const contentCount = tokens.filter(
    (tok, i) => !FUNCTION_WORDS[lang].has(tok) && !uniqueFillers.has(i) && !usedInTwoWord.has(i)
  ).length;
  const functionCount = n - contentCount;
  const pronounCount = tokens.filter((tok) => PRONOUNS[lang].has(tok)).length;
  const pronounToContentRatio = contentCount > 0 ? pronounCount / contentCount : 0;

  let interWordPausesOver400 = 0;
  let interWordPausesOver1000 = 0;
  let interWordGapSumMs = 0;
  let interWordGapCount = 0;

  if (serviceWords && serviceWords.length > 1) {
    for (let i = 1; i < serviceWords.length; i++) {
      const gapMs = (serviceWords[i].start - serviceWords[i - 1].end) * 1000;
      if (gapMs > 150) {
        interWordGapSumMs += gapMs;
        interWordGapCount++;
        if (gapMs > 400) interWordPausesOver400++;
        if (gapMs > 1000) interWordPausesOver1000++;
      }
    }
  }

  return {
    tokens,
    ttr: n > 0 ? unique / n : 0,
    mattr: windows.length > 0 ? windows.reduce((a, b) => a + b, 0) / windows.length : n > 0 ? unique / n : 0,
    wpm: durationSec > 0 ? n / (durationSec / 60) : 0,
    repetitionRate: n > 0 ? repetitionPositions.length / n : 0,
    repetitionPositions,
    fillerPositions: [...uniqueFillers].sort((a, b) => a - b),
    contentFunctionRatio: contentCount / Math.max(1, functionCount),
    pronounToContentRatio,
    fillers: uniqueFillers.size - twoWordCount,
    interWordPausesOver400,
    interWordPausesOver1000,
    meanInterWordPauseMs: interWordGapCount > 0 ? interWordGapSumMs / interWordGapCount : 0,
  };
}
