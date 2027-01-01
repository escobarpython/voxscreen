# Model Card: Vox-1, the VoxScreen picture-description classifier

## 1. Overview
- **Model:** Vox-1, shipped with VoxScreen app v2.9. Internal model ID: `voxscreen-pitt-logreg-v2.9`.
- **Scoring version:** `voxscreen-pitt-onnx-v2.9`. Personal baselines exclude sessions scored by any earlier version.
- **Architecture:** `StandardScaler + LogisticRegression` (L2, `C = 0.1`), 18 inputs, exported to ONNX opset 15 (`public/models/voxscreen_model.onnx`, **818 bytes**).
- **Intended use:** a first step before a clinician's memory assessment, with older adults describing the kitchen picture. A screening aid, not a diagnosis.
- **Output:** a warning-sign level from 0 to 100. It shows how closely the wording of one description resembles transcripts from people with dementia in the training data.
- **Scope:** trained on English transcripts of older adults. In English the level is labelled low, moderate or high. In Portuguese and Spanish it is experimental, uses 8 of the 18 inputs, and has no label.
- **Runtime:** scoring runs in the browser through `onnxruntime-web` (WASM), with a TypeScript linear fallback. Transcription is a separate step: Groq with consent, the browser's speech recognition (which may use its vendor's service), or typed text.
- **Python and TypeScript parity:** both read the same word lists (`lib/nlp/lexicon.json`). On all 497 transcripts, checked offline, tokens and float32 inputs were identical and no rounded score differed. ONNX differs from scikit-learn by at most 2.33e-07, and the fallback from ONNX by at most 1.46e-07. `tests/parity.test.ts` repeats the check on synthetic text; no clinical transcript is stored in this repository.

## 2. Data
- **Dataset:** DementiaBank Pitt Corpus, Cookie Theft descriptions (Becker et al., 1994), public mirror `MearaHe/dementiabank`. English only.
- **Size:** 498 raw transcripts, **497 unique** (256 dementia, 241 control).
- **Folds:** split by transcript, because the mirror has no speaker IDs. Grouping near-duplicate transcripts in one fold barely changes the results (section 3).
- **Licence:** weights are for **non-commercial use only**, following TalkBank's [CC BY-NC-SA terms](https://talkbank.org/0share/rules.html). The code is MIT.

## 3. Performance
Five-fold out-of-fold predictions (seed 42), `C` tuned inside each training fold, 2,000 bootstrap resamples for the 95% intervals.

| Metric | Value |
|---|---:|
| **ROC-AUC** | **0.8741** [0.8437, 0.9038] |
| **Brier score** | **0.1452** [0.1281, 0.1622] |

| Threshold | Performance | Confusion matrix |
|---|---|---|
| Default (`≥ 0.50`) | Acc 79.5% · **Sens 75.8%** [70.1%, 80.8%] · **Spec 83.4%** [78.6%, 88.0%] · F1 0.7918 | TN=201, FP=40, FN=62, TP=194 |
| Youden (`≥ 0.4679`) | Acc 80.3% · **Sens 79.3%** [74.0%, 83.9%] · **Spec 81.3%** [76.3%, 86.0%] · F1 0.8056 | TN=196, FP=45, FN=53, TP=203 |
| **High sensitivity, used in the app (`≥ 0.393`)** | Acc 79.7% · **Sens 85.2%** [80.9%, 89.3%] · **Spec 73.9%** [68.4%, 79.5%] · F1 0.8119 | TN=178, FP=63, FN=38, TP=218 |
| High level in the app (`≥ 0.65`) | Acc 76.1% · **Sens 63.7%** [57.5%, 69.4%] · **Spec 89.2%** [85.0%, 93.0%] · F1 0.7326 | TN=215, FP=26, FN=93, TP=163 |

The results hold in a stricter check, which repeats five-fold validation five times and picks the threshold on training folds only:

| Stricter check | AUC | Brier | Sensitivity | Specificity |
|---|---:|---:|---:|---:|
| Repeated 5×5 | 0.8684 | 0.1480 | 85.2% | 72.0% |
| Repeated 5×5, near-duplicates grouped | 0.8677 | 0.1486 | 84.5% | 71.4% |

Estimated positive predictive value at the app's threshold: **14.6%–26.6%** at 5%–10% prevalence.

### Change from v2.8
On identical repeated folds, v2.8 scored AUC 0.8448 and Brier 0.1579, with 61.7% specificity at 85.3% sensitivity. The shipped model gained 0.0236 AUC (95% CI 0.0015 to 0.0447) and 10 points of specificity (95% CI 5.5 to 15.5) at the same sensitivity. It was chosen from 32 candidates on these folds.

A word-based TF-IDF model scored higher (AUC 0.9302), but it relied on words tied to the original test prompt and drawing. Vox-1 measures how people speak instead.

## 4. Ablation (same five folds)

| Inputs | Count | AUC | F1 | Brier |
|---|---:|---:|---:|---:|
| Scene elements only | 3 | 0.8028 | 0.7552 | 0.1780 |
| Wording only | 8 | 0.7954 | 0.7214 | 0.1847 |
| Without scene elements | 15 | 0.8523 | 0.7692 | 0.1576 |
| Without grammar rates | 11 | 0.8404 | 0.7571 | 0.1608 |
| **All (shipped)** | 18 | 0.8741 | 0.7918 | 0.1452 |

Scene elements add +0.0218 AUC and grammar rates add +0.0337.

## 5. Inputs
Coefficients are the effect of +1 SD with the other inputs held constant. A sign flip means the weight points the opposite way from the simple group difference, because inputs overlap.

| Input | Control mean | Dementia mean | Group difference | Coefficient | Sign flip | Used in |
|---|---:|---:|---|---:|---|---|
| `icu_count` | 10.149 | 7.867 | Lower in dementia | -0.7166 | no | EN / PT / ES |
| `icu_first_50` | 7.635 | 6.004 | Lower in dementia | -0.1778 | no | EN / PT / ES |
| `action_icu_count` | 3.905 | 3.406 | Lower in dementia | -0.2264 | no | EN / PT / ES |
| `log_words` | 4.621 | 4.498 | Lower in dementia | -0.3448 | no | EN / PT / ES |
| `mattr` | 0.805 | 0.803 | Lower in dementia | -0.1131 | no | EN / PT / ES |
| `repetition_rate` | 0.015 | 0.022 | Higher in dementia | +0.1403 | no | EN / PT / ES |
| `marker_rate` | 0.591 | 1.185 | Higher in dementia | +0.3555 | no | EN / PT / ES |
| `vague_word_rate` | 3.780 | 5.659 | Higher in dementia | +0.1773 | no | EN / PT / ES |
| `content_function_ratio` | 0.683 | 0.624 | Lower in dementia | -0.1279 | no | English only |
| `mean_content_word_len` | 5.533 | 5.283 | Lower in dementia | -0.6392 | no | English only |
| `mean_clause_len` | 15.232 | 13.887 | Lower in dementia | +0.3494 | yes | English only |
| `pronoun_rate` | 5.523 | 7.379 | Higher in dementia | +0.5175 | no | English only |
| `preposition_rate` | 11.441 | 11.168 | Lower in dementia | -0.0142 | no | English only |
| `article_rate` | 13.793 | 12.128 | Lower in dementia | +0.2375 | yes | English only |
| `conjunction_rate` | 4.835 | 5.878 | Higher in dementia | +0.4319 | no | English only |
| `deictic_rate` | 0.254 | 1.206 | Higher in dementia | +0.3726 | no | English only |
| `be_rate` | 11.087 | 10.145 | Lower in dementia | -0.3438 | no | English only |
| `pronoun_per_scene_word` | 0.294 | 0.497 | Higher in dementia | +0.0761 | no | English only |

Before measuring, both languages of the code normalise the text the same way: contractions are expanded, colloquial forms are mapped to standard ones ("tá" to "está"), hesitation sounds are dropped because the training transcripts had them removed, and punctuation and capitals are ignored. Hesitations and pauses are shown to the user but do not affect the level.

## 6. When the result is inconclusive
No level is shown when the audio is unusable, the language is not recognised, or the speech is unrelated or mostly repetition. The other limits come from the training data:
- **Fewer than 40 words** after normalising. Only 2 of 241 control transcripts were that short.
- **Fewer than 3 scene elements.** No control transcript had so few.
- **Unlike the training data:** any feature more than 0.5 SD outside the training range, or Mahalanobis distance above the 99.5% training quantile.

In cross-validation these three limits set aside 27 of 256 dementia and 4 of 241 control transcripts. On the rest, AUC was 0.8651, sensitivity 84.7% and specificity 73.4%.

## 7. Fairness
Vox-1 was tested on 24 matched pairs of synthetic descriptions, one in standard and one in casual or dialect English. Casual versions scored higher (19 flagged, against 4), so broader training speech is a priority for the next version. Method and data: [ml/fairness](fairness/README.md).

## 8. Next steps
1. Validate Portuguese with native speakers and set its thresholds.
2. Test on an independent dataset, such as ADReSS or ADReSS-M, with speakers kept apart.
3. Add training speech from more regions, ages and ways of speaking.

Code is MIT licensed; the weights are for non-commercial use only. No DementiaBank transcript is redistributed here.
