"""Does informal English raise the Vox-1 level when the scene details are the same?

Scores every pair in informal_pairs.json with the shipped weights (lib/scoring/model.json), with and without
the informal-English rules in ml/features.py, and writes results.json. tests/fairness.test.ts checks that the
TypeScript scorer gives the same levels. Needs no clinical data:  python3 ml/fairness/evaluate.py
"""
from __future__ import annotations
import json
import math
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from features import ENGLISH_ONLY_FEATURE_NAMES, MODEL_FEATURE_NAMES, canonical_tokens, extract_features, matched_icus  # noqa: E402

M = json.loads((HERE.parent.parent / "lib" / "scoring" / "model.json").read_text(encoding="utf-8"))
CUT = M["thresholds"]["highSensitivity"]


def score(text: str, lang: str, informal: bool) -> dict:
    f = extract_features(text, lang, informal)
    parts = {}
    for name, mean, std, coef in zip(MODEL_FEATURE_NAMES, M["mean"], M["std"], M["coef"]):
        value = mean if lang != "en" and name in ENGLISH_ONLY_FEATURE_NAMES else f[name]
        parts[name] = coef * (value - mean) / std
    p = 1 / (1 + math.exp(-(M["intercept"] + sum(parts.values()))))
    return {"p": p, "parts": parts, "details": matched_icus(canonical_tokens(text, lang, informal), lang), "words": int(f["word_count"])}


def interval(values, n=5000):
    rng = random.Random(42)
    means = sorted(sum(rng.choices(values, k=len(values))) / len(values) for _ in range(n))
    return [round(means[int(n * 0.025)], 1), round(means[int(n * 0.975)], 1)]


def summarise(rows, when):
    std = [r[when]["standard"]["p"] * 100 for r in rows]
    inf = [r[when]["informal"]["p"] * 100 for r in rows]
    gaps = [b - a for a, b in zip(std, inf)]
    avg = lambda v: round(sum(v) / len(v), 1)
    drivers = {
        k: sum(r[when]["informal"]["parts"][k] - r[when]["standard"]["parts"][k] for r in rows) / len(rows)
        for k in MODEL_FEATURE_NAMES
    }
    flagged = lambda v: sum(x / 100 >= CUT for x in v) if rows[0]["lang"] == "en" else None
    return {
        "mean_level_standard": avg(std),
        "mean_level_informal": avg(inf),
        "mean_gap": avg(gaps),
        "mean_gap_ci95": interval(gaps),
        "flagged_standard": flagged(std),
        "flagged_informal": flagged(inf),
        "drivers_log_odds": {k: round(v, 2) for k, v in sorted(drivers.items(), key=lambda kv: -abs(kv[1])) if abs(v) >= 0.05},
    }


def main():
    rows = json.loads((HERE / "informal_pairs.json").read_text(encoding="utf-8"))
    for r in rows:
        for when, informal in (("before", False), ("after", True)):
            r[when] = {side: score(r[side], r["lang"], informal) for side in ("standard", "informal")}

    groups = {}
    for lang in ("en", "pt"):
        for kind in ("grammar", "register", "all"):
            for split in ("dev", "heldout", "all"):
                g = [r for r in rows if r["lang"] == lang and kind in (r["kind"], "all") and split in (r["split"], "all")]
                groups[f"{lang}/{kind}/{split}"] = {"pairs": len(g), "before": summarise(g, "before"), "after": summarise(g, "after")}

    level = lambda s: {"level": round(s["p"] * 100), "probability": s["p"], "details": len(s["details"]), "words": s["words"]}
    pairs = [
        {"id": r["id"], **{k: r[k] for k in ("lang", "kind", "split", "variety")},
         **{when: {side: level(r[when][side]) for side in ("standard", "informal")} for when in ("before", "after")}}
        for r in rows
    ]
    out = {"threshold": CUT, "scoring_version_after": M["scoringVersion"], "groups": groups, "pairs": pairs}
    (HERE / "results.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    for name, g in groups.items():
        b, a = g["before"], g["after"]
        print(f"{name:20} n={g['pairs']:2}  gap {b['mean_gap']:5} {b['mean_gap_ci95']} -> {a['mean_gap']:5} {a['mean_gap_ci95']}"
              f"  levels {b['mean_level_standard']}/{b['mean_level_informal']} -> {a['mean_level_standard']}/{a['mean_level_informal']}"
              f"  flagged std {b['flagged_standard']}->{a['flagged_standard']} inf {b['flagged_informal']}->{a['flagged_informal']}")
    for p in pairs:
        b, a = p["before"], p["after"]
        print(p["id"], b["standard"]["level"], b["informal"]["level"], "->", a["standard"]["level"], a["informal"]["level"],
              "details", b["standard"]["details"], b["informal"]["details"], "->", a["standard"]["details"], a["informal"]["details"])
    print("drivers after, en/all/all:", groups["en/all/all"]["after"]["drivers_log_odds"])


if __name__ == "__main__":
    main()
