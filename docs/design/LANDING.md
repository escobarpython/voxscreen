# VoxScreen v2: landing page (`/`)

Tokens, components and motion values are defined in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). All copy is in section 11, in the three languages.

**What the page must do:** in ten seconds, a judge or a visitor understands that VoxScreen listens to one minute of speech, draws it, and does not diagnose. Then they start a screening or open a sample.

## 1. Page order

| # | Section | Background | Main visual |
|---|---|---|---|
| 1 | Header | parchment | Mark, language switch |
| 2 | Hero | parchment, grain | Living Voice-Ribbon on a ruler of seconds |
| 3 | How it works | parchment | One stage that changes with three steps |
| 4 | Biomarker Explorer | parchment, one alabaster sheet | Four animated explanations |
| 5 | The words change, the thread holds | `emerald-deep`, full width | Three languages set like a musical score |
| 6 | Two samples | parchment, one sheet in two halves | Real sample data, same time scale |
| 7 | History | parchment | Existing history panel, new design |
| 8 | What it is, what it is not | parchment | Text only |
| 9 | Footer | linen | Text, motion toggle |

Section 5 is the only dark area on the site.

### Performance budget

| Item | Limit |
|---|---|
| Largest element (LCP) | The headline text, under 1.8 s on a mid-range phone with 4G |
| Client JavaScript for this page, compressed, above the framework | 45 KB |
| Fonts | 199 KB for Latin text, two files preloaded |
| Images | None. Everything is SVG or canvas |
| Layout shift | Under 0.02. The hero stage has a fixed height before the canvas starts |

## 2. Header

Height 80 px, 72 px on phones. Not sticky on the landing page. Same component on both routes.

```
Desktop  [~-~ VoxScreen]                     Como funciona   Histórico   ( PT | EN | ES )
Phone    [~-~ VoxScreen]                                     ( PT | EN | ES )  [menu]
```

- Mark and word link to `/`.
- "Como funciona" links to `/#how`, "Histórico" to `/#history`. Both work from `/screen`. v1 hid these links on phones; the menu brings them back.
- Text links: 17 px / 500, 48 px high, underline 2 px `emerald` drawn from the left in 200 ms on hover and focus.
- Phone menu: a popover (`popover="auto"`) under the header, full width minus gutters, rows of 56 px: Início, Como funciona, Histórico, Pausar movimento.

## 3. Hero

### Layout at 1440 × 900 (measured)

```
y=0    ┌──────────────────────────────────────────────────────────────────────────┐
       │ ~-~ VoxScreen                   Como funciona   Histórico   ( PT EN ES ) │ 80
y=102  │ Um minuto de fala,                                                       │
       │ visto de perto.                                          99 px serif     │
y=316  │ Descreva uma cena de cozinha em voz alta. O VoxScreen mede               │
       │ pausas, ritmo e tom de voz e mostra o que encontrou.     21 px           │
y=412  │ (Começar triagem) (Ver uma amostra)  Triagem indicativa.                 │ 60
       │                                      Não é um diagnóstico.               │
y=500  │      ╱╲╱╲╱╲                       ◯                      ╱╲╱╲            │
       │  ~~~════════════~~~ ─────── ~~~~~╱ ╲━━━━━━━━━━━━━ ~~~═════════~~~        │ ribbon
       │      ╲╱╲╱╲╱                                              ╲╱╲╱            │
y=806  │──┬────┬────┬────┬────┬────┬────┬────┬────┬────┬────┬────┬────┬───────────│ ruler
       │ 1 s  2 s  3 s  4 s  5 s  6 s  7 s  8 s  9 s                              │
y=846  │ Na cozinha, uma criança tenta…  0,7 s  A pia…  é…  pausa de 1,4 s  a pia…│
y=880  └──────────────────────────────────────────────────────────────────────────┘
```

### Layout at 390 × 844 (measured)

```
┌──────────────────────────────┐
│ ~-~ VoxScreen   (PT EN ES) ≡ │ 72
│ Um minuto de fala,           │ 38 px, 2 lines in all languages
│ visto de perto.              │
│ Descreva uma cena de cozinha │ 19 px
│ em voz alta. O VoxScreen…    │
│ (     Começar triagem      ) │ 60, full width
│ (     Ver uma amostra      ) │ 60, ends at y=470
│ Triagem indicativa. Não é um │ 17 px, centred
│ diagnóstico.                 │
│    ◯                ╱╲╱╲     │
│ ~~╱ ╲━━━━━━━━━ ~~~═══════~~~ │ 250 px stage, seconds 4.6 to 10
│──┬────┬────┬────┬────┬────┬──│ ruler at y=763
│ 5 s  6 s  7 s  8 s  9 s      │
│  a pia está transbordando.   │ one caption, 25 px serif, centred
└──────────────────────────────┘
```

### Exact values

| Element | Value |
|---|---|
| Headline top space | 22 px under the header |
| Headline to lede | 22 px (phone 20 px) |
| Lede to buttons | 28 px |
| Ethics line | 17 px / 500, `ink-2`, 32 px to the right of the second button. Two lines on desktop. On phones one centred line, 14 px below the buttons, with a normal space between the sentences |
| Stage | Full viewport width, 450 px high, `margin-top: -116px`, behind the text (`z-index: 0`, `pointer-events: none` on the box, pointer tracked on the hero section). Phone: 250 px high, `margin-top: 0` |
| Hero section | `overflow-x: clip`. Without it the last tick causes 1 px of sideways scroll (seen in the prototype) |
| Second lines | 1 px `#E3DCCC`, one per second, lower 62% of the stage, mask `linear-gradient(transparent, #000 60%)` |
| Ruler | 1 px `ink` line. Ticks every 0.5 s: 8 px, and 14 px on whole seconds. Labels 16 px mono, `ink-2`, 12 px below the line |
| Words row, 1120 px and wider | Newsreader `clamp(1.1875rem, 1.6vw, 1.4375rem)`, one line each, `white-space: nowrap`, 14 px below the ruler labels |
| Words row, narrower | One centred caption, 25 px serif, that follows the reader |

Words row, left edge as a share of the viewport width. These positions were checked in the three languages at 1280 and 1440 px.

| Time | Left | PT | EN | ES |
|---|---|---|---|---|
| 0.3 to 4.1 s | 2.5% | Na cozinha, uma criança tenta alcançar o pote de biscoitos. | In the kitchen, a child reaches for the cookie jar. | En la cocina, un niño intenta alcanzar el tarro de galletas. |
| 4.1 to 4.8 s | 41.5%, 7% wide, centred | 0,7 s | 0.7 s | 0,7 s |
| 4.8 to 5.5 s | 47.6% | A pia… | The sink… | El fregadero… |
| 5.5 to 6.2 s | 56.5% | é… | um… | eh… |
| 6.2 to 7.6 s | 62%, 14% wide, centred | pausa de 1,4 s | 1.4 s pause | pausa de 1,4 s |
| 7.6 to 9.7 s | 76% | a pia está transbordando. | the sink is overflowing. | el fregadero se desborda. |

Pause labels: mono 16 px / 500, `short-ink` for 0.7 s, `long-ink` for 1.4 s.

### 3.1 The Voice-Ribbon

One canvas. `x` is time, so the drawing is a real diagram of the sentence printed under it, not decoration. Full source in the appendix. It was rendered at 390, 820, 1280 and 1440 px in the three languages.

**Data.** Six events over ten seconds:

| From | To | Kind | Loudness |
|---|---|---|---|
| 0.30 | 4.10 | voice | 0.64 |
| 4.10 | 4.80 | short pause | |
| 4.80 | 5.50 | voice | 0.50 |
| 5.50 | 6.20 | hesitation | |
| 6.20 | 7.60 | long pause | |
| 7.60 | 9.72 | voice | 0.74 |

**Prepare once per resize.** Sample the width every 4 px, and every 1.6 px inside the loop so it stays round. For each sample store loudness, loudness with syllables, pitch, loop progress and pause strength. Smooth every edge with a smoothstep of about 0.25 s, so strands gather before a pause and open after it.

- Syllables: 4.4 per second, each with its own height from a fixed hash. No `Math.random()`, so server, client and every reload agree.
- Pitch: `0.58·sin(1.35s + 0.4) + 0.30·sin(2.9s + 1.7) + 0.12·sin(6.1s + 0.3)`.

**Draw each frame.** For strand `i` of `N`, with `u` from −1 to 1:

1. Centre line: `baseY(s) − pitch · 0.115·H`. `baseY` rises from 62% to 45% of the height on desktop and stays at 52% on phones.
2. Spread: `R = 1 + loudness · 0.315·H · breath`, where `breath = 1 + 0.06·sin(0.967·T − 0.75·s)`. That is one breath every 6.5 s, travelling along the thread. Outer strands follow syllables more than inner ones.
3. Twist: treat the strands as an ellipse seen from the side and rotate it slowly along `s`. This gives the bundle its body. `y = centre + R·(u·cos φ + 0.30·√(1−u²)·sin φ)`.
4. Loop: inside the hesitation, add one full circle. Radius is the smaller of `0.088·H` and `0.42 ×` the width of the event in px. Without the second limit the loop overlaps the pause on tablets.
5. Pointer and language wave, below.
6. Join points with quadratic curves through midpoints. Straight segments show kinks.

**Colour.** Three greens in turn: `#8AB2A1`, `#2F7360`, `#1B4D3E`, at 62%, 66% and 86% opacity, widths 0.9, 1.0 and 1.2 px. Horizontal gradients blend to amber in the short pause and crimson in the long one. The outermost strands get a second pass in terracotta, visible only where syllables are loud.

**Strands:** 48 from 700 px up, 28 below.

### 3.2 What moves

| Behaviour | Trigger | Detail |
|---|---|---|
| Weave in | Fonts ready and first time in view | `reveal` 0 to 1 in 2400 ms, linear. The thread grows from the left as one line and opens into strands behind the tip. Ruler ticks and words appear as the tip passes: opacity 0 to 1 in 200 ms |
| Breath | Always | 6.5 s, ±6% of the spread |
| Reader | After the weave | A terracotta dot, radius 6 px with a 2 px parchment ring, rides the centre line at real speed: 10 s to cross, then 3 s of rest at the end, then again. A 1 px terracotta line at 40% opacity drops from it to the ruler |
| Word highlight | Reader inside an event | Current word or pause label gets a 2 px terracotta underline, drawn in 200 ms. Other words stay `ink` |
| Phone caption | Reader enters a new event | Text swaps with a 160 ms fade. The reader runs from 4.6 s to 10 s |
| Pluck | Pointer over the hero | The thread bends away from the pointer, as if a finger pressed it. Shape `exp(−(Δx/95)²)`, at most 20 px. Spring: stiffness 90, damping 13, so it settles in about 600 ms with one soft overshoot. Touch: only on a horizontal drag, and it never blocks scrolling (`touch-action: pan-y`) |
| Language wave | Language switch | A front crosses from left to right in 900 ms and lifts the thread by up to 7% of the height. Each phrase changes language when the front passes it. The thread stays the same: this is the message of section 5, shown early |

**Text alternative.** The canvas is `aria-hidden`. Beside it, a visually hidden sentence in the current language, for example: "Exemplo: dez segundos de fala desenhados como um fio. O fio se abre quando a voz fica mais forte, dá um laço em “é…”, fica fino e âmbar numa pausa de 0,7 segundo e fino e vermelho numa pausa de 1,4 segundo."

**Reduced motion or motion paused.** One complete frame at `T = 4`. All words visible. On phones the caption shows the whole sentence with its pauses, on two or three lines. No reader dot.

### 3.3 Quality governor

Measured in Chrome 157 **without a GPU**, so painting is done by the processor. This is the worst case, not a normal computer:

| Level | Width | Frames per second | Time in `draw()` |
|---|---|---|---|
| A, 48 strands, 4 px | 1440 px | 19 | 3.3 ms |
| B, 36 strands, 5 px | 1440 px | 24 | 2.2 ms |
| C, 28 strands, 6 px | 1440 px | 34 | 1.6 ms |
| D, 20 strands, 8 px | 1440 px | 45 | 0.9 ms |
| Phone, 28 strands, 4 px | 390 px at 2× | 14 | 1.5 ms |

The drawing code is cheap at every level. Painting the pixels is the cost, and `draw()` does not see it.

Because of that, quality follows the real time between frames, not the time spent in `draw()`:

1. Keep the last 30 frame intervals. Skip the first 30 frames after a start.
2. If their median is above 22 ms, go down one level. If it stays under 13 ms for 5 s, go up one level, but only once per page view.
3. Levels: **A** 48 strands, 4 px spacing. **B** 36 strands, 5 px. **C** 28 strands, 6 px. **D** 20 strands, 8 px, drawing every second frame.
4. On a resize keep the level. On phones start at C's strand count, as listed above.
5. Device pixel ratio is capped at 2 at level A and at 1.5 from level B down.

**Not yet verified:** frame rate on a real laptop and phone with a GPU. That check is in [QA_CHECKLIST.md](QA_CHECKLIST.md).

## 4. How it works

`id="how"`. A real sequence, so it is an ordered list with numbers.

### Desktop

```
 Três passos, um minuto.

 1  Observe                          ┌───────────────────────────────────┐
    Olhe a cozinha com calma…        │                                   │
                                     │   sticky stage, 7 columns         │
 2  Fale por até 60 segundos         │   620 × 465 px, top: 120px        │
    Conte em voz alta…               │                                   │
                                     │   step 1: scene, three circles    │
 3  Veja o mapa da sua fala          │   step 2: dial fills              │
    Pausas, ritmo, tom…              │   step 3: ring opens into a line  │
                                     └───────────────────────────────────┘
```

- Left, 5 columns: each step is a block `min-height: 56vh`, centred vertically. Number in mono 22 px, `emerald`. Title `title-2`. Text `body`.
- The step whose centre is closest to 50% of the viewport is active. Its number sits in a filled 48 px emerald circle. The others have a 1.5 px `edge` ring. Text contrast does not change between states.
- The page scrolls normally. Nothing takes over the scroll wheel.

### Phone

Three blocks one after the other, each with its own drawing above its text: drawing 347 px wide, 4:3 for step 1, 260 px high for steps 2 and 3. Each plays once when it enters.

### Stage drawings

| Step | Drawing | Animation, once per entry |
|---|---|---|
| 1 | The kitchen scene, still, in its plate | Three hand-drawn circles, drawn one after the other around the falling cookie, the overflowing sink and the dog. 700 ms each, 250 ms apart, `stroke-dashoffset`, `--ease-in-out` |
| 2 | The dial from `/screen`, filled with sample 1 | 60 s run in 6 s. The number counts down. Same `drawDial()` code |
| 3 | The dial opens into a line | `place()` from SCREEN_AND_RESULTS.md, `k` 0.1 to 1 in 1000 ms, `--ease-in-out`. Then two pause labels are drawn in |

**The hand-drawn circles** (rendered). An SVG on top of the scene with the same `viewBox`. Centres in scene units: cookie (456, 432) r 58, sink (764, 640) r 125, dog (1026, 505) r 108. A path of 72 short lines, with `q` from 0 to 1:

```
angle = −1.9 + 6.72·q                                     a bit more than one turn, so the ends overlap
radius = r · (1 + 0.035·sin(2·angle + 0.6) + 0.05·q)      slightly uneven, slowly opening
```

Two strokes with round caps: `alabaster`, 13 units wide at 80% opacity, then `now`, 7 units wide.

Between steps the stage content changes with a left-to-right wipe, 560 ms, `--ease-out`. Going back up runs it from the right. Reduced motion: direct swap, final state.

## 5. Biomarker Explorer

Four measures. Each explains itself with one small moving drawing. All four drawings were rendered at 1440 and 390 px.

```
Desktop
 O que a voz mostra além das palavras
 ┌──────────────────┬──────────────────────────────────────────────────┐
 │ ─  Pausas        │                                                  │
 │ ∿  Tom de voz    │               drawing, 340 px high               │
 │ ▦  Variedade…    │                                                  │
 │ ◯  Hesitações    ├──────────────────────────────────────────────────┤
 │                  │ O que é        Referência        Também muda com │
 └──────────────────┴──────────────────────────────────────────────────┘
      4 columns                        8 columns

Phone
 ( Pausas ) ( Tom de voz )        2 × 2 pills, 56 px high
 ( Variedade ) ( Hesitações )
 ┌──────────────────────────┐
 │ drawing, 320 px high     │
 ├──────────────────────────┤
 │ O que é …                │
 │ Referência …             │
 │ Também muda com …        │
 └──────────────────────────┘
```

**Behaviour**

- `role="tablist"`, vertical on desktop. Arrow keys move, Home and End jump, selection follows focus.
- Mouse: hovering a tab for 120 ms selects it. Click and tap select at once. Leaving does not reset.
- Tab rows on desktop are 80 px high: 48 × 24 px sample of the mark, name in `title-2`. The active one has the sheet's alabaster background and joins the drawing. The others are parchment with a hairline.
- The visual plays when it is at least 40% visible and selected. It loops with a 1.6 s rest on its most telling frame. A play/pause button (48 px) sits at the lower right of the stage.
- Changing tabs: old drawing out in 120 ms, new one starts from zero.
- All drawings measure the stage with a `ResizeObserver` and draw in CSS pixels. Text never scales down.
- Reduced motion: the resting frame, still.

### 5.1 Pauses

A sentence with a gap that grows: `gapSentence`, on phones `gapSentencePhone`.

| Part | Geometry (`W` = stage width, `H` = height) |
|---|---|
| Words | Serif, baseline at `0.50·H`. Size: the largest that fits, up to 38 px desktop and 27 px phone: measure both phrases and solve for `W − 56` with the gap at 1.4 s |
| Thread | 46 px below the baseline. Under words a sine wave, amplitude 11 px, period 26 px, 3 px stroke, `voice`. In the gap a straight line, 3.5 px |
| Dimension line | 70 px above the baseline, 1.5 px `ink`, 18 px end ticks |
| Thresholds | Dots of 5 px radius on that line at 0.5 s (`short`) and 1.0 s (`long`), each appearing when the gap reaches it |
| Counter | Mono 22 px / 600, 22 px above the line. Colour: `emerald`, then `short-ink`, then `long-ink` |
| Caption | 17 px, lower left: "Breve", "Curta: acima de 0,5 s", "Longa: acima de 1 s" |

Timeline, 5.6 s: gap 0.2 s holds 500 ms. It grows to 1.4 s over 3600 ms, linear, so the growth itself feels like time. It holds 1500 ms. Scale: 120 px per second on desktop, 64 px on phones.

### 5.2 Pitch

Two voices over the same three seconds.

- Axis: 100, 150 and 200 Hz, hairline rules, 16 px mono labels at the left, plot from x = 84 to `W − 24`.
- Varied voice: `152 + 30·sin(7.2u + 0.4) + 16·sin(15u + 1)` Hz, 3.5 px solid `voice`, drawn from left to right in 3600 ms, linear.
- Flat voice: `132 + 3.5·sin(9u)` Hz, 2.5 px dotted `#6B736E`, dash `2 7`, round caps, always complete.
- Head: terracotta dot, radius 8 px, 3 px alabaster ring. Label "148 Hz", mono 20 px / 600, 16 px to the right and 14 px above. Give the label a 6 px alabaster outline (`paint-order: stroke`), and move it to the left side when `x > W − 96`. Both problems appeared in the first render.
- Caption: "Linha cheia: voz que varia. Pontilhada: voz mais plana."

### 5.3 Word variety (MATTR)

HTML text, so it wraps and can be read by a screen reader.

- Passage of 24 words. PT: "A menina espera a bolacha cair e o menino sobe no banco e a pia transborda e o gato olha a menina da janela". EN: "A girl waits for the cookie to fall while the boy climbs the stool and the sink overflows and the cat watches from above". ES: "La niña espera la galleta y el niño sube al taburete y el fregadero rebosa y el gato mira a la niña desde allí". All three start with 15 different words out of 20. The five windows average 0.76, 0.75 and 0.76 (computed with the project's own code).
- A window of 20 words has an `emerald-tint` background and `ink` text. Words outside are `ink-3`. Words already seen inside the window have the blue double underline.
- Below the text, 20 cells, 20 px high, 3 px apart: solid `voice` for a new word, blue stripes for a repeat.
- Counter, 20 px / 600: "15 de 20 diferentes = 0,75". **Compute it from the words, never type it.**
- The window moves one word every 900 ms, five positions, then rests on the last one and shows the average of all windows: that average is the MATTR.
- Phone text 23 px, line height 1.62. The stage needs 320 px so the text does not touch the cells.

### 5.4 Hesitations

- One violet thread, 3.5 px, at `0.46·H`, from edge to edge minus 20 px.
- It is drawn from left to right in 3600 ms and ties a loop at 16%, 40%, 62% and 86% of the width. Loop size `r` = 20 px (phone 15 px). Path of one loop, starting at `x − 1.5r`: `c 1.9r 0, 2.5r −2.1r, 1.5r −2.1r s −0.4r 2.1r, 1.5r 2.1r`.
- Above each loop its sound, serif 32 px (phone 25 px), appearing when the loop closes. PT "é… hã… né… é…", EN "um… uh… like… um…", ES "eh… em… pues… eh…".
- Below, a scale from 0 to 10 with the reference band 0 to 3 and a violet dot that steps to 1, 2, 3, 4. Label "4 hesitações".

### 5.5 Text under the drawing

Three short columns from section 11. On phones, one after the other. The third one, "Também muda com", is required: it is where the page says that ordinary things change these numbers.

## 6. The words change, the thread holds

Full-width `emerald-deep`, padding `clamp(80px, 10vw, 144px)` top and bottom. Text `parchment`.

The hero sentence appears in the three languages, one below the other, and **the pauses line up**. Different words, same silences.

```
 As palavras mudam. O fio continua.

 Português  Na cozinha, uma criança tenta…  ──────  A pia… é…       ━━━━━━━━━━━━  a pia está transbordando.
 English    In the kitchen, a child…        ──────  The sink… um…   ━━━━━━━━━━━━  the sink is overflowing.
 Español    En la cocina, un niño…          ──────  El fregadero… eh… ━━━━━━━━━━━━  el fregadero se desborda.
                                            0,7 s                   1,4 s

 [How the study connects]                                [Honest limits]
```

- Desktop (rendered at 1440 px): CSS grid, columns `104px minmax(0,1.55fr) 72px minmax(0,.86fr) 144px minmax(0,1fr)`, 20 px between columns, 34 px between rows, `align-items: center`. The two pause columns have the ratio 0.7 : 1.4. The first sentence takes two lines in every language. The pause lines sit at the middle of each row, so they still line up.
- The lengths "0,7 s" and "1,4 s" stand once, above the first row, centred on their columns.
- Sentences: serif 26 px, line height 1.3 (phone 24 px, 1.75). The language in use is `parchment`; the others are `mint`. Language names: sans 17 px.
- Pause lines: 3 px, `short-light` `#F0B658` and `now-light` `#F0A27C`, at the middle of the row. One vertical 1 px `mint` line at 30% opacity joins the three rows at each pause edge.
- Phone (rendered): three blocks. Inside each, the text runs on and pauses are inline chips: 1.5 px border and text in the light amber or light terracotta, no fill.
- Animation, once: the two pause columns are drawn first, all three rows together, 900 ms. Then the vertical joins, 300 ms. The words are there from the start.
- Below, two paragraphs side by side: how the study connects, and the limits. The citation is a normal link in `mint`, underlined, to `https://doi.org/10.5753/eramiars.2025.16670`.

## 7. Two samples

One sheet, two halves, one shared time ruler.

```
 Duas gravações de exemplo
 São vozes sintéticas, criadas para a demonstração. Nenhuma pessoa real foi gravada.
 ┌────────────────────────────────────┬─────────────────────────────────────┐
 │ Fala fluente                       │ Muitas pausas e hesitações          │
 │ ≈≈≈≈─≈≈≈≈≈─≈≈≈─≈≈≈≈─≈≈≈─≈≈≈≈       │ ≈━━≈≈≈━━━≈≈≈━━≈≈─≈━━━≈≈≈─≈━━━≈≈     │
 │ └──┬──┬──┬──┬                      │ └──┬──┬──┬──┬                       │
 │ Índice 9, baixa                    │ Índice 70, elevada                  │
 │ (Ver este resultado)               │ (Ver este resultado)                │
 └────────────────────────────────────┴─────────────────────────────────────┘
```

- The thread uses `threadGeometry()` (SCREEN_AND_RESULTS.md, Appendix C) with `centre: 62, pitch: 12, half: 22` in an SVG 136 px high. Both halves show 0 to 50 s, so the eye can compare them. Tight lines 3 px. Loops at y = 18, never closer than 14 px to an edge.
- Ruler at y = 104 with a tick every 10 s. Labels "0 s" to "50 s"; on phones only 0, 20 and 40 s, because "40 s" and "50 s" collided in the render.
- Data and index come from the same analysis code that runs on `/screen`. The script `scripts/build-samples.mts` ([IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), section 5) writes one small JSON file per language. Do not type the numbers.
- Buttons link to `/screen#sample-1` and `/screen#sample-2`. The page opens with the result already prepared.
- Phone: stacked, hairline between them.
- Animation: both threads are drawn at the same time, 2000 ms, linear. Both recordings last about 40 s, and the hesitant one says less than half as many words (46 against 105 in Portuguese). Print that under each index: "105 palavras em 43 s", "46 palavras em 39 s".

## 8. History

`id="history"`, kept from v1 so existing links work. Component and states in [SCREEN_AND_RESULTS.md](SCREEN_AND_RESULTS.md), section 10. Empty state: one sentence and the primary button.

## 9. What it is, what it is not

Two columns, a headline above, no icons, no boxes. One hairline between the columns. Three short sentences on each side. Below them, full width, the privacy paragraph.

## 10. Footer

`linen` background, 48 px padding. Mark and word. One line: "Demonstração para o HackTheCure 2026. Triagem indicativa, não é um diagnóstico." Links: Como funciona, Histórico, Estudo. At the right the motion toggle. v1 says 2025; use 2026.

## 11. Copy

| Key | PT | EN | ES |
|---|---|---|---|
| `heroTitle` | Um minuto de fala,⏎visto de perto. | One minute of speech,⏎seen up close. | Un minuto de habla,⏎visto de cerca. |
| `heroBody` | Descreva uma cena de cozinha em voz alta. O VoxScreen mede pausas, ritmo e tom de voz e mostra o que encontrou. | Describe a kitchen scene out loud. VoxScreen measures pauses, pace and tone of voice, and shows you what it found. | Describe una escena de cocina en voz alta. VoxScreen mide pausas, ritmo y tono de voz, y muestra lo que encontró. |
| `start` | Começar triagem | Start screening | Comenzar cribado |
| `seeSample` | Ver uma amostra | See a sample | Ver una muestra |
| `ethicsShort` | Triagem indicativa. Não é um diagnóstico. | Indicative screening. Not a diagnosis. | Cribado indicativo. No es un diagnóstico. |
| `navHow` | Como funciona | How it works | Cómo funciona |
| `navHistory` | Histórico | History | Historial |
| `howTitle` | Três passos, um minuto. | Three steps, one minute. | Tres pasos, un minuto. |
| `how1Title` | Observe | Look | Observa |
| `how1Body` | Olhe a cozinha com calma. Muita coisa acontece ao mesmo tempo. | Take in the kitchen. A lot is happening at once. | Mira la cocina con calma. Pasan muchas cosas a la vez. |
| `how2Title` | Fale por até 60 segundos | Speak for up to 60 seconds | Habla hasta 60 segundos |
| `how2Body` | Conte em voz alta o que você vê, como contaria a alguém ao telefone. | Say what you see out loud, as you would to someone on the phone. | Cuenta en voz alta lo que ves, como se lo contarías a alguien por teléfono. |
| `how3Title` | Veja o mapa da sua fala | See the map of your speech | Mira el mapa de tu habla |
| `how3Body` | Pausas, ritmo, tom e palavras aparecem numa linha do tempo que você pode ouvir e explorar. | Pauses, pace, pitch and words appear on a timeline you can play and explore. | Las pausas, el ritmo, el tono y las palabras aparecen en una línea de tiempo que puedes escuchar y explorar. |
| `explorerTitle` | O que a voz mostra além das palavras | What a voice shows beyond the words | Lo que la voz muestra más allá de las palabras |
| `whatIs` | O que é | What it is | Qué es |
| `reference` | Referência ilustrativa | Illustrative reference | Referencia ilustrativa |
| `alsoChanges` | Também muda com | Also changes with | También cambia con |
| `pausesWhat` | O silêncio entre uma palavra e outra. Todo mundo faz pausas para respirar, pensar ou escolher a palavra. | The silence between one word and the next. Everyone pauses to breathe, think or choose a word. | El silencio entre una palabra y otra. Todo el mundo hace pausas para respirar, pensar o elegir la palabra. |
| `pausesRef` | Até 5 pausas acima de 0,5 s e até 2 acima de 1 s por gravação | Up to 5 pauses over 0.5 s and up to 2 over 1 s per recording | Hasta 5 pausas de más de 0,5 s y hasta 2 de más de 1 s por grabación |
| `pausesAlso` | Cansaço, nervosismo, falar em outro idioma | Tiredness, nerves, speaking another language | Cansancio, nervios, hablar en otro idioma |
| `pitchWhat` | A altura da voz, medida em hertz (F0). Ela sobe e desce enquanto falamos. | How high or low the voice is, measured in hertz (F0). It rises and falls as we speak. | La altura de la voz, medida en hercios (F0). Sube y baja mientras hablamos. |
| `pitchRef` | Variação entre 15 e 80 Hz | Variation between 15 and 80 Hz | Variación entre 15 y 80 Hz |
| `pitchAlso` | Idade, resfriado, humor, microfone | Age, a cold, mood, the microphone | Edad, resfriado, estado de ánimo, micrófono |
| `varietyWhat` | Quantas palavras diferentes aparecem a cada 20 ditas. O nome técnico é MATTR. | How many different words appear in every 20 spoken. The technical name is MATTR. | Cuántas palabras diferentes aparecen de cada 20 dichas. El nombre técnico es MATTR. |
| `varietyRef` | Entre 0,65 e 0,95 | Between 0.65 and 0.95 | Entre 0,65 y 0,95 |
| `varietyAlso` | O assunto, o tempo de fala, o jeito de contar | The topic, how long one speaks, storytelling style | El tema, el tiempo de habla, la forma de contar |
| `hesitationWhat` | Sons como “é”, “hã” e “né”, que ganham tempo enquanto a frase se forma. | Sounds such as “um” and “uh” that buy time while a sentence takes shape. | Sonidos como “eh” y “em”, que ganan tiempo mientras se forma la frase. |
| `hesitationRef` | Até 3 por gravação | Up to 3 per recording | Hasta 3 por grabación |
| `hesitationAlso` | Timidez, pressa, costume da região | Shyness, hurry, regional habits | Timidez, prisa, costumbres de la región |
| `bandTitle` | As palavras mudam. O fio continua. | The words change. The thread holds. | Las palabras cambian. El hilo sigue. |
| `bandStudy` | O estudo que inspira o VoxScreen procurou, na fala, sinais que aparecem em mais de um idioma. Por isso medimos pausas, ritmo e tom, e não só as palavras. | The study that inspires VoxScreen looked for signs in speech that appear in more than one language. That is why we measure pauses, pace and pitch, and not only words. | El estudio que inspira a VoxScreen buscó en el habla señales que aparecen en más de un idioma. Por eso medimos pausas, ritmo y tono, y no solo las palabras. |
| `bandLimits` | O estudo usou dados em inglês e português. O espanhol é uma extensão nossa, sem validação. O índice é uma soma simples feita para demonstração, não o modelo do estudo. | The study used English and Portuguese data. Spanish is our own extension and has not been validated. The index is a simple sum made for demonstration, not the study's model. | El estudio usó datos en inglés y portugués. El español es una extensión nuestra, sin validación. El índice es una suma simple hecha para demostración, no el modelo del estudio. |
| `bandCite` | Dopke et al., ERAMIA-RS 2025 | same | same |
| `samplesTitle` | Duas gravações de exemplo | Two example recordings | Dos grabaciones de ejemplo |
| `samplesBody` | São vozes sintéticas, criadas para a demonstração. Nenhuma pessoa real foi gravada. | These are synthetic voices made for the demo. No real person was recorded. | Son voces sintéticas, creadas para la demostración. No se grabó a ninguna persona real. |
| `sample1` | Fala fluente | Fluent speech | Habla fluida |
| `sample2` | Muitas pausas e hesitações | Many pauses and hesitations | Muchas pausas y vacilaciones |
| `sampleFacts` | {w} palavras em {s} s | {w} words in {s} s | {w} palabras en {s} s |
| `gapBrief` | Breve | Brief | Breve |
| `gapShort` | Curta: acima de 0,5 s | Short: over 0.5 s | Corta: más de 0,5 s |
| `gapLong` | Longa: acima de 1 s | Long: over 1 s | Larga: más de 1 s |
| `gapSentence` | A pia… está transbordando. | The sink… is overflowing. | El fregadero… se desborda. |
| `gapSentencePhone` | A pia… transborda. | The sink… overflows. | El fregadero… rebosa. |
| `pitchCaption` | Linha cheia: voz que varia. Pontilhada: voz mais plana. | Solid line: a voice that varies. Dotted: a flatter voice. | Línea continua: voz que varía. Punteada: voz más plana. |
| `varietyCount` | {n} de 20 diferentes = {v} | {n} of 20 different = {v} | {n} de 20 diferentes = {v} |
| `hesitationCount` | {n} hesitações | {n} hesitations | {n} vacilaciones |
| `hesitationCountOne` | 1 hesitação | 1 hesitation | 1 vacilación |
| `sampleOpen` | Ver este resultado | See this result | Ver este resultado |
| `historyTitle` | Histórico neste aparelho | History on this device | Historial en este dispositivo |
| `historyEmpty` | Suas triagens aparecem aqui e ficam só neste aparelho. | Your screenings appear here and stay on this device only. | Tus cribados aparecen aquí y se quedan solo en este dispositivo. |
| `isTitle` | O que o VoxScreen é, e o que não é | What VoxScreen is, and what it is not | Lo que VoxScreen es, y lo que no es |
| `is1` | Uma demonstração de pesquisa. | A research demonstration. | Una demostración de investigación. |
| `is2` | Uma leitura indicativa de pausas, ritmo, tom e palavras. | An indicative reading of pauses, pace, pitch and words. | Una lectura indicativa de pausas, ritmo, tono y palabras. |
| `is3` | Um ponto de partida para conversar com um profissional de saúde. | A starting point for a conversation with a health professional. | Un punto de partida para hablar con un profesional de salud. |
| `not1` | Não é um diagnóstico. | It is not a diagnosis. | No es un diagnóstico. |
| `not2` | Não é um exame com validação clínica. | It is not a clinically validated test. | No es una prueba con validación clínica. |
| `not3` | Não substitui uma avaliação profissional. | It does not replace a professional assessment. | No sustituye una evaluación profesional. |
| `privacy` | O áudio é analisado no seu aparelho. Para transcrever a fala, ele vai a serviços externos. Você pode desligar isso antes de gravar. O VoxScreen não guarda gravações. | The audio is analysed on your device. To transcribe speech, it goes to external services. You can turn this off before recording. VoxScreen does not store recordings. | El audio se analiza en tu dispositivo. Para transcribir el habla, va a servicios externos. Puedes desactivarlo antes de grabar. VoxScreen no guarda grabaciones. |

⏎ marks a fixed line break. If the owner records real voices for the samples, `samplesBody` must change on the same day.

## 12. All animations on this page

| Element | Trigger | From → to | Duration, easing | Stagger | Reduced motion |
|---|---|---|---|---|---|
| Ribbon weave | Fonts ready | `reveal` 0 → 1 | 2400 ms, linear | | Complete frame |
| Ruler ticks, words | Weave tip passes | opacity 0 → 1 | 200 ms, `--ease-out` | by position | Visible |
| Reader dot | After weave | x 0 → 10 s | 10 s, linear, 3 s rest | | Hidden |
| Language wave | Language switch | front 0 → 1 | 900 ms, linear | words by position | Text swaps |
| Nav underline | Hover, focus | `scaleX` 0 → 1, from left | 200 ms, `--ease-out` | | Instant |
| Step circle | Step becomes active | fill grows from centre | 320 ms, `--ease-out` | | Instant |
| Stage drawing | Step becomes active | wipe left to right | 560 ms, `--ease-out` | | Instant |
| Circles on scene | Step 1 active | dash offset | 700 ms, `--ease-in-out` | 250 ms | Drawn |
| Dial | Step 2 active | 0 → 60 s | 6000 ms, linear | | Full dial |
| Ring to line | Step 3 active | `k` 0.1 → 1 | 1000 ms, `--ease-in-out` | | Line |
| Explorer visuals | Selected and 40% visible | see section 5 | 4 to 6 s | | Resting frame |
| Pause columns | Section 25% visible | `scaleX` 0 → 1, from left | 900 ms, `--ease-in-out` | | Drawn |
| Sample threads | Section 25% visible | clip from left | 2000 ms, linear | none, in parallel | Drawn |
| Section rules | Section 25% visible | `scaleX` 0 → 1, from left | 560 ms, `--ease-out` | | Drawn |

## Appendix: Voice-Ribbon source

Plain JavaScript, no dependencies. This exact file produced the measured renders. In the project it becomes `lib/draw/ribbon.ts` with types added. The reader dot is drawn by the React component on top, using `ribbon.at(seconds)`.

```js
// Voice-Ribbon reference implementation. No dependencies. x is always time.
export const EXCERPT = [
  // seconds. Same thread in every language.
  { k: "voice", a: 0.3, b: 4.1, lvl: 0.64 },
  { k: "short", a: 4.1, b: 4.8 },
  { k: "voice", a: 4.8, b: 5.5, lvl: 0.5 },
  { k: "hes", a: 5.5, b: 6.2 },
  { k: "long", a: 6.2, b: 7.6 },
  { k: "voice", a: 7.6, b: 9.72, lvl: 0.74 },
];
const RGB = {
  deep: [27, 77, 62],
  mid: [47, 115, 96],
  pale: [138, 178, 161],
  short: [191, 125, 18],
  long: [151, 36, 28],
  terra: [200, 100, 50],
};
const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  ss = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const pitch = (s) => 0.58 * Math.sin(s * 1.35 + 0.4) + 0.3 * Math.sin(s * 2.9 + 1.7) + 0.12 * Math.sin(s * 6.1 + 0.3); // -1..1
const syllable = (s) => {
  const k = Math.floor(s * 4.4),
    f = s * 4.4 - k;
  return (0.35 + 0.65 * hash(k)) * Math.sin(Math.PI * f) ** 2;
}; // 4.4 syllables per second, uneven heights
export function createRibbon(canvas, { from = 0, to = 10, seg = EXCERPT, rise = true, spacing = 4 } = {}) {
  const ctx = canvas.getContext("2d"),
    pluck = { x: -1e4, amp: 0, v: 0, target: 0 };
  let W,
    H,
    N,
    X,
    S,
    loud,
    raw,
    pit,
    hes,
    shortP,
    longP,
    grads,
    wave = -1,
    strands = null;
  function resize() {
    const r = canvas.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = strands ?? (W < 700 ? 28 : 48);
    const pps = W / (to - from),
      xs = [];
    for (let x = 0; x <= W + 4;) {
      xs.push(x);
      const s = from + x / pps;
      x += seg.some((g) => g.k === "hes" && s > g.a - 0.1 && s < g.b + 0.1) ? 1.6 : spacing;
    }
    const M = xs.length;
    X = Float32Array.from(xs);
    S = X.map((x) => from + x / pps);
    [loud, raw, pit, hes, shortP, longP] = Array.from({ length: 6 }, () => new Float32Array(M));
    for (let j = 0; j < M; j++) {
      const s = S[j];
      let v = 0;
      for (const g of seg) {
        const w = ss(g.a - 0.08, g.a + 0.2, s) * (1 - ss(g.b - 0.2, g.b + 0.08, s));
        if (g.k === "voice")
          v = Math.max(v, w * g.lvl * (0.66 + 0.34 * Math.sin(Math.PI * clamp((s - g.a) / (g.b - g.a)) ** 0.8)));
        if (g.k === "hes") {
          v = Math.max(v, w * 0.16);
          if (s > g.a && s < g.b) hes[j] = (s - g.a) / (g.b - g.a);
        }
        if (g.k === "short") shortP[j] = Math.max(shortP[j], w);
        if (g.k === "long") longP[j] = Math.max(longP[j], w);
      }
      loud[j] = v;
      raw[j] = loud[j] * (0.55 + 1.05 * syllable(s));
      pit[j] = pitch(s);
    }
    grads = ["pale", "mid", "deep", "terra"].map((key) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      for (let q = 0; q <= 140; q++) {
        const j = Math.min(M - 1, Math.round((q / 140) * (M - 1))),
          p = clamp(X[j] / W);
        let c = mix(RGB[key], RGB.short, ss(0.1, 0.6, shortP[j]));
        c = mix(c, RGB.long, ss(0.1, 0.6, longP[j]));
        g.addColorStop(p, css(c, key === "terra" ? ss(0.35, 0.95, raw[j]) : 1));
      }
      return g;
    });
  }
  const baseY = (s) => {
    const t = (s - from) / (to - from);
    return rise ? H * (0.62 - 0.17 * ss(0.3, 0.95, t)) : H * 0.52;
  };
  const centre = (j) => baseY(S[j]) - pit[j] * H * 0.115; // pitch lifts the whole bundle
  function draw(T, reveal = 1) {
    // T seconds, reveal 0..1
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const hg = seg.find((g) => g.k === "hes"),
      loopR = hg ? Math.min(H * 0.088, (0.42 * (hg.b - hg.a) * W) / (to - from)) : 0;
    const M = X.length,
      edge = reveal * (W + 260) - 60,
      rMax = H * 0.315,
      front = wave < 0 ? -1e4 : (wave / 0.9) * (W + 300) - 150;
    for (let i = 0; i < N; i++) {
      const u = (i / (N - 1)) * 2 - 1,
        au = Math.abs(u),
        rim = Math.sqrt(1 - u * u) * 0.3;
      let px,
        py,
        on = false;
      ctx.beginPath();
      for (let j = 0; j < M; j++) {
        const x0 = X[j];
        if (x0 > edge) break;
        const s = S[j];
        const breath = 1 + 0.06 * Math.sin(T * 0.967 - s * 0.75),
          env = loud[j] + (raw[j] - loud[j]) * au ** 1.3; // 6.5 s breath travels along the thread
        const phi = 0.55 + s * 0.78 + 0.3 * Math.sin(T * 0.29 + s * 0.4) + T * 0.06,
          R = (1.0 + env * rMax * breath) * ss(-40, 190, edge - x0); // slow twist; strands fan out behind the needle
        let x = x0,
          y =
            centre(j) +
            R * (u * Math.cos(phi) + rim * Math.sin(phi)) +
            Math.sin(s * 3.1 + i * 0.5 + T * 0.7) * env * H * 0.01;
        if (hes[j]) {
          const a = TAU * ss(0, 1, hes[j]),
            r = loopR + u * Math.min(5, loopR * 0.13);
          x += Math.sin(a) * r;
          y -= (1 - Math.cos(a)) * r;
        } // hesitation = one loop
        if (pluck.amp) {
          const d = (x - pluck.x) / 95;
          y += Math.exp(-d * d) * pluck.amp * (0.6 + 0.4 * Math.cos(u * 2.2));
        }
        const dw = (x0 - front) / 80;
        if (dw * dw < 9) y += Math.exp(-dw * dw) * H * 0.07 * Math.sin((x0 - front) * 0.045 + u);
        if (on) ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        else {
          ctx.moveTo(x, y);
          on = true;
        }
        px = x;
        py = y;
      }
      const tone = i % 3;
      ctx.strokeStyle = grads[tone];
      ctx.globalAlpha = [0.62, 0.66, 0.86][tone];
      ctx.lineWidth = [0.9, 1.0, 1.2][tone];
      ctx.stroke();
      if (au > 0.86) {
        ctx.strokeStyle = grads[3];
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function step(dt) {
    pluck.v += (-90 * (pluck.amp - pluck.target) - 13 * pluck.v) * dt;
    pluck.amp += pluck.v * dt;
    if (Math.abs(pluck.amp) < 0.02 && !pluck.target) pluck.amp = 0;
    if (wave >= 0 && (wave += dt) > 0.9) wave = -1;
  }
  const at = (s) => {
    let j = 0;
    while (j < S.length - 1 && S[j] < s) j++;
    return { x: X[j], y: centre(j) };
  };
  resize();
  return {
    resize,
    draw,
    step,
    at,
    startWave: () => (wave = 0),
    setPointer: (x, y, on) => {
      pluck.x = x;
      pluck.target = on ? clamp((y - H * 0.55) / H, -0.5, 0.5) * -40 : 0;
    },
    setStrands: (n) => (strands = N = n), // quality governor
    info: () => ({ N, M: X.length, W, H }),
  };
}
```
