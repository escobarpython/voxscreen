import type { Language } from "@/lib/i18n";
import { stripDiacritics } from "@/lib/nlp/icu";
import type { ServiceWord } from "@/lib/nlp/timing";

export type LexicalFeatures = {
  tokens: string[];
  normTokens: string[];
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

export const FUNCTION_WORDS: Record<Language, Set<string>> = {
  pt: new Set(
    "a o as os um uma uns umas de do da dos das em no na nos nas por para com e ou mas que se como ao e esta ser ter foi sao eu voce ele ela eles elas seu sua isso muito mais nao sim te me nos tambem".split(" ")
  ),
  en: new Set(
    "a an the and or but if to of in on at for with by from is are was were be been being have has had do does did i you he she it we they my your their this that as so very more not yes".split(" ")
  ),
  es: new Set(
    "a el la los las un una unos unas de del en por para con y o pero que si como al es esta ser tener fue son yo tu usted el ella ellos ellas su sus esto muy mas no si me te se tambien".split(" ")
  ),
};

const PRONOUNS: Record<Language, Set<string>> = {
  pt: new Set(
    "eu tu ele ela nos vos eles elas voce voces isso isto aquilo algo alguem ninguem tudo nada me te se lhe nos lhes dele dela deles delas".split(" ")
  ),
  en: new Set(
    "i me my mine you your yours he him his she her hers it its we us our ours they them their theirs this that these those something someone anything anyone".split(" ")
  ),
  es: new Set(
    "yo tu usted el ella nosotros nosotras vosotros ellos ellas esto eso aquello algo alguien nadie todo nada me te se le nos les".split(" ")
  ),
};

const FILLERS: Record<Language, Set<string>> = {
  pt: new Set(["ee", "eh", "ah", "ahn", "hum", "hm", "hmm", "tipo", "ne"]),
  en: new Set(["um", "uh", "uhm", "er", "erm", "ah", "hm", "hmm", "oh", "well", "like"]),
  es: new Set(["eh", "em", "mmm", "hm", "hmm", "este", "pues"]),
};

const PT_TIPO_DETERMINERS = new Set([
  "um", "uma", "esse", "este", "aquele", "outro", "todo", "qual", "que", "de", "do", "da", "algum", "nenhum",
]);

const TOKEN_RE = /[a-zA-ZÀ-ɏ]+(?:['’-][a-zA-ZÀ-ɏ]+)*/g;
const REPEAT_WINDOW = 6;

export function analyzeLexical(
  text: string,
  lang: Language,
  durationSec: number,
  serviceWords?: ServiceWord[]
): LexicalFeatures {
  const lower = text.toLowerCase();
  const tokens = lower.match(TOKEN_RE) ?? [];
  const normTokens = tokens.map(stripDiacritics);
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

  const funcWords = FUNCTION_WORDS[lang];
  const fillerSet = FILLERS[lang];

  // Punctuation-invariant filler detection (1-to-1 with ml/features.py)
  const fillerPositions: number[] = [];
  let twoWordCount = 0;

  for (let i = 0; i < n; i++) {
    if (lang === "en" && i + 1 < n && normTokens[i] === "you" && normTokens[i + 1] === "know") {
      fillerPositions.push(i, i + 1);
      twoWordCount++;
      i++;
      continue;
    }
    if (lang === "es" && i + 1 < n && normTokens[i] === "o" && normTokens[i + 1] === "sea") {
      fillerPositions.push(i, i + 1);
      twoWordCount++;
      i++;
      continue;
    }

    const tok = normTokens[i];
    if (fillerSet.has(tok)) {
      if (lang === "en" && tok === "like") {
        if (i + 1 < n && ["um", "uh", "uhm", "er", "ah"].includes(normTokens[i + 1])) {
          fillerPositions.push(i);
        }
      } else if (lang === "pt" && tok === "tipo") {
        const prevTok = i > 0 ? normTokens[i - 1] : "";
        const nextTok = i + 1 < n ? normTokens[i + 1] : "";
        if (!PT_TIPO_DETERMINERS.has(prevTok) && nextTok !== "de") {
          fillerPositions.push(i);
        }
      } else if (lang === "es" && (tok === "este" || tok === "pues")) {
        if (i === n - 1 || (i + 1 < n && ["eh", "em", "mmm"].includes(normTokens[i + 1]))) {
          fillerPositions.push(i);
        }
      } else {
        fillerPositions.push(i);
      }
    }
  }

  const fillerPosSet = new Set(fillerPositions);

  // Repetition detection (1-to-1 with ml/features.py: non-function words + 2/3-grams within REPEAT_WINDOW)
  const repSet = new Set<number>();
  for (let i = 1; i < n; i++) {
    if (normTokens[i] === normTokens[i - 1] && !funcWords.has(normTokens[i])) {
      repSet.add(i);
    } else if (i >= 2 && normTokens[i] === normTokens[i - 2] && !funcWords.has(normTokens[i])) {
      repSet.add(i);
    }
  }
  for (const size of [2, 3]) {
    const seen = new Map<string, number>();
    for (let i = 0; i <= n - size; i++) {
      const gram = normTokens.slice(i, i + size);
      if (gram.some((tok) => !funcWords.has(tok))) {
        const key = gram.join(" ");
        const prev = seen.get(key);
        if (prev !== undefined && i - prev <= REPEAT_WINDOW) {
          for (let j = i; j < i + size; j++) repSet.add(j);
        }
        seen.set(key, i);
      }
    }
  }

  let content = 0;
  let pronounCount = 0;
  for (let i = 0; i < n; i++) {
    if (!funcWords.has(normTokens[i]) && !fillerPosSet.has(i)) content++;
    if (PRONOUNS[lang].has(normTokens[i])) pronounCount++;
  }
  const funcCount = n - content;

  // Whisper word-level inter-word pauses (supplementary timing telemetry)
  let interWordPausesOver400 = 0;
  let interWordPausesOver1000 = 0;
  let pauseSumMs = 0;
  let pauseCount = 0;
  if (serviceWords && serviceWords.length > 1) {
    for (let i = 1; i < serviceWords.length; i++) {
      const gapMs = (serviceWords[i].start - serviceWords[i - 1].end) * 1000;
      if (gapMs >= 400) {
        interWordPausesOver400++;
        pauseSumMs += gapMs;
        pauseCount++;
      }
      if (gapMs >= 1000) interWordPausesOver1000++;
    }
  }

  return {
    tokens,
    normTokens,
    ttr: n ? unique / n : 0,
    mattr: windows.length ? windows.reduce((a, b) => a + b, 0) / windows.length : n ? unique / n : 0,
    wpm: durationSec > 0 ? (n / durationSec) * 60 : 0,
    repetitionRate: n ? repSet.size / n : 0,
    repetitionPositions: [...repSet].sort((a, b) => a - b),
    fillerPositions,
    contentFunctionRatio: content / Math.max(1, funcCount),
    pronounToContentRatio: pronounCount / Math.max(1, content),
    fillers: fillerPositions.length - twoWordCount,
    interWordPausesOver400,
    interWordPausesOver1000,
    meanInterWordPauseMs: pauseCount > 0 ? pauseSumMs / pauseCount : 0,
  };
}
