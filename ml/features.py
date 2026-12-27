"""Shared feature extractor for VoxScreen ML pipeline.
Aligned 1-to-1 (parity <= 1e-6) with lib/nlp/lexical.ts, lib/nlp/icu.ts, and lib/scoring/onnx.ts.
100% punctuation-invariant across Whisper (punctuated) and Web Speech API / manual (unpunctuated).
"""
from __future__ import annotations
import re
import unicodedata
from typing import Dict, List, Set

SUPPORTED_LANGS = ("en", "pt", "es")

def strip_diacritics(s: str) -> str:
    nfd = unicodedata.normalize("NFD", s.lower())
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")

FUNCTION_WORDS: Dict[str, Set[str]] = {
    "en": set(
        "a an the and or but if to of in on at for with by from is are was were "
        "be been being have has had do does did i you he she it we they my your "
        "their this that as so very more not yes".split()
    ),
    "pt": set(
        "a o as os um uma uns umas de do da dos das em no na nos nas por para com "
        "e ou mas que se como ao e esta ser ter foi sao eu voce ele ela eles elas "
        "seu sua isso muito mais nao sim te me nos tambem".split()
    ),
    "es": set(
        "a el la los las un una unos unas de del en por para con y o pero que si "
        "como al es esta ser tener fue son yo tu usted el ella ellos ellas su sus "
        "esto muy mas no si me te se tambien".split()
    ),
}

FILLERS: Dict[str, Set[str]] = {
    "en": {"um", "uh", "uhm", "er", "erm", "ah", "hm", "hmm", "oh", "well", "like"},
    "pt": {"ee", "eh", "ah", "ahn", "hum", "hm", "hmm", "tipo", "ne"},
    "es": {"eh", "em", "mmm", "hm", "hmm", "este", "pues"},
}

PT_TIPO_DETERMINERS = {
    "um", "uma", "esse", "este", "aquele", "outro", "todo", "qual", "que", "de", "do", "da", "algum", "nenhum",
}

VAGUE_WORDS: Dict[str, Set[str]] = {
    "en": {
        "thing", "things", "stuff", "something", "somebody", "someone",
        "whatever", "anything", "there", "here", "this", "that", "these", "those", "it",
    },
    "pt": {
        "coisa", "coisas", "negocio", "algo", "alguem", "aquilo", "isso", "isto",
        "ali", "la", "aqui", "ele", "ela",
    },
    "es": {
        "cosa", "cosas", "algo", "alguien", "eso", "esto", "aquello",
        "alli", "ahi", "aqui", "el", "ella",
    },
}

CLAUSE_BREAKS: Dict[str, Set[str]] = {
    "en": {"and", "but", "because", "so", "then", "while", "when", "where", "which", "who", "that"},
    "pt": {"e", "mas", "porque", "entao", "enquanto", "quando", "onde", "que"},
    "es": {"y", "pero", "porque", "entonces", "mientras", "cuando", "donde", "que"},
}

NEGATIONS: Dict[str, Set[str]] = {
    "en": {"no", "not", "without", "never", "neither", "nor", "nothing", "none"},
    "pt": {"nao", "sem", "nunca", "nem", "nenhum", "nenhuma", "nada"},
    "es": {"no", "sin", "nunca", "ni", "ningun", "ninguno", "ninguna", "nada"},
}

# Morphological content-word length calibration relative to English Pitt Corpus training distribution
LANG_WORD_LEN_SCALE: Dict[str, float] = {
    "en": 1.0,
    "pt": 0.86,
    "es": 0.86,
}

# 12 canonical Kitchen-Scene Information Content Units (aligned 1-to-1 with lib/nlp/icu.ts)
ICU_LEXICON_EN: Dict[str, List[str]] = {
    "boy": ["boy", "boys", "son", "brother", "lad", "kid", "kids", "child"],
    "stool": ["stool", "stools", "chair", "chairs", "ladder", "stepstool"],
    "falling": ["fall", "falling", "fell", "tip", "tipping", "tipped", "tilt", "tilting", "tilted", "wobble", "wobbling", "wobbly", "balance", "slip", "slipping", "slipped", "tumble", "tumbling", "topple", "toppling"],
    "girl": ["girl", "girls", "daughter", "sister"],
    "cookies": ["cookie", "cookies", "biscuit", "biscuits", "jar", "container", "canister"],
    "cupboard": ["cupboard", "cupboards", "cabinet", "cabinets", "shelf", "shelves", "closet", "counter"],
    "mother": ["mother", "mom", "mama", "mum", "woman", "lady", "wife", "adult"],
    "sink": ["sink", "basin", "faucet", "tap", "spigot"],
    "water": ["water", "overflow", "overflowing", "overflowed", "spill", "spilling", "spilled", "spilt", "pour", "pouring", "poured", "puddle", "flood", "flooding", "wet"],
    "dishes": ["dish", "dishes", "plate", "plates", "cup", "cups", "bowl", "bowls", "saucer", "saucers", "wash", "washing", "washed", "dry", "drying", "dried", "wipe", "wiping", "wiped", "clean", "cleaning", "rinse", "rinsing"],
    "window": ["window", "windows", "curtain", "curtains", "drape", "drapes"],
    "outside": ["outside", "garden", "yard", "grass", "bush", "bushes", "shrub", "shrubbery", "tree", "trees", "path", "walkway", "house", "summer", "breeze", "lawn", "flower", "flowers", "sunny", "sun"],
}

ICU_LEXICON_PT: Dict[str, List[str]] = {
    "boy": ["menino", "meninos", "garoto", "garotos", "crianca", "criancas", "filho", "filhos", "irmao", "irmaos", "guri", "guris"],
    "stool": ["banquinho", "banco", "cadeira", "escada"],
    "falling": ["cair", "caindo", "caiu", "balancando", "balancar", "desequilibrando", "desequilibrar", "equilibrio", "tombar", "tombando", "virou", "escorregando"],
    "girl": ["menina", "meninas", "irma", "irmas", "garota", "garotas", "filha", "filhas", "guria", "gurias"],
    "cookies": ["biscoito", "biscoitos", "bolacha", "bolachas", "pote", "frasco"],
    "cupboard": ["armario", "armarios", "prateleira", "prateleiras", "balcao", "estante"],
    "mother": ["mae", "mamae", "mulher", "senhora", "moca", "adulto"],
    "sink": ["pia", "torneira"],
    "water": ["agua", "transbordando", "transbordou", "transbordar", "derramado", "derramou", "derramar", "escorrendo", "escorre", "poca", "alagando", "molhado"],
    "dishes": ["louca", "loucas", "prato", "pratos", "copo", "copos", "xicara", "tigela", "lavar", "lavando", "lavou", "secar", "secando", "secou", "limpar", "limpando"],
    "window": ["janela", "janelas", "cortina", "cortinas"],
    "outside": ["fora", "jardim", "quintal", "grama", "arvore", "arvores", "casa", "sol", "ensolarado", "flores", "flor", "verao"],
}

ICU_LEXICON_ES: Dict[str, List[str]] = {
    "boy": ["nino", "ninos", "chico", "chicos", "muchacho", "muchachos", "hijo", "hijos", "hermano", "hermanos"],
    "stool": ["taburete", "banquito", "banco", "silla", "escalera"],
    "falling": ["caer", "cayendo", "cayo", "tambaleando", "tambalea", "tambalear", "equilibrio", "volcar", "volco", "resbalando"],
    "girl": ["nina", "ninas", "hermana", "hermanas", "chica", "chicas", "hija", "hijas"],
    "cookies": ["galleta", "galletas", "frasco", "tarro", "bote"],
    "cupboard": ["armario", "armarios", "alacena", "estante", "mueble", "mostrador"],
    "mother": ["madre", "mama", "mujer", "senora", "adulto"],
    "sink": ["fregadero", "lavabo", "grifo", "llave"],
    "water": ["agua", "desbordando", "desbordo", "desbordado", "derramada", "derramado", "derramo", "derramar", "charco", "rebosando", "mojado"],
    "dishes": ["plato", "platos", "vajilla", "trastes", "vaso", "taza", "lavar", "lavando", "lavo", "fregar", "fregando", "secar", "secando", "limpiar"],
    "window": ["ventana", "ventanas", "cortina", "cortinas"],
    "outside": ["afuera", "jardin", "patio", "cesped", "arbol", "arboles", "casa", "sol", "soleado", "flores", "flor", "verano"],
}

ICU_LEXICONS: Dict[str, Dict[str, List[str]]] = {
    "en": ICU_LEXICON_EN,
    "pt": ICU_LEXICON_PT,
    "es": ICU_LEXICON_ES,
}

ACTION_ICUS = ("falling", "water", "dishes", "cookies")

LEXICAL_FEATURE_NAMES = [
    "ttr",
    "mattr",
    "repetition_rate",
    "content_function_ratio",
    "filler_rate",
    "word_count",
    "mean_content_word_len",
    "vague_word_rate",
    "mean_clause_len",
]

ICU_FEATURE_NAMES = [
    "icu_count",
    "icu_density",
    "action_icu_count",
]

ALL_FEATURE_NAMES = LEXICAL_FEATURE_NAMES + ICU_FEATURE_NAMES

TOKEN_RE = re.compile(r"[a-zA-Z\u00C0-\u024F]+(?:['\u2019-][a-zA-Z\u00C0-\u024F]+)*")
REPEAT_WINDOW = 6


def extract_features(text: str, lang: str = "en") -> Dict[str, float]:
    if lang not in SUPPORTED_LANGS:
        lang = "en"
    lower = text.lower()
    raw_tokens = TOKEN_RE.findall(lower)
    norm_tokens = [strip_diacritics(t) for t in raw_tokens]
    n = len(raw_tokens)
    unique = len(set(raw_tokens))

    func_words = FUNCTION_WORDS[lang]
    fillers = FILLERS[lang]
    vague_words = VAGUE_WORDS[lang]
    clause_breaks = CLAUSE_BREAKS[lang]
    negations = NEGATIONS[lang]
    icu_lex = ICU_LEXICONS[lang]

    # TTR & MATTR (window=20)
    ttr = (unique / n) if n else 0.0
    w = min(20, n)
    if n >= w and w > 0:
        mattr = sum(len(set(raw_tokens[i : i + w])) / w for i in range(n - w + 1)) / (n - w + 1)
    else:
        mattr = ttr

    # Punctuation-invariant Fillers
    filler_positions = set()
    two_word_count = 0
    i = 0
    while i < n:
        if lang == "en" and i + 1 < n and norm_tokens[i] == "you" and norm_tokens[i + 1] == "know":
            filler_positions.add(i)
            filler_positions.add(i + 1)
            two_word_count += 1
            i += 2
            continue
        if lang == "es" and i + 1 < n and norm_tokens[i] == "o" and norm_tokens[i + 1] == "sea":
            filler_positions.add(i)
            filler_positions.add(i + 1)
            two_word_count += 1
            i += 2
            continue

        tok = norm_tokens[i]
        if tok in fillers:
            if lang == "en" and tok == "like":
                if i + 1 < n and norm_tokens[i + 1] in ("um", "uh", "uhm", "er", "ah"):
                    filler_positions.add(i)
            elif lang == "pt" and tok == "tipo":
                prev_tok = norm_tokens[i - 1] if i > 0 else ""
                next_tok = norm_tokens[i + 1] if i + 1 < n else ""
                if prev_tok not in PT_TIPO_DETERMINERS and next_tok != "de":
                    filler_positions.add(i)
            elif lang == "es" and tok in ("este", "pues"):
                # Avoid causal 'pues tiene hambre' or demonstrative 'este niño'
                if i == n - 1 or (i + 1 < n and norm_tokens[i + 1] in ("eh", "em", "mmm")):
                    filler_positions.add(i)
            else:
                filler_positions.add(i)
        i += 1

    filler_count = len(filler_positions) - two_word_count
    filler_rate = (filler_count / max(1, n)) * 100.0

    # Repetitions (non-function words + 2/3-grams within window 6)
    rep_set = set()
    for idx in range(1, n):
        if norm_tokens[idx] == norm_tokens[idx - 1] and norm_tokens[idx] not in func_words:
            rep_set.add(idx)
        elif idx >= 2 and norm_tokens[idx] == norm_tokens[idx - 2] and norm_tokens[idx] not in func_words:
            rep_set.add(idx)
    for size in (2, 3):
        seen: Dict[str, int] = {}
        for idx in range(0, n - size + 1):
            gram = norm_tokens[idx : idx + size]
            if any(tok not in func_words for tok in gram):
                key = " ".join(gram)
                prev = seen.get(key)
                if prev is not None and idx - prev <= REPEAT_WINDOW:
                    for j in range(idx, idx + size):
                        rep_set.add(j)
                seen[key] = idx
    repetition_rate = (len(rep_set) / n) if n else 0.0

    # Content vs function ratio & mean content word length
    content_tokens = [
        raw_tokens[idx]
        for idx in range(n)
        if norm_tokens[idx] not in func_words and idx not in filler_positions
    ]
    content_n = len(content_tokens)
    func_n = n - content_n
    content_function_ratio = content_n / max(1, func_n)

    raw_mean_len = (sum(len(t) for t in content_tokens) / content_n) if content_n else 0.0
    mean_content_word_len = raw_mean_len * LANG_WORD_LEN_SCALE[lang]

    # Vague / deictic word rate per 100 words
    vague_n = sum(1 for tok in norm_tokens if tok in vague_words)
    vague_word_rate = (vague_n / max(1, n)) * 100.0

    # Punctuation-invariant mean clause length (split on lexical clause connectors)
    clauses: List[int] = []
    cur = 0
    for tok in norm_tokens:
        if tok in clause_breaks and cur > 0:
            clauses.append(cur)
            cur = 0
        else:
            cur += 1
    if cur > 0:
        clauses.append(cur)
    mean_clause_len = (sum(clauses) / len(clauses)) if clauses else float(n)

    # 12 Unified Kitchen-Scene ICUs with 2-token negation guard
    matched_icus = []
    for icu, words in icu_lex.items():
        wset = set(words)
        found = False
        for idx, tok in enumerate(norm_tokens):
            if tok in wset:
                prev_window = norm_tokens[max(0, idx - 4) : idx]
                if not any(p in negations or (lang == "en" and (p.endswith("n't") or p.endswith("n\u2019t"))) for p in prev_window):
                    found = True
                    break
        if found:
            matched_icus.append(icu)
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
        "mean_clause_len": float(mean_clause_len),
        "icu_count": icu_count,
        "icu_density": float(icu_density),
        "action_icu_count": action_icu_count,
    }
