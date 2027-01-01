# VoxScreen: a research prototype on speech and memory

[![CI](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml/badge.svg)](https://github.com/escobarpython/voxscreen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1B4D3E.svg)](LICENSE)

**Live app: [voxscreen.sterra.dev](https://voxscreen.sterra.dev)** · [Evidence and limits](https://voxscreen.sterra.dev/evidence) · [Model card](ml/MODEL_CARD.md) · [Devpost text](docs/DEVPOST_SUBMISSION.md)

**VoxScreen is a prototype speaking task, designed to take about a minute, meant to come before a clinician's memory assessment.** A person describes a kitchen picture out loud. The app shows which of 12 details they mentioned, a warning-sign level from 0 to 100, and what to do next. It runs in a phone's browser and needs no account. The time real users need has not been measured.

**Free app; MIT code; model weights non-commercial.**

> **Experimental research prototype.** Not a diagnosis, not a medical device, and not cleared by ANVISA or the FDA. Not a validated screening test. A low level does not rule out dementia.

**What the 0–100 number means.** The warning-sign level shows how closely the wording of one description resembles transcripts from people with dementia in an English dataset. It is not a probability, not a diagnosis, and not validated in Portuguese or Spanish.

**Try it**
1. Open [Sample 2](https://voxscreen.sterra.dev/screen?sample=2), a synthetic low-detail description.
2. Press **Hear this result**.
3. Open the [Evidence page](https://voxscreen.sterra.dev/evidence) for the limits and the bias we found.

**The samples and the result below are synthetic examples.** No person was tested, and their levels are not evidence about any user.

| Home | Result (synthetic sample) |
|---|---|
| ![VoxScreen home page, with an illustrated market scene](docs/screenshots/hero.png) | ![Result for a synthetic sample: 12 of 12 details mentioned, coloured in on the kitchen picture](docs/screenshots/kitchen-result.png) |

## Evidence at a glance

| Question | Answer |
|---|---|
| Data | 497 English transcripts from the DementiaBank Pitt Corpus |
| Result | Out of 100 people with dementia, it flagged about 85. Out of 100 without, it wrongly flagged about 26 (85.2% sensitivity, 73.9% specificity) |
| Kind of test | Internal cross-validation, with no outside validation. The public copy has no speaker IDs, so the same person may be in training and test, and real results could be worse |
| Picture | The transcripts describe the Cookie Theft drawing, not VoxScreen's kitchen |
| Portuguese and Spanish | Experimental, with no low, moderate or high label |
| Users and clinics | None yet |

Details: [evidence page](https://voxscreen.sterra.dev/evidence) · [model card](https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md)

---

## Why it matters

- **Worldwide:** 57 million people were living with dementia in 2021, over 60% of them in low- and middle-income countries, with nearly 10 million new cases every year. These are estimates ([WHO fact sheet, 26 October 2026](https://www.who.int/news-room/fact-sheets/detail/dementia)).
- **Diagnosis:** the median diagnostic rate was 62% in the 17 high-income countries that reported it, and 6% in the 14 low- and middle-income countries that did, in 2024. Only 37 of the 78 countries in that WHO survey could report a rate, and their overall median was 26% ([WHO EB156/36, 11 December 2024](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf), paragraph 23).
- **Brazil:** an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024. This is a model that uses public health system (SUS) prescriptions for Alzheimer's medicines to estimate who was diagnosed; its uncertainty range is 81.5% to 86.4% ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)).
- **Schooling:** among illiterate Brazilians aged 60+ who met dementia criteria, 93.9% had no diagnosis, in a 2015–16 survey ([ELSI-Brazil study, 2026](https://doi.org/10.1002/gps.70219) ([abstract](https://ifp.nyu.edu/2026/journal-article-abstracts/gps-70219/))). The two Brazil figures come from different methods and years, so they should not be compared directly.

### What it could mean for 1,000 older adults

**Hypothetical, not observed.** Assumptions: 100 of the 1,000 have dementia (10%), and the internal English test rates hold in real use (85.2% sensitivity, 73.9% specificity). Nobody has tested that. Counts are rounded.

| | Flagged | Not flagged |
|---|---:|---:|
| 100 with dementia | about 85 | about 15 missed |
| 900 without dementia | about 235 by mistake | about 665 |
| **Total** | **about 320** | **about 680** |

About 1 in 4 flagged people would have dementia, so every flag needs a second check. Not being flagged does not rule dementia out.

### How it compares

| Tool | What the person does | Who runs it | Source: year, people, setting | What the source reports |
|---|---|---|---|---|
| **RUDAS** | Short tasks and questions | Health worker | [2018, Rio de Janeiro](https://www.scielo.br/j/rbp/a/35VyJZ39JDNjBzRXkgM3j7z/?lang=en): 135 people over 60, hospital and research-centre patients and controls | For Alzheimer's dementia, 81.5% sensitivity, 76.1% specificity. With up to 4 years of schooling, 67.7% and 78.9% |
| **Mini-Cog** | Word recall and clock drawing | Health worker | [2009, Rio de Janeiro](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5619223/): 211 older adults with up to 4 years of schooling, outpatient clinic | 60% sensitivity, 65% specificity. The authors advise against it for this group |
| **MoCA-Basic** | Tasks made for people with little schooling | Health worker | [2015, Thailand](https://doi.org/10.1111/jgs.13820): older adults with little or no schooling | For mild impairment, 81% sensitivity, 86% specificity |
| **TELL** | Speech tasks in a web app, in person or by video call | An examiner | [2024 paper on version 2.0](https://karger.com/dem/article/54/2/96/913869/Toolkit-to-Examine-Lifelike-Language-v-2-0): the first version reached over 20 sites in 14 countries ([10 sites in six countries in 2023](https://www.gbhi.org/news-publications/tell-novel-speech-testing-app-insights-brain-health)) | Tasks in English, Spanish, Portuguese, French and Swahili. We found no overall accuracy figure for the toolkit in the parts we read |
| **Novoic** | Story recall on a phone, at home | Self, within a study | [2022, UK](https://doi.org/10.1002/dad2.12366): 133 English speakers recruited through trial registries | AUC 0.85 for mild impairment or mild Alzheimer's |
| **ki:elements** | Word-list and word-naming tasks, by phone or app | Automated, for trials | [2022, Netherlands and Scotland](https://karger.com/dib/article/6/3/107/823131/Validation-of-the-Remote-Automated-ki-e-Speech): memory clinic and research cohort | Its score follows a standard memory test and differs between clinical groups |
| **Winterlight** | Speech tasks | Trial teams | [2023 company announcement](https://cambridgecognition.com/cambridge-cognition-and-winterlight-labs-aquisition/) | Joined Cambridge Cognition, for use in clinical trials |
| **Canary Speech** | At least 40 seconds of speech | Clinician | [2026 registry entry](https://registry.chai.org/canary-speech/canary-speech-vocal-biomarker-model-for-cognitive-): patients aged 50 or older | Decision support for clinicians. No accuracy figure in what we read |
| **Linus Health** | Clock drawing and word recall on a tablet | Clinic | [2023, United States](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1280593): 199 outpatients without a diagnosis | Group comparisons, no accuracy figure |
| **VoxScreen** | Describes one picture, for up to a minute | Self or caregiver | 2026, internal test: 497 English transcripts, no outside data | 85.2% sensitivity, 73.9% specificity |

**Do not rank these numbers.** The people, conditions and settings differ. Being available is also not the same as being proven: none of the sources above shows that the general public can screen themselves unsupervised, and neither does VoxScreen.

Scoring picture descriptions with a simple model is an established research method, as in the [ADReSS challenge](https://arxiv.org/abs/2004.06833). [TELL](https://karger.com/dem/article/54/2/96/913869/Toolkit-to-Examine-Lifelike-Language-v-2-0) already offers speech tasks in Portuguese and at least four other languages, and had reached over 20 sites in 14 countries by 2024, and [Canary Speech](https://registry.chai.org/canary-speech/canary-speech-vocal-biomarker-model-for-cognitive-) gives clinicians decision support from at least 40 seconds of speech. VoxScreen does not claim a new detection method.

What differs is the design. It is made for families, it colours in on the picture what it found in the person's words, and it gives no number when it cannot judge. It also publishes the bias test it fails. Where a trained person is available, RUDAS is the better-proven choice.

---

## How we reach people

**Today:** anyone can open the link on a phone. The instructions are spoken, and the result can be read aloud. The consent choice is written, so a caregiver may need to help.

**Pilot plan (no partner yet).** The steps run in this order, and each one can stop the plan:

| Step | Go only if | If not |
|---|---|---|
| 1. Usability test in Portuguese, 3 to 5 people (February or March 2027) | Each person gives written consent | No test |
| 2. Faculty advisor and one public clinic (UBS) | Both agree | The plan stops here |
| 3. Ethics review | The committee approves | No pilot |
| 4. Workflow pilot, about 5 community health workers and 30 older adults | Steps 1 to 3 are done | Not started |

**Thirty people cannot show accuracy.** The pilot tests whether the steps work. Accuracy in Portuguese needs its own, larger study.

The clinic's own test decides any referral.
- [Pilot protocol](docs/PILOT_PROTOCOL.md): measures, stop rules, costs and who maintains it
- [Usability test kit, in Portuguese](docs/USABILITY_TEST_KIT_PT.md): prepared for a future test

**From the picture to the clinic:**

| Step | Who | What happens |
|---|---|---|
| 1. Open the page | Older adult or caregiver | Instructions are spoken. The consent choice is written, so a caregiver may need to help |
| 2. Describe the picture | Older adult | Designed for up to one minute of speech. If it is too short or off topic, the result is inconclusive, with no number |
| 3. Read the result | Family | A flag means: save the report, try again another day, book a check. A low level does not rule out dementia |
| 4. Decide | The clinic | A health worker asks about memory and daily life and runs their own test. **The score never decides a referral** |

This pathway is for English today. In Portuguese the number is experimental and should not guide any decision. No clinic uses VoxScreen yet, and the follow-up needs clinic time that we have not yet checked is available.

**Sustainability:** scoring runs on the person's device, so the running cost is the website plus an estimated US$0.01 or less per recording for optional cloud transcription. The code is MIT, so a clinic or university could host its own copy. The model weights are for non-commercial use only, under the data terms below.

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

**It is biased against casual English.** In 24 matched pairs with the same scene, it flagged 4 standard descriptions and 19 casual or dialect ones. The median gap was 33.9 points. On held-out pairs a fix cut the median gap by 24%, short of the 30% set in advance, so it did not ship. See the [fairness test](ml/fairness/README.md).

Vox-2, a heavier experimental model, is **not shipped**: see [docs/VOX2_EXPERIMENT.md](docs/VOX2_EXPERIMENT.md).

### How firm these figures are

![What this evidence is, and isn't](docs/figures/evidence-scope.png)

| Question | Answer |
|---|---|
| How was the model chosen? | From **32 candidates** compared on the same data, so part of its lead may be luck |
| How was the threshold chosen? | On the same held-out predictions it is scored on. Chosen on training data only, in a repeated 5×5 check, it gave **85.2% sensitivity and 72.0% specificity** |
| Who would get no result? | **27 of 256** dementia and **4 of 241** control transcripts. An inconclusive result is not reassuring |

### Charts

| 5-Fold OOF ROC Curve & Operating Points | Confusion Matrices (Default vs. High-Sens) |
|---|---|
| ![VoxScreen ROC Curve](docs/figures/roc_curve.png) | ![VoxScreen Confusion Matrices](docs/figures/confusion_matrix.png) |

| Scene-element ablation (+0.0218 AUC) |
|---|
| ![VoxScreen ICU Ablation](docs/figures/icu_ablation.png) |

> See [ml/MODEL_CARD.md](ml/MODEL_CARD.md) for the full feature table separating univariate means from conditional L2 weights (including collinearity sign flips), PPV prevalence cautions, and speaker-ID / cross-lingual limitations.

---

## Architecture & Safety Features

- **Warning-sign level, not a grade:** The 0–100 level comes only from Vox-1 (`voxscreen_model.onnx`). Higher means the wording is closer to the dementia transcripts; it is not a probability of dementia. In English it is labelled low, moderate or high, with the first cut-off at the high-sensitivity threshold (`≥ 0.393`). Acoustic measures (pauses, SNR, pitch, jitter) appear in a separate panel and never change the level.
- **Inconclusive instead of a guess:** No level is shown for unusable audio, fewer than 40 words, fewer than 3 scene elements, unrelated or repetitive speech, an unrecognised language, or speech unlike the training transcripts. The person is asked to record again, and the transcript can be corrected and re-scored.
- **Portuguese and Spanish are experimental:** 10 of the 18 inputs depend on English grammar and are held neutral, leaving 8. The level is shown without a low, moderate or high label, because no threshold has been validated in either language.
- **Explicit LGPD/Privacy Opt-In:** Cloud transcription (`/api/transcribe` via Groq Whisper Large v3 Turbo) is **unchecked by default** and enforced server-side (HTTP 403 without explicit `consent=true`). The consent box covers Groq only. **Browser Speech (no Groq)** sends nothing to Groq, but the browser may send audio to its maker's speech service. If the browser has no speech recognition, the person types the text and the audio stays on the device. Scoring always runs on the device. VoxScreen stores no recordings on a server, but Groq [may log transcription requests for up to 30 days](https://console.groq.com/docs/your-data).
- **Longitudinal Caregiver / UBS Workflow:** Multi-participant profiles in `localStorage`, personal baseline (`Δ` vs. prior real sessions strictly filtered by **same language, same engine mode, and same model version**, currently voxscreen-pitt-onnx-v2.9, excluding demos, inconclusive runs, and sessions from earlier versions), **JSON & CSV export** (with formula-injection escaping), and printable A4 research summary locked to the session's own participant.
- **Two Levels of Detail:** The person sees one scene, one record button and a plain-language result with next steps. A collapsible **Detailed view** holds the speech timeline, pause list, annotated transcript and editor, ICU coverage, all measures, the model card with feature contributions, and longitudinal history with exports. The PDF report always prints in full, whichever section is open.
- **Security Headers & Accessibility:** Full security headers including **Content-Security-Policy** (compatible with Next.js + ONNX WASM + Web Workers), recorded spoken instructions (with Web Speech Synthesis as fallback), large text by default with a toggle, and EN / PT-BR / ES UI (with translated experimental cross-lingual notices for PT/ES).

---

## Local Development & Reproducibility

**This repository and the live site can differ.** The README describes the code checked in here. The live site shows the last deployment, which may be older. Quick check: if [/evidence](https://voxscreen.sterra.dev/evidence) does not say "Hypothetical estimate, not observed", the live site is behind. To see this exact version, run it locally as below.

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
