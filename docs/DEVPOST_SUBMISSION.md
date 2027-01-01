# VoxScreen: Devpost submission

**Submitted by:** Pedro Escobar, 16, Porto Alegre, Brazil
**Lead track:** Disease Detection & Prevention. Also relevant to Healthcare Access & Equity.

## Tagline
Describe a picture out loud for a minute, and know whether it's time for a memory check.

## Inspiration
57 million people live with dementia ([WHO](https://www.who.int/news-room/fact-sheets/detail/dementia)). In Brazil, where I live, an estimated 84.3% of older people with dementia had no diagnosis in 2024 ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)). Among older adults who can't read, a national survey found 93.9% ([ELSI-Brazil study, 2026](https://doi.org/10.1002/gps.70219)).

Families notice that something is wrong, and they don't know what to do next. I'm 16, a programmer from Porto Alegre, and I've done machine learning research at PUCRS. So I built the first step.

## What it does
You describe a picture of a kitchen out loud, for up to a minute. VoxScreen then gives you:
1. **What you mentioned.** Each of the 12 details you named lights up in colour.
2. **A warning-sign level from 0 to 100.** It shows how closely the wording resembles descriptions by people with dementia.
3. **What to do next.** Who to contact, what to take, and what they may check. It can read the result aloud.

It's free, runs in a phone's browser with nothing to install, and comes in English, Portuguese and Spanish. It's a screening aid, not a diagnosis: it adds a 60-second first step before a clinician.

## From the picture to the clinic
| Step | Who | What happens |
|---|---|---|
| 1. Open the page | Older adult or caregiver | Nothing to install. The instructions are spoken |
| 2. Describe the picture | Older adult | Up to one minute of speech |
| 3. See the result | Family | What was mentioned, a warning-sign level, and the next step. The page can read it aloud |
| 4. Go to the clinic | Health worker | Gets the transcript and PDF summary, and runs their own memory test |

![From the picture to the clinic, in four steps](https://raw.githubusercontent.com/escobarpython/voxscreen/main/docs/figures/decision-pathway.png)

## How well it works
| | |
|---|---|
| **Accuracy** | It caught 85 of every 100 dementia cases in testing: 85.2% sensitivity, 73.9% specificity, AUC 0.874 |
| **Tested on** | 497 English transcripts from the DementiaBank Pitt Corpus, with 5-fold cross-validation |
| **Model** | Vox-1: 18 measures of wording, grammar and scene content, scored on the person's device |
| **Languages** | English, with low, moderate and high levels. Portuguese and Spanish with an experimental level; validating Portuguese is the next step |

[The science](https://voxscreen.sterra.dev/evidence) · [Model card](https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md)

## How I built it
- **Model:** Vox-1, a logistic regression trained on the DementiaBank Pitt Corpus. Small enough to run inside the browser, and every result shows what shaped it.
- **App:** Next.js and TypeScript, with ONNX Runtime Web for scoring on the device.
- **Voice:** spoken instructions and results, generated with Kokoro-82M.
- **Privacy:** audio goes to Groq for transcription only if the person ticks the consent box. Browser speech recognition and typing are also available; some browsers use their maker's speech service.
- **Checks:** automated tests confirm that the app scores exactly like the trained model.

## Challenges
Making it fair to record at home. Early versions marked fluent recordings as noisy, so I rebuilt the sound check. And when a recording is too short or off topic, VoxScreen now asks for a new one instead of guessing a number.

## Accomplishments
- A result a family can see, hear and act on.
- A model that runs on the person's own device.
- One experience in three languages.

## What I learned
A score alone doesn't help anyone. What helps is the next step: who to call, what to bring, what to say.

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

## What's next
1. **Usability test** in Portuguese with older adults and caregivers, in February or March 2027.
2. **Research advisor** at PUCRS, to lead the Portuguese validation.
3. **Clinic pilot** in a public clinic (UBS) in Porto Alegre, with about 5 community health workers and 30 older adults.

**Sustainability:** Scoring runs on the person's device, so there is no model server to pay for. Optional cloud transcription costs an estimated US$0.01 or less per recording. The app is free, the code is MIT, and the model weights are for non-commercial use.

## Built with
Next.js, React, TypeScript, Tailwind CSS, ONNX Runtime Web, Python, scikit-learn, Groq Whisper (optional), Kokoro-82M, Vitest, Vercel

## Links
- App: https://voxscreen.sterra.dev
- The science: https://voxscreen.sterra.dev/evidence
- Code: https://github.com/escobarpython/voxscreen
- Model card: https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md
