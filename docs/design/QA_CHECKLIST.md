# VoxScreen v2: acceptance checklist

Work through it before every pull request is merged, limited to the parts that changed, and completely before the demo. A box is ticked only after someone saw the result.

Section names refer to [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [LANDING.md](LANDING.md), [SCREEN_AND_RESULTS.md](SCREEN_AND_RESULTS.md), [SCENE_SVG.md](SCENE_SVG.md) and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## 1. Automatic checks

```bash
npm run lint
npm run build
npx tsc --noEmit
npm test
grep -c -- '--theme(' .next/static/chunks/*.css
```

- [ ] No errors and no warnings. All tests pass.
- [ ] The last command prints 0 for every file. Any other number means that Tailwind did not run.
- [ ] `lib/scoring/model.ts` is the same as in v1: `git diff v1 -- lib/scoring/model.ts` prints nothing.
- [ ] `npm run samples` leaves no changed files behind.

Test the production build (`npm run build && npm start`), not only `npm run dev`. v1 looked right in development and lost Tailwind in production.

### Page checks

Paste these into the browser console, on both pages, at 390 px and at 1440 px, in the results too.

```js
// Targets smaller than 48 px. Links inside a sentence are allowed.
[...document.querySelectorAll("a[href], button, summary, textarea, [role=switch], [role=tab], [role=slider]")]
  .filter((e) => e.getClientRects().length && !e.closest("p"))
  .map((e) => ({ e, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) }))
  .filter(({ w, h }) => w < 48 || h < 48);
```

```js
// Text smaller than 16 px
[...document.querySelectorAll("body *")].filter(
  (e) => e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 16 &&
    [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()),
);
```

```js
// Ids used twice
Object.entries(Object.groupBy(document.querySelectorAll("[id]"), (e) => e.id)).filter(([, list]) => list.length > 1);
```

```js
// Sideways overflow in px
document.documentElement.scrollWidth - document.documentElement.clientWidth;
```

- [ ] The first three return an empty list, the last one 0. For comparison: v1 on `/screen` at 390 px has 9 small targets and 10 small texts.
- [ ] Run the id check again after going from `/` to `/screen` with a link. Both pages are then in the document.

## 2. Nothing from v1 is lost

| v1 function | How to check in v2 | OK |
|---|---|---|
| Language PT, EN, ES, remembered | Choose ES, reload, open the other page: still Spanish. `localStorage["voxscreen-language"]` is `es` | [ ] |
| Links to start page and history, also from `/screen` | Click each one, also on a phone, where v1 hid them | [ ] |
| Start screening from the landing page | Opens `/screen`, ready to record | [ ] |
| Kitchen scene | Visible while recording | [ ] |
| Record and stop | Record 15 s, stop, results appear | [ ] |
| Automatic stop at 60 s | Say nothing to the app and wait. It stops, also in a background tab | [ ] |
| Countdown and live waveform | Both move while recording | [ ] |
| Groq transcription | With `GROQ_API_KEY` set, the transcript shows what was said | [ ] |
| Speech recognition of the browser as reserve | Remove the key, record in Chrome: there is a transcript | [ ] |
| Text by hand when there is no transcript | Remove the key, block speech recognition: the editor opens, empty | [ ] |
| Two samples with one click | Both run, in three languages | [ ] |
| Samples change language with the interface | Open sample 2, switch to EN: English transcript, and no second session in the history | [ ] |
| Recorded transcript keeps its language | Record in PT, switch to EN: labels change, transcript stays | [ ] |
| Index 0 to 100 with three bands | Compare with section 3 | [ ] |
| What weighed most | Three different families | [ ] |
| Timeline: speech, pauses over 0.5 s and 1 s, hesitations | Compare with section 3 | [ ] |
| 15 measures with value, unit and reference | Count the rows | [ ] |
| Transcript with marked hesitations and repetitions | Sample 2 | [ ] |
| Duration, words per minute, mean pitch, TTR | Below the transcript and in the measures | [ ] |
| New screening | Everything is empty again, focus on the record button | [ ] |
| Print | Section 8 | [ ] |
| History: up to 30, newest first, on both pages | Run a sample, open `/` | [ ] |
| Trend, details, delete | Section 7 | [ ] |
| Sessions saved by v1 | Section 7 | [ ] |
| Ethics text on both pages | Visible without a click | [ ] |
| Microphone refused | Clear message, samples still work | [ ] |

## 3. Expected numbers

The first test in `npm test` checks the indexes. Check them once on screen too.

| | Sample 1 | Sample 2 |
|---|---|---|
| Index PT, EN, ES | 9, 9, 9, low | 70, 69, 69, elevated |
| Pauses over 0.5 s | 8 | 12 |
| Of these, over 1 s | 0 | 9 |
| Hesitations | 0 | 4 |
| Repeated phrases | 0 | 3 |
| Weighed most | Pauses 100% of an index of 9 | Pauses 87%, 90%, 88% |
| Index with transcription switched off, for a recording like it | | 61, 62, 60, marked partial |

- [ ] The numbers on the landing page (section 7 there) are the same as on `/screen`.
- [ ] A recording of someone humming at a steady pitch shows a believable F0: about 80 to 180 Hz for low voices, 160 to 300 Hz for high ones. v1 showed half.
- [ ] A fluent recording with hardly any pause still shows speech in the timeline.

## 4. Landing page

- [ ] At 1440 × 900: headline in two lines, both buttons, ribbon and ruler visible without scrolling. At 390 × 844: headline, both buttons and the ribbon.
- [ ] The headline stays in two lines in PT, EN and ES at 390, 1280 and 1440 px.
- [ ] Words stand exactly under their part of the thread. "pausa de 1,4 s" is under the crimson line.
- [ ] The thread bends away from the mouse and settles softly. It ignores a vertical swipe on a phone.
- [ ] Switching the language sends a wave through the thread, and it is the same thread afterwards.
- [ ] Three steps: the drawing changes with the step, forwards and backwards. The page scrolls at its normal speed.
- [ ] Explorer: works with mouse, tap and arrow keys. Four different drawings. "15 de 20 diferentes" changes with the window.
- [ ] The two pause columns line up across the three languages.
- [ ] Both samples use the same time scale. The buttons open the right result, and reloading that page does not save it a second time.
- [ ] The privacy paragraph says that audio goes to external services for transcription and that one can turn this off.

## 5. Recording

- [ ] At 1366 × 768, scene, record button and both samples are visible together.
- [ ] Phone: the stop button is visible without scrolling, with the browser bars open.
- [ ] While recording there is no amber, no crimson and no count of pauses.
- [ ] The dial starts at the lower left and ends at the lower right. After 30 s it is half full.
- [ ] The visualizer reacts to a whisper and to a loud voice. Silence is one thin line.
- [ ] Opening the enlarged scene does not interrupt the recording.
- [ ] Language switch is disabled, with the reason beside it.
- [ ] Unplug the microphone: recording ends, message appears, result opens.
- [ ] Press the browser's back button while recording: the microphone light goes out. Go forward: the page is ready for a new recording.
- [ ] Record for 3 s: "Ouvimos pouca fala", with both choices.
- [ ] The four steps tick when their work is done. With a slow network, "Transcrevendo a fala" is the last one waiting.
- [ ] Block the network during transcription: after 20 s at most the text editor opens, and the voice is already measured.

**Transcription switched off**

- [ ] The network panel shows no request to `/api/transcribe`, and nothing else leaves the page.
- [ ] The result opens at once, says "Índice parcial, só a voz", and marks six measures as "não medido".
- [ ] The choice is still there after a reload.

## 6. Results

- [ ] The ring opens into the line without a jump. The first second of speech is at the left.
- [ ] Any key, click or scroll finishes the movement. The headline can be read from the start.
- [ ] The number, the arc and the marker arrive together. The arc has the colour of each band it crosses.
- [ ] "Isto não é um diagnóstico" is next to the index, visible without scrolling at 1440 × 900.
- [ ] Sample 1 does not look alarming: the line and the headline read as calm.
- [ ] Timeline: hover, focus and tap give the same information. Nothing is cut at the edges.
- [ ] At 390 px the timeline takes several rows, and every pause can be hit with a finger.
- [ ] Play: sound, playhead, highlighted word and visualizer agree. Drag the playhead, then play: it starts there.
- [ ] "Ouvir este trecho" starts one second before the pause and stops one second after it.
- [ ] Leave the page during playback: the sound stops.
- [ ] Turning a filter off removes its marks from timeline and transcript. The text stays complete, with capitals and punctuation.
- [ ] "a menina" is one repetition mark, not two.
- [ ] Text written by hand shows no pause chips, and a line explains why.
- [ ] Measures: no number covers another at 360, 390 and 1440 px. Points outside the axis have a small arrow.
- [ ] Go to `/` with a link and press back: the result is still there. Go to `/` and choose "Começar triagem": the page is new.

## 7. History

- [ ] v1 sessions appear and open. To test, run this in the console and reload:
  ```js
  localStorage.setItem("voxscreen-history", JSON.stringify([
    { id: "a", date: "2025-11-02T14:00:00.000Z", lang: "pt", source: "demo", score: 72, band: "elevated",
      summary: "6 / 2 pauses, 3 fillers, MATTR 0.81, speech ratio 2.4" },
    { id: "b", date: "2025-11-03T14:00:00.000Z", lang: "en", source: "mic", score: 21, band: "low",
      summary: { pauses: 3, longPauses: 0, fillers: 1, mattr: 0.84, speechRatio: 3.1 } },
  ]));
  ```
- [ ] Rows open on a phone.
- [ ] Old sessions have an empty space instead of a glyph. Nothing is invented.
- [ ] With 0, 1, 2 and 30 sessions the panel looks finished.
- [ ] Partial results are rings, samples are squares, and the legend says so.
- [ ] "Apagar histórico" asks first. Focus is on "Manter". Escape closes without deleting.
- [ ] Broken data does not break the page: `localStorage.setItem("voxscreen-history", "{")`.
- [ ] Private window with storage blocked: the result stays on screen, with a message.

## 8. Printed report

Print to PDF in Chrome, A4 and Letter, sample 2, in three languages. Then once with a transcript three times as long.

- [ ] A4: exactly two pages, no empty one. Nothing is cut at the right edge.
- [ ] Header, footer and page numbers are in the chosen language.
- [ ] The disclaimer is in the frame under the index.
- [ ] Printed in black and white, long and short pauses can still be told apart.
- [ ] Text can be selected. Portuguese and Spanish accents are correct.
- [ ] The suggested file name has date and language.
- [ ] Smallest text is 9 pt.

## 9. Kitchen scene

- [ ] Section 10 of SCENE_SVG.md is done, including the test with three people.
- [ ] After going from `/` to `/screen`, all colours are right.
- [ ] The scene stops when it is scrolled away, and goes on when it returns.

## 10. Motion

- [ ] "Pausar movimento" stops ribbon, scene and explorer at once, on both pages. The choice survives a reload.
- [ ] With reduced motion in the system settings, everything is visible at once and nothing moves, except the playhead while playing and the dial while recording.
- [ ] No canvas is ever empty: load the page with motion paused, resize the window, return to a hidden tab.
- [ ] No animation repeats when scrolling up and down, except the three steps.
- [ ] Nothing flashes more than three times a second.

## 11. Access

- [ ] Whole journey with the keyboard only: choose a language, open sample 2, play, move through the pauses, filter, print, delete the history.
- [ ] Focus is always visible, also on the scene and on the dark band.
- [ ] After a result opens, focus is on its headline.
- [ ] Screen reader (NVDA with Firefox or Chrome, VoiceOver with Safari): start, 30 s, 10 s and the end are announced, not every second. The result is read with "Isto não é um diagnóstico".
- [ ] The label of the scene does not say what happens in it.
- [ ] "Ver como lista" has the same facts as the timeline.
- [ ] Browser zoom 200%: nothing is cut. 400%, or a window 320 px wide: one column, no sideways scrolling.
- [ ] Only text enlarged to 200%: buttons grow with their labels.
- [ ] Windows high contrast: buttons have borders, charts can be read.
- [ ] Contrast checked with a tool on every new colour pair that is not in the tables of DESIGN_SYSTEM.md.
- [ ] Someone over 65 finds the record button and the result without help.

## 12. Languages

- [ ] PT, EN and ES on both pages, in the results, in the report, in every error message. No text of another language is left, also in labels for screen readers.
- [ ] `<html lang>` is `pt-BR`, `en-US` or `es-ES`.
- [ ] Reload in EN and ES: no flash of Portuguese.
- [ ] Decimal comma in PT and ES, decimal point in EN: "0,7 s" and "0.7 s".
- [ ] "1 hesitação" and "2 hesitações".
- [ ] The longest texts fit: buttons in ES at 360 px, band names in the gauge.

## 13. Words and privacy

- [ ] Search the texts for the words in "Never" (DESIGN_SYSTEM.md, section 9). None appears near a result.
- [ ] Every index has "Isto não é um diagnóstico" beside it: results, history details, report.
- [ ] Nothing says that all audio stays on the device.
- [ ] Spanish is described as an extension without validation. The index is not called the study's model.
- [ ] The citation opens the right paper.
- [ ] The Groq key is not in the browser code: `grep -r "gsk_" .next/static` finds nothing.

## 14. Speed

Frame rate, in the console, while the part is visible:

```js
let frames = 0, slow = 0, start = performance.now(), last = start;
const count = (now) => {
  frames++; if (now - last > 20) slow++; last = now;
  if (now - start < 5000) requestAnimationFrame(count);
  else console.log(Math.round((frames * 1000) / (now - start)) + " fps, " + slow + " slow frames");
};
requestAnimationFrame(count);
```

**Do this first. No measurement so far used a real graphics card.**

| Part | Demo laptop | Phone, three years old | Goal |
|---|---|---|---|
| Hero ribbon | | | 55 fps or more |
| Kitchen scene | | | 55 fps or more |
| Recording: scene, dial and visualizer together | | | 50 fps or more |
| Playback with playhead | | | 55 fps or more |

- [ ] If the hero is slower, the quality level goes down by itself. It never shows fewer than 20 strands.
- [ ] Loops draw nothing when offscreen, in a hidden tab or paused.
- [ ] Lighthouse on `/`, phone, production build: performance 90 or more, accessibility 100, largest element under 1.8 s, layout shift under 0.02.
- [ ] JavaScript of the landing page: 45 KB compressed at most, above the framework.
- [ ] After a 60 s recording the page stays responsive. The measuring step takes well under a second.

## 15. Browsers and sizes

| | Landing | Sample | Record | Play | Print |
|---|---|---|---|---|---|
| Chrome, desktop | | | | | |
| Edge, desktop | | | | | |
| Firefox, desktop | | | | | |
| Safari, Mac | | | | | |
| Chrome, Android | | | | | |
| Safari, iPhone | | | | | |

Widths: 360, 390, 768, 820, 1024, 1280 × 800, 1366 × 768, 1440.

The microphone works only on `https` or `localhost`. For a phone use `npx next dev --experimental-https` and open the address of the computer, or use a deployed preview.

Expected differences: Safari records mp4, not webm. Firefox has no speech recognition, so there the text comes from Groq or by hand. Safari and Firefox may print without the header lines; the page itself repeats the important parts.

## 16. Demo day

Prepare:

- [ ] Production address opened and tested on the laptop, on the network of the event, and on a phone hotspot.
- [ ] Microphone allowed in the browser beforehand. Sound output tested in the room.
- [ ] History emptied, language set to Portuguese.
- [ ] Groq key valid, limit not used up. Make one recording an hour before.
- [ ] A PDF of sample 2 saved on the laptop.
- [ ] If the network fails after the page has loaded, samples still work: test this once with the network switched off.

Path through the demo:

1. Landing page: let the thread weave, move the mouse over it once, switch PT to ES to PT.
2. "Ver uma amostra": sample 2. The ring opens, the number counts.
3. Play a long pause. Turn the hesitations filter off and on.
4. "Ver a outra amostra": sample 1. Same minute, calm line.
5. New screening: someone describes the kitchen for 20 seconds, live.
6. Print. Close with the sentence that is under every index: this is not a diagnosis.

If the live recording fails, go back to the samples. They need neither microphone nor network.
