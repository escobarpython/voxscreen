# VoxScreen v2: recording and results (`/screen`)

Tokens and components are in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Types named here (`AnalysisResult`, `Pause`, `Word`…) are defined in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), section 4.

The recording layout, the dial, the visualizer, the ring-to-line movement, the results page, the history and the printed report were all rendered as prototypes at 1440 and 390 px. The result renders used real output of the analysis code for sample 2 in Portuguese.

## 1. States

One screen, one state machine. v1 kept this in many separate `useState` calls, which allowed impossible combinations. The tested code is `useScreening.ts` in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), Appendix J.

```
            ┌────────── sample 1 or 2 ───────────────┐
            │                                        ▼
 idle ── record ──► asking ── allowed ──► recording ──► analyzing ──► result
  ▲                   │                      │             │            ▲
  │             refused, or               60 s, stop    too little      │
  │             no microphone             or unplugged  speech, or      │
  │                   ▼                                 no text         │
  ├─────── idle with a problem                             ▼            │
  │                                             tooShort, needsText ────┤
  │                                                                     │
  └──────────────────────────── new screening ◄─────────────────────────┘
```

| State | On screen | Main action |
|---|---|---|
| `idle` | Scene, empty dial, help, samples | Começar gravação |
| `asking` | Same. Button busy: "Aguardando o microfone…" | |
| `recording` | Focus mode: scene, dial, live pill, visualizer | Parar e analisar |
| `analyzing` | Scene, full dial, four real steps | |
| `tooShort` | One sentence and two buttons, section 5 | Tentar de novo |
| `needsText` | Text area, two ways to continue | Analisar com o texto |
| `result` | Results replace the recorder | Nova triagem |
| `idle` with a problem | Same as `idle` plus a status line, section 9 | Tentar de novo |

`/screen#sample-1` and `/screen#sample-2` start that sample once, on arrival. Remove the hash afterwards with `history.replaceState`, so a reload does not save the session twice.

## 2. Idle

### 1440 × 900 (measured)

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ~-~ VoxScreen                          Como funciona  Histórico  ( PT EN ES )  │ 80
│ Olhe a cena e conte em voz alta o que está acontecendo.               44 px    │
│ ┌──────────────────────────────────────────────┐   ┌────────────────────────┐ │ y=160
│ │                                              │   │      . · ' ' · .       │ │
│ │                                              │   │    :             :     │ │
│ │            kitchen scene, 4:3                │   │    :     1:00    :     │ │ 244 px
│ │            778 × 584 px in an                │   │     .  um minuto .     │ │
│ │            alabaster plate                   │   │       '         '      │ │
│ │                                              │   │ (● Começar gravação  ) │ │ 68 px, ends y=491
│ │                                              │   │ Fale do seu jeito…     │ │
│ │                                              │   │ (━●) Transcrição       │ │ 48 px
│ │                                              │   │      automática        │ │
│ │                                         [⤢]  │   │ O áudio vai a ser…      │ │
│ └──────────────────────────────────────────────┘   │ ────────────────────── │ │
│                                                    │ Sem microfone? …       │ │
│                                                    │ ( ≈≈≈  Fala fluente  ) │ │ 64 px
│                                                    │ ( ≈━≈  Muitas pausas ) │ │ 64 px, ends y=878
│                       800 px                  48   └────────── 432 px ──────┘ │
└───────────────────────────────────────────────────────────────────────────────┘
```

- Grid: `grid-template-columns: minmax(0, 800fr) minmax(0, 432fr); gap: 48px`. The plate needs `align-self: start`, otherwise it stretches to the height of the panel (seen in the prototype).
- Plate: alabaster, hairline, 10 px padding, `shadow-plate`.
- Below the fold: ethics note, then history.

**Low windows** (`min-width: 1024px` and `max-height: 859px`, most laptops). Header 72 px, dial 180 px without its label, number 40 px, record button 64 px, sample buttons 52 px, spaces about a third smaller. Measured in the three languages: the last sample ends at y = 722 on 1366 × 768 and at y = 733 at most on 1280 × 800. Scene, record button and both samples are visible together.

### 390 × 844 (measured)

```
┌──────────────────────────────┐
│ ~-~ VoxScreen  (PT EN ES)  ≡ │ 72
│ Olhe a cena e conte em voz   │ 30 px, 2 lines
│ alta o que está acontecendo. │
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│▓▓▓▓ scene, edge to edge ▓▓▓▓▓│ 390 × 292
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓[⤢]▓│
│ (   ● Começar gravação     ) │ ends at y=547
│ Fale do seu jeito, sem       │
│ pressa. Dá para parar…       │
│ (━●) Transcrição automática  │
│ O áudio vai a serviços…    │ ends at y=716
│ ──────────────────────────── │
│ Sem microfone? Veja uma      │
│ ( ≈≈≈  Fala fluente        ) │ cut by the lower edge: it invites scrolling
│ ( ≈━≈  Muitas pausas e…    ) │
└──────────────────────────────┘
```

The scene uses `margin-inline: calc(var(--gutter) * -1)`. The dial is hidden while idle on phones: the scene and the button matter more.

### Automatic transcription

A real switch, because v1 promised that the recording stays on the device and then sent it to a service.

- `role="switch"`, on by default, as in v1. Saved in `localStorage["voxscreen-transcribe"] = "off"`.
- **On:** the audio goes to `/api/transcribe`, and the browser's own speech recognition runs as a reserve. These can be two different companies, so the text says "services".
- **Off:** no upload and no speech recognition. After the recording the result opens at once as a partial index, "só a voz" (section 5).
- The sentence under it says exactly this. Nobody has to open a policy page to learn it.

### Enlarge the scene

A 48 px button with the expand icon, at the lower right of the scene. Label: "Ampliar a cena". It opens a `<dialog>` with the scene as large as the window allows. On a phone held upright the scene is 78% of the window height and scrolls sideways, starting on the children (tested at 390 × 844). The button stays available while recording, and recording continues.

### Sample buttons

64 px high pill, 72 × 26 px drawing of the thread, name in 18 px / 600. They stay in the results as "Ver a outra amostra", so a judge can compare both in one click.

## 3. Recording

### What changes

Pressing record starts focus mode:

- Header links, samples and help text disappear in 120 ms. The language switch is disabled with the note "Gravando em português", because the transcription language is already fixed.
- Desktop: under the dial come the live pill, the visualizer (432 × 112 px) and the stop button.
- Phone (measured): the headline disappears and the scene moves up. Below it, dial (140 px) on the left, live pill and visualizer (76 px high) on the right, stop button below. The stop button ends at y = 624, so scene, dial and button are visible together even with the browser bars.
- The pointer cursor and the page never move on their own.

```
Phone, recording
│▓▓▓▓▓▓▓▓▓▓▓▓ scene ▓▓▓▓▓▓▓▓▓▓▓│ 72 to 364
│   .·''·.     (● AO VIVO · REC)│
│  :  0:38 :   ≈≈≈≈───≈≈≈───●   │
│   '.  .'     ▁▂▅▃▇▅▃▂▁▁▁      │
│ (   ■ Parar e analisar     ) │ 68 px
```

### Neutral while speaking

During recording, silence is drawn in `ink-3` and the thread simply goes thin. **No amber, no crimson, no counters of pauses, no "speak up" messages.** Feedback about pauses would change the speech being measured and would worry the person. The colours arrive with the results.

### 3.1 Dial

Canvas, `drawDial()`, source in Appendix A.

| | Desktop | Low window | Phone |
|---|---|---|---|
| Canvas | 244 px | 180 px | 140 px |
| Inner radius | 92 px | 68 px | 52 px |
| Tick length, silence to loudest | 5 to 26 px | 4 to 19 px | 3 to 15 px |
| Ticks | 180, one per 0.33 s | 120, one per 0.5 s | 90, one per 0.67 s |
| Number in the centre | 52 px / 600 sans, tabular | 40 px / 600 | 30 px / 600 |
| Label under it | "um minuto", then "restantes", 17 px | hidden | hidden |

- An arc of 324° with the gap at the bottom. **0 s is at the lower left, time runs clockwise, 60 s is at the lower right.** This start is required: a ring that starts at twelve o'clock would open into a line with time reversed.
- More ticks than this blend into a solid ring. That was visible in the first render with 240.
- Past ticks: length from the average level in that slice, `voice` when there is speech, `ink-3` when silent. Future ticks: `tick` colour, every five seconds 1.6 times longer.
- A terracotta dot, radius 4.5 px, runs 9 px inside the ring.
- The number counts down in whole seconds. Time comes from `performance.now()`, not from counting intervals.

### 3.2 Visualizer

One canvas with two layers, `drawVisualizer()`, source in Appendix A. Dial and visualizer together cost about 0.3 ms of drawing code per frame (measured).

**Back layer, spectrum bars**

- 48 bars on desktop, 28 on phones, 3 px apart, rounded tops, `voice` at 20% opacity, growing from the bottom.
- Bar `i` of `n` is centred on `80 · 50^(i / (n − 1))` Hz: 80 Hz to 4 kHz on a logarithmic scale, where speech lives.
- `AnalyserNode` with `fftSize = 2048`, `smoothingTimeConstant = 0`, `minDecibels = −90`, `maxDecibels = −25`. Take the loudest bin inside the band. When a low band is narrower than one bin, interpolate between the two nearest.
- Smoothing that does not depend on frame rate: `value += (target − value) · (1 − exp(−dt / τ))`, with τ = 30 ms rising and 160 ms falling.

**Front layer, thread**

- The last 4 s, newest at the right, ending in a terracotta dot 14 px from the edge.
- Five strands at −1, −0.5, 0, 0.5 and 1 times the level. Silence pulls them into one line.
- Level: RMS of `getFloatTimeDomainData`, divided by a running peak that decays over 8 s and never falls below 0.02. Below the gate, `max(0.008, 2 × noise floor)`, the level is 0.
- Store the level every 20 ms in a ring buffer of 200 values. Drawing uses the exact time, so movement is smooth at any frame rate.

Both layers run in `useCanvasLoop`. Recording itself never depends on drawing: if the tab is hidden, audio continues and the drawing catches up.

### 3.3 Live pill

"AO VIVO · REC", "LIVE · REC", "EN VIVO · REC". One line, `white-space: nowrap`. A longer label wrapped on phones.

### 3.4 Stop

Ink-filled button with a square icon: "Parar e analisar". Space and Enter work, focus moves to it when recording starts. At 60 s recording stops by itself, as in v1.

### 3.5 Announcements

A visually hidden `role="status"` region: "Gravando. Você tem até 60 segundos." at the start, "Faltam 30 segundos.", "Faltam 10 segundos.", "Gravação concluída. Analisando." The visible countdown is `aria-hidden`.

### 3.6 Behind the scenes

The tested code is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), Appendix I. It does this:

- Keep the v1 MIME order: `audio/webm;codecs=opus`, `audio/webm`, `audio/mp4`, `audio/ogg;codecs=opus`.
- Create one `AudioContext` inside the click handler and close it when the recording ends.
- Ask for a screen wake lock where available, and release it on stop.
- Restart `SpeechRecognition` in its `onend` while recording. It stops by itself after a silence, which cuts exactly the transcripts that contain long pauses. Collect final results across restarts.
- Browsers allow the microphone only on `https` or `localhost`. For tests on a real phone use `next dev --experimental-https` or a deployed preview.

## 4. Analyzing

Four rows under the dial, 48 px each. Each row belongs to a real task and ticks when that task ends:

| Row | Task |
|---|---|
| Lendo o áudio | `decodeAudioData` |
| Medindo pausas e tom | Worker finished |
| Transcrevendo a fala | `/api/transcribe` answered, or failed |
| Desenhando o mapa | Scoring and layout |

- Audio measuring and transcription run in parallel.
- The active row shows three short ticks that light up one after the other, 900 ms per round. A finished row shows the check icon.
- The whole state stays for at least 600 ms so it does not flash. **No invented delays beyond that.**
- Transcription gives up after 20 s and goes to `needsText` with the audio already measured.

## 5. No transcript

Shown when transcription is on, but neither the service nor the browser returned text. v1 filled the editor with a ready-made sentence. That produced word measures for something the person never said, so v2 starts empty.

```
 Não conseguimos transcrever a gravação
 O áudio já foi medido. Escreva o que você disse, ou veja só as medidas da voz.
 ┌──────────────────────────────────────────────┐
 │ Texto da fala                                │
 │                                              │ 160 px, serif 22 px
 └──────────────────────────────────────────────┘
 Escreva do jeito que falou, com os “é…” e as repetições.
 ( Analisar com o texto )   ( Analisar só a voz )
```

- "Analisar com o texto" is active from three words up.
- "Analisar só a voz" gives a **partial index**. The same happens directly after recording when transcription is off. The nine voice measures count; the six word measures are marked "não medido" and add nothing. Keep dividing by the full weight of 1.40: the bands were set for that total, and dividing by the smaller one would push the same recording up by 65%. The result says "Índice parcial, só a voz", and history shows it with a ring. Sample 2 without its words gives 61 instead of 70 (tested).
- A play button beside the title lets the person listen while writing.

### Too short

If the recording has less than 5 s, or less than 2 s of speech, show before the result: "Ouvimos pouca fala. Tente de novo mais perto do microfone." Buttons: "Tentar de novo" (primary) and "Analisar mesmo assim".

## 6. The ring becomes the line

The one staged moment of the app, about one second. It says: this is your minute, now you can read it.

**Code.** `place(t, k, box)` in Appendix B keeps the length of the thread constant while it opens. Checked: at `k = 0.1` it is exactly the 324° dial, at `k = 1` a straight line from left to right in the correct time direction.

| Time | What happens |
|---|---|
| 0 ms | Results are ready. A fixed canvas over the window (`z-index: 40`, `pointer-events: none`) copies the dial at the same position and size |
| 0 to 300 | Ticks inside pauses change from neutral to amber or crimson |
| 150 | Recorder is unmounted, results are mounted, the window is at the top. The overlay hides the change |
| 150 to 1150 | `k` goes from 0.1 to 1, `--ease-in-out`. At the same time the centre and size travel from the dial to the minute strip |
| 400 | Headline, explanation and ethics text are visible. **Text never waits for the animation** |
| 1150 to 1270 | The real strip takes over with a 120 ms crossfade. Remove the overlay |
| 1000 to 2400 | Gauge draws and counts |
| 1600 | Insight meters grow, 120 ms apart |

- Samples: the dial first fills with the sample in 900 ms, then the same sequence. No sound plays without a click.
- Any key, click or scroll during the movement jumps to the end.
- Reduced motion: no overlay, direct change.
- Afterwards focus goes to the result headline (`tabindex="-1"`), and the status region says: "Resultado pronto. Índice 70 de 100, atenção indicativa elevada. Isto não é um diagnóstico."

## 7. Results

### Order

1. Action bar
2. Minute strip
3. Gauge, headline, ethics
4. What weighed most, three families
5. Your minute: player, timeline, filters, transcript
6. All measures
7. History
8. Ethics note

### 1440 px

```
 (Nova triagem) (Imprimir ou salvar PDF) (Ver a outra amostra)      Amostra, português, 40 s
 ≈≈━━≈≈≈≈━━━≈≈≈≈━━≈≈─≈≈━━━≈≈≈≈─≈━━━≈≈≈≈━━≈≈≈━━≈≈≈≈━━━≈≈─≈━━≈≈≈     minute strip, 64 px
 ┌ 5 columns ───────────────┐  ┌ 7 columns ──────────────────────────────────────┐
 │        .-''''''-.        │  │ Atenção indicativa elevada                56 px │
 │      /     70     \      │  │ Nesta gravação, as pausas foram mais longas…    │
 │     | índice de 0  |     │  │ Isto não é um diagnóstico. Se algo preocupa…    │
 │     0   a 100     100    │  │                                                 │
 │ [Baixa][Moderada][Elevada]│ │                                                 │
 └──────────────────────────┘  └─────────────────────────────────────────────────┘
 ┌──────────────────────────┬───────────────────┬────────────────────────────────┐
 │ ∿─∿ Pausas               │ ─◯─ Hesitações    │ | || | Ritmo                   │
 │ 9 acima de 1 s           │ 4 “é”, “hã”       │ 70 palavras/min                │
 │ ▓▓▓▓▓▓▓▓▓▓▓▓▓░░          │ ▓░░░░░░░░░        │ ▏░░░░░░░░                      │
 │ 87% deste índice         │ 10% deste índice  │ 2% deste índice                │
 └──────────────────────────┴───────────────────┴────────────────────────────────┘
 ┌───────────────────────────────────────────────────────────────────────────────┐
 │ Seu minuto, segundo a segundo                                                 │
 │ (▶) 0:14 de 0:40   ≈≈≈≈≈≈≈≈≈≈●                                                │
 │ timeline                                                                      │
 │ ( ─ Pausas 12 ) ( ◯ Hesitações 4 ) ( ═ Repetições 3 )                         │
 │ É… (1,4 s) na cozinha tem um menino… (1,7 s) ele está subindo no…             │
 └───────────────────────────────────────────────────────────────────────────────┘
 Todas as medidas
 Pausas acima de 0,5 s     ▐██████▌─────────────────●──────           12  acima da faixa
```

### 390 px

Same order in one column. Action bar: three full-width buttons, one below the other. Side by side, "Imprimir ou salvar PDF" breaks into two lines in every language. The three insights stay in one sheet, split by hairlines.

### 7.1 Minute strip

The same thread, full width, 64 px high (48 px on phones), no labels, `aria-hidden`. `threadGeometry()` with `centre: 32, pitch: 9, half: 18`, on phones `24, 6, 13`. Tight lines 3 px. It is where the ring lands. The full timeline below has the labels.

### 7.2 Gauge

SVG, `viewBox="0 0 440 262"`, at most 440 px wide, centred.

| Part | Geometry |
|---|---|
| Arc | Centre (220, 212), radius 172, from 180° to 360° |
| Position of a value `v` | `angle = π · (1 + v / 100)`, `x = 220 + 172·cos`, `y = 212 + 172·sin` |
| Band tracks | Width 18. 0 to 33.5 `emerald-band`, 33.5 to 66.5 `short-band`, 66.5 to 100 `long-band`, 2 px gaps |
| Value arc | Width 7, on the same radius. **It takes the colour of each band it crosses**: `voice`, then `short`, then `long`. One colour for the whole arc made the low band look alarming |
| Marker | Radius 14 in the colour of the current band, 4 px parchment ring |
| Ticks | Every 10, from radius 154 to 146, 1.5 px `edge` |
| Number | Sans 600, 112 units, tracking −0.045em, baseline y = 196, `ink` |
| Caption | "índice de 0 a 100", 22 units, y = 232 |
| Ends | "0" at x = 48, "100" at x = 392, mono 21 units, y = 246 |
| Band chips | Below the SVG: "Baixa 0–33", "Moderada 34–66", "Elevada 67–100". The current one has its tint and weight 700 |

Animation: arc, marker and number share one progress value, 0 to the score in 1400 ms, `--ease-in-out`. The number is rounded on each frame and its box has a fixed width.

`role="img"`, label: "Índice 70 de 100. Atenção indicativa elevada, faixa de 67 a 100."

The headline is the band name in words. It stays in `ink`: colour alone must not deliver the message.

### 7.3 What weighed most

v1 listed the top three measures. For sample 2 all three were pause measures with the same explanation, and for sample 1 the list included a measure that added nothing. v2 groups the 15 measures into five families and shows three.

| Family | Measures |
|---|---|
| Pauses | `pausesOver500`, `longPauses`, `meanPause`, `speechRatio` |
| Hesitation | `fillers`, `repetition` |
| Pace | `wpm` |
| Vocabulary | `lexical`, `ttr`, `contentRatio` |
| Voice | `meanF0`, `f0Std`, `rmsMean`, `rmsStd`, `zcr` |

`buildInsights()` is in IMPLEMENTATION_PLAN.md, Appendix D. Measured output:

| Sample | First | Second | Third |
|---|---|---|---|
| 1, all languages | Pauses 100% | Hesitation, within range | Pace, within range |
| 2, PT | Pauses 87% | Hesitation 10% | Pace 2% |
| 2, EN | Pauses 90% | Hesitation 9% | Pace 1% |
| 2, ES | Pauses 88% | Hesitation 10% | Pace 2% |

- One sheet, three columns `1.35fr 1fr 1fr`, 32 px padding, hairlines between.
- Each column: drawing of the family (132 × 36 px), name in `title-2`, main reading at 40 px / 600 sans, meter, "87% deste índice", one plain explanation, reference.
- The hesitation reading is the count plus the two most frequent sounds. Three sounds break the line in Spanish.
- The percentage is the family's share of the index, not of any risk. With sample 1, "100% deste índice" stands next to an index of 9, so write the sentence "100% de um índice de 9" when the index is under 34.
- A family with no contribution shows no meter. It shows the check icon and "Dentro da faixa".
- Shares above 0 and under 1% read "menos de 1%".

### 7.4 Timeline

SVG, one `<svg>` per row, drawn in CSS pixels.

**One second is never narrower than 18 px.** A 60-second line squeezed into a phone turns pauses into dust. The timeline wraps like text instead:

```ts
const SPANS = [60, 30, 20, 15, 10];
const domain = Math.max(10, Math.ceil(durationSec / 5) * 5);
const span = SPANS.find((s) => plotWidth / Math.min(s, domain) >= 18) ?? 10;
const rowSec = Math.min(span, domain);
const rows = Math.ceil(domain / rowSec);
```

At 1440 px a full minute fits in one row at 20 px per second. At 390 px, 40 s of speech takes three rows of 15 s (rendered).

| Part | Geometry inside a row, 152 px high |
|---|---|
| Length of long pauses | Mono 16 px / 600, `long-ink`, centred, baseline y = 20. "1,4". Keep it 18 px away from both row ends |
| Pause band | y 30 to 126, `short` at 12% or `long` at 9% opacity |
| Thread | Centre y = 80, pitch ±15 px, half-width `1.4 + 22 · level` px |
| Tight line | 3.5 px, round caps, from the end of one stretch of speech to the start of the next |
| Loop | 22 px wide, 3 px `hesitation` on a 7 px alabaster outline, 34 px above the thread, never closer than 14 px to a row end |
| Playhead | 2.5 px `now` line from y = 28, with a dot of radius 8 **on the ruler**. At the top it covered the pause labels |
| Ruler | y = 126, 1 px `ink`. Ticks 5 px, every 5 s 9 px. Labels "0:05", mono 16 px, baseline y = 151. The first one is left-aligned |
| Between rows | 14 px |

**Thread geometry**, `threadGeometry()` in `lib/draw/thread.ts`, shared by strip, timeline, sample pair, glyph and print. Source in Appendix C. It returns plain numbers and path strings, so the same function serves React, print and the build script:

1. Take the median F0 of the voiced frames. Height is `clamp(12 · log2(f0 / median) / 5, −1, 1) · 15 px`: five semitones up or down fill the space. A fixed scale keeps a flat voice flat. Scaling to each recording's own minimum and maximum would exaggerate it.
2. Frames without pitch are interpolated from their neighbours **inside the same stretch of speech**. Carrying a value across a pause draws a spike at the start of the next word.
3. Half-width is `1.4 + 22 · level · sin(π · p)^0.35`, where `p` runs from 0 to 1 through the stretch, so both ends close down to the width of a line.
4. Fill with `voice` at 22%, outline 1.5 px `voice`, three inner strands at −0.5, 0 and 0.5 of the half-width, 1 px `emerald` at 70%.
5. **The thread never breaks.** Pauses up to 0.5 s are a 1.5 px `voice` line. Silence before the first word and after the last one is a 1.5 px `tick` line.
6. A pause that crosses a row end is cut at the row end on both rows. Its length label goes in the row that holds its middle. Clip every row: nothing may draw outside.

**Interaction**

| Input | Result |
|---|---|
| Hover, focus or tap on a pause or loop | Tooltip. Hit area at least 24 px wide, y 28 to 126. Neighbours that would overlap share the space at the midpoint |
| Click on empty space | Playhead moves there |
| Drag the playhead | Scrubs, with sound muted while dragging |
| Left, Right on the playhead | 1 s back or forward. With Shift, 5 s |
| Tab into the events | One stop for the whole group. Left and Right move between events, Home and End jump |
| Enter on an event | Plays from 1 s before to 1 s after |
| Space on the player or timeline | Play, pause |

The playhead is `role="slider"`, `aria-valuetext="14 segundos de 40"`.

Tooltip content:

```
 Pausa longa
 1,8 s, de 0:20 a 0:22
 Entre “pia” e “a”
 (▶ Ouvir este trecho)
```

The line with the words appears only when both words have measured times. In tests with simulated service timestamps the words were right or left out, never wrong. With estimated times they can be more than a second off, so the line is not shown.

**List view.** A `<details>` below: "Ver como lista". A table with time, type, length, words, and a 48 px play button per row. It is the text alternative for the whole drawing.

**First appearance.** Each row is drawn from left to right in 900 ms, `--ease-in-out`, rows 90 ms apart. Pause labels appear as the edge passes.

### 7.5 Player

64 px round `emerald` button, time "0:14 de 0:40" in mono 22 px, and to its right the same two-layer visualizer as in recording, 64 px high, fed by an `AnalyserNode` on the playback. On phones it goes below, full width, 56 px high.

- Play from the decoded `AudioBuffer` with an `AudioBufferSourceNode`: `start(0, offset)`. Recordings made by `MediaRecorder` often report an infinite duration in an `<audio>` element, so its seek bar cannot be trusted.
- Position is `offset + (ctx.currentTime − startedAt)`. Playhead, word highlight and visualizer all read this one value.
- During playback the current word has `emerald-tint` behind it and the current pause chip a terracotta border. The transcript never scrolls by itself.
- Colours are allowed here: the speech is over.
- Sample audio can be played too. The label says "Voz sintética".
- The buffer lives in memory only. After a reload the history has no audio, and the page says so.

### 7.6 Filters and transcript

- Three pills: Pausas, Hesitações, Repetições, each with its count. All on at first. Turning one off hides its marks in both timeline and transcript and leaves normal text.
- On a 390 px phone use 12 px side padding, 8 px gap and a 20 px sample, so two pills fit in the first line.
- Transcript: `speech` style, at most 44em wide. **Original capital letters and punctuation.** v1 printed the lower-cased tokens without punctuation.
- Render from character offsets: text between two tokens is copied as it is, so nothing is lost.

| Mark | Style |
|---|---|
| Hesitation | `hesitation-tint` background, 2 px wavy underline in `hesitation`, offset 6 px |
| Repetition | `repetition-tint` background, 4 px double underline in `repetition`. **Neighbouring repeated words form one mark**: "a menina", not "a" and "menina" |
| Pause over 0.5 s | Chip with its length between the two words |

- Chips are buttons: they move the playhead and open the same tooltip.
- Screen readers get "pausa de 1,4 segundo" for a chip and "hesitação" or "repetição" before the marked word.
- When word times are estimated, there are no chips. A line explains: "Sem o horário de cada palavra, as pausas aparecem só na linha do tempo."
- Below: duration, words per minute, mean pitch, word variety, as v1 had.

### 7.7 All measures

All 15 stay. A range row shows the value against the illustrative reference.

```
 Pausas acima de 1 s      ▐███████▌───────────────────────◉›      9
 quantas vezes            0       2                      8       acima da faixa
```

| Part | Value |
|---|---|
| Desktop grid | `300px 1fr 190px`, 28 px gap, 20 px padding above and below, hairline on top |
| Phone | Name left, value right, track below across the full width |
| Track | 12 px high, `linen`, full pill |
| Reference band | 20 px high, `emerald-band`, with a 2 px `emerald` line at each end. The fill alone is only 1.4:1 against the track, so the end lines carry the information |
| Dot | 24 px, 3 px surface ring, 1.5 px outer ring. `emerald` inside the range, `long` outside |
| Dot position | `clamp(12px, value, 100% − 12px)`. If the value is beyond the axis, a small white chevron inside the dot points outwards |
| Axis numbers | Mono 16 px. Reference limits in `emerald` / 600, axis ends in `ink-3` |
| Collision rule | An axis end closer than 48 px to a reference number is not printed. "0,95" and "1,00" overlapped in the first render |
| Value | Sans 24 px / 600. Below it the status in words, 16 px / 600 |

Groups in the order pauses, hesitation, pace, vocabulary, voice, with a small `title-2` heading each. On phones the voice group plus `ttr` and `contentRatio` sit in a disclosure, "Medidas técnicas (7)". On desktop it starts open.

Dots slide from the axis start to their value in 900 ms, `--ease-out`, 60 ms apart, when the group enters the viewport.

| Key | PT, with hint | EN, with hint | ES, with hint | Unit | Digits |
|---|---|---|---|---|---|
| `pausesOver500` | Pausas acima de 0,5 s, quantas vezes | Pauses over 0.5 s, how many | Pausas de más de 0,5 s, cuántas | | 0 |
| `longPauses` | Pausas acima de 1 s, quantas vezes | Pauses over 1 s, how many | Pausas de más de 1 s, cuántas | | 0 |
| `meanPause` | Pausa média, em segundos | Mean pause, in seconds | Pausa media, en segundos | s | 1 |
| `speechRatio` | Fala em relação ao silêncio, 1 = metade a metade | Speech to silence, 1 = half and half | Habla frente a silencio, 1 = mitad y mitad | | 1 |
| `fillers` | Hesitações, “é”, “hã”, “né” | Hesitations, “um”, “uh” | Vacilaciones, “eh”, “em” | | 0 |
| `repetition` | Repetições, parte das palavras | Repetitions, share of words | Repeticiones, parte de las palabras | % | 0 |
| `wpm` | Palavras por minuto | Words per minute | Palabras por minuto | | 0 |
| `lexical` | Variedade de palavras, MATTR, de 0 a 1 | Word variety, MATTR, 0 to 1 | Variedad de palabras, MATTR, de 0 a 1 | | 2 |
| `ttr` | Palavras diferentes no total, TTR, de 0 a 1 | Different words overall, TTR, 0 to 1 | Palabras diferentes en total, TTR, de 0 a 1 | | 2 |
| `contentRatio` | Palavras de conteúdo para cada palavra de ligação | Content words per linking word | Palabras de contenido por palabra de enlace | | 1 |
| `meanF0` | Tom médio, F0 | Mean pitch, F0 | Tono medio, F0 | Hz | 0 |
| `f0Std` | Variação do tom, desvio de F0 | Pitch variation, F0 deviation | Variación del tono, desviación de F0 | Hz | 0 |
| `rmsMean` | Volume médio, RMS | Mean loudness, RMS | Volumen medio, RMS | | 3 |
| `rmsStd` | Variação do volume, desvio de RMS | Loudness variation, RMS deviation | Variación del volumen, desviación de RMS | | 3 |
| `zcr` | Cruzamentos por zero, som áspero ou suave | Zero crossings, rough or smooth sound | Cruces por cero, sonido áspero o suave | | 3 |

Below the list, 16 px: "As faixas são ilustrativas, escolhidas para a demonstração. Elas não têm validação clínica."

### 7.8 Action bar

| Action | Style | Behaviour |
|---|---|---|
| Nova triagem | Primary | Back to `idle`, everything reset, focus on the record button |
| Imprimir ou salvar PDF | Outline | `document.title = "VoxScreen-2026-12-26-pt"`, `window.print()`, restore the title on `afterprint`. The title becomes the file name |
| Ver a outra amostra | Outline, only for samples | Runs the other sample |

At the right, 17 px: source, language, length. After saving: "Salvo neste aparelho."

## 8. Language change

- `recording` and `analyzing`: disabled.
- `result` from a sample: rebuild everything in the new language, because each language has its own script. This keeps the v1 behaviour. Do not save a second session. Stop playback.
- `result` from the microphone: only the interface changes. The transcript stays, with its own `lang`. Lexical rules keep using the language of the recording. v1 already did the same.

## 9. Errors

| Case | Text, in section 12 | Action |
|---|---|---|
| Permission denied (`NotAllowedError`) | `errPermission` | Tentar de novo |
| No microphone (`NotFoundError`) | `errNoMic` | Samples |
| Browser cannot record | `errUnsupported` | Samples |
| Audio cannot be read | `errDecode` | Tentar de novo |
| Microphone unplugged (`ended` on the track) | `errUnplugged` | continues to the result |
| Browser refuses to store | `errStorage` | The result stays on screen |

v1 showed the transcription message for a decoding failure. These are different problems and need different texts. Samples work in every one of these cases.

## 10. History

Same data, same `localStorage` key, new drawing. Works on `/` and `/screen`.

**Trend**

- One chart, up to 30 sessions, 220 px high (180 px on phones), y axis fixed from 0 to 100, with the three bands as background at 25% opacity. Their names stand to the right of the plot, in a column 112 px wide (phone 100 px). Inside the plot they collided with the points.
- On phones the chart shows the last 12 sessions. The list shows all.
- x is the order of the sessions, evenly spaced. Date labels on the first and last.
- Line 2.5 px `ink-3`, points of radius 7 with a 2 px ring. Point colour by band. Microphone: filled circle. Sample: square, 14 px. Partial index: ring, 3 px. A legend explains the shapes.
- With one session, only the point. No area fill.
- Above the chart: "Este gráfico não mostra evolução clínica. Cada gravação muda com o dia, o lugar e o microfone."

**List**

- One sheet. Each row is a `<details>`, 72 px summary: date, glyph, index with band name, source and language, chevron. Columns `180px 160px 1.2fr 1fr 24px`, 24 px apart. On phones two lines: date above, then `120px 1fr 24px`, 16 px apart, without source and language.
- Date with a short month: `{ day: "numeric", month: "short", year: "numeric" }`. The full month name broke the line.
- **Glyph:** 160 × 28 px, on phones 120 × 28, always 0 to 60 s wide. `threadGeometry()` with `centre: 14, pitch: 0, half: 13`. At this size the outline and strands blur, so the shape is solid `voice` and the tight lines are 2.5 px on top. It is drawn from the `glyph` field: one loudness value per second plus the pauses over 0.5 s. Old sessions do not have it: leave the space empty, draw nothing invented.
- Open: exact date and time, language, source, pauses, long pauses, hesitations, word variety, speech to silence, and the three families when stored. Old text summaries from v1 are still read by the same regular expression.
- "Apagar histórico" opens a dialog: "Apagar todas as triagens deste aparelho? Não dá para desfazer." Buttons: "Manter" (focused) and "Apagar tudo".
- Empty state: "Suas triagens aparecem aqui e ficam só neste aparelho."

## 11. Printed report

A separate component, `PrintReport`, always in the page while a result is open, hidden on screen.

```css
.print-only { display: none; }
@media print {
  .screen-only { display: none !important; }
  .print-only { display: block !important; }
  html, body { background: #fff; }
}
@page { size: A4; margin: 22mm 14mm 18mm; }
@page report-pt {
  @top-left     { content: "VoxScreen, relatório de triagem de voz"; font: 600 9pt "Plus Jakarta Sans"; color: #141A18; }
  @top-right    { content: "Não é um diagnóstico"; font: 600 9pt "Plus Jakarta Sans"; color: #97241C; }
  @bottom-left  { content: "Triagem indicativa. Procure um profissional de saúde se algo preocupa você."; font: 400 9pt "Plus Jakarta Sans"; color: #39423E; }
  @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 500 9pt "Plus Jakarta Sans"; color: #39423E; }
}
/* the same block as report-en and report-es, with translated text */
.print-report { page: report-pt; } /* class per language */
```

**Verified** in Chrome 157 with this structure and 5,500 px of screen content above it: exactly two A4 pages in Portuguese and English, headers in the right language, and still two pages with a transcript three times as long. v1 printed a nearly empty second page and cut the first one at the right.

**Not verified:** Safari and Firefox, where margin headers may not appear. So the margins only repeat. Title, date, page content and the disclaimer are also in the body.

Write the font name out inside `@page`, as above. `next/font` keeps the family name "Plus Jakarta Sans" (checked in the build). `var()` inside `@page` was not tested.

```
Page 1                                       Page 2
┌──────────────────────────────────────┐     ┌──────────────────────────────────────┐
│ Relatório de triagem de voz     26pt │     │ Todas as medidas                     │
│ Data │ Idioma │ Origem │ Duração     │     │ Medida  Valor  Referência  ▭  Situação│
│ 70   Atenção indicativa elevada      │     │ … 15 rows …                          │
│      ▭▭▭▭▭▭▭▭▼▭▭▭ band scale         │     │                                      │
│ ┌ This result is indicative… ──────┐ │     │ Transcrição                          │
│ O que mais pesou neste índice        │     │ É… (1,4 s) na cozinha tem um…        │
│ Linha do tempo da fala               │     │                                      │
│ ≈━≈≈━━≈≈━≈≈━━━≈≈≈                    │     │ How the index is made, citation      │
└──────────────────────────────────────┘     └──────────────────────────────────────┘
```

| Part | Value |
|---|---|
| Body | 10.5 pt / 1.5 sans. Title 26 pt, headings 14 pt serif. Smallest text 9 pt |
| Index | 56 pt / 600 beside a straight band scale. A half circle wastes height on paper |
| Disclaimer | 0.3 mm `ink` frame, directly under the index |
| Timeline | One row, 88 px high in a 688 px wide SVG. Axis to the next full 10 s, at least 20 s |
| Pauses | Long: solid line with its length above. Short: dashed `3 2`. Readable without colour |
| Table | 9.5 pt, right-aligned numbers, status as a word, small range drawing |
| Transcript | Serif 11.5 pt / 1.7. Chips have borders, not fills |
| Breaks | Page 2 starts with the table (`break-before: page`). `break-inside: avoid` on rows, index and disclaimer. `orphans: 3; widows: 3` |
| Colour | `print-color-adjust: exact` on charts only |

## 12. Copy

Texts already in the tables above are not repeated.

| Key | PT | EN | ES |
|---|---|---|---|
| `screenTitle` | Olhe a cena e conte em voz alta o que está acontecendo. | Look at the scene and say out loud what is happening. | Mira la escena y cuenta en voz alta lo que está pasando. |
| `record` | Começar gravação | Start recording | Comenzar grabación |
| `recordHelp` | Fale do seu jeito, sem pressa. Dá para parar quando quiser. | Speak in your own way, no hurry. You can stop at any time. | Habla a tu manera, sin prisa. Puedes parar cuando quieras. |
| `autoText` | Transcrição automática | Automatic transcription | Transcripción automática |
| `autoTextHint` | O áudio vai a serviços externos para virar texto. Desligue para usar só a voz. | The audio goes to external services to become text. Turn it off to use only the voice. | El audio va a servicios externos para convertirse en texto. Desactívala para usar solo la voz. |
| `asking` | Aguardando o microfone… | Waiting for the microphone… | Esperando el micrófono… |
| `oneMinute` | um minuto | one minute | un minuto |
| `left` | restantes | left | restantes |
| `live` | AO VIVO · REC | LIVE · REC | EN VIVO · REC |
| `stop` | Parar e analisar | Stop and analyse | Parar y analizar |
| `recordingIn` | Gravando em português | Recording in English | Grabando en español |
| `noMicTitle` | Sem microfone? Veja uma amostra | No microphone? See a sample | ¿Sin micrófono? Mira una muestra |
| `zoom` | Ampliar a cena | Enlarge the scene | Ampliar la escena |
| `step1` | Lendo o áudio | Reading the audio | Leyendo el audio |
| `step2` | Medindo pausas e tom | Measuring pauses and pitch | Midiendo pausas y tono |
| `step3` | Transcrevendo a fala | Transcribing speech | Transcribiendo el habla |
| `step4` | Desenhando o mapa | Drawing the map | Dibujando el mapa |
| `bandLow` | Atenção indicativa baixa | Low indicative attention | Atención indicativa baja |
| `bandModerate` | Atenção indicativa moderada | Moderate indicative attention | Atención indicativa moderada |
| `bandHigh` | Atenção indicativa elevada | Elevated indicative attention | Atención indicativa elevada |
| `lowBody` | Nesta gravação, as medidas ficaram perto da faixa de referência ilustrativa. Um índice baixo também não descarta nada. | In this recording, the measures stayed close to the illustrative reference range. A low index does not rule anything out either. | En esta grabación, las medidas quedaron cerca del rango de referencia ilustrativo. Un índice bajo tampoco descarta nada. |
| `leadPauses` | Nesta gravação, as pausas foram mais longas ou frequentes que a faixa de referência ilustrativa. | In this recording, pauses were longer or more frequent than the illustrative reference range. | En esta grabación, las pausas fueron más largas o frecuentes que el rango de referencia ilustrativo. |
| `leadHesitation` | Nesta gravação, houve mais hesitações ou repetições que a faixa de referência ilustrativa. | In this recording, there were more hesitations or repetitions than the illustrative reference range. | En esta grabación, hubo más vacilaciones o repeticiones que el rango de referencia ilustrativo. |
| `leadOther` | Nesta gravação, algumas medidas ficaram fora da faixa de referência ilustrativa. | In this recording, some measures fell outside the illustrative reference range. | En esta grabación, algunas medidas quedaron fuera del rango de referencia ilustrativo. |
| `causes` | Cansaço, nervosismo, ruído, sotaque e o próprio jeito de falar também causam isso. | Tiredness, nerves, noise, accent and personal speaking style can also cause this. | El cansancio, los nervios, el ruido, el acento y la propia forma de hablar también causan esto. |
| `notDiagnosis` | Isto não é um diagnóstico. Se algo preocupa você, converse com um profissional de saúde. | This is not a diagnosis. If something worries you, talk to a health professional. | Esto no es un diagnóstico. Si algo te preocupa, habla con un profesional de salud. |
| `topTitle` | O que mais pesou neste índice | What weighed most in this index | Lo que más pesó en este índice |
| `share` | {n}% deste índice | {n}% of this index | {n}% de este índice |
| `whyPauses` | Pausas longas no meio da frase podem mostrar esforço para achar a próxima palavra. | Long pauses mid-sentence can show effort in finding the next word. | Las pausas largas en medio de la frase pueden mostrar esfuerzo para encontrar la siguiente palabra. |
| `whyHesitation` | Sons que ganham tempo enquanto a frase se forma. | Sounds that buy time while a sentence takes shape. | Sonidos que ganan tiempo mientras se forma la frase. |
| `whyPace` | Quantas palavras cabem em um minuto. | How many words fit in one minute. | Cuántas palabras caben en un minuto. |
| `whyVocabulary` | Quantas palavras diferentes aparecem ao contar a cena. | How many different words appear when telling the scene. | Cuántas palabras diferentes aparecen al contar la escena. |
| `whyVoice` | Altura, volume e variação da voz, sem olhar para as palavras. | Height, loudness and variation of the voice, regardless of the words. | Altura, volumen y variación de la voz, sin mirar las palabras. |
| `minuteTitle` | Seu minuto, segundo a segundo | Your minute, second by second | Tu minuto, segundo a segundo |
| `listView` | Ver como lista | View as a list | Ver como lista |
| `playPart` | Ouvir este trecho | Play this part | Escuchar este fragmento |
| `between` | Entre “{a}” e “{b}” | Between “{a}” and “{b}” | Entre “{a}” y “{b}” |
| `measuresTitle` | Todas as medidas | All measures | Todas las medidas |
| `inRange` | dentro da faixa | within range | dentro del rango |
| `above` | acima da faixa | above range | por encima del rango |
| `below` | abaixo da faixa | below range | por debajo del rango |
| `notMeasured` | não medido | not measured | no medido |
| `partial` | Índice parcial, só a voz | Partial index, voice only | Índice parcial, solo la voz |
| `print` | Imprimir ou salvar PDF | Print or save PDF | Imprimir o guardar PDF |
| `new` | Nova triagem | New screening | Nuevo cribado |
| `otherSample` | Ver a outra amostra | See the other sample | Ver la otra muestra |
| `saved` | Salvo neste aparelho. | Saved on this device. | Guardado en este dispositivo. |
| `synthetic` | Voz sintética | Synthetic voice | Voz sintética |

`autoTextHint` replaces the v1 sentence "A gravação é processada neste dispositivo", which is not true when a transcription service is used.

### Errors, announcements and small texts

| Key | PT | EN | ES |
|---|---|---|---|
| `tryAgain` | Tentar de novo | Try again | Intentar de nuevo |
| `errPermission` | O navegador não liberou o microfone. Clique no ícone ao lado do endereço do site para permitir, ou veja uma amostra. | The browser did not allow the microphone. Click the icon next to the site address to allow it, or see a sample. | El navegador no permitió el micrófono. Haz clic en el icono junto a la dirección del sitio para permitirlo, o mira una muestra. |
| `errNoMic` | Não encontramos um microfone neste aparelho. | We could not find a microphone on this device. | No encontramos un micrófono en este dispositivo. |
| `errUnsupported` | Este navegador não grava áudio. Tente uma versão atual do Chrome, Edge, Firefox ou Safari. | This browser cannot record audio. Try a current version of Chrome, Edge, Firefox or Safari. | Este navegador no graba audio. Prueba una versión actual de Chrome, Edge, Firefox o Safari. |
| `errDecode` | Não conseguimos ler esta gravação. Tente gravar de novo. | We could not read this recording. Please record again. | No pudimos leer esta grabación. Vuelve a grabar. |
| `errUnplugged` | O microfone foi desligado. Analisamos o que foi gravado até aqui. | The microphone was disconnected. We analysed what was recorded so far. | El micrófono se desconectó. Analizamos lo que se grabó hasta aquí. |
| `errStorage` | Não foi possível salvar neste aparelho. O resultado continua na tela. | This could not be saved on this device. The result is still on screen. | No se pudo guardar en este dispositivo. El resultado sigue en pantalla. |
| `needsSight` (screen readers) | Esta atividade depende de ver a imagem. Você também pode explorar as amostras. | This activity depends on seeing the picture. You can also explore the samples. | Esta actividad depende de ver la imagen. También puedes explorar las muestras. |
| `sayStart` | Gravando. Você tem até 60 segundos. | Recording. You have up to 60 seconds. | Grabando. Tienes hasta 60 segundos. |
| `say30` | Faltam 30 segundos. | 30 seconds left. | Quedan 30 segundos. |
| `say10` | Faltam 10 segundos. | 10 seconds left. | Quedan 10 segundos. |
| `sayEnd` | Gravação concluída. Analisando. | Recording finished. Analysing. | Grabación terminada. Analizando. |
| `sayResult` | Resultado pronto. Índice {n} de 100, {band}. Isto não é um diagnóstico. | Result ready. Index {n} out of 100, {band}. This is not a diagnosis. | Resultado listo. Índice {n} de 100, {band}. Esto no es un diagnóstico. |
| `noTextTitle` | Não conseguimos transcrever a gravação | We could not transcribe the recording | No pudimos transcribir la grabación |
| `noTextBody` | O áudio já foi medido. Escreva o que você disse, ou veja só as medidas da voz. | The audio has already been measured. Write what you said, or see the voice measures only. | El audio ya está medido. Escribe lo que dijiste o mira solo las medidas de la voz. |
| `noTextLabel` | Texto da fala | What you said | Lo que dijiste |
| `noTextHint` | Escreva do jeito que falou, com os “é…” e as repetições. | Write it the way you said it, with every “um” and repetition. | Escríbelo tal como lo dijiste, con los “eh…” y las repeticiones. |
| `analyzeText` | Analisar com o texto | Analyse with the text | Analizar con el texto |
| `analyzeVoice` | Analisar só a voz | Analyse the voice only | Analizar solo la voz |
| `tooShort` | Ouvimos pouca fala. Tente de novo mais perto do microfone. | We heard very little speech. Try again closer to the microphone. | Oímos poca habla. Inténtalo de nuevo más cerca del micrófono. |
| `analyzeAnyway` | Analisar mesmo assim | Analyse anyway | Analizar de todos modos |
| `indexCaption` | índice de 0 a 100 | index from 0 to 100 | índice de 0 a 100 |
| `low`, `moderate`, `elevated` | Baixa, Moderada, Elevada | Low, Moderate, Elevated | Baja, Moderada, Elevada |
| `gaugeLabel` | Índice {n} de 100. {band}, faixa de {a} a {b}. | Index {n} out of 100. {band}, range {a} to {b}. | Índice {n} de 100. {band}, rango de {a} a {b}. |
| `familyPauses` | Pausas | Pauses | Pausas |
| `familyHesitation` | Hesitações | Hesitations | Vacilaciones |
| `familyPace` | Ritmo | Pace | Ritmo |
| `familyVocabulary` | Vocabulário | Vocabulary | Vocabulario |
| `familyVoice` | Voz | Voice | Voz |
| `repetitions` | Repetições | Repetitions | Repeticiones |
| `readLong` | {n} acima de 1 s | {n} over 1 s | {n} de más de 1 s |
| `readShort` | {n} acima de 0,5 s | {n} over 0.5 s | {n} de más de 0,5 s |
| `readPace` | {n} palavras/min | {n} words/min | {n} palabras/min |
| `shareLow` | {n}% de um índice de {score} | {n}% of an index of {score} | {n}% de un índice de {score} |
| `shareTiny` | menos de 1% deste índice | less than 1% of this index | menos del 1% de este índice |
| `familyInRange` | Dentro da faixa | Within range | Dentro del rango |
| `pauseShort`, `pauseLong` | Pausa, Pausa longa | Pause, Long pause | Pausa, Pausa larga |
| `pauseTimes` | {n} s, de {a} a {b} | {n} s, from {a} to {b} | {n} s, de {a} a {b} |
| `wordAt` | “{word}”, em {a} | “{word}”, at {a} | “{word}”, en {a} |
| `position` | {a} de {b} | {a} of {b} | {a} de {b} |
| `play`, `pause` | Ouvir, Pausar | Play, Pause | Escuchar, Pausar |
| `noTimes` | Sem o horário de cada palavra, as pausas aparecem só na linha do tempo. | Without the time of each word, pauses appear only on the timeline. | Sin el momento de cada palabra, las pausas aparecen solo en la línea de tiempo. |
| `technical` | Medidas técnicas ({n}) | Technical measures ({n}) | Medidas técnicas ({n}) |
| `rangesNote` | As faixas são ilustrativas, escolhidas para a demonstração. Elas não têm validação clínica. | The ranges are illustrative, chosen for this demo. They have no clinical validation. | Los rangos son ilustrativos, elegidos para la demostración. No tienen validación clínica. |
| `mic`, `demo` | Microfone, Amostra | Microphone, Sample | Micrófono, Muestra |
| `date`, `language`, `source`, `length` | Data, Idioma, Origem, Duração | Date, Language, Source, Length | Fecha, Idioma, Origen, Duración |
| `transcript` | Transcrição | Transcript | Transcripción |
| `audioGone` | O áudio não é guardado. Depois de fechar a página, ficam só os números. | The audio is not kept. After you close the page, only the numbers remain. | El audio no se guarda. Al cerrar la página, solo quedan los números. |
| `trendNote` | Este gráfico não mostra evolução clínica. Cada gravação muda com o dia, o lugar e o microfone. | This chart does not show clinical change. Every recording varies with the day, the place and the microphone. | Este gráfico no muestra evolución clínica. Cada grabación cambia con el día, el lugar y el micrófono. |
| `voiceOnly` | só a voz | voice only | solo la voz |
| `clear` | Apagar histórico | Delete history | Borrar historial |
| `clearAsk` | Apagar todas as triagens deste aparelho? Não dá para desfazer. | Delete every screening on this device? This cannot be undone. | ¿Borrar todos los cribados de este dispositivo? No se puede deshacer. |
| `keep`, `clearAll` | Manter, Apagar tudo | Keep, Delete all | Conservar, Borrar todo |
| `reportTitle` | Relatório de triagem de voz | Voice screening report | Informe de cribado de voz |
| `reportNot` | Não é um diagnóstico | Not a diagnosis | No es un diagnóstico |
| `reportFoot` | Triagem indicativa. Procure um profissional de saúde se algo preocupa você. | Indicative screening. See a health professional if something worries you. | Cribado indicativo. Consulta a un profesional de salud si algo te preocupa. |
| `reportPage` | Página {a} de {b} | Page {a} of {b} | Página {a} de {b} |
| `reportTimeline` | Linha do tempo da fala | Speech timeline | Línea de tiempo del habla |
| `reportHow` | Como o índice é feito: cada medida fora da sua faixa soma pontos, conforme um peso escolhido para a demonstração. | How the index is made: each measure outside its range adds points, by a weight chosen for this demo. | Cómo se hace el índice: cada medida fuera de su rango suma puntos, según un peso elegido para la demostración. |

`{…}` marks a value that is filled in. Where one row lists several keys, the texts follow the same order.

## Appendix A: dial and visualizer source

These functions drew the measured prototypes. In the project: `lib/draw/dial.ts` and `lib/draw/visualizer.ts`. The caller sets the canvas size and the pixel-ratio transform.

```js
// Recording visuals. Both draw in CSS pixels; the caller sets the DPR transform.
const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** Dial: `levels.length` ticks (180 desktop, 90 mobile) on a 324 degree arc. 0 s is lower left, 60 s lower right, clockwise. */
export function drawDial(ctx, { size, inner, minLen, maxLen, levels, elapsed, live }) {
  const n = levels.length,
    c = size / 2,
    A0 = (108 * Math.PI) / 180,
    ARC = (324 * Math.PI) / 180,
    head = Math.min(n - 1, Math.floor((elapsed / 60) * n));
  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = A0 + ((i + 0.5) / n) * ARC,
      cos = Math.cos(a),
      sin = Math.sin(a),
      past = i <= head && elapsed > 0,
      sec5 = i % (n / 12) === 0;
    const len = past ? minLen + (maxLen - minLen) * levels[i] : sec5 ? minLen * 1.6 : minLen;
    ctx.strokeStyle = past ? (levels[i] > 0.04 ? "#177B5C" : "#4A534E") : "#B9B19E";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(c + cos * inner, c + sin * inner);
    ctx.lineTo(c + cos * (inner + len), c + sin * (inner + len));
    ctx.stroke();
  }
  if (live) {
    // the terracotta "now"
    const a = A0 + clamp(elapsed / 60) * ARC,
      r = inner - 9;
    ctx.fillStyle = "#C86432";
    ctx.beginPath();
    ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 4.5, 0, TAU);
    ctx.fill();
  }
}

/** Visualizer: spectrum bars behind, scrolling thread of the last `span` seconds in front. */
export function drawVisualizer(ctx, { W, H, bands, history, hopSec, now, span = 4 }) {
  ctx.clearRect(0, 0, W, H);
  const n = bands.length,
    gap = 3,
    bw = (W - gap * (n - 1)) / n;
  ctx.fillStyle = "rgba(23,123,92,.20)";
  for (let i = 0; i < n; i++) {
    const h = Math.max(bw, bands[i] * H * 0.94);
    ctx.beginPath();
    ctx.roundRect(i * (bw + gap), H - h, bw, h, [bw / 2, bw / 2, 0, 0]);
    ctx.fill();
  }
  const right = W - 14,
    pps = right / span,
    mid = H * 0.46,
    amp = H * 0.34,
    N = history.length;
  ctx.lineJoin = ctx.lineCap = "round";
  for (const [u, w, col] of [
    [-1, 1.4, "#1B4D3E"],
    [-0.5, 1, "#2F7360"],
    [0, 1.2, "#1B4D3E"],
    [0.5, 1, "#2F7360"],
    [1, 1.4, "#1B4D3E"],
  ]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    let px, py;
    for (let k = N - 1; k >= 0; k--) {
      const t = k * hopSec,
        x = right - (now - t) * pps;
      if (x < -8) break;
      if (t > now) continue;
      const y = mid + u * (0.8 + history[k] * amp) + Math.sin(t * 5.2 + u) * history[k] * 3;
      if (px === undefined) ctx.moveTo(x, y);
      else ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    ctx.stroke();
  }
  ctx.fillStyle = "#C86432";
  ctx.beginPath();
  ctx.arc(right, mid, 5.5, 0, TAU);
  ctx.fill();
}
```

## Appendix B: ring to line

In the project: `lib/draw/unroll.ts`.

```js
/** Length-preserving unroll. k = 0 is a circle of radius R0, k = 1 a straight line of width W.
 *  t runs 0..60 s. Start the animation at k = 0.1: that is exactly the dial's 324 degree arc.
 *  Returns the point on the curve and the outward normal, so ticks can be drawn at any stage. */
export function place(t, k, { cx, cy0, cy1, R0, W }) {
  const u = t / 60 - 0.5,
    L = 2 * Math.PI * R0 * (1 - k) + W * k,
    turn = 2 * Math.PI * (1 - k),
    s = u * L;
  if (turn < 1e-3) return { x: cx + s, y: cy1, nx: 0, ny: -1 };
  const R = L / turn,
    a = u * turn,
    top = cy0 - R0 + (cy1 - (cy0 - R0)) * k;
  return { x: cx + R * Math.sin(a), y: top + R * (1 - Math.cos(a)), nx: Math.sin(a), ny: -Math.cos(a) };
}
```

## Appendix C: the thread

In the project: `lib/draw/thread.ts`. Rendered as strip, timeline with one and three rows, sample pair and history glyph, at 1440 and 390 px.

```js
/** The thread of one recording, as SVG path strings in CSS pixels.
 *  One function for every size: minute strip, timeline, sample pair, history glyph and print.
 *  from, to      seconds shown in this row
 *  centre        y of the middle line; pitch: px for 5 semitones up or down; half: px at full loudness */
export function threadGeometry(
  { segments, pauses, track, durationSec },
  { from, to, width, centre, pitch, half },
) {
  const { hopSec, level, f0 } = track;
  const x = (t) => ((t - from) / (to - from)) * width;
  const voiced = Array.from(f0)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  const median = voiced[voiced.length >> 1] || 1;
  const offset = (hz) => Math.max(-1, Math.min(1, (12 * Math.log2(hz / median)) / 5)) * pitch;

  // Pitch height for every frame. Gaps are filled only from the same stretch of speech.
  const rise = new Float32Array(level.length);
  for (const s of segments) {
    const a = Math.max(0, Math.floor(s.startSec / hopSec)),
      b = Math.min(level.length - 1, Math.ceil(s.endSec / hopSec));
    let last = -1;
    for (let i = a; i <= b; i++) {
      if (!f0[i]) continue;
      const here = offset(f0[i]);
      const start = last < 0 ? here : rise[last];
      for (let j = last < 0 ? a : last + 1; j <= i; j++)
        rise[j] = last < 0 ? here : start + ((here - start) * (j - last)) / (i - last);
      last = i;
    }
    if (last >= 0) for (let j = last + 1; j <= b; j++) rise[j] = rise[last];
  }
  if (segments.length) {
    const first = Math.floor(segments[0].startSec / hopSec),
      end = Math.min(level.length - 1, Math.ceil(segments.at(-1).endSec / hopSec));
    rise.fill(rise[first], 0, first);
    rise.fill(rise[end], end);
  }
  const at = (list, t) => {
    const p = Math.max(0, Math.min(list.length - 1, t / hopSec)),
      i = Math.floor(p);
    return list[i] + ((list[i + 1] ?? list[i]) - list[i]) * (p - i);
  };
  const y = (t) => centre - at(rise, t);
  const n = (v) => +v.toFixed(1);

  const speech = [];
  for (const s of segments) {
    if (s.endSec <= from || s.startSec >= to) continue;
    const a = Math.max(from, s.startSec),
      b = Math.min(to, s.endSec),
      times = [a];
    for (let i = Math.floor(a / hopSec) + 1; i * hopSec < b; i++) times.push(i * hopSec);
    times.push(b);
    const points = times.map((t) => {
      const p = (t - s.startSec) / (s.endSec - s.startSec);
      return [
        n(x(t)),
        y(t),
        1.4 + half * at(level, t) * Math.sin(Math.PI * Math.min(1, Math.max(0, p))) ** 0.35,
      ];
    });
    const line = (k) => points.map(([px, py, h]) => `${px} ${n(py + k * h)}`);
    speech.push({
      outline: `M${line(-1).join("L")}L${line(1).reverse().join("L")}Z`,
      strands: [-0.5, 0, 0.5].map((k) => `M${line(k).join("L")}`),
    });
  }

  // Everything that is not speech is one line, so the thread never breaks.
  const line = (a, b, kind) => {
    const c = Math.max(from, a),
      d = Math.min(to, b);
    if (d <= c) return null;
    const mix = (t) => y(a) + (y(b) - y(a)) * ((t - a) / (b - a || 1));
    return { kind, x1: n(x(c)), y1: n(mix(c)), x2: n(x(d)), y2: n(mix(d)) };
  };
  const ends = segments.length
    ? [line(0, segments[0].startSec, "rest"), line(segments.at(-1).endSec, durationSec, "rest")]
    : [line(0, durationSec, "rest")];
  const lines = [
    ...ends,
    ...segments.slice(1).map((s, i) => {
      const a = segments[i].endSec,
        ms = (s.startSec - a) * 1000;
      return line(a, s.startSec, ms > 1000 ? "long" : ms > 500 ? "short" : "micro");
    }),
  ].filter(Boolean);

  // The length is written in the row that holds the middle of the pause.
  const labels = pauses
    .filter((p) => p.durationMs > 1000)
    .map((p) => ({
      mid: (p.startSec + p.endSec) / 2,
      a: p.startSec,
      b: p.endSec,
      seconds: p.durationMs / 1000,
    }))
    .filter((p) => p.mid >= from && p.mid < to)
    .map((p) => ({
      x: n(Math.min(width - 18, Math.max(18, (x(Math.max(from, p.a)) + x(Math.min(to, p.b))) / 2))),
      seconds: p.seconds,
    }));
  return { x, y, speech, lines, labels };
}
```
