"""A candidate fix that did NOT ship: rules that rewrite informal English as standard English before scoring.
It missed the limit set in advance (see README.md), so the app does not use it. Kept so the test can be repeated.
"""
from __future__ import annotations
import json
import sys
from contextlib import contextmanager
from pathlib import Path
from typing import List

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import features as F  # noqa: E402

RULES = json.loads((HERE / "candidate_rules.json").read_text(encoding="utf-8"))
_shipped_of, _shipped_tokens = F.canonical_of, F.canonical_tokens


def canonical_of(token: str, lang: str) -> List[str]:
    known = token in F.HESITATIONS[lang] or token in F.NOISE or token in F.LEX["expand"][lang]
    if lang == "en" and not known:
        if token in RULES["expand_en"]:
            return RULES["expand_en"][token].split(" ")
        parts = token.split("-")
        if len(parts) > 1 and parts[0] == "a" and parts[1].endswith(("in", "ing")):  # "a-reaching"
            return [c for part in parts[1:] for c in F.canonical_of(part, lang)]
    return _shipped_of(token, lang)


def standardise(tokens: List[str]) -> List[str]:
    """"fixing to" -> "going to", "do not see nothing" -> "do not see anything", "he reaching" -> "he is reaching"."""
    out: List[str] = []
    for i, t in enumerate(tokens):
        if tokens[i + 1 : i + 2] == ["to"]:
            t = RULES["expand_before_to_en"].get(t, t)
        if t in RULES["concord_en"]:
            for prev in reversed(out[-F.NEGATION_WINDOW :]):
                if prev in RULES["concord_triggers_en"]:
                    t = RULES["concord_en"][t]
                    break
                if prev in F.CLAUSE_BREAKS["en"]:
                    break
        if out and out[-1] in RULES["subject_be_en"] and t.endswith("ing") and t not in RULES["not_verbs_en"]:
            out.append(RULES["subject_be_en"][out[-1]])
        out.append(t)
    return out


def canonical_tokens(text: str, lang: str) -> List[str]:
    tokens = _shipped_tokens(text, lang)
    return standardise(tokens) if lang == "en" else tokens


@contextmanager
def candidate(active: bool = True):
    """Inside this block ml/features.py measures text with the candidate rules."""
    if active:
        F.canonical_of, F.canonical_tokens = canonical_of, canonical_tokens
    try:
        yield F
    finally:
        F.canonical_of, F.canonical_tokens = _shipped_of, _shipped_tokens
