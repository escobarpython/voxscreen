# VoxScreen v2: implementation plan

This file says what to repair first, which files to write, which data passes between analysis and interface, and in which order to commit.

- Line numbers refer to v1, before any change.
- "Tested" means: the code ran in a copy of this project with a production build, strict types, ESLint, ten unit tests and Chrome 157.
- The appendices hold the tested code. Some of these files may already be in the project, from an earlier draft. The version in the appendix is the final one. The folders `docs/design/ref/` and `docs/design/tree/`, if present, are such drafts too.

| Section | Content |
|---|---|
| 1 | Fix first |
| 2 | Rules while building |
| 3 | Files |
| 4 | Data contracts |
| 5 | From microphone to result |
| 6 | Who does what |
| 7 | Commits |
| 8 | Decisions and risks |
| A to J | Tested code |

## 1. Fix first

Reading and testing v1 turned up problems that a new design would hide or make worse. They come before the visual work.

### Blocks the redesign

| Problem | Evidence | Fix |
|---|---|---|
| A production build has no Tailwind classes | `package.json` builds with `--webpack`, but `next.config.ts:8-15` registers Tailwind only for Turbopack. The built CSS still contains raw `@theme` and `--theme(`. v1 looks right because it hardly uses Tailwind; v2 would arrive without styles | `"build": "next build"`. Tested: builds in 5 s, and both v1 pages keep the same headings, margins and page height |

### Gives wrong results

| Problem | Evidence | Fix |
|---|---|---|
| Pitch is one octave too low | `lib/audio/acoustics.ts:16` accepts the doubled period. A 150 Hz tone reads 75 Hz, 200 reads 100, 240 reads 120 | Appendix A. Exact at 90, 110, 150, 200, 240 and 300 Hz |
| Fluent speech is read as silence | `acoustics.ts:9` takes the 20th percentile of loudness as background noise. With less than 20% silence, that value is the voice itself, and the result is 0 stretches of speech | Appendix A |
| Words far apart count as a repetition | `lib/nlp/lexical.ts:20` compares with the whole text. "Tem um gato (…) tem um cachorro" counts | Appendix B: at most six words apart |
| "You know" and "o sea" count twice | `lexical.ts:9-10` | Appendix B |
| A ready-made sentence can be scored | Without a transcript, `components/ScreenView.tsx:11` fills the editor with "Na cozinha há várias coisas acontecendo ao mesmo tempo." | Empty editor, or voice only |
| The sample audio does not match its text | `ScreenView.tsx:4` builds a buzz with fixed pauses; `:13` adds a transcript that has nothing to do with it | Appendix C: words, pauses and sound come from one script |

### Is not true

| Problem | Evidence | Fix |
|---|---|---|
| "A gravação é processada neste dispositivo" | `micHelp` in `lib/i18n.ts`, in all three languages. But `ScreenView.tsx:11` sends the audio to `/api/transcribe`, and `app/api/transcribe/route.ts:15` sends it to Groq. Chrome's speech recognition also uses a server by default | A real switch and a true sentence: [SCREEN_AND_RESULTS.md](SCREEN_AND_RESULTS.md), section 2 |

### Is slow

| Problem | Evidence | Fix |
|---|---|---|
| The page freezes for about 8 s after a 60 s recording | `acoustics.ts:16` runs on the main thread | Appendix A in a worker: 116 ms for 60 s at 48 kHz |

### Gets lost

| Problem | Evidence | Fix |
|---|---|---|
| Word times | `route.ts:18` returns them, `ScreenView.tsx:11` reads only `text` | Pass `words` on to `assembleResult` |
| Capitals and punctuation | `ScreenView.tsx:20` prints the lower-cased tokens | Print from character offsets |
| The end of the transcript | `ScreenView.tsx:11`: the browser's speech recognition stops after a long silence and nothing restarts it | Restart it in `onend` (section 5) |
| Past sessions on phones | `app/globals.css:4` hides the last column of each history row, which is the "Ver sessão" button. The header links are hidden too. Checked in the browser | New list, phone menu |
| The printed page | `globals.css:5`, `:9`, `:16-39`: first page cut at the right, second page nearly empty, page header in Portuguese in every language | A separate print component |

### Smaller

- `AudioContext` is created and never closed (`ScreenView.tsx:11`, `:13`). Each one holds audio resources until the page is closed.
- The countdown is an `aria-live` region, so screen readers hear a number every second while the person speaks.
- Fixed English text for everyone: "Live microphone waveform" (`ScreenView.tsx:6`), "VOICE / 60 SEC" (`HomeView.tsx:6`). Page title and description exist only in Portuguese (`app/layout.tsx:6-7`).
- Visitors who chose English or Spanish see Portuguese first (`I18nProvider.tsx:7-8`).
- Labels of 8 to 10 px. Language buttons of 39 × 35 px, 34 × 33 on phones.
- Every upload is named `recording.webm`, also the mp4 audio that Safari records.
- The footer says 2025.

## 2. Rules while building

### Read before coding

This Next.js version differs from what most examples show. The guides are in the project, under `node_modules/next/dist/docs/`:

| Guide | Why |
|---|---|
| `app/guides/preserving-ui-state.md` | Pages stay alive after you leave them. See below |
| `app/guides/preventing-flash-before-hydration.md` | The boot script in Appendix F follows it |
| `app/guides/server-and-client-boundary.md` | How the scene stays out of the JavaScript |
| `app/api-reference/config/next-config-js/cacheComponents.md` | What may not run while a page is prerendered |
| `messages/next-prerender-random-client.md`, `…-current-time-client.md`, `…-crypto-client.md` | The build errors that the next rule prevents |
| `app/getting-started/css.md`, `fonts.md`, `route-handlers.md`, `metadata-and-og-images.md` | Basics |

### Prerendering

`cacheComponents` is on. While a component renders, never call `Date.now()`, `new Date()`, `Math.random()` or `crypto.randomUUID()`. Use them in event handlers and effects. Everything random in the drawings comes from a fixed hash.

### Pages stay alive

Next.js hides the page you leave with `display: none` and keeps its state and its DOM, for up to three pages. Tested in this project: effects are cleaned up on leaving and run again on return; `useState` values and open dialogs survive. This has five consequences:

1. **Stop everything in the effect cleanup:** microphone, playback, canvas loops, speech recognition, wake lock. `useScreening` and `useCanvasLoop` do this. The component that calls `createPlayer` must call `close()`.
2. **Return to `idle` in the same cleanup** if the state was `asking`, `recording` or `analyzing`. Otherwise the person comes back to a recorder that no longer records. `useScreening` does this too.
3. **A link opens a fresh `/screen`, the back button restores the last result.** Give `ScreenExperience` the key from the router. Tested: state is new after a link and kept after the back button.
   ```tsx
   const { bfcacheId } = useRouter(); // next/navigation
   return <ScreenExperience key={bfcacheId} scene={scene} />;
   ```
4. **Close popovers and dialogs in a `useLayoutEffect` cleanup.** `SceneFigure` shows how.
5. **Ids must be unique across pages.** `id="history"` exists only on `/`. The scene takes a different `id` per page. Everything else uses `useId()`.

### Server and client

`app/page.tsx` and `app/screen/page.tsx` are server components. They render `KitchenScene` and pass it as a prop:

```tsx
// app/screen/page.tsx
export default function ScreenPage() {
  return <ScreenRoute scene={<KitchenScene id="screen" />} />;
}
```

### Texts

- All texts in `lib/i18n.ts`. Portuguese defines the keys; the other two must have all of them, or the build fails:
  ```ts
  const pt = { record: "Começar gravação", /* … */ };
  export type TranslationKey = keyof typeof pt;
  const en: Record<TranslationKey, string> = { /* … */ };
  const es: Record<TranslationKey, string> = { /* … */ };
  ```
- `t(key, vars)` fills `{n}`. Format numbers before they go in.
- One or many: `n === 1 ? t("hesitationCountOne") : t("hesitationCount", { n })`. Do not use `Intl.PluralRules` for this. In Portuguese it puts 0 in the same group as 1.
- Page title: static Portuguese in the HTML, then `document.title` follows the language in an effect.
- `lib/format.ts` (Appendix I) holds the number formats, all through `Intl`: "0,7 s" and "0.7 s", "1,4 segundo" and "2,1 segundos" for screen readers, "26 de dez. de 2026". For the visible seconds it joins the number and "s" itself, because the short unit of `Intl` gives "1.4 sec" in English.

### Code

- **No new dependencies.** Charts are SVG, sculptures are canvas, state is React.
- Drawing modules in `lib/draw` are plain functions. They get a context or return numbers. They know nothing about React.
- `lib/scoring/model.ts` stays unchanged, byte for byte. The index must not move because of a redesign.
- Preferences (language, motion, transcription, history) are read with `useSyncExternalStore`, as in Appendices E, F and G. That works with prerendering and updates every open tab.
- Before each commit: `npm run lint`, `npm run build`, `npx tsc --noEmit`, `npm test`. Build before `tsc`: it refreshes the route types.

## 3. Files

**D** design and interface, **E** engineering. "Spec" names the section to follow.

```
app/            layout, page, screen/page, globals.css, api/transcribe
components/     shell, ui, landing, scene, screen, results, history
lib/            i18n, format, preferences, analysis, audio, nlp, scoring, draw, motion, history, samples
scripts/        alias.mjs, build-samples.mts
tests/          analysis.test.mts, format.test.mts
fixtures/       full results of the six samples
```

### Pages and shell

| File | Runs on | Does | Spec | Who |
|---|---|---|---|---|
| `app/layout.tsx` | server | Fonts, metadata, boot script, language provider | Appendix F | E |
| `app/page.tsx` | server | Scene and landing page | LANDING 1 | D |
| `app/screen/page.tsx` | server | Scene, own title, `ScreenRoute` | section 2 | E |
| `app/globals.css` | | Tokens, base rules, scene animation, print switches | DESIGN_SYSTEM 13, SCENE_SVG A | D |
| `app/api/transcribe/route.ts` | server | Same address and answers as v1, three additions | Appendix I | E |
| `components/I18nProvider.tsx` | client | Language, `t()` | Appendix F | E |
| `components/shell/SiteHeader.tsx` | client | Mark, links, language, phone menu, focus mode while recording | LANDING 2 | D |
| `components/shell/LanguageSwitch.tsx`, `PhoneMenu.tsx`, `MotionToggle.tsx` | client | | DESIGN_SYSTEM 7, 8 | D |
| `components/shell/SiteFooter.tsx` | client | | LANDING 10 | D |

### Base components, `components/ui/`

`Button`, `Switch`, `Sheet`, `Icon`, `Pill`, `Meter`, `Tooltip`, `Dialog`, `Disclosure`, `TextArea`, `EthicsNote`, `StatusLine`, `LogoMark`, `DrawIn` (the reveal wrapper). All **D**, all in DESIGN_SYSTEM 6 to 8.

### Landing, `components/landing/`

| File | Spec | Who |
|---|---|---|
| `HomeView.tsx` | LANDING 1 | D |
| `Hero.tsx`, `VoiceRibbon.tsx`, `WordsRow.tsx` | LANDING 3 | D |
| `Protocol.tsx` | LANDING 4 | D |
| `BiomarkerExplorer.tsx`, `explorer/PausesDemo.tsx`, `PitchDemo.tsx`, `VarietyDemo.tsx`, `HesitationDemo.tsx` | LANDING 5 | D |
| `WordsChange.tsx` | LANDING 6 | D |
| `SamplePair.tsx` | LANDING 7 | D |
| `IsIsNot.tsx` | LANDING 9 | D |

### Scene, `components/scene/`

`kitchenMarkup.ts`, `KitchenScene.tsx` (server), `SceneFigure.tsx` (client). Code in SCENE_SVG 7 and its appendices. **D**

### Recording, `components/screen/`

| File | Does | Spec | Who |
|---|---|---|---|
| `ScreenRoute.tsx` | Gives `ScreenExperience` its key | section 2 | E |
| `useScreening.ts` | State machine: recording, samples, text by hand, saving, language change | SCREEN 1, 8, 9, Appendix J | E |
| `ScreenExperience.tsx` | Shows the right parts for each state. Focus, announcements, error texts | SCREEN 1, 3.5, 9 | E |
| `RecordPanel.tsx` | Layout of the right column in each state | SCREEN 2, 3 | D |
| `MinuteDial.tsx`, `LiveVisualizer.tsx` | Canvas wrappers | SCREEN 3.1, 3.2 | D |
| `TranscriptionSwitch.tsx`, `SampleButtons.tsx`, `AnalyzingSteps.tsx` | | SCREEN 2, 4 | D |
| `TranscriptFallback.tsx`, `TooShort.tsx` | | SCREEN 5 | D |
| `UnrollOverlay.tsx` | Ring becomes line | SCREEN 6 | D |

### Results, `components/results/`

| File | Spec | Who |
|---|---|---|
| `ResultsView.tsx`, `ActionBar.tsx`, `MinuteStrip.tsx` | SCREEN 7, 7.1, 7.8 | D |
| `ScoreGauge.tsx`, `InsightRow.tsx` | SCREEN 7.2, 7.3 | D |
| `MinuteTimeline.tsx`, `EventTooltip.tsx`, `EventList.tsx` | SCREEN 7.4 | D |
| `PlayerBar.tsx` | SCREEN 7.5 | D, with `player.ts` from E |
| `EventFilters.tsx`, `AnnotatedTranscript.tsx` | SCREEN 7.6 | D |
| `MeasureTable.tsx`, `RangeRow.tsx` | SCREEN 7.7 | D |
| `PrintReport.tsx` | SCREEN 11 | D |

### History, `components/history/`

`HistoryPanel.tsx`, `TrendLine.tsx`, `SessionRow.tsx`, `SessionGlyph.tsx`. SCREEN 10. **D**

### Logic, `lib/`

| File | Does | Source | Who |
|---|---|---|---|
| `i18n.ts` | Texts | Copy tables | E |
| `format.ts`, `preferences.ts` | Number formats, transcription on or off | Appendix I | E |
| `analysis/types.ts`, `analysis/assemble.ts` | The contract and the one function that fulfils it | section 4, Appendix G | E |
| `audio/signal.ts`, `acoustics.ts` | Loudness, pauses, pitch | Appendix A | E |
| `audio/analysis.worker.ts`, `measure.ts` | The same, in a worker | Appendix A | E |
| `audio/samples.ts` | Sample scripts and voice | Appendix C | E |
| `audio/recorder.ts`, `speech.ts`, `decode.ts`, `transcribe.ts`, `player.ts` | Browser audio | Appendix I | E |
| `nlp/lexical.ts`, `nlp/timing.ts` | Words, and when they were said | Appendix B | E |
| `scoring/model.ts` | **Unchanged** | v1 | |
| `scoring/insights.ts` | Three families | Appendix D | E |
| `history/sessions.ts` | Storage | Appendix G | E |
| `motion/motion.ts` | Motion preference, canvas loop | Appendix E | D |
| `draw/ribbon.ts` | Hero | LANDING, appendix | D |
| `draw/dial.ts`, `draw/visualizer.ts` | Recording | SCREEN, Appendix A | D |
| `draw/unroll.ts` | Ring to line | SCREEN, Appendix B | D |
| `draw/thread.ts` | Strip, timeline, sample pair, glyph, print | SCREEN, Appendix C | D |
| `draw/timelineLayout.ts` | Rows and spans of the timeline | SCREEN 7.4 | D |
| `samples/pt.json`, `en.json`, `es.json` | Small sample data for the landing page, generated | Appendix H | E |

The drawing code in the other files is JavaScript. Turn it into `.ts` with these types:

```ts
type Recording = Pick<AnalysisResult, "segments" | "pauses" | "track" | "durationSec">;

threadGeometry(
  data: Recording,
  row: { from: number; to: number; width: number; centre: number; pitch: number; half: number },
): {
  x(seconds: number): number;
  y(seconds: number): number;
  speech: { outline: string; strands: string[] }[];
  lines: { kind: "rest" | "micro" | "short" | "long"; x1: number; y1: number; x2: number; y2: number }[];
  labels: { x: number; seconds: number }[];
};

drawDial(ctx: CanvasRenderingContext2D, o: {
  size: number; inner: number; minLen: number; maxLen: number;
  levels: ArrayLike<number>;            // one per tick, 0 = silence
  elapsed: number; live: boolean;
}): void;

drawVisualizer(ctx: CanvasRenderingContext2D, o: {
  W: number; H: number;
  bands: ArrayLike<number>;             // 0 to 1
  history: ArrayLike<number>; hopSec: number; now: number; span?: number;
}): void;

place(t: number, k: number, box: { cx: number; cy0: number; cy1: number; R0: number; W: number }):
  { x: number; y: number; nx: number; ny: number };

createRibbon(canvas: HTMLCanvasElement, o?: { from?: number; to?: number; rise?: boolean; spacing?: number }): {
  resize(): void; draw(time: number, reveal: number): void; step(dt: number): void;
  at(seconds: number): { x: number; y: number };
  startWave(): void; setPointer(x: number, y: number, on: boolean): void; setStrands(n: number): void;
};
```

The ribbon inside the shared canvas loop, as tested:

```tsx
useCanvasLoop(canvasRef, (canvas) => {
  const ribbon = createRibbon(canvas);
  let reveal = 0;
  return {
    resize: ribbon.resize,
    frame(time, dt) {
      reveal = dt === 0 ? 1 : Math.min(1, reveal + dt / 2.4); // dt = 0 asks for a still picture
      ribbon.step(dt);
      ribbon.draw(time, reveal);
    },
  };
});
```

### Removed at the end

`components/HomeView.tsx`, `ScreenView.tsx`, `SceneSVG.tsx`, `HistoryPanel.tsx`, `SiteHeader.tsx`, and every v1 rule in `globals.css`.

## 4. Data contracts

One object goes from the analysis to the interface. No component computes a measure on its own.

```ts
// lib/analysis/types.ts
import type { AcousticFeatures, Pause as RawPause, Segment } from "@/lib/audio/acoustics";
import type { Track } from "@/lib/audio/signal";
import type { Language } from "@/lib/i18n";
import type { LexicalFeatures } from "@/lib/nlp/lexical";
import type { TimedWord } from "@/lib/nlp/timing";
import type { Family, Insight } from "@/lib/scoring/insights";
import type { Biomarker, ScoringResult } from "@/lib/scoring/model";

export type Band = ScoringResult["band"]; // "low" | "moderate" | "elevated"

export type Pause = RawPause & {
  /** 150 to 500 ms, over 500 ms, over 1000 ms. Only the last two are shown as pauses. */
  kind: "micro" | "short" | "long";
  /** Index in `words` of the word before and after. null when that word has no measured time. */
  afterWord: number | null;
  beforeWord: number | null;
};

export type Word = TimedWord & {
  filler: boolean;
  /** Words of one repeated phrase share a number. null = not a repetition. */
  repeat: number | null;
};

export type Measure = Biomarker & { family: Family; measured: boolean };

export type AnalysisResult = {
  id: string;
  createdAt: string; // ISO 8601
  source: "mic" | "demo";
  sample: 0 | 1 | 2; // 0 for the microphone
  lang: Language; // language that was spoken, not the language of the interface
  partial: boolean; // true = voice only, no transcript
  durationSec: number;
  transcript: string; // as received, with capitals and punctuation. "" when partial
  segments: Segment[]; // stretches of speech
  pauses: Pause[]; // silences between them, in order
  track: Track; // loudness and pitch, one value every 50 ms
  words: Word[]; // [] when partial
  acoustic: AcousticFeatures;
  lexical: LexicalFeatures | null;
  score: number; // 0 to 100, whole number
  band: Band;
  measures: Measure[]; // always 15, in the order of the scoring model
  insights: Insight[]; // always 3
  audio: AudioBuffer | null; // memory only. Never stored, never sent
};
```

`Track` is `{ hopSec: 0.05, level: Float32Array, f0: Float32Array }`. `TimedWord` is `{ index, text, charStart, charEnd, startSec, endSec, timing }`.

### What the interface may rely on

The second unit test checks most of these for all six samples.

- Times are seconds from the start of the recording. Only `durationMs` is in milliseconds.
- `segments` and `pauses` are sorted and never overlap. A pause lies between two stretches of speech, so silence before the first word and after the last is not a pause.
- `level` runs from 0 to 1 and is 0 in silence. `f0` is in Hz and is 0 where there is no pitch.
- `words[i].index === i`, and it equals the token number in `lexical.tokens`.
- `transcript.slice(word.charStart, word.charEnd) === word.text`. Text between two words can be copied as it is.
- `timing: "measured"` means the time came from the service. `"estimated"` can be more than a second off: do not place pause chips with it.
- `measures` has always 15 entries, in the order of the scoring model. `insights` has always three.
- `score` is a whole number from 0 to 100.
- `partial: true` means `words` is empty, `lexical` is `null`, and six measures have `measured: false`.
- `audio` exists only in memory.

### Who reads what

| Component | Fields |
|---|---|
| `MinuteStrip`, `UnrollOverlay` | `segments`, `pauses`, `track`, `durationSec` |
| `MinuteTimeline`, `EventList` | The same, plus `words` with `filler`, and `afterWord`, `beforeWord` of each pause |
| `ScoreGauge` | `score`, `band`, `partial` |
| `InsightRow` | `insights`, `score`, `acoustic.pausesOver500`, `acoustic.pausesOver1000`, `lexical.fillers`, `lexical.wpm`, `words` |
| `EventFilters` | Pauses: `pauses` with `kind` short or long. Hesitations: `lexical.fillers`. Repetitions: number of different `repeat` values in `words` |
| `AnnotatedTranscript` | `transcript`, `words`, `pauses`, `lang` |
| `PlayerBar` | `audio`, `durationSec`, `source` |
| `MeasureTable` | `measures` |
| `PrintReport` | Everything except `audio` |
| `HistoryPanel` | `Session`, never `AnalysisResult` |

### Partial index

Without words, the six word measures get values inside their reference range. They add nothing, and the sum is still divided by the full weight of 1.40. The bands were set for that total. Dividing by the smaller one would raise the same recording by 65%. Sample 2 gives 61, 62 and 60 without its words (PT, EN, ES), and 70, 69 and 69 with them.

### Storage

| Key in `localStorage` | Value | Event on `window` |
|---|---|---|
| `voxscreen-language` | `pt`, `en`, `es` | `voxscreen-language-changed` |
| `voxscreen-history` | Up to 30 sessions, newest first | `voxscreen-history-updated` |
| `voxscreen-motion` | `on`, `off`. Also `<html data-motion="off">` | `voxscreen-motion-changed` |
| `voxscreen-transcribe` | `on`, `off`. Missing means on | `voxscreen-transcribe-changed` |

The first two keys are from v1 and keep their format. A v2 session has the v1 fields plus optional ones, so old and new sessions live in the same list and v1 can read both. One session takes 610 to 651 bytes. No audio and no words are stored.

### Fixtures

`npm run samples` writes `fixtures/pt-1.json` and five more: complete `AnalysisResult` objects, with plain arrays for `level` and `f0` and no audio. With them the results page can be built before the recorder works. Import them only in development pages, never in shipped code.

## 5. From microphone to result

```
 record ──► blob ──► decode ─┬─► measureSignal, in the worker ─────────────┐
                             │                                             ├─► assembleResult ─► saveSession ─► results
                             └─► transcribe, at most 20 s ─────────────────┘
                                   │ nothing returned
                                   ├─► text from the browser's speech recognition
                                   │     │ nothing either
                                   │     └─► needsText
                                   └─► switch is off: no text at all, partial result at once

 sample ──► makeSample, in the worker ─► assembleResult ─► saveSession ─► results
```

The whole flow is one hook without any markup, `useScreening()` in Appendix J. The screen only draws its state:

```tsx
const { state, record, stop, sample, goOn, withText, reset } = useScreening();

state.name === "idle"        // state.problem: denied, noMicrophone, unsupported, failed, unreadable
state.name === "asking"      // the browser is asking for the microphone
state.name === "recording"   // state.recorder.analyser and .elapsed() feed dial and visualizer
state.name === "analyzing"   // state.steps, state.done
state.name === "tooShort"    // goOn() for "Analisar mesmo assim", record() for "Tentar de novo"
state.name === "needsText"   // withText(draft), or withText("") for the voice only
state.name === "result"      // state.result, state.storageFailed, state.unplugged
```

| `state.problem` | Text |
|---|---|
| `denied` | `errPermission` |
| `noMicrophone` | `errNoMic` |
| `unsupported` | `errUnsupported` |
| `failed`, `unreadable` | `errDecode` |

`state.storageFailed` means `errStorage`. `state.unplugged` means `errUnplugged`. In both cases the result is shown all the same.

### What was tested

The synthetic voice of sample 2 was fed to Chrome as its microphone, so everything between microphone and result ran for real, including the compression of the recording. The transcription service was replaced by a local stand-in.

| Case | Result |
|---|---|
| All 40 s recorded, service answers | Index 70, 12 pauses over 0.5 s, 9 over 1 s, 139 Hz. The same as the sample itself |
| Service has no key | Editor opens. Typed text gives a full result with estimated times |
| Transcription switched off | No request. Partial result, saved |
| Recording of 3 s | "Too short", then on to the editor |
| Limit reached | Stops by itself |
| Microphone refused, missing, or page not on `https` | The right problem each time. Samples still work |
| Microphone disappears while recording | Result of the part so far |
| Browser refuses to store | Result shown, `storageFailed` is true |
| Page left while recording | Microphone released. On return the page is `idle`, nothing saved |
| Arriving with `#sample-2`, interface in English | English sample, index 69, saved once. After a reload: `idle`. The same in development, where React runs effects twice |
| Language changed on a sample result | New language, no second session |
| Prepared sample | 12 ms from click to result. Without preparation 0.3 to 0.7 s |
| Playback | Position right to 0.02 s after starting and after a jump. Stops at the end of a part, and when the page is left |

### Details worth knowing

- **Both samples are made in advance**, 1.2 s after the page opens. A click then needs no network, which helps when the connection at the event fails.
- `newId()` has a second way, because `crypto.randomUUID` does not exist on plain `http` addresses, such as a phone that opens the development server by its IP. Tested: v1 shows the result there, but throws an error and does not save the session.
- One `AbortController` per run stops the recorder and the upload together. Every step checks it before it changes the state.
- `browserText()` is a function, because the last words of the browser's recognition arrive after the recording has ended.
- The recognition starts again after a silence or a normal end. After any other error it gives up, otherwise it would restart endlessly without a network.
- `recorder.analyser` falls silent when the recording ends. Keep the levels of the dial in a `ref`: the ring needs them for its last picture.
- While dragging the playhead: `pause()`, then `seek()` on each move, then `play()` if it was playing before.

### Expected samples

| | PT | EN | ES |
|---|---|---|---|
| Sample 1 | 9, low | 9, low | 9, low |
| Sample 2 | 70, elevated | 69, elevated | 69, elevated |
| Words | 105 and 46 | 122 and 52 | 119 and 48 |
| Length | 43.3 s and 39.4 s | 44.3 s and 37.9 s | 46.7 s and 40.6 s |

### Transcription route

Same address, same form fields and same answers as v1. Three additions: the file is named after its real type (`.webm`, `.mp4`, `.ogg`), files over 4 MB are refused, and it gives up after 18 s, before the browser does. Tested against a stand-in, not against Groq.

### Analyzer, main numbers

| Step | Value |
|---|---|
| Loudness | Frames of 25 ms, one every 10 ms |
| Threshold for voice | `max(0.004, min(5th percentile × 2.5, 90th percentile × 0.2), 90th percentile × 0.075)` |
| Stretches of speech | Gaps under 0.15 s are closed, stretches under 0.06 s are dropped |
| Pauses | From 0.15 s. "Over 0.5 s" and "over 1 s" as in v1 |
| Pitch | Every 50 ms, 40 ms window, 65 to 400 Hz. First peak that reaches 87% of the best one, median of five |

### Sample data for the landing page

`scripts/build-samples.mts` runs the real analysis on all six samples and writes `lib/samples/<lang>.json`: 7.5 KB each, 2 KB compressed. The landing page needs it for step 2, step 3 and the sample pair. Load it when that part of the page is 600 px away:

```ts
const load = {
  pt: () => import("@/lib/samples/pt.json"),
  en: () => import("@/lib/samples/en.json"),
  es: () => import("@/lib/samples/es.json"),
};
```

Run `npm run samples` after every change to the analysis, and commit the JSON. The first unit test fails if an index moves.

## 6. Who does what

The contract in section 4 is the border. Once `types.ts` and the fixtures are committed, both sides can work without waiting for each other.

| Engineering | Design and interface |
|---|---|
| Build, tests, scripts | Tokens, fonts, base components |
| Analysis, worker, samples | Kitchen scene |
| Recorder, transcription, player | Ribbon, dial, visualizer, thread, unroll |
| State machine of `/screen` | Landing page |
| Storage, preferences, language provider | Results, history, printed report |
| Errors and announcements | Texts in three languages, contrast, focus, keyboard |

| Needs | Before |
|---|---|
| Build fix | Any visual work |
| `types.ts`, fixtures | Results, history, print |
| Tokens, base components | Every new screen |
| `threadGeometry` | Strip, timeline, sample pair, glyph, print |
| `player.ts`, `useScreening.ts` | Playhead, "Ouvir este trecho", the switch of `/screen` to v2 |
| `lib/samples/*.json` | Landing steps 2 and 3, sample pair |

One person alone follows the commit order below.

## 7. Commits

The project is not a git repository yet. Start with v1 as it is, so that every step can be undone:

```bash
git init -b main
git add -A && git commit -m "chore: VoxScreen v1"
git tag v1
```

`.gitignore` already excludes `.env*`, so the Groq key stays out. Check it once with `git status` before the first push.

Each commit leaves a working app. New parts are built next to the old ones, and a page switches over in one commit. Until the last commit the v1 rules live in `app/v1.css`, imported after `globals.css`.

| # | Commit | Ready when |
|---|---|---|
| | **Pull request 1: foundations** | |
| 1 | `fix(build): use Turbopack so Tailwind reaches production` | Built CSS has no `--theme(`. v1 looks the same |
| 2 | `fix(audio): correct pitch and speech detection, measure in a worker` | `npm test` passes, v1 screen still works |
| 3 | `fix(text): word times, nearby repetitions, two-word hesitations` | Tests |
| 4 | `feat(core): result contract, insights, sessions, samples, fixtures` | Six samples give the numbers in section 5 |
| | **Pull request 2: look** | |
| 5 | `feat(ui): tokens, fonts, language provider, motion switch` | No flash of Portuguese in English and Spanish |
| 6 | `feat(ui): base components` | A development page shows all states |
| 7 | `feat(shell): header, phone menu, footer` | Menu works at 390 px |
| 8 | `feat(scene): kitchen illustration` | Pauses offscreen, enlarged view works |
| | **Pull request 3: recording and results** | |
| 9 | `feat(screen): recorder, dial, live view, transcription switch` | Recording, denial, unplugging and 60 s limit work |
| 10 | `feat(results): gauge, headline, what weighed most` | `/screen` switches to v2 |
| 11 | `feat(results): timeline, player, transcript` | Playhead, words and sound agree |
| 12 | `feat(results): all measures and list view` | 15 rows, no collisions at 360 px |
| 13 | `feat(results): the ring becomes the line` | Skipped by any key and by reduced motion |
| | **Pull request 4: history and report** | |
| 14 | `feat(history): trend, glyphs, details` | v1 sessions open, also on phones |
| 15 | `feat(print): two-page report` | Two A4 pages in three languages |
| | **Pull request 5: landing page** | |
| 16 | `feat(landing): hero with the living thread` | `/` switches to v2 |
| 17 | `feat(landing): steps, explorer, languages, samples, limits` | All of LANDING |
| 18 | `chore: remove v1, last check of access and speed` | [QA_CHECKLIST.md](QA_CHECKLIST.md) is done |

After pull request 3 the app can be shown. If time runs out, leave things out in this order: ring to line (13), the explorer's moving drawings (keep the texts), the sticky stage in "How it works" (show three still drawings), the pluck and the language wave of the ribbon. Never leave out: the fixes in section 1, the transcription switch, ethics texts, keyboard use, print.

## 8. Decisions and risks

### For the owner to decide

| Question | Recommendation |
|---|---|
| Is transcription on by default? | Yes, as in v1, with the sentence beside the switch. Off gives only the voice half of the index |
| Real voices for the samples? | Yes, if six people can record with written consent: two per language, one fluent, one asked to pause. Playback is the moment judges remember, and the generated voice sounds like a hum with the right rhythm, not like words. Then set `SAMPLE_SCRIPTS` aside, check that the indexes stay near 8 to 15 and 68 to 78, and change `samplesBody` the same day |
| Is Spanish offered without a study behind it? | Yes, with the note on the landing page. The study covers English and Brazilian Portuguese |
| Which microphone settings? | Keep v1's `{ audio: true }` until someone compares. Browsers then clean up noise and adjust loudness, which can swallow quiet speech and change pauses. Record the same person with `echoCancellation`, `noiseSuppression` and `autoGainControl` off, on the demo laptop, and keep the setting that finds the right pauses |
| Who may use the transcription address? | It is open to anyone who finds it, and each call uses the Groq key. For a public link, check the `Origin` header and add a rate limit at the host |

### Not tested yet

| Open point | What to do |
|---|---|
| Frame rate with a real graphics card. All measurements ran without one | First thing to check, on the demo laptop and one phone |
| Recording in Safari and Firefox | Test with the MIME list; samples work in any case |
| Real word times from Groq. Tests used the exact times of the sample | Record once, compare three words with the sound |
| Print headers in Safari and Firefox | The page body repeats the important parts |
| The browser's own speech recognition | It got no text on the test machine. Try it on the laptop without the Groq key. On Android it may not be able to share the microphone with the recorder |
| Speech recognition on the device (`processLocally`, Chrome) | Not used. If it proves to work in the three languages, transcription could stay on the device |
| Hosting service build | v1 may be set up there with the old command: check the project settings |

## Appendix A: signal analysis

`lib/audio/signal.ts`

```ts
export type Track = { hopSec: number; level: Float32Array; f0: Float32Array };
export function analyzeSignal(mono: Float32Array, sr: number) {
  const n = mono.length,
    frame = Math.round(sr * 0.025),
    hop = Math.round(sr * 0.01),
    F = Math.max(0, Math.floor((n - frame) / hop) + 1);
  const rms = new Float32Array(F);
  let zcrSum = 0;
  for (let i = 0; i < F; i++) {
    let e = 0,
      z = 0,
      p = mono[i * hop];
    for (let j = 0; j < frame; j++) {
      const v = mono[i * hop + j];
      e += v * v;
      if (v >= 0 !== p >= 0) z++;
      p = v;
    }
    rms[i] = Math.sqrt(e / frame);
    zcrSum += z / frame;
  }
  const sorted = Float32Array.from(rms).sort(),
    q = (f: number) => sorted[Math.min(F - 1, Math.floor(F * f))] ?? 0,
    p90 = q(0.9);
  // Noise floor from the quietest 5 %, capped so continuous speech can never raise the gate above itself.
  const gate = Math.max(0.004, Math.min(q(0.05) * 2.5, p90 * 0.2), p90 * 0.075);
  const segs: { startSec: number; endSec: number }[] = [];
  for (let i = 0, open = -1; i <= F; i++) {
    const on = i < F && rms[i] > gate;
    if (on && open < 0) open = i;
    if (!on && open >= 0) {
      const s = { startSec: (open * hop) / sr, endSec: Math.min(n, i * hop + frame * 0.4) / sr };
      const last = segs.at(-1);
      if (last && s.startSec - last.endSec < 0.15) last.endSec = s.endSec;
      else segs.push(s);
      open = -1;
    }
  }
  const voiced = segs.filter((s) => s.endSec - s.startSec >= 0.06);
  // Pitch: box-decimate to ~8 kHz, normalised autocorrelation, first peak within 87 % of the best one (avoids octave-down errors).
  const D = Math.max(1, Math.round(sr / 8000)),
    rate = sr / D,
    x = new Float32Array(Math.floor(n / D));
  for (let i = 0; i < x.length; i++) {
    let a = 0;
    for (let j = 0; j < D; j++) a += mono[i * D + j];
    x[i] = a / D;
  }
  const hopSec = 0.05,
    T = Math.ceil(n / sr / hopSec),
    level = new Float32Array(T),
    f0 = new Float32Array(T),
    win = Math.round(rate * 0.04),
    lo = Math.floor(rate / 400),
    hi = Math.floor(rate / 65),
    c = new Float32Array(hi + 2);
  let k = 0;
  for (let t = 0; t < T; t++) {
    const at = t * hopSec,
      r = rms[Math.min(F - 1, Math.round((at * sr) / hop))] ?? 0;
    level[t] = Math.min(1, r / (p90 * 1.35 || 1));
    while (k < voiced.length && voiced[k].endSec < at) k++;
    if (!(k < voiced.length && at >= voiced[k].startSec)) {
      level[t] = 0;
      continue;
    }
    if (r < gate * 1.4) continue;
    const s = Math.round(at * rate);
    if (s + win + hi + 1 >= x.length) continue;
    let best = 0;
    for (let L = lo - 1; L <= hi + 1; L++) {
      let xy = 0,
        xx = 1e-9,
        yy = 1e-9;
      for (let j = 0; j < win; j++) {
        const a = x[s + j],
          b = x[s + j + L];
        xy += a * b;
        xx += a * a;
        yy += b * b;
      }
      c[L] = xy / Math.sqrt(xx * yy);
      if (L >= lo && L <= hi && c[L] > best) best = c[L];
    }
    if (best < 0.45) continue;
    for (let L = lo; L <= hi; L++)
      if (c[L] >= best * 0.87 && c[L] >= c[L - 1] && c[L] > c[L + 1]) {
        const d = (c[L - 1] - c[L + 1]) / (2 * (c[L - 1] - 2 * c[L] + c[L + 1]) || 1);
        f0[t] = rate / (L + Math.max(-0.5, Math.min(0.5, d)));
        break;
      }
  }
  const raw = Float32Array.from(f0);
  for (let t = 0; t < T; t++)
    if (raw[t]) {
      const w: number[] = [];
      for (let j = t - 2; j <= t + 2; j++) if (raw[j]) w.push(raw[j]);
      w.sort((a, b) => a - b);
      f0[t] = w[w.length >> 1];
    }
  const pauses = voiced
    .slice(1)
    .map((s, i) => ({
      startSec: voiced[i].endSec,
      endSec: s.startSec,
      durationMs: (s.startSec - voiced[i].endSec) * 1000,
    }))
    .filter((p) => p.durationMs >= 150);
  const mean = (a: ArrayLike<number>) => {
      let s = 0;
      for (let i = 0; i < a.length; i++) s += a[i];
      return a.length ? s / a.length : 0;
    },
    sd = (a: ArrayLike<number>) => {
      const m = mean(a);
      let s = 0;
      for (let i = 0; i < a.length; i++) s += (a[i] - m) ** 2;
      return a.length ? Math.sqrt(s / a.length) : 0;
    };
  const hz = f0.filter((v) => v > 0),
    dur = n / sr,
    speech = voiced.reduce((s, v) => s + v.endSec - v.startSec, 0);
  return {
    durationSec: dur,
    pauses,
    pausesOver500: pauses.filter((p) => p.durationMs > 500).length,
    pausesOver1000: pauses.filter((p) => p.durationMs > 1000).length,
    meanPauseMs: mean(pauses.map((p) => p.durationMs)),
    maxPauseMs: Math.max(0, ...pauses.map((p) => p.durationMs)),
    speechSegments: voiced,
    speechToSilenceRatio: speech / Math.max(0.001, dur - speech),
    rmsMean: mean(rms),
    rmsStd: sd(rms),
    zcrMean: F ? zcrSum / F : 0,
    meanF0Hz: mean(hz),
    f0StdHz: sd(hz),
    track: { hopSec, level, f0 } as Track,
  };
}
```

`lib/audio/acoustics.ts`

```ts
import { analyzeSignal } from "@/lib/audio/signal";

export type Pause = { startSec: number; endSec: number; durationMs: number };
export type Segment = { startSec: number; endSec: number };
export type AcousticFeatures = {
  durationSec: number;
  pauses: Pause[];
  pausesOver500: number;
  pausesOver1000: number;
  meanPauseMs: number;
  maxPauseMs: number;
  speechSegments: Segment[];
  speechToSilenceRatio: number;
  rmsMean: number;
  rmsStd: number;
  zcrMean: number;
  meanF0Hz: number;
  f0StdHz: number;
};

export function toMono(buffer: AudioBuffer): Float32Array<ArrayBuffer> {
  const mono = new Float32Array(buffer.length);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < mono.length; i++) mono[i] += data[i] / buffer.numberOfChannels;
  }
  return mono;
}

/** Same name and result as v1, so the old screen keeps working. New code uses the worker. */
export const extractAcoustics = (buffer: AudioBuffer): AcousticFeatures =>
  analyzeSignal(toMono(buffer), buffer.sampleRate);
```

`lib/audio/analysis.worker.ts`

```ts
import { synthSample, type SampleKind, type SampleLang } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import type { ServiceWord } from "@/lib/nlp/timing";

export type WorkerRequest = { id: number } & (
  { mono: Float32Array<ArrayBuffer>; sampleRate: number } | { lang: SampleLang; kind: SampleKind }
);
export type WorkerReply = {
  id: number;
  signal: ReturnType<typeof analyzeSignal>;
  mono: Float32Array<ArrayBuffer>;
  sampleRate: number;
  text: string; // only for samples
  words: ServiceWord[]; // only for samples
};

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  const source = "kind" in data ? synthSample(data.lang, data.kind) : { ...data, text: "", words: [] };
  const { mono, sampleRate, text, words } = source;
  const signal = analyzeSignal(mono, sampleRate);
  const reply: WorkerReply = { id: data.id, signal, mono, sampleRate, text, words };
  const transfer = [mono.buffer, signal.track.level.buffer, signal.track.f0.buffer];
  (self as unknown as { postMessage(message: WorkerReply, transfer: ArrayBufferLike[]): void }).postMessage(
    reply,
    transfer,
  );
};
```

`lib/audio/measure.ts`

```ts
import type { WorkerReply, WorkerRequest } from "@/lib/audio/analysis.worker";
import type { SampleKind, SampleLang } from "@/lib/audio/samples";

let worker: Worker | null = null;
let nextId = 0;

function ask(request: Omit<WorkerRequest, "id">, transfer: Transferable[] = []): Promise<WorkerReply> {
  worker ??= new Worker(new URL("./analysis.worker.ts", import.meta.url), { type: "module" });
  const own = worker;
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const stop = () => {
      own.removeEventListener("message", done);
      own.removeEventListener("error", failed);
    };
    const done = (event: MessageEvent<WorkerReply>) => {
      if (event.data.id !== id) return;
      stop();
      resolve(event.data);
    };
    const failed = () => {
      stop();
      if (worker === own) worker = null; // the next call starts a fresh one
      own.terminate();
      reject(new Error("audio analysis failed"));
    };
    own.addEventListener("message", done);
    own.addEventListener("error", failed);
    own.postMessage({ ...request, id }, transfer);
  });
}

/** Measures loudness, pauses and pitch off the main thread. `mono` is handed over: do not use it afterwards. */
export const measureSignal = (mono: Float32Array<ArrayBuffer>, sampleRate: number) =>
  ask({ mono, sampleRate }, [mono.buffer]);

/** Builds and measures a demo voice off the main thread. */
export const makeSample = (lang: SampleLang, kind: SampleKind) => ask({ lang, kind });
```

## Appendix B: words

`lib/nlp/timing.ts`

```ts
export type Segment = { startSec: number; endSec: number };
export type ServiceWord = { word: string; start: number; end: number };
export type TimedWord = {
  index: number;
  text: string;
  charStart: number;
  charEnd: number;
  startSec: number;
  endSec: number;
  timing: "measured" | "estimated";
};

const WORD = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu; // identical to the tokenizer in lib/nlp/lexical.ts, so indexes match
const norm = (s: string) =>
  s
    .toLocaleLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}'’-]/gu, "");
const weight = (s: string) => Math.max(1, (s.toLowerCase().match(/[aeiouyáéíóúâêôãõàü]+/g) ?? []).length) + 0.35; // syllables + a little per word

/** Gives every token a time. Service timestamps win; the rest is spread over the voiced parts between its timed neighbours. */
export function timeWords(
  text: string,
  segments: Segment[],
  durationSec: number,
  service: ServiceWord[] = [],
): TimedWord[] {
  const words: TimedWord[] = [...text.matchAll(WORD)].map((m, index) => ({
    index,
    text: m[0],
    charStart: m.index!,
    charEnd: m.index! + m[0].length,
    startSec: NaN,
    endSec: NaN,
    timing: "estimated",
  }));
  let k = 0;
  for (const w of words)
    for (let j = k; j < Math.min(service.length, k + 4); j++)
      if (norm(service[j].word) === norm(w.text)) {
        w.startSec = service[j].start;
        w.endSec = service[j].end;
        w.timing = "measured";
        k = j + 1;
        break;
      }
  for (let i = 0; i < words.length;) {
    if (words[i].timing === "measured") {
      i++;
      continue;
    }
    let j = i;
    while (j < words.length && words[j].timing === "estimated") j++;
    const from = i ? words[i - 1].endSec : 0,
      to = j < words.length ? words[j].startSec : durationSec;
    const parts = segments
      .map((s) => ({ a: Math.max(from, s.startSec), b: Math.min(to, s.endSec) }))
      .filter((p) => p.b > p.a);
    if (!parts.length) parts.push({ a: from, b: Math.max(from + 0.05 * (j - i), to) });
    const speech = parts.reduce((n, p) => n + p.b - p.a, 0),
      total = words.slice(i, j).reduce((n, w) => n + weight(w.text), 0);
    const at = (x: number, end: boolean) => {
      let left = x;
      for (const p of parts) {
        const len = p.b - p.a;
        if (left < len - 1e-6 || (end && left <= len + 1e-6)) return p.a + left;
        left -= len;
      }
      return parts.at(-1)!.b;
    };
    let done = 0;
    for (let n = i; n < j; n++) {
      const w = words[n];
      w.startSec = at((done / total) * speech, false);
      done += weight(w.text);
      w.endSec = at((done / total) * speech, true);
    }
    i = j;
  }
  return words;
}

/** Word before and after each pause. Uses starts only, because services often stretch a word's end over the silence. */
export function pauseContext(
  pause: Segment,
  words: TimedWord[],
): { afterWord: number | null; beforeWord: number | null } {
  let after = -1;
  for (const w of words)
    if (w.startSec < pause.startSec) after = w.index;
    else break;
  const a = words[after],
    b = words[after + 1];
  return {
    afterWord: a?.timing === "measured" ? after : null,
    beforeWord: b?.timing === "measured" ? after + 1 : null,
  };
}
```

`lib/nlp/lexical.ts` is the v1 file with three changes: `REPEAT_WINDOW`, a `Map` that remembers where a phrase was last heard, and `twoWord`.

```ts
import type { Language } from "@/lib/i18n";
export type LexicalFeatures={tokens:string[];ttr:number;mattr:number;wpm:number;repetitionRate:number;repetitionPositions:number[];fillerPositions:number[];contentFunctionRatio:number;fillers:number};
const functionWords:Record<Language,Set<string>>={pt:new Set("a o as os um uma uns umas de do da dos das em no na nos nas por para com e ou mas que se como ao à é está ser ter foi são eu você ele ela eles elas seu sua isso muito mais não sim te me nos também".split(" ")),en:new Set("a an the and or but if to of in on at for with by from is are was were be been being have has had do does did i you he she it we they my your their this that as so very more not yes".split(" ")),es:new Set("a el la los las un una unos unas de del en por para con y o pero que si como al es está ser tener fue son yo tú usted él ella ellos ellas su sus esto muy más no sí me te se también".split(" "))};
const fillers:Record<Language,Set<string>>={pt:new Set(["éé","éh","hã","ahn","hum","tipo","né"]),en:new Set(["um","uh","uhm","er","like"]),es:new Set(["eh","este","pues","em","mmm"])};
const REPEAT_WINDOW=6;
export function analyzeLexical(text:string,lang:Language,durationSec:number):LexicalFeatures{
 const lower=text.toLocaleLowerCase(), matches=[...lower.matchAll(/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu)], tokens=matches.map(m=>m[0]), n=tokens.length, unique=new Set(tokens).size, w=Math.min(20,n), windows=n>=w?Array.from({length:n-w+1},(_,i)=>new Set(tokens.slice(i,i+w)).size/w):[];
 const fillerPositions:number[]=[], used=new Set<number>();let twoWord=0;
 for(let i=0;i<n;i++){
  if(lang==="en"&&tokens[i]==="you"&&tokens[i+1]==="know"){fillerPositions.push(i,i+1);used.add(i);used.add(i+1);twoWord++;i++;continue;}
  if(lang==="es"&&tokens[i]==="o"&&tokens[i+1]==="sea"){fillerPositions.push(i,i+1);used.add(i);used.add(i+1);twoWord++;i++;continue;}
  if(fillers[lang].has(tokens[i])){
   const before=lower.slice(0,matches[i].index),after=lower.slice((matches[i].index??0)+tokens[i].length);
   const markedByPause=/[.…]\s*$/.test(before)||/^\s*(?:[,.!?…]|$)/.test(after);
   if((lang==="en"&&tokens[i]==="like")||(lang==="es"&&tokens[i]==="este")?markedByPause:true)fillerPositions.push(i);
  }
  if(lang==="pt"&&tokens[i]==="é"&&/^\s*(?:…|\.{2,})/.test(lower.slice((matches[i].index??0)+1)))fillerPositions.push(i);
 }
 // Ellipsis and repeated hesitation spellings are retained as lexical markers.
 if(lang==="pt")tokens.forEach((token,i)=>{if(/^é{2,}$/.test(token)||/^éh+$/.test(token)){if(!fillerPositions.includes(i))fillerPositions.push(i);}});
 const repSet=new Set<number>();for(let i=1;i<n;i++){if(tokens[i]===tokens[i-1]&&!functionWords[lang].has(tokens[i]))repSet.add(i);else if(i>=2&&tokens[i]===tokens[i-2]&&!functionWords[lang].has(tokens[i]))repSet.add(i);}for(const size of [2,3]){const seen=new Map<string,number>();for(let i=0;i+size<=n;i++){const gram=tokens.slice(i,i+size),key=gram.join(" ");if(gram.some(token=>!functionWords[lang].has(token))){const at=seen.get(key);if(at!==undefined&&i-at<=REPEAT_WINDOW)for(let j=i;j<i+size;j++)repSet.add(j);seen.set(key,i);}}}const reps=[...repSet].sort((a,b)=>a-b);
 const content=tokens.filter((x,i)=>!functionWords[lang].has(x)&&!fillers[lang].has(x)&&!used.has(i)).length, fun=n-content;
 return {tokens,ttr:n?unique/n:0,mattr:windows.length?windows.reduce((a,b)=>a+b,0)/windows.length:(n?unique/n:0),wpm:durationSec?n/(durationSec/60):0,repetitionRate:n?reps.length/n:0,repetitionPositions:reps,fillerPositions:[...new Set(fillerPositions)].sort((a,b)=>a-b),contentFunctionRatio:content/Math.max(1,fun),fillers:new Set(fillerPositions).size-twoWord};
}
```

## Appendix C: samples

`lib/audio/samples.ts`

```ts
// Script-driven demo voices. Words, pauses and audio come from one source, so they always agree.
type Line = [phrase: string, pauseAfterSec: number];
export type SampleLang = "pt" | "en" | "es";
export type SampleKind = 1 | 2;

export const SAMPLE_SCRIPTS: Record<SampleLang, Record<SampleKind, Line[]>> = {
  pt: {
    1: [
      [
        "Na cozinha, um menino subiu num banquinho para pegar biscoitos no armário, e o banquinho está balançando.",
        0.72,
      ],
      ["A irmã dele está embaixo, com os braços para cima, esperando um biscoito que já vem caindo.", 0.66],
      ["Atrás deles, a torneira ficou aberta e a pia transbordou.", 0.58],
      ["A água escorre pelo armário e forma uma poça no chão.", 0.74],
      ["No fogão, a chaleira de cobre solta vapor.", 0.62],
      ["Um gato preto e branco observa tudo, sentado perto da fruteira.", 0.7],
      ["Na janela, um cachorro apoia as patas e olha o jardim, onde faz sol.", 0.64],
      ["No canto, um copo de leite virou e um prato se quebrou.", 0.6],
      ["Parece uma manhã bem agitada.", 0],
    ],
    2: [
      ["É…", 1.4],
      ["na cozinha tem um menino…", 1.7],
      ["ele está subindo no… no banquinho.", 1.3],
      ["Quer pegar…", 0.62],
      ["hã… os biscoitos.", 1.9],
      ["A menina… a menina está esperando.", 0.8],
      ["A pia…", 1.8],
      ["a pia está… é… transbordando.", 1.5],
      ["Tem um gato, né.", 1.4],
      ["E o cachorro está olhando…", 1.7],
      ["a janela.", 0.7],
      ["O leite…", 1.3],
      ["o leite caiu.", 0],
    ],
  },
  en: {
    1: [
      [
        "In the kitchen, a boy has climbed onto a stool to get cookies from the cupboard, and the stool is wobbling.",
        0.72,
      ],
      ["His sister is standing below with both arms up, waiting for a cookie that is already falling.", 0.66],
      ["Behind them, someone left the tap running and the sink has overflowed.", 0.58],
      ["Water is pouring down the cabinet and making a puddle on the floor.", 0.74],
      ["On the stove, a copper kettle is letting off steam.", 0.62],
      ["A black and white cat is watching everything, sitting next to the fruit bowl.", 0.7],
      ["At the window, a dog rests its paws and looks out at the sunny garden.", 0.64],
      ["In the corner, a glass of milk tipped over and a plate broke.", 0.6],
      ["It looks like a very busy morning.", 0],
    ],
    2: [
      ["Um…", 1.4],
      ["in the kitchen there is a boy…", 1.7],
      ["he is climbing on the… on the stool.", 1.3],
      ["He wants…", 0.62],
      ["uh… the cookies.", 1.9],
      ["The girl… the girl is waiting.", 0.8],
      ["The sink…", 1.8],
      ["the sink is… um… overflowing.", 1.5],
      ["There is a cat, uh.", 1.4],
      ["And the dog is looking out…", 1.7],
      ["the window.", 0.7],
      ["The milk…", 1.3],
      ["the milk fell.", 0],
    ],
  },
  es: {
    1: [
      [
        "En la cocina, un niño se subió a un taburete para sacar galletas del armario, y el taburete se tambalea.",
        0.72,
      ],
      ["Su hermana está abajo, con los brazos en alto, esperando una galleta que ya viene cayendo.", 0.66],
      ["Detrás de ellos, alguien dejó el grifo abierto y el fregadero se desbordó.", 0.58],
      ["El agua baja por el mueble y forma un charco en el suelo.", 0.74],
      ["En la cocina de gas, una tetera de cobre suelta vapor.", 0.62],
      ["Un gato blanco y negro lo mira todo, sentado junto al frutero.", 0.7],
      ["En la ventana, un perro apoya las patas y mira el jardín, donde hace sol.", 0.64],
      ["En el rincón, un vaso de leche se volcó y un plato se rompió.", 0.6],
      ["Parece una mañana muy ajetreada.", 0],
    ],
    2: [
      ["Eh…", 1.4],
      ["en la cocina hay un niño…", 1.7],
      ["se está subiendo al… al taburete.", 1.3],
      ["Quiere coger…", 0.62],
      ["eh… las galletas.", 1.9],
      ["La niña… la niña está esperando.", 0.8],
      ["El fregadero…", 1.8],
      ["el fregadero está… em… desbordado.", 1.5],
      ["Hay un gato, pues.", 1.4],
      ["Y el perro está mirando…", 1.7],
      ["la ventana.", 0.7],
      ["La leche…", 1.3],
      ["la leche se cayó.", 0],
    ],
  },
};

const syllables = (word: string) => Math.max(1, (word.toLowerCase().match(/[aeiouyáéíóúâêôãõàü]+/g) ?? []).length);

export function synthSample(lang: SampleLang, kind: SampleKind, sampleRate = 22050) {
  const script = SAMPLE_SCRIPTS[lang][kind];
  const perSyllable = (kind === 1 ? 0.158 : 0.215) * (lang === "en" ? 1.14 : 1);
  const words: { word: string; start: number; end: number }[] = [];
  let t = 0.35;
  for (const [phrase, pause] of script) {
    const parts = phrase.split(" ");
    parts.forEach((word, i) => {
      const length = syllables(word) * perSyllable + 0.05;
      words.push({ word, start: t, end: t + length });
      const last = i === parts.length - 1;
      t += length + (!last && word.endsWith("…") ? 0.32 : kind === 1 ? 0.012 : 0.03);
    });
    t += pause;
  }
  const mono = new Float32Array(Math.round((t + 0.35) * sampleRate));
  let seed = kind * 9321,
    phase = 0,
    room = 0,
    at = 0;
  const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  for (let i = 0; i < mono.length; i++) {
    const s = i / sampleRate;
    while (at < words.length - 1 && s >= words[at].end) at++;
    const w = words[at];
    const f0 =
      (kind === 1 ? 152 : 138) +
      22 * Math.sin(s * 0.9) +
      (kind === 1 ? 16 : 7) * Math.sin(s * 2.7 + 1) +
      6 * Math.sin(s * 5.1);
    phase += (2 * Math.PI * f0) / sampleRate;
    if (s < w.start - 0.03 || s >= w.end + 0.03) {
      room += (noise() * 0.02 - room) * 0.02; // quiet room tone, never digital silence
      mono[i] = room;
      continue;
    }
    const x = Math.min(1, Math.max(0, (s - w.start) / (w.end - w.start)));
    const edge = Math.min(1, Math.max(0, Math.min((s - w.start + 0.03) / 0.04, (w.end + 0.03 - s) / 0.05)));
    const envelope = edge * (0.62 + 0.38 * Math.abs(Math.sin(Math.PI * syllables(w.word) * x)));
    let v = 0;
    for (let h = 1; h <= 7; h++) {
      const f = h * f0;
      const formants = Math.exp(-(((f - 650) / 520) ** 2)) * 0.8 + Math.exp(-(((f - 1500) / 700) ** 2)) * 0.35;
      v += (Math.sin(phase * h) * formants) / Math.sqrt(h);
    }
    mono[i] = 0.12 * envelope * v + noise() * 0.0012;
  }
  return { mono, sampleRate, words, text: script.map(([phrase]) => phrase).join(" ") };
}
```

## Appendix D: three families

`lib/scoring/insights.ts`

```ts
export type Family = "pauses" | "hesitation" | "pace" | "vocabulary" | "voice";
type Marker = { key: string; value: number; attention: number; weight: number; contribution: number };
export type Insight = { family: Family; lead: string; share: number; withinRange: boolean };

export const FAMILY: Record<string, Family> = {
  pausesOver500: "pauses",
  longPauses: "pauses",
  meanPause: "pauses",
  speechRatio: "pauses",
  fillers: "hesitation",
  repetition: "hesitation",
  wpm: "pace",
  lexical: "vocabulary",
  ttr: "vocabulary",
  contentRatio: "vocabulary",
  meanF0: "voice",
  f0Std: "voice",
  rmsMean: "voice",
  rmsStd: "voice",
  zcr: "voice",
};
const ORDER: Family[] = ["pauses", "hesitation", "pace", "vocabulary", "voice"]; // also breaks ties
const DEFAULT_LEAD: Record<Family, string> = {
  pauses: "pausesOver500",
  hesitation: "fillers",
  pace: "wpm",
  vocabulary: "lexical",
  voice: "meanF0",
};

/** Three insight cards, one per family, so the same explanation can never appear twice. */
export function buildInsights(markers: Marker[]): Insight[] {
  const total = markers.reduce((n, m) => n + m.contribution, 0);
  return ORDER.map((family) => {
    const own = markers.filter((m) => FAMILY[m.key] === family);
    const sum = own.reduce((n, m) => n + m.contribution, 0);
    const lead = [...own].sort((a, b) => b.contribution - a.contribution)[0];
    return {
      family,
      lead: sum > 0 && lead ? lead.key : DEFAULT_LEAD[family],
      share: total > 0 ? sum / total : 0,
      withinRange: own.every((m) => m.attention < 0.05),
    };
  })
    .sort((a, b) => b.share - a.share || ORDER.indexOf(a.family) - ORDER.indexOf(b.family))
    .slice(0, 3);
}
```

## Appendix E: motion

`lib/motion/motion.ts`

```ts
"use client";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const KEY = "voxscreen-motion",
  EVENT = "voxscreen-motion-changed",
  QUERY = "(prefers-reduced-motion: reduce)";
const allowed = () => document.documentElement.dataset.motion !== "off" && !matchMedia(QUERY).matches;
const subscribe = (notify: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener("change", notify);
  window.addEventListener(EVENT, notify);
  return () => {
    query.removeEventListener("change", notify);
    window.removeEventListener(EVENT, notify);
  };
};

/** True when ambient motion may run. The server renders the still version. */
export const useMotionAllowed = () => useSyncExternalStore(subscribe, allowed, () => false);

export function setMotion(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  if (on) delete document.documentElement.dataset.motion;
  else document.documentElement.dataset.motion = "off";
  window.dispatchEvent(new Event(EVENT));
}

export interface Drawer {
  /** Read the canvas box, set the backing size (DPR capped at 2) and rebuild anything that depends on width. */
  resize(): void;
  /** `time` and `dt` in seconds. Called with dt = 0 for a still frame. */
  frame(time: number, dt: number): void;
}

/** Runs a drawer only while it is on screen, the tab is visible and motion is allowed.
 *  In every other case it paints one still frame, so the picture is never blank. */
export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  create: (canvas: HTMLCanvasElement) => Drawer,
  stillTime = 4,
) {
  const moving = useMotionAllowed();
  const createRef = useRef(create);
  useEffect(() => {
    createRef.current = create;
  });
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const drawer = createRef.current(canvas);
    let raf = 0,
      last = 0,
      time = 0,
      inView = false;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      time += dt;
      drawer.frame(time, dt);
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      const run = moving && inView && !document.hidden;
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
      if (!run) {
        cancelAnimationFrame(raf);
        raf = 0;
        drawer.frame(moving ? time : stillTime, 0);
      }
    };
    const sizes = new ResizeObserver(() => {
      drawer.resize();
      if (!raf) drawer.frame(moving ? time : stillTime, 0);
    });
    const views = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { rootMargin: "64px" },
    );
    sizes.observe(canvas);
    views.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      views.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [canvasRef, moving, stillTime]);
}
```

## Appendix F: layout and language

The boot script runs before the first paint. Checked for all three languages: right `lang`, no flash, no hydration warning.

`app/layout.tsx`

```tsx
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { I18nProvider } from "@/components/I18nProvider";
import "./globals.css";

const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", preload: false });

export const metadata: Metadata = {
  title: "VoxScreen, triagem de voz indicativa",
  description:
    "Descreva uma cena por até 60 segundos e veja o mapa da sua fala. Demonstração, não é um diagnóstico.",
};
export const viewport: Viewport = { themeColor: "#F6F3EC", colorScheme: "light" };

// Runs before the first paint: marks JavaScript, saved language and saved motion choice.
// The page stays hidden only for returning EN and ES visitors, and never longer than 1.2 s.
const BOOT = `(function(){var d=document.documentElement;d.classList.add("js");try{var l=localStorage.getItem("voxscreen-language");if(l==="en"||l==="es"){d.lang=l==="en"?"en-US":"es-ES";d.dataset.langPending="";setTimeout(function(){delete d.dataset.langPending},1200)}if(localStorage.getItem("voxscreen-motion")==="off")d.dataset.motion="off"}catch(e){}})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
```

`components/I18nProvider.tsx`

```tsx
"use client";
import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";
import { fill, type Vars } from "@/lib/format";
import { dictionaries, localeFor, type Language, type TranslationKey } from "@/lib/i18n";

type Value = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey, vars?: Vars) => string;
};

const KEY = "voxscreen-language";
const EVENT = "voxscreen-language-changed";
let memory: Language | null = null; // still works when the browser blocks storage

const isLanguage = (value: unknown): value is Language => value === "pt" || value === "en" || value === "es";

function read(): Language {
  if (memory) return memory;
  try {
    const saved = localStorage.getItem(KEY);
    return isLanguage(saved) ? saved : "pt";
  } catch {
    return "pt";
  }
}

function subscribe(notify: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    memory = null;
    notify();
  };
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", fromOtherTab);
  };
}

const Context = createContext<Value | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, read, () => "pt" as Language);

  useLayoutEffect(() => {
    if (lang !== read()) return; // the first pass uses the server's Portuguese; wait for the real one
    const root = document.documentElement;
    root.lang = localeFor[lang];
    delete root.dataset.langPending;
  }, [lang]);

  const setLang = (next: Language) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    memory = next;
    window.dispatchEvent(new Event(EVENT));
  };
  const t = (key: TranslationKey, vars?: Vars) => fill(String(dictionaries[lang][key]), vars);
  return <Context.Provider value={{ lang, setLang, t }}>{children}</Context.Provider>;
}

export function useI18n() {
  const value = useContext(Context);
  if (!value) throw new Error("useI18n must be inside I18nProvider");
  return value;
}
```

In `app/globals.css`:

```css
[data-lang-pending] body {
  visibility: hidden;
}
```

## Appendix G: result and history

`lib/analysis/assemble.ts`

```ts
import type { AnalysisResult, Measure, Pause, Word } from "@/lib/analysis/types";
import type { AcousticFeatures } from "@/lib/audio/acoustics";
import type { Track } from "@/lib/audio/signal";
import type { Session } from "@/lib/history/sessions";
import type { Language } from "@/lib/i18n";
import { analyzeLexical, type LexicalFeatures } from "@/lib/nlp/lexical";
import { pauseContext, timeWords, type ServiceWord } from "@/lib/nlp/timing";
import { FAMILY, buildInsights } from "@/lib/scoring/insights";
import { scoringEngine } from "@/lib/scoring/model";

const WORD_MEASURES = new Set(["fillers", "lexical", "repetition", "ttr", "wpm", "contentRatio"]);

/** Every value sits inside its reference range, so a voice-only analysis adds nothing for words. */
const NO_WORDS: LexicalFeatures = {
  tokens: [],
  ttr: 0.6,
  mattr: 0.8,
  wpm: 130,
  repetitionRate: 0,
  repetitionPositions: [],
  fillerPositions: [],
  contentFunctionRatio: 1,
  fillers: 0,
};

export type AnalysisInput = {
  id: string;
  createdAt: string;
  source: "mic" | "demo";
  sample: 0 | 1 | 2;
  lang: Language;
  signal: AcousticFeatures & { track: Track };
  transcript: string;
  serviceWords?: ServiceWord[];
  audio: AudioBuffer | null;
};

/** Pure: same input, same result. Runs on the main thread in about a millisecond. */
export function assembleResult(input: AnalysisInput): AnalysisResult {
  const { signal, lang } = input;
  const { track, ...acoustic } = signal;
  const transcript = input.transcript.trim();
  const partial = transcript === "";
  const lexical = partial ? null : analyzeLexical(transcript, lang, acoustic.durationSec);
  const scored = scoringEngine.score(acoustic, lexical ?? NO_WORDS);

  const timed = partial
    ? []
    : timeWords(transcript, acoustic.speechSegments, acoustic.durationSec, input.serviceWords);
  const fillers = new Set(lexical?.fillerPositions);
  const repeats = new Set(lexical?.repetitionPositions);
  let group = -1;
  const words: Word[] = timed.map((word, i) => {
    const filler = fillers.has(i);
    const repeated = repeats.has(i) && !filler;
    if (repeated && !(repeats.has(i - 1) && !fillers.has(i - 1))) group++;
    return { ...word, filler, repeat: repeated ? group : null };
  });
  const pauses: Pause[] = acoustic.pauses.map((pause) => ({
    ...pause,
    kind: pause.durationMs > 1000 ? "long" : pause.durationMs > 500 ? "short" : "micro",
    ...pauseContext(pause, timed),
  }));
  const measures: Measure[] = scored.biomarkers.map((marker) => ({
    ...marker,
    family: FAMILY[marker.key],
    measured: !partial || !WORD_MEASURES.has(marker.key),
  }));

  return {
    id: input.id,
    createdAt: input.createdAt,
    source: input.source,
    sample: input.sample,
    lang,
    partial,
    durationSec: acoustic.durationSec,
    transcript,
    segments: acoustic.speechSegments,
    pauses,
    track,
    words,
    acoustic,
    lexical,
    score: scored.score,
    band: scored.band,
    measures,
    insights: buildInsights(measures),
    audio: input.audio,
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** What history keeps. Under 1 KB, no audio, no words. */
export function toSession(result: AnalysisResult): Session {
  const { track, acoustic, lexical } = result;
  const perSecond = Math.round(1 / track.hopSec);
  const level = Array.from({ length: Math.ceil(result.durationSec) }, (_, second) => {
    const slice = track.level.slice(second * perSecond, (second + 1) * perSecond);
    return Math.round((slice.reduce((sum, v) => sum + v, 0) / (slice.length || 1)) * 100);
  });
  return {
    v: 2,
    id: result.id,
    date: result.createdAt,
    lang: result.lang,
    source: result.source,
    score: result.score,
    band: result.band,
    partial: result.partial,
    durationSec: round1(result.durationSec),
    summary: {
      pauses: acoustic.pausesOver500,
      longPauses: acoustic.pausesOver1000,
      fillers: lexical?.fillers ?? 0,
      mattr: lexical?.mattr ?? 0,
      speechRatio: acoustic.speechToSilenceRatio,
    },
    insights: result.insights.map(({ family, share }) => ({
      family,
      share: Math.round(share * 1000) / 1000,
    })),
    glyph: {
      level,
      pauses: result.pauses
        .filter((p) => p.kind !== "micro")
        .map((p) => [round1(p.startSec), round1(p.durationMs / 1000)]),
    },
  };
}
```

`lib/history/sessions.ts`

```ts
import type { Language } from "@/lib/i18n";
import type { Family } from "@/lib/scoring/insights";

export type SessionSummary = {
  pauses: number;
  longPauses: number;
  fillers: number;
  mattr: number;
  speechRatio: number;
};

/** The first eight fields are exactly v1, so both versions can read the same storage. */
export type Session = {
  id: string;
  date: string;
  lang: Language;
  source: "mic" | "demo";
  score: number;
  band: "low" | "moderate" | "elevated";
  summary: SessionSummary | string; // text in the oldest sessions
  v?: 2;
  partial?: boolean;
  durationSec?: number;
  insights?: { family: Family; share: number }[];
  /** `level`: mean loudness of each second, 0 to 100. `pauses`: start and length in seconds, over 0.5 s only. */
  glyph?: { level: number[]; pauses: [start: number, length: number][] };
};

const KEY = "voxscreen-history";
const EVENT = "voxscreen-history-updated";
const MAX = 30;
const EMPTY: Session[] = [];

const isSession = (value: unknown): value is Session => {
  const s = value as Session | null;
  return !!s && typeof s === "object" && typeof s.id === "string" && typeof s.score === "number" && !!s.date;
};

// useSyncExternalStore needs the same array back while nothing changed, or React renders forever.
let cachedText: string | null = null;
let cached: Session[] = EMPTY;

export function readSessions(): Session[] {
  try {
    const text = localStorage.getItem(KEY);
    if (text === cachedText) return cached;
    const value: unknown = JSON.parse(text ?? "[]");
    cached = Array.isArray(value) ? value.filter(isSession) : EMPTY;
    cachedText = text;
  } catch {
    cached = EMPTY;
  }
  return cached;
}
export const readOnServer = () => EMPTY;

export function subscribeSessions(notify: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) notify();
  };
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** False when the browser refuses to store. Tell the person; do not fail. */
export function saveSession(session: Session): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify([session, ...readSessions()].slice(0, MAX)));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearSessions() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const OLD_TEXT =
  /([\d.]+)\s*\/\s*([\d.]+)\s*pauses.*?([\d.]+)\s*fillers.*?MATTR\s*([\d.]+).*?speech ratio\s*([\d.]+)/i;

/** Numbers of a session, also for the oldest ones that stored a sentence. null = show the sentence as it is. */
export function summaryOf(session: Session): SessionSummary | null {
  if (typeof session.summary !== "string") return session.summary;
  const m = session.summary.match(OLD_TEXT);
  if (!m) return null;
  const [pauses, longPauses, fillers, mattr, speechRatio] = m.slice(1).map(Number);
  return { pauses, longPauses, fillers, mattr, speechRatio };
}
```

## Appendix H: scripts and tests

`package.json`

```json
"build": "next build",
"samples": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --import ./scripts/alias.mjs scripts/build-samples.mts",
"test": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --import ./scripts/alias.mjs --test tests/*.test.mts"
```

Both use Node's own TypeScript support and test runner. Tested with Node 24.

`scripts/alias.mjs`

```js
// Lets plain Node run the project's TypeScript: "@/lib/x" becomes <project>/lib/x.ts
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    return { url: new URL(`${specifier.slice(2)}.ts`, root).href, shortCircuit: true };
  },
});
```

`scripts/build-samples.mts`

```ts
// npm run samples
// fixtures/<lang>-<1|2>.json  full AnalysisResult, for building the UI before the pipeline is ready
// lib/samples/<lang>.json     small version for the landing page
import { mkdirSync, writeFileSync } from "node:fs";
import { assembleResult } from "@/lib/analysis/assemble";
import type { AnalysisResult } from "@/lib/analysis/types";
import { SAMPLE_SCRIPTS, synthSample, type SampleKind, type SampleLang } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";

const round = (n: number, digits: number) => Number(n.toFixed(digits));

function analyzeSample(lang: SampleLang, kind: SampleKind): AnalysisResult {
  const sample = synthSample(lang, kind);
  return assembleResult({
    id: `sample-${lang}-${kind}`,
    createdAt: "2026-01-01T12:00:00.000Z",
    source: "demo",
    sample: kind,
    lang,
    signal: analyzeSignal(sample.mono, sample.sampleRate),
    transcript: sample.text,
    serviceWords: sample.words,
    audio: null,
  });
}

/** Two frames become one: 0.1 s per value is enough for a drawing 590 px wide. */
function forLanding(r: AnalysisResult) {
  const level: number[] = [];
  const f0: number[] = [];
  for (let i = 0; i < r.track.level.length; i += 2) {
    level.push(round((r.track.level[i] + (r.track.level[i + 1] ?? r.track.level[i])) / 2, 2));
    f0.push(Math.round(r.track.f0[i] || r.track.f0[i + 1] || 0));
  }
  return {
    durationSec: round(r.durationSec, 2),
    score: r.score,
    band: r.band,
    wordCount: r.words.length,
    segments: r.segments.map((s) => ({ startSec: round(s.startSec, 2), endSec: round(s.endSec, 2) })),
    fillers: r.words.filter((w) => w.filler).map((w) => round((w.startSec + w.endSec) / 2, 2)),
    track: { hopSec: r.track.hopSec * 2, level, f0 },
  };
}

const forFixture = (r: AnalysisResult) => ({
  ...r,
  track: {
    hopSec: r.track.hopSec,
    level: Array.from(r.track.level, (v) => round(v, 3)),
    f0: Array.from(r.track.f0, (v) => round(v, 1)),
  },
});

mkdirSync("fixtures", { recursive: true });
mkdirSync("lib/samples", { recursive: true });
for (const lang of Object.keys(SAMPLE_SCRIPTS) as SampleLang[]) {
  const results = ([1, 2] as const).map((kind) => analyzeSample(lang, kind));
  results.forEach((r, i) => writeFileSync(`fixtures/${lang}-${i + 1}.json`, JSON.stringify(forFixture(r))));
  writeFileSync(`lib/samples/${lang}.json`, JSON.stringify(results.map(forLanding)));
  console.log(lang, results.map((r) => `${r.score} ${r.band}`).join(", "));
}
```

`tests/analysis.test.mts`

```ts
// npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { assembleResult, toSession } from "@/lib/analysis/assemble";
import { synthSample, type SampleKind, type SampleLang } from "@/lib/audio/samples";
import { analyzeSignal } from "@/lib/audio/signal";
import { summaryOf, type Session } from "@/lib/history/sessions";
import { analyzeLexical } from "@/lib/nlp/lexical";

const LANGS: SampleLang[] = ["pt", "en", "es"];
const analyze = (lang: SampleLang, kind: SampleKind, transcript?: string) => {
  const s = synthSample(lang, kind);
  return assembleResult({
    id: "test",
    createdAt: "2026-01-01T12:00:00.000Z",
    source: "demo",
    sample: kind,
    lang,
    signal: analyzeSignal(s.mono, s.sampleRate),
    transcript: transcript ?? s.text,
    serviceWords: s.words,
    audio: null,
  });
};
/** Buzz with ten harmonics, loud for `on` seconds and silent for `off`. */
const tone = (hz: number, seconds: number, on = seconds, off = 0) => {
  const rate = 48000;
  return Float32Array.from({ length: rate * seconds }, (_, i) => {
    const t = i / rate;
    if (off && t % (on + off) > on) return 0;
    let v = 0;
    for (let k = 1; k <= 10; k++) v += Math.sin(2 * Math.PI * hz * k * t) / k;
    return v * 0.1;
  });
};

test("the two samples keep their index in every language", () => {
  const expected = { pt: [9, 70], en: [9, 69], es: [9, 69] };
  for (const lang of LANGS) {
    const [one, two] = [analyze(lang, 1), analyze(lang, 2)];
    assert.deepEqual([one.score, two.score], expected[lang]);
    assert.deepEqual([one.band, two.band], ["low", "elevated"]);
  }
});

test("the interface can rely on these rules", () => {
  for (const lang of LANGS)
    for (const kind of [1, 2] as const) {
      const r = analyze(lang, kind);
      const ordered = (list: { startSec: number; endSec: number }[]) =>
        list.every((x, i) => x.startSec < x.endSec && (i === 0 || list[i - 1].endSec <= x.startSec + 1e-6));
      assert.ok(ordered(r.segments) && ordered(r.pauses));
      assert.ok(r.segments.at(-1)!.endSec <= r.durationSec);
      assert.equal(r.track.level.length, r.track.f0.length);
      assert.ok(r.track.level.every((v) => v >= 0 && v <= 1));
      assert.ok(
        r.words.every((w, i) => w.index === i && r.transcript.slice(w.charStart, w.charEnd) === w.text),
      );
      assert.ok(r.words.every((w, i) => i === 0 || r.words[i - 1].startSec <= w.startSec));
      assert.equal(r.measures.length, 15);
      assert.equal(r.insights.length, 3);
      assert.ok(r.insights.reduce((sum, x) => sum + x.share, 0) <= 1 + 1e-9);
      assert.equal(r.words.length, r.lexical!.tokens.length);
    }
});

test("pitch is measured in the right octave", () => {
  for (const hz of [90, 110, 150, 200, 240, 300]) {
    assert.ok(Math.abs(analyzeSignal(tone(hz, 2), 48000).meanF0Hz - hz) < 1, `${hz} Hz`);
  }
});

test("speech with almost no silence is still speech", () => {
  const r = analyzeSignal(tone(150, 20, 4.6, 0.4), 48000);
  assert.equal(r.speechSegments.length, 4);
  assert.ok(r.speechToSilenceRatio > 8);
});

test("without words the index is partial and only the voice counts", () => {
  const r = analyze("pt", 2, "");
  assert.equal(r.partial, true);
  assert.equal(r.measures.filter((m) => m.measured).length, 9);
  assert.equal(r.measures.filter((m) => !m.measured && m.contribution > 0).length, 0);
  assert.deepEqual([r.words.length, r.lexical, r.score], [0, null, 61]);
});

test("repetition needs the words to be close to each other", () => {
  const far = "Tem um gato na janela e depois, no outro lado da cozinha, tem um cachorro.";
  assert.equal(analyzeLexical(far, "pt", 10).repetitionPositions.length, 0);
  assert.deepEqual(analyzeLexical("A pia… a pia está cheia.", "pt", 10).repetitionPositions, [2, 3]);
});

test("a two-word hesitation counts once", () => {
  assert.equal(analyzeLexical("The boy, you know, is up there.", "en", 10).fillers, 1);
  assert.equal(analyzeLexical("El niño, o sea, está arriba.", "es", 10).fillers, 1);
});

test("history entries stay small and old ones stay readable", () => {
  assert.ok(JSON.stringify(toSession(analyze("pt", 2))).length < 1024);
  const old = { summary: "6 / 2 pauses, 3 fillers, MATTR 0.81, speech ratio 2.4" } as Session;
  assert.deepEqual(summaryOf(old), { pauses: 6, longPauses: 2, fillers: 3, mattr: 0.81, speechRatio: 2.4 });
});
```

`tests/format.test.mts`

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { fill, formats } from "@/lib/format";

test("numbers follow the language", () => {
  const [pt, en, es] = [formats("pt"), formats("en"), formats("es")];
  assert.deepEqual(
    [pt, en, es].map((f) => f.seconds(0.7)),
    ["0,7\u00a0s", "0.7\u00a0s", "0,7\u00a0s"],
  );
  assert.deepEqual([pt.secondsSpoken(1.4), pt.secondsSpoken(2.1)], ["1,4 segundo", "2,1 segundos"]);
  assert.equal(en.secondsSpoken(1.4), "1.4 seconds");
  assert.deepEqual([pt.clock(14.9), pt.clock(60)], ["0:14", "1:00"]);
  assert.equal(pt.day("2026-12-26T12:00:00.000Z"), "26 de dez. de 2026");
});

test("texts are filled in, and a missing value stays visible", () => {
  assert.equal(fill("{n}% de um índice de {score}", { n: 100, score: 9 }), "100% de um índice de 9");
  assert.equal(fill("Entre {a} e {b}", { a: "pia" }), "Entre pia e {b}");
});
```

## Appendix I: browser audio, route, formats

`lib/audio/recorder.ts`

```ts
import { listen, type Listener } from "@/lib/audio/speech";

export type RecorderProblem = "unsupported" | "denied" | "noMicrophone" | "failed";
export class RecorderError extends Error {
  constructor(readonly problem: RecorderProblem) {
    super(problem);
  }
}

export type Recording = {
  blob: Blob;
  elapsedSec: number;
  stoppedBy: "person" | "limit" | "device"; // device: the microphone was unplugged
  /** Read it late: the last words arrive a moment after the recording ends. */
  browserText(): string;
};

export type Recorder = {
  analyser: AnalyserNode; // for the dial and the visualizer
  elapsed(): number; // seconds
  stop(): void;
  finished: Promise<Recording>; // never settles when the signal was aborted
};

type Options = {
  locale: string;
  limitSec: number;
  recognise: boolean;
  /** Abort it to throw the recording away, for example when the person leaves the page. */
  signal: AbortSignal;
};

const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
export const ANALYSER: AnalyserOptions = {
  fftSize: 2048,
  smoothingTimeConstant: 0,
  minDecibels: -90,
  maxDecibels: -25,
};

/** Call it directly in the click handler. Rejects with a RecorderError. */
export async function startRecorder({ locale, limitSec, recognise, signal }: Options): Promise<Recorder> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
    throw new RecorderError("unsupported");

  const context = new AudioContext(); // before the first await, or Safari keeps it suspended
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    void context.close();
    const name = error instanceof DOMException ? error.name : "";
    throw new RecorderError(
      name === "NotAllowedError" ? "denied" : name === "NotFoundError" ? "noMicrophone" : "failed",
    );
  }

  const held: { limit?: ReturnType<typeof setTimeout>; speech?: Listener; lock?: WakeLockSentinel } = {};
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    clearTimeout(held.limit);
    held.speech?.stop();
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
    void held.lock?.release();
  };
  if (signal.aborted) {
    release(); // the person left while the browser was asking
    throw new RecorderError("failed");
  }

  const analyser = new AnalyserNode(context, ANALYSER);
  context.createMediaStreamSource(stream).connect(analyser); // not to the speakers

  const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  const media = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const chunks: Blob[] = [];
  media.ondataavailable = ({ data }) => {
    if (data.size) chunks.push(data);
  };

  let startedAt = 0;
  let endedAt = 0;
  let stoppedBy: Recording["stoppedBy"] = "device"; // when nobody called end(), the microphone went away
  const elapsed = () => ((endedAt || performance.now()) - startedAt) / 1000;
  const end = (by: Recording["stoppedBy"]) => {
    if (media.state === "inactive") return;
    stoppedBy = by;
    endedAt = performance.now();
    media.stop();
  };

  const finished = new Promise<Recording>((resolve) => {
    media.onstop = () => {
      endedAt ||= performance.now();
      release();
      if (signal.aborted) return;
      const blob = new Blob(chunks, { type: media.mimeType || "audio/webm" });
      resolve({ blob, elapsedSec: elapsed(), stoppedBy, browserText: () => held.speech?.text() ?? "" });
    };
  });
  signal.addEventListener(
    "abort",
    () => {
      if (media.state !== "inactive") media.stop();
      release();
    },
    { once: true },
  );

  media.start();
  startedAt = performance.now();
  held.limit = setTimeout(() => end("limit"), limitSec * 1000); // not the drawing loop: that one sleeps in a hidden tab
  if (recognise) held.speech = listen(locale);
  navigator.wakeLock?.request("screen").then(
    (sentinel) => {
      if (released) void sentinel.release();
      else held.lock = sentinel;
    },
    () => {}, // low battery or not allowed: recording works without it
  );

  return { analyser, elapsed, stop: () => end("person"), finished };
}
```

`lib/audio/speech.ts`

```ts
// The browser's own speech recognition. A reserve for the case that the service returns nothing.
type Result = { 0?: { transcript: string } };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
};
type WithSpeech = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export type Listener = { text(): string; stop(): void };

export function listen(locale: string): Listener {
  const Speech = (window as WithSpeech).SpeechRecognition ?? (window as WithSpeech).webkitSpeechRecognition;
  if (!Speech) return { text: () => "", stop() {} };

  const earlier: string[] = [];
  let current = "";
  let active = true;
  const speech = new Speech();
  speech.lang = locale;
  speech.continuous = true;
  speech.interimResults = true;
  speech.onresult = ({ results }) => {
    current = Array.from(results, (result) => result[0]?.transcript ?? "").join(" ");
  };
  speech.onerror = ({ error }) => {
    if (error !== "no-speech") active = false; // no network, not allowed: do not try again and again
  };
  // It ends by itself after a long silence. That is exactly the speech we want to keep.
  speech.onend = () => {
    if (current) earlier.push(current);
    current = "";
    if (active) begin();
  };
  const begin = () => {
    try {
      speech.start();
    } catch {
      active = false;
    }
  };
  begin();

  return {
    text: () => [...earlier, current].join(" ").replace(/\s+/g, " ").trim(),
    stop: () => {
      active = false;
      speech.stop();
    },
  };
}
```

`lib/audio/decode.ts`

```ts
/** An offline context needs no sound hardware and nothing has to be closed. */
export async function decode(blob: Blob): Promise<AudioBuffer> {
  return new OfflineAudioContext(1, 1, 48000).decodeAudioData(await blob.arrayBuffer());
}
```

`lib/audio/transcribe.ts`

```ts
import type { Language } from "@/lib/i18n";
import type { ServiceWord } from "@/lib/nlp/timing";

export type ServiceText = { text: string; words: ServiceWord[] };

/** null when the service has no key, fails, or takes longer than 20 s. Never throws. */
export async function transcribe(
  blob: Blob,
  lang: Language,
  signal: AbortSignal,
): Promise<ServiceText | null> {
  const form = new FormData();
  form.append("audio", blob);
  form.append("language", lang);
  try {
    const response = await fetch("/api/transcribe", {
      method: "POST",
      body: form,
      signal: AbortSignal.any([signal, AbortSignal.timeout(20_000)]),
    });
    const data = (await response.json()) as Partial<ServiceText>;
    const text = data.text?.trim();
    return text ? { text, words: data.words ?? [] } : null;
  } catch {
    return null;
  }
}
```

`lib/audio/player.ts`

```ts
import { ANALYSER } from "@/lib/audio/recorder";

export type Player = {
  analyser: AnalyserNode;
  isPlaying(): boolean;
  position(): number; // seconds, also while paused
  play(from?: number, to?: number): void;
  pause(): void;
  seek(seconds: number): void;
  subscribe(notify: () => void): () => void; // play, pause, seek, end
  close(): void;
};

/** Plays from the decoded buffer. Files from MediaRecorder often have no length, so an <audio> element cannot seek in them. */
export function createPlayer(buffer: AudioBuffer): Player {
  const context = new AudioContext();
  const analyser = new AnalyserNode(context, ANALYSER);
  analyser.connect(context.destination);
  const listeners = new Set<() => void>();
  const tell = () => listeners.forEach((notify) => notify());
  const inside = (seconds: number) => Math.min(buffer.duration, Math.max(0, seconds));

  let node: AudioBufferSourceNode | null = null;
  let offset = 0;
  let until = buffer.duration;
  let startedAt = 0;

  const position = () => (node ? Math.min(until, offset + context.currentTime - startedAt) : offset);
  const halt = () => {
    if (!node) return;
    offset = position();
    node.onended = null;
    node.stop();
    node.disconnect();
    node = null;
  };
  const play = (from = offset, to = buffer.duration) => {
    halt();
    void context.resume();
    offset = from >= buffer.duration - 0.05 ? 0 : inside(from); // at the end, start again
    until = inside(to);
    startedAt = context.currentTime;
    const own = new AudioBufferSourceNode(context, { buffer }); // a node can be started only once
    own.connect(analyser);
    own.onended = () => {
      if (node !== own) return;
      node = null;
      offset = until;
      tell();
    };
    own.start(0, offset, until - offset);
    node = own;
    tell();
  };

  return {
    analyser,
    isPlaying: () => node !== null,
    position,
    play,
    pause() {
      halt();
      tell();
    },
    seek(seconds) {
      const resume = node !== null;
      halt();
      offset = inside(seconds);
      if (resume) play(offset);
      else tell();
    },
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    close() {
      halt();
      listeners.clear();
      void context.close();
    },
  };
}
```

`app/api/transcribe/route.ts`

```ts
const SERVICE = "https://api.groq.com/openai/v1/audio/transcriptions";
const EXTENSIONS: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg" };
const LANGUAGES = ["pt", "en", "es"];
const MAX_BYTES = 4_000_000; // one minute of speech is about 1 MB

const fallback = (reason: string) => Response.json({ fallback: true, reason });

export async function POST(request: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return fallback("GROQ_API_KEY is not configured");
  try {
    const incoming = await request.formData();
    const audio = incoming.get("audio");
    const language = incoming.get("language");
    if (!(audio instanceof Blob)) return fallback("Audio file is missing");
    if (audio.size > MAX_BYTES) return fallback("Audio file is too large");

    const body = new FormData();
    const type = audio.type.split(";")[0];
    body.append("file", audio, `recording.${EXTENSIONS[type] ?? "webm"}`);
    body.append("model", "whisper-large-v3-turbo");
    body.append("response_format", "verbose_json");
    body.append("timestamp_granularities[]", "word");
    if (typeof language === "string" && LANGUAGES.includes(language)) body.append("language", language);

    const response = await fetch(SERVICE, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body,
      signal: AbortSignal.timeout(18_000), // the browser gives up after 20 s
    });
    if (!response.ok) return fallback(`Transcription service returned ${response.status}`);
    const data = (await response.json()) as {
      text?: string;
      words?: { word: string; start: number; end: number }[];
    };
    return Response.json({ text: data.text ?? "", words: data.words ?? [], source: "groq" });
  } catch {
    return fallback("Transcription service unavailable");
  }
}
```

`lib/preferences.ts`

```ts
"use client";
import { useSyncExternalStore } from "react";

const KEY = "voxscreen-transcribe";
const EVENT = "voxscreen-transcribe-changed";
let memory: boolean | null = null; // still works when the browser blocks storage

function read(): boolean {
  if (memory !== null) return memory;
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}

/** True when the recording may go to the transcription service. */
export const useTranscriptionAllowed = () => useSyncExternalStore(subscribe, read, () => true);

export function setTranscription(on: boolean) {
  memory = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
```

`lib/format.ts`

```ts
import { localeFor, type Language } from "@/lib/i18n";

/** Every number on the page goes through here: "0,7 s" in Portuguese and Spanish, "0.7 s" in English. */
export function formats(lang: Language) {
  const locale = localeFor[lang];
  const number = (value: number, digits = 0) =>
    new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(
      value,
    );
  return {
    number,
    seconds: (value: number) => `${number(value, 1)}\u00a0s`,
    /** For screen readers, with the right plural: "1,4 segundo", "2,1 segundos". */
    secondsSpoken: (value: number) =>
      new Intl.NumberFormat(locale, {
        style: "unit",
        unit: "second",
        unitDisplay: "long",
        maximumFractionDigits: 1,
      }).format(value),
    percent: (share: number) => new Intl.NumberFormat(locale, { style: "percent" }).format(share),
    clock: (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, "0")}`,
    day: (iso: string) =>
      new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(
        new Date(iso),
      ),
  };
}

export type Vars = Record<string, string | number>;

/** fill("{n} acima de 1 s", { n: 9 }) */
export const fill = (text: string, vars: Vars = {}) =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole));
```

## Appendix J: the state machine of `/screen`

`components/screen/useScreening.ts`

```ts
"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { assembleResult, toSession, type AnalysisInput } from "@/lib/analysis/assemble";
import type { AnalysisResult } from "@/lib/analysis/types";
import { toMono } from "@/lib/audio/acoustics";
import type { WorkerReply } from "@/lib/audio/analysis.worker";
import { decode } from "@/lib/audio/decode";
import { makeSample, measureSignal } from "@/lib/audio/measure";
import { RecorderError, startRecorder, type Recorder, type RecorderProblem } from "@/lib/audio/recorder";
import { transcribe } from "@/lib/audio/transcribe";
import { saveSession } from "@/lib/history/sessions";
import { localeFor, type Language } from "@/lib/i18n";
import { useTranscriptionAllowed } from "@/lib/preferences";

export type Step = "read" | "measure" | "transcribe" | "draw";
export type State =
  | { name: "idle"; problem?: RecorderProblem | "unreadable" }
  | { name: "asking" }
  | { name: "recording"; recorder: Recorder; lang: Language }
  | { name: "analyzing"; steps: Step[]; done: Step[] }
  | { name: "tooShort"; input: AnalysisInput; textExpected: boolean }
  | { name: "needsText"; input: AnalysisInput }
  | { name: "result"; result: AnalysisResult; storageFailed: boolean; unplugged: boolean };

const LIMIT = 60;
const SHORTEST = 600; // ms the list of steps stays visible

const newId = () => crypto.randomUUID?.() ?? String(Date.now()); // randomUUID needs https or localhost
const rest = (ms: number) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
const speechSec = (input: AnalysisInput) =>
  input.signal.speechSegments.reduce((sum, s) => sum + s.endSec - s.startSec, 0);

// Made once per language, in advance. A click then needs neither time nor network.
const samples = new Map<string, Promise<WorkerReply>>();
function getSample(lang: Language, kind: 1 | 2) {
  const key = lang + kind;
  const made = samples.get(key) ?? makeSample(lang, kind);
  samples.set(key, made);
  made.catch(() => samples.delete(key));
  return made;
}

/** The whole of /screen without a single pixel. */
export function useScreening(limitSec = LIMIT) {
  const { lang } = useI18n();
  const allowed = useTranscriptionAllowed();
  const [state, setState] = useState<State>({ name: "idle" });
  const run = useRef<AbortController | null>(null);

  const begin = () => {
    run.current?.abort();
    run.current = new AbortController();
    return run.current.signal;
  };
  const show = (input: AnalysisInput, { store = true, unplugged = false } = {}) => {
    const result = assembleResult(input);
    const storageFailed = store && !saveSession(toSession(result));
    setState({ name: "result", result, storageFailed, unplugged });
  };

  const record = async () => {
    const signal = begin();
    const problem = (name: RecorderProblem | "unreadable") => {
      if (!signal.aborted) setState({ name: "idle", problem: name });
    };
    setState({ name: "asking" });
    let recorder: Recorder;
    try {
      recorder = await startRecorder({ locale: localeFor[lang], limitSec, recognise: allowed, signal });
    } catch (error) {
      return problem(error instanceof RecorderError ? error.problem : "failed");
    }
    setState({ name: "recording", recorder, lang });
    const recording = await recorder.finished;

    const shownAt = performance.now();
    const tick = (step: Step) => {
      if (!signal.aborted) setState((s) => (s.name === "analyzing" ? { ...s, done: [...s.done, step] } : s));
    };
    const steps: Step[] = allowed ? ["read", "measure", "transcribe", "draw"] : ["read", "measure", "draw"];
    setState({ name: "analyzing", steps, done: [] });
    try {
      const audio = await decode(recording.blob);
      tick("read");
      const [measured, service] = await Promise.all([
        measureSignal(toMono(audio), audio.sampleRate).finally(() => tick("measure")),
        allowed ? transcribe(recording.blob, lang, signal).finally(() => tick("transcribe")) : null,
      ]);
      await rest(SHORTEST - (performance.now() - shownAt));
      if (signal.aborted) return;
      const input: AnalysisInput = {
        id: newId(),
        createdAt: new Date().toISOString(),
        source: "mic",
        sample: 0,
        lang,
        signal: measured.signal,
        transcript: allowed ? service?.text || recording.browserText() : "",
        serviceWords: service?.words,
        audio,
      };
      const textExpected = allowed && !input.transcript;
      if (measured.signal.durationSec < 5 || speechSec(input) < 2)
        setState({ name: "tooShort", input, textExpected });
      else if (textExpected) setState({ name: "needsText", input });
      else show(input, { unplugged: recording.stoppedBy === "device" });
    } catch {
      problem("unreadable");
    }
  };

  const sample = async (kind: 1 | 2, store = true) => {
    const signal = begin();
    try {
      const made = await getSample(lang, kind);
      if (signal.aborted) return;
      const audio = new AudioBuffer({
        length: made.mono.length,
        numberOfChannels: 1,
        sampleRate: made.sampleRate,
      });
      audio.copyToChannel(made.mono, 0);
      const input: AnalysisInput = {
        id: newId(),
        createdAt: new Date().toISOString(),
        source: "demo",
        sample: kind,
        lang,
        signal: made.signal,
        transcript: made.text,
        serviceWords: made.words,
        audio,
      };
      show(input, { store });
    } catch {
      if (!signal.aborted) setState({ name: "idle", problem: "unreadable" });
    }
  };

  // Make both samples while the page is idle. Safari has no requestIdleCallback.
  useEffect(() => {
    const timer = setTimeout(() => {
      void getSample(lang, 1);
      void getSample(lang, 2);
    }, 1200);
    return () => clearTimeout(timer);
  }, [lang]);

  // A sample speaks the language of the interface. A recording keeps its own.
  const follow = useEffectEvent(() => {
    if (state.name === "result" && state.result.sample !== 0 && state.result.lang !== lang)
      void sample(state.result.sample, false);
  });
  useEffect(() => {
    const timer = setTimeout(follow);
    return () => clearTimeout(timer);
  }, [lang]);

  // Arriving from the landing page with #sample-1 or #sample-2
  const arrive = useEffectEvent((kind: 1 | 2) => {
    history.replaceState(null, "", location.pathname); // a reload must not save it twice
    void sample(kind);
  });
  useEffect(() => {
    const kind = location.hash === "#sample-1" ? 1 : location.hash === "#sample-2" ? 2 : 0;
    if (!kind) return;
    const timer = setTimeout(() => arrive(kind)); // later, because the first render still has the server's language
    return () => clearTimeout(timer);
  }, []);

  // Next.js hides the page instead of removing it. Nothing may go on behind it.
  useEffect(
    () => () => {
      run.current?.abort();
      setState((s) =>
        s.name === "asking" || s.name === "recording" || s.name === "analyzing" ? { name: "idle" } : s,
      );
    },
    [],
  );

  return {
    state,
    record,
    stop: () => {
      if (state.name === "recording") state.recorder.stop();
    },
    sample: (kind: 1 | 2) => sample(kind),
    /** From "tooShort" */
    goOn: () => {
      if (state.name !== "tooShort") return;
      if (state.textExpected) setState({ name: "needsText", input: state.input });
      else show(state.input);
    },
    /** From "needsText". An empty text gives the partial index. */
    withText: (transcript: string) => {
      if (state.name === "needsText") show({ ...state.input, transcript });
    },
    reset: () => {
      begin();
      setState({ name: "idle" });
    },
  };
}
```
