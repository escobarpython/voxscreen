# Model Card: Vox-1, the VoxScreen picture-description classifier

## 1. Overview
- **Model:** Vox-1, shipped with VoxScreen app v2.9. Internal model ID: `voxscreen-pitt-logreg-v2.9`.
- **Scoring version:** `voxscreen-pitt-onnx-v2.9.1`. The weights are those of v2.9; v2.9.1 adds rules for reading informal English (section 7). Personal baselines exclude sessions scored by any earlier version.
- **Architecture:** `StandardScaler + LogisticRegression` (L2, `C = 0.1`), 18 inputs, exported to ONNX opset 15 (`public/models/voxscreen_model.onnx`, **818 bytes**).
- **Intended use:** a first-step screening aid for older adults describing the kitchen picture, for caregivers and primary care clinics. **Experimental research prototype. Not a diagnosis, and not cleared by ANVISA or the FDA.**
- **Output:** an attention level from 0 to 100. Higher means more warning signs. It is not a grade and not the chance of having dementia.
- **Runtime:** scoring runs in the browser through `onnxruntime-web` (WASM), with a TypeScript linear fallback. Transcription is a separate step: Groq with consent, the browser's speech recognition (which may use its vendor's service), or typed text.
- **Python and TypeScript parity:** both read the same word lists (`lib/nlp/lexicon.json`). On all 497 transcripts, checked offline, tokens and float32 inputs were identical and no rounded score differed. ONNX differs from scikit-learn by at most 2.33e-07, and the fallback from ONNX by at most 1.46e-07. `tests/parity.test.ts` repeats the check on synthetic text; no clinical transcript is stored in this repository.

## 2. Data
- **Dataset:** DementiaBank Pitt Corpus, Cookie Theft descriptions (Becker et al., 1994), public mirror `MearaHe/dementiabank`. English only.
- **Size:** 498 raw transcripts, **497 unique** (256 dementia, 241 control).
- **Same-speaker leakage cannot be excluded.** The mirror has no speaker IDs and the original corpus includes repeat visits, so the same person may appear in training and test folds. The figures below may therefore be optimistic.
- **Licence:** Vox-1 was trained on the public Hugging Face mirror [`MearaHe/dementiabank`](https://huggingface.co/datasets/MearaHe/dementiabank) of the DementiaBank Pitt Corpus. The mirror lists its licence as "unknown". TalkBank, which runs DementiaBank, shares its data under [CC BY-NC-SA, with no commercial use](https://talkbank.org/0share/rules.html), and limits password-protected data to approved members. We treat the model weights as inheriting those terms: **non-commercial use only**. The code is MIT. Formal TalkBank access through a faculty advisor is a future step; I do not have it today. No transcript is stored in this repository.
- **Near-duplicates:** 5 pairs share at least 30% of their three-word sequences, and 2 of those pairs carry conflicting labels. Keeping each pair in one fold barely changes the results (section 3). This check does not replace speaker grouping.

## 3. Performance
Five-fold out-of-fold predictions (seed 42), with each fold's weights fitted on the v2.9 text handling and its held-out transcripts read as the app reads them today (v2.9.1), `C` tuned inside each training fold, 2,000 bootstrap resamples for the 95% intervals.

| Metric | Value |
|---|---:|
| **ROC-AUC** | **0.8738** [0.8432, 0.9036] |
| **Brier score** | **0.1455** [0.1284, 0.1625] |

| Threshold | Performance | Confusion matrix |
|---|---|---|
| Default (`≥ 0.50`) | Acc 79.5% · **Sens 75.8%** [70.1%, 80.8%] · **Spec 83.4%** [78.6%, 88.0%] · F1 0.7918 | TN=201, FP=40, FN=62, TP=194 |
| Youden (`≥ 0.4679`) | Acc 80.3% · **Sens 79.3%** [74.0%, 83.9%] · **Spec 81.3%** [76.3%, 86.0%] · F1 0.8056 | TN=196, FP=45, FN=53, TP=203 |
| **High sensitivity, used in the app (`≥ 0.393`)** | Acc 79.7% · **Sens 85.2%** [80.9%, 89.3%] · **Spec 73.9%** [68.4%, 79.5%] · F1 0.8119 | TN=178, FP=63, FN=38, TP=218 |
| High level in the app (`≥ 0.65`) | Acc 76.1% · **Sens 63.7%** [57.5%, 69.4%] · **Spec 89.2%** [85.0%, 93.0%] · F1 0.7326 | TN=215, FP=26, FN=93, TP=163 |

The 0.393 threshold was picked on these same out-of-fold predictions, which flatters it slightly. The stricter check below repeats five-fold validation five times and picks the threshold on training folds only:

| Stricter check | AUC | Brier | Sensitivity | Specificity |
|---|---:|---:|---:|---:|
| Repeated 5×5 | 0.8680 | 0.1482 | 85.2% | 72.0% |
| Repeated 5×5, near-duplicates grouped | 0.8673 | 0.1489 | 84.5% | 71.3% |

> **Most flags are false alarms in ordinary use.** Half of this dataset has dementia. At 5%–10% prevalence, the estimated positive predictive value at the app's threshold is **14.6%–26.6%**. A flag means "consider a proper memory check", nothing more.

### Change from v2.8
Measured before the v2.9.1 reading rules. On identical repeated folds, v2.8 scored AUC 0.8448 and Brier 0.1579, with 61.7% specificity at 85.3% sensitivity. The shipped model gained 0.0236 AUC (95% CI 0.0015 to 0.0447) and 10 points of specificity (95% CI 5.5 to 15.5) at the same sensitivity. The model was chosen after comparing 32 candidates on these folds, so part of the gain may be selection.

A word-based TF-IDF model scored higher (AUC 0.9302) and was not shipped. Its strongest "healthy" word was "action", which echoes the examiner's prompt; it relied on details missing from VoxScreen's drawing; and it works only in English.

## 4. Ablation (same five folds)

| Inputs | Count | AUC | F1 | Brier |
|---|---:|---:|---:|---:|
| Scene elements only | 3 | 0.8028 | 0.7552 | 0.1780 |
| Wording only | 8 | 0.7950 | 0.7240 | 0.1849 |
| Without scene elements | 15 | 0.8516 | 0.7708 | 0.1580 |
| Without grammar rates | 11 | 0.8404 | 0.7571 | 0.1609 |
| **All (shipped)** | 18 | 0.8738 | 0.7918 | 0.1455 |

Scene elements add +0.0222 AUC and grammar rates add +0.0334.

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

In cross-validation these three limits made 27 of 256 dementia and 4 of 241 control transcripts inconclusive. **An inconclusive result is therefore not reassuring:** it was more common in the dementia group. Among the rest, AUC was 0.8647, sensitivity 84.7% and specificity 73.4%.

## 7. Fairness: informal speech

**Finding: the same scene details score higher in casual English than in standard English.** A reviewer saw it in four texts. We tested 24 English pairs and 6 Portuguese pairs with matching details (`ml/fairness/`). The rules below fix a small part of it. Most of the bias remains.

| English pairs | Pairs | Mean level, standard | Mean level, informal (before → after) | Mean gap (before → after) | Informal texts flagged (before → after) |
|---|---:|---:|---:|---:|---:|
| Same sentences, dialect or casual grammar | 12 | 31.9 | 48.9 → 43.9 | 17.0 → **12.0** [2.2, 24.3] | 9 → 7 |
| Same details, casual storytelling | 12 | 10.3 | 55.7 → 54.8 | 45.4 → **44.5** [33.7, 54.4] | 10 → 10 |
| **All** | 24 | 21.1 | 52.3 → 49.4 | 31.2 → **28.2** [18.3, 38.3] | 19 → 17 |
| Held-out half only | 12 | 24.6 | 51.0 → 48.5 | 26.4 → **23.8** [9.9, 38.9] | 9 → 9 |

In standard English, 4 of the 24 texts were flagged. Brackets are 95% bootstrap intervals over pairs. In Portuguese, where only 8 inputs are active, the mean gap is 5.2 points [1.0, 10.5] and did not change.

**What drives the remaining gap** (average push, in log-odds): shorter words (+0.83), more "he/she/it/they" (+0.52) and sentences joined with "and" (+0.43). These are ordinary features of casual speech, but Vox-1 learned them as warning signs.

**What was fixed, without retraining:** the text is now read so that informal forms count as the standard form with the same meaning.
- Words such as "tryna", "finna", "fixing to", "'cause", "hisself", "didnae", and a dropped g ("washin'").
- Double negatives. "She don't see nothing. The water..." used to cancel the water as if it had been denied.
- A missing "is" or "are" after he, she or they ("he reaching").

On the 497 Pitt transcripts the rules changed 47 (36 dementia, 11 control). AUC went from 0.8741 to 0.8738. Sensitivity (85.2%) and specificity (73.9%) at the app's threshold did not change.

**Tried and rejected:** counting "mom" and "kids" as "mother" and "children" narrowed the gap by about 3 more points on the design half, but sensitivity fell from 85.2% to 84.4%.

**What this means in use:** in English, a raised level in someone who speaks casually or in dialect is weaker evidence than the overall figures suggest. Fixing this needs training data from such speakers.

**Limits of this test:** the texts are synthetic, written by the project and not by speakers of these dialects. Half were set aside while the rules were designed, but the same author wrote both halves. Four casual texts that had left out a detail by mistake were corrected after the first scoring.

## 8. Limitations
1. **No external validation.** Speaker-grouped validation and an independent dataset (such as ADReSS or ADReSS-M) are needed before clinical use.
2. **Portuguese and Spanish are experimental.** Vox-1 was trained on English only. There is no validation in either language. The 10 inputs that depend on English grammar are held at their training average, leaving 8 active. That reduced setup scored AUC 0.7913 [0.7498, 0.8300] on **English** transcripts, which says nothing certain about other languages. The app shows the level without a low, moderate or high label.
3. **Older adults only.** The training speakers were older adults. The model has not been tested on younger people, so their results are less certain.
4. **Short speech is weaker ground.** With real held-out transcripts cut to 60 words, specificity at the high-sensitivity threshold fell to 44%. Brief but healthy descriptions can still be flagged.
5. **A different drawing.** VoxScreen's kitchen has the same 12 elements as Cookie Theft plus details such as a cat, a dog and a kettle. The effect on scores has not been measured with real speakers.
6. **Live transcription differs from clinical transcription.** Speech recognition can drop or correct words. This has not been measured with real speakers.
7. **Acoustics are separate.** Pauses, pitch and noise are displayed but never change the level.
8. **Casual and dialect English scores higher** with the same content (section 7).
9. **A low level does not rule out dementia.** About 15 in 100 people with dementia were missed in cross-validation.

Code is MIT licensed; the weights are for non-commercial use only (section 2). No DementiaBank transcript is redistributed here.
