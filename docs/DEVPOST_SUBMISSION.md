# VoxScreen: Devpost submission

> **Pedro, before pasting:** read the rules on prior work, AI tools and tracks. Complete the two `[PEDRO: ...]` notes. Enter the lead track, **Disease Detection & Prevention**, unless the rules allow two.

## Tagline
One minute of speech, to help a family decide whether a proper memory check is worth it.

## Inspiration
[PEDRO: add your real personal reason here, if any. Otherwise delete this line.]

In 2021, 57 million people were living with dementia, over 60% of them in low- and middle-income countries ([WHO](https://www.who.int/news-room/fact-sheets/detail/dementia)). Few are diagnosed: the median rate was 62% in 17 high-income countries that reported, and 6% in 14 low- and middle-income ones ([WHO EB156/36](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf)).

In Brazil, where I live, an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024. In the North, Northeast and Central-West it was 93.0% ([Age and Ageing](https://academic.oup.com/ageing/article-abstract/55/6/afag163/8703145)). A family may notice something is wrong and still not know whether to go to the clinic.

## What it does
You describe a picture of a kitchen out loud for one minute. VoxScreen then shows:
1. **What you mentioned.** Each of the 12 details you named turns to colour in the picture.
2. **A warning-sign level from 0 to 100.** It is not the chance of having dementia.
3. **What to do next.** Who to contact, what to take, and what they may check. It can read the result aloud.

If a recording is too short, off topic or unusual, it gives no number. A low level does not rule out dementia.

**VoxScreen is an experimental research prototype, not cleared by ANVISA or FDA, and it gives no diagnosis.** It has been tested on English transcripts only. In Portuguese and Spanish the number is experimental, with no low or high verdict. Validating Portuguese is the next step, because that is who I built it for.

## How well it works
On 497 English transcripts, in cross-validation:
- Out of 100 people **with** dementia, it flagged about **85**.
- Out of 100 people **without** dementia, it wrongly flagged about **26**.

**Estimate for 1,000 older adults, 100 of them with dementia:** 320 flagged (85 correct, 235 false alarms), 15 missed, and 680 not flagged. So every flag needs a second check. This assumes the English rates hold in real use, which is untested.

## How I built it
- **Model:** logistic regression on 18 measures of wording, grammar and scene content, trained on a public copy of the DementiaBank Pitt Corpus.
- **App:** Next.js and TypeScript. The level is calculated in the browser.
- **Transcription:** typed, browser speech, or Groq's cloud service only with consent.
- **Voice:** instructions and results use a synthetic voice, Kokoro-82M.
- **Checks:** automated tests confirm that the Python and browser versions give the same scores.

[PEDRO: describe in your own words which AI tools you used and for what, as the rules require.]

## Challenges
**I found a bias and could not fix it in time.** I wrote 24 pairs of English descriptions of the same scene, one standard and one casual or dialect. VoxScreen flagged 4 of 24 standard descriptions and 19 of 24 casual ones. I tried a fix that kept the same model. It cut the median gap on held-out pairs by 24%, but I had required 30%, so I did not ship it. The data, test and failed result are public.

**The data has limits.** It has no speaker IDs, so the same person may be in both training and test, and the real figures may be worse.

## Accomplishments
- A result a family can see, hear and act on.
- A tool that can refuse to give a number.
- A public bias test that my own model fails.

## What I learned
Good average accuracy can hide unfair errors. Most flags are false alarms when a condition is uncommon, so the next step matters as much as the score.

## How it compares
Picture description with a simple classifier is an established method, used by the [ADReSS challenge](https://arxiv.org/abs/2004.06833) since 2020. I do not claim to be first.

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

## What's next
All of this is planned. No partner has agreed yet.
1. **February or March 2027:** a usability test in Portuguese with 3 to 5 older adults or caregivers, with consent.
2. **Then:** look for a PUCRS faculty advisor, who could also request formal DementiaBank access, and for one public clinic (UBS).
3. **After ethics approval:** a small pilot with about 5 community health workers and 30 older adults. It would measure completion, time, help needed, referrals and follow-up.
4. **Accuracy in Portuguese**, in a separate study, and a model that does not penalise casual speech.

**Sustainability:** scoring runs in the browser, so there is no model server to pay for. Cloud transcription costs under US$ 0.01 per recording. The code is MIT. DementiaBank is CC BY-NC-SA, so the model weights are for non-commercial use.

## Built with
Next.js, React, TypeScript, Tailwind CSS, ONNX Runtime Web, Python, scikit-learn, Groq Whisper (optional), Kokoro-82M, Vitest, Vercel

## Links
- App: https://voxscreen.sterra.dev
- Code: https://github.com/escobarpython/voxscreen
- Evidence and limits: https://voxscreen.sterra.dev/evidence
- Model card: https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md
