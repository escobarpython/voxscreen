# Pilot protocol (proposal)

> **Status: planned. There is no partner, no ethics approval and no start date yet.** This is the plan Pedro Escobar will take to possible partners after the school holidays (February and March 2027).

## Question
Can community health workers complete a one-minute VoxScreen recording with older adults in a public clinic, and do flagged people reach a proper memory check? The pilot tests use and referral. It does **not** measure how accurate VoxScreen is in Portuguese.

## Order of work
**Go or no-go:** consent → usability test → advisor and clinic → ethics approval → workflow pilot. If one step fails, the next does not start.

1. **Usability test, 3 to 5 older adults or caregivers, in Portuguese.** With written consent, using the [usability kit](USABILITY_TEST_KIT_PT.md).
2. **Look for a faculty advisor at PUCRS**, who could also request formal DementiaBank access.
3. **Look for one partner UBS** (public primary care clinic) in Porto Alegre.
4. **Ethics review** through the responsible research ethics committee. Nothing below starts before approval.
5. **Pilot.**

## Design
| | Plan |
|---|---|
| Place | 1 UBS in Porto Alegre |
| People running it | About 5 community health workers, trained for 1 hour |
| Participants | About 30 older adults (60+) who can consent, with a caregiver if they wish |
| Each visit | Consent, spoken instructions, one recording, a brief cognitive test chosen by the clinic, a short interview |
| Who gets a referral | **The clinic's own test and judgement decide.** In Portuguese the VoxScreen number is experimental and must not trigger or block a referral |
| Language model | Vox-1, unchanged during the pilot |

## What we measure
The targets are proposals to agree with the partner.

| Measure | How | Target |
|---|---|---:|
| Completion | Recordings that reach a result or an inconclusive screen ÷ people who started | ≥ 80% (24 of 30) |
| Inconclusive | Inconclusive results ÷ completed recordings | ≤ 25% |
| Time | Minutes from opening the page to the result | Median ≤ 5 |
| Help needed | Visits where the worker had to take over the phone | ≤ 30% |
| Understanding | People who say in their own words that it is not a diagnosis | ≥ 90% |
| Referral recorded | People the clinic decides to refer who leave with a booked visit | ≥ 90% |
| Follow-up | Referred people who attend within 60 days | Reported, no target |
| Distress | People upset by the result | Every case reviewed |

**Thirty people cannot show accuracy**, and these figures are rough. They can show whether a larger study is worth doing, not prove benefit.

## Stop rules
- **Stop a visit** if the person wants to stop, is upset, or seems suddenly confused. Sudden confusion needs urgent care, not a screening tool.
- **Pause the pilot** if two or more people take the result as a diagnosis, if any recording or name leaves the agreed storage, or if VoxScreen changes a clinical decision on its own.
- **Pause after the first 10 visits** in any case, to review problems with the clinic.

## Privacy
- Participant codes only. Names stay with the clinic.
- Cloud transcription is off unless the ethics approval and the consent form allow it. The default is typing or browser speech. Browser speech may use its vendor's service, and the consent form must say so.
- Results stay in the phone's browser until exported. The phone is cleared at the end of each day.

## Cost estimate
Estimates, not quotes.

| Item | Cost |
|---|---:|
| Software | R$ 0 (free app; MIT code; model weights non-commercial) |
| Cloud transcription, if approved | Under US$ 0.01 per recording, under US$ 0.30 for 30 |
| Printing | To be confirmed |
| Health workers' time | About 30 visits plus 5 hours of training in total; agreed with the clinic |
| Phone | The clinic's or Pedro's |

The larger cost of wider use would be **second checks for false alarms**. See the [1,000-person estimate](../README.md#what-it-could-mean-for-1000-older-adults).

## Who maintains it
Pedro Escobar maintains the code, fixes problems during the pilot and publishes the results, good or bad. The scoring runs in the browser, so there is no model server to pay for. The code is MIT and the model weights are for non-commercial use only, so a public clinic or university could keep running it without him.

## What comes after
Accuracy in Portuguese needs its own study: picture descriptions in Brazilian Portuguese from people with and without a clinical diagnosis, with each person kept in one data split, and a threshold set before testing.
