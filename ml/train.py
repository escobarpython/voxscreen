"""Reproducible training and evaluation for Vox-1, the VoxScreen model shipped with app v2.9.

Dataset: DementiaBank Pitt Corpus Cookie Theft transcripts (Becker et al., 1994), public mirror
MearaHe/dementiabank on Hugging Face (498 raw, 497 unique). The mirror has NO speaker IDs, so
same-speaker leakage between folds cannot be excluded (see ml/MODEL_CARD.md).
The weights are fitted on the v2.9 text handling (informal=False). Held-out transcripts are measured as the
app measures them, with the informal-English rules added in scoring version v2.9.1 (ml/fairness/), so the
published figures describe the shipped combination. Adding the rules did not change the weights.
Scaling, the choice of C, calibration limits and the nested threshold are fitted inside training folds.
"""
from __future__ import annotations
import json
import math
import os
from pathlib import Path

os.environ.setdefault("OMP_NUM_THREADS", "1")  # many tiny fits: extra BLAS threads only slow them down
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, brier_score_loss, confusion_matrix, f1_score, log_loss, roc_auc_score, roc_curve
from sklearn.model_selection import StratifiedGroupKFold, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from features import (
    ENGLISH_ONLY_FEATURE_NAMES,
    GRAMMAR_FEATURE_NAMES,
    MODEL_FEATURE_NAMES,
    SCENE_FEATURE_NAMES,
    WORDING_FEATURE_NAMES,
    canonical_tokens,
    extract_features,
)

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_ROOT = Path(os.environ.get("VOXSCREEN_ML_DIR", "/workspace/voxscreen-ml"))
DATA_PATH = DATA_ROOT / "dementiabank_transcripts.json"
FIG_DIR = REPO_ROOT / "docs" / "figures"
SEED = 42
C_GRID = (0.03, 0.1, 0.3, 1.0, 3.0)
ELEVATED_THRESHOLD = 0.65

# Inconclusive limits. Chosen from the training transcripts only: 2 of 241 control transcripts have
# fewer than 40 words, and none names fewer than 3 scene elements.
MIN_WORDS = 40
MIN_SCENE_ELEMENTS = 3
OOD_MARGIN_SD = 0.5
OOD_QUANTILE = 0.995
OOD_RIDGE = 0.05


def load_dataset() -> tuple[pd.DataFrame, np.ndarray, list[str], dict]:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    texts, labels, seen = [], [], set()
    for item in raw:
        text = item["input"].strip()
        if text in seen:
            continue
        seen.add(text)
        texts.append(text)
        labels.append(1 if item["output"].strip().lower() == "dementia" else 0)
    df = pd.DataFrame([extract_features(t, "en", informal=False) for t in texts])
    y = np.array(labels, dtype=np.int32)
    meta = {
        "name": "DementiaBank Pitt Corpus (Cookie Theft)",
        "source": "HuggingFace MearaHe/dementiabank (Becker et al., 1994)",
        "raw_samples": len(raw),
        "unique_samples": len(df),
        "duplicates_removed": len(raw) - len(df),
        "dementia_count": int(y.sum()),
        "control_count": int((1 - y).sum()),
        "speaker_ids_available": False,
        "same_speaker_leakage": "cannot be excluded: the public mirror has no speaker IDs",
        "cv_strategy": "5-fold StratifiedKFold (seed=42), C tuned inside each training fold",
    }
    return df, y, texts, meta


def near_duplicate_pairs(texts: list[str], y: np.ndarray, threshold: float = 0.3) -> list[tuple[int, int, float]]:
    """Pairs of transcripts whose word 3-grams overlap (Jaccard >= threshold)."""
    grams = []
    for t in texts:
        w = canonical_tokens(t, "en", informal=False)
        grams.append(set(zip(w, w[1:], w[2:])))
    out = []
    for i in range(len(texts)):
        for j in range(i + 1, len(texts)):
            inter = len(grams[i] & grams[j])
            if inter and inter / len(grams[i] | grams[j]) >= threshold:
                out.append((i, j, inter / len(grams[i] | grams[j])))
    return out


def auc_of(y, p):
    return float(roc_auc_score(y, p))


def bootstrap(y_true, y_prob, stat, n_boot=2000, seed=SEED):
    rng = np.random.default_rng(seed)
    vals = []
    for _ in range(n_boot):
        i = rng.integers(0, len(y_true), size=len(y_true))
        if 0 < y_true[i].sum() < len(i):
            vals.append(stat(y_true[i], y_prob[i]))
    return [round(float(v), 4) for v in np.percentile(vals, [2.5, 97.5])]


def eval_at_threshold(y_true: np.ndarray, y_prob: np.ndarray, threshold: float) -> dict:
    y_pred = (y_prob >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    return {
        "threshold": round(float(threshold), 4),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "f1": round(float(f1_score(y_true, y_pred)), 4),
        "sensitivity": round(float(tp / (tp + fn)), 4),
        "sensitivity_ci95": bootstrap(y_true, y_prob, lambda a, p: (p[a == 1] >= threshold).mean()),
        "specificity": round(float(tn / (tn + fp)), 4),
        "specificity_ci95": bootstrap(y_true, y_prob, lambda a, p: (p[a == 0] < threshold).mean()),
        "ppv": round(float(tp / max(1, tp + fp)), 4),
        "npv": round(float(tn / max(1, tn + fn)), 4),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
    }


def high_sensitivity_threshold(y_true, y_prob, target=0.85) -> float:
    """Highest threshold reaching the target sensitivity, rounded DOWN so no decision is lost."""
    _, tpr, thr = roc_curve(y_true, y_prob)
    return math.floor(float(thr[np.argmax(tpr >= target)]) * 10000) / 10000


def eval_predictions(y_true: np.ndarray, y_prob: np.ndarray, high_sens: float) -> dict:
    fpr, tpr, thr = roc_curve(y_true, y_prob)
    youden = math.floor(float(thr[int(np.argmax(tpr - fpr))]) * 10000) / 10000
    return {
        "auc": round(auc_of(y_true, y_prob), 4),
        "auc_ci95": bootstrap(y_true, y_prob, auc_of),
        "brier_score": round(float(brier_score_loss(y_true, y_prob)), 4),
        "brier_ci95": bootstrap(y_true, y_prob, lambda a, p: ((p - a) ** 2).mean()),
        **eval_at_threshold(y_true, y_prob, 0.5),
        "youden_optimal_threshold": youden,
        "youden_operating_point": eval_at_threshold(y_true, y_prob, youden),
        "high_sensitivity_operating_point": eval_at_threshold(y_true, y_prob, high_sens),
        "elevated_band_operating_point": eval_at_threshold(y_true, y_prob, ELEVATED_THRESHOLD),
    }


def make_logreg(C: float) -> Pipeline:
    return Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(C=C, max_iter=5000))])


def tune(X: np.ndarray, y: np.ndarray) -> tuple[float, np.ndarray]:
    """Best C by inner 5-fold log loss, with the inner out-of-fold probabilities for that C."""
    cv = StratifiedKFold(5, shuffle=True, random_state=7)
    best = None
    for C in C_GRID:
        p = np.zeros(len(y))
        for tr, va in cv.split(X, y):
            p[va] = make_logreg(C).fit(X[tr], y[tr]).predict_proba(X[va])[:, 1]
        loss = log_loss(y, p)
        if best is None or loss < best[0]:
            best = (loss, C, p)
    return best[1], best[2]


def run_cv(X, y, seed=SEED, groups=None, X_live=None):
    """X trains each fold; X_live (default X) is what its held-out transcripts are scored on. Out-of-fold probabilities and, per transcript, a threshold chosen on its training folds only."""
    X_live = X if X_live is None else X_live
    if groups is None:
        split = StratifiedKFold(5, shuffle=True, random_state=seed).split(X, y)
    else:
        split = StratifiedGroupKFold(5, shuffle=True, random_state=seed).split(X, y, groups)
    oof, thr = np.zeros(len(y)), np.zeros(len(y))
    for tr, va in split:
        C, inner = tune(X[tr], y[tr])
        oof[va] = make_logreg(C).fit(X[tr], y[tr]).predict_proba(X_live[va])[:, 1]
        thr[va] = high_sensitivity_threshold(y[tr], inner)
    return oof, thr


def repeated_cv(X, y, groups=None, repeats=5, X_live=None) -> dict:
    runs = [run_cv(X, y, 100 + r, groups, X_live) for r in range(repeats)]
    P, T = np.array([r[0] for r in runs]), np.array([r[1] for r in runs])
    flag = P >= T
    return {
        "scheme": f"{repeats}x5-fold, threshold for 85% sensitivity chosen on training folds",
        "auc": round(float(np.mean([auc_of(y, p) for p in P])), 4),
        "brier_score": round(float(np.mean((P - y) ** 2)), 4),
        "nested_threshold_sensitivity": round(float(flag[:, y == 1].mean()), 4),
        "nested_threshold_specificity": round(float(1 - flag[:, y == 0].mean()), 4),
    }


def fit_ood(X: np.ndarray) -> dict:
    """Limits of the training transcripts: per-feature range plus a Mahalanobis distance."""
    mean, sd = X.mean(0), X.std(0)
    Z = (X - mean) / sd
    precision = np.linalg.inv(np.cov(Z.T) + OOD_RIDGE * np.eye(X.shape[1]))
    d2 = np.einsum("ij,jk,ik->i", Z, precision, Z)
    return {
        "low": X.min(0) - OOD_MARGIN_SD * sd,
        "high": X.max(0) + OOD_MARGIN_SD * sd,
        "mean": mean,
        "std": sd,
        "precision": precision,
        "max_distance_sq": float(np.quantile(d2, OOD_QUANTILE)),
    }


def is_ood(X: np.ndarray, o: dict) -> np.ndarray:
    Z = (X - o["mean"]) / o["std"]
    d2 = np.einsum("ij,jk,ik->i", Z, o["precision"], Z)
    return ((X < o["low"]) | (X > o["high"])).any(1) | (d2 > o["max_distance_sq"])


def plot_figures(y: np.ndarray, oof_full: np.ndarray, res_full: dict, ablation: dict):
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    plt.rcParams.update({
        "font.family": "DejaVu Sans",
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.grid": True,
        "grid.alpha": 0.25,
    })

    # 1. ROC Curve with 95% bootstrap CI band + operating points
    fpr, tpr, _ = roc_curve(y, oof_full)
    fpr_grid = np.linspace(0, 1, 200)
    rng = np.random.default_rng(SEED)
    tprs = []
    n = len(y)
    for _ in range(1000):
        idx = rng.integers(0, n, size=n)
        if len(np.unique(y[idx])) < 2:
            continue
        f_b, t_b, _ = roc_curve(y[idx], oof_full[idx])
        tprs.append(np.interp(fpr_grid, f_b, t_b))
    tpr_lo = np.percentile(tprs, 2.5, axis=0)
    tpr_hi = np.percentile(tprs, 97.5, axis=0)

    fig, ax = plt.subplots(figsize=(7.4, 5.6), dpi=180)
    ax.fill_between(fpr_grid, tpr_lo, tpr_hi, color="#177B5C", alpha=0.16, label="95% Pointwise Bootstrap CI (1,000 resamples)")
    ax.plot(fpr, tpr, color="#1B4D3E", lw=2.4,
            label=f"VoxScreen ONNX LogReg (AUC = {res_full['auc']:.4f}, 95% CI {res_full['auc_ci95'][0]:.4f}–{res_full['auc_ci95'][1]:.4f})")
    ax.plot([0, 1], [0, 1], "--", color="#888888", lw=1.2, label="Random chance (AUC = 0.50)")

    # Default @0.50
    def_cm = res_full["confusion_matrix"]
    def_spec = def_cm["tn"] / (def_cm["tn"] + def_cm["fp"])
    def_fpr = 1.0 - def_spec
    def_tpr = def_cm["tp"] / (def_cm["tp"] + def_cm["fn"])
    ax.scatter([def_fpr], [def_tpr], color="#1B4D3E", s=70, zorder=5,
               label=f"Default @0.50 (Sens {def_tpr*100:.1f}%, Spec {def_spec*100:.1f}%)")

    # High-Sensitivity Primary Care point
    hs = res_full["high_sensitivity_operating_point"]
    hs_fpr = 1.0 - hs["specificity"]
    hs_tpr = hs["sensitivity"]
    ax.scatter([hs_fpr], [hs_tpr], color="#C86432", s=95, marker="D", zorder=6,
               label=f"Primary Care High-Sens @{hs['threshold']:.4f} (Sens {hs_tpr*100:.1f}%, Spec {hs['confusion_matrix']['tn']/(hs['confusion_matrix']['tn']+hs['confusion_matrix']['fp'])*100:.1f}%)")

    ax.set_xlabel("False Positive Rate (1 − Specificity)", fontsize=11)
    ax.set_ylabel("True Positive Rate (Sensitivity)", fontsize=11)
    ax.set_title("VoxScreen 5-Fold OOF ROC Curve (DementiaBank Pitt, n=497)", fontsize=11.5, fontweight="bold", pad=12)
    ax.legend(loc="lower right", fontsize=8.5, frameon=True, facecolor="white", framealpha=0.92)
    ax.set_xlim(-0.02, 1.02)
    ax.set_ylim(-0.02, 1.02)
    fig.tight_layout()
    fig.savefig(FIG_DIR / "roc_curve.png", dpi=180, bbox_inches="tight", pad_inches=0.18)
    plt.close(fig)

    # 2. Confusion Matrices (Default @0.50 vs High-Sensitivity Primary Care)
    fig, axes = plt.subplots(1, 2, figsize=(9.2, 4.3), dpi=180)
    configs = [
        ("Default Threshold (p >= 0.50)", res_full["confusion_matrix"], def_tpr, def_spec),
        (f"Primary Care High-Sens (p >= {hs['threshold']:.4f})", hs["confusion_matrix"], hs["confusion_matrix"]["tp"]/(hs["confusion_matrix"]["tp"]+hs["confusion_matrix"]["fn"]), hs["confusion_matrix"]["tn"]/(hs["confusion_matrix"]["tn"]+hs["confusion_matrix"]["fp"])),
    ]
    for ax, (title, cm, sens, spec) in zip(axes, configs):
        mat = np.array([[cm["tn"], cm["fp"]], [cm["fn"], cm["tp"]]])
        im = ax.imshow(mat, cmap="YlGn", vmin=0, vmax=max(240, mat.max()))
        ax.set_xticks([0, 1])
        ax.set_yticks([0, 1])
        ax.set_xticklabels(["Pred Control", "Pred Dementia"], fontsize=10)
        ax.set_yticklabels(["True Control", "True Dementia"], fontsize=10)
        ax.set_title(f"{title}\nSens {sens*100:.1f}% · Spec {spec*100:.1f}%", fontsize=10.5, fontweight="bold", pad=10)
        ax.grid(False)
        labels_txt = [["TN", "FP"], ["FN", "TP"]]
        for r in range(2):
            for c in range(2):
                val = mat[r, c]
                color = "white" if val > 140 else "#1F2937"
                ax.text(c, r, f"{labels_txt[r][c]}\n{val}", ha="center", va="center", color=color, fontsize=12, fontweight="bold")
    fig.suptitle("5-Fold Out-of-Fold Confusion Matrices (n=497)", fontsize=12.5, fontweight="bold", y=1.02)
    fig.tight_layout()
    fig.savefig(FIG_DIR / "confusion_matrix.png", dpi=180, bbox_inches="tight")
    plt.close(fig)

    # 3. ICU Ablation Bar Chart
    groups = [(f"{label}\n({ablation[k]['num_features']} features)", ablation[k]["logistic_regression"]) for k, label in (
        ("scene_only", "Scene only"), ("without_scene", "Without scene"), ("without_grammar", "Without grammar"), ("full", "Full model"))]
    names = [g[0] for g in groups]
    aucs = [g[1]["auc"] for g in groups]
    err_lo = [g[1]["auc"] - g[1]["auc_ci95"][0] for g in groups]
    err_hi = [g[1]["auc_ci95"][1] - g[1]["auc"] for g in groups]
    colors = ["#C86432", "#6B7280", "#6B7280", "#1B4D3E"]

    fig, ax = plt.subplots(figsize=(8.4, 5.0), dpi=180)
    bars = ax.bar(names, aucs, yerr=[err_lo, err_hi], capsize=6, color=colors, width=0.50, edgecolor="none")
    for bar, val, hi in zip(bars, aucs, err_hi):
        ax.text(bar.get_x() + bar.get_width() / 2, val + hi + 0.02, f"{val:.4f}", ha="center", va="bottom", fontsize=11, fontweight="bold", color="#111827")
    ax.set_ylim(0.0, 1.08)
    ax.set_ylabel("5-Fold OOF ROC-AUC (with 95% CI)", fontsize=11)
    ax.set_title("Ablation: what each feature group adds", fontsize=11.5, fontweight="bold", pad=12)
    fig.tight_layout()
    fig.savefig(FIG_DIR / "icu_ablation.png", dpi=180, bbox_inches="tight", pad_inches=0.18)
    plt.close(fig)


def main():
    df, y, texts, meta = load_dataset()
    X = df[MODEL_FEATURE_NAMES].to_numpy(dtype=np.float64)
    live = pd.DataFrame([extract_features(t, "en") for t in texts])
    X_live = live[MODEL_FEATURE_NAMES].to_numpy(dtype=np.float64)
    oof, _ = run_cv(X, y, X_live=X_live)
    # The app's threshold was chosen on the v2.9 text handling and is kept.
    oof_v29, _ = run_cv(X, y)
    threshold = high_sensitivity_threshold(y, oof_v29)
    full = eval_predictions(y, oof, threshold)

    pairs = near_duplicate_pairs(texts, y)
    groups = np.arange(len(y))
    for i, j, _ in pairs:
        groups[groups == groups[j]] = groups[i]
    meta["near_duplicates"] = {
        "rule": "word 3-gram Jaccard >= 0.3",
        "pairs": len(pairs),
        "pairs_with_conflicting_labels": int(sum(y[i] != y[j] for i, j, _ in pairs)),
        "max_similarity": round(max(s for *_, s in pairs), 3),
    }

    subsets = {
        "scene_only": SCENE_FEATURE_NAMES,
        "wording_only": WORDING_FEATURE_NAMES,
        "without_scene": WORDING_FEATURE_NAMES + GRAMMAR_FEATURE_NAMES,
        "without_grammar": SCENE_FEATURE_NAMES + WORDING_FEATURE_NAMES,
    }
    ablation = {}
    for name, names in subsets.items():
        fit = df[names].to_numpy(dtype=np.float64)
        p, _ = run_cv(fit, y, X_live=live[names].to_numpy(dtype=np.float64))
        reference, _ = run_cv(fit, y)
        ablation[name] = {"num_features": len(names), "features": names, "logistic_regression": eval_predictions(y, p, high_sensitivity_threshold(y, reference))}
    ablation["full"] = {"num_features": len(MODEL_FEATURE_NAMES), "features": MODEL_FEATURE_NAMES, "logistic_regression": full}

    # How often the inconclusive rules fire on held-out transcripts, and what remains.
    ood = np.zeros(len(y), bool)
    for tr, va in StratifiedKFold(5, shuffle=True, random_state=SEED).split(X, y):
        ood[va] = is_ood(X_live[va], fit_ood(X[tr]))
    short = live["word_count"].to_numpy() < MIN_WORDS
    sparse = live["icu_count"].to_numpy() < MIN_SCENE_ELEMENTS
    held = short | sparse | ood
    hs = full["high_sensitivity_operating_point"]["threshold"]
    keep = ~held
    count = lambda m: {"dementia": int((m & (y == 1)).sum()), "control": int((m & (y == 0)).sum())}
    conclusive = eval_at_threshold(y[keep], oof[keep], hs)
    gates = {
        "min_words": MIN_WORDS,
        "min_scene_elements": MIN_SCENE_ELEMENTS,
        "ood_rule": f"any feature more than {OOD_MARGIN_SD} SD outside the training range, or Mahalanobis distance above the {OOD_QUANTILE:.1%} training quantile",
        "held_out_inconclusive": {"too_short": count(short), "few_scene_elements": count(sparse), "out_of_range": count(ood), "any": count(held)},
        "auc_when_conclusive": round(auc_of(y[keep], oof[keep]), 4),
        "at_high_sensitivity_threshold_when_conclusive": conclusive,
    }

    # What the PT/ES configuration (English-only inputs held at the training mean) scores on ENGLISH data.
    # This is not evidence for Portuguese or Spanish.
    neutral = [MODEL_FEATURE_NAMES.index(n) for n in ENGLISH_ONLY_FEATURE_NAMES]
    p_neutral = np.zeros(len(y))
    for tr, va in StratifiedKFold(5, shuffle=True, random_state=SEED).split(X, y):
        Xv = X_live[va].copy()
        Xv[:, neutral] = X[tr].mean(0)[neutral]
        p_neutral[va] = make_logreg(tune(X[tr], y[tr])[0]).fit(X[tr], y[tr]).predict_proba(Xv)[:, 1]

    C, _ = tune(X, y)
    coefs = make_logreg(C).fit(X, y).named_steps["clf"].coef_[0]
    summary = []
    for name, w in zip(MODEL_FEATURE_NAMES, coefs):
        c_mean, d_mean = float(df.loc[y == 0, name].mean()), float(df.loc[y == 1, name].mean())
        summary.append({
            "feature": name,
            "control_mean": round(c_mean, 4),
            "dementia_mean": round(d_mean, 4),
            "univariate_direction": "Higher in dementia" if d_mean > c_mean else "Lower in dementia",
            "conditional_l2_coef": round(float(w), 4),
            "collinearity_sign_flip": bool((d_mean > c_mean) != (w > 0)),
        })

    ppv = lambda prev: hs_point["sensitivity"] * prev / (hs_point["sensitivity"] * prev + (1 - hs_point["specificity"]) * (1 - prev))
    hs_point = full["high_sensitivity_operating_point"]
    benchmark = {
        "display_name": "Vox-1",
        "model_version": "voxscreen-pitt-logreg-v2.9",
        "dataset": meta,
        "final_C": C,
        "models": {"logistic_regression": full},
        "repeated_cv": repeated_cv(X, y, X_live=X_live),
        "repeated_cv_near_duplicates_grouped": repeated_cv(X, y, groups, X_live=X_live),
        "informal_speech_rules": {
            "held_out_transcripts_changed": {"dementia": int((X != X_live).any(1)[y == 1].sum()), "control": int((X != X_live).any(1)[y == 0].sum())},
            "before_rules_v2_9": eval_predictions(y, oof_v29, threshold),
        },
        "ablation": ablation,
        "scene_auc_gain": round(full["auc"] - ablation["without_scene"]["logistic_regression"]["auc"], 4),
        "grammar_auc_gain": round(full["auc"] - ablation["without_grammar"]["logistic_regression"]["auc"], 4),
        "estimated_ppv_at_high_sensitivity": {"5%": round(ppv(0.05), 4), "10%": round(ppv(0.10), 4)},
        "pt_es_configuration_on_english_data": {
            "num_active_features": len(MODEL_FEATURE_NAMES) - len(neutral),
            "auc": round(auc_of(y, p_neutral), 4),
            "auc_ci95": bootstrap(y, p_neutral, auc_of),
            "note": "English transcripts only. No Portuguese or Spanish validation exists.",
        },
        "inconclusive_rules": gates,
        "feature_summary": summary,
    }
    for out in (REPO_ROOT / "ml" / "benchmark.json", REPO_ROOT / "public" / "models" / "benchmark.json"):
        out.write_text(json.dumps(benchmark, indent=2), encoding="utf-8")
    plot_figures(y, oof, full, ablation)
    print(json.dumps({k: v for k, v in benchmark.items() if k != "ablation"}, indent=1))
    print({k: (v["num_features"], v["logistic_regression"]["auc"], v["logistic_regression"]["f1"], v["logistic_regression"]["brier_score"]) for k, v in ablation.items()})


if __name__ == "__main__":
    main()
