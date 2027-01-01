# VoxScreen — Indicative Vocal & Linguistic Cognitive Screening

[![CI](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml/badge.svg)](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1B4D3E.svg)](LICENSE)

**Live app: [voxscreen.sterra.dev](https://voxscreen.sterra.dev)** · [Model card](ml/MODEL_CARD.md) · [Devpost text](docs/DEVPOST_SUBMISSION.md)

**VoxScreen adds a 60-second first step before a clinician's memory assessment.** A person describes a kitchen picture out loud. The app shows which of 12 details they mentioned, an attention level from 0 to 100, and what to do next. It is free, runs in a phone's browser and needs no account.

> **Experimental research prototype.** Not a diagnosis, not a medical device, and not cleared by ANVISA or the FDA. The level counts warning signs; it is not the chance of having dementia. A low level does not rule out dementia.

> **Validated in English only, and only internally.** Portuguese and Spanish run as an experimental reading with no low, moderate or high label. Validating Portuguese is the next step, because Brazil is who it was built for. It has no users, clinic partner or pilot yet.

| Home | Result |
|---|---|
| ![VoxScreen home page, with an illustrated market scene](docs/screenshots/hero.png) | ![Result for a synthetic sample: 12 of 12 details mentioned, coloured in on the kitchen picture](docs/screenshots/kitchen-result.png) |

---

## Why it matters

- **Worldwide:** 57 million people were living with dementia in 2021, over 60% of them in low- and middle-income countries, with nearly 10 million new cases every year ([WHO](https://www.who.int/news-room/fact-sheets/detail/dementia)).
- **Diagnosis:** the median diagnostic rate was 62% in the 17 high-income countries that reported it, and 6% in the 14 low- and middle-income countries that did ([WHO EB156/36](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf), paragraph 23).
- **Brazil:** an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024 ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)).
- **Schooling:** among illiterate older Brazilians with dementia, 93.9% had no diagnosis, in 2015–16 data ([ELSI-Brazil study abstract, 2026](https://ifp.nyu.edu/2026/journal-article-abstracts/gps-70219/)).

### What it could change: an estimate, not a result

Screen 1,000 older adults, 100 of them with dementia, and assume the English test rates hold in real use. That has not been tested.

| | Flagged | Not flagged |
|---|---:|---:|
| 100 with dementia | about 85 | about 15 missed |
| 900 without dementia | about 235 by mistake | about 665 |

About 320 people would need a second check, and about 1 in 4 of them would have dementia. Every flag needs that check.

### How it compares

| Tool | What it does | Clinically validated? | Who runs it |
|---|---|---|---|
| [Mini-Cog](https://www.hse.ie/eng/dementia-pathways/files/mini-cog-assessment-tool.pdf) | 3-word recall and clock drawing, about 3 minutes | Yes | A person gives and scores it |
| [RUDAS](https://www.sralab.org/rehabilitation-measures/rowland-universal-dementia-assessment-scale) | Six tasks, about 10 minutes, free, designed to reduce the effect of schooling. [Tested in Brazil](https://www.scielo.br/j/rbp/a/35VyJZ39JDNjBzRXkgM3j7z/?lang=en) | Yes | A trained person |
| [MoCA-Basic](https://mocablobdev.blob.core.windows.net/staticfiles/uploads/MoCA-Basic-JAGS.pdf) | Made for people with little schooling, about 15 minutes | Yes | A trained person |
| [TELL](https://pmc.ncbi.nlm.nih.gov/articles/PMC11200269) | Academic speech-testing app, in English, Spanish and Portuguese | Research | Researchers and clinicians |
| [Winterlight](https://cambridgecognition.com/how-picture-description-tasks-can-help-track-cognitive-health-remotely/), [ki:elements](https://pmc.ncbi.nlm.nih.gov/articles/PMC9710455), [Novoic](https://escholarship.org/uc/item/4mk6b3qv), [Canary Speech](https://registry.chai.org/canary-speech/canary-speech-vocal-biomarker-model-for-cognitive-) | Commercial speech analysis | Company and research studies | Clinical trials and health providers |
| [Linus Health](https://link.springer.com/article/10.1186/s13195-023-01367-7) | Mainly digital clock drawing, word recall and a questionnaire, on a tablet | Yes | Clinics |
| **VoxScreen** | 60-second picture description in a browser, free, open code | **Internal English test only** | A family member or health worker |

Scoring Cookie Theft descriptions with a simple model is an established research method, as in the [ADReSS challenge](https://arxiv.org/abs/2004.06833). What VoxScreen adds is a free, open tool that a family can open on a phone, that colours in what it heard and refuses to guess when it cannot tell. Where a trained person is available, RUDAS or Mini-Cog is the better-proven choice.

---

## How we reach people

**Today:** anyone can open the link on a phone. Instructions are spoken. The result is written, so a caregiver may need to help with it.

**Pilot plan (no partner yet):** one public primary care clinic (UBS) in Porto Alegre, about 5 community health workers and about 30 older adults, in Portuguese. First come a faculty advisor, ethics approval and a small consented usability test.
- **Measured:** ease of use, completed and inconclusive screenings, time and help needed, referrals made and attended.
- **Not measured:** accuracy. Thirty people are too few, and everyone is offered the usual care whatever the level says.

**After a flag:** the family saves the PDF research summary, repeats the recording another day, and takes both to primary care, where a health worker decides on a full test.

**Sustainability:** scoring runs on the person's device, so the running cost is the website plus under US$0.01 per recording for optional cloud transcription. The code is open, so a clinic or university could host its own copy. The data terms below rule out commercial use of the current model.

---

## Cross-Validated ML Evidence (DementiaBank Pitt Corpus, n = 497)

**Vox-1** is the 18-input English model shipped with app v2.9 (internal ID `voxscreen-pitt-logreg-v2.9`). It was trained and evaluated with 5-fold out-of-fold cross-validation (`ml/train.py`, `ml/export_onnx.py`). Python and TypeScript share one word list and produce identical model inputs on all 497 transcripts (checked offline). CI repeats the parity test on synthetic text, because no DementiaBank transcript is stored in Git.

| Metric (5-fold out-of-fold, n=497) | Value (95% CI) |
|---|---:|
| **ROC-AUC** | **0.8738** (0.8432–0.9036) |
| **Brier score** | **0.1455** (0.1284–0.1625) |
| **Default threshold (`≥ 0.50`)** | Sens **75.8%** · Spec **83.4%** · Acc 79.5% · F1 0.7918 |
| **High sensitivity, used in the app (`≥ 0.393`)** | Sens **85.2%** (80.9%–89.3%) · Spec **73.9%** (68.4%–79.5%) |
| **Stricter repeated 5×5 check** | AUC 0.8680 · Sens 85.2% · Spec 72.0% |
| **Gain from scene elements** | +0.0222 AUC |

**Same-speaker leakage cannot be excluded.** The public mirror has no speaker IDs, so these figures may be optimistic. At 5–10% prevalence, only about 14.6%–26.6% of flagged people would have dementia.

**Informal English scores higher with the same details.** In 24 matched pairs, casual or dialect wording raised the level by 31 points on average. New reading rules cut that to 28 without changing sensitivity or specificity. Most of the bias remains: see [Fairness: informal speech](ml/MODEL_CARD.md#7-fairness-informal-speech).

Vox-2, a heavier experimental model, is **not shipped**: see [docs/VOX2_EXPERIMENT.md](docs/VOX2_EXPERIMENT.md).

### Visual Validation

| 5-Fold OOF ROC Curve & Operating Points | Confusion Matrices (Default vs. High-Sens) |
|---|---|
| ![VoxScreen ROC Curve](docs/figures/roc_curve.png) | ![VoxScreen Confusion Matrices](docs/figures/confusion_matrix.png) |

| Scene-element ablation (+0.0222 AUC) |
|---|
| ![VoxScreen ICU Ablation](docs/figures/icu_ablation.png) |

> See [ml/MODEL_CARD.md](ml/MODEL_CARD.md) for the full feature table separating univariate means from conditional L2 weights (including collinearity sign flips), PPV prevalence cautions, and speaker-ID / cross-lingual limitations.

---

## Architecture & Safety Features

- **Attention level, not a grade:** The 0–100 level comes only from Vox-1 (`voxscreen_model.onnx`). Higher means more warning signs; it is not a probability of dementia. In English it is labelled low, moderate or high, with the first cut-off at the high-sensitivity threshold (`≥ 0.393`). Acoustic measures (pauses, SNR, pitch, jitter) appear in a separate panel and never change the level.
- **Inconclusive instead of a guess:** No level is shown for unusable audio, fewer than 40 words, fewer than 3 scene elements, unrelated or repetitive speech, an unrecognised language, or speech unlike the training transcripts. The person is asked to record again, and the transcript can be corrected and re-scored.
- **Portuguese and Spanish are experimental:** 10 of the 18 inputs depend on English grammar and are held neutral, leaving 8. The level is shown without a low, moderate or high label, because no threshold has been validated in either language.
- **Explicit LGPD/Privacy Opt-In:** Cloud transcription (`/api/transcribe` via Groq Whisper Large v3 Turbo) is **unchecked by default** and enforced server-side (HTTP 403 without explicit `consent=true`). Users can also choose **Browser Speech (no Groq)** (uses browser Web Speech API without Groq) or edit/type the transcript manually. Scoring always runs on the device. VoxScreen stores no recordings on a server, but Groq [may log transcription requests for up to 30 days](https://console.groq.com/docs/your-data).
- **Longitudinal Caregiver / UBS Workflow:** Multi-participant profiles in `localStorage`, personal baseline (`Δ` vs. prior real sessions strictly filtered by **same language, same engine mode, and same model version**, currently voxscreen-pitt-onnx-v2.9.1, excluding demos, inconclusive runs, and sessions from earlier versions), **JSON & CSV export** (with formula-injection escaping), and printable A4 research summary locked to the session's own participant.
- **Two Levels of Detail:** The person sees one scene, one record button and a plain-language result with next steps. A collapsible **Detailed view** holds the speech timeline, pause list, annotated transcript and editor, ICU coverage, all measures, the model card with feature contributions, and longitudinal history with exports. The PDF report always prints in full, whichever section is open.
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
- **Code:** [MIT License](LICENSE).
- **Data and model weights:** Vox-1 was trained on the public Hugging Face mirror [`MearaHe/dementiabank`](https://huggingface.co/datasets/MearaHe/dementiabank) of the DementiaBank Pitt Corpus. The mirror lists its licence as "unknown". TalkBank, which runs DementiaBank, shares its data under [CC BY-NC-SA, with no commercial use](https://talkbank.org/0share/rules.html), and limits password-protected data to approved members. We treat the model weights as inheriting those terms: **non-commercial use only**. The code is MIT. Formal TalkBank access through a faculty advisor is a future step; I do not have it today. No transcript is stored in this repository.
- The spoken instructions (`public/audio/instructions-pt.mp3`, `instructions-en.mp3`, `instructions-es.mp3`) were generated ahead of time with **[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)**, an open-weight neural text-to-speech model released under the **Apache License 2.0**. Voices: `pf_dora` (Brazilian Portuguese), `af_heart` (American English) and `ef_dora` (Spanish, Latin American pronunciation). The files are served as static audio, so playback sounds the same on every device and needs no speech service; the browser's built-in speech synthesis is used only if an audio file cannot be played.
