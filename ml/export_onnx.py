"""Export calibrated VoxScreen LogisticRegression pipeline to ONNX and verify parity."""
from __future__ import annotations
import json
import os
from pathlib import Path
import numpy as np
import onnx
import onnxruntime as ort
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from features import ALL_FEATURE_NAMES, ICU_FEATURE_NAMES, ICU_LEXICON_EN, LEXICAL_FEATURE_NAMES
from train import SEED, load_dataset

ROOT = Path(os.environ.get("VOXSCREEN_ML_DIR", str(Path(__file__).resolve().parent)))
ONNX_PATH = ROOT / "voxscreen_model.onnx"
META_PATH = ROOT / "model_metadata.json"
BENCH_PATH = ROOT / "benchmark.json"

# Multilingual Kitchen-Scene ICU lexicons (EN validated on Pitt Corpus; PT/ES clinical equivalents for VoxScreen UI)
ICU_LEXICON_PT = {
    "mother": ["mãe", "mae", "mulher", "senhora", "dona", "esposa"],
    "boy": ["menino", "garoto", "filho", "irmão", "irmao", "criança", "crianca"],
    "girl": ["menina", "garota", "filha", "irmã", "irma"],
    "cookie": ["biscoito", "biscoitos", "bolacha", "bolachas", "cookie", "cookies"],
    "jar": ["pote", "jarro", "vidro", "lata", "caixa"],
    "stool": ["banquinho", "banco", "cadeira", "escada", "escadinha"],
    "falling": ["caindo", "cair", "cai", "tombando", "tombar", "escorregando", "inclinando", "desequilibrando"],
    "sink": ["pia", "torneira", "cuba"],
    "water": ["água", "agua", "transbordando", "transbordar", "derramando", "derramar", "vazando", "poça", "poca", "molhado", "escorrendo"],
    "dishes": ["louça", "louca", "prato", "pratos", "xícara", "xicara", "copo", "copos", "tigela"],
    "washing_drying": ["lavando", "lavar", "secando", "secar", "enxugando", "enxugar", "limpando", "limpar"],
    "window": ["janela", "janelas"],
    "curtain": ["cortina", "cortinas"],
    "cupboard": ["armário", "armario", "armários", "armarios", "prateleira", "prateleiras", "balcão", "balcao"],
    "outside": ["fora", "jardim", "quintal", "grama", "árvore", "arvore", "árvores", "arvores", "arbusto", "arbustos", "caminho", "casa", "verão", "verao", "flor", "flores"],
}

ICU_LEXICON_ES = {
    "mother": ["madre", "mamá", "mama", "mujer", "señora", "senora", "esposa"],
    "boy": ["niño", "nino", "chico", "hijo", "hermano"],
    "girl": ["niña", "nina", "chica", "hija", "hermana"],
    "cookie": ["galleta", "galletas", "bizcocho", "bizcochos"],
    "jar": ["frasco", "tarro", "bote", "caja", "recipiente"],
    "stool": ["taburete", "banquito", "banco", "silla", "escalera"],
    "falling": ["cayendo", "caer", "cae", "volcando", "inclinando", "resbalando", "tambaleando"],
    "sink": ["fregadero", "lavabo", "pileta", "grifo", "llave"],
    "water": ["agua", "desbordando", "rebosando", "derramando", "charco", "mojado", "corriendo", "salpicando"],
    "dishes": ["plato", "platos", "vajilla", "taza", "tazas", "vaso", "vasos", "cuenco"],
    "washing_drying": ["lavando", "lavar", "secando", "secar", "limpiando", "limpiar", "enjuagando"],
    "window": ["ventana", "ventanas"],
    "curtain": ["cortina", "cortinas"],
    "cupboard": ["armario", "armarios", "alacena", "estante", "estantes", "gabinete", "encimera"],
    "outside": ["afuera", "fuera", "jardín", "jardin", "patio", "césped", "cesped", "árbol", "arbol", "árboles", "arboles", "arbusto", "arbustos", "camino", "casa", "verano", "flor", "flores"],
}


def main():
    df, y, meta = load_dataset()
    X = df[ALL_FEATURE_NAMES].to_numpy(dtype=np.float32)

    pipe = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(C=0.5, max_iter=1000, random_state=SEED)),
    ])
    pipe.fit(X, y)

    # Export to ONNX (opset 15, zipmap=False -> clean float32 probability tensor [N, 2])
    initial_type = [("features", FloatTensorType([None, len(ALL_FEATURE_NAMES)]))]
    onnx_model = convert_sklearn(
        pipe,
        initial_types=initial_type,
        target_opset=15,
        options={id(pipe): {"zipmap": False}},
    )
    onnx.checker.check_model(onnx_model)
    ONNX_PATH.write_bytes(onnx_model.SerializeToString())

    # Verify exact parity with onnxruntime across all 497 samples
    sess = ort.InferenceSession(str(ONNX_PATH), providers=["CPUExecutionProvider"])
    input_name = sess.get_inputs()[0].name
    output_names = [o.name for o in sess.get_outputs()]
    ort_outs = sess.run(None, {input_name: X})
    ort_probs = ort_outs[1][:, 1]  # class 1 ("dementia" / elevated cognitive-linguistic attention)
    sk_probs = pipe.predict_proba(X)[:, 1]
    max_abs_diff = float(np.max(np.abs(ort_probs - sk_probs)))
    mean_abs_diff = float(np.mean(np.abs(ort_probs - sk_probs)))
    assert max_abs_diff < 1e-5, f"ONNX parity failed: max_abs_diff={max_abs_diff}"

    scaler: StandardScaler = pipe.named_steps["scaler"]
    clf: LogisticRegression = pipe.named_steps["clf"]
    bench = json.loads(BENCH_PATH.read_text(encoding="utf-8"))

    metadata = {
        "model_name": "voxscreen-pitt-logreg-v1",
        "model_file": "voxscreen_model.onnx",
        "model_bytes": ONNX_PATH.stat().st_size,
        "opset_version": 15,
        "onnx_io": {
            "input_name": input_name,
            "input_dtype": "float32",
            "input_shape": ["batch", len(ALL_FEATURE_NAMES)],
            "output_names": output_names,
            "probability_output_index": 1,
            "positive_class_index": 1,
        },
        "onnx_parity_check": {
            "samples_tested": int(len(X)),
            "max_abs_prob_diff": max_abs_diff,
            "mean_abs_prob_diff": mean_abs_diff,
            "passed": True,
        },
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
            "low_max": 0.35,
            "moderate_max": 0.65,
            "youden_optimal_cv": bench["models"]["logistic_regression"]["youden_optimal_threshold"],
            "note": "Probability of dementia-like linguistic pattern (0-1 -> 0-100 score). Low: <35, Moderate: 35-64, Elevated: >=65. Screening/monitoring only, not a diagnosis.",
        },
        "validation_metrics_5fold_cv": bench["models"]["logistic_regression"],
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
    print(f"Exported {ONNX_PATH.name} ({ONNX_PATH.stat().st_size} bytes)")
    print(f"ONNX Runtime parity on n={len(X)}: max_abs_diff={max_abs_diff:.2e}, mean_abs_diff={mean_abs_diff:.2e} [PASS]")
    print(f"Outputs: {output_names}, sample probs[:5]={np.round(ort_probs[:5], 4).tolist()}")


if __name__ == "__main__":
    main()
