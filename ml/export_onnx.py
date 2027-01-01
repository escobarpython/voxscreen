"""Export Vox-1, the VoxScreen ONNX model, its metadata, the browser parameters and the Python<->TS parity fixtures."""
from __future__ import annotations
import json
from pathlib import Path
import numpy as np
import onnxruntime as ort
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType

from features import (
    ENGLISH_ONLY_FEATURE_NAMES,
    GRAMMAR_FEATURE_NAMES,
    MODEL_FEATURE_NAMES,
    SCENE_FEATURE_NAMES,
    WORDING_FEATURE_NAMES,
    canonical_tokens,
    model_vector,
)
from train import ELEVATED_THRESHOLD, MIN_SCENE_ELEMENTS, MIN_WORDS, fit_ood, is_ood, load_dataset, make_logreg

REPO_ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = REPO_ROOT / "public" / "models"
ONNX_PATH = MODELS_DIR / "voxscreen_model.onnx"
META_PATH = MODELS_DIR / "model_metadata.json"
PARAMS_PATH = REPO_ROOT / "lib" / "scoring" / "model.json"
BENCH_PATH = REPO_ROOT / "ml" / "benchmark.json"
PARITY_PATH = REPO_ROOT / "tests" / "fixtures" / "parity.json"

num = lambda values, d=8: [round(float(v), d) for v in values]


def main():
    df, y, _, _ = load_dataset()
    bench = json.loads(BENCH_PATH.read_text(encoding="utf-8"))
    X = df[MODEL_FEATURE_NAMES].to_numpy(dtype=np.float64)
    pipe = make_logreg(bench["final_C"]).fit(X, y)
    scaler, clf = pipe.named_steps["scaler"], pipe.named_steps["clf"]

    onnx_model = convert_sklearn(
        pipe,
        initial_types=[("features", FloatTensorType([None, len(MODEL_FEATURE_NAMES)]))],
        target_opset=15,
        options={id(clf): {"zipmap": False}},
    )
    ONNX_PATH.write_bytes(onnx_model.SerializeToString())
    sess = ort.InferenceSession(str(ONNX_PATH), providers=["CPUExecutionProvider"])
    run = lambda A: sess.run(None, {"features": np.asarray(A, dtype=np.float32)})[1][:, 1]
    diff = np.abs(run(X) - pipe.predict_proba(X)[:, 1])
    assert diff.max() < 1e-5, f"ONNX parity failed: {diff.max()}"

    ood = fit_ood(X)
    lr = bench["models"]["logistic_regression"]
    hs = lr["high_sensitivity_operating_point"]
    ds = bench["dataset"]
    # Everything the browser needs. lib/scoring/onnx.ts imports this file, so no number is copied by hand.
    params = {
        "modelName": bench["model_version"],
        "scoringVersion": "voxscreen-pitt-onnx-v2.9.1",
        "modelBytes": ONNX_PATH.stat().st_size,
        "featureNames": MODEL_FEATURE_NAMES,
        "englishOnlyFeatures": ENGLISH_ONLY_FEATURE_NAMES,
        "mean": num(scaler.mean_),
        "std": num(scaler.scale_),
        "coef": num(clf.coef_[0]),
        "intercept": round(float(clf.intercept_[0]), 8),
        "thresholds": {"highSensitivity": hs["threshold"], "elevated": ELEVATED_THRESHOLD},
        "gates": {"minWords": MIN_WORDS, "minSceneElements": MIN_SCENE_ELEMENTS},
        "ood": {
            "low": num(ood["low"]),
            "high": num(ood["high"]),
            "precision": [num(row) for row in ood["precision"]],
            "maxDistanceSq": round(ood["max_distance_sq"], 6),
        },
        "metrics": {
            "samples": ds["unique_samples"],
            "dementiaCount": ds["dementia_count"],
            "controlCount": ds["control_count"],
            "auc": lr["auc"],
            "aucCi95": lr["auc_ci95"],
            "accuracy": lr["accuracy"],
            "sensitivity": lr["sensitivity"],
            "specificity": lr["specificity"],
            "f1": lr["f1"],
            "brier": lr["brier_score"],
            "highSensSensitivity": hs["sensitivity"],
            "highSensSpecificity": hs["specificity"],
            "sceneAucGain": bench["scene_auc_gain"],
        },
    }
    PARAMS_PATH.write_text(json.dumps(params, indent=1) + "\n", encoding="utf-8")

    metadata = {
        "display_name": bench["display_name"],
        "model_name": params["modelName"],
        "scoring_version": params["scoringVersion"],
        "model_file": "/models/voxscreen_model.onnx",
        "model_bytes": params["modelBytes"],
        "onnx_opset": 15,
        "onnx_parity_max_abs_diff": float(diff.max()),
        "feature_names": MODEL_FEATURE_NAMES,
        "english_only_features": ENGLISH_ONLY_FEATURE_NAMES,
        "feature_groups": {"scene": SCENE_FEATURE_NAMES, "wording": WORDING_FEATURE_NAMES, "grammar": GRAMMAR_FEATURE_NAMES},
        "standardization": {"mean": params["mean"], "std": params["std"]},
        "linear_weights": {"intercept": params["intercept"], "coef": params["coef"], "C": bench["final_C"]},
        "thresholds": {
            "low_below": hs["threshold"],
            "elevated_from": ELEVATED_THRESHOLD,
            "note": "The 0-100 attention level is not a probability of disease and not a diagnosis. Bands are shown for English only; Portuguese and Spanish have no validated threshold.",
        },
        "inconclusive_rules": bench["inconclusive_rules"],
        "out_of_distribution": params["ood"],
        "validation_metrics_5fold_cv": lr,
        "repeated_cv": bench["repeated_cv"],
        "repeated_cv_near_duplicates_grouped": bench["repeated_cv_near_duplicates_grouped"],
        "ablation_5fold_cv": {
            k: {"num_features": v["num_features"], "auc": v["logistic_regression"]["auc"], "f1": v["logistic_regression"]["f1"], "brier": v["logistic_regression"]["brier_score"]}
            for k, v in bench["ablation"].items()
        },
        "dataset": ds,
        "lexicon": "lib/nlp/lexicon.json",
    }
    META_PATH.write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")

    # 100% synthetic reference texts. No DementiaBank transcript is stored in the repository.
    synthetic_cases = [
        {
            "id": "synth_low_fluent",
            "lang": "en",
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
            "transcript": (
                "Well there is a boy on a chair trying to get cookies from the cupboard and he might fall down. "
                "A girl is standing there waiting. The mother is at the sink doing dishes and um water is going "
                "onto the floor. There is a window behind the sink."
            ),
        },
        {
            "id": "synth_elevated_sparse",
            "lang": "en",
            "transcript": (
                "Um well there is a kid doing something up there on that thing and it is going to tip over. "
                "And um the lady is standing there by the sink and things are getting wet on the floor. "
                "Oh I think they want something from up there."
            ),
        },
        {
            "id": "synth_elevated_vague",
            "lang": "en",
            "transcript": (
                "Oh well this thing here is happening in that room and um someone is trying to get that stuff "
                "and um oh they are just standing there doing this thing and that thing over here."
            ),
        },
    ]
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
    # Forms that differ between CHAT transcripts, Whisper and browser speech.
    edge_cases = [
        {"id": "edge_en_contractions", "lang": "en", "transcript": "Um, there's a boy who's gonna fall off the step-stool, y'know, and his sister’s waiting. The mom's not looking, she doesn't see that the water's running over, uh, the the sink. It isn't a window, it can't be."},
        {"id": "edge_en_chat", "lang": "en", "transcript": " well the the boy's getting cookies outof the cookiejar . youknow the stool's gonna tip . and she hasn't noticed the sink's overflowing . www alotof water ."},
        {"id": "edge_pt_colloquial", "lang": "pt", "transcript": "Então, tá, tem um menino num banquinho pegando biscoito, né, e ele tá quase caindo. É a mãe que não viu que a água tá vazando da pia. Aí não tem prato pra secar. É… hum, lá fora tá sol."},
        {"id": "edge_es_colloquial", "lang": "es", "transcript": "Bueno, eh, el niño está en el banquito y él se va a caer, o sea, no se da cuenta. La mamá no ve que el agua se está saliendo del fregadero. No hay ventana. Él mira las galletas pa' su hermana."},
        {"id": "edge_en_informal", "lang": "en", "transcript": "He tryna get them cookies and that stool's fixin' to fall. She ain't payin' no mind, she don't see nothin', water's a-runnin' all over. They reaching up 'cause they want some, and the boy gonna hurt hisself."},
        {"id": "edge_decomposed_accents", "lang": "pt", "transcript": "A ma\u0303e esta\u0301 lavando louc\u0327a e a a\u0301gua esta\u0301 no cha\u0303o."},
    ]

    def fixture(case):
        vec = model_vector(case["transcript"], case["lang"], dict(zip(MODEL_FEATURE_NAMES, params["mean"])))
        return {
            **case,
            "tokens": canonical_tokens(case["transcript"], case["lang"]),
            "features": vec,
            "probability": float(run([vec])[0]),
            "out_of_range": bool(is_ood(np.array([vec]), ood)[0]),
        }

    PARITY_PATH.write_text(
        json.dumps(
            {
                "feature_names": MODEL_FEATURE_NAMES,
                "synthetic_fixtures": [fixture(c) for c in synthetic_cases],
                "parallel_multilingual": [fixture(c) for c in parallel_cases],
                "edge_cases": [fixture(c) for c in edge_cases],
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(f"Exported {ONNX_PATH.name} ({params['modelBytes']} bytes); ONNX vs scikit-learn max diff {diff.max():.2e} on n={len(X)}")


if __name__ == "__main__":
    main()
