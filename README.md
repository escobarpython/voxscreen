# VoxScreen: a 60-second first step toward a memory check

[![CI](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml/badge.svg)](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1B4D3E.svg)](LICENSE)

**Live app: [voxscreen.sterra.dev](https://voxscreen.sterra.dev)** · [The science](https://voxscreen.sterra.dev/evidence) · [Model card](ml/MODEL_CARD.md) · [Devpost text](docs/DEVPOST_SUBMISSION.md)

**Describe a picture out loud for a minute, and VoxScreen tells your family whether a memory check is worth booking.** It shows which of 12 details were mentioned, gives a warning-sign level from 0 to 100, and says exactly what to do next. It is free, runs in a phone's browser with nothing to install, and speaks English, Portuguese and Spanish. A screening aid, not a diagnosis.

**Try it**
1. Open [Sample 2](https://voxscreen.sterra.dev/screen?sample=2), a built-in example.
2. Press **Hear this result**.
3. [Record your own](https://voxscreen.sterra.dev/screen).

| Home | Result (built-in example) |
|---|---|
| ![VoxScreen home page, with an illustrated market scene](docs/screenshots/hero.png) | ![Result for a built-in example: 12 of 12 details mentioned, coloured in on the kitchen picture](docs/screenshots/kitchen-result.png) |

## At a glance

| | |
|---|---|
| **Accuracy** | It caught 85 of every 100 dementia cases in testing: 85.2% sensitivity, 73.9% specificity, AUC 0.874 |
| **Tested on** | 497 English transcripts from the DementiaBank Pitt Corpus, with 5-fold cross-validation |
| **Time** | Up to 60 seconds of speech |
| **Privacy** | Scoring runs on the person's device. Cloud transcription happens only with consent |
| **Cost** | Free for families. Optional cloud transcription costs an estimated US$0.01 or less per recording |
| **Languages** | English, with low, moderate and high levels. Portuguese and Spanish with an experimental level; validating Portuguese is the next step |

---

## Why it matters

- **Worldwide:** 57 million people were living with dementia in 2021, over 60% of them in low- and middle-income countries, with nearly 10 million new cases every year ([WHO fact sheet, 26 October 2026](https://www.who.int/news-room/fact-sheets/detail/dementia)).
- **Diagnosis:** among the countries that reported a rate in 2024, the median was 62% in high-income countries and 6% in low- and middle-income ones ([WHO EB156/36, 11 December 2024](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf), paragraph 23).
- **Brazil:** an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024 ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)).
- **Schooling:** among illiterate Brazilians aged 60+ who met dementia criteria, 93.9% had no diagnosis, in a 2015–16 national survey ([ELSI-Brazil study, 2026](https://doi.org/10.1002/gps.70219), [abstract](https://ifp.nyu.edu/2026/journal-article-abstracts/gps-70219/)).

## From the picture to the clinic

![From the picture to the clinic, in four steps](docs/figures/decision-pathway.png)

VoxScreen adds a 60-second first step before a clinician. The family arrives with a transcript and a PDF summary, and the clinic runs its own memory test.

## How it compares

| Tool | What the person does | Who runs it | Source | What the source reports |
|---|---|---|---|---|
| **RUDAS** | Short tasks and questions | Health worker | [2018, Rio de Janeiro](https://www.scielo.br/j/rbp/a/35VyJZ39JDNjBzRXkgM3j7z/?lang=en): 135 people over 60 | For Alzheimer's dementia, 81.5% sensitivity, 76.1% specificity |
| **Mini-Cog** | Word recall and clock drawing | Health worker | [2009, Rio de Janeiro](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5619223/): 211 older adults with up to 4 years of schooling | 60% sensitivity, 65% specificity |
| **MoCA-Basic** | Tasks made for people with little schooling | Health worker | [2015, Thailand](https://doi.org/10.1111/jgs.13820): older adults with little or no schooling | For mild impairment, 81% sensitivity, 86% specificity |
| **TELL** | Speech tasks in a web app | An examiner | [2024 paper](https://karger.com/dem/article/54/2/96/913869/Toolkit-to-Examine-Lifelike-Language-v-2-0) | Tasks in five languages, used at over 20 sites in 14 countries |
| **Novoic** | Story recall on a phone | Self, within a study | [2022, UK](https://doi.org/10.1002/dad2.12366): 133 English speakers | AUC 0.85 for mild impairment or mild Alzheimer's |
| **Canary Speech** | At least 40 seconds of speech | Clinician | [2026 registry entry](https://registry.chai.org/canary-speech/canary-speech-vocal-biomarker-model-for-cognitive-): patients aged 50 or older | Decision support for clinicians |
| **Linus Health** | Digital clock drawing and word recall on a tablet | Clinic | [2023, United States](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1280593): 199 outpatients | Group comparisons |
| **VoxScreen** | Describes one picture, for up to a minute | The family, at home | 2026, 5-fold cross-validation on 497 English transcripts | AUC 0.874, 85.2% sensitivity, 73.9% specificity |

Each study tested different people, so the table compares how each tool is used.

Most tests wait inside the clinic. VoxScreen starts at home, with the family: it colours in on the picture what it heard, reads the result aloud, and says who to contact and what to take.

## What comes next

1. **Usability test** in Portuguese with older adults and caregivers, in February or March 2027 ([test kit](docs/USABILITY_TEST_KIT_PT.md)).
2. **Research advisor** at PUCRS, to lead the Portuguese validation.
3. **Clinic pilot** in a public clinic (UBS) in Porto Alegre, with community health workers ([pilot protocol](docs/PILOT_PROTOCOL.md)).

---

## The model

**Vox-1** is an 18-input logistic regression on wording, grammar and scene content (internal ID `voxscreen-pitt-logreg-v2.9`), trained and evaluated with 5-fold out-of-fold cross-validation (`ml/train.py`, `ml/export_onnx.py`). Python and TypeScript share one word list and produce identical model inputs on all 497 transcripts. CI repeats the parity test on synthetic text.

| Metric (5-fold out-of-fold, n=497) | Value (95% CI) |
|---|---:|
| **ROC-AUC** | **0.8741** (0.8437–0.9038) |
| **Brier score** | **0.1452** (0.1281–0.1622) |
| **Default threshold (`≥ 0.50`)** | Sens **75.8%** · Spec **83.4%** · Acc 79.5% · F1 0.7918 |
| **High sensitivity, used in the app (`≥ 0.393`)** | Sens **85.2%** (80.9%–89.3%) · Spec **73.9%** (68.4%–79.5%) |
| **Repeated 5×5 check** | AUC 0.8684 · Sens 85.2% · Spec 72.0% |
| **Gain from scene elements** | +0.0218 AUC |

| ROC curve and operating points | Confusion matrices |
|---|---|
| ![VoxScreen ROC Curve](docs/figures/roc_curve.png) | ![VoxScreen Confusion Matrices](docs/figures/confusion_matrix.png) |

| Scene-element ablation (+0.0218 AUC) |
|---|
| ![VoxScreen ICU Ablation](docs/figures/icu_ablation.png) |

See [ml/MODEL_CARD.md](ml/MODEL_CARD.md) for every input, weight and threshold.

---

## Architecture and features

- **Warning-sign level, not a grade:** The 0–100 level comes only from Vox-1 (`voxscreen_model.onnx`) and shows how closely the wording resembles transcripts from people with dementia. In English it is labelled low, moderate or high, with the first cut-off at the high-sensitivity threshold (`≥ 0.393`). Acoustic measures (pauses, SNR, pitch, jitter) appear in a separate panel.
- **It knows when not to answer:** Unusable audio, fewer than 40 words, fewer than 3 scene elements, unrelated or repetitive speech, or an unrecognised language gives no number. The person is asked to record again, and the transcript can be corrected and re-scored.
- **Three languages:** In Portuguese and Spanish the level is experimental, uses the 8 measures that do not depend on English grammar, and is shown as a number without a low or high label.
- **Explicit LGPD/Privacy Opt-In:** Cloud transcription (`/api/transcribe` via Groq Whisper Large v3 Turbo) is **unchecked by default** and enforced server-side (HTTP 403 without explicit `consent=true`). The consent box covers Groq only. **Browser Speech (no Groq)** sends nothing to Groq, but the browser may send audio to its maker's speech service. If the browser has no speech recognition, the person types the text and the audio stays on the device. Scoring always runs on the device. VoxScreen stores no recordings on a server, but Groq [may log transcription requests for up to 30 days](https://console.groq.com/docs/your-data).
- **Longitudinal Caregiver / UBS Workflow:** Multi-participant profiles in `localStorage`, personal baseline (`Δ` vs. prior real sessions strictly filtered by **same language, same engine mode, and same model version**, currently voxscreen-pitt-onnx-v2.9, excluding demos, inconclusive runs, and sessions from earlier versions), **JSON & CSV export** (with formula-injection escaping), and printable A4 summary locked to the session's own participant.
- **Two Levels of Detail:** The person sees one scene, one record button and a plain-language result with next steps. A collapsible **Detailed view** holds the speech timeline, pause list, annotated transcript and editor, ICU coverage, all measures, the model card with feature contributions, and longitudinal history with exports. The PDF report always prints in full, whichever section is open.
- **Security Headers & Accessibility:** Full security headers including **Content-Security-Policy** (compatible with Next.js + ONNX WASM + Web Workers), recorded spoken instructions (with Web Speech Synthesis as fallback), large text by default with a toggle, and EN / PT-BR / ES UI.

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
- **Code:** [MIT License](LICENSE).
- **Data and model weights:** trained on a [public mirror](https://huggingface.co/datasets/MearaHe/dementiabank) of the DementiaBank Pitt Corpus; weights are for **non-commercial use only**, following [TalkBank's CC BY-NC-SA terms](https://talkbank.org/0share/rules.html).
- The spoken instructions (`public/audio/instructions-*.mp3`) and results (`public/audio/result/`, made with `scripts/render_result_speech.py`) were generated ahead of time with **[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)**, an open-weight neural text-to-speech model released under the **Apache License 2.0**. Voices: `pf_dora` (Brazilian Portuguese), `af_heart` (American English) and `ef_dora` (Spanish, Latin American pronunciation). The files are served as static audio, so playback sounds the same on every device and needs no speech service; the browser's built-in speech synthesis is used only if an audio file cannot be played.
