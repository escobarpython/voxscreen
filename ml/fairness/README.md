# Fairness test: informal speech

Do two people who mention the same details get the same level if one speaks casually? Not yet. Results and limits are in [section 7 of the model card](../MODEL_CARD.md).

- `build_pairs.py` writes `informal_pairs.json`: 24 English and 6 Portuguese pairs, all synthetic.
- `evaluate.py` scores them with the shipped weights, before and after the informal-English rules, and writes `results.json`.
- `tests/fairness.test.ts` checks that the app gives the same levels as Python.

```bash
python3 ml/fairness/build_pairs.py
python3 ml/fairness/evaluate.py   # needs no clinical data
```
