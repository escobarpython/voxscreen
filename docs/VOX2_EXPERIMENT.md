# Vox-2 experiment (not shipped)

**The app does not use Vox-2.** It runs Vox-1 ([model card](../ml/MODEL_CARD.md)). This page summarises an offline experiment from 30 December 2026.

**Question:** would adding language-model features to Vox-1 separate the 497 English Pitt transcripts better?

| Model, same cleaned text and folds | AUC, 10×5 cross-validation (95% CI) | Sensitivity / specificity |
|---|---:|---:|
| Vox-1 features | 0.864 [0.830, 0.894] | 85% / 69% |
| Vox-1 + MiniLM sentence embeddings | 0.909 [0.884, 0.932] | 85% / 77% |
| Vox-1 + six embedding models | 0.925 [0.903, 0.944] | 85% / 81% |
| Vox-1 + word pairs + MiniLM | 0.927 [0.904, 0.946] | 85% / 83% |

## Why it is not shipped

- **It treats casual English as a symptom.** The best browser-sized model flagged all 6 casual synthetic samples and none of the 6 standard ones.
- **It does not work in Portuguese or Spanish.** It flagged all 12 healthy-style samples in each language.
- **The data has no speaker IDs,** so the same person may be in training and test, and every figure may be too high.
- **Its lead is thin.** With every suspicious cue removed from the text, the best browser-sized model scored 0.903 [0.876, 0.927].
- **It is heavier and harder to explain:** about 23 MB to download, against under 1 KB for Vox-1.
- **Data terms:** the word-pair table is derived from restricted transcripts, so publishing it needs permission.

## What it would need first

Speaker IDs through formal DementiaBank access, an independent dataset, real recordings of this app's drawing that include casual speakers, and tests on low-cost phones.
