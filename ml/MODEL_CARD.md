# Model Card — VoxScreen Linguistic & Semantic ICU Classifier (`voxscreen-pitt-logreg-v2`)

## 1. Model Overview
- **Model Name:** `voxscreen-pitt-logreg-v2`
- **Scoring / Baseline Version:** `voxscreen-pitt-onnx-v2.3` (longitudinal baselines exclude sessions recorded with earlier scoring versions)
- **Architecture:** Standardized L2-regularized Logistic Regression (`StandardScaler + LogisticRegression(C=0.5)`) exported to **ONNX opset 15** (`public/models/voxscreen_model.onnx`, **698 bytes**).
- **Intended Use:** Indicative vocal/linguistic screening and longitudinal self-monitoring from a 60-second kitchen-scene picture description (adapted from the Boston Diagnostic Aphasia Examination Cookie Theft task), designed for caregivers and primary care clinics (UBS / CHWs). **Not a medical diagnosis.**
- **Runtime:** Client-side browser inference via `onnxruntime-web` (WASM) with a visible deterministic linear fallback (ONNX vs. scikit-learn `max_abs_diff = 1.19e-7` across all 497 samples; TypeScript linear fallback agrees within `≤ 2e-6` with zero rounded-score or decision differences).
- **Python ↔ TypeScript Parity:** Automated CI Vitest parity suite (`tests/parity.test.ts`) verifies exact feature extraction and ONNX probability agreement (`≤ 1e-5`) across **5 synthetic English reference transcripts** and **3 parallel EN/PT/ES synthetic descriptions** (zero DementiaBank transcripts are stored in the repository). Full 497-transcript Python ↔ TypeScript parity was verified in the offline validation pipeline: English raw features differ by at most 1.27 × 10⁻⁶, float32 model inputs and ONNX probabilities are identical, and TypeScript linear fallback probabilities differ by at most 1.72 × 10⁻⁶. The separate ONNX vs. scikit-learn difference is 1.19 × 10⁻⁷.

---

## 2. Training & Evaluation Dataset
- **Dataset:** DementiaBank Pitt Corpus — Cookie Theft picture description transcripts (Becker et al., 1994), mirrored publicly on HuggingFace (`MearaHe/dementiabank`).
- **Sample Size:** `n = 498` raw transcripts → **`n = 497` unique transcripts** after removing 1 exact duplicate (**256 Dementia**, **241 Healthy Control**; 51.5% prevalence).
- **Cross-Validation Strategy:** 5-fold `StratifiedKFold` (`seed = 42`), out-of-fold (OOF) predictions evaluated with 2,000-sample bootstrap 95% confidence intervals (ROC shaded band uses 1,000-sample pointwise bootstrap).
- **Speaker-ID Limitation:** The public HuggingFace mirror does **not** contain participant/speaker IDs. Because the original Pitt Corpus includes longitudinal follow-up visits from the same speakers, `StratifiedGroupKFold` could not be run on this mirror. Speaker-grouped CV and external validation (ADReSS / ADReSS-M) are required before clinical deployment.

---

## 3. Quantitative Performance (5-Fold Out-of-Fold CV, n = 497)

| Operating Point / Metric | Value | 95% CI / Notes |
|---|---:|---|
| **ROC-AUC** | **0.8498** | **[0.8160, 0.8828]** (2,000× bootstrap) |
| **Brier Score** | **0.1555** | Calibrated on Pitt prevalence (51.5%); not an individual community risk |
| **Sentence Punctuation Invariance** | **0.000000** | Max abs feature diff removing `. ! ? , ; : …` |
| **ONNX Runtime Parity** | **1.19 × 10⁻⁷** | Max abs prob diff vs. scikit-learn across n=497 |
| **Default Threshold (`p ≥ 0.50`)** | Acc **76.3%** · Sens **73.4%** · Spec **79.3%** · F1 **0.7611** | CM: TN=191, FP=50, FN=68, TP=188 |
| **Youden Optimal (`p ≥ 0.6057`)** | Acc **77.7%** · Sens **67.6%** · Spec **88.4%** · F1 **0.7571** | CM: TN=213, FP=28, FN=83, TP=173 |
| **Primary Care High-Sensitivity (`p ≥ 0.3739`)** | Acc **75.9%** · **Sens 85.9%** · Spec **65.1%** · F1 **0.7857** | CM: TN=157, FP=84, **FN=36**, TP=220 (wired directly into the UI Step-1 UBS threshold) |

> **Positive Predictive Value (PPV) Caution:** Because the Pitt Corpus has 51.5% dementia prevalence, raw OOF PPV is 79.0% at `p ≥ 0.50` and 72.4% at `p ≥ 0.3739`. In a real primary care population with 5%–10% prevalence, PPV at the high-sensitivity threshold (`p ≥ 0.3739`) is approximately **11.5%–21.5%** (roughly 37–39 people per 100 flagged for Step-2 review), which is why VoxScreen is strictly positioned as a **Step-1 screening & longitudinal monitoring tool** followed by formal clinical assessment (MMSE/MoCA/physician exam).

---

## 4. Feature Ablation Study (5-Fold OOF CV)

| Feature Set | # Features | LogReg AUC | LogReg F1 | LogReg Brier | Calibrated LightGBM AUC |
|---|---:|---:|---:|---:|---:|
| Lexical Only | 9 | 0.7914 | 0.7200 | 0.1851 | 0.7676 |
| Semantic Kitchen ICUs Only | 3 | 0.7985 | 0.7354 | 0.1807 | 0.7831 |
| **Full VoxScreen (Lexical + ICUs)** | **12** | **0.8498** | **0.7611** | **0.1555** | **0.8238** |
| **Gain from 12 Kitchen ICUs** | **+3** | **+0.0584** | **+0.0411** | **−0.0296** | **+0.0562** |

Standardized L2 Logistic Regression outperforms calibrated LightGBM on every feature subset (+0.0260 AUC on full features), while remaining 100% interpretable via exact per-feature log-odds contributions and 698 bytes in ONNX.

---

## 5. Feature Directions: Univariate Means vs. Conditional Multivariate Weights

To prevent misinterpretation from feature collinearity, the table below separates **univariate group means** (Control vs. Dementia) from the **conditional L2 logistic regression coefficient** (effect of +1 SD *holding all other 11 features constant*):

| Feature | Control Mean | Dementia Mean | Univariate Direction | Conditional L2 Coef | Collinearity Note |
|---|---:|---:|---|---:|---|
| `icu_count` (0–12) | 9.411 | 7.051 | Lower in dementia | **−1.1987** | Strongest negative predictor (more scene units → lower score) |
| `mean_content_word_len` | 5.260 | 5.026 | Lower in dementia | **−0.6943** | Longer/more specific content words → lower score |
| `ttr` | 0.633 | 0.628 | Lower in dementia | **−0.6789** | Higher lexical diversity → lower score |
| `action_icu_count` (0–4) | 3.793 | 3.188 | Lower in dementia | **−0.4533** | Describing core actions (falling, water, dishes, cookies) → lower score |
| `filler_rate` (/100w) | 0.633 | 1.288 | Higher in dementia | **+0.3684** | More hesitations/fillers → higher score |
| `vague_word_rate` (/100w) | 2.927 | 4.859 | Higher in dementia | **+0.2555** | More deictic/vague nouns ("thing", "stuff") → higher score |
| `repetition_rate` | 0.019 | 0.030 | Higher in dementia | **+0.2185** | More content/n-gram repetitions → higher score |
| `mean_clause_len` | 17.621 | 14.185 | Lower in dementia | **−0.1763** | Punctuation-invariant clause length; longer clauses → lower score |
| `content_function_ratio` | 1.512 | 1.560 | Higher in dementia | **+0.0311** | Minor conditional effect |
| `icu_density` (/100w) | **10.437** | **8.900** | **Lower in dementia** | **+0.4576** | **Collinearity sign flip:** holding `icu_count` constant, higher `icu_density` implies fewer total words |
| `mattr` (w=20) | **0.828** | **0.825** | **Lower in dementia** | **+0.1343** | **Collinearity sign flip:** moderately correlated with `ttr` (`r ≈ 0.35`, minimal univariate gap) |
| `word_count` | **105.643** | **95.551** | **Lower in dementia** | **+0.0273** | **Collinearity sign flip:** near-zero conditional weight once `icu_count` and `ttr` are controlled |

---

## 6. Known Limitations & Safety Guardrails
1. **No Speaker-Grouped CV on Public Mirror:** Subject IDs are absent from `MearaHe/dementiabank`. External validation on ADReSS / ADReSS-M and local clinical cohorts is required before medical deployment.
2. **English-Trained Model (PT/ES Experimental):** The ONNX weights were trained strictly on English Pitt Corpus transcripts. Portuguese and Spanish support uses aligned 12-ICU lexicons and a morphological content-word length calibration factor (`0.86×`), which is an **experimental cross-lingual adaptation** and has **not** yet been clinically validated on PT-BR or ES patient cohorts.
3. **Linguistic ONNX + Complementary Acoustics:** The ONNX model scores the 12 linguistic/ICU features directly without unvalidated heuristic score blending. Acoustic features (pauses/min, SNR, F0 CV, jitter) are computed in a Web Worker and presented in a separate complementary **Acoustic Biomarkers & Quality** panel.
4. **Input Quality & Inconclusive Sanity Gates:** Audio Quality Gate rejects silence, constant noise, short recordings (<10s), and severe clipping. Transcript Sanity Gate requires ≥15 words, ≥6 unique words, ≤60% filler/repetition ratio, recognized language function words, and at least one ICU or scene-related/generic scene-description word (empty transcripts are also rejected); rejected transcripts display an explicit **Inconclusive** state (never a reassuring "low attention" message) and are excluded from longitudinal baselines.
5. **Non-Diagnostic Scope & Data Governance:** VoxScreen does not diagnose Alzheimer's disease or dementia. Code is MIT licensed; zero DementiaBank transcripts are redistributed in this repository.
