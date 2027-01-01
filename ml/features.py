"""Shared feature extractor for the VoxScreen ML pipeline (v2.9).

Training transcripts (CHAT-derived: lower case, " . " between utterances, glued forms such as
"outof", hesitation sounds already removed) and live transcripts (Whisper or browser speech:
punctuation, capitals, "um"/"uh" kept) go through the SAME `canonical_tokens` before any feature
is measured. lib/nlp/canonical.ts mirrors this file, and both read lib/nlp/lexicon.json.
"""
from __future__ import annotations
import json
import math
import re
import unicodedata
from pathlib import Path
from typing import Dict, List

SUPPORTED_LANGS = ("en", "pt", "es")
LEX = json.loads((Path(__file__).resolve().parent.parent / "lib" / "nlp" / "lexicon.json").read_text(encoding="utf-8"))

TOKEN_RE = re.compile(r"[a-zA-Z\u00C0-\u024F]+(?:['\u2019-][a-zA-Z\u00C0-\u024F]+)*")
EN_CLITIC_RE = re.compile(r"^(.+?)(n't|'re|'m|'ll|'ve|'d|'s)$")
MATTR_WINDOW = 20
REPEAT_WINDOW = 6
NEGATION_WINDOW = 5

HESITATIONS = {k: set(v) for k, v in LEX["hesitations"].items()}
FUNCTION_WORDS = {k: set(v) for k, v in LEX["function_words"].items()}
VAGUE = {k: set(v) for k, v in LEX["vague"].items()}
CLAUSE_BREAKS = {k: set(v) for k, v in LEX["clause_breaks"].items()}
NEGATIONS = {k: set(v) for k, v in LEX["negations"].items()}
ATTENTION = {k: set(v) for k, v in LEX["attention_words"].items()}
PROTECTED = {k: set(v) for k, v in LEX["protected"].items()}
NOISE = set(LEX["noise"])
INFORMAL = LEX["informal"]

# Every feature the extractor can measure. The shipped model uses MODEL_FEATURE_NAMES.
CANDIDATE_FEATURE_NAMES = [
    "ttr", "mattr", "repetition_rate", "content_function_ratio", "marker_rate", "word_count", "log_words",
    "mean_content_word_len", "vague_word_rate", "mean_clause_len", "icu_count", "icu_density",
    "action_icu_count", "icu_first_50", "pronoun_rate", "preposition_rate", "article_rate",
    "conjunction_rate", "deictic_rate", "be_rate", "scene_word_rate", "pronoun_per_scene_word",
]

# The 18 inputs of the shipped model, in order. scene_word_rate is measured but left out: given the
# number of scene elements, its fitted weight penalised concise speakers.
SCENE_FEATURE_NAMES = ["icu_count", "icu_first_50", "action_icu_count"]
WORDING_FEATURE_NAMES = [
    "log_words", "mattr", "repetition_rate", "marker_rate", "vague_word_rate",
    "content_function_ratio", "mean_content_word_len", "mean_clause_len",
]
GRAMMAR_FEATURE_NAMES = [
    "pronoun_rate", "preposition_rate", "article_rate", "conjunction_rate", "deictic_rate", "be_rate",
    "pronoun_per_scene_word",
]
MODEL_FEATURE_NAMES = SCENE_FEATURE_NAMES + WORDING_FEATURE_NAMES + GRAMMAR_FEATURE_NAMES

# English norms for word length, articles, "to be", pronouns and clauses do not transfer. In PT/ES these
# inputs are set to the training mean, so they neither raise nor lower the result.
ENGLISH_ONLY_FEATURE_NAMES = ["content_function_ratio", "mean_content_word_len", "mean_clause_len"] + GRAMMAR_FEATURE_NAMES


def strip_diacritics(s: str) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(ch) != "Mn")


def surface_tokens(text: str) -> List[str]:
    return TOKEN_RE.findall(unicodedata.normalize("NFC", text).lower().replace("\u2019", "'"))


def canonical_of(token: str, lang: str, informal: bool = True) -> List[str]:
    """One spoken token -> canonical tokens. Hesitation sounds and transcriber codes give nothing."""
    if token in HESITATIONS[lang] or token in NOISE:
        return []
    hit = LEX["expand"][lang].get(token)
    if hit is None and informal and lang == "en":
        hit = INFORMAL["expand_en"].get(token)
    if hit is not None:
        return hit.split(" ")
    if "-" in token:
        parts = token.split("-")
        if informal and lang == "en" and parts[0] == "a" and parts[1].endswith(("in", "ing")):
            parts = parts[1:]  # "a-reaching"
        return [c for part in parts for c in canonical_of(part, lang, informal)]
    if lang == "en":
        m = EN_CLITIC_RE.match(token)
        if m:
            return canonical_of(m.group(1), lang, informal) + [LEX["clitics_en"][m.group(2)]]
    if token in PROTECTED[lang]:
        return [token]
    return [strip_diacritics(token)]


def standardise_informal(tokens: List[str]) -> List[str]:
    """Informal English grammar -> the standard form with the same meaning, so dialect is not read as a symptom:
    "fixing to" -> "going to", "do not see nothing" -> "do not see anything", "he reaching" -> "he is reaching"."""
    out: List[str] = []
    for i, t in enumerate(tokens):
        if t in INFORMAL["expand_before_to_en"] and tokens[i + 1 : i + 2] == ["to"]:
            t = INFORMAL["expand_before_to_en"][t]
        if t in INFORMAL["concord_en"]:
            for prev in reversed(out[-NEGATION_WINDOW:]):
                if prev in INFORMAL["concord_triggers_en"]:
                    t = INFORMAL["concord_en"][t]
                    break
                if prev in CLAUSE_BREAKS["en"]:
                    break
        if out and out[-1] in INFORMAL["subject_be_en"] and t.endswith("ing") and t not in INFORMAL["not_verbs_en"]:
            out.append(INFORMAL["subject_be_en"][out[-1]])
        out.append(t)
    return out


def canonical_tokens(text: str, lang: str, informal: bool = True) -> List[str]:
    """Canonical tokens. informal=False is the text handling Vox-1's weights were fitted with (app v2.9);
    the app always uses the default. An immediately repeated function word ("the the") is kept once, because
    speech recognisers drop those repeats and the training transcripts keep them."""
    out: List[str] = []
    for t in surface_tokens(text):
        for c in canonical_of(t, lang, informal):
            if not (out and out[-1] == c and c in FUNCTION_WORDS[lang]):
                out.append(c)
    return standardise_informal(out) if informal and lang == "en" else out


def _phrases(entries: List[str]) -> List[List[str]]:
    return [e.split(" ") for e in entries]


ICU_PHRASES = {lang: {icu: _phrases(terms[lang]) for icu, terms in LEX["icu"].items()} for lang in SUPPORTED_LANGS}
SCENE_WORDS = {
    lang: {w for terms in LEX["icu"].values() for w in terms[lang] if " " not in w} for lang in SUPPORTED_LANGS
}
GRAMMAR = {k: {lang: set(v[lang]) for lang in SUPPORTED_LANGS} for k, v in LEX["grammar"].items()}
MARKER_PHRASES = {lang: _phrases(LEX["markers"][lang]) for lang in SUPPORTED_LANGS}


def _is_negated(tokens: List[str], idx: int, lang: str) -> bool:
    for p in range(idx - 1, max(-1, idx - 1 - NEGATION_WINDOW), -1):
        tok = tokens[p]
        if tok in NEGATIONS[lang]:
            return True
        if tok in CLAUSE_BREAKS[lang] or tok in ATTENTION[lang]:
            return False
    return False


def matched_icus(tokens: List[str], lang: str) -> List[str]:
    out = []
    for icu, phrases in ICU_PHRASES[lang].items():
        if any(
            tokens[i : i + len(ph)] == ph and not _is_negated(tokens, i, lang)
            for ph in phrases
            for i in range(len(tokens) - len(ph) + 1)
        ):
            out.append(icu)
    return out


def _repetition_positions(tokens: List[str], func: set) -> set:
    n = len(tokens)
    rep = set()
    for i in range(1, n):
        if tokens[i] in func:
            continue
        if tokens[i] == tokens[i - 1] or (i >= 2 and tokens[i] == tokens[i - 2]):
            rep.add(i)
    for size in (2, 3):
        seen: Dict[str, int] = {}
        for i in range(n - size + 1):
            gram = tokens[i : i + size]
            if any(t not in func for t in gram):
                key = " ".join(gram)
                prev = seen.get(key)
                if prev is not None and i - prev <= REPEAT_WINDOW:
                    rep.update(range(i, i + size))
                seen[key] = i
    return rep


def extract_features(text: str, lang: str = "en", informal: bool = True) -> Dict[str, float]:
    if lang not in SUPPORTED_LANGS:
        lang = "en"
    tokens = canonical_tokens(text, lang, informal)
    n = len(tokens)
    func = FUNCTION_WORDS[lang]

    ttr = len(set(tokens)) / n if n else 0.0
    w = min(MATTR_WINDOW, n)
    mattr = sum(len(set(tokens[i : i + w])) / w for i in range(n - w + 1)) / (n - w + 1) if w else 0.0

    marker_pos = set()
    markers = 0
    for ph in MARKER_PHRASES[lang]:
        for i in range(n - len(ph) + 1):
            if tokens[i : i + len(ph)] == ph:
                markers += 1
                marker_pos.update(range(i, i + len(ph)))

    content = [t for i, t in enumerate(tokens) if t not in func and i not in marker_pos]
    vague = sum(
        1
        for i, t in enumerate(tokens)
        if t in VAGUE[lang]
        and not (lang == "en" and t == "there" and i + 1 < n and tokens[i + 1] in LEX["existential_en"])
    )

    clauses: List[int] = []
    cur = 0
    for t in tokens:
        if t in CLAUSE_BREAKS[lang] and cur > 0:
            clauses.append(cur)
            cur = 0
        else:
            cur += 1
    if cur > 0:
        clauses.append(cur)

    icus = matched_icus(tokens, lang)
    grammar = {k: sum(1 for t in tokens if t in words[lang]) for k, words in GRAMMAR.items()}
    scene_words = sum(1 for t in tokens if t in SCENE_WORDS[lang])
    return {
        "ttr": ttr,
        "mattr": mattr,
        "repetition_rate": len(_repetition_positions(tokens, func)) / n if n else 0.0,
        "content_function_ratio": len(content) / max(1, n - len(content)),
        "marker_rate": markers / max(1, n) * 100.0,
        "word_count": float(n),
        "log_words": math.log(max(1, n)),
        "mean_content_word_len": sum(len(t) for t in content) / len(content) if content else 0.0,
        "vague_word_rate": vague / max(1, n) * 100.0,
        "mean_clause_len": sum(clauses) / len(clauses) if clauses else 0.0,
        "icu_count": float(len(icus)),
        "icu_density": len(icus) / max(0.1, n / 100.0),
        "action_icu_count": float(sum(1 for i in icus if i in LEX["action_icus"])),
        "icu_first_50": float(len(matched_icus(tokens[:50], lang))),
        **{f"{k}_rate": grammar[k] / max(1, n) * 100.0 for k in GRAMMAR},
        "scene_word_rate": scene_words / max(1, n) * 100.0,
        "pronoun_per_scene_word": grammar["pronoun"] / (scene_words + 1),
    }


def model_vector(text: str, lang: str, training_mean: Dict[str, float]) -> List[float]:
    """Inputs of the shipped model, in MODEL_FEATURE_NAMES order."""
    f = extract_features(text, lang)
    return [
        float(training_mean[k] if lang != "en" and k in ENGLISH_ONLY_FEATURE_NAMES else f[k])
        for k in MODEL_FEATURE_NAMES
    ]
