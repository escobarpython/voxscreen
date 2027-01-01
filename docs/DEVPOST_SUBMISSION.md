# VoxScreen: Devpost submission, HackTheCure 2026

**Submitted by:** Pedro Escobar, 16, Porto Alegre, Brazil
**Tracks:** Disease Detection & Prevention (core) · Healthcare Access & Equity

## Project title
VoxScreen

## Tagline
Describe a picture for one minute and see whether a fuller memory check may be worth it. A free first step, not a diagnosis.

---

## Inspiration

[PEDRO: add your real personal reason here, if any]

In Brazil, an estimated 84.3% of people aged 60+ with dementia had no diagnosis in 2024 ([Age and Ageing, 2026](https://doi.org/10.1093/ageing/afag163)). Among illiterate older adults with dementia it was 93.9%, in 2015–16 data ([ELSI-Brazil study abstract, 2026](https://ifp.nyu.edu/2026/journal-article-abstracts/gps-70219/)).

The gap is global. In 2021, 57 million people were living with dementia, over 60% of them in low- and middle-income countries ([WHO](https://www.who.int/news-room/fact-sheets/detail/dementia)). The median diagnostic rate was 62% in the 17 high-income countries that reported it, and 6% in the 14 low- and middle-income countries that did ([WHO EB156/36](https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf)).

Good short memory tests exist, but someone has to give and score them. I wanted something a family or a community health worker could open before that, on a phone.

## What it does

VoxScreen adds a 60-second first step before a clinician's assessment. You describe a kitchen picture out loud, and it shows:

1. **How many of 12 details you mentioned,** coloured in on the picture.
2. **An attention level from 0 to 100.** It counts warning signs. It is not the chance of having dementia, and a low level does not rule dementia out.
3. **What to do next,** with a PDF research summary to take to a clinic.

If the recording is too short, noisy or off-topic, it says "inconclusive" instead of guessing.

**Language:** it is validated in English today, in internal tests only. Portuguese runs as an experimental reading, with no low, moderate or high label. Validating Portuguese is the next step, because that's who I built it for. Spanish is experimental too.

**Reading:** the instructions are spoken. The result is written, so a caregiver can help with it.

**Privacy:** scoring runs on your device, and VoxScreen stores no recordings on a server. Audio goes to Groq for transcription only if you agree, and Groq [may log requests for up to 30 days](https://console.groq.com/docs/your-data). You can also type, or use the browser's own speech recognition, which may use its maker's service.

**Status:** an experimental research prototype, not cleared by ANVISA or the FDA. It has no users, clinic partner or pilot yet.

## Who it could help, and by how much

**This is an estimate, not a result.** Screen 1,000 older adults, 100 of them with dementia, and assume my English test rates hold in real use. That has not been tested.

| | Flagged | Not flagged |
|---|---:|---:|
| 100 with dementia | about 85 | about 15 missed |
| 900 without dementia | about 235 by mistake | about 665 |

About 320 people would need a second check instead of 1,000. About 1 in 4 of them would have dementia. That false-alarm cost is why every flag needs a proper memory test.

## How it compares

| Tool | What it does | Clinically validated? | Who runs it |
|---|---|---|---|
| **Mini-Cog** | 3-word recall and clock drawing, about 3 minutes | Yes | A person gives and scores it |
| **RUDAS** | Six tasks, about 10 minutes, free, designed to reduce the effect of schooling. [Tested in Brazil](https://www.scielo.br/j/rbp/a/35VyJZ39JDNjBzRXkgM3j7z/?lang=en) | Yes | A trained person |
| **MoCA-Basic** | Made for people with little schooling, about 15 minutes | Yes | A trained person |
| **[TELL](https://pmc.ncbi.nlm.nih.gov/articles/PMC11200269)** | Academic speech-testing app, in English, Spanish and Portuguese | Research | Researchers and clinicians |
| **Winterlight, ki:elements, Novoic, Canary Speech** | Commercial speech analysis | Company and research studies | Clinical trials and health providers |
| **[Linus Health](https://link.springer.com/article/10.1186/s13195-023-01367-7)** | Mainly digital clock drawing, word recall and a questionnaire, on a tablet | Yes | Clinics |
| **VoxScreen** | 60-second picture description in a browser, free, open code | **Internal English test only** | A family member or health worker |

Using picture descriptions to detect dementia is an established research method, as in the [ADReSS challenge](https://arxiv.org/abs/2004.06833). I didn't invent it. What I added is a free, open tool that a family can open on a phone, that shows what it heard on the picture, refuses to guess, and publishes its own failures. Where a trained person is available, RUDAS or Mini-Cog is the better-proven choice.

## How I built it

- **Model:** Vox-1 is a small, explainable model with 18 measures of scene details, wording and grammar. I trained it on 497 English transcripts from the DementiaBank Pitt Corpus.
- **Results in 5-fold cross-validation:** out of 100 people with dementia it flagged about 85 (sensitivity 85.2%). Out of 100 without, it wrongly flagged about 26 (specificity 73.9%). AUC 0.874, 95% CI 0.843–0.904.
- **App:** Next.js, React and TypeScript. The model runs in the browser. Sound quality, pauses and pitch are measured on the device and never change the level.
- **Tests:** automated tests check that the app and the Python training code give the same levels.
- **Access:** large text, high contrast, spoken instructions, and English, Portuguese and Spanish.

## Challenges, and what is still wrong

1. **Casual English is penalised.** I compared 24 pairs of descriptions with the same details, one in standard English and one in casual or dialect English. The casual ones scored 31 points higher on average. New rules for reading dialect grammar cut that to 28 without changing accuracy, but most of the bias remains. [The full test is public](https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md).
2. **Only internal validation.** The public copy of the data has no speaker IDs, so the same person may be in training and test. Real performance may be lower.
3. **False alarms.** Where 5–10% of people have dementia, only an estimated 14.6–26.6% of flags would be correct.
4. **Short answers are weaker.** With transcripts cut to 60 words, specificity fell to 44%.
5. **Data terms.** I trained on a public mirror of DementiaBank. DementiaBank is shared under CC BY-NC-SA, for non-commercial use, and the model inherits that. The code is MIT.

## Accomplishments I'm proud of

- A working app that goes from a spoken description to a clear result and a next step.
- A result that shows people what they said instead of a frightening percentage.
- Testing my own tool for bias, and publishing the result even though most of it is not fixed.

## What I learned

- Knowing when not to give a score matters as much as the score.
- A tool built for people with little schooling can still penalise how they speak. You have to test for that.

## What's next

1. **A small consented usability test** in Portuguese with older adults and caregivers.
2. **A faculty advisor,** who could request formal DementiaBank access so I can test with each speaker kept separate.
3. **A pilot, which is a plan with no partner yet:** one public clinic (UBS) in Porto Alegre, about 5 community health workers and about 30 older adults, after ethics approval. I'd measure ease of use, completed screenings and referrals, not accuracy.
4. **Validation in Portuguese,** and training data that includes informal speech.

A heavier experimental model, Vox-2, scored better offline but penalised casual speech even more, so I did not ship it.

## Built with
Next.js · React · TypeScript · Tailwind CSS · ONNX Runtime Web · Python · scikit-learn · Groq Whisper · Kokoro-82M · Vitest · Vercel

## Links
- **Live app:** https://voxscreen.sterra.dev
- **Code:** https://github.com/escobarpython/voxscreen
- **Model card:** https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md
