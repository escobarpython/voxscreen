"""Shared feature extractor for VoxScreen ML pipeline.
Aligned 1-to-1 with lib/nlp/lexical.ts + Kitchen-Scene Information Content Units (ICUs).
"""
from __future__ import annotations
import re
from typing import Dict, List

FUNCTION_WORDS_EN = set(
    "a an the and or but if to of in on at for with by from is are was were "
    "be been being have has had do does did i you he she it we they my your "
    "their this that as so very more not yes".split()
)

FILLERS_EN = {"um", "uh", "uhm", "er", "ah", "hm", "hmm", "oh", "well", "like"}

VAGUE_WORDS_EN = {
    "thing", "things", "stuff", "something", "somebody", "someone",
    "whatever", "anything", "there", "here", "this", "that", "these", "those", "it",
}

# 15 canonical Kitchen / Cookie-Theft Information Content Units (Croisile et al., 1996)
ICU_LEXICON_EN: Dict[str, List[str]] = {
    "mother": ["mother", "mom", "mama", "woman", "lady", "wife"],
    "boy": ["boy", "son", "brother", "lad", "kid"],
    "girl": ["girl", "daughter", "sister"],
    "cookie": ["cookie", "cookies", "biscuit", "biscuits"],
    "jar": ["jar", "container", "canister", "box"],
    "stool": ["stool", "chair", "ladder", "stepstool"],
    "falling": ["fall", "falling", "fell", "tip", "tipping", "tipped", "tilt", "tilting", "wobble", "wobbling", "slip", "slipping", "tumble", "tumbling", "topple"],
    "sink": ["sink", "basin", "faucet", "tap", "spigot"],
    "water": ["water", "overflow", "overflowing", "overflowed", "spill", "spilling", "spilled", "pour", "pouring", "puddle", "flood", "flooding", "wet", "running"],
    "dishes": ["dish", "dishes", "plate", "plates", "cup", "cups", "bowl", "bowls", "saucer", "saucers"],
    "washing_drying": ["wash", "washing", "dry", "drying", "wipe", "wiping", "clean", "cleaning", "rinse", "rinsing"],
    "window": ["window", "windows"],
    "curtain": ["curtain", "curtains", "drape", "drapes"],
    "cupboard": ["cupboard", "cupboards", "cabinet", "cabinets", "shelf", "shelves", "closet", "counter"],
    "outside": ["outside", "garden", "yard", "grass", "bush", "bushes", "shrub", "shrubbery", "tree", "trees", "path", "walkway", "house", "summer", "breeze", "lawn", "flower", "flowers"],
}

ACTION_ICUS = ("falling", "water", "washing_drying", "cookie")

LEXICAL_FEATURE_NAMES = [
    "ttr",
    "mattr",
    "repetition_rate",
    "content_function_ratio",
    "filler_rate",
    "word_count",
    "mean_content_word_len",
    "vague_word_rate",
    "mean_utterance_len",
]

ICU_FEATURE_NAMES = [
    "icu_count",
    "icu_density",
    "action_icu_count",
]

ALL_FEATURE_NAMES = LEXICAL_FEATURE_NAMES + ICU_FEATURE_NAMES

TOKEN_RE = re.compile(r"[a-zA-Z]+(?:['\u2019-][a-zA-Z]+)*")
REPEAT_WINDOW = 6


def extract_features(text: str) -> Dict[str, float]:
    lower = text.lower()
    matches = list(TOKEN_RE.finditer(lower))
    tokens = [m.group(0) for m in matches]
    n = len(tokens)
    unique = len(set(tokens))

    # TTR & MATTR (window=20, identical to lib/nlp/lexical.ts)
    ttr = (unique / n) if n else 0.0
    w = min(20, n)
    if n >= w and w > 0:
        mattr = sum(len(set(tokens[i : i + w])) / w for i in range(n - w + 1)) / (n - w + 1)
    else:
        mattr = ttr

    # Fillers (aligned with lib/nlp/lexical.ts)
    filler_positions = set()
    used_two_word = set()
    two_word_count = 0
    i = 0
    while i < n:
        if i + 1 < n and tokens[i] == "you" and tokens[i + 1] == "know":
            filler_positions.add(i)
            filler_positions.add(i + 1)
            used_two_word.add(i)
            used_two_word.add(i + 1)
            two_word_count += 1
            i += 2
            continue
        if tokens[i] in FILLERS_EN:
            if tokens[i] == "like":
                before = lower[: matches[i].start()]
                after = lower[matches[i].end() :]
                if re.search(r"[.\u2026]\s*$", before) or re.match(r"^\s*(?:[,.!?\u2026]|$)", after):
                    filler_positions.add(i)
            else:
                filler_positions.add(i)
        i += 1
    filler_count = len(filler_positions) - two_word_count
    filler_rate = (filler_count / max(1, n)) * 100.0

    # Repetitions (exact lib/nlp/lexical.ts algorithm)
    rep_set = set()
    for idx in range(1, n):
        if tokens[idx] == tokens[idx - 1] and tokens[idx] not in FUNCTION_WORDS_EN:
            rep_set.add(idx)
        elif idx >= 2 and tokens[idx] == tokens[idx - 2] and tokens[idx] not in FUNCTION_WORDS_EN:
            rep_set.add(idx)
    for size in (2, 3):
        seen: Dict[str, int] = {}
        for idx in range(0, n - size + 1):
            gram = tokens[idx : idx + size]
            if any(tok not in FUNCTION_WORDS_EN for tok in gram):
                key = " ".join(gram)
                prev = seen.get(key)
                if prev is not None and idx - prev <= REPEAT_WINDOW:
                    for j in range(idx, idx + size):
                        rep_set.add(j)
                seen[key] = idx
    repetition_rate = (len(rep_set) / n) if n else 0.0

    # Content vs function ratio
    content_tokens = [
        tok for idx, tok in enumerate(tokens)
        if tok not in FUNCTION_WORDS_EN and tok not in FILLERS_EN and idx not in used_two_word
    ]
    content_n = len(content_tokens)
    func_n = n - content_n
    content_function_ratio = content_n / max(1, func_n)

    # Mean content word length
    mean_content_word_len = (
        sum(len(t) for t in content_tokens) / content_n if content_n else 0.0
    )

    # Vague / deictic word rate per 100 words
    vague_n = sum(1 for tok in tokens if tok in VAGUE_WORDS_EN)
    vague_word_rate = (vague_n / max(1, n)) * 100.0

    # Mean utterance length (split on . ? !)
    utterances = [u.strip() for u in re.split(r"[.!?]+", lower) if TOKEN_RE.search(u)]
    if utterances:
        utt_lens = [len(TOKEN_RE.findall(u)) for u in utterances]
        mean_utterance_len = sum(utt_lens) / len(utt_lens)
    else:
        mean_utterance_len = float(n)

    # Semantic Kitchen-Scene ICUs
    tok_set = set(tokens)
    matched_icus = [
        icu for icu, words in ICU_LEXICON_EN.items()
        if any(w_ in tok_set for w_ in words)
    ]
    icu_count = float(len(matched_icus))
    icu_density = icu_count / max(0.1, n / 100.0)
    action_icu_count = float(sum(1 for icu in ACTION_ICUS if icu in matched_icus))

    return {
        "ttr": float(ttr),
        "mattr": float(mattr),
        "repetition_rate": float(repetition_rate),
        "content_function_ratio": float(content_function_ratio),
        "filler_rate": float(filler_rate),
        "word_count": float(n),
        "mean_content_word_len": float(mean_content_word_len),
        "vague_word_rate": float(vague_word_rate),
        "mean_utterance_len": float(mean_utterance_len),
        "icu_count": icu_count,
        "icu_density": float(icu_density),
        "action_icu_count": action_icu_count,
    }
