"""Reproducible training, calibration, ablation benchmark, and figure generation for VoxScreen.

Dataset: DementiaBank Pitt Corpus Cookie Theft transcripts (Becker et al., 1994),
publicly mirrored on HuggingFace at MearaHe/dementiabank (n=498 raw, n=497 unique).
Note: This public mirror does not include subject/speaker IDs; StratifiedKFold is used
and the lack of speaker-grouped CV is explicitly documented in ml/MODEL_CARD.md.
"""
from __future__ import annotations
import json
import math
import os
import re
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.calibration import CalibratedClassifierCV
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
import lightgbm as lgb

from features import (
    ALL_FEATURE_NAMES,
    ICU_FEATURE_NAMES,
    LEXICAL_FEATURE_NAMES,
    extract_features,
)

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_ROOT = Path(os.environ.get("VOXSCREEN_ML_DIR", "/workspace/voxscreen-ml"))
DATA_PATH = DATA_ROOT / "dementiabank_transcripts.json"
FIG_DIR = REPO_ROOT / "docs" / "figures"
SEED = 42


def load_dataset() -> tuple[pd.DataFrame, np.ndarray, list[str], dict]:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    seen = set()
    rows = []
    labels = []
    texts = []
    for item in raw:
        text = item["input"].strip()
        if text in seen:
            continue
        seen.add(text)
        y = 1 if item["output"].strip().lower() == "dementia" else 0
        rows.append(extract_features(text, "en"))
        labels.append(y)
        texts.append(text)
    df = pd.DataFrame(rows, columns=ALL_FEATURE_NAMES)
    y_arr = np.array(labels, dtype=np.int32)
    meta = {
        "name": "DementiaBank Pitt Corpus (Cookie Theft)",
        "source": "HuggingFace MearaHe/dementiabank (Becker et al., 1994)",
        "raw_samples": len(raw),
        "unique_samples": len(df),
        "duplicates_removed": len(raw) - len(df),
        "dementia_count": int(y_arr.sum()),
        "control_count": int((1 - y_arr).sum()),
        "speaker_ids_available": False,
        "cv_strategy": "5-fold StratifiedKFold (seed=42); speaker IDs unavailable in public mirror",
    }
    return df, y_arr, texts, meta


def bootstrap_auc_ci(y_true: np.ndarray, y_prob: np.ndarray, n_boot: int = 2000, seed: int = SEED):
    rng = np.random.default_rng(seed)
    aucs = []
    n = len(y_true)
    for _ in range(n_boot):
        idx = rng.integers(0, n, size=n)
        if len(np.unique(y_true[idx])) < 2:
            continue
        aucs.append(roc_auc_score(y_true[idx], y_prob[idx]))
    lo, hi = np.percentile(aucs, [2.5, 97.5])
    return float(lo), float(hi)


def eval_at_threshold(y_true: np.ndarray, y_prob: np.ndarray, threshold: float) -> dict:
    y_pred = (y_prob >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    sens = float(tp / max(1, tp + fn))
    spec = float(tn / max(1, tn + fp))
    acc = float(accuracy_score(y_true, y_pred))
    f1 = float(f1_score(y_true, y_pred))
    ppv = float(tp / max(1, tp + fp))
    npv = float(tn / max(1, tn + fn))
    return {
        "threshold": round(float(threshold), 4),
        "accuracy": round(acc, 4),
        "f1": round(f1, 4),
        "sensitivity": round(sens, 4),
        "specificity": round(spec, 4),
        "ppv": round(ppv, 4),
        "npv": round(npv, 4),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
    }


def eval_predictions(y_true: np.ndarray, y_prob: np.ndarray, threshold: float = 0.5) -> dict:
    auc = float(roc_auc_score(y_true, y_prob))
    auc_lo, auc_hi = bootstrap_auc_ci(y_true, y_prob)
    brier = float(brier_score_loss(y_true, y_prob))

    fpr, tpr, thresholds = roc_curve(y_true, y_prob)
    j_idx = int(np.argmax(tpr - fpr))
    youden_thr = float(thresholds[j_idx])

    # Primary care high-sensitivity operating point (Sensitivity >= 85%)
    hs_candidates = np.where(tpr >= 0.85)[0]
    hs_idx = int(hs_candidates[0]) if len(hs_candidates) > 0 else j_idx
    hs_thr = float(thresholds[hs_idx])

    # Publish 4-decimal thresholds and evaluate exactly those published values.
    # Prefer the nearest value that preserves every original decision.
    def published(thr: float) -> float:
        if not math.isfinite(thr):
            return thr
        nearest = round(thr, 4)
        candidates = [
            nearest,
            math.floor(thr * 10000) / 10000,
            math.ceil(thr * 10000) / 10000,
        ]
        original = y_prob >= thr
        for c in candidates:
            if np.array_equal(y_prob >= c, original):
                return c
        return nearest

    hs_thr = published(hs_thr)
    youden_thr = published(youden_thr)

    base = eval_at_threshold(y_true, y_prob, threshold)
    hs = eval_at_threshold(y_true, y_prob, hs_thr)
    youden = eval_at_threshold(y_true, y_prob, youden_thr)

    return {
        "auc": round(auc, 4),
        "auc_ci95": [round(auc_lo, 4), round(auc_hi, 4)],
        "brier_score": round(brier, 4),
        **base,
        "youden_optimal_threshold": round(youden_thr, 4),
        "youden_operating_point": youden,
        "high_sensitivity_operating_point": hs,
    }


def make_logreg():
    return Pipeline([
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(C=0.5, max_iter=1000, random_state=SEED)),
    ])


def make_lgbm():
    base = lgb.LGBMClassifier(
        n_estimators=120,
        learning_rate=0.04,
        num_leaves=15,
        min_child_samples=15,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=SEED,
        verbose=-1,
    )
    return CalibratedClassifierCV(base, method="sigmoid", cv=3)


def run_cv(X: np.ndarray, y: np.ndarray, model_fn):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    oof = np.zeros(len(y), dtype=np.float64)
    for tr, va in cv.split(X, y):
        model = model_fn()
        model.fit(X[tr], y[tr])
        oof[va] = model.predict_proba(X[va])[:, 1]
    return oof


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
    groups = [
        ("Lexical Only\n(9 features)", ablation["lexical_only"]["logistic_regression"]),
        ("Semantic ICUs Only\n(3 features)", ablation["icu_only"]["logistic_regression"]),
        ("Full VoxScreen\n(12 features)", ablation["full_12_features"]["logistic_regression"]),
    ]
    names = [g[0] for g in groups]
    aucs = [g[1]["auc"] for g in groups]
    err_lo = [g[1]["auc"] - g[1]["auc_ci95"][0] for g in groups]
    err_hi = [g[1]["auc_ci95"][1] - g[1]["auc"] for g in groups]
    colors = ["#6B7280", "#C86432", "#1B4D3E"]

    fig, ax = plt.subplots(figsize=(7.2, 5.0), dpi=180)
    bars = ax.bar(names, aucs, yerr=[err_lo, err_hi], capsize=6, color=colors, width=0.50, edgecolor="none")
    for bar, val, hi in zip(bars, aucs, err_hi):
        ax.text(bar.get_x() + bar.get_width() / 2, val + hi + 0.02, f"{val:.4f}", ha="center", va="bottom", fontsize=11, fontweight="bold", color="#111827")
    gain = aucs[2] - aucs[0]
    ax.annotate(
        f"+{gain:.4f} AUC gain\nfrom 12 Kitchen ICUs",
        xy=(2, aucs[2] + err_hi[2] + 0.065),
        xytext=(0.55, 0.975),
        arrowprops=dict(arrowstyle="->", color="#1B4D3E", lw=1.5),
        fontsize=9.5,
        fontweight="bold",
        color="#1B4D3E",
        bbox=dict(boxstyle="round,pad=0.32", fc="#ECFDF5", ec="#1B4D3E", lw=1),
    )
    ax.set_ylim(0.0, 1.08)
    ax.set_ylabel("5-Fold OOF ROC-AUC (with 95% CI)", fontsize=11)
    ax.set_title("Ablation Study: Contribution of Semantic Kitchen-Scene ICUs", fontsize=11.5, fontweight="bold", pad=12)
    fig.tight_layout()
    fig.savefig(FIG_DIR / "icu_ablation.png", dpi=180, bbox_inches="tight", pad_inches=0.18)
    plt.close(fig)


def main():
    df, y, texts, dataset_meta = load_dataset()
    X_full = df[ALL_FEATURE_NAMES].to_numpy(dtype=np.float64)
    X_lex = df[LEXICAL_FEATURE_NAMES].to_numpy(dtype=np.float64)
    X_icu = df[ICU_FEATURE_NAMES].to_numpy(dtype=np.float64)

    # Verify punctuation invariance across all 497 clinical transcripts
    X_nopunct = np.array([
        [extract_features(re.sub(r"[.!?,;:\u2026]", " ", t), "en")[k] for k in ALL_FEATURE_NAMES]
        for t in texts
    ], dtype=np.float64)
    punct_max_diff = float(np.max(np.abs(X_full - X_nopunct)))

    oof_lr_full = run_cv(X_full, y, make_logreg)
    oof_lgb_full = run_cv(X_full, y, make_lgbm)
    oof_lr_lex = run_cv(X_lex, y, make_logreg)
    oof_lgb_lex = run_cv(X_lex, y, make_lgbm)
    oof_lr_icu = run_cv(X_icu, y, make_logreg)
    oof_lgb_icu = run_cv(X_icu, y, make_lgbm)

    res_lr_full = eval_predictions(y, oof_lr_full, 0.5)
    res_lgb_full = eval_predictions(y, oof_lgb_full, 0.5)

    ablation = {
        "lexical_only": {
            "num_features": len(LEXICAL_FEATURE_NAMES),
            "features": LEXICAL_FEATURE_NAMES,
            "logistic_regression": eval_predictions(y, oof_lr_lex, 0.5),
            "lightgbm_calibrated": eval_predictions(y, oof_lgb_lex, 0.5),
        },
        "icu_only": {
            "num_features": len(ICU_FEATURE_NAMES),
            "features": ICU_FEATURE_NAMES,
            "logistic_regression": eval_predictions(y, oof_lr_icu, 0.5),
            "lightgbm_calibrated": eval_predictions(y, oof_lgb_icu, 0.5),
        },
        "full_12_features": {
            "num_features": len(ALL_FEATURE_NAMES),
            "features": ALL_FEATURE_NAMES,
            "logistic_regression": res_lr_full,
            "lightgbm_calibrated": res_lgb_full,
        },
    }

    # Fit final production model on all 497 unique samples for feature inspection
    final_pipe = make_logreg()
    final_pipe.fit(X_full, y)
    coefs = final_pipe.named_steps["clf"].coef_[0]
    feature_summary = []
    for i, name in enumerate(ALL_FEATURE_NAMES):
        ctrl_mean = float(df.loc[y == 0, name].mean())
        dem_mean = float(df.loc[y == 1, name].mean())
        w = float(coefs[i])
        univariate_dir = "Higher in dementia" if dem_mean > ctrl_mean else "Lower in dementia"
        cond_dir = "Positive (+log-odds)" if w > 0 else "Negative (-log-odds)"
        collinear_flip = (dem_mean > ctrl_mean and w < 0) or (dem_mean < ctrl_mean and w > 0)
        feature_summary.append({
            "feature": name,
            "control_mean": round(ctrl_mean, 4),
            "dementia_mean": round(dem_mean, 4),
            "univariate_direction": univariate_dir,
            "conditional_l2_coef": round(w, 4),
            "conditional_direction": cond_dir,
            "collinearity_sign_flip": collinear_flip,
        })

    benchmark = {
        "dataset": dataset_meta,
        "punctuation_invariance_max_abs_diff": punct_max_diff,
        "models": {
            "logistic_regression": res_lr_full,
            "lightgbm_calibrated": res_lgb_full,
        },
        "ablation": ablation,
        "icu_auc_gain_logreg": round(
            res_lr_full["auc"] - ablation["lexical_only"]["logistic_regression"]["auc"], 4
        ),
        "feature_summary": feature_summary,
    }

    for out_path in [
        REPO_ROOT / "ml" / "benchmark.json",
        REPO_ROOT / "public" / "models" / "benchmark.json",
    ]:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(benchmark, indent=2), encoding="utf-8")

    plot_figures(y, oof_lr_full, res_lr_full, ablation)

    print(f"Dataset: n={dataset_meta['unique_samples']} (dementia={dataset_meta['dementia_count']}, control={dataset_meta['control_count']})")
    print(f"Punctuation invariance max_abs_diff={punct_max_diff:.6f}")
    print(f"LogReg 5-fold OOF: AUC={res_lr_full['auc']} {res_lr_full['auc_ci95']}, Acc={res_lr_full['accuracy']}, Sens={res_lr_full['sensitivity']}, Spec={res_lr_full['specificity']}, F1={res_lr_full['f1']}, Brier={res_lr_full['brier_score']}")
    hs = res_lr_full["high_sensitivity_operating_point"]
    print(f"High-Sens Primary Care @{hs['threshold']}: Sens={hs['sensitivity']}, Spec={hs['specificity']}, F1={hs['f1']}, CM={hs['confusion_matrix']}")
    print(f"Ablation: Lexical={ablation['lexical_only']['logistic_regression']['auc']} -> Full={res_lr_full['auc']} (Gain=+{benchmark['icu_auc_gain_logreg']})")
    print("Feature summary (univariate vs conditional):")
    for f in feature_summary:
        flag = " [COLLINEARITY FLIP]" if f["collinearity_sign_flip"] else ""
        print(f"  {f['feature']:24s} ctrl={f['control_mean']:7.3f} dem={f['dementia_mean']:7.3f} coef={f['conditional_l2_coef']:+.4f}{flag}")


if __name__ == "__main__":
    main()
