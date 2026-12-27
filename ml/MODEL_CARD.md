# Model Card: VoxScreen Cognitive-Linguistic Screening Model (`voxscreen-pitt-logreg-v1`)

## 1. Intended Use & Scope
- **Intended use:** Non-diagnostic cognitive-linguistic speech screening and longitudinal monitoring from a 30–60 s kitchen-scene picture description (adapted from the Cookie Theft paradigm), designed for primary care (UBS / community health workers) and caregiver-assisted follow-up.
- **Out-of-scope / Non-diagnostic disclaimer:** This model **does not diagnose Alzheimer's disease or any dementia**. It produces a calibrated probability (0–100 index) of dementia-like linguistic patterns to support longitudinal tracking and referral to a qualified clinician.
- **Runtime:** Exported to ONNX (`voxscreen_model.onnx`, **698 bytes**, opset 15) for **100% client-side browser inference** via `onnxruntime-web` (`float32[batch, 12]` input → `probabilities[batch, 2]`).

## 2. Training & Validation Dataset
- **Dataset:** DementiaBank Pitt Corpus — Cookie Theft picture-description transcripts (Becker et al., 1994, *Archives of Neurology*, 51(6), 585–594).
- **Public Mirror Used:** [`MearaHe/dementiabank`](https://huggingface.co/datasets/MearaHe/dementiabank) (`Updated_Formatted_Dataset.json`).
- **Sample Size:** **n = 497 unique clinical transcripts** (498 raw entries; 1 exact duplicate removed prior to cross-validation): **256 dementia** (51.5%) vs. **241 healthy control** (48.5%).
- **License & Governance Transparency:** The HuggingFace mirror lists `license: unknown`; the underlying Pitt Corpus is governed by TalkBank / DementiaBank non-commercial research terms. No synthetic data were used in training or evaluation.
- **Protocol:** 5-fold `StratifiedKFold` (seed = 42), out-of-fold probability evaluation with 2,000-sample bootstrap 95% confidence intervals for AUC-ROC.

## 3. Model Comparison (5-Fold Out-of-Fold CV, n = 497)

| Model | AUC-ROC (95% CI) | Accuracy | F1 | Sensitivity | Specificity | Brier Score |
|---|---:|---:|---:|---:|---:|---:|
| **Logistic Regression (Standardized, L2) — Exported to ONNX** | **0.8488 (0.8133–0.8824)** | **0.7706** | **0.7683** | **0.7383** | **0.805** | **0.1563** |
| Calibrated LightGBM (Platt sigmoid) | 0.8128 (0.7725–0.8491) | 0.7425 | 0.7398 | 0.7109 | 0.7759 | 0.1764 |

**Confusion Matrix (Exported Logistic Regression at threshold = 0.50; Youden-optimal = 0.5421):**
- TN = 194, FP = 47, FN = 67, TP = 189

**Why Logistic Regression was selected for ONNX deployment:** On n = 497 clinical transcripts with 12 interpretable features, L2-regularized Logistic Regression outperformed calibrated LightGBM on both discrimination (+0.036 AUC) and calibration (Brier 0.1563 vs. 0.1764), resists small-sample overfitting, runs in <1 ms in-browser (698 B), and provides exact signed per-feature contributions for clinical explainability.

## 4. Ablation Study (5-Fold Out-of-Fold CV)

| Feature Subset | # Features | LogReg AUC | LogReg F1 | LogReg Brier | LightGBM AUC |
|---|---:|---:|---:|---:|---:|
| Lexical & Fluency only | 9 | 0.7855 | 0.6939 | 0.1869 | 0.7654 |
| Semantic Kitchen-Scene ICUs only | 3 | 0.8011 | 0.7265 | 0.1811 | 0.7722 |
| **Combined (Lexical + Semantic ICUs)** | **12** | **0.8488** | **0.7683** | **0.1563** | **0.8128** |

**Key scientific takeaway:** Adding 3 kitchen-scene **Information Content Unit (ICU)** features (Croisile et al., 1996) to VoxScreen's lexical features lifts AUC by **+0.0633** (0.7855 → 0.8488) and improves Brier calibration by **−0.0306**.

## 5. Feature Definitions & Clinical Directionality (n = 497)

| Feature | Domain | Std. Coef | Control Mean ± SD | Dementia Mean ± SD | Clinical Interpretation |
|---|---|---:|---:|---:|---|
| `ttr` | Lexical | -0.7602 | 0.6329 ± 0.0864 | 0.6278 ± 0.1005 | Lower in dementia |
| `mattr` | Lexical | 0.2401 | 0.8276 ± 0.0445 | 0.8249 ± 0.0575 | Higher in dementia |
| `repetition_rate` | Lexical | 0.3069 | 0.0193 ± 0.0228 | 0.03 ± 0.0382 | Higher in dementia |
| `content_function_ratio` | Lexical | -0.0908 | 1.488 ± 0.3276 | 1.5354 ± 0.4335 | Lower in dementia |
| `filler_rate` | Lexical | 0.3454 | 0.652 ± 0.8983 | 1.3124 ± 1.3316 | Higher in dementia |
| `word_count` | Lexical | 0.0967 | 105.6432 ± 55.7098 | 95.5508 ± 54.2308 | Higher in dementia |
| `mean_content_word_len` | Lexical | -0.7109 | 5.2674 ± 0.2661 | 5.0318 ± 0.2771 | Lower in dementia |
| `vague_word_rate` | Lexical | 0.2052 | 2.9273 ± 2.1122 | 4.8593 ± 4.0555 | Higher in dementia |
| `mean_utterance_len` | Lexical | -0.2436 | 8.9356 ± 2.7883 | 8.3172 ± 2.6719 | Lower in dementia |
| `icu_count` | Semantic ICU | -1.2514 | 11.3942 ± 2.1809 | 8.5859 ± 2.8506 | Lower in dementia |
| `icu_density` | Semantic ICU | 0.4707 | 12.5537 ± 4.5353 | 10.8534 ± 5.1022 | Higher in dementia |
| `action_icu_count` | Semantic ICU | -0.4687 | 3.805 ± 0.4557 | 3.168 ± 0.9697 | Lower in dementia |

## 6. ONNX Export & Numerical Parity
- **File:** `voxscreen_model.onnx` (698 bytes, opset 15)
- **Verification:** Tested with `onnxruntime` on all 497 samples vs. `scikit-learn` `predict_proba`:
  - `max_abs_prob_diff = 1.19e-7`
  - `mean_abs_prob_diff = 2.43e-8`

## 7. Limitations, Bias & Ethical Safeguards
1. **Language transfer:** Validated on English Pitt Corpus transcripts. Portuguese (PT) and Spanish (ES) ICU lexicons are provided in `model_metadata.json` as clinical equivalents, but cross-lingual calibration in PT/ES has not yet been clinically validated (see Dopke et al., 2025, DOI `10.5753/eramiars.2025.16670`, n = 40 in PT-BR for acoustic+lexical reference).
2. **Speaker-level grouping:** The public HuggingFace mirror omits original Pitt speaker IDs; while exact duplicates were removed, some Pitt participants contributed longitudinal visits, so StratifiedKFold may be slightly optimistic relative to speaker-grouped CV.
3. **Acoustic modality:** This ONNX model scores linguistic + semantic ICU biomarkers from speech transcripts. VoxScreen combines these with client-side Web Worker acoustic pause/prosody biomarkers (normalized as pauses/min, with audio quality gating to reject silence, clipping, and noise).
4. **Demographic confounders:** Picture-description richness varies with education, literacy, dialect, and visual acuity. VoxScreen mitigates single-shot bias by emphasizing **within-person longitudinal tracking** against the user's own baseline.
5. **ASR disfluency stripping:** Cloud ASR models (e.g., Whisper) often normalize filled pauses ("um"/"uh"), which can attenuate `filler_rate`; VoxScreen compensates by pairing transcript features with word-timestamp inter-word pauses and acoustic silence detection.

## 8. Reproducibility

See [Reproduce the ML pipeline](../README.md#reproduce-the-ml-pipeline) in the project README.
