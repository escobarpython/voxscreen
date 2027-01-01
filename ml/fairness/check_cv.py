"""Would the candidate rules change accuracy on the clinical transcripts? Prints totals only, never text.
Each fold is fitted on the shipped text handling and its held-out part is scored with and without the rules.
Needs the DementiaBank transcripts:  VOXSCREEN_ML_DIR=/path python3 ml/fairness/check_cv.py
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import numpy as np  # noqa: E402
from candidate_fix import candidate  # noqa: E402
from sklearn.metrics import roc_auc_score  # noqa: E402
from sklearn.model_selection import StratifiedKFold  # noqa: E402
from train import MODEL_FEATURE_NAMES, SEED, load_dataset, make_logreg, tune  # noqa: E402

CUT = 0.393
df, y, texts, _ = load_dataset()
X = {False: df[MODEL_FEATURE_NAMES].to_numpy(float)}
with candidate() as F:
    X[True] = np.array([[F.extract_features(t, "en")[k] for k in MODEL_FEATURE_NAMES] for t in texts])
oof = {False: np.zeros(len(y)), True: np.zeros(len(y))}
for tr, va in StratifiedKFold(5, shuffle=True, random_state=SEED).split(X[False], y):
    model = make_logreg(tune(X[False][tr], y[tr])[0]).fit(X[False][tr], y[tr])
    for rules in oof:
        oof[rules][va] = model.predict_proba(X[rules][va])[:, 1]
for rules, p in oof.items():
    flag = p >= CUT
    print("candidate" if rules else "shipped  ", f"AUC {roc_auc_score(y, p):.4f}  sens {flag[y == 1].mean():.4f}  spec {(~flag[y == 0]).mean():.4f}")
