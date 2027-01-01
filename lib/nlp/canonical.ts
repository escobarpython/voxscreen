import type { Language } from "@/lib/i18n";
import lexicon from "./lexicon.json";

/**
 * Canonical text for the model, shared with ml/features.py through lexicon.json.
 * Training transcripts and live transcripts pass through the same steps, so capitals, punctuation,
 * contractions, colloquial forms and hesitation sounds cannot change the result.
 */

type PerLang<T> = Record<Language, T>;
const LANGS = ["en", "pt", "es"] as const;
const sets = (lists: PerLang<string[]>): PerLang<Set<string>> => ({
  en: new Set(lists.en),
  pt: new Set(lists.pt),
  es: new Set(lists.es),
});
const phrases = (entries: string[]) => entries.map((e) => e.split(" "));

export const TOKEN_RE = /[a-zA-ZÀ-ɏ]+(?:['’-][a-zA-ZÀ-ɏ]+)*/g;
const EN_CLITIC_RE = /^(.+?)(n't|'re|'m|'ll|'ve|'d|'s)$/;
const MATTR_WINDOW = 20;
const REPEAT_WINDOW = 6;
const NEGATION_WINDOW = 5;

const EXPAND: PerLang<Map<string, string>> = {
  en: new Map(Object.entries(lexicon.expand.en)),
  pt: new Map(Object.entries(lexicon.expand.pt)),
  es: new Map(Object.entries(lexicon.expand.es)),
};
const CLITICS = new Map(Object.entries(lexicon.clitics_en));
const HESITATIONS = sets(lexicon.hesitations);
const PROTECTED = sets(lexicon.protected as PerLang<string[]>);
const NOISE = new Set(lexicon.noise);
const INFORMAL = new Map(Object.entries(lexicon.informal.expand_en));
const BEFORE_TO = new Map(Object.entries(lexicon.informal.expand_before_to_en));
const CONCORD = new Map(Object.entries(lexicon.informal.concord_en));
const CONCORD_TRIGGERS = new Set(lexicon.informal.concord_triggers_en);
const SUBJECT_BE = new Map(Object.entries(lexicon.informal.subject_be_en));
const NOT_VERBS = new Set(lexicon.informal.not_verbs_en);
const VAGUE = sets(lexicon.vague);
const CLAUSE_BREAKS = sets(lexicon.clause_breaks);
const NEGATIONS = sets(lexicon.negations);
const ATTENTION = sets(lexicon.attention_words);
const EXISTENTIAL = new Set(lexicon.existential_en);
const ACTION_ICUS = new Set(lexicon.action_icus);
export const FUNCTION_WORDS = sets(lexicon.function_words);
export const ICU_TERMS = lexicon.icu as Record<string, PerLang<string[]>>;

const ICU_PHRASES = Object.fromEntries(
  LANGS.map((lang) => [lang, Object.entries(ICU_TERMS).map(([id, terms]) => [id, phrases(terms[lang])] as const)]),
) as PerLang<(readonly [string, string[][]])[]>;
const SCENE_WORDS = Object.fromEntries(
  LANGS.map((lang) => [lang, new Set(Object.values(ICU_TERMS).flatMap((t) => t[lang].filter((w) => !w.includes(" "))))]),
) as PerLang<Set<string>>;
const MARKER_PHRASES: PerLang<string[][]> = {
  en: phrases(lexicon.markers.en),
  pt: phrases(lexicon.markers.pt),
  es: phrases(lexicon.markers.es),
};
const GRAMMAR = Object.fromEntries(Object.entries(lexicon.grammar).map(([k, v]) => [k, sets(v)])) as Record<
  keyof typeof lexicon.grammar,
  PerLang<Set<string>>
>;

export function stripDiacritics(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "");
}

export function surfaceTokens(text: string): string[] {
  return (text.normalize("NFC").toLowerCase().match(TOKEN_RE) ?? []).map((t) => t.replaceAll("’", "'"));
}

/** One spoken token -> canonical tokens. Hesitation sounds and transcriber codes give nothing. */
function canonicalOf(token: string, lang: Language): string[] {
  if (HESITATIONS[lang].has(token) || NOISE.has(token)) return [];
  const hit = EXPAND[lang].get(token) ?? (lang === "en" ? INFORMAL.get(token) : undefined);
  if (hit !== undefined) return hit.split(" ");
  if (token.includes("-")) {
    const parts = token.split("-");
    const prefixed = lang === "en" && parts[0] === "a" && /ing?$/.test(parts[1]); // "a-reaching"
    return (prefixed ? parts.slice(1) : parts).flatMap((part) => canonicalOf(part, lang));
  }
  if (lang === "en") {
    const m = token.match(EN_CLITIC_RE);
    if (m) return [...canonicalOf(m[1], lang), CLITICS.get(m[2])!];
  }
  if (PROTECTED[lang].has(token)) return [token];
  return [stripDiacritics(token)];
}

/** Informal English grammar -> the standard form with the same meaning, so dialect is not read as a symptom:
 *  "fixing to" -> "going to", "do not see nothing" -> "do not see anything", "he reaching" -> "he is reaching". */
function standardiseInformal(tokens: string[]): string[] {
  const out: string[] = [];
  tokens.forEach((token, i) => {
    let t = (tokens[i + 1] === "to" && BEFORE_TO.get(token)) || token;
    if (CONCORD.has(t)) {
      for (const prev of out.slice(-NEGATION_WINDOW).reverse()) {
        if (CONCORD_TRIGGERS.has(prev)) {
          t = CONCORD.get(t)!;
          break;
        }
        if (CLAUSE_BREAKS.en.has(prev)) break;
      }
    }
    const be = SUBJECT_BE.get(out.at(-1) ?? "");
    if (be && t.endsWith("ing") && !NOT_VERBS.has(t)) out.push(be);
    out.push(t);
  });
  return out;
}

/** An immediately repeated function word ("the the") is kept once: speech recognisers drop those repeats. */
export function canonicalTokens(text: string, lang: Language): string[] {
  const out: string[] = [];
  for (const token of surfaceTokens(text))
    for (const c of canonicalOf(token, lang)) if (out.at(-1) !== c || !FUNCTION_WORDS[lang].has(c)) out.push(c);
  return lang === "en" ? standardiseInformal(out) : out;
}

const matchesAt = (tokens: string[], i: number, phrase: string[]) => phrase.every((w, k) => tokens[i + k] === w);

/** "no water" is negated. "she doesn't notice the water" and "she can't help it, but the water..." are not. */
function isNegated(tokens: string[], idx: number, lang: Language): boolean {
  for (let p = idx - 1; p >= Math.max(0, idx - NEGATION_WINDOW); p--) {
    if (NEGATIONS[lang].has(tokens[p])) return true;
    if (CLAUSE_BREAKS[lang].has(tokens[p]) || ATTENTION[lang].has(tokens[p])) return false;
  }
  return false;
}

export function matchedIcus(tokens: string[], lang: Language): string[] {
  return ICU_PHRASES[lang]
    .filter(([, list]) => list.some((ph) => tokens.some((_, i) => matchesAt(tokens, i, ph) && !isNegated(tokens, i, lang))))
    .map(([id]) => id);
}

export function repetitionPositions(tokens: string[], func: Set<string>): Set<number> {
  const rep = new Set<number>();
  for (let i = 1; i < tokens.length; i++) {
    if (func.has(tokens[i])) continue;
    if (tokens[i] === tokens[i - 1] || (i >= 2 && tokens[i] === tokens[i - 2])) rep.add(i);
  }
  for (const size of [2, 3]) {
    const seen = new Map<string, number>();
    for (let i = 0; i <= tokens.length - size; i++) {
      const gram = tokens.slice(i, i + size);
      if (gram.every((t) => func.has(t))) continue;
      const key = gram.join(" ");
      const prev = seen.get(key);
      if (prev !== undefined && i - prev <= REPEAT_WINDOW) for (let j = i; j < i + size; j++) rep.add(j);
      seen.set(key, i);
    }
  }
  return rep;
}

/** Every measure the model can use, by name. Mirrors extract_features in ml/features.py. */
export function extractFeatures(text: string, lang: Language): Record<string, number> {
  const tokens = canonicalTokens(text, lang);
  const n = tokens.length;
  const func = FUNCTION_WORDS[lang];
  const per100 = (count: number) => (count / Math.max(1, n)) * 100;

  const w = Math.min(MATTR_WINDOW, n);
  let mattr = 0;
  if (w > 0) {
    for (let i = 0; i <= n - w; i++) mattr += new Set(tokens.slice(i, i + w)).size / w;
    mattr /= n - w + 1;
  }

  const markerAt = new Set<number>();
  let markers = 0;
  for (const ph of MARKER_PHRASES[lang])
    for (let i = 0; i <= n - ph.length; i++)
      if (matchesAt(tokens, i, ph)) {
        markers++;
        ph.forEach((_, k) => markerAt.add(i + k));
      }

  const content = tokens.filter((t, i) => !func.has(t) && !markerAt.has(i));
  const vague = tokens.filter(
    (t, i) => VAGUE[lang].has(t) && !(lang === "en" && t === "there" && EXISTENTIAL.has(tokens[i + 1] ?? "")),
  ).length;

  const clauses: number[] = [];
  let cur = 0;
  for (const t of tokens) {
    if (CLAUSE_BREAKS[lang].has(t) && cur > 0) {
      clauses.push(cur);
      cur = 0;
    } else cur++;
  }
  if (cur > 0) clauses.push(cur);

  const icus = matchedIcus(tokens, lang);
  const count = (words: Set<string>) => tokens.reduce((sum, t) => sum + (words.has(t) ? 1 : 0), 0);
  const pronouns = count(GRAMMAR.pronoun[lang]);

  return {
    icu_count: icus.length,
    icu_first_50: matchedIcus(tokens.slice(0, 50), lang).length,
    action_icu_count: icus.filter((id) => ACTION_ICUS.has(id)).length,
    word_count: n,
    log_words: Math.log(Math.max(1, n)),
    mattr,
    repetition_rate: n ? repetitionPositions(tokens, func).size / n : 0,
    marker_rate: per100(markers),
    vague_word_rate: per100(vague),
    content_function_ratio: content.length / Math.max(1, n - content.length),
    mean_content_word_len: content.length ? content.reduce((sum, t) => sum + t.length, 0) / content.length : 0,
    mean_clause_len: clauses.length ? clauses.reduce((a, b) => a + b, 0) / clauses.length : 0,
    pronoun_rate: per100(pronouns),
    preposition_rate: per100(count(GRAMMAR.preposition[lang])),
    article_rate: per100(count(GRAMMAR.article[lang])),
    conjunction_rate: per100(count(GRAMMAR.conjunction[lang])),
    deictic_rate: per100(count(GRAMMAR.deictic[lang])),
    be_rate: per100(count(GRAMMAR.be[lang])),
    pronoun_per_scene_word: pronouns / (count(SCENE_WORDS[lang]) + 1),
  };
}
