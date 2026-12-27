# VoxScreen v2: design system

This file sets the concept, the tokens and the rules that every screen follows. The other five files use the names defined here:

- [LANDING.md](LANDING.md): the page at `/`
- [SCREEN_AND_RESULTS.md](SCREEN_AND_RESULTS.md): the page at `/screen`, the results and the printed report
- [SCENE_SVG.md](SCENE_SVG.md): the kitchen illustration
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md): files, data contracts, commits
- [QA_CHECKLIST.md](QA_CHECKLIST.md): acceptance checks

"Measured" means the number came from a prototype rendered in Chrome 157 at 1440 px or 390 px, or from a test run of the reference code. Everything else is a design decision to follow.

## 1. Concept: the thread of speech

**PT** o fio da fala · **EN** the thread of speech · **ES** el hilo del habla

Portuguese says "perder o fio da meada", Spanish says "perder el hilo", English says "lose the thread". All three languages already picture speech as a thread, so VoxScreen draws it as one.

One minute of speech is one object. It changes shape as the person moves through the product, but it is always the same drawing:

| Place | Shape | What the person sees |
|---|---|---|
| Landing hero | Ribbon | 48 strands, ten seconds of speech, slowly breathing |
| Recording | Dial | The minute wrapped into a ring that fills while they talk |
| Results | Line | The ring opens and lies flat on a ruler of seconds |
| History | Glyph | The same minute, 160 px wide |
| Printed report | Line | The same line, still |

### Drawing grammar

These meanings never change, on any screen.

| Mark | Meaning |
|---|---|
| Horizontal position | Time |
| Height of the thread | Pitch (F0) |
| Strands spread apart | Loudness |
| One thin amber line, pulled tight | Pause longer than 0.5 s |
| One thin crimson line, pulled tight | Pause longer than 1 s |
| A loop | Hesitation |
| Double blue line | Repetition (transcript only) |
| Terracotta dot | Now |

### Principles

1. **Every mark comes from data.** If a drawing is an example, the page says so.
2. **Draw, don't fade.** New content is drawn from left to right, the way a pen or a chart recorder works. A plain fade is only for text swaps and popovers.
3. **Time is the grid.** Layout guides are seconds. No decorative grid exists without a unit.
4. **Paper is square, voice is round.** Anything that holds content has 2 px corners. Anything pressed, or anything that stands for sound, is a full pill or circle.
5. **No judgement while someone is speaking.** During recording, silence is drawn in neutral ink. Amber and crimson appear only in the results. A person who sees red while searching for a word will search harder, and the measurement changes.
6. **One loud moment per page.** On the landing page it is the ribbon. While recording it is the kitchen scene. In the results it is the ring opening into a line. Everything else stays quiet.

### Do not use

- Small capital labels above headings, "01 / 02 / 03" labels, or "A · B · C" strings. The three protocol steps are numbered because they are a real sequence. The live pill keeps "AO VIVO · REC" because the brief asks for it.
- A single italic or coloured word inside a headline.
- Arrows after link text, or text characters as icons (v1 used `■ ● ↗`).
- Rows of identical rounded cards.
- The same fade-and-rise animation on every section.
- A coloured stripe on one side of a box.
- Wording that suggests a person "lost the thread". The metaphor describes the drawing, never the person.

## 2. Colour

Palette: warm paper, dark ink, botanical emerald. Amber, crimson, violet and blue are reserved for speech events. Terracotta means "now".

### Surfaces

| Token | Hex | Use |
|---|---|---|
| `parchment` | `#F6F3EC` | Page background, with grain |
| `alabaster` | `#FCFBF8` | Sheets, inputs, text on dark buttons |
| `linen` | `#EDE8DC` | Tracks behind values, disabled controls |
| `emerald-deep` | `#123429` | The one dark band on the landing page |

### Text and mark colours

WCAG AAA asks for 7:1 for normal text. AA asks for 4.5:1. Graphics and control borders need 3:1.

| Token | Hex | On parchment | On alabaster | On linen | Use |
|---|---|---|---|---|---|
| `ink` | `#141A18` | 15.92 | 17.04 | 14.43 | All main text |
| `ink-2` | `#39423E` | 9.37 | 10.03 | 8.49 | Secondary text |
| `ink-3` | `#4A534E` | 7.18 | 7.69 | 6.51 | Captions, axis numbers, muted words |
| `emerald` | `#1B4D3E` | 8.70 | 9.32 | 7.89 | Primary buttons, links, in-range status |
| `emerald-deep` | `#123429` | 12.23 | 13.10 | 11.09 | Button hover, the dark band |
| `emerald-mid` | `#2F7360` | 5.06 | 5.42 | 4.59 | Ribbon strands, thin graphics |
| `voice` | `#177B5C` | 4.71 | 5.04 | 4.27 | Voiced speech in charts |
| `short` | `#BF7D12` | 3.08 | 3.30 | 2.79 | Pause over 0.5 s, graphic only, never on linen |
| `short-ink` | `#6B4103` | 7.95 | 8.52 | 7.21 | Text about short pauses |
| `long` | `#97241C` | 7.33 | 7.85 | 6.64 | Pause over 1 s, out-of-range dots |
| `long-ink` | `#8A1F18` | 8.28 | 8.86 | 7.50 | Text about long pauses, out-of-range status, errors |
| `hesitation` | `#6E3F96` | 6.73 | 7.21 | 6.10 | Loops, filler underline |
| `repetition` | `#3F7CC4` | 3.87 | 4.15 | 3.51 | Double underline, graphic only |
| `now` | `#C86432` | 3.56 | 3.81 | 3.23 | REC dot, playhead, dial head, energy peaks, graphic only |
| `now-ink` | `#7A3410` | 8.15 | 8.72 | 7.38 | Text of the live pill |
| `edge` | `#867F6D` | 3.60 | 3.85 | 3.26 | Borders of controls |
| `tick` | `#B9B19E` | 1.92 | 2.06 | 1.74 | Future ticks on the dial, decorative |
| `hairline` | `#D9D3C4` | 1.35 | 1.44 | 1.22 | Sheet borders and dividers, decorative |

Rules that follow from the table:

- Text uses only `ink`, `ink-2`, `ink-3`, `emerald`, `short-ink`, `long-ink` or `now-ink`. All seven reach AAA on parchment and alabaster.
- `voice`, `short`, `repetition`, `now` and `edge` are for graphics. Never set text in them.
- `short` drops below 3:1 on linen, so an amber mark never sits on a linen track.
- `hairline` and `tick` are decoration. Nothing important may depend on seeing them.

### Pairs with a fixed background

| Pair | Text or mark | Background | Ratio |
|---|---|---|---|
| Primary button | `alabaster` #FCFBF8 | `emerald` #1B4D3E | 9.32 |
| Primary button, hover | `alabaster` #FCFBF8 | `emerald-deep` #123429 | 13.10 |
| Stop button | `alabaster` #FCFBF8 | `ink` #141A18 | 17.04 |
| Outline button, hover | `emerald` #1B4D3E | `emerald-tint` #DCE9E1 | 7.71 |
| Short pause chip | `short-ink` #6B4103 | `short-tint` #F8EACD | 7.40 |
| Long pause chip | `long-ink` #8A1F18 | `long-tint` #F7E3DF | 7.43 |
| Live pill | `now-ink` #7A3410 | `now-tint` #F7E4D7 | 7.32 |
| Filler word | `ink` #141A18 | `hesitation-tint` #EBE1F2 | 13.93 |
| Filler underline | `hesitation` #6E3F96 | `hesitation-tint` #EBE1F2 | 5.89 |
| Repeated words | `ink` #141A18 | `repetition-tint` #DDE8F5 | 14.22 |
| Repetition underline | `repetition` #3F7CC4 | `repetition-tint` #DDE8F5 | 3.46 |
| Word window in the explorer | `ink` #141A18 | `emerald-tint` #DCE9E1 | 14.10 |
| Dark band, body text | `parchment` #F6F3EC | `emerald-deep` #123429 | 12.23 |
| Dark band, thread | `mint` #BFD8CB | `emerald-deep` #123429 | 8.97 |
| Dark band, short pause | `short-light` #F0B658 | `emerald-deep` #123429 | 7.45 |
| Dark band, long pause | `now-light` #F0A27C | `emerald-deep` #123429 | 6.56 |

### Chart palette

The five event colours were tested with a colour-vision simulator on alabaster, every pair against every other pair:

| Colour | Hex |
|---|---|
| Voice | `#177B5C` |
| Short pause | `#BF7D12` |
| Long pause | `#97241C` |
| Hesitation | `#6E3F96` |
| Repetition | `#3F7CC4` |

Result: all pairs pass. The closest pair is 9.0 ΔE for red-green colour blindness, 6.7 for blue-yellow, 16.6 for full colour vision, and every colour is at least 3:1 against the sheet. **Do not adjust these hex values by eye.** Shape always repeats the meaning: tight line, loop, double line.

### Band colours

| Band | Solid | Track | Chip background |
|---|---|---|---|
| Low, 0 to 33 | `voice` `#177B5C` | `emerald-band` `#A9CCBB` | `emerald-tint` `#DCE9E1` |
| Moderate, 34 to 66 | `short` `#BF7D12` | `short-band` `#EBCB92` | `short-tint` `#F8EACD` |
| Elevated, 67 to 100 | `long` `#97241C` | `long-band` `#DDB0A8` | `long-tint` `#F7E3DF` |

The band name is always written next to the colour.

## 3. Typography

Three families, each with one job. The job decides the font, not the mood of the section.

| Family | Role | Used for |
|---|---|---|
| **Newsreader** (400, 500; optical size axis on) | The person's voice | Headlines, transcript, any spoken word |
| **Plus Jakarta Sans** (400 to 700) | VoxScreen's voice | Interface, explanations, buttons, the index number |
| **JetBrains Mono** (500, 600) | The instrument | Measurements only: Hz, seconds, words per minute, timestamps, axis numbers |

Why Newsreader: in a rendered comparison, the thin crossbar of Fraunces' "e" vanished at display size, so "de perto" read as "dc pcrto". That is a real problem for older eyes. Instrument Serif is narrow and small at text sizes. Newsreader stayed clear at every size and has a true text cut.

No italics are loaded. That saves about 131 KB, and emphasis comes from size and weight.

```ts
// app/layout.tsx
const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", preload: false });
// <html className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
```

Measured weight for Latin text: 132 + 27 + 40 = 199 KB of woff2. The `latin` subset covers Portuguese and Spanish accents.

### Scale

| Token | At 390 px | At 1440 px | Line height | Tracking | Weight | Use |
|---|---|---|---|---|---|---|
| `display-1` | 38 px | 99 px | 0.98 | −0.022em | 400 serif | Landing headline only |
| `display-2` | 34 px | 56 px | 1.06 | −0.018em | 400 serif | Section headlines, result headline |
| `title-1` | 30 px | 44 px | 1.08 | −0.015em | 400 serif | `/screen` headline |
| `title-2` | 24 px | 30 px | 1.2 | −0.01em | 500 serif | Sheet titles |
| `lede` | 19 px | 21 px | 1.55 | 0 | 400 sans | One paragraph under a headline |
| `body` | 18 px | 18 px | 1.6 | 0 | 400 sans | All reading text |
| `ui` | 17 px | 17 px | 1.4 | 0 | 500 or 600 sans | Navigation, labels, pills |
| `small` | 16 px | 16 px | 1.5 | 0 | 400 sans | Captions, hints |
| `speech` | 22 px | 26 px | 1.85 | 0 | 400 serif | Transcript |
| data | 16 px | 16 px | 1.2 | 0 | 500 mono | Axis numbers, durations |
| data, large | 22 px | 22 px | 1.2 | 0 | 500 mono | Player time, explorer counters |

Rules:

- **Nothing on screen is smaller than 16 px.** Nothing in print is smaller than 9 pt. v1 had labels at 8 to 10 px.
- Text inside an SVG that scales counts at its rendered size. Charts are drawn in CSS pixels so their type does not shrink. The gauge is the one scaled SVG, and its smallest text renders at 16 px or more on a 390 px phone.
- Reading text stays within 34em. Headlines use `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
- Columns of numbers and the countdown use `font-variant-numeric: tabular-nums`.
- Numbers go through `Intl.NumberFormat`: "0,7 s" in Portuguese and Spanish, "0.7 s" in English.

## 4. Layout

### Container

```css
.container { max-width: 1440px; margin-inline: auto; padding-inline: var(--gutter); }
/* --gutter: clamp(20px, 5.55vw, 80px) */
```

At 1440 px the content is 1280 px wide and starts at x = 80. At 390 px it is 347 px wide.

### Grid

Twelve columns, 24 px gap, from 1024 px up. Below that, one column. Common splits: 7/5 for scene and panel, 5/7 for gauge and explanation, 5/7 for explorer list and stage.

### Spacing

Base unit 4 px. Steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128.

| Space | Value |
|---|---|
| Between landing sections | `clamp(72px, 10vw, 144px)` |
| Between result blocks | 48 px desktop, 40 px phone |
| Headline to paragraph | 20 px |
| Sheet padding | 32 px desktop, 16 px sides and 24 px top phone |
| Between two buttons | 14 px |

### Breakpoints

| Name | Width | What changes |
|---|---|---|
| base | 0 to 767 | One column, full-width buttons, scene edge to edge |
| `md` | 768 | Buttons sit side by side, header shows text links |
| `lg` | 1024 | Two-column layouts, insight cards in a row |
| words row | 1120 | The hero shows all words under the ribbon. Narrower screens show one caption |
| `2xl` | 1440 | Design reference |

### Layers

| z-index | What |
|---|---|
| 0 | Ribbon |
| 1 | Page content |
| 20 | Header |
| 30 | Tooltip, popover |
| 40 | Ring-to-line overlay |
| 50 | Dialog |

## 5. Shape, lines, depth, texture

| Token | Value | Use |
|---|---|---|
| `radius-sheet` | 2 px | Sheets, inputs, tooltips, the scene plate |
| `radius-pill` | 999 px | Buttons, pills, chips, meters, language switch |
| Hairline | 1 px `hairline` | Sheet borders, dividers |
| Control border | 1.5 px `edge` | Pills, inputs, outline controls |
| Ink rule | 1 px `ink` | Rulers and table heads |
| `shadow-plate` | `0 18px 40px -22px rgb(20 26 24 / .35)` | Scene plate only |
| `shadow-pop` | `0 10px 28px -10px rgb(20 26 24 / .32)` | Tooltip, popover, dialog |

Sheets have no shadow. They are paper lying on paper.

**Grain.** On `body` only, never on sheets or in print. One 220 px tile, no extra request:

```css
body {
  background: #F6F3EC url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .28 0 0 0 0 .2 0 0 0 .55 -.18'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='.16'/%3E%3C/svg%3E");
}
```

**Grid lines.** Only where time is on the x axis. 1 px `#E3DCCC`, one line per second.

**Browser details**, so nothing falls back to defaults:

```css
::selection { background: #CFE3D8; color: #141A18; }
html { scrollbar-color: #867F6D #EDE8DC; accent-color: #1B4D3E; }
textarea, input { caret-color: #C86432; }
```

`<meta name="theme-color" content="#F6F3EC">`, `color-scheme: light`. There is no dark theme in this phase.

## 6. Logo and icons

**Mark.** A wave, a short tight line, a wave: speech, pause, speech. Never recolour the middle line. Minimum width 36 px.

```html
<svg width="44" height="24" viewBox="0 0 44 24" fill="none" stroke="#1B4D3E" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
  <path d="M2 12c2.2-8 4.4-8 6.6 0s4.4 8 6.6 0"/>
  <path d="M19 12h8" stroke="#C86432"/>
  <path d="M31 12c1.8-6.5 3.6-6.5 5.4 0s3.6 6.5 5.4 0"/>
</svg>
```

The word "VoxScreen" follows at 12 px, Newsreader 500, 26 px desktop and 21 px phone, tracking −0.01em.

**Icons.** 24 × 24 box, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, round caps and joins. Drawn at 24 px in buttons, 20 px in pills. Always beside a text label, except play/pause, close and menu, which carry an `aria-label`.

The inside of each `<svg>`. The last three are the grammar of the thread in small: they label the filters and the legend.

```html
<!-- play -->
<path d="M7 4.5v15L19.5 12z" fill="currentColor"/>
<!-- pause -->
<path d="M8.5 5v14M15.5 5v14" stroke-width="3.5"/>
<!-- stop -->
<rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor"/>
<!-- record -->
<circle cx="12" cy="12" r="7" fill="currentColor" stroke="none"/>
<!-- mic -->
<path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>
<!-- expand: enlarge the scene -->
<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>
<!-- close -->
<path d="M6 6l12 12M18 6 6 18"/>
<!-- menu -->
<path d="M4 8h16M4 16h16"/>
<!-- print -->
<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>
<!-- check: finished step -->
<path d="m5 12.5 4.5 4.5L19 7.5"/>
<!-- chevron: open and close -->
<path d="m6 9.5 6 6 6-6"/>
<!-- taut: pauses -->
<path d="M2 12c1.3-6 2.7-6 4 0h12c1.3-6 2.7-6 4 0"/>
<!-- loop: hesitations -->
<path d="M2 18h4.5c9 0 11.5-13 5.5-13s-3.5 13 5.5 13H22"/>
<!-- double: repeated words -->
<path d="M3 9.5h18M3 14.5h18"/>
```

## 7. Motion

### Tokens

| Token | Value | Use |
|---|---|---|
| `--t-press` | 120 ms | Button press, playhead snap |
| `--t-hover` | 200 ms | Hover, focus, word highlight |
| `--t-open` | 320 ms | Popover, dialog, disclosure |
| `--t-reveal` | 560 ms | A block is drawn in |
| `--t-draw` | 900 ms | Line drawing, dots sliding to their value |
| `--t-count` | 1400 ms | Gauge arc and count-up |
| `--t-weave` | 2400 ms | Ribbon first appearance |
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | Everything that arrives |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | Things that travel: ring to line, count-up |
| `--ease-breath` | `cubic-bezier(.45, .05, .55, .95)` | Ambient loops |

### Reveal pattern

Used on scroll, once per block, never on text that is needed to understand the page.

```css
.draw-in { clip-path: inset(0 0 0 0); }
.js .draw-in[data-seen="false"] { clip-path: inset(0 100% 0 0); }
.js .draw-in[data-seen="true"] { transition: clip-path 560ms cubic-bezier(.16, 1, .3, 1) var(--delay, 0ms); }
```

- Trigger: `IntersectionObserver`, `threshold: 0.25`, `rootMargin: "0px 0px -10% 0px"`. Set `data-seen="true"` once, then stop observing.
- Stagger between siblings: 90 ms, five items at most.
- Headlines, paragraphs and buttons are visible from the first paint. Only rules, drawings, charts and sheets are drawn in.
- `.js` is set by the boot script, so the page is complete without JavaScript.

### Ambient motion

Allowed in three places: the hero ribbon, the kitchen scene, and the explorer visual that is open. Every canvas runs through one hook, `useCanvasLoop` (source in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)). Measured in a production build:

| State | Frames drawn in 0.45 s |
|---|---|
| In view | 9 |
| Scrolled out of view | 0 |
| Back in view | 9 |
| Tab hidden | 0 |
| Tab visible again | 8 |
| Paused with the button | 0. The label changes to "Retomar movimento" and the choice is stored |
| Reduced motion | 0. The complete still picture is painted |

The test machine has no GPU, so the frame count in view is low. The zeros are what matters here.

CSS animations in the scene get `animation-play-state: paused` when the scene is offscreen.

### Pause control

WCAG 2.2.2 requires a way to stop movement that lasts longer than five seconds.

- Label: PT "Pausar movimento" / "Retomar movimento", EN "Pause motion" / "Resume motion", ES "Pausar movimiento" / "Reanudar movimiento".
- Places: a 48 px button at the lower right of the hero stage and of the scene, the phone menu, and the footer.
- One preference for the whole site: `localStorage["voxscreen-motion"] = "off"`, mirrored to `<html data-motion="off">`.

### Reduced motion

`prefers-reduced-motion: reduce` and `data-motion="off"` behave the same:

| Normal | Reduced |
|---|---|
| Ribbon breathes, reader dot travels | One complete still frame. Words row fully visible |
| Weave-in, line drawing, wipes | Final state at once |
| Ring opens into a line | Results replace the recorder directly |
| Gauge counts up | Final number at once |
| Scene animates | Still drawing |
| Dial and visualizer during recording | Dial still fills, once per second. Visualizer bars and thread update 4 times per second, no scrolling |
| Playhead during playback | Still moves: the person asked for it. Steps of 0.25 s |

## 8. Components

### Button

| Size | Height | Side padding | Text | Use |
|---|---|---|---|---|
| Large | 68 px | 32 px | 20 px / 600 | Record, Stop |
| Medium | 60 px | 30 px | 19 px / 600 | Page actions. Full width below 768 px |
| Small | 48 px | 20 px | 17 px / 600 | Inside sheets |

| Variant | Rest | Hover | Pressed |
|---|---|---|---|
| Primary | `emerald` fill, `alabaster` text | `emerald-deep` fill | `scale(.985)`, 120 ms |
| Outline | 1.5 px `emerald` border, `emerald` text | `emerald-tint` fill | same |
| Quiet | `ink` text, no border | `linen` fill | same |
| Stop | `ink` fill, `alabaster` text and 16 px square icon | `#000000` fill | same |

- **Focus:** `outline: 3px solid #1B4D3E; outline-offset: 3px`. On dark surfaces the outline is `mint`. Over the scene, add a 3 px alabaster ring inside it.
- **Disabled:** `linen` fill, `ink-3` text (6.51:1), 1.5 px dashed `edge` border. Use `aria-disabled="true"`, keep it focusable, and say why in the text beside it.
- **Busy:** the label changes to the action in progress ("Analisando…"), `aria-busy="true"`, width locked so the layout does not move.

### Language switch

A pill, 56 px high, 1 px `edge` border, 3 px padding, three 48 × 48 px buttons (PT, EN, ES), 16 px / 600. The active one has an emerald circle and `aria-pressed="true"`. The circle slides between positions in 320 ms, `--ease-out`. Group label: "Idioma" / "Language" / "Idioma". Each button has a full name for screen readers: "Português", "English", "Español", each with its own `lang` attribute.

### Pills and chips

| Component | Anatomy | States |
|---|---|---|
| Filter pill | 48 px high, 18 px side padding (12 px below 480 px), 26 × 18 px sample of the mark, label, count in mono | `aria-pressed`. On: 2 px `ink` border, alabaster fill. Off: 1.5 px `edge` border, no fill, sample at 40% opacity |
| Pause chip | Inline in the transcript, mono 16 px / 500, padding 5 × 9 px, tint background, ink of the same event | Rest; hover and focus: 2 px border in the event colour; current during playback: 2 px `now` border |
| Live pill | 40 px high, `now-tint` fill, `now-ink` text 16 px / 700, 12 px `now` dot | Dot pulses: opacity 1 to 0.35 to 1, 1.6 s, `--ease-breath`. Reduced: solid dot |
| Band chip | Two centred lines: name in sans, range in mono. Padding 8 × 18 px, 2 px corners | Current band: tint fill, name in 700 |

### Switch

Track 56 × 32 px, knob 24 px, in a row at least 48 px high that is clickable as a whole. On: `emerald` track, knob at the right. Off: `linen` track with a 1.5 px `edge` border, `ink-3` knob at the left. The knob slides in 200 ms. `role="switch"`, `aria-checked`, and a sentence below linked with `aria-describedby`.

### Sheet

`alabaster`, 1 px `hairline`, 2 px corners. Several related blocks share **one** sheet split by hairlines instead of becoming separate cards.

### Meter

12 px high, full pill, track `#DCE6DF`, fill `emerald`. Grows from the left in 900 ms, `--ease-out`. The percentage is written below. `role="img"` with a full-sentence label.

### Range row, gauge, timeline, transcript, history

Defined with their geometry in [SCREEN_AND_RESULTS.md](SCREEN_AND_RESULTS.md).

### Tooltip

- Alabaster, 1 px `ink` border, 2 px corners, `shadow-pop`, padding 14 × 16 px, 280 px at most, 16 px text.
- Opens on hover after 80 ms, on focus at once, and on tap. Closes on Escape, on blur, on an outside tap, and 120 ms after the pointer leaves both mark and tooltip.
- Sits 12 px above the mark, flips below when there is no room, stays 12 px inside the viewport.
- **A tooltip never holds the only copy of a fact.** Everything in it is also in the transcript, the table or the list view.

### Dialog

Native `<dialog>` with `showModal()`. Backdrop `rgb(20 26 24 / .55)`. Used for the enlarged scene and for "Apagar histórico", which replaces the browser's `confirm()`. Focus starts on the safe action and returns to the opener.

Tailwind's reset removes the browser's `margin: auto`. Without `dialog { margin: auto }` the dialog opens in the top left corner and shrinks to its content (seen in a test build). The tested CSS is in [SCENE_SVG.md](SCENE_SVG.md), section 7.

### Disclosure

Native `<details>`. The summary row is 56 px high with a chevron that turns 180° in 200 ms.

### Text area

Minimum 160 px high, Newsreader 22 px, alabaster, 1.5 px `edge` border, 16 px padding, visible label above, hint below. Error: 2 px `long` border plus a text message linked with `aria-describedby`.

### Status line

One line of text, 18 px, 20 px icon in front, `role="status"`. Errors use `long-ink` and say what to do next. There are no floating toasts.

### Ethics note

A sheet with a 1.5 px `edge` border on all four sides, 18 px `ink` text, no icon. Appears on `/screen` below the main content. On the landing page and in the results the same message is part of the layout, in bold, next to the action or the number.

## 9. Words

### Always

- Say "índice", "triagem indicativa", "atenção indicativa", "referência ilustrativa".
- Next to every index: "Isto não é um diagnóstico."
- Name ordinary causes near every elevated result: tiredness, nerves, noise, accent, personal speaking style.
- Suggest a health professional "if something worries you", never as an alarm.
- Buttons name the action: "Parar e analisar", "Apagar histórico".

### Never

- "risco", "suspeita", "sintoma", "positivo", "negativo", "normal", "anormal", "paciente", or any claim about dementia next to a person's result.
- "Processed on this device" as a blanket statement. It is false when the audio goes to a transcription service. See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), section 1.
- "The study's model" for the VoxScreen index. It is a hand-weighted sum inspired by the study.

### Glossary

| PT | EN | ES |
|---|---|---|
| Triagem indicativa | Indicative screening | Cribado indicativo |
| Atenção indicativa baixa, moderada, elevada | Low, moderate, elevated indicative attention | Atención indicativa baja, moderada, elevada |
| Índice | Index | Índice |
| Pausa, pausa longa | Pause, long pause | Pausa, pausa larga |
| Hesitação | Hesitation | Vacilación |
| Repetição | Repetition | Repetición |
| Tom de voz | Pitch | Tono de voz |
| Ritmo | Pace | Ritmo |
| Variedade de palavras | Word variety | Variedad de palabras |
| Referência ilustrativa | Illustrative reference | Referencia ilustrativa |
| Dentro, acima, abaixo da faixa | Within, above, below the range | Dentro, por encima, por debajo del rango |

Sentence case everywhere. No exclamation marks. "Você" in Portuguese, "tú" in Spanish.

## 10. Accessibility

| Topic | Rule |
|---|---|
| Contrast | AAA (7:1) for all reading text. 3:1 for graphics that carry meaning |
| Targets | At least 48 × 48 px. Marks in the timeline are at least 24 px wide and 96 px high, and the list view offers the same actions at 48 px |
| Focus | Always visible, 3 px, never removed. Order follows the visual order |
| Colour | Never the only signal. Every event also has a shape, a label or a position |
| Keyboard | Everything works without a pointer. Timeline keys are listed in SCREEN_AND_RESULTS.md |
| Zoom | At 200% nothing is cut. At 400% (320 px wide) one column, no sideways scrolling |
| Screen readers | Canvases are `aria-hidden` with a text alternative beside them. The countdown is announced at 60, 30, 10 and 0 seconds, not every second as in v1 |
| Language | `<html lang>` follows the switch. Words in another language carry their own `lang` |
| Time limit | 60 seconds is the maximum, not a demand. The page says one can stop at any time |
| Forced colours | Buttons and sheets keep real borders. Charts set `forced-color-adjust: none` on their alabaster sheet |

## 11. Responsive reference

| Element | 390 px | 1440 px |
|---|---|---|
| Header | 72 px high | 80 px high |
| Landing headline | 38 px, 2 lines in PT, EN and ES (measured) | 99 px, 2 lines (measured) |
| Ribbon | 250 px high, 28 strands, seconds 4.6 to 10 | 450 px high, 48 strands, seconds 0 to 10 |
| Scene | Edge to edge, 390 × 292 px | 800 px plate |
| Dial | 140 px, 90 ticks | 244 px, 180 ticks |
| Timeline, 40 s of speech | 3 rows of 15 s | 1 row |
| Insight cards | Stacked in one sheet | Three columns, first one wider |
| Measures | Value beside the label, track below | Label, track, value in one row |

Test also at 360, 768, 820, 1024, 1280 × 800 and 1366 × 768.

Phone header: mark, "VoxScreen" at 21 px, language switch, 48 px menu button. That is 330 px plus gaps, so below 380 px the word is hidden visually and only the mark stays.

## 12. Print

The report is its own component, not the screen page with things hidden. Full spec in [SCREEN_AND_RESULTS.md](SCREEN_AND_RESULTS.md), section 11.

- A4, margins 22 mm top, 14 mm sides, 18 mm bottom. White background, no grain.
- 10.5 pt body, 9 pt minimum. Newsreader for headings and transcript.
- Two full pages. Measured with a normal transcript and with one three times longer: two pages both times.
- Colour is never needed: long pauses are solid lines with their length written above, short pauses are dashed, status is a word.

## 13. Token source

Compiled and checked in a production build with Tailwind 4.3.3. Paste at the top of `app/globals.css`. `--color-*: initial` removes Tailwind's default colours, so only VoxScreen colours exist as utilities (`bg-parchment`, `text-ink-2`, `border-hairline`).

```css
@import "tailwindcss";

@theme {
  --color-*: initial;                 /* closed palette: no stray blue-500 */
  /* paper */
  --color-parchment: #F6F3EC;
  --color-alabaster: #FCFBF8;
  --color-linen: #EDE8DC;
  /* ink */
  --color-ink: #141A18;
  --color-ink-2: #39423E;
  --color-ink-3: #4A534E;
  /* lines */
  --color-hairline: #D9D3C4;
  --color-edge: #867F6D;
  --color-tick: #B9B19E;
  /* botanical emerald */
  --color-emerald: #1B4D3E;
  --color-emerald-deep: #123429;
  --color-emerald-mid: #2F7360;
  --color-emerald-band: #A9CCBB;
  --color-emerald-tint: #DCE9E1;
  --color-mint: #BFD8CB;
  /* speech events */
  --color-voice: #177B5C;
  --color-short: #BF7D12;
  --color-short-ink: #6B4103;
  --color-short-band: #EBCB92;
  --color-short-tint: #F8EACD;
  --color-long: #97241C;
  --color-long-ink: #8A1F18;
  --color-long-band: #DDB0A8;
  --color-long-tint: #F7E3DF;
  --color-hesitation: #6E3F96;
  --color-hesitation-tint: #EBE1F2;
  --color-repetition: #3F7CC4;
  --color-repetition-tint: #DDE8F5;
  /* now */
  --color-now: #C86432;
  --color-now-ink: #7A3410;
  --color-now-tint: #F7E4D7;
  --color-now-light: #F0A27C;
  --color-short-light: #F0B658;

  --text-display-1: clamp(2.375rem, 6.9vw, 6.25rem);
  --text-display-1--line-height: 0.98;
  --text-display-1--letter-spacing: -0.022em;
  --text-display-2: clamp(2.125rem, 3.9vw, 3.5rem);
  --text-display-2--line-height: 1.06;
  --text-display-2--letter-spacing: -0.018em;
  --text-title-1: clamp(1.875rem, 3.05vw, 2.75rem);
  --text-title-1--line-height: 1.08;
  --text-title-1--letter-spacing: -0.015em;
  --text-title-2: clamp(1.5rem, 2.1vw, 1.875rem);
  --text-title-2--line-height: 1.2;
  --text-title-2--letter-spacing: -0.01em;
  --text-lede: clamp(1.1875rem, 1.46vw, 1.3125rem);
  --text-lede--line-height: 1.55;
  --text-body: 1.125rem;
  --text-body--line-height: 1.6;
  --text-ui: 1.0625rem;
  --text-ui--line-height: 1.4;
  --text-small: 1rem;
  --text-small--line-height: 1.5;
  --text-speech: clamp(1.375rem, 1.8vw, 1.625rem);
  --text-speech--line-height: 1.85;
  --text-score: clamp(5.5rem, 7.8vw, 7rem);
  --text-score--line-height: 0.95;
  --text-score--letter-spacing: -0.045em;

  --radius-sheet: 2px;
  --radius-pill: 999px;
  --shadow-plate: 0 18px 40px -22px rgb(20 26 24 / 0.35);
  --shadow-pop: 0 10px 28px -10px rgb(20 26 24 / 0.32);

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-breath: cubic-bezier(0.45, 0.05, 0.55, 0.95);

  --breakpoint-2xl: 90rem;            /* 1440 px */
}

@theme inline {                       /* inline, because next/font defines the variables on <html> */
  --font-serif: var(--font-newsreader), Georgia, "Times New Roman", serif;
  --font-sans: var(--font-jakarta), "Segoe UI", system-ui, sans-serif;
  --font-mono: var(--font-jetbrains), "SFMono-Regular", Consolas, monospace;
}

:root {
  color-scheme: light;
  --gutter: clamp(20px, 5.55vw, 80px);
  --t-press: 120ms; --t-hover: 200ms; --t-open: 320ms; --t-reveal: 560ms;
  --t-draw: 900ms; --t-count: 1400ms; --t-weave: 2400ms;
}
```

**This needs the build fix in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), section 1.** With the current `npm run build`, none of it reaches production.
