# Model Card: Vox-1, the VoxScreen picture-description classifier

## 1. Overview
- **Model:** Vox-1, shipped with VoxScreen app v2.9. Internal model ID: `voxscreen-pitt-logreg-v2.9`.
- **Scoring version:** `voxscreen-pitt-onnx-v2.9`. Personal baselines exclude sessions scored by any earlier version.
- **Architecture:** `StandardScaler + LogisticRegression` (L2, `C = 0.1`), 18 inputs, exported to ONNX opset 15 (`public/models/voxscreen_model.onnx`, **818 bytes**).
- **Intended use:** research on a possible early prompt for a memory check, with older adults describing the kitchen picture. It is not ready for use in care. **Experimental research prototype. Not a diagnosis, and not cleared by ANVISA or the FDA.**
- **Output:** a warning-sign level from 0 to 100. It shows how closely the wording of one description resembles transcripts from people with dementia in this English dataset. It is not a grade, not the chance of having dementia, and not validated in Portuguese or Spanish.
- **Runtime:** scoring runs in the browser through `onnxruntime-web` (WASM), with a TypeScript linear fallback. Transcription is a separate step: Groq with consent, the browser's speech recognition (which may use its vendor's service), or typed text.
- **Python and TypeScript parity:** both read the same word lists (`lib/nlp/lexicon.json`). On all 497 transcripts, checked offline, tokens and float32 inputs were identical and no rounded score differed. ONNX differs from scikit-learn by at most 2.33e-07, and the fallback from ONNX by at most 1.46e-07. `tests/parity.test.ts` repeats the check on synthetic text; no clinical transcript is stored in this repository.

## 2. Data
- **Dataset:** DementiaBank Pitt Corpus, Cookie Theft descriptions (Becker et al., 1994), public mirror `MearaHe/dementiabank`. English only.
- **Size:** 498 raw transcripts, **497 unique** (256 dementia, 241 control).
- **Same-speaker leakage cannot be excluded.** The mirror has no speaker IDs and the original corpus includes repeat visits, so the same person may appear in training and test folds. The figures below may therefore be optimistic.
- **Near-duplicates:** 5 pairs share at least 30% of their three-word sequences, and 2 of those pairs carry conflicting labels. Keeping each pair in one fold barely changes the results (section 3). This check does not replace speaker grouping.

- **Licence:** the public mirror lists its licence as "unknown". TalkBank, which runs DementiaBank, shares its data under [CC BY-NC-SA, with no commercial use](https://talkbank.org/0share/rules.html), and limits password-protected data to approved members. We treat the model weights as inheriting those terms: **non-commercial use only**. The code is MIT. Formal TalkBank access through a faculty advisor is a future step; it does not exist today.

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

The 0.393 threshold was picked on these same out-of-fold predictions, which flatters it slightly. The stricter check below repeats five-fold validation five times and picks the threshold on training folds only:

| Stricter check | AUC | Brier | Sensitivity | Specificity |
|---|---:|---:|---:|---:|
| Repeated 5×5 | 0.8684 | 0.1480 | 85.2% | 72.0% |
| Repeated 5×5, near-duplicates grouped | 0.8677 | 0.1486 | 84.5% | 71.4% |

> **Most flags are false alarms in ordinary use.** Half of this dataset has dementia. At 5%–10% prevalence, the estimated positive predictive value at the app's threshold is **14.6%–26.6%**. A flag means "consider a proper memory check", nothing more.

### How firm these figures are
| Question | Answer |
|---|---|
| How was the model chosen? | From **32 candidates** compared on the same data, so part of its lead may be luck |
| How was the threshold chosen? | On the same held-out predictions it is scored on. Chosen on training data only, in a repeated 5×5 check, it gave **85.2% sensitivity and 72.0% specificity** |
| Who would get no result? | **27 of 256** dementia and **4 of 241** control transcripts. An inconclusive result is not reassuring |
| Is there a figure with speakers kept apart? | **No.** The public copy has no speaker IDs, so it cannot be calculated. The same person may be in training and test |
| Is there outside validation? | **No** |

### Change from v2.8
On identical repeated folds, v2.8 scored AUC 0.8448 and Brier 0.1579, with 61.7% specificity at 85.3% sensitivity. The shipped model gained 0.0236 AUC (95% CI 0.0015 to 0.0447) and 10 points of specificity (95% CI 5.5 to 15.5) at the same sensitivity. The model was chosen after comparing 32 candidates on these folds, so part of the gain may be selection.

A word-based TF-IDF model scored higher (AUC 0.9302) and was not shipped. Its strongest "healthy" word was "action", which echoes the examiner's prompt; it relied on details missing from VoxScreen's drawing; and it works only in English.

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

In cross-validation these three limits made 27 of 256 dementia and 4 of 241 control transcripts inconclusive. **An inconclusive result is therefore not reassuring:** it was more common in the dementia group. Among the rest, AUC was 0.8651, sensitivity 84.7% and specificity 73.4%.

## 7. Fairness: informal speech
**Casual and dialect English scores higher than standard English with the same scene details. This is not fixed.**

On 24 matched synthetic pairs, 4 standard descriptions were flagged and **19 casual ones**. The median gap was 33.9 points and the worst was 69.4. Shorter words, more pronouns and more joining words drive it. They are ordinary in casual speech, but Vox-1 learned them as warning signs.

A fix that rewrites informal grammar before scoring kept AUC at 0.8738 and left sensitivity and specificity unchanged. It cut the held-out median gap by 24% (22.5 to 17.2 points), short of the 30% set in advance, so **it is not in the app**.

In English, a raised level in someone who speaks casually is therefore weaker evidence than section 3 suggests. Method, data and limits: [ml/fairness](fairness/README.md).

## 8. Limitations
1. **No external validation.** Speaker-grouped validation and an independent dataset (such as ADReSS or ADReSS-M) are needed before clinical use.
2. **Portuguese and Spanish are experimental.** Vox-1 was trained on English only. There is no validation in either language. The 10 inputs that depend on English grammar are held at their training average, leaving 8 active. That reduced setup scored AUC 0.7916 [0.7502, 0.8300] on **English** transcripts, which says nothing certain about other languages. The app shows the level without a low, moderate or high label.
3. **Older adults only.** The training speakers were older adults. The model has not been tested on younger people, so their results are less certain.
4. **Short speech is weaker ground.** With real held-out transcripts cut to 60 words, specificity at the high-sensitivity threshold fell to 44%. Brief but healthy descriptions can still be flagged.
5. **A different drawing.** VoxScreen's kitchen has the same 12 elements as Cookie Theft plus details such as a cat, a dog and a kettle. The effect on scores has not been measured with real speakers.
6. **Live transcription differs from clinical transcription.** Speech recognition can drop or correct words. This has not been measured with real speakers.
7. **Acoustics are separate.** Pauses, pitch and noise are displayed but never change the level.
8. **Casual and dialect English scores higher** with the same content (section 7).
9. **A low level does not rule out dementia.** About 15 in 100 people with dementia were missed in cross-validation.

Code is MIT licensed; the weights are for non-commercial use only (section 2). No DementiaBank transcript is redistributed here.
