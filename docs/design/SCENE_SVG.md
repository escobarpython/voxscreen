# VoxScreen v2: the kitchen scene

This is the picture people describe out loud. It is the measuring instrument of the whole screening, so clarity comes before charm: every object must be nameable in one word, at phone size, by a 75-year-old.

A complete reference drawing is in Appendix B and its animation in Appendix A. Both were drawn for this project, rendered and measured. Use them as the starting point and refine from there.

## 1. Requirements

| Requirement | How it is met |
|---|---|
| Rich enough for 60 seconds of speech | More than 20 things to mention (section 3) |
| One main event | The falling cookie, near the centre of the picture |
| Works in PT, EN and ES | No written words anywhere in the picture |
| Calm | All movement is small and slow. Nothing flashes, nothing crosses the screen |
| Light | 36.9 KB of SVG, 9.5 KB compressed, one inline element, no images, no filters, no library |
| Original | The situation follows the oral scene-description protocol. The drawing, characters and composition are new. **Do not trace or imitate the "Cookie Theft" picture**, which belongs to a published test |

## 2. Composition

`viewBox="0 0 1200 900"`, ratio 4:3. Always shown whole, never cropped.

```
 0          300          600          900         1200
 ┌───────────┬────────────┬────────────┬────────────┐ 0
 │  clock    │  open      │            │  curtain   │
 │  (150,168)│  cupboard  │  picture   │  window    │
 │           │  jar ──► BOY reaching   │  sun, tree │ 300
 │           │     cookie (456,432)    │  fence     │
 │ kettle cat│ fruit      │ herb, mug  │  flowers   │
 │ (112,470) │ bowl       │ tap, sink  │  DOG       │ 520 worktop
 │ oven      │  GIRL      │ overflowing│  paws on   │
 │           │  hands up  │  stool     │  the sill  │
 │ milk      │ broken     │  puddle    │            │ 750 floor
 └───────────┴────────────┴────────────┴────────────┘ 900
```

**Reading path.** The boy's arm, the lid and the girl's two raised hands all point at the falling cookie at (456, 432). The boy, the girl and the cat look at it. The dog looks the other way, out of the window: that small joke gives people something extra to say.

**Three depths**

1. Back: wall, window and garden, clock, picture, cupboard.
2. Middle: worktop, stove, kettle, cat, fruit, sink.
3. Front: stool, boy, girl, dog, puddle, spilled milk, broken plate.

Front characters overlap the cabinet, so they read as standing in the room and not pasted onto it.

## 3. What there is to describe

Use this list to check the drawing: ask someone to describe the picture and tick what they name.

| People and animals | Action | Objects and state |
|---|---|---|
| A boy in a striped shirt | Standing on a stool | The stool is tipping |
| | Taking a cookie from the jar | The jar is full, its lid leans beside it |
| A girl in a coral dress | Holding both hands up, laughing | A cookie is falling |
| A black and white cat | Watching the cookie | Its tail hangs over the edge |
| A golden dog | Looking out of the window, paws on the sill | It is sunny, the tree has apples |
| | | The tap is on and the sink overflows |
| | | Water runs down the cabinet into a puddle |
| | | The kettle steams |
| | | A glass of milk has tipped over |
| | | A plate is broken |
| | | The cupboard door is open |
| | | Clock, picture, herb pot, fruit, curtains, oven towel |

## 4. Characters

Rounded shapes, full bodies, clear hands. Heads are about one fifth of the height, so the children read as six to eight years old. No outlines: forms separate through colour and one darker shade. Children of different skin tones, both happy. Nobody looks scared, sick or scolded.

### Boy, `data-part="child1"`

Positions are as seen in the picture, with the stool tipped 4°.

- Stands on the stool seat, centred at (607, 585). Navy shorts, cream socks, red shoes with white soles, mustard shirt with cream stripes.
- Head: circle of radius 43 at (585, 286), turned 10° towards the jar. Dark brown hair with a tuft. Eyes look down and left at the falling cookie. The tip of the tongue shows: concentration.
- One arm goes up and left into the cupboard. The hand at (479, 267) holds a cookie of radius 18 at (464, 250), just above the open jar.
- The other arm is stretched to the right for balance, open hand at (707, 366).
- The whole figure and the stool tip together (section 6).

### Girl, `data-part="child2"`

- Stands on the floor, soles at y ≈ 860, body centred on x ≈ 459.
- Head: circle of radius 44 at (459, 618), two hair puffs at (420, 588) and (498, 586) with yellow bands. Face up, large eyes with the pupils high, wide open smile.
- Both arms straight up, open hands at (421, 506) and (497, 504), just under the cookie. About 20 units separate her fingertips (y ≈ 475) from the lower edge of the cookie (y = 453). That gap must stay visible: she is about to catch it.
- Coral pinafore with two yellow buttons over a cream blouse, cream socks, teal shoes.

### Cat, `data-part="cat"`

Tuxedo cat sitting on the worktop at about (278, 470). Yellow eyes, pink ears, head turned 8° towards the cookie. The tail hangs over the front edge and swings.

### Dog, `data-part="dog"`

Golden, on its hind legs at about (1010, 640), front paws on the window sill. Head turned towards the garden, tongue out, red collar with a tag. The wagging tail is visible at the lower left of the body.

## 5. Colour and light

Light comes from the window on the right. It gives the wall a warm gradient from left to right, a pale patch on the floor, and light rims on the right side of forms.

| Group | Colours |
|---|---|
| Wall | `#EAD9B9` → `#F3E6CB` → `#FBF0D6`, tiles `#F8F0DF` with accents `#DCE6D6` |
| Cabinets | `#2F6B57` → `#255646`, darker sides `#1B4D3E` |
| Wood | `#D29A64` → `#B0733F`, stool `#C48A52` |
| Copper kettle | `#F0A56F` → `#C86432` → `#8A3C17` |
| Water | `#CDE9EC` → `#83BFCB`, highlights `#F3FBFC` |
| Curtains | `#D98C64`, `#E8A57F`, `#C9744B` |
| Sky and garden | `#A9D3DB` → `#E3EFD8` → `#F6EFC9`, greens `#3F7449` and lighter, sun `#F2C54B` |
| Skin | Boy `#E2A778`, girl `#94603E`, cheeks as a translucent tint |
| Dark details | `#2B2320`, `#141A18`. Never pure black |

The cabinets repeat the emerald of the interface and the kettle repeats the terracotta. That ties the picture to the page.

Shading: a base colour, one darker shape on the side away from the window, one light accent. No more than three tones per object. No blur and no filter: they cost frames and look muddy at 390 px.

## 6. Animation

Eleven movements (14 running CSS animations), all on `transform`, `opacity` or `stroke-dashoffset`. Different periods, so the picture never repeats itself visibly.

| Part | Class | Movement | Period | Pivot |
|---|---|---|---|---|
| Boy and stool | `.wobble` | Rotates between −2.7° and −4.6°, irregular steps | 5.2 s | Left foot of the stool (546, 808) |
| Falling cookie | `.cookie-fall` | Up 7 units, down 9 | 3.2 s, alternate | |
| Clock hand | `.second` | 6° per second, 60 steps | 60 s | (150, 168) |
| Steam | `.steam path` | Three strokes rise and fade, 1.4 s apart | 4.2 s | |
| Falling water | `.flow` | Dashes move down | 1.1 s | |
| Puddle | `.ring` | Two rings grow and fade | 3.6 s, 1.8 s apart | Own centre |
| Cat's eyes | `.eyes` | One blink | 6.4 s | Own centre |
| Cat's tail | `.tail` | −4° to 9° | 4.6 s, alternate | (252, 510) |
| Dog's tail | `.wag` | −7° to 13° | 0.72 s, alternate | (944, 742) |
| Apple tree | `.tree` | −1.6° to 2° | 7 s, alternate | Foot of the trunk (1101, 446) |
| Left curtain | `.curtain-l` | Skew 0 to −1.1° | 9 s, alternate | Rod (914, 90) |

The wobble is a promise of trouble, not trouble. The stool never tips further than 4.6° and nobody falls.

**While recording, keep the scene moving.** It is part of what people describe ("the water is running"). It stops only for reduced motion, for the pause button, or when it is offscreen.

### Still picture

With animation off, the drawing must be complete and correct: stool tipped 4°, steam visible, rings visible. Checked in both states.

## 7. Building it

### Component

```
components/scene/kitchenMarkup.ts   the drawing from Appendix B as one constant: export const kitchenMarkup = `…`
components/scene/KitchenScene.tsx   server component, inserts the markup
components/scene/SceneFigure.tsx    client wrapper: label, pause when offscreen, enlarged view
app/globals.css                     Appendix A and the dialog rules below
```

```tsx
// components/scene/KitchenScene.tsx
import { kitchenMarkup } from "./kitchenMarkup";

/** Server component. Pass it as children, so the drawing stays out of the JavaScript bundle.
 *  `id` must differ per page: Next.js keeps the previous page hidden in the document, and two drawings
 *  with the same gradient ids lose their colours. */
export default function KitchenScene({ id }: { id: string }) {
  return <div dangerouslySetInnerHTML={{ __html: kitchenMarkup.replaceAll("vx-", `${id}-`) }} />;
}
```

```tsx
// components/scene/SceneFigure.tsx
"use client";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

type Props = { children: ReactNode; label: string; openLabel: string; closeLabel: string };

const drawingIn = (box: HTMLElement | null) => box?.querySelector<SVGSVGElement>("svg.scene");
const pause = (box: HTMLElement | null, stop: boolean) => {
  const svg = drawingIn(box);
  if (svg) svg.dataset.paused = String(stop);
};

export default function SceneFigure({ children, label, openLabel, closeLabel }: Props) {
  const figure = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = figure.current;
    if (!box) return;
    const view = new IntersectionObserver(([entry]) => pause(box, !entry.isIntersecting), {
      rootMargin: "64px",
    });
    view.observe(box);
    return () => view.disconnect();
  }, []);

  // Leaving the page hides it but keeps it alive. An open dialog would still be open on return.
  useLayoutEffect(() => {
    const box = dialog.current;
    return () => box?.close();
  }, []);

  const open = () => {
    const svg = drawingIn(figure.current);
    const box = frame.current;
    if (!svg || !box) return;
    pause(figure.current, false);
    box.innerHTML = svg.outerHTML.replace(/(id="|#)([a-z]+)-/g, "$1$2zoom-"); // a second copy needs its own gradient ids
    pause(figure.current, true);
    dialog.current?.showModal();
    box.scrollLeft = box.scrollWidth * 0.2; // on a phone, start on the children
  };
  const closed = () => {
    frame.current?.replaceChildren();
    pause(figure.current, false);
  };

  return (
    <>
      <figure ref={figure} role="img" aria-label={label}>
        {children}
      </figure>
      <button type="button" onClick={open} aria-haspopup="dialog">
        {openLabel}
      </button>
      <dialog ref={dialog} className="scene-zoom" aria-label={label} onClose={closed}>
        <div ref={frame} className="frame" />
        <form method="dialog">
          <button>{closeLabel}</button>
        </form>
      </dialog>
    </>
  );
}
```

```css
/* Tailwind's reset removes margin: auto, so a native dialog opens in the top left corner without this. */
dialog {
  margin: auto;
}
dialog::backdrop {
  background: rgb(20 26 24 / 0.55);
}
.scene {
  display: block;
  width: 100%;
  height: auto;
}
.scene-zoom {
  width: min(96vw, 120dvh);
  max-width: none;
  max-height: 96dvh;
  padding: 10px;
  background: #fcfbf8;
}
@media (orientation: portrait) and (max-width: 767px) {
  .scene-zoom .frame {
    height: 78dvh;
    overflow: auto hidden;
  }
  .scene-zoom .scene {
    width: auto;
    height: 100%;
  }
}
```

This code was built and tested. Only the look of the buttons is missing: take it from the design system.

- **Pass `KitchenScene` as children** from `app/page.tsx` and `app/screen/page.tsx` (both server components) into the client views. If a client component imports it directly, 37 KB of drawing goes into the JavaScript. Checked in a production build: none of the 20 client JavaScript files contains the drawing.
- **The cost that remains.** Next.js sends the markup twice, once as HTML and once inside the React data at the end of the page. The page grows by about 20 KB with gzip (22.5 KB with the scene, 2.7 KB without) and about 14 KB with Brotli. That is acceptable for the main content of the page. Do not put the drawing on a page that doesn't show it.
- The markup is our own constant text, so `dangerouslySetInnerHTML` is safe here. It also avoids converting hundreds of attributes to JSX.
- **Every copy needs its own gradient ids.** In the constant they start with `vx-`. `KitchenScene` puts its `id` in that place: use `id="home"` on `/` and `id="screen"` on `/screen`. The enlarged view adds `zoom` to it. This matters because Next.js keeps the page you left hidden in the document ([IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), section 2), so both pages can be there at once. When the first of two drawings with equal ids is hidden, the visible one loses its gradients.
- Groups are marked with `data-part`, not `id`, for the same reason.
- While the enlarged view is open, the picture behind it is paused. The copy is removed on close, and the browser returns the focus to the button. Leaving the page closes the dialog. Without that it was still open after going back and forward again (tested).

### Traps found while drawing

1. **Never write `transform-box: fill-box` for `.scene *`.** It moves the pivot of every `transform="rotate(a cx cy)"` attribute, and arms, lid and dog head jump out of place. List the animated classes only.
2. **An animated group must have no `transform` attribute.** A CSS transform replaces it. Put the static position on an outer `<g>`, or write the resting pose in CSS, as `.wobble` does.
3. **`transform-origin` also changes how an element's own `transform` attribute is applied.** Same solution: separate groups.
4. Pivots are in scene units with `transform-box: view-box`, except blink and rings, which turn around their own centre.
5. Prefix every keyframe name. `flow` or `wag` could collide with other styles.

### Performance

Measured in Chrome 157 without a GPU, at 390 px (2× pixel density) and at 1440 px: 60 frames per second at both sizes, 0.64 ms of main-thread work per frame, and at most 2.3 ms with the processor slowed down four times.

- Budget: 60 KB raw, 15 KB compressed, 16 animated groups.
- No `will-change`, no filters, no animated paths (`d`), no JavaScript timers.
- An `IntersectionObserver` in `SceneFigure` sets `data-paused="true"` on the SVG when it is offscreen. Checked: 14 animations running in view, 0 when scrolled away, 14 again on return.

### Accessibility

- The SVG is `aria-hidden`. The wrapper is `role="img"` with a short, neutral label: PT "Ilustração de uma cozinha com duas crianças, um gato, um cachorro e várias coisas acontecendo ao mesmo tempo.", EN "Illustration of a kitchen with two children, a cat, a dog and several things happening at once.", ES "Ilustración de una cocina con dos niños, un gato, un perro y varias cosas pasando a la vez."
- **The label must not list what happens.** It would hand over the answer, and people would read it back.
- People who cannot see the picture cannot do this task. Say so honestly on the page, in the help text for screen readers: "Esta atividade depende de ver a imagem. Você também pode explorar as amostras."

## 8. Sizes

| Place | Size | Notes |
|---|---|---|
| `/screen`, 1440 px | 778 × 584 px | In the plate |
| `/screen`, 1366 × 768 | 735 × 552 px | Whole scene and record button visible together |
| `/screen`, 390 px | 390 × 292 px | Edge to edge. Main actions stay readable, checked |
| Enlarged, 1280 × 800 | 960 × 749 px box | Whole picture |
| Enlarged, phone upright | 78% of the screen height, scrolls sideways. 374 × 702 px box at 390 × 844 | Starts 20% from the left, on the children |
| Landing, step 1 | 620 × 465 px | Still |
| Print | Not included | |

## 9. Refinements for the next pass

The reference is complete. These would raise it further, in this order:

1. Boy: a slightly stronger bend in the reaching arm, and a clearer shadow of the arm on the cupboard.
2. Cupboard: a little more contrast between the glass jar and the shelf behind it.
3. Dog: show the far ear, so the head reads faster at 390 px.
4. Fruit bowl: separate the apple, orange and banana by one more tone each.
5. Floor: soft contact shadows under the broken plate.

After every change, look at it at 390 px first.

## 10. Acceptance

- [ ] Three people who have not seen it name at least 10 items from section 3 in one minute.
- [ ] At 390 px one can tell that the boy takes a cookie, the girl waits for it, and the sink overflows.
- [ ] Animated and still versions look equally finished.
- [ ] No text inside the picture.
- [ ] Budget respected, no console warnings, no duplicate ids.
- [ ] Two copies on one page both show their gradients.

## Appendix A: animation CSS

```css
/* never set transform-box on ".scene *": it moves every transform="rotate(a cx cy)" attribute */
.scene :is(.eyes, .ring) {
  transform-box: fill-box;
}
.scene :is(.wobble, .second, .tree, .wag, .tail, .curtain-l, .curtain-r) {
  transform-box: view-box;
}
.scene .wobble {
  transform-origin: 546px 808px;
  transform: rotate(-4deg);
  animation: vx-wobble 5.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}
@keyframes vx-wobble {
  0%,
  100% {
    transform: rotate(-4deg);
  }
  22% {
    transform: rotate(-2.7deg);
  }
  40% {
    transform: rotate(-4.6deg);
  }
  58% {
    transform: rotate(-3.3deg);
  }
  78% {
    transform: rotate(-4.3deg);
  }
}
.scene .second {
  transform-origin: 150px 168px;
  animation: vx-tick 60s steps(60) infinite;
}
@keyframes vx-tick {
  to {
    transform: rotate(360deg);
  }
}
.scene .tree {
  transform-origin: 1101px 446px;
  animation: vx-sway 7s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate;
}
@keyframes vx-sway {
  from {
    transform: rotate(-1.6deg);
  }
  to {
    transform: rotate(2deg);
  }
}
.scene .curtain-l {
  transform-origin: 914px 90px;
  animation: vx-drape 9s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate;
}
@keyframes vx-drape {
  from {
    transform: skewX(0);
  }
  to {
    transform: skewX(-1.1deg);
  }
}
.scene .wag {
  transform-origin: 944px 742px;
  animation: vx-wag 0.72s ease-in-out infinite alternate;
}
@keyframes vx-wag {
  from {
    transform: rotate(-7deg);
  }
  to {
    transform: rotate(13deg);
  }
}
.scene .tail {
  transform-origin: 252px 510px;
  animation: vx-tail 4.6s ease-in-out infinite alternate;
}
@keyframes vx-tail {
  from {
    transform: rotate(-4deg);
  }
  to {
    transform: rotate(9deg);
  }
}
.scene .eyes {
  transform-origin: 50% 50%;
  animation: vx-blink 6.4s linear infinite;
}
@keyframes vx-blink {
  0%,
  93%,
  97%,
  100% {
    transform: scaleY(1);
  }
  95% {
    transform: scaleY(0.08);
  }
}
.scene .cookie-fall {
  animation: vx-bob 3.2s ease-in-out infinite alternate;
}
@keyframes vx-bob {
  from {
    transform: translateY(-7px);
  }
  to {
    transform: translateY(9px);
  }
}
.scene .steam path {
  stroke-dasharray: 46 200;
  animation: vx-steam 4.2s linear infinite;
}
.scene .steam .s2 {
  animation-delay: -1.4s;
}
.scene .steam .s3 {
  animation-delay: -2.8s;
}
@keyframes vx-steam {
  0% {
    stroke-dashoffset: 46;
    opacity: 0;
  }
  20% {
    opacity: 0.9;
  }
  70% {
    opacity: 0.5;
  }
  100% {
    stroke-dashoffset: -120;
    opacity: 0;
  }
}
.scene .flow {
  stroke-dasharray: 34 22;
  animation: vx-flow 1.1s linear infinite;
}
@keyframes vx-flow {
  to {
    stroke-dashoffset: -56;
  }
}
.scene .ring {
  transform-origin: 50% 50%;
  animation: vx-ripple 3.6s cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
}
.scene .ring.r2 {
  animation-delay: -1.8s;
}
@keyframes vx-ripple {
  0% {
    transform: scale(0.35);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .scene * {
    animation: none !important;
  }
}
[data-motion="off"] .scene * {
  animation: none !important;
}
.scene[data-paused="true"] * {
  animation-play-state: paused !important;
}
```

## Appendix B: reference drawing

To extract it into a file for viewing:

```bash
awk '/^<svg xmlns/{p=1} p{print} /<\/svg>$/{if(p) exit}' docs/design/SCENE_SVG.md > /tmp/scene.svg
```

```svg
<svg xmlns="http://www.w3.org/2000/svg" class="scene" viewBox="0 0 1200 900" aria-hidden="true" focusable="false"><defs>
<linearGradient id="vx-wall" x1="0" x2="1"><stop offset="0" stop-color="#EAD9B9"/><stop offset=".62" stop-color="#F3E6CB"/><stop offset="1" stop-color="#FBF0D6"/></linearGradient>
<linearGradient id="vx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D3DB"/><stop offset=".7" stop-color="#E3EFD8"/><stop offset="1" stop-color="#F6EFC9"/></linearGradient>
<radialGradient id="vx-glow"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
<linearGradient id="vx-cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6B57"/><stop offset="1" stop-color="#255646"/></linearGradient>
<linearGradient id="vx-copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0A56F"/><stop offset=".45" stop-color="#C86432"/><stop offset="1" stop-color="#8A3C17"/></linearGradient>
<linearGradient id="vx-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDE9EC"/><stop offset="1" stop-color="#83BFCB"/></linearGradient>
<linearGradient id="vx-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D29A64"/><stop offset="1" stop-color="#B0733F"/></linearGradient>
<linearGradient id="vx-curtain" x1="0" x2="1"><stop offset="0" stop-color="#D98C64"/><stop offset=".5" stop-color="#E8A57F"/><stop offset="1" stop-color="#C9744B"/></linearGradient>
<clipPath id="vx-pane"><rect x="908" y="120" width="244" height="432" rx="3"/></clipPath>
</defs>
<g data-part="room"><rect width="1200" height="650" fill="url(#vx-wall)"/><rect y="332" width="862" height="190" fill="#F8F0DF"/><path d="M0 344H862M0 388H862M0 432H862M0 476H862M0 344V388M66 344V388M132 344V388M198 344V388M264 344V388M330 344V388M396 344V388M462 344V388M528 344V388M594 344V388M660 344V388M726 344V388M792 344V388M858 344V388M33 388V432M99 388V432M165 388V432M231 388V432M297 388V432M363 388V432M429 388V432M495 388V432M561 388V432M627 388V432M693 388V432M759 388V432M825 388V432M0 432V476M66 432V476M132 432V476M198 432V476M264 432V476M330 432V476M396 432V476M462 432V476M528 432V476M594 432V476M660 432V476M726 432V476M792 432V476M858 432V476M33 476V520M99 476V520M165 476V520M231 476V520M297 476V520M363 476V520M429 476V520M495 476V520M561 476V520M627 476V520M693 476V520M759 476V520M825 476V520" stroke="#E3D4B6" stroke-width="2.5" fill="none"/><rect x="67.5" y="389.5" width="63" height="41" fill="#DCE6D6"/><rect x="199.5" y="345.5" width="63" height="41" fill="#DCE6D6"/><rect x="430.5" y="389.5" width="63" height="41" fill="#DCE6D6"/><rect x="595.5" y="345.5" width="63" height="41" fill="#DCE6D6"/><rect x="562.5" y="433.5" width="63" height="41" fill="#DCE6D6"/><rect x="133.5" y="433.5" width="63" height="41" fill="#DCE6D6"/><rect x="793.5" y="389.5" width="63" height="41" fill="#DCE6D6"/><rect x="628.5" y="477.5" width="63" height="41" fill="#DCE6D6"/><path d="M0 332H862" stroke="#CDB88E" stroke-width="5"/>
<rect y="640" width="1200" height="260" fill="#EFDFC2"/><path d="M-16 640L56 640L23 664L-54 664ZM129 640L201 640L177 664L100 664ZM274 640L346 640L331 664L254 664ZM419 640L491 640L485 664L408 664ZM564 640L636 640L638 664L562 664ZM709 640L781 640L792 664L715 664ZM854 640L926 640L946 664L869 664ZM999 640L1071 640L1100 664L1023 664ZM1144 640L1216 640L1254 664L1177 664ZM-131 664L-54 664L-105 696L-188 696ZM23 664L100 664L61 696L-22 696ZM177 664L254 664L227 696L144 696ZM331 664L408 664L393 696L310 696ZM485 664L562 664L559 696L476 696ZM638 664L715 664L724 696L641 696ZM792 664L869 664L890 696L807 696ZM946 664L1023 664L1056 696L973 696ZM1100 664L1177 664L1222 696L1139 696ZM1254 664L1331 664L1388 696L1305 696ZM-105 696L-22 696L-80 738L-171 738ZM61 696L144 696L101 738L10 738ZM227 696L310 696L282 738L192 738ZM393 696L476 696L464 738L373 738ZM559 696L641 696L645 738L555 738ZM724 696L807 696L827 738L736 738ZM890 696L973 696L1008 738L918 738ZM1056 696L1139 696L1190 738L1099 738ZM1222 696L1305 696L1371 738L1280 738ZM-262 738L-171 738L-260 794L-361 794ZM-80 738L10 738L-57 794L-159 794ZM101 738L192 738L145 794L44 794ZM282 738L373 738L347 794L246 794ZM464 738L555 738L549 794L448 794ZM645 738L736 738L752 794L651 794ZM827 738L918 738L954 794L853 794ZM1008 738L1099 738L1156 794L1055 794ZM1190 738L1280 738L1359 794L1257 794ZM1371 738L1462 738L1561 794L1460 794ZM-260 794L-159 794L-259 866L-373 866ZM-57 794L44 794L-30 866L-144 866ZM145 794L246 794L199 866L85 866ZM347 794L448 794L428 866L314 866ZM549 794L651 794L657 866L543 866ZM752 794L853 794L886 866L772 866ZM954 794L1055 794L1115 866L1001 866ZM1156 794L1257 794L1344 866L1230 866ZM1359 794L1460 794L1573 866L1459 866ZM-488 866L-373 866L-522 960L-654 960ZM-259 866L-144 866L-258 960L-390 960ZM-30 866L85 866L6 960L-126 960ZM199 866L314 866L270 960L138 960ZM428 866L543 866L534 960L402 960ZM657 866L772 866L798 960L666 960ZM886 866L1001 866L1062 960L930 960ZM1115 866L1230 866L1326 960L1194 960ZM1344 866L1459 866L1590 960L1458 960ZM1573 866L1688 866L1854 960L1722 960Z" fill="#DDBE93"/><path d="M850 622H1200V642H850Z" fill="#FBF3E2"/><path d="M850 642H1200" stroke="#C7AD80" stroke-width="3"/></g>
<g data-part="window"><g clip-path="url(#vx-pane)"><rect x="900" y="110" width="260" height="450" fill="url(#vx-sky)"/><circle class="sun" cx="1092" cy="188" r="92" fill="url(#vx-glow)"/><circle cx="1092" cy="188" r="31" fill="#F7CB57"/>
<path d="M940 178q8-15 24-11 10-15 27-4 17 0 15 15z" fill="#FDFBF3"/><path d="M900 398q52-46 118-22 68-40 142 4v180H900z" fill="#9DBB7C"/><path d="M900 442q80-34 146-10 60-22 114 2v130H900z" fill="#7FA566"/>
<g class="tree"><path d="M1101 446q-5-52 1-96" stroke="#7B5A3C" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M1102 392q18-12 22-32" stroke="#7B5A3C" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="1102" cy="318" r="42" fill="#4F8558"/><circle cx="1070" cy="346" r="30" fill="#5C9463"/><circle cx="1136" cy="346" r="31" fill="#467A50"/><circle cx="1090" cy="298" r="24" fill="#6BA36F"/><circle cx="1121" cy="330" r="6" fill="#D9572F"/><circle cx="1080" cy="334" r="6" fill="#D9572F"/><circle cx="1102" cy="306" r="6" fill="#D9572F"/></g>
<path d="M900 470h260M900 500h260" stroke="#FBF4E4" stroke-width="7"/><path d="M912 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M940 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M968 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M996 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M1024 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M1052 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M1080 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M1108 536V462l8-9 8 9v74z" fill="#FFFBF0"/><path d="M1136 536V462l8-9 8 9v74z" fill="#FFFBF0"/>
<g class="flowers"><path d="M922 560V532" stroke="#3F7449" stroke-width="4"/><path d="M922 552q10-8 13-2-5 9-13 6" fill="#3F7449"/><ellipse cx="922" cy="524" rx="5.5" ry="8" fill="#D9572F" transform="rotate(0 922 532)"/><ellipse cx="922" cy="524" rx="5.5" ry="8" fill="#D9572F" transform="rotate(72 922 532)"/><ellipse cx="922" cy="524" rx="5.5" ry="8" fill="#D9572F" transform="rotate(144 922 532)"/><ellipse cx="922" cy="524" rx="5.5" ry="8" fill="#D9572F" transform="rotate(216 922 532)"/><ellipse cx="922" cy="524" rx="5.5" ry="8" fill="#D9572F" transform="rotate(288 922 532)"/><circle cx="922" cy="532" r="5" fill="#7B4A22"/><path d="M950 560V522" stroke="#3F7449" stroke-width="4"/><path d="M950 542q10-8 13-2-5 9-13 6" fill="#3F7449"/><ellipse cx="950" cy="514" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(0 950 522)"/><ellipse cx="950" cy="514" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(72 950 522)"/><ellipse cx="950" cy="514" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(144 950 522)"/><ellipse cx="950" cy="514" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(216 950 522)"/><ellipse cx="950" cy="514" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(288 950 522)"/><circle cx="950" cy="522" r="5" fill="#7B4A22"/><path d="M1040 560V530" stroke="#3F7449" stroke-width="4"/><path d="M1040 550q10-8 13-2-5 9-13 6" fill="#3F7449"/><ellipse cx="1040" cy="522" rx="5.5" ry="8" fill="#E98AA0" transform="rotate(0 1040 530)"/><ellipse cx="1040" cy="522" rx="5.5" ry="8" fill="#E98AA0" transform="rotate(72 1040 530)"/><ellipse cx="1040" cy="522" rx="5.5" ry="8" fill="#E98AA0" transform="rotate(144 1040 530)"/><ellipse cx="1040" cy="522" rx="5.5" ry="8" fill="#E98AA0" transform="rotate(216 1040 530)"/><ellipse cx="1040" cy="522" rx="5.5" ry="8" fill="#E98AA0" transform="rotate(288 1040 530)"/><circle cx="1040" cy="530" r="5" fill="#7B4A22"/><path d="M1066 560V518" stroke="#3F7449" stroke-width="4"/><path d="M1066 538q10-8 13-2-5 9-13 6" fill="#3F7449"/><ellipse cx="1066" cy="510" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(0 1066 518)"/><ellipse cx="1066" cy="510" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(72 1066 518)"/><ellipse cx="1066" cy="510" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(144 1066 518)"/><ellipse cx="1066" cy="510" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(216 1066 518)"/><ellipse cx="1066" cy="510" rx="5.5" ry="8" fill="#F2B53C" transform="rotate(288 1066 518)"/><circle cx="1066" cy="518" r="5" fill="#7B4A22"/><path d="M1126 560V528" stroke="#3F7449" stroke-width="4"/><path d="M1126 548q10-8 13-2-5 9-13 6" fill="#3F7449"/><ellipse cx="1126" cy="520" rx="5.5" ry="8" fill="#D9572F" transform="rotate(0 1126 528)"/><ellipse cx="1126" cy="520" rx="5.5" ry="8" fill="#D9572F" transform="rotate(72 1126 528)"/><ellipse cx="1126" cy="520" rx="5.5" ry="8" fill="#D9572F" transform="rotate(144 1126 528)"/><ellipse cx="1126" cy="520" rx="5.5" ry="8" fill="#D9572F" transform="rotate(216 1126 528)"/><ellipse cx="1126" cy="520" rx="5.5" ry="8" fill="#D9572F" transform="rotate(288 1126 528)"/><circle cx="1126" cy="528" r="5" fill="#7B4A22"/></g></g>
<path d="M914 250l60-126h26l-86 180zM1046 520l96-206v60l-68 146z" fill="#fff" opacity=".16"/><path d="M900 112h260v448H900z" fill="none" stroke="#FFFBF0" stroke-width="16"/><path d="M892 104h276v464H892z" fill="none" stroke="#CDB58A" stroke-width="3"/><path d="M1030 112v448M900 292h260" stroke="#FFFBF0" stroke-width="9"/><path d="M876 560h308v20H876z" fill="#FFFBF0"/><path d="M876 580h308v7H876z" fill="#CDB58A"/>
<path d="M866 88H1192" stroke="#8A5A33" stroke-width="8" stroke-linecap="round"/><circle cx="866" cy="88" r="8" fill="#8A5A33"/>
<g class="curtain-l"><path d="M876 90h76q6 130-20 226-10 46-34 78l-22 4z" fill="url(#vx-curtain)"/><path d="M896 92q4 150-10 296M918 92q4 130-16 250M938 92q0 90-12 160" stroke="#B9623B" stroke-width="3" fill="none" opacity=".6"/><path d="M872 392q20 10 34-2l6 170h-42z" fill="url(#vx-curtain)"/><path d="M870 384q22 12 40-4l2 16q-20 14-42 4z" fill="#FBEBD0"/></g>
<g class="curtain-r"><path d="M1192 90h-78q-4 130 22 226 12 46 34 78l22 4z" fill="url(#vx-curtain)"/><path d="M1172 92q-4 150 10 296M1150 92q-4 130 16 250M1130 92q0 90 12 160" stroke="#B9623B" stroke-width="3" fill="none" opacity=".6"/><path d="M1196 392q-20 10-32-2l-4 170h38z" fill="url(#vx-curtain)"/><path d="M1198 384q-22 12-38-4l-2 16q18 14 40 4z" fill="#FBEBD0"/></g></g>
<g data-part="decor"><g data-part="clock"><circle cx="150" cy="168" r="60" fill="#2F6B57"/><circle cx="150" cy="168" r="49" fill="#FFFBF0"/><path d="M150 124v10" stroke="#141A18" stroke-width="4" transform="rotate(0 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(30 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(60 150 168)"/><path d="M150 124v10" stroke="#141A18" stroke-width="4" transform="rotate(90 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(120 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(150 150 168)"/><path d="M150 124v10" stroke="#141A18" stroke-width="4" transform="rotate(180 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(210 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(240 150 168)"/><path d="M150 124v10" stroke="#141A18" stroke-width="4" transform="rotate(270 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(300 150 168)"/><path d="M150 126v6" stroke="#141A18" stroke-width="2.5" transform="rotate(330 150 168)"/><path d="M150 168L128 148" stroke="#141A18" stroke-width="6" stroke-linecap="round"/><path d="M150 168L164 132" stroke="#141A18" stroke-width="4.5" stroke-linecap="round"/><g class="second"><path d="M150 180V128" stroke="#C86432" stroke-width="2.5" stroke-linecap="round"/></g><circle cx="150" cy="168" r="4.5" fill="#C86432"/></g>
<g data-part="art"><rect x="694" y="112" width="128" height="104" rx="2" fill="#8A5A33"/><rect x="703" y="121" width="110" height="86" fill="#FBF3E2"/><path d="M712 194q22-40 42-22 16-34 50-8v30h-92z" fill="#8DB09B"/><circle cx="784" cy="146" r="11" fill="#E59A5C"/><path d="M744 194v-26m0 6q-12-2-13-13 13 1 13 13zm0 0q12-2 13-13-13 1-13 13z" stroke="#1B4D3E" stroke-width="2.5" fill="#1B4D3E"/></g>
<g data-part="shelf"><path d="M684 330h160v14H684z" fill="#8A6A3C" opacity=".16"/><path d="M676 318h170v12H676z" fill="url(#vx-wood)"/><path d="M694 330v14M828 330v14" stroke="#8A5A33" stroke-width="7"/><path d="M694 276h50l-6 42h-38z" fill="#C86432"/><path d="M690 268h58v12h-58z" fill="#D97B4A"/><g class="herb" fill="#3F7D52"><path d="M719 266q-12-14 0-32 12 18 0 32z" transform="rotate(0 719 266)"/><path d="M704 270q-12-14 0-32 12 18 0 32z" transform="rotate(-32 704 270)"/><path d="M734 270q-12-14 0-32 12 18 0 32z" transform="rotate(32 734 270)"/><path d="M711 252q-12-14 0-32 12 18 0 32z" transform="rotate(-14 711 252)"/><path d="M727 252q-12-14 0-32 12 18 0 32z" transform="rotate(14 727 252)"/><path d="M697 278q-12-14 0-32 12 18 0 32z" transform="rotate(-58 697 278)"/><path d="M742 278q-12-14 0-32 12 18 0 32z" transform="rotate(58 742 278)"/></g><path d="M770 280h34v30q0 8-8 8h-18q-8 0-8-8z" fill="#F4C776"/><path d="M804 288q14-1 14 10t-14 10" fill="none" stroke="#F4C776" stroke-width="6"/><path d="M770 292h34" stroke="#C86432" stroke-width="4"/></g></g>
<g data-part="cupboard"><path d="M300 358h268l10 26H290z" fill="#8A6A3C" opacity=".20"/><path d="M322 82h246v276H322z" fill="#1F4D3E"/><path d="M334 94h222v252H334z" fill="#D9BE8F"/><path d="M334 94h222v26H334z" fill="#B7965F" opacity=".55"/><path d="M334 94h16v252h-16z" fill="#B7965F" opacity=".45"/><path d="M334 206h222v9H334z" fill="#A87843"/><path d="M334 215h222v14H334z" fill="#A87843" opacity=".25"/>
<path d="M356 194q0-6 6-6h54q6 0 6 6v12h-66z" fill="#FFFBF0"/><path d="M352 184h74v7h-74zM354 175h70v7h-70z" fill="#F4EBD8"/><path d="M352 184h74M354 175h70" stroke="#3F7CC4" stroke-width="2.5"/><path d="M448 162h34v36q0 8-8 8h-18q-8 0-8-8z" fill="#97BFA8"/><path d="M482 170q13 0 13 10t-13 10" stroke="#97BFA8" stroke-width="6" fill="none"/><path d="M510 150h32v56h-32z" fill="#E0A458"/><path d="M508 144h36v10h-36z" fill="#8A5A33"/>
<path d="M352 270h50v76h-50z" fill="#B8543A"/><path d="M352 288h50v26h-50z" fill="#F6E4BE"/><circle cx="377" cy="301" r="8" fill="#B8543A"/>
<g data-part="jar"><path d="M424 336q-9-1-11-12l22-4z" fill="#FBF3E2"/><ellipse cx="425" cy="318" rx="8" ry="27" transform="rotate(16 425 318)" fill="#C86432"/><ellipse cx="421" cy="317" rx="4" ry="7" transform="rotate(16 421 317)" fill="#8A3C17"/><path d="M452 262h84q9 8 9 24v44q0 16-16 16h-70q-16 0-16-16v-44q0-16 9-24z" fill="#DCEDEA"/><g transform="translate(464 328) rotate(20)"><circle r="16" fill="#C98B4E"/><path d="M-13.76 8A16 16 0 0 0 13.76 8A20 20 0 0 1 -13.76 8Z" fill="#A5672F" opacity=".55"/><circle cx="-5.6" cy="-4.8" r="2.72" fill="#5B3420"/><circle cx="5.76" cy="-1.92" r="2.88" fill="#5B3420"/><circle cx="-0.8" cy="5.76" r="2.56" fill="#5B3420"/><circle cx="1.6" cy="-9.28" r="1.92" fill="#5B3420"/></g><g transform="translate(494 331) rotate(80)"><circle r="16" fill="#C98B4E"/><path d="M-13.76 8A16 16 0 0 0 13.76 8A20 20 0 0 1 -13.76 8Z" fill="#A5672F" opacity=".55"/><circle cx="-5.6" cy="-4.8" r="2.72" fill="#5B3420"/><circle cx="5.76" cy="-1.92" r="2.88" fill="#5B3420"/><circle cx="-0.8" cy="5.76" r="2.56" fill="#5B3420"/><circle cx="1.6" cy="-9.28" r="1.92" fill="#5B3420"/></g><g transform="translate(523 327) rotate(140)"><circle r="16" fill="#C98B4E"/><path d="M-13.76 8A16 16 0 0 0 13.76 8A20 20 0 0 1 -13.76 8Z" fill="#A5672F" opacity=".55"/><circle cx="-5.6" cy="-4.8" r="2.72" fill="#5B3420"/><circle cx="5.76" cy="-1.92" r="2.88" fill="#5B3420"/><circle cx="-0.8" cy="5.76" r="2.56" fill="#5B3420"/><circle cx="1.6" cy="-9.28" r="1.92" fill="#5B3420"/></g><g transform="translate(477 304) rotate(200)"><circle r="16" fill="#C98B4E"/><path d="M-13.76 8A16 16 0 0 0 13.76 8A20 20 0 0 1 -13.76 8Z" fill="#A5672F" opacity=".55"/><circle cx="-5.6" cy="-4.8" r="2.72" fill="#5B3420"/><circle cx="5.76" cy="-1.92" r="2.88" fill="#5B3420"/><circle cx="-0.8" cy="5.76" r="2.56" fill="#5B3420"/><circle cx="1.6" cy="-9.28" r="1.92" fill="#5B3420"/></g><g transform="translate(509 303) rotate(-30)"><circle r="16" fill="#C98B4E"/><path d="M-13.76 8A16 16 0 0 0 13.76 8A20 20 0 0 1 -13.76 8Z" fill="#A5672F" opacity=".55"/><circle cx="-5.6" cy="-4.8" r="2.72" fill="#5B3420"/><circle cx="5.76" cy="-1.92" r="2.88" fill="#5B3420"/><circle cx="-0.8" cy="5.76" r="2.56" fill="#5B3420"/><circle cx="1.6" cy="-9.28" r="1.92" fill="#5B3420"/></g><g transform="translate(462 284) rotate(70)"><circle r="14" fill="#C98B4E"/><path d="M-12.04 7A14 14 0 0 0 12.04 7A17.5 17.5 0 0 1 -12.04 7Z" fill="#A5672F" opacity=".55"/><circle cx="-4.9" cy="-4.2" r="2.38" fill="#5B3420"/><circle cx="5.04" cy="-1.68" r="2.52" fill="#5B3420"/><circle cx="-0.7" cy="5.04" r="2.24" fill="#5B3420"/><circle cx="1.4" cy="-8.12" r="1.68" fill="#5B3420"/></g><g transform="translate(532 292) rotate(10)"><circle r="12" fill="#C98B4E"/><path d="M-10.32 6A12 12 0 0 0 10.32 6A15 15 0 0 1 -10.32 6Z" fill="#A5672F" opacity=".55"/><circle cx="-4.2" cy="-3.6" r="2.04" fill="#5B3420"/><circle cx="4.32" cy="-1.44" r="2.16" fill="#5B3420"/><circle cx="-0.6" cy="4.32" r="1.92" fill="#5B3420"/><circle cx="1.2" cy="-6.96" r="1.44" fill="#5B3420"/></g><path d="M452 262h84q9 8 9 24v44q0 16-16 16h-70q-16 0-16-16v-44q0-16 9-24z" fill="#EAF6F4" opacity=".28"/><path d="M455 276q-4 6-4 20v24" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/><path d="M446 252h96v12h-96z" fill="#B9D3CE"/></g>
<g class="door"><path d="M322 82l-68 24v276l68-24z" fill="#3B7C66"/><path d="M311 106l-46 17v232l46-16z" fill="#2F6B57"/><path d="M302 122l-28 10v204l28-9z" fill="#3B7C66"/><circle cx="263" cy="244" r="6" fill="#E9B768"/></g></g>
<g data-part="light"><path d="M902 662H1150L1056 900H716z" fill="#FFE7A6" opacity=".34"/></g>
<g data-part="counter"><path d="M0 540H850V748H0z" fill="url(#vx-cab)"/><path d="M850 540l30-18v188l-30 38z" fill="#1A4336"/><path d="M0 726H850V748H0z" fill="#16392E"/><path d="M246 560h120v152h-120z" fill="#3B7C66"/><path d="M259 574h94v124h-94z" fill="#2F6B57"/><circle cx="354" cy="622" r="5.5" fill="#E9B768"/><path d="M378 560h120v152h-120z" fill="#3B7C66"/><path d="M391 574h94v124h-94z" fill="#2F6B57"/><circle cx="486" cy="622" r="5.5" fill="#E9B768"/><path d="M510 560h150v152h-150z" fill="#3B7C66"/><path d="M523 574h124v124h-124z" fill="#2F6B57"/><circle cx="648" cy="622" r="5.5" fill="#E9B768"/>
<path d="M0 520H862l24-16H0z" fill="#E2B27E"/><path d="M0 520H862V542H0z" fill="url(#vx-wood)"/><path d="M862 520l24-16v20l-24 18z" fill="#8F5A2E"/>
<g data-part="stove"><path d="M28 540h196v196H28z" fill="#F4E9D2"/><path d="M28 540h196v34H28z" fill="#E3D2B0"/><circle cx="58" cy="557" r="9" fill="#39423E"/><path d="M58 550v7" stroke="#F4E9D2" stroke-width="3"/><circle cx="96" cy="557" r="9" fill="#39423E"/><path d="M96 550v7" stroke="#F4E9D2" stroke-width="3"/><circle cx="156" cy="557" r="9" fill="#39423E"/><path d="M156 550v7" stroke="#F4E9D2" stroke-width="3"/><circle cx="194" cy="557" r="9" fill="#39423E"/><path d="M194 550v7" stroke="#F4E9D2" stroke-width="3"/><rect x="48" y="592" width="156" height="118" rx="8" fill="#39423E"/><rect x="62" y="622" width="128" height="74" rx="5" fill="#5A4632"/><path d="M62 660h128" stroke="#7D6242" stroke-width="3"/><path d="M58 606h136" stroke="#E9B768" stroke-width="7" stroke-linecap="round"/><path d="M92 602h50v70q-25 8-50 0z" fill="#FBF3E2"/><path d="M92 652h50M92 661h50" stroke="#C23B2B" stroke-width="4"/><path d="M92 602h12v72q-8 0-12-2z" fill="#CDB88E" opacity=".45"/><path d="M36 512h180v10H36z" fill="#39423E"/><path d="M74 512q52-14 104 0" stroke="#141A18" stroke-width="6" fill="none"/></g></g>
<g data-part="kettle" transform="translate(-12 0)"><path d="M66 508q-10-72 58-74 70 2 60 74z" fill="url(#vx-copper)"/><path d="M84 494q-6-38 26-48" stroke="#FFD9B8" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/><path d="M174 480q18-10 24-38l16 6q-6 42-34 54z" fill="#A74E22"/><path d="M192 440l27 8" stroke="#8A3C17" stroke-width="6" stroke-linecap="round"/><path d="M80 438q-4-56 44-56t46 56" fill="none" stroke="#39423E" stroke-width="10" stroke-linecap="round"/><path d="M96 388q28-12 56 0" stroke="#8A5A33" stroke-width="13" stroke-linecap="round" fill="none"/><ellipse cx="124" cy="436" rx="30" ry="7" fill="#8A3C17"/><circle cx="124" cy="426" r="7" fill="#39423E"/><g class="steam" fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".85"><path class="s1" d="M208 428q14-20 2-40t4-40q6-16-2-30" stroke-width="9"/><path class="s2" d="M222 420q12-18 3-34t5-34" stroke-width="6"/><path class="s3" d="M196 418q10-20-2-38t3-36" stroke-width="6"/></g></g>
<g data-part="cat" transform="translate(278 520)">
<g class="tail"><path d="M-26 -10C-56 -8-58 26-44 48s4 34-8 40" fill="none" stroke="#3C3F47" stroke-width="13" stroke-linecap="round"/><path d="M-46 76q-1 9-6 12" fill="none" stroke="#FBF3E2" stroke-width="13" stroke-linecap="round"/></g>
<path d="M-36 2C-46-38-32-76 0-80 32-78 44-38 36 2Z" fill="#3C3F47"/><path d="M-36 2C-46-38-32-76 0-80-18-60-22-24-16 2Z" fill="#2B2E35"/><path d="M-15 2C-19-26-13-60 3-62 19-58 22-26 17 2Z" fill="#FBF3E2"/>
<ellipse cx="-11" cy="-2" rx="12" ry="7" fill="#FBF3E2"/><ellipse cx="14" cy="-2" rx="12" ry="7" fill="#FBF3E2"/><path d="M-14-3v5M-8-3v5M11-3v5M17-3v5" stroke="#C9B995" stroke-width="1.8" stroke-linecap="round"/>
<g class="head" transform="rotate(8 4 -92)"><path d="M-27-108l-5-32 24 16z" fill="#3C3F47"/><path d="M35-108l7-32-25 16z" fill="#3C3F47"/><path d="M-24-112l-3-18 14 10z" fill="#E7A38C"/><path d="M32-112l4-18-14 10z" fill="#E7A38C"/>
<ellipse cx="4" cy="-98" rx="34" ry="28" fill="#3C3F47"/><path d="M4-108c8 6 24 18 18 28-6 8-30 8-36 0-6-10 10-22 18-28z" fill="#FBF3E2"/>
<g class="eyes"><ellipse cx="-10" cy="-101" rx="8" ry="8.5" fill="#F2C54B"/><ellipse cx="19" cy="-101" rx="8" ry="8.5" fill="#F2C54B"/><ellipse cx="-7.5" cy="-103" rx="3.8" ry="6" fill="#141A18"/><ellipse cx="21.5" cy="-103" rx="3.8" ry="6" fill="#141A18"/><circle cx="-6" cy="-105.5" r="1.7" fill="#fff"/><circle cx="23" cy="-105.5" r="1.7" fill="#fff"/></g>
<path d="M0-91h9l-4.5 5z" fill="#D9785C"/><path d="M4.5-86q-1 6-7 5m7-5q1 6 7 5" stroke="#3C3F47" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-14-86l-22-3m22 7-21 4M23-86l22-3m-22 7 21 4" stroke="#FBF3E2" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></g></g>

<g data-part="bowl"><path d="M352 470q-6-22 14-30 8 18-4 32z" fill="#F2C54B"/><path d="M344 474q-16-20-2-38 14 12 12 38z" fill="#E5B23A"/><circle cx="340" cy="480" r="15" fill="#C4392B"/><circle cx="368" cy="478" r="16" fill="#E78A34"/><circle cx="388" cy="484" r="12" fill="#7FA84B"/><path d="M316 484h90q-4 34-32 36h-26q-28-2-32-36z" fill="#FBF3E2"/><path d="M319 496h84" stroke="#3F7CC4" stroke-width="4"/></g>
<g data-part="sink"><path d="M690 500h148v110q0 8-8 8H698q-8 0-8-8z" fill="#FFFBF0"/><path d="M690 500h148v16H690z" fill="#EDE2CB"/><path d="M700 500h128l-8 14H708z" fill="#A9D3DB"/><path d="M764 500v-66q0-26-24-26t-24 24v10" fill="none" stroke="#7E8A86" stroke-width="12" stroke-linecap="round"/><path d="M764 500v-66q0-26-24-26t-24 24" fill="none" stroke="#C9D2CE" stroke-width="4" stroke-linecap="round"/><path d="M786 500v-20m-12-4h26" stroke="#7E8A86" stroke-width="9" stroke-linecap="round"/><path class="stream" d="M716 446v58" stroke="#BFE2E8" stroke-width="10" stroke-linecap="round"/>
<path d="M786 492q10-26 34-20l6 28h-38z" fill="#FBF3E2"/><path d="M790 492q10-20 30-15" stroke="#3F7CC4" stroke-width="3" fill="none"/><circle cx="742" cy="500" r="9" fill="#FFFFFF"/><circle cx="756" cy="496" r="12" fill="#FFFFFF"/><circle cx="772" cy="501" r="9" fill="#FFFFFF"/>
<g class="fall"><path d="M700 506q62 12 130 0 4 60-2 120t4 128q-30 12-66 8t-64-8q8-70 0-128t-2-120z" fill="url(#vx-water)" opacity=".92"/><path class="flow" d="M718 520q6 60 0 112t4 112M748 522q-6 66 2 118t-4 112M780 520q8 58 0 116t4 112M808 518q-4 60 4 112t-6 114" stroke="#F3FBFC" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/></g>
<g class="puddle"><path d="M612 806q-6-30 58-38 90-18 178-2 66 8 62 36-6 32-96 38-86 12-146-2-52-10-56-32z" fill="#8CC5D0" opacity=".88"/><path d="M646 800q60-24 118-22M690 822q70 12 150-6" stroke="#E9F7F9" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse class="ring" cx="766" cy="790" rx="86" ry="15" fill="none" stroke="#F3FBFC" stroke-width="3.5"/><ellipse class="ring r2" cx="766" cy="790" rx="86" ry="15" fill="none" stroke="#F3FBFC" stroke-width="3.5"/><ellipse cx="766" cy="770" rx="70" ry="10" fill="#DDF1F4"/></g></g>
<g data-part="spill"><path d="M112 838q-14-26 34-30 30-16 74-6 60-8 78 18 14 28-40 34-36 14-80 6-58 4-66-22z" fill="#FFFDF6"/><path d="M112 838q8 26 66 22 44 8 80-6 34-4 42-20-6 32-46 36-36 12-78 6-60 2-64-38z" fill="#D8CDB4" opacity=".6"/><g transform="translate(-8 4) rotate(80 72 812)"><path d="M46 764h52l-7 80H53z" fill="#BFDDE1"/><path d="M52 812h41l-3 32H54z" fill="#FFFDF6"/><path d="M58 782l4 50" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="72" cy="764" rx="26" ry="7.5" fill="#E6F3F4" stroke="#8FBAC2" stroke-width="3"/></g>
<g data-part="plate"><path d="M262 772l44-14 12 26-36 12z" fill="#FBF3E2"/><path d="M262 772l44-14" stroke="#3F7CC4" stroke-width="5"/><path d="M328 762l30 4-8 26-22-4z" fill="#FBF3E2"/><path d="M328 762l30 4" stroke="#3F7CC4" stroke-width="5"/><path d="M316 806l34 2-14 20z" fill="#F1E5CC"/><path d="M236 786l18 2-6 14z" fill="#F1E5CC"/></g></g>
<g data-part="dog"><ellipse cx="1004" cy="814" rx="96" ry="13" fill="#8A6A3C" opacity=".32"/>
<g class="wag"><path d="M944 742C908 738 890 706 898 670" fill="none" stroke="#D39A55" stroke-width="22" stroke-linecap="round"/><path d="M899 694Q895 680 898 668" fill="none" stroke="#F8E4C0" stroke-width="20" stroke-linecap="round"/></g>
<path d="M976 650Q944 622 942 572M1044 650Q1082 622 1084 572" stroke="#DBA35F" stroke-width="31" stroke-linecap="round" fill="none"/><path d="M976 650Q944 622 942 584" stroke="#B97D3E" stroke-width="10" stroke-linecap="round" fill="none" opacity=".5" transform="translate(-9 4)"/>
<path d="M960 808C926 780 926 702 950 648 962 606 1058 606 1070 648 1090 706 1082 780 1050 808Z" fill="#DBA35F"/><path d="M960 808C926 780 926 702 950 648 956 632 966 622 980 617 958 684 962 762 984 808Z" fill="#B97D3E" opacity=".7"/>
<path d="M972 640C964 580 976 545 1010 545S1056 580 1050 640Z" fill="#DBA35F"/>
<path d="M932 808q-4-22 16-24h26q12 0 12 14v10zM1024 808v-10q0-14 12-14h26q18 2 14 24z" fill="#E7B473"/><path d="M943 808v-9M955 808v-9M1050 808v-9M1062 808v-9" stroke="#B97D3E" stroke-width="3" stroke-linecap="round"/>
<path d="M922 562q0-15 19-15t19 15v5h-38zM1066 562q0-15 19-15t19 15v5h-38z" fill="#F8E4C0"/><path d="M935 566v-8M946 566v-8M1079 566v-8M1090 566v-8" stroke="#C9A468" stroke-width="2.6" stroke-linecap="round"/>
<g class="dog-head" transform="rotate(-13 1010 540)"><path d="M966 508C962 470 986 446 1016 448 1040 450 1052 464 1058 482 1078 484 1098 492 1100 506 1100 522 1078 530 1056 530 1046 552 1026 562 1006 560 984 556 968 536 966 508Z" fill="#DBA35F"/>
<path d="M1050 484C1078 484 1099 492 1100 506 1100 522 1078 531 1054 530 1042 524 1036 498 1050 484Z" fill="#F8E4C0"/><path d="M1090 489q17 2 14 15-11 5-20-3z" fill="#2B2320"/><path d="M1094 516q-16 10-36 5" stroke="#5B3420" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M1066 523q4 21 14 17 8-3 4-20z" fill="#E2705F"/>
<circle cx="1042" cy="483" r="5.8" fill="#2B2320"/><circle cx="1044" cy="481" r="1.9" fill="#fff"/><path d="M1032 470q8-7 16-1" stroke="#8F5A2E" stroke-width="3" fill="none" stroke-linecap="round"/>
<path class="ear" d="M1002 456C974 450 954 474 956 508 958 534 972 542 986 530 1000 516 1012 484 1002 456Z" fill="#A9692F"/></g>
<path d="M969 582Q1010 604 1051 582L1051 596Q1010 620 969 597Z" fill="#C23B2B"/><circle cx="1010" cy="614" r="9.5" fill="#E9B768"/></g>

<g data-part="child1"><ellipse cx="620" cy="812" rx="104" ry="12" fill="#8A6A3C" opacity=".32"/>
<g class="wobble">
<path d="M592 596L584 780M650 596L662 780" stroke="#8F5A2E" stroke-width="11" stroke-linecap="round"/><path d="M590 712H656" stroke="#8F5A2E" stroke-width="8"/>
<path d="M572 596L546 804M672 596L702 804" stroke="#C48A52" stroke-width="15" stroke-linecap="round"/><path d="M558 700H686" stroke="#C48A52" stroke-width="11" stroke-linecap="round"/><path d="M552 582q0-8 8-8h126q8 0 8 8v8q0 10-10 10H562q-10 0-10-10z" fill="#D9A066"/><path d="M552 590q0 10 10 10h122q10 0 10-10v-3H552z" fill="#A8703C"/>
<!-- legs -->
<path d="M607 500L603 552" stroke="#E2A778" stroke-width="22" stroke-linecap="round"/><path d="M648 500L656 546" stroke="#E2A778" stroke-width="22" stroke-linecap="round"/><path d="M604 540L603 556" stroke="#FBF3E2" stroke-width="23"/><path d="M655 536L658 551" stroke="#FBF3E2" stroke-width="23"/>
<path d="M614 552q4 22-2 24h-42q-8-1-4-10 6-9 24-14z" fill="#C23B2B"/><path d="M566 570h48v6h-48z" fill="#FFFDF6"/><path d="M670 546q10 20 4 27l-10 5h-32q-9-1-5-10 6-9 21-16z" fill="#C23B2B"/><path d="M628 571l38 1 10-6-2 8-10 5h-32z" fill="#FFFDF6"/>
<path d="M588 428H664L676 508Q656 516 636 510L628 474 622 510Q602 516 584 508Z" fill="#34566E"/><path d="M588 428H606L600 512Q592 512 584 508Z" fill="#284556"/>
<!-- far arm, out for balance -->
<path d="M654 366Q690 384 702 410" stroke="#E9B44C" stroke-width="29" stroke-linecap="round" fill="none"/><path d="M702 410Q724 400 734 376" stroke="#E2A778" stroke-width="19" stroke-linecap="round" fill="none"/><g stroke="#E2A778" stroke-width="7.5" stroke-linecap="round"><path d="M734 374l-5-17M737 373l3-19M741 375l11-15M743 380l16-6"/></g><circle cx="737" cy="378" r="11.5" fill="#E2A778"/>
<!-- torso -->
<clipPath id="vx-shirt"><path d="M580 366C590 342 650 342 664 366L668 438Q628 450 586 438Z"/></clipPath><path d="M580 366C590 342 650 342 664 366L668 438Q628 450 586 438Z" fill="#E9B44C"/><g clip-path="url(#vx-shirt)"><path d="M570 376q50 14 108 0M570 398q50 14 108 0M570 420q50 14 108 0" stroke="#FFF6DF" stroke-width="8" fill="none"/><path d="M570 340h32q-10 50-2 106h-30z" fill="#9C6A17" opacity=".28"/><path d="M656 350q8 40 6 96h12V350z" fill="#FFF3C9" opacity=".55"/></g>
<path d="M610 330L612 356" stroke="#CF9063" stroke-width="22" stroke-linecap="round"/>
<!-- head, looking up-left -->
<g class="boy-head" transform="translate(16 -4) rotate(-10 606 296)"><circle cx="606" cy="294" r="43" fill="#E2A778"/><path d="M563 296q-10 4-6 11 4 5 11 2z" fill="#E2A778"/><ellipse cx="640" cy="300" rx="9" ry="12" fill="#E2A778"/><path d="M637 296q6 3 2 10" stroke="#B9774A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M572 268C574 238 614 236 634 248 656 262 658 292 646 318 640 306 638 296 632 288 630 280 628 276 622 270 606 278 590 272 572 268Z" fill="#4A3226"/><path d="M604 246q-2-15 12-20-2 9 8 19z" fill="#4A3226"/>
<ellipse cx="577" cy="290" rx="5" ry="7" fill="#2B2320"/><ellipse cx="601" cy="289" rx="5" ry="7" fill="#2B2320"/><circle cx="575.5" cy="287" r="2" fill="#fff"/><circle cx="599.5" cy="286" r="2" fill="#fff"/><path d="M568 276q6-6 13-3M594 274q8-6 15-1" stroke="#4A3226" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="609" cy="305" r="8" fill="#E57F62" opacity=".45"/>
<path d="M572 311q12 9 26 1" stroke="#7E3B26" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M590 314q12-3 11 5-3 8-10 3z" fill="#E2705F"/></g>
<!-- near arm into the jar -->
<path d="M590 372Q560 354 548 326" stroke="#C08A2A" stroke-width="35" stroke-linecap="round" fill="none"/><path d="M590 372Q560 354 548 326" stroke="#F0BE5A" stroke-width="31" stroke-linecap="round" fill="none"/>
<path d="M546 322Q530 298 520 274" stroke="#C98A5C" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M545 322Q529 298 519 274" stroke="#E2A778" stroke-width="18" stroke-linecap="round" fill="none"/>
<g transform="translate(503 246) rotate(-20)"><circle r="18" fill="#C98B4E"/><path d="M-15 9A18 18 0 0 0 15 9A22 22 0 0 1 -15 9Z" fill="#A5672F" opacity=".55"/><circle cx="-6" cy="-6" r="3.2" fill="#5B3420"/><circle cx="7" cy="-7" r="2.8" fill="#5B3420"/><circle cx="-8" cy="5" r="2.6" fill="#5B3420"/></g><circle cx="517" cy="264" r="13" fill="#E2A778"/><g stroke="#E2A778" stroke-width="7.5" stroke-linecap="round" fill="none"><path d="M511 257q-9-6-15-5M510 264q-9-1-14 3M520 254q3-9-2-16"/></g></g></g>

<g class="cookie-fall"><g transform="translate(456 432) rotate(18)"><circle r="21" fill="#C98B4E"/><path d="M-18 10A21 21 0 0 0 18 10A26 26 0 0 1 -18 10Z" fill="#A5672F" opacity=".55"/><circle cx="-7" cy="-6" r="3.6" fill="#5B3420"/><circle cx="8" cy="-3" r="3.8" fill="#5B3420"/><circle cx="-1" cy="8" r="3.4" fill="#5B3420"/><circle cx="2" cy="-13" r="2.6" fill="#5B3420"/></g><path d="M440 402l-3-15M456 398v-18M472 402l3-15" stroke="#8A6A3C" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>
<g data-part="child2"><ellipse cx="458" cy="862" rx="78" ry="12" fill="#8A6A3C" opacity=".34"/>
<path d="M438 772L434 836M478 772L484 832" stroke="#94603E" stroke-width="22" stroke-linecap="round"/><path d="M435 818L434 838M483 812L484 834" stroke="#FBF3E2" stroke-width="23"/><path d="M446 836q3 20-3 24h-36q-9-2-4-11 7-9 22-14zM473 832q-3 20 2 26h36q9-2 5-11-7-9-22-14z" fill="#3F7C8C"/>
<!-- arms behind the head -->
<path d="M430 686Q396 660 394 616" stroke="#FBF3E2" stroke-width="28" stroke-linecap="round" fill="none"/><path d="M488 686Q522 660 524 614" stroke="#FBF3E2" stroke-width="28" stroke-linecap="round" fill="none"/><path d="M394 612Q396 560 418 514" stroke="#94603E" stroke-width="19" stroke-linecap="round" fill="none"/><path d="M524 610Q522 558 500 512" stroke="#94603E" stroke-width="19" stroke-linecap="round" fill="none"/>
<g fill="#94603E" stroke="#94603E" stroke-linecap="round" stroke-width="7.5"><circle cx="421" cy="506" r="12" stroke="none"/><path d="M412 500l-7-15M418 495l-2-18M425 495l4-17M431 501l12-9" fill="none"/><circle cx="497" cy="504" r="12" stroke="none"/><path d="M506 498l7-15M500 493l2-18M493 493l-4-17M487 499l-12-9" fill="none"/></g>
<!-- dress -->
<path d="M424 688Q458 664 494 688L522 778Q458 800 396 778Z" fill="#D9694A"/><path d="M424 688Q432 680 442 677L426 786Q410 783 396 778Z" fill="#A9452C" opacity=".55"/><path d="M432 684Q458 670 486 684L480 716H438Z" fill="#FBF3E2"/><path d="M436 680L442 716M482 680L476 716" stroke="#D9694A" stroke-width="10"/><path d="M438 712H480V742Q459 750 438 742Z" fill="#E27D5E"/><circle cx="443" cy="718" r="4" fill="#E9B768"/><circle cx="475" cy="718" r="4" fill="#E9B768"/>
<path d="M458 650V676" stroke="#7E4E31" stroke-width="22" stroke-linecap="round"/>
<!-- head tilted back -->
<circle cx="420" cy="588" r="23" fill="#2E211C"/><circle cx="498" cy="586" r="23" fill="#2E211C"/><circle cx="430" cy="600" r="6" fill="#E9B768"/><circle cx="488" cy="598" r="6" fill="#E9B768"/><circle cx="459" cy="618" r="44" fill="#2E211C"/><path d="M418 626C416 594 434 584 459 584S502 594 500 626C498 652 480 664 459 664S420 652 418 626Z" fill="#94603E"/><path d="M422 604Q428 584 459 583T496 604Q480 590 459 590T422 604Z" fill="#2E211C"/>
<ellipse cx="443" cy="614" rx="8" ry="8.5" fill="#FFFDF6"/><ellipse cx="475" cy="614" rx="8" ry="8.5" fill="#FFFDF6"/><circle cx="443.5" cy="610.5" r="5" fill="#2B2320"/><circle cx="474.5" cy="610.5" r="5" fill="#2B2320"/><circle cx="445" cy="608.5" r="1.7" fill="#fff"/><circle cx="476" cy="608.5" r="1.7" fill="#fff"/><path d="M432 599q8-8 18-5M468 594q10-3 18 5" stroke="#2E211C" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M455 623q4 4 8 0" stroke="#6B3F25" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<path d="M441 632Q459 640 477 632 475 653 459 653T441 632Z" fill="#5B2018"/><path d="M446 634.5Q459 639 472 634.5L471 639Q459 643 447 639Z" fill="#fff"/><path d="M449 649q10-7 20 0-10 6-20 0z" fill="#E2705F"/><circle cx="431" cy="629" r="7" fill="#D9694A" opacity=".5"/><circle cx="487" cy="629" r="7" fill="#D9694A" opacity=".5"/></g>
</svg>
```
