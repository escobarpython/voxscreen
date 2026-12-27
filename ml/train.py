"""Reproducible training, calibration, and ablation benchmark for VoxScreen.

Dataset: DementiaBank Pitt Corpus Cookie Theft transcripts (Becker et al., 1994),
publicly mirrored on HuggingFace at MearaHe/dementiabank (n=498 raw, n=497 unique).
"""
from __future__ import annotations
import json
import os
from pathlib import Path
import numpy as np
import pandas as pd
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

ROOT = Path(os.environ.get("VOXSCREEN_ML_DIR", str(Path(__file__).resolve().parent)))
DATA_PATH = ROOT / "dementiabank_transcripts.json"
SEED = 42


def load_dataset() -> tuple[pd.DataFrame, np.ndarray, dict]:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    seen = set()
    rows = []
    labels = []
    for item in raw:
        text = item["input"].strip()
        if text in seen:
            continue
        seen.add(text)
        y = 1 if item["output"].strip().lower() == "dementia" else 0
        rows.append(extract_features(text))
        labels.append(y)
    df = pd.DataFrame(rows, columns=ALL_FEATURE_NAMES)
    y_arr = np.array(labels, dtype=np.int32)
    meta = {
        "raw_samples": len(raw),
        "unique_samples": len(df),
        "duplicates_removed": len(raw) - len(df),
        "dementia_count": int(y_arr.sum()),
        "control_count": int((1 - y_arr).sum()),
    }
    return df, y_arr, meta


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


def eval_predictions(y_true: np.ndarray, y_prob: np.ndarray, threshold: float = 0.5) -> dict:
    y_pred = (y_prob >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    auc = float(roc_auc_score(y_true, y_prob))
    auc_lo, auc_hi = bootstrap_auc_ci(y_true, y_prob)
    sens = float(tp / max(1, tp + fn))
    spec = float(tn / max(1, tn + fp))
    acc = float(accuracy_score(y_true, y_pred))
    f1 = float(f1_score(y_true, y_pred))
    brier = float(brier_score_loss(y_true, y_prob))

    # Youden J optimal threshold
    fpr, tpr, thresholds = roc_curve(y_true, y_prob)
    j_idx = int(np.argmax(tpr - fpr))
    opt_thr = float(thresholds[j_idx])

    return {
        "auc": round(auc, 4),
        "auc_ci95": [round(auc_lo, 4), round(auc_hi, 4)],
        "accuracy": round(acc, 4),
        "f1": round(f1, 4),
        "sensitivity": round(sens, 4),
        "specificity": round(spec, 4),
        "brier_score": round(brier, 4),
        "threshold": round(threshold, 4),
        "youden_optimal_threshold": round(opt_thr, 4),
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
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
        reg_alpha=0.5,
        reg_lambda=1.0,
        random_state=SEED,
        verbose=-1,
    )
    return CalibratedClassifierCV(base, method="sigmoid", cv=3)


def run_cv(df: pd.DataFrame, y: np.ndarray, cols: list[str], model_fn) -> np.ndarray:
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    oof = np.zeros(len(y), dtype=np.float64)
    X = df[cols].to_numpy(dtype=np.float32)
    for tr_idx, va_idx in skf.split(X, y):
        model = model_fn()
        model.fit(X[tr_idx], y[tr_idx])
        oof[va_idx] = model.predict_proba(X[va_idx])[:, 1]
    return oof


def main():
    df, y, meta = load_dataset()
    print("Dataset:", json.dumps(meta))

    results = {
        "dataset": {
            "name": "DementiaBank Pitt Corpus (Cookie Theft transcripts)",
            "source_url": "https://huggingface.co/datasets/MearaHe/dementiabank",
            "original_citation": "Becker, J. T., Boller, F., Lopez, O. L., Saxton, J., & McGonigle, K. L. (1994). The natural history of Alzheimer's disease: description of study cohort and accuracy of diagnosis. Archives of Neurology, 51(6), 585-594.",
            "license": "HuggingFace mirror lists 'unknown'; original corpus governed by TalkBank/DementiaBank research terms (non-commercial research).",
            **meta,
        },
        "cv_protocol": "5-fold StratifiedKFold (seed=42), out-of-fold probability evaluation with 2,000-sample bootstrap 95% CI for AUC-ROC",
        "models": {},
        "ablation": {},
        "feature_importance": {},
        "group_means": {},
    }

    # Evaluate Logistic Regression & Calibrated LightGBM on ALL features
    for name, fn in [("logistic_regression", make_logreg), ("lightgbm_calibrated", make_lgbm)]:
        oof = run_cv(df, y, ALL_FEATURE_NAMES, fn)
        metrics = eval_predictions(y, oof, threshold=0.5)
        results["models"][name] = metrics
        print(f"Model {name}: AUC={metrics['auc']} {metrics['auc_ci95']} | F1={metrics['f1']} | Sens={metrics['sensitivity']} | Spec={metrics['specificity']} | Brier={metrics['brier_score']}")

    # Ablation study (Lexical-only vs ICU-only vs Combined) for both models
    for subset_name, cols in [
        ("lexical_only", LEXICAL_FEATURE_NAMES),
        ("icu_only", ICU_FEATURE_NAMES),
        ("combined_lexical_plus_icu", ALL_FEATURE_NAMES),
    ]:
        lr_oof = run_cv(df, y, cols, make_logreg)
        lgb_oof = run_cv(df, y, cols, make_lgbm)
        results["ablation"][subset_name] = {
            "num_features": len(cols),
            "features": cols,
            "logistic_regression": eval_predictions(y, lr_oof),
            "lightgbm_calibrated": eval_predictions(y, lgb_oof),
        }
        print(
            f"Ablation [{subset_name}] ({len(cols)} feats): "
            f"LogReg AUC={results['ablation'][subset_name]['logistic_regression']['auc']} | "
            f"LGBM AUC={results['ablation'][subset_name]['lightgbm_calibrated']['auc']}"
        )

    # Fit full models for feature importance & directionality
    X_all = df[ALL_FEATURE_NAMES].to_numpy(dtype=np.float32)
    lr_full = make_logreg()
    lr_full.fit(X_all, y)
    coefs = lr_full.named_steps["clf"].coef_[0]

    lgb_raw = lgb.LGBMClassifier(
        n_estimators=120, learning_rate=0.04, num_leaves=15, min_child_samples=15,
        subsample=0.8, colsample_bytree=0.8, reg_alpha=0.5, reg_lambda=1.0,
        random_state=SEED, verbose=-1,
    )
    lgb_raw.fit(X_all, y)
    gains = lgb_raw.booster_.feature_importance(importance_type="gain")
    gains_norm = gains / max(1e-9, float(gains.sum()))

    for idx, fname in enumerate(ALL_FEATURE_NAMES):
        ctrl_vals = df.loc[y == 0, fname]
        dem_vals = df.loc[y == 1, fname]
        results["feature_importance"][fname] = {
            "logreg_std_coef": round(float(coefs[idx]), 4),
            "direction": "higher_in_dementia" if coefs[idx] > 0 else "lower_in_dementia",
            "lgbm_gain_share": round(float(gains_norm[idx]), 4),
        }
        results["group_means"][fname] = {
            "control_mean": round(float(ctrl_vals.mean()), 4),
            "control_std": round(float(ctrl_vals.std()), 4),
            "dementia_mean": round(float(dem_vals.mean()), 4),
            "dementia_std": round(float(dem_vals.std()), 4),
        }

    (ROOT / "benchmark.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    print("Saved benchmark.json")


if __name__ == "__main__":
    main()
