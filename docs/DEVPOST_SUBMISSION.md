# VoxScreen: Devpost submission

**Submitted by:** Pedro Escobar, 16, Porto Alegre, Brazil
**Lead track:** Disease Detection & Prevention. Also relevant to Healthcare Access & Equity.

## Tagline
Describe a picture out loud, and see whether a proper memory check may be worth it. A research prototype for families.

## Inspiration
In Brazil, where I live, an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024. That is a model based on public health system prescriptions ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)). A separate 2015–16 survey found 93.9% among illiterate people aged 60+ who met dementia criteria ([ELSI-Brazil study, 2026](https://doi.org/10.1002/gps.70219)). The two Brazil figures come from different methods and years, so they should not be compared directly. A family may notice something is wrong and still not know whether to go to the clinic. I'm 16, a programmer from Porto Alegre, and I've done machine learning research at PUCRS. That gap is why I chose this problem.

It is a global one. An estimated 57 million people were living with dementia in 2021, over 60% of them in low- and middle-income countries ([WHO, October 2026](https://www.who.int/news-room/fact-sheets/detail/dementia)). In 2024, only 37 of 78 countries taking part in a WHO survey could report a diagnostic rate. The median was 26%: 62% in 17 high-income countries and 6% in 14 low- and middle-income ones ([WHO EB156/36, December 2024](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf), paragraph 23).

## What it does
You describe a picture of a kitchen out loud. The task is designed to take about a minute; time with real users has not been measured. VoxScreen then shows:
1. **What you mentioned.** Each of the 12 details you named turns to colour in the picture.
2. **A warning-sign level from 0 to 100.**
3. **What to do next.** Who to contact, what to take, and what they may check. It can read the result aloud.

**What the 0–100 number means.** The warning-sign level shows how closely the wording of one description resembles transcripts from people with dementia in an English dataset. It is not a probability, not a diagnosis, and not validated in Portuguese or Spanish.

If a recording is too short, off topic or unusual, it gives no number. A low level does not rule out dementia.

**VoxScreen is an experimental research prototype, not cleared by ANVISA or FDA, and it gives no diagnosis.** It has been tested internally on English transcripts only, with no outside validation. In Portuguese and Spanish the number is experimental, with no low or high verdict. Validating Portuguese is the next step, because that is who I built it for.

**Terms:** free app; MIT code; model weights non-commercial.

**About the demo:** Samples 1 and 2 are synthetic examples. No person was tested, and their levels say nothing about how the tool works for real people.

## What happens after a result
| Step | Who | What happens |
|---|---|---|
| 1. Open the page | Older adult or caregiver | Instructions are spoken. The consent choice is written, so a caregiver may need to help |
| 2. Describe the picture | Older adult | Designed for up to one minute of speech. If it is too short or off topic, the result is inconclusive, with no number |
| 3. Read the result | Family | A flag means: save the report, try again another day, book a check. A low level does not rule out dementia |
| 4. Decide | The clinic | A health worker asks about memory and daily life and runs their own test. **The score never decides a referral** |

This pathway is for English today. In Portuguese the number is experimental and should not guide any decision. No clinic uses VoxScreen yet, and the follow-up needs clinic time that we have not yet checked is available.

![From the picture to the clinic, in four steps](https://raw.githubusercontent.com/escobarpython/voxscreen/main/docs/figures/decision-pathway.png)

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

### What it could mean for 1,000 older adults
**Hypothetical, not observed.** Assumptions: 100 of the 1,000 have dementia (10%), and the internal English test rates hold in real use (85.2% sensitivity, 73.9% specificity). Nobody has tested that. Counts are rounded.

| | Flagged | Not flagged |
|---|---:|---:|
| 100 with dementia | about 85 | about 15 missed |
| 900 without dementia | about 235 by mistake | about 665 |
| **Total** | **about 320** | **about 680** |

About 1 in 4 flagged people would have dementia, so every flag needs a second check, and a low level never closes the question.

### How firm these figures are
| Question | Answer |
|---|---|
| How was the model chosen? | From **32 candidates** compared on the same data, so part of its lead may be luck |
| How was the threshold chosen? | On the same held-out predictions it is scored on. Chosen on training data only, in a repeated 5×5 check, it gave **85.2% sensitivity and 72.0% specificity** |
| Who would get no result? | **27 of 256** dementia and **4 of 241** control transcripts. An inconclusive result is not reassuring |

![What this evidence is, and isn't](https://raw.githubusercontent.com/escobarpython/voxscreen/main/docs/figures/evidence-scope.png)

## How I built it
- **Model:** logistic regression on 18 measures of wording, grammar and scene content, trained on a public copy of the DementiaBank Pitt Corpus.
- **App:** Next.js and TypeScript. The level is calculated in the browser.
- **Voice:** instructions and results use a synthetic voice, Kokoro-82M.
- **Checks:** automated tests confirm that the Python and browser versions give the same scores.

**Where the audio goes:**

| How speech becomes text | Does audio leave the device? |
|---|---|
| Typed by hand, when the browser has no speech recognition | No |
| Browser speech | It may. Some browsers use their maker's speech service, and the app's consent box does not cover that |
| Groq, a cloud service | Yes, only if the person ticks the consent box |

## Challenges
**I found a bias and could not fix it in time.** I wrote 24 synthetic matched pairs of English descriptions of the same scene, one standard and one casual or dialect. VoxScreen flagged 4 of 24 standard descriptions and 19 of 24 casual ones, with a median gap of 33.9 points. I tried a fix that kept the same model. On the 12 pairs held out for testing, it cut the median gap by 24% (22.5 to 17.2 points). I had required 30% in advance, so **it is not in the app**. The data, test and failed result are public.

## Accomplishments
- A result a family can see, hear and act on.
- A tool that can refuse to give a number.
- A public bias test that my own model fails.

## What I learned
Good average accuracy can hide unfair errors. Most flags are false alarms when a condition is uncommon, so the next step matters as much as the score.

## How it compares
Scoring picture descriptions with a simple model is an established research method, as in the [ADReSS challenge](https://arxiv.org/abs/2004.06833). [TELL](https://karger.com/dem/article/54/2/96/913869/Toolkit-to-Examine-Lifelike-Language-v-2-0) already offers speech tasks in Portuguese and at least four other languages, and had reached over 20 sites in 14 countries by 2024, and [Canary Speech](https://registry.chai.org/canary-speech/canary-speech-vocal-biomarker-model-for-cognitive-) gives clinicians decision support from at least 40 seconds of speech. VoxScreen does not claim a new detection method.

What differs is the design. It is made for families, it colours in on the picture what it found in the person's words, and it gives no number when it cannot judge. It also publishes the bias test it fails. Where a trained person is available, RUDAS is the better-proven choice.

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

## What's next
All of this is planned. No partner has agreed yet.
The steps run in this order, and each one can stop the plan.

| Step | Go only if | If not |
|---|---|---|
| 1. Usability test in Portuguese, 3 to 5 people (February or March 2027) | Each person gives written consent | No test |
| 2. Faculty advisor and one public clinic (UBS) | Both agree | The plan stops here |
| 3. Ethics review | The committee approves | No pilot |
| 4. Workflow pilot, about 5 community health workers and 30 older adults | Steps 1 to 3 are done | Not started |

**Thirty people cannot show accuracy.** The pilot tests whether the steps work. Accuracy in Portuguese needs its own, larger study.

After that: a model that does not penalise casual speech.

**Sustainability:** scoring runs in the browser, so there is no model server to pay for. Cloud transcription is estimated at under US$0.01 per recording. The code is MIT. DementiaBank is CC BY-NC-SA, so the model weights are for non-commercial use.

## Built with
Next.js, React, TypeScript, Tailwind CSS, ONNX Runtime Web, Python, scikit-learn, Groq Whisper (optional), Kokoro-82M, Vitest, Vercel

## Links
- App: https://voxscreen.sterra.dev
- Code: https://github.com/escobarpython/voxscreen
- Evidence and limits: https://voxscreen.sterra.dev/evidence
- Model card: https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md
