# VoxScreen — Indicative Vocal & Linguistic Cognitive Screening

[![CI](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml/badge.svg)](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1B4D3E.svg)](LICENSE)

**Live app: [voxscreen.sterra.dev](https://voxscreen.sterra.dev)** · [Evidence and limits](https://voxscreen.sterra.dev/evidence) · [Model card](ml/MODEL_CARD.md) · [Devpost text](docs/DEVPOST_SUBMISSION.md)

**VoxScreen adds a 60-second first step before a clinician's memory assessment.** A person describes a kitchen picture out loud. The app shows which of 12 details they mentioned, an attention level from 0 to 100, and what to do next. It is free, runs in a phone's browser and needs no account.

> **Experimental research prototype.** Not a diagnosis, not a medical device, and not cleared by ANVISA or the FDA. The level counts warning signs; it is not the chance of having dementia. A low level does not rule out dementia.

> **Tested on English transcripts only.** Portuguese and Spanish run as an experimental reading with no low, moderate or high label. Validating Portuguese is the next step, because Brazil is who it was built for. It has no users, clinic partner or pilot yet.

**Try it in 60 seconds**
1. Open [Sample 2](https://voxscreen.sterra.dev/screen?sample=2), a synthetic low-detail description.
2. Press **Hear this result**.
3. Open the [Evidence page](https://voxscreen.sterra.dev/evidence) for the limits and the bias we found.

| Home | Result |
|---|---|
| ![VoxScreen home page, with an illustrated market scene](docs/screenshots/hero.png) | ![Result for a synthetic sample: 12 of 12 details mentioned, coloured in on the kitchen picture](docs/screenshots/kitchen-result.png) |

---

## Why it matters

- **Worldwide:** 57 million people were living with dementia in 2021, over 60% of them in low- and middle-income countries, with nearly 10 million new cases every year ([WHO](https://www.who.int/news-room/fact-sheets/detail/dementia)).
- **Diagnosis:** the median diagnostic rate was 62% in the 17 high-income countries that reported it, and 6% in the 14 low- and middle-income countries that did ([WHO EB156/36](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf), paragraph 23).
- **Brazil:** an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024 ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)).
- **Schooling:** among illiterate older Brazilians with dementia, 93.9% had no diagnosis, in 2015–16 data ([ELSI-Brazil study abstract, 2026](https://ifp.nyu.edu/2026/journal-article-abstracts/gps-70219/)).

### What it could mean for 1,000 older adults

**This is an estimate, not a result.** It assumes 100 of the 1,000 have dementia and that the English test rates hold in real use. Nobody has tested that.

| | Flagged | Not flagged |
|---|---:|---:|
| 100 with dementia | 85 | 15 missed |
| 900 without dementia | 235 by mistake | 665 |
| **Total** | **320** | **680** |

About 1 in 4 flagged people would have dementia, so every flag needs a second check. Not being flagged does not rule dementia out.

### How it compares

| Tool | What the person does | Who runs it | Evidence | Where it beats VoxScreen |
|---|---|---|---|---|
| **Mini-Cog** | Word recall and clock drawing | Health worker | [60% sensitivity, 65% specificity](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5619223/) in Brazilians with up to 4 years of schooling | Studied in Brazil |
| **RUDAS** | Short tasks and questions | Health worker | [81.5% / 76.1% in Brazil](https://www.scielo.br/j/rbp/a/35VyJZ39JDNjBzRXkgM3j7z/?lang=en), cutoff not affected by education | **A strong alternative, validated in Portuguese** |
| **MoCA-Basic** | Tasks made for people with little schooling | Health worker | [Original study](https://doi.org/10.1111/jgs.13820) in Thailand found it accurate for mild impairment whether or not people could read | Made for low literacy |
| **TELL** | Speech tasks in an app | Not checked | [Supports English, Spanish and Portuguese](https://gbhi.org/news-publications/tell-novel-speech-testing-app-insights-brain-health) | Already works across these languages |
| **Linus Health** | Clock drawing and word recall on a tablet, with [speech recognition to score the recalled words](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1280593) | Clinic | Published studies | Commercial clinical product |
| **Canary Speech** | At least 40 seconds of speech | Clinician | [Registry entry](https://registry.chai.org/canary-speech/canary-speech-vocal-biomarker-model-for-cognitive-) | Commercial decision support |
| **Winterlight** | Speech tasks | Trial teams | [Part of Cambridge Cognition](https://cambridgecognition.com/?p=23004) since 2023 | Used in clinical trials |
| **Novoic** | Story recall on a phone | Self | [AUC 0.85 for mild impairment or mild Alzheimer's](https://doi.org/10.1002/dad2.12366), 133 people | Tested against clinical diagnosis and biomarkers |
| **ki:elements** | Speech tasks, including by phone | Automated | [Validation study](https://karger.com/dib/article/6/3/107/823131/Validation-of-the-Remote-Automated-ki-e-Speech) | Works over a phone call |
| **VoxScreen** | Describes one picture for a minute | Self or caregiver | English cross-validation only: 85% / 74% | Its own gap: free and open, but not yet validated in real use |

Scoring picture descriptions with a simple model is an established research method, as in the [ADReSS challenge](https://arxiv.org/abs/2004.06833). VoxScreen does not claim to be first. It adds a free, open tool that colours in what it heard and refuses to guess when it cannot tell. Where a trained person is available, RUDAS is the better-proven choice.

---

## How we reach people

**Today:** anyone can open the link on a phone. The instructions are spoken, and the result can be read aloud. The consent choice is written, so a caregiver may need to help.

**Pilot plan (no partner yet):** after the school holidays (February or March 2027), a consented usability test in Portuguese with 3 to 5 older adults or caregivers. Then look for a PUCRS faculty advisor and one public clinic (UBS) in Porto Alegre. After ethics approval, a small pilot with about 5 community health workers and 30 older adults. The clinic's own test decides any referral.
- [Pilot protocol](docs/PILOT_PROTOCOL.md): measures, stop rules, costs and who maintains it
- [Usability test kit, in Portuguese](docs/USABILITY_TEST_KIT_PT.md): prepared for a future test

**After a flag:** the family saves the PDF research summary, repeats the recording another day, and takes both to primary care, where a health worker decides on a full test.

**Sustainability:** scoring runs on the person's device, so the running cost is the website plus under US$0.01 per recording for optional cloud transcription. The code is open, so a clinic or university could host its own copy. The data terms below rule out commercial use of the current model.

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

**It is biased against casual English.** In 24 matched pairs with the same scene, it flagged 4 standard descriptions and 19 casual or dialect ones. A fix missed the limit we had set in advance, so it did not ship. See the [fairness test](ml/fairness/README.md).

Vox-2, a heavier experimental model, is **not shipped**: see [docs/VOX2_EXPERIMENT.md](docs/VOX2_EXPERIMENT.md).

### Visual Validation

| 5-Fold OOF ROC Curve & Operating Points | Confusion Matrices (Default vs. High-Sens) |
|---|---|
| ![VoxScreen ROC Curve](docs/figures/roc_curve.png) | ![VoxScreen Confusion Matrices](docs/figures/confusion_matrix.png) |

| Scene-element ablation (+0.0218 AUC) |
|---|
| ![VoxScreen ICU Ablation](docs/figures/icu_ablation.png) |

> See [ml/MODEL_CARD.md](ml/MODEL_CARD.md) for the full feature table separating univariate means from conditional L2 weights (including collinearity sign flips), PPV prevalence cautions, and speaker-ID / cross-lingual limitations.

---

## Architecture & Safety Features

- **Attention level, not a grade:** The 0–100 level comes only from Vox-1 (`voxscreen_model.onnx`). Higher means more warning signs; it is not a probability of dementia. In English it is labelled low, moderate or high, with the first cut-off at the high-sensitivity threshold (`≥ 0.393`). Acoustic measures (pauses, SNR, pitch, jitter) appear in a separate panel and never change the level.
- **Inconclusive instead of a guess:** No level is shown for unusable audio, fewer than 40 words, fewer than 3 scene elements, unrelated or repetitive speech, an unrecognised language, or speech unlike the training transcripts. The person is asked to record again, and the transcript can be corrected and re-scored.
- **Portuguese and Spanish are experimental:** 10 of the 18 inputs depend on English grammar and are held neutral, leaving 8. The level is shown without a low, moderate or high label, because no threshold has been validated in either language.
- **Explicit LGPD/Privacy Opt-In:** Cloud transcription (`/api/transcribe` via Groq Whisper Large v3 Turbo) is **unchecked by default** and enforced server-side (HTTP 403 without explicit `consent=true`). Users can also choose **Browser Speech (no Groq)** (uses browser Web Speech API without Groq) or edit/type the transcript manually. Scoring always runs on the device. VoxScreen stores no recordings on a server, but Groq [may log transcription requests for up to 30 days](https://console.groq.com/docs/your-data).
- **Longitudinal Caregiver / UBS Workflow:** Multi-participant profiles in `localStorage`, personal baseline (`Δ` vs. prior real sessions strictly filtered by **same language, same engine mode, and same model version**, currently voxscreen-pitt-onnx-v2.9, excluding demos, inconclusive runs, and sessions from earlier versions), **JSON & CSV export** (with formula-injection escaping), and printable A4 research summary locked to the session's own participant.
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
- **Data and model weights:** Vox-1 was trained on the public Hugging Face mirror [`MearaHe/dementiabank`](https://huggingface.co/datasets/MearaHe/dementiabank) of the DementiaBank Pitt Corpus. The mirror lists its licence as "unknown". TalkBank, which runs DementiaBank, shares its data under [CC BY-NC-SA, with no commercial use](https://talkbank.org/0share/rules.html), and limits password-protected data to approved members. We treat the model weights as inheriting those terms: **non-commercial use only**. The code is MIT. Formal TalkBank access through a faculty advisor is a future step; it does not exist today. No transcript is stored in this repository.
- The spoken instructions (`public/audio/instructions-*.mp3`) and results (`public/audio/result/`, made with `scripts/render_result_speech.py`) were generated ahead of time with **[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)**, an open-weight neural text-to-speech model released under the **Apache License 2.0**. Voices: `pf_dora` (Brazilian Portuguese), `af_heart` (American English) and `ef_dora` (Spanish, Latin American pronunciation). The files are served as static audio, so playback sounds the same on every device and needs no speech service; the browser's built-in speech synthesis is used only if an audio file cannot be played.
