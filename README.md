# VoxScreen — Indicative Vocal & Linguistic Cognitive Screening

[![CI](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml/badge.svg)](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1B4D3E.svg)](LICENSE)

**Live Demo:** [voxscreen-demo.vercel.app](https://voxscreen-demo.vercel.app) · **Vox-1 Model Card:** [ml/MODEL_CARD.md](ml/MODEL_CARD.md)

**VoxScreen** is a zero-account, browser-based cognitive speech screening and longitudinal monitoring prototype built for **caregivers and primary care clinics (UBS / Community Health Workers)**. In **~60 seconds**, a participant describes an illustrated kitchen scene (containing the 12 Cookie Theft scene elements, including the mother washing dishes at the overflowing sink); VoxScreen runs **Vox-1**, our own **818-byte ONNX classifier**, cross-validated on **497 English clinical transcripts from the DementiaBank Pitt Corpus** directly in the browser via `onnxruntime-web` (WASM), alongside real-time Web Worker acoustic DSP, **12 semantic Information Content Units (ICUs)**, per-feature log-odds explainability, longitudinal participant profiles, JSON/CSV export, and a printable A4 clinical summary.

> **Who it is for:** Vox-1 was trained on English descriptions by older adults. It has not been tested on younger people, and Portuguese and Spanish are experimental.

> **Disclaimer:** VoxScreen is an indicative screening and longitudinal research prototype. It is **not** a medical device or clinical diagnosis, and must not replace formal neuropsychological evaluation.

---

## Clinical Motivation & Health Economics (Primary Care / UBS)

- **The Unmet Need:** Over **55 million people** live with dementia worldwide, with nearly **10 million new cases every year** (WHO, 2023). According to Alzheimer's Disease International (World Alzheimer Report), **~75% of people with dementia globally remain undiagnosed** — rising to **up to 90% in low- and middle-income countries** such as Brazil, where specialist memory clinics are concentrated in major capitals.
- **Primary Care Unit Economics:**
  - **Time:** ~60 seconds of natural speech in a primary care waiting room (vs. 10–15+ minutes for clinician-administered paper batteries).
  - **Marginal Transcription Cost:** **< $0.01 USD per screening** using opt-in Groq Whisper Large v3 Turbo (`~$0.0007` for a 60s clip), or **$0.00** in Browser Speech (no Groq) / Manual mode (excluding clinician review time).
  - **Two-Step Referral Protocol:** To avoid unnecessary anxiety from false positives at low community prevalence (5–10%), VoxScreen wires its **high-sensitivity operating point (`≥ 0.393`, 85.2% sensitivity / 73.9% specificity)** directly into the UI triage bands as **Step 1** (flagging candidates for Step 2: UBS physician review + MMSE/MoCA + reversible-cause labs such as B12/TSH).

### Honest Comparison with Existing Screening Tools

| Tool | Time | Specialist Needed? | Objective Speech/ICU Biomarkers? | Cost / Access | Clinical Validation Status |
|---|---:|---|---|---|---|
| **MMSE / MoCA** | 10–15 min | Trained clinician | No (manual paper scoring) | Licensing fee (MoCA) / free | Gold-standard clinical validation across dozens of languages |
| **Mini-Cog** | 3–5 min | Trained staff | No (3-word recall + clock draw) | Free | Clinically validated in primary care |
| **VoxScreen (This Repo)** | **~60 sec** | **No (Caregiver / CHW)** | **Yes — 12 scene elements + 18 model inputs + acoustic panel + log-odds** | **Free, open-source MIT, <$0.01/run** | **Internal 5-fold CV on Pitt Corpus EN (n=497, AUC 0.8741); PT/ES experimental** |

---

## Cross-Validated ML Evidence (DementiaBank Pitt Corpus, n = 497)

**Vox-1** is the 18-input English model shipped with app v2.9 (internal ID `voxscreen-pitt-logreg-v2.9`). It was trained and evaluated with 5-fold out-of-fold cross-validation (`ml/train.py`, `ml/export_onnx.py`). Python and TypeScript share one word list and produce identical model inputs on all 497 transcripts (checked offline). CI repeats the parity test on synthetic text, because no DementiaBank transcript is stored in Git.

| Metric (5-fold out-of-fold, n=497) | Value (95% CI) |
|---|---:|
| **ROC-AUC** | **0.8741** (0.8437–0.9038) |
| **Brier score** | **0.1452** (0.1281–0.1622) |
| **Default threshold (`≥ 0.50`)** | Sens **75.8%** · Spec **83.4%** · Acc 79.5% · F1 0.7918 |
| **High sensitivity, used in the app (`≥ 0.393`)** | Sens **85.2%** (80.9%–89.3%) · Spec **73.9%** (68.4%–79.5%) |
| **Stricter repeated 5×5 check** | AUC 0.8684 · Sens 85.2% · Spec 72.0% |
| **Gain from scene elements** | +0.0218 AUC |

**Same-speaker leakage cannot be excluded.** The public mirror has no speaker IDs, so these figures may be optimistic. At 5–10% prevalence, only about 14.6%–26.6% of flagged people would have dementia.

### Visual Validation

| 5-Fold OOF ROC Curve & Operating Points | Confusion Matrices (Default vs. High-Sens) |
|---|---|
| ![VoxScreen ROC Curve](docs/figures/roc_curve.png) | ![VoxScreen Confusion Matrices](docs/figures/confusion_matrix.png) |

| Scene-element ablation (+0.0218 AUC) |
|---|
| ![VoxScreen ICU Ablation](docs/figures/icu_ablation.png) |

> See [ml/MODEL_CARD.md](ml/MODEL_CARD.md) for the full feature table separating univariate means from conditional L2 weights (including collinearity sign flips), PPV prevalence cautions, and speaker-ID / cross-lingual limitations.

---

## Architecture & Clinical Safety Features

- **Attention level, not a grade:** The 0–100 level comes only from Vox-1 (`voxscreen_model.onnx`). Higher means more warning signs; it is not a probability of dementia. In English it is labelled low, moderate or high, with the first cut-off at the high-sensitivity threshold (`≥ 0.393`). Acoustic measures (pauses, SNR, pitch, jitter) appear in a separate panel and never change the level.
- **Inconclusive instead of a guess:** No level is shown for unusable audio, fewer than 40 words, fewer than 3 scene elements, unrelated or repetitive speech, an unrecognised language, or speech unlike the training transcripts. The person is asked to record again, and the transcript can be corrected and re-scored.
- **Portuguese and Spanish are experimental:** 10 of the 18 inputs depend on English grammar and are held neutral, leaving 8. The level is shown without a low, moderate or high label, because no threshold has been validated in either language.
- **Explicit LGPD/Privacy Opt-In:** Cloud transcription (`/api/transcribe` via Groq Whisper Large v3 Turbo) is **unchecked by default** and enforced server-side (HTTP 403 without explicit `consent=true`). Users can also choose **Browser Speech (no Groq)** (uses browser Web Speech API without Groq) or edit/type the transcript manually.
- **Longitudinal Caregiver / UBS Workflow:** Multi-participant profiles in `localStorage`, personal baseline (`Δ` vs. prior real sessions strictly filtered by **same language, same engine mode, and same model version**, currently voxscreen-pitt-onnx-v2.9, excluding demos, inconclusive runs, and sessions from earlier versions), **JSON & CSV export** (with formula-injection escaping), and printable A4 summary locked to the session's own participant.
- **Two Levels of Detail:** The person sees one scene, one record button and a plain-language result with next steps. A collapsible **Clinician view** holds the speech timeline, pause list, annotated transcript and editor, ICU coverage, all measures, the model card with feature contributions, and longitudinal history with exports. The PDF report always prints in full, whichever section is open.
- **Security Headers & Accessibility:** Full security headers including **Content-Security-Policy** (compatible with Next.js + ONNX WASM + Web Workers), recorded spoken instructions (with Web Speech Synthesis as fallback), large text by default with a toggle, and EN / PT-BR / ES UI (with translated experimental cross-lingual notices for PT/ES).

---

## Local Development & Reproducibility

```bash
# 1. Install & run the Next.js app
npm ci
npm run dev

# 2. Run full verification suite (TypeScript, ESLint, Vitest unit + synthetic parity tests, Production build)
npx tsc --noEmit
npm run lint
npm test
npm run build

# 3. Reproduce ML training, ONNX export, synthetic parity fixtures, and PNG figures
# (Obtain the DementiaBank Pitt Corpus Cookie Theft transcripts separately per academic terms)
python3 -m venv ml/.venv && source ml/.venv/bin/activate
pip install -r ml/requirements.txt
VOXSCREEN_ML_DIR=/path/to/dementiabank python3 ml/train.py
VOXSCREEN_ML_DIR=/path/to/dementiabank python3 ml/export_onnx.py
```

Set `GROQ_API_KEY` in `.env.local` (or Vercel Environment Variables) to enable opt-in cloud Whisper transcription.

---

## Academic Foundation & License
- Inspired by speech-based cognitive screening research including **Dopke et al. (PUCRS, ERAMIA-RS 2025)** and the **DementiaBank Pitt Corpus** (Becker et al., 1994).
- Code is released under the **[MIT License](LICENSE)**. No DementiaBank clinical transcripts are redistributed in this repository.
- The spoken instructions (`public/audio/instructions-pt.mp3`, `instructions-en.mp3`, `instructions-es.mp3`) were generated ahead of time with **[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)**, an open-weight neural text-to-speech model released under the **Apache License 2.0**. Voices: `pf_dora` (Brazilian Portuguese), `af_heart` (American English) and `ef_dora` (Spanish, Latin American pronunciation). The files are served as static audio, so playback sounds the same on every device and needs no speech service; the browser's built-in speech synthesis is used only if an audio file cannot be played.
