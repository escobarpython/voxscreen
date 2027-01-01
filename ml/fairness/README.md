# Fairness test: informal English

**Finding: Vox-1 scores casual and dialect English as if it carried more warning signs, even when the scene details are the same. This is not fixed.**

## The test
- **24 English pairs and 6 Portuguese pairs.** Each pair describes the same scene twice: once in standard language, once in casual or dialect language. In 18 English pairs the app counts exactly the same details; in the other 6 it counts one fewer in the casual text.
- **12 pairs change only the grammar.** The other 12 retell the same details as casual storytelling.
- **Half were held out** before any fix was designed.
- The texts are synthetic, and no clinical transcript is used.

## Result on the shipped model (v2.9)

| English pairs | Pairs | Median gap | Worst gap | Flagged, standard | Flagged, casual |
|---|---:|---:|---:|---:|---:|
| All | 24 | **33.9 points** | 69.4 | **4** | **19** |
| Held-out half | 12 | 22.5 | 69.4 | 3 | 9 |

In 15 of the 24 pairs, the two versions fell on different sides of the app's threshold.

**What drives it** (average push, in log-odds): shorter words (+0.87), more "he, she, it, they" (+0.53) and more joining words such as "and" (+0.41). These are normal in casual speech, but the model learned them as warning signs.

In Portuguese, where only 8 inputs are active, the mean gap was 5.2 points across 6 pairs. That is too few to draw a conclusion.

## The fix that did not ship
`candidate_fix.py` rewrites informal grammar as standard grammar before scoring, without changing the model. For example, "tryna" becomes "trying to", and a double negative no longer cancels a scene detail. The limits were set in advance.

| Check | Limit | Result | Passed |
|---|---|---|---|
| Held-out median gap | Falls by at least 30% | 22.5 → 17.2, a fall of 24% | **No** |
| AUC on the 497 clinical transcripts | At least 0.870 | 0.8738 (shipped: 0.8741) | Yes |
| Sensitivity and specificity | Within 1.5 points | Unchanged, 85.2% and 73.9% | Yes |

The worst held-out gap also grew, from 69.4 to 72.7, and as many held-out casual texts were flagged as before (9 of 12). So the app keeps the v2.9 scoring.

Counting "mom" and "kids" as "mother" and "children" was also tried. It lowered sensitivity from 85.2% to 84.4%, and was dropped.

## What this means
In English, a raised level in someone who speaks casually or in dialect is weaker evidence than the overall figures suggest. Do not use VoxScreen to compare people who speak differently. A real fix needs training data from such speakers.

## Limits of this test
- One author wrote both versions and both halves. They are not real speakers of these dialects.
- Four casual texts had left out a detail by mistake and were corrected after the first scoring.

## Run it
```bash
python3 ml/fairness/evaluate.py      # no clinical data needed; writes results.json
VOXSCREEN_ML_DIR=/path python3 ml/fairness/check_cv.py   # accuracy check; prints totals only
```
