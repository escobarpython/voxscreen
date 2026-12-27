# VoxScreen

**Explainable, multilingual voice screening for signs of cognitive decline and Alzheimer's disease.**

Built for **HackTheCure 2026** · [**Live Demo →**](https://voxscreen-demo.vercel.app) · [Model Card](ml/MODEL_CARD.md) · [Benchmark data](ml/benchmark.json)

> **Medical disclaimer:** VoxScreen is a non-diagnostic screening and monitoring tool. It does not diagnose Alzheimer's disease, dementia, or any other medical condition, and it does not replace an assessment by a qualified healthcare professional.

VoxScreen turns a short spoken description of a kitchen scene into an interpretable screening result. The task is based on the **Cookie Theft Picture Description Task**, a classic language assessment used in cognitive evaluation. A person looks at the scene and describes what is happening for about 30–60 seconds; VoxScreen analyzes how they speak, which words they choose, and how much meaningful information they convey.

It runs in a web browser without an account and is designed for individuals, caregivers, and community health workers at Brazilian primary care units (UBS).

## Why it matters

- **Health impact:** Early changes in language and cognition are easy to miss. A repeatable, low-cost speech task gives caregivers and primary care teams a consistent way to notice changes and decide when to suggest a professional evaluation.
- **Evidence and feasibility:** The classifier is trained on real clinical transcripts, evaluated with out-of-fold cross-validation, and small enough to run entirely in the browser.
- **Originality:** VoxScreen combines acoustic pauses, lexical patterns, and multilingual semantic content units, and explains each result through per-feature contributions.
- **Execution:** Audio quality checks reject unusable recordings before scoring, and the same workflow covers recording, results, follow-up, and printable reports.
- **Communication:** The interface is available in English, Portuguese, and Spanish, with spoken instructions and adjustable text size for older adults.

## Scientific basis

VoxScreen draws on the work of **Dopke et al. (PUCRS, ERAMIA-RS 2025)**, which studied acoustic and lexical markers in Brazilian Portuguese ([DOI: 10.5753/eramiars.2025.16670](https://doi.org/10.5753/eramiars.2025.16670)).

The deployed model was trained on **497 unique clinical transcripts from the DementiaBank Pitt Corpus**: **256 from people with dementia** and **241 from healthy controls**. The source data contained 498 entries; one exact duplicate was removed before cross-validation. No synthetic data were used for training or evaluation.

The model is an L2-regularized logistic regression over 12 standardized features: nine lexical and fluency features, plus three features derived from semantic Information Content Units (ICUs).

### Evaluation

Metrics are out-of-fold results from **5-fold StratifiedKFold** cross-validation (seed 42), at a decision threshold of 0.50. The AUC confidence interval comes from 2,000 bootstrap samples.

| Model | AUC-ROC (95% CI) | Accuracy | F1 | Sensitivity | Specificity | Brier score ↓ |
|---|---:|---:|---:|---:|---:|---:|
| **Logistic regression (deployed as ONNX)** | **0.8488** (0.8133–0.8824) | **77.1%** | **0.7683** | **73.8%** | **80.5%** | **0.1563** |
| Calibrated LightGBM | 0.8128 (0.7725–0.8491) | 74.3% | 0.7398 | 71.1% | 77.6% | 0.1764 |

Logistic regression was selected because it outperformed calibrated LightGBM on both discrimination and calibration while remaining directly explainable. Its confusion matrix: 189 true positives, 194 true negatives, 47 false positives, and 67 false negatives.

### Ablation: the value of semantic content

| Feature set | Features | AUC-ROC | F1 | Brier score ↓ |
|---|---:|---:|---:|---:|
| Lexical and fluency only | 9 | 0.7855 | 0.6939 | 0.1869 |
| Semantic kitchen-scene ICUs only | 3 | 0.8011 | 0.7265 | 0.1811 |
| **Combined** | **12** | **0.8488** | **0.7683** | **0.1563** |

Adding the ICU features improves AUC-ROC by **+0.0633** over lexical and fluency features alone.

See the **[Model Card](ml/MODEL_CARD.md)** for feature definitions, coefficients, and full evaluation details.

## Architecture

```mermaid
flowchart LR
    A[Describe the kitchen scene] --> B[Browser DSP in a Web Worker]
    B --> C{Audio Quality Gate}
    C -- Unusable audio --> R[Ask to re-record]
    C -- Usable audio --> D{Transcription choice}
    D -- Explicit consent --> E[Groq Whisper via /api/transcribe]
    D -- Local mode --> F[Browser Web Speech API]
    E --> G[Lexical features + 12 ICUs in EN / PT / ES]
    F --> G
    G --> H[Client-side ONNX inference with WASM]
    B --> I[Results and explanations]
    H --> I
    I --> J[Participant history and personal baseline]
    J --> K[Printable A4 report]
```

1. **In-browser audio processing.** A Web Worker normalizes volume, estimates an adaptive noise floor, and measures pauses, speech timing, and prosody. Pauses are normalized per minute, and scoring avoids relying on absolute pitch, which differs across voices.
2. **Audio Quality Gate.** VoxScreen checks duration, signal-to-noise ratio, and clipping. Silence, constant noise, recordings shorter than 10 seconds, and severely clipped audio are rejected before a score is produced.
3. **Transcription with a choice of privacy.**
   - **Cloud Whisper:** only after explicit consent, the recording is sent to the server-side `/api/transcribe` route, which calls Groq Whisper (`whisper-large-v3-turbo`) and returns word timestamps. The prompt asks the model to preserve hesitations and repetitions. The endpoint enforces upload limits, a timeout, and per-IP rate limiting.
   - **100% Local mode:** uses the browser's Web Speech API and does not upload audio to VoxScreen's transcription endpoint. Browser support varies, and some browsers implement Web Speech recognition through their own speech services.
4. **Multilingual semantic analysis.** The app detects **12 Information Content Units** in the kitchen scene in English, Portuguese, and Spanish, such as the children reaching for cookies, the overflowing sink, and spilled milk. It also measures lexical diversity, fillers, and immediate repetitions, and uses Whisper word timestamps to measure pauses between words.
5. **Client-side ONNX inference.** The **698-byte** model runs in the browser through `onnxruntime-web` and WebAssembly, with a deterministic fallback if ONNX Runtime is unavailable. The results show which features contributed to the score.
6. **Longitudinal follow-up.** Caregivers and UBS workers can manage participant profiles and compare each session with that person's baseline (Δ). Demo sessions are excluded from personal baselines. Profiles and session summaries are stored in the browser's local storage.
7. **Shareable report.** A printable A4 report summarizes the session, detected information units, and changes over time, ready to bring to a clinician.

### Privacy

| Data | Where it goes |
|---|---|
| Audio analysis and ONNX inference | In the user's browser |
| Cloud transcription | Sent to Groq through the VoxScreen API only with consent |
| Participant profiles and session history | Browser local storage on the user's device |
| `GROQ_API_KEY` | Server-side environment variable; never exposed to the browser |

## Run locally

Requires Node.js 20.9 or later.

```bash
git clone https://github.com/escobarpython/voxscreen.git
cd voxscreen
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Microphone access requires HTTPS or localhost.

To enable cloud transcription, create `.env.local` in the project root:

```dotenv
GROQ_API_KEY=your_groq_api_key
```

Without this key, you can still use the browser-based local mode and the built-in demos. On Vercel, set `GROQ_API_KEY` as a server-side environment variable for Production and Preview.

### Checks

```bash
npm test        # Run the Vitest test suite
npm run lint    # Run ESLint
npx tsc --noEmit # Type-check
npm run build   # Create a production build
npm run start   # Serve the production build
```

## Reproduce the ML pipeline

The prebuilt model is included in `public/models/`, so you do not need Python to run the app. To retrain it:

- [`ml/features.py`](ml/features.py) extracts the lexical, fluency, and semantic ICU features.
- [`ml/train.py`](ml/train.py) deduplicates the dataset, runs cross-validation and ablations, and writes `ml/benchmark.json`.
- [`ml/export_onnx.py`](ml/export_onnx.py) fits the final model, exports ONNX, verifies numerical parity with scikit-learn, and writes the model metadata.

From the repository root:

```bash
python3 -m venv ml/.venv
source ml/.venv/bin/activate
pip install -r ml/requirements.txt

# Download the DementiaBank Pitt transcript mirror.
# The dataset is not redistributed in this repository.
curl -L -o ml/dementiabank_transcripts.json \
  https://huggingface.co/datasets/MearaHe/dementiabank/resolve/main/Updated_Formatted_Dataset.json

python ml/train.py
python ml/export_onnx.py

# Install the regenerated artifacts into the web app
cp ml/voxscreen_model.onnx ml/model_metadata.json ml/benchmark.json public/models/
```

The dataset is a JSON array of objects with an `input` field (the transcript) and an `output` field (`dementia` or the control label). Set `VOXSCREEN_ML_DIR` to use a different directory for the dataset and generated artifacts.

## Project structure

```text
app/                  Next.js pages and the /api/transcribe route
components/           Screening flow, kitchen scene, results, and history UI
lib/audio/            Audio signal processing and the analysis Web Worker
lib/nlp/              Lexical analysis, timing, and multilingual ICU detection
lib/scoring/          Scoring, ONNX inference, and explanations
lib/history/          Participant profiles and longitudinal sessions
lib/i18n.ts           English, Portuguese, and Spanish translations
public/models/        Deployed ONNX model, metadata, and benchmark
ml/                   Training pipeline, benchmark, and Model Card
tests/                Automated tests
docs/design/          Design system and design documentation
```

## Limitations and next steps

- The model was validated only on **English** transcripts. Portuguese and Spanish support still requires clinical validation and cross-lingual calibration.
- The dataset mirror does not include speaker IDs. Repeated visits by the same participant may therefore make cross-validation slightly optimistic compared with speaker-grouped validation.
- Education, literacy, dialect, hearing, vision, and recording conditions affect picture descriptions.
- Speech recognition can remove hesitations, which reduces the information available to the model.
- VoxScreen needs prospective clinical validation before use in routine care. Future work should prioritize multilingual datasets, speaker-independent evaluation, and studies with caregivers and primary care teams.

## References

1. Dopke et al. (PUCRS). ERAMIA-RS 2025. [https://doi.org/10.5753/eramiars.2025.16670](https://doi.org/10.5753/eramiars.2025.16670)
2. Becker, J. T., Boller, F., Lopez, O. L., Saxton, J., & McGonigle, K. L. (1994). The natural history of Alzheimer's disease: description of study cohort and accuracy of diagnosis. *Archives of Neurology*, 51(6), 585–594.
3. Croisile et al. (1996). Information content units in picture description, as referenced in the [Model Card](ml/MODEL_CARD.md).

The DementiaBank Pitt Corpus is governed by TalkBank / DementiaBank research terms. This repository distributes only the trained model and aggregate evaluation results, not the clinical transcripts.
