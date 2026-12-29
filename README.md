# VoxScreen — Indicative Vocal & Linguistic Cognitive Screening

[![CI](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml/badge.svg)](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1B4D3E.svg)](LICENSE)

**Live Demo:** [voxscreen-demo.vercel.app](https://voxscreen-demo.vercel.app) · **Model Card:** [ml/MODEL_CARD.md](ml/MODEL_CARD.md)

**VoxScreen** is a zero-account, browser-based cognitive speech screening and longitudinal monitoring prototype built for **caregivers and primary care clinics (UBS / Community Health Workers)**. In **~60 seconds**, a participant describes an illustrated kitchen scene (visually aligned 100% with all 12 Cookie Theft semantic units, including the mother washing dishes at the overflowing sink); VoxScreen runs a **698-byte ONNX classifier** cross-validated on **497 English clinical transcripts from the DementiaBank Pitt Corpus** directly in the browser via `onnxruntime-web` (WASM), alongside real-time Web Worker acoustic DSP, **12 semantic Information Content Units (ICUs)**, per-feature log-odds explainability, longitudinal participant profiles, JSON/CSV export, and a printable A4 clinical summary.

> **Disclaimer:** VoxScreen is an indicative screening and longitudinal research prototype. It is **not** a medical device or clinical diagnosis, and must not replace formal neuropsychological evaluation.

---

## Clinical Motivation & Health Economics (Primary Care / UBS)

- **The Unmet Need:** Over **55 million people** live with dementia worldwide, with nearly **10 million new cases every year** (WHO, 2023). According to Alzheimer's Disease International (World Alzheimer Report), **~75% of people with dementia globally remain undiagnosed** — rising to **up to 90% in low- and middle-income countries** such as Brazil, where specialist memory clinics are concentrated in major capitals.
- **Primary Care Unit Economics:**
  - **Time:** ~60 seconds of natural speech in a primary care waiting room (vs. 10–15+ minutes for clinician-administered paper batteries).
  - **Marginal Transcription Cost:** **< $0.01 USD per screening** using opt-in Groq Whisper Large v3 Turbo (`~$0.0007` for a 60s clip), or **$0.00** in Browser Speech (no Groq) / Manual mode (excluding clinician review time).
  - **Two-Step Referral Protocol:** To avoid unnecessary anxiety from false positives at low community prevalence (5–10%), VoxScreen wires its **Primary Care High-Sensitivity operating point (`p ≥ 0.3739`, 85.9% Sensitivity / 65.1% Specificity)** directly into the UI triage bands as **Step 1** (flagging candidates for Step 2: UBS physician review + MMSE/MoCA + reversible-cause labs such as B12/TSH).

### Honest Comparison with Existing Screening Tools

| Tool | Time | Specialist Needed? | Objective Speech/ICU Biomarkers? | Cost / Access | Clinical Validation Status |
|---|---:|---|---|---|---|
| **MMSE / MoCA** | 10–15 min | Trained clinician | No (manual paper scoring) | Licensing fee (MoCA) / free | Gold-standard clinical validation across dozens of languages |
| **Mini-Cog** | 3–5 min | Trained staff | No (3-word recall + clock draw) | Free | Clinically validated in primary care |
| **VoxScreen (This Repo)** | **~60 sec** | **No (Caregiver / CHW)** | **Yes — 12 ICUs + 9 lexical + acoustic panel + log-odds** | **Free, open-source MIT, <$0.01/run** | **Internal 5-fold CV on Pitt Corpus EN (n=497, AUC 0.8498); PT/ES experimental** |

---

## Cross-Validated ML Evidence (DementiaBank Pitt Corpus, n = 497)

Trained and evaluated via 5-fold out-of-fold cross-validation (`ml/train.py`, `ml/export_onnx.py`) with **100% Python ↔ TypeScript feature parity** and **0.000000 sentence-punctuation sensitivity**. CI runs the automated Vitest parity suite (`tests/parity.test.ts`) on **synthetic reference fixtures** (zero DementiaBank transcripts are stored in Git), while full **497-transcript Pitt Corpus parity** was verified in the offline validation pipeline (English raw features differ by at most 1.27 × 10⁻⁶; float32 model inputs and ONNX probabilities are identical; TypeScript linear fallback probabilities differ by at most 1.72 × 10⁻⁶):

| Metric (5-Fold OOF CV, n=497) | Value |
|---|---:|
| **ROC-AUC** | **0.8498** (95% CI: **0.8160–0.8828**) |
| **Default Threshold (`p ≥ 0.50`)** | Acc **76.3%** · Sens **73.4%** · Spec **79.3%** · F1 **0.7611** · Brier **0.1555** |
| **Primary Care High-Sensitivity (`p ≥ 0.3739`)** | **Sens 85.9%** (only 36 FN / 256) · Spec **65.1%** · F1 **0.7857** |
| **Semantic ICU Ablation Gain** | **+0.0584 AUC** (Lexical-only `0.7914` → Full 12 features `0.8498`) |
| **ONNX Model Size & Parity** | **698 bytes** (`voxscreen_model.onnx`), ONNX vs. scikit-learn max abs diff `1.19 × 10⁻⁷` |

### Visual Validation

| 5-Fold OOF ROC Curve & Operating Points | Confusion Matrices (Default vs. High-Sens) |
|---|---|
| ![VoxScreen ROC Curve](docs/figures/roc_curve.png) | ![VoxScreen Confusion Matrices](docs/figures/confusion_matrix.png) |

| Semantic Kitchen-Scene ICU Ablation (+0.0584 AUC) |
|---|
| ![VoxScreen ICU Ablation](docs/figures/icu_ablation.png) |

> See [ml/MODEL_CARD.md](ml/MODEL_CARD.md) for the full feature table separating univariate means from conditional L2 weights (including collinearity sign flips), PPV prevalence cautions, and speaker-ID / cross-lingual limitations.

---

## Architecture & Clinical Safety Features

- **Cross-Validated ONNX Score + Complementary Acoustic Panel:** When a valid transcript (≥15 words, passing the transcript quality & language gate) is present, the primary 0–100 score is the pure probability from `voxscreen_model.onnx` (no unvalidated heuristic score blending), with UI triage bands aligned to the exact **Primary Care High-Sensitivity threshold (`p ≥ 0.3739`)**. Acoustic DSP biomarkers (pauses/min, SNR, F0 CV, jitter) run in a dedicated Web Worker and appear in a separate **Complementary Acoustic Biomarkers & Quality** panel.
- **Audio Quality Gate & Inconclusive Transcript Guard:** Automatically rejects silence, constant noise, short clips (<10s), and severe clipping before scoring; blocks empty, short (<15 words), repetitive, non-language gibberish, or possibly off-topic transcripts with an explicit **Inconclusive** state (never a reassuring "low attention" message) and lets the user **edit & re-score the transcript** live.
- **Explicit LGPD/Privacy Opt-In:** Cloud transcription (`/api/transcribe` via Groq Whisper Large v3 Turbo) is **unchecked by default** and enforced server-side (HTTP 403 without explicit `consent=true`). Users can also choose **Browser Speech (no Groq)** (uses browser Web Speech API without Groq) or edit/type the transcript manually.
- **Longitudinal Caregiver / UBS Workflow:** Multi-participant profiles in `localStorage`, personal baseline (`Δ` vs. prior real sessions strictly filtered by **same language, same engine mode, and same model version**, currently voxscreen-pitt-onnx-v2.3, excluding demos, inconclusive runs, and sessions from earlier versions), **JSON & CSV export** (with formula-injection escaping), and printable A4 summary locked to the session's own participant.
- **Two Levels of Detail:** The person sees one scene, one record button and a plain-language result with next steps. A collapsible **Clinician view** holds the speech timeline, pause list, annotated transcript and editor, ICU coverage, all measures, the model card with feature contributions, and longitudinal history with exports. The PDF report always prints in full, whichever section is open.
- **Security Headers & Accessibility:** Full security headers including **Content-Security-Policy** (compatible with Next.js + ONNX WASM + Web Workers), recorded spoken instructions (with Web Speech Synthesis as fallback), large text by default with a toggle, and EN / PT-BR / ES UI (with translated experimental cross-lingual notices for PT/ES).

---

## Local Development & Reproducibility

```bash
# 1. Install & run the Next.js app
npm ci
npm run dev

# 2. Run full verification suite (TypeScript, ESLint, 45 Vitest unit + synthetic parity tests, Production build)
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
