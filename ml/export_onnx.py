"""Export VoxScreen production ONNX model, metadata, and Python<->TS parity fixtures."""
from __future__ import annotations
import json
from pathlib import Path
import numpy as np
import onnxruntime as ort
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType

from features import (
    ALL_FEATURE_NAMES,
    ICU_FEATURE_NAMES,
    ICU_LEXICON_EN,
    ICU_LEXICON_ES,
    ICU_LEXICON_PT,
    LEXICAL_FEATURE_NAMES,
    extract_features,
)
from train import load_dataset, make_logreg

REPO_ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = REPO_ROOT / "public" / "models"
ONNX_PATH = MODELS_DIR / "voxscreen_model.onnx"
META_PATH = MODELS_DIR / "model_metadata.json"
BENCH_PATH = REPO_ROOT / "ml" / "benchmark.json"
PARITY_PATH = REPO_ROOT / "tests" / "fixtures" / "parity.json"


def main():
    df, y, texts, _ = load_dataset()
    X = df[ALL_FEATURE_NAMES].to_numpy(dtype=np.float32)

    pipe = make_logreg()
    pipe.fit(X, y)

    initial_type = [("features", FloatTensorType([None, len(ALL_FEATURE_NAMES)]))]
    onnx_model = convert_sklearn(
        pipe,
        initial_types=initial_type,
        target_opset=15,
        options={id(pipe.named_steps["clf"]): {"zipmap": False}},
    )
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    ONNX_PATH.write_bytes(onnx_model.SerializeToString())

    # Verify ONNX Runtime parity against scikit-learn across all 497 samples
    sess = ort.InferenceSession(str(ONNX_PATH), providers=["CPUExecutionProvider"])
    input_name = sess.get_inputs()[0].name
    output_names = [o.name for o in sess.get_outputs()]
    ort_out = sess.run(None, {input_name: X})
    ort_probs = ort_out[1][:, 1]
    sk_probs = pipe.predict_proba(X)[:, 1]
    max_abs_diff = float(np.max(np.abs(ort_probs - sk_probs)))
    mean_abs_diff = float(np.mean(np.abs(ort_probs - sk_probs)))
    assert max_abs_diff < 1e-5, f"ONNX parity failed: {max_abs_diff}"

    bench = json.loads(BENCH_PATH.read_text(encoding="utf-8"))
    scaler = pipe.named_steps["scaler"]
    clf = pipe.named_steps["clf"]
    lr_metrics = bench["models"]["logistic_regression"]

    metadata = {
        "model_name": "voxscreen-pitt-logreg-v2",
        "scoring_version": "voxscreen-pitt-onnx-v2.3",
        "model_file": "/models/voxscreen_model.onnx",
        "model_bytes": ONNX_PATH.stat().st_size,
        "onnx_opset": 15,
        "onnx_parity_max_abs_diff": max_abs_diff,
        "onnx_parity_mean_abs_diff": mean_abs_diff,
        "punctuation_invariance_max_abs_diff": bench["punctuation_invariance_max_abs_diff"],
        "feature_names": ALL_FEATURE_NAMES,
        "feature_groups": {
            "lexical": LEXICAL_FEATURE_NAMES,
            "semantic_icu": ICU_FEATURE_NAMES,
        },
        "standardization": {
            "mean": [round(float(v), 6) for v in scaler.mean_],
            "std": [round(float(v), 6) for v in scaler.scale_],
        },
        "linear_weights": {
            "intercept": round(float(clf.intercept_[0]), 6),
            "coef": [round(float(v), 6) for v in clf.coef_[0]],
        },
        "risk_thresholds": {
            "low_max": lr_metrics["high_sensitivity_operating_point"]["threshold"],
            "moderate_max": 0.65,
            "default_classification": 0.50,
            "youden_optimal_cv": lr_metrics["youden_optimal_threshold"],
            "high_sensitivity_primary_care": lr_metrics["high_sensitivity_operating_point"]["threshold"],
            "note": "Calibrated probability of dementia-like linguistic pattern (0-1 -> 0-100). Default classification threshold 0.50; Primary care high-sensitivity referral threshold >=85% sensitivity. Screening/monitoring only, not a diagnosis.",
        },
        "validation_metrics_5fold_cv": lr_metrics,
        "ablation_summary_5fold_cv": {
            k: {
                "num_features": v["num_features"],
                "logreg_auc": v["logistic_regression"]["auc"],
                "logreg_f1": v["logistic_regression"]["f1"],
                "logreg_brier": v["logistic_regression"]["brier_score"],
                "lgbm_auc": v["lightgbm_calibrated"]["auc"],
            }
            for k, v in bench["ablation"].items()
        },
        "dataset": bench["dataset"],
        "icu_lexicons": {
            "en": ICU_LEXICON_EN,
            "pt": ICU_LEXICON_PT,
            "es": ICU_LEXICON_ES,
        },
    }
    META_PATH.write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")

    # Export 5 100% synthetic English fixtures (low/moderate/elevated) + 3 parallel EN/PT/ES fixtures.
    # No DementiaBank clinical transcripts are stored or redistributed in the repository.
    synthetic_cases = [
        {
            "id": "synth_low_fluent",
            "lang": "en",
            "expected_band": "low",
            "transcript": (
                "In this bright kitchen scene, a young boy climbed onto a wooden stool to reach the cookie jar "
                "inside the upper cupboard, and the stool is tipping and falling over. His sister stands beside "
                "him holding out her hand for a biscuit. Meanwhile, the mother is washing and drying dishes at "
                "the sink while water overflows onto the floor in a puddle. Through the open window curtains, "
                "you can see trees, flowers, and a sunny garden outside."
            ),
        },
        {
            "id": "synth_low_detailed",
            "lang": "en",
            "expected_band": "low",
            "transcript": (
                "The woman is standing near the sink washing plates while the faucet keeps pouring water onto "
                "the kitchen floor. Behind her, a child balances on a wobbling chair reaching for cookies on "
                "the cabinet shelf while a girl watches below. Outside the curtained window there is green grass "
                "and bushes in the yard."
            ),
        },
        {
            "id": "synth_moderate_hesitant",
            "lang": "en",
            "expected_band": "moderate",
            "transcript": (
                "Well there is a boy on a chair trying to get cookies from the cupboard and he might fall down. "
                "A girl is standing there waiting. The mother is at the sink doing dishes and um water is going "
                "onto the floor. There is a window behind the sink."
            ),
        },
        {
            "id": "synth_elevated_sparse",
            "lang": "en",
            "expected_band": "elevated",
            "transcript": (
                "Um well there is a kid doing something up there on that thing and it is going to tip over. "
                "And um the lady is standing there by the sink and things are getting wet on the floor. "
                "Oh I think they want something from up there."
            ),
        },
        {
            "id": "synth_elevated_vague",
            "lang": "en",
            "expected_band": "elevated",
            "transcript": (
                "Oh well this thing here is happening in that room and um someone is trying to get that stuff "
                "and um oh they are just standing there doing this thing and that thing over here."
            ),
        },
    ]
    synthetic_fixtures = []
    for case in synthetic_cases:
        feats = extract_features(case["transcript"], case["lang"])
        vec = [float(feats[k]) for k in ALL_FEATURE_NAMES]
        prob = float(sess.run(None, {input_name: np.array([vec], dtype=np.float32)})[1][0, 1])
        synthetic_fixtures.append({
            "id": case["id"],
            "lang": case["lang"],
            "expected_band": case["expected_band"],
            "transcript": case["transcript"],
            "features": vec,
            "probability": prob,
        })

    parallel_cases = [
        {
            "id": "parallel_fluent_en",
            "lang": "en",
            "transcript": "In the kitchen a boy climbed on a stool to reach cookies in the cupboard and the stool is wobbling and falling. His sister is standing below waiting for a cookie. The mother is washing dishes at the sink while water is overflowing onto the floor. Through the window curtains you can see the sunny garden outside.",
        },
        {
            "id": "parallel_fluent_pt",
            "lang": "pt",
            "transcript": "Na cozinha um menino subiu num banquinho para pegar biscoitos no armário e o banquinho está balançando e caindo. A irmã dele está embaixo esperando um biscoito. A mãe está lavando louça na pia enquanto a água está transbordando no chão. Pela janela com cortina dá para ver o jardim ensolarado lá fora.",
        },
        {
            "id": "parallel_fluent_es",
            "lang": "es",
            "transcript": "En la cocina un niño subió a un taburete para sacar galletas del armario y el taburete se está tambaleando y cayendo. Su hermana está abajo esperando una galleta. La madre está lavando platos en el fregadero mientras el agua se está desbordando al suelo. Por la ventana con cortina se ve el jardín soleado afuera.",
        },
    ]
    for case in parallel_cases:
        feats = extract_features(case["transcript"], case["lang"])
        vec = [float(feats[k]) for k in ALL_FEATURE_NAMES]
        prob = float(sess.run(None, {input_name: np.array([vec], dtype=np.float32)})[1][0, 1])
        case["features"] = vec
        case["probability"] = prob

    PARITY_PATH.parent.mkdir(parents=True, exist_ok=True)
    PARITY_PATH.write_text(
        json.dumps(
            {
                "feature_names": ALL_FEATURE_NAMES,
                "synthetic_fixtures": synthetic_fixtures,
                "parallel_multilingual": parallel_cases,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    print(f"Exported {ONNX_PATH.name} ({ONNX_PATH.stat().st_size} bytes)")
    print(f"ONNX Runtime parity on n={len(X)}: max_abs_diff={max_abs_diff:.2e}, mean_abs_diff={mean_abs_diff:.2e} [PASS]")
    print("Parallel EN/PT/ES probabilities:", [(c["id"], round(c["probability"], 4)) for c in parallel_cases])


if __name__ == "__main__":
    main()
