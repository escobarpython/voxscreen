/** The five things the spoken example mentions, in the order it mentions them. */
export const MARKET_PARTS = ["stand", "guitarist", "girl", "bicycle", "pigeons"] as const;
export type MarketPart = (typeof MARKET_PARTS)[number];

/*
 * Drawn like the kitchen of the test: flat colours, one darker tint for shade, round limbs, hands with fingers, eyes with a glint.
 * Until an element is mentioned it is an outline of one weight; its shading only comes with the colour.
 */
type Vars = React.CSSProperties;
/** The outline is this wide in the drawing's units. The stylesheet uses the same number. */
const OUTLINE = 2.5;

/** A shape that is filled in colour, or drawn as an outline while nobody has mentioned it. */
function S({ d, fill }: { d: string; fill: string }) {
  return <path className="shape" d={d} style={{ "--tone": fill } as Vars} />;
}
/** A round shape. */
function O({ cx, cy, r, ry, fill }: { cx: number; cy: number; r: number; ry?: number; fill: string }) {
  return <ellipse className="shape" cx={cx} cy={cy} rx={r} ry={ry ?? r} style={{ "--tone": fill } as Vars} />;
}
/** A line: spokes, brows, smiles. In the outline version it is never heavier than the outline. */
function L({ d, tone, w = 3 }: { d: string; tone: string; w?: number }) {
  return <path className="line" d={d} style={{ "--tone": tone, "--w": `${w}px` } as Vars} />;
}
/** A pupil: solid in both versions, so that a face always looks back. */
function Dot({ cx, cy, r, ry }: { cx: number; cy: number; r: number; ry?: number }) {
  return <ellipse className="dot" cx={cx} cy={cy} rx={r} ry={ry ?? r} />;
}
/** Shade, light and small marks. They belong to the colour and are absent from the outline. */
function Tint({ d, fill, line, w = 2.5, o = 1 }: { d: string; fill?: string; line?: string; w?: number; o?: number }) {
  return <path className="tint" d={d} fill={fill ?? "none"} stroke={line} strokeWidth={line && w} style={{ "--o": o } as Vars} />;
}
/** Thick rounded strokes that read as one form: an arm with its hand and fingers, a bicycle frame. Hollow in the outline version. */
function Limb({ d, tone, edge = tone }: { d: [path: string, width: number][]; tone: string; edge?: string }) {
  return (
    <g className="limb" style={{ "--tone": tone, "--edge": edge } as Vars}>
      {d.map(([path, w]) => <path key={path} className="limb-edge" d={path} strokeWidth={w} />)}
      {d.map(([path, w]) => <path key={path} className="limb-core" d={path} strokeWidth={w - 2 * OUTLINE} />)}
    </g>
  );
}
/** A round end inside a limb: a palm. */
const palm = (x: number, y: number, r: number): [string, number] => [`M${x} ${y}h.01`, r * 2];
/** The patch of ground in the shade of something. */
const shadow = (cx: number, cy: number, rx: number, ry: number) => <Tint d={`M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`} fill="#8A6A3C" o={0.3} />;

const SKIN = "#E2A778", SKIN_SHADE = "#C98A5C", BROWN = "#94603E", BROWN_SHADE = "#7E4E31", HAIR = "#4A3226", CREAM = "#FBF3E2", GREEN = "#2F6B57", GREEN_SHADE = "#255646";
const WOOD = "#C48A52", WOOD_LIGHT = "#D9A066", WOOD_SHADE = "#8F5A2E", RUST = "#C86432", SHIRT = "#D9694A", SHIRT_SHADE = "#A9452C", RED = "#C23B2B", GOLD = "#E9B44C", BLUE = "#34566E", BLUE_SHADE = "#284556", TEAL = "#3F7C8C", IRON = "#3B4D46";

function Stand() {
  const x = (i: number) => 470 + i * 46;
  const stripe = (i: number) => `M${x(i)} 150H${x(i + 1)}V196Q${x(i) + 23} 222 ${x(i)} 196Z`;
  const roof = (i: number) => `M${496 + i * 38.6} 92H${534.6 + i * 38.6}L${x(i + 1)} 152H${x(i)}Z`;
  /** Fruit with a stalk, a shaded underside and a glint. */
  const fruit = (cx: number, cy: number, fill: string, shade: string, leaf = false) => (
    <g key={`${cx} ${cy}`}>
      <O cx={cx} cy={cy} r={17} fill={fill} />
      <Tint d={`M${cx - 16} ${cy + 5}A17 17 0 0 0 ${cx + 16} ${cy + 5}A24 24 0 0 1 ${cx - 16} ${cy + 5}Z`} fill={shade} o={0.55} />
      <Tint d={`M${cx - 9} ${cy - 4}q2-6 7-7`} line="#FFF6DF" w={3} o={0.6} />
      <L d={`M${cx + 1} ${cy - 13}q0-5 3-8`} tone="#5B3420" />
      {leaf && <S d={`M${cx + 4} ${cy - 18}q7-7 14-2-5 7-14 2Z`} fill="#4E8A57" />}
    </g>
  );
  const row = (from: number, n: number, y: number, fill: string, shade: string, leaf?: boolean) => Array.from({ length: n }, (_, i) => fruit(from + i * 30, y, fill, shade, leaf));
  const crate = (l: number, r: number) => (
    <>
      <S d={`M${l} 362H${r}L${r - 6} 402H${l + 6}Z`} fill={WOOD} />
      <L d={`M${l + 3} 382H${r - 3}`} tone={WOOD_SHADE} w={2.5} />
      <Tint d={`M${l} 362H${r}L${r - 1} 368H${l + 1}Z`} fill="#E3B27C" />
      <Tint d={`M${l + 10} 374h.01M${l + 12} 392h.01M${r - 10} 374h.01M${r - 12} 392h.01`} line="#5B3420" w={3.5} />
    </>
  );
  return (
    <>
      {shadow(661, 508, 194, 11)}
      <S d="M486 190H501V500H486ZM821 190H836V500H821Z" fill={WOOD_SHADE} />
      <Tint d="M486 190H491V400H486ZM821 190H826V400H821Z" fill="#5B3420" o={0.4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <S d={roof(i)} fill={i % 2 ? CREAM : RUST} />
          <S d={stripe(i)} fill={i % 2 ? "#F1E5CC" : "#B8543A"} />
        </g>
      ))}
      <Tint d="M470 150H838V158H470Z" fill="#5B3420" o={0.22} />
      {/* bananas on a hook */}
      <L d="M561 214V240" tone={WOOD_SHADE} w={4} />
      <S d="M556 240Q530 254 530 286 530 296 537 295 544 293 543 284 545 264 564 250Z" fill="#E0A932" />
      <S d="M566 240Q592 254 592 286 592 296 585 295 578 293 579 284 577 264 558 250Z" fill="#E0A932" />
      <S d="M553 242Q546 270 554 298 558 306 564 302 570 298 567 290 562 268 569 242Z" fill="#F2C54B" />
      <Tint d="M559 250Q554 272 560 294" line="#C08A2A" o={0.7} />
      <S d="M552 236Q561 230 570 236L568 246H554Z" fill="#7A5A2A" />
      {row(526, 4, 350, RED, "#7E2419")}
      {row(641, 3, 350, "#E78A34", "#A9541C")}
      {row(738, 3, 350, "#7FA84B", "#4C7034")}
      {row(541, 3, 326, "#D9572F", "#8E2F1B", true)}
      {row(656, 2, 326, "#F2B53C", "#B9782A", true)}
      {row(753, 2, 326, "#97BB62", "#5F8740", true)}
      {crate(500, 618)}
      {crate(620, 718)}
      {crate(720, 822)}
      <S d="M486 424H836V506H486Z" fill={GREEN} />
      <Tint d="M486 424H836V434H486ZM486 434H506V506H486Z" fill="#173D31" o={0.4} />
      <S d="M524 442H592V492H524ZM622 442H700V492H622ZM730 442H810V492H730Z" fill="#3B7D66" />
      <Tint d="M524 492V442H592M622 492V442H700M730 492V442H810" line={GREEN_SHADE} />
      <S d="M474 400H848V424H474Z" fill={WOOD_LIGHT} />
      <Tint d="M474 416H848V424H474Z" fill="#A8703C" />
      <Tint d="M500 408h60M604 407h84M730 408h70" line="#B97F48" o={0.7} />
    </>
  );
}

function Guitarist() {
  return (
    <g transform="translate(-8 0)">
      {shadow(344, 542, 92, 10)}
      {/* stool */}
      <Limb d={[["M331 456L328 530", 10], ["M357 456L360 530", 10], ["M328 502H360", 8]]} tone={WOOD_SHADE} />
      <Limb d={[["M304 456L290 538", 12], ["M376 456L390 538", 12]]} tone={WOOD} />
      <S d="M288 446H392Q396 462 384 462H296Q284 462 288 446Z" fill={WOOD_LIGHT} />
      {/* legs, socks and shoes */}
      <S d="M283 516H319V530H283ZM371 516H407V530H371Z" fill={CREAM} />
      <S d="M318 524Q323 540 316 544H270Q261 543 265 533 271 526 286 524ZM372 524Q367 540 374 544H420Q429 543 425 533 419 526 404 524Z" fill={IRON} />
      <Tint d="M264 538H319L316 544H270Q264 543 264 538ZM371 538H426Q426 543 420 544H374Z" fill="#E6E1D6" />
      <Tint d="M296 527l10 2M294 531l10 2M394 527l-10 2M396 531l-10 2" line="#8FA39A" w={2} />
      <S d="M336 428Q386 424 404 446 415 462 412 488L409 518H370L369 488Q364 470 342 467L332 440Z" fill={BLUE_SHADE} />
      <S d="M350 428Q300 424 280 446 269 462 274 488L279 518H320L319 488Q324 470 344 467 356 456 356 430Z" fill={BLUE} />
      <Tint d="M279 510H320L320 518H279ZM370 510H410L409 518H370Z" fill="#4B7390" />
      <Tint d="M300 460q12 4 18 14M292 470q8 6 10 16M386 462q-10 4-15 14" line="#1D3546" o={0.6} />
      {/* shirt */}
      <S d="M298 338Q310 318 340 318T382 338L390 446Q340 458 290 446Z" fill={SHIRT} />
      <Tint d="M298 338Q304 326 318 321 306 380 314 451 300 449 290 446Z" fill={SHIRT_SHADE} o={0.5} />
      <Tint d="M374 372q-10 10-24 12M380 400q-12 10-30 10M384 424q-14 8-30 8" line={SHIRT_SHADE} o={0.7} />
      <Limb d={[["M340 292V318", 24]]} tone={BROWN_SHADE} />
      <S d="M324 314Q328 326 340 332L328 344 314 322ZM356 314Q352 326 340 332L352 344 366 322Z" fill="#F0E3C8" />
      {/* head */}
      <g transform="rotate(4 340 300)">
        <O cx={304} cy={266} r={8} ry={10} fill={BROWN} />
        <O cx={376} cy={266} r={8} ry={10} fill={BROWN} />
        <O cx={340} cy={262} r={36} ry={38} fill={BROWN} />
        <S d="M304 240Q300 258 305 274 313 270 313 258L315 240ZM376 240Q380 258 375 274 367 270 367 258L365 240Z" fill="#E6E1D6" />
        <Tint d="M319 273a8 6 0 1 0 .1 0ZM361 273a8 6 0 1 0 .1 0Z" fill="#D9694A" o={0.45} />
        <S d="M305 268Q303 314 340 316 377 314 375 268 370 280 357 280 348 276 340 280 332 276 323 280 310 280 305 268Z" fill="#E6E1D6" />
        <Tint d="M305 268Q303 314 340 316 322 308 317 281 309 279 305 268Z" fill="#B9B2A6" o={0.6} />
        <S d="M328 290Q340 294 352 290 350 302 340 302T328 290Z" fill="#5B2018" />
        <Tint d="M331 291.5Q340 295 349 291.5L348 295Q340 298 332 295Z" fill="#fff" />
        <S d="M340 281Q330 274 316 287 328 294 340 288 352 294 364 287 350 274 340 281Z" fill="#F6F2E8" />
        <L d="M334 270q-2 7 6 7t6-7" tone="#6B3F25" />
        <Dot cx={326} cy={261} r={4.2} ry={5.6} />
        <Dot cx={354} cy={261} r={4.2} ry={5.6} />
        <Tint d="M325 259h.01M353 259h.01" line="#fff" w={3.2} />
        <L d="M318 251q7-5 14-1M348 250q7-4 14 1" tone="#E6E1D6" w={4} />
        <S d="M309 238Q306 200 325 197 340 204 355 197 374 200 371 238 340 248 309 238Z" fill="#E3CB9C" />
        <Tint d="M309 238Q306 200 325 197 316 212 321 242Z" fill="#A87843" o={0.35} />
        <S d="M308 224Q340 234 372 224L371 236Q340 244 309 236Z" fill={RUST} />
        <S d="M282 240Q340 226 398 240 402 250 390 250 340 236 290 250 278 250 282 240Z" fill="#D2B27A" />
        <Tint d="M282 240q-2 9 8 10 50-14 100 0 8 0 9-7-58-13-117-3Z" fill="#A87843" o={0.45} />
      </g>
      {/* far arm: up to the neck of the guitar */}
      <Limb d={[["M372 342Q400 364 411 402", 27]]} tone={SHIRT} edge={SHIRT_SHADE} />
      <Limb d={[["M409 401L394 372", 17]]} tone={BROWN} edge={BROWN_SHADE} />
      <Limb d={[["M401 408L420 398", 11]]} tone="#E27D5E" edge={SHIRT_SHADE} />
      {/* guitar, lying along its own axis */}
      <g transform="translate(304 402) rotate(-30) scale(.92)">
        <Limb d={[palm(102, 14, 12), ["M92 4L88-12", 9]]} tone={BROWN} />
        <Tint d="M-74 6C-72 42-40 52-20 42-8 36-2 34 8 37 32 42 48 26 48 4Z" fill={WOOD_SHADE} />
        <S d="M-76 0C-76-36-44-48-22-37-8-30-4-28 6-31 28-37 46-24 46 0S28 37 6 31C-4 28-8 30-22 37-44 48-76 36-76 0Z" fill="#D29A64" />
        <Tint d="M-70 0C-70-31-42-42-22-31-9-24-4-22 7-25 25-30 40-19 40 0S25 30 7 25C-4 22-9 24-22 31-42 42-70 31-70 0Z" line="#A8703C" w={2} />
        <Tint d="M-70 0C-70-31-42-42-22-31-40-20-44 14-30 34-52 38-70 24-70 0Z" fill="#A8703C" o={0.28} />
        <O cx={14} cy={0} r={12} fill="#5B3420" />
        <S d="M-48-13H-41V13H-48Z" fill="#5B3420" />
        <S d="M24-6H136V6H24Z" fill="#5B3420" />
        <L d="M62-6V6M78-6V6M116-6V6M128-6V6" tone={WOOD_LIGHT} w={2} />
        <S d="M134-7L142-11H166Q170 0 166 11H142L134 7Z" fill={WOOD_SHADE} />
        <Tint d="M-44-3H150M-44 0H156M-44 3H150" line={CREAM} w={1.1} o={0.9} />
        <L d="M146-12V-17M158-12V-17M146 12V17M158 12V17" tone="#D9BE8F" w={4.5} />
        <Limb d={[["M91 13L90-4", 8.5], ["M99 14L98-5", 8.5], ["M107 14L106-5", 8.5], ["M114 13L113-3", 8]]} tone={BROWN} />
        <Tint d="M95 10V-3M103 11V-4M110.5 11V-3" line="#6B3F25" w={1.6} />
      </g>
      {/* near arm: over the body, strumming */}
      <Limb d={[["M260 390Q276 396 292 397", 17], palm(296, 397, 10), ["M298 392L309 390", 7.5], ["M302 397L314 399", 7.5], ["M301 402L312 406", 7.5], ["M297 404L306 411", 7.5]]} tone={BROWN} edge={BROWN_SHADE} />
      <Limb d={[["M306 342Q268 352 258 386", 29]]} tone="#E27D5E" edge={SHIRT_SHADE} />
      <Limb d={[["M270 382Q276 392 270 403", 10]]} tone="#E27D5E" edge={SHIRT_SHADE} />
      <Tint d="M262 364q8 2 14-3M270 356q7 1 11-4" line={SHIRT_SHADE} o={0.8} />
    </g>
  );
}

function Girl() {
  return (
    <>
      <g transform="translate(14 0)">{shadow(464, 575, 52, 8)}</g>
      {/* balloon */}
      <L d="M432 156Q452 268 429 374" tone={WOOD_SHADE} w={2.5} />
      <S d="M432 142L421 158Q432 163 443 158Z" fill={SHIRT_SHADE} />
      <S d="M432 20C470 20 488 48 486 78 484 112 456 140 432 146 408 140 380 112 378 78 376 48 394 20 432 20Z" fill={RED} />
      <Tint d="M468 34C482 46 487 62 486 78 484 112 456 140 432 146 420 143 407 135 397 124 440 128 476 92 468 34Z" fill="#7E2419" o={0.35} />
      <Tint d="M396 70Q398 48 414 40" line="#F6CDB8" w={7} />
      <Tint d="M395 85h.01" line="#F6CDB8" w={7} />
      <g transform="translate(14 0)">
        {/* legs, socks and shoes */}
        <Limb d={[["M452 508V556", 17], ["M477 508V556", 17]]} tone={SKIN} />
        <S d="M442 544H462V562H442ZM467 544H487V562H467Z" fill={CREAM} />
        <S d="M461 558Q465 572 460 575H431Q423 574 427 566 432 560 444 558ZM468 558Q464 572 469 575H498Q506 574 502 566 497 560 485 558Z" fill={RED} />
        <Tint d="M426 570H463L460 575H431Q426 574 426 570ZM466 570H503Q503 574 498 575H469Z" fill="#FFFDF6" />
        {/* arm at her side */}
        <Limb d={[["M485 438Q511 450 514 474", 15], palm(515, 479, 8), ["M511 482L510 492", 6.5], ["M515 483L516 495", 6.5], ["M519 481L522 491", 6.5], ["M510 477L505 484", 6.5]]} tone={SKIN} />
        {/* dress */}
        <S d="M445 428Q464 416 483 428L508 514Q464 532 420 514Z" fill={GOLD} />
        <Tint d="M445 428Q450 424 456 422 442 470 444 521 430 518 420 514Z" fill="#9C6A17" o={0.32} />
        <Tint d="M463 474Q460 498 462 522M482 470Q488 494 489 518" line="#B9862A" o={0.8} />
        <Tint d="M423 504Q464 521 505 504L508 514Q464 532 420 514Z" fill={CREAM} />
        <S d="M436 459Q464 468 492 459L495 469Q464 479 433 469Z" fill={RUST} />
        <Limb d={[["M464 412V424", 15]]} tone={SKIN_SHADE} />
        <S d="M447 426Q455 420 459 420 464 430 469 420 474 420 482 426 476 438 464 432 452 438 447 426Z" fill={CREAM} />
        {/* raised arm, the string closed in her fist */}
        <Limb d={[["M446 438Q424 430 419 408L415 384", 15], palm(415, 374, 9.5), palm(410, 368, 4), palm(408.5, 374, 4), palm(410, 380, 4), ["M418 368L421 361", 7]]} tone={SKIN} />
        <Limb d={[["M448 436Q441 435 436 430", 23]]} tone="#F0BE5A" edge="#C08A2A" />
        <Limb d={[["M484 436Q490 439 494 445", 22]]} tone="#F0BE5A" edge="#C08A2A" />
        <L d="M408 371H415M408 377H415" tone={SKIN_SHADE} w={2} />
        {/* head */}
        <O cx={427} cy={394} r={14} ry={16} fill={HAIR} />
        <O cx={501} cy={394} r={14} ry={16} fill={HAIR} />
        <O cx={464} cy={384} r={36} fill={HAIR} />
        <S d="M428.5 385C430 366 446 356 464 356S498 366 499.5 385C494 412 480 421 464 421S434 412 432 392Z" fill={SKIN} />
        <S d="M428.5 386Q428 348 464 348T499.5 386Q494 370 479 364 460 376 428.5 386Z" fill={HAIR} />
        <Tint d="M444 402a6 5 0 1 0 .1 0ZM484 402a6 5 0 1 0 .1 0Z" fill="#E57F62" o={0.5} />
        <O cx={451} cy={392} r={6.4} ry={7} fill="#FFFDF6" />
        <O cx={477} cy={392} r={6.4} ry={7} fill="#FFFDF6" />
        <Dot cx={450} cy={390.5} r={4} ry={4.4} />
        <Dot cx={476} cy={390.5} r={4} ry={4.4} />
        <Tint d="M449 388.5h.01M475 388.5h.01" line="#fff" w={2.8} />
        <L d="M444 382q5-4 12-2M473 379q7-3 12 2" tone={HAIR} />
        <L d="M461 400q3 3 6 0" tone="#B9774A" w={2.5} />
        <S d="M450 406Q464 411 478 406 476 417 464 417T450 406Z" fill="#5B2018" />
        <Tint d="M453 407.5Q464 411.5 475 407.5L474 410.5Q464 413.5 454 410.5Z" fill="#fff" />
      </g>
    </>
  );
}

function Bicycle() {
  const wheel = (cx: number) => (
    <>
      <L d={`M${cx} 466V554M${cx - 44} 510H${cx + 44}M${cx - 31} 479L${cx + 31} 541M${cx + 31} 479L${cx - 31} 541`} tone="#8FA39A" w={2} />
      <Limb d={[[`M${cx - 48} 510A48 48 0 1 0 ${cx + 48} 510A48 48 0 1 0 ${cx - 48} 510Z`, 10]]} tone={IRON} />
      <Tint d={`M${cx - 42} 510A42 42 0 1 0 ${cx + 42} 510A42 42 0 1 0 ${cx - 42} 510Z`} line="#C9D2CC" />
    </>
  );
  return (
    <g transform="translate(-6 0)">
      {shadow(139, 562, 132, 9)}
      {wheel(66)}
      {wheel(212)}
      {/* saddle post, fork and handlebar */}
      <Limb d={[["M104 440L97 420", 8], ["M183 424L177 404H200", 8]]} tone="#8FA39A" />
      <Limb d={[["M66 510L104 440H187", 11], ["M66 510L136 512L104 440", 11], ["M136 512L187 440", 11], ["M212 510L183 424", 11]]} tone={TEAL} />
      <Tint d="M108 437H182M184 430L188 442" line="#7FB2BD" w={2.5} />
      <Tint d="M66 505L136 505M66 516L136 520" line={IRON} w={2} />
      <O cx={66} cy={510} r={3.2} fill="#C9D2CC" />
      <O cx={212} cy={510} r={3.2} fill="#C9D2CC" />
      <Limb d={[["M192 404H206", 11]]} tone={WOOD_SHADE} />
      <S d="M72 408Q98 404 126 410 128 418 116 418 102 420 98 426 82 428 74 420 70 414 72 408Z" fill={WOOD_SHADE} />
      <Tint d="M74 418q12 6 24 5 6-6 18-6-2 3-6 3-8 1-12 6-16 2-24-8Z" fill="#5B3420" o={0.6} />
      {/* chain ring and pedals */}
      <Limb d={[["M136 512L150 532M144 533H158", 7], ["M136 512L122 492M114 491H128", 7]]} tone={IRON} />
      <O cx={136} cy={512} r={11} fill="#8FA39A" />
      <O cx={136} cy={512} r={4.5} fill={IRON} />
      {/* basket */}
      <S d="M197 420H249L241 458H205Z" fill={WOOD} />
      <L d="M200 433H246M203 446H243M214 424L217 457M232 424L229 457" tone={WOOD_SHADE} w={2.5} />
      <Limb d={[["M196 420H250", 8]]} tone={WOOD_LIGHT} />
    </g>
  );
}

function Pigeons() {
  const bird = (c: { body: string; shade: string; wing: string; bar: string; neck: string }) => (
    <>
      {shadow(2, 40, 44, 6)}
      <Limb d={[["M-4 22L-6 37M-6 37L4 39M-6 37L-15 39", 6]]} tone="#A9452C" />
      <Limb d={[["M12 22L13 37M13 37L23 39M13 37L4 39", 6]]} tone={SHIRT} />
      {/* tail, then body and head in one line */}
      <S d="M-34-8L-66 4Q-68 12-60 13L-28 14Z" fill={c.wing} />
      <Tint d="M-66 4Q-68 12-60 13L-52 13 -56 0Z" fill={c.bar} />
      <S d="M-42 2Q-22-14 2-18 18-22 22-36 26-52 42-52 58-51 58-35 58-28 54-20 56 8 36 20 14 32-12 24-32 18-42 2Z" fill={c.body} />
      <Tint d="M-42 2Q-32 18-12 24 14 32 36 20 48 13 52 0 34 16 8 14-20 14-42 2Z" fill={c.shade} o={0.6} />
      <Tint d="M20-31Q38-22 57-29 54-22 54-18 54-12 53-7 34-2 12-20 18-24 20-31Z" fill={c.neck} o={0.85} />
      <Tint d="M20-24q16 11 34 5" line="#7A5A86" w={3.5} o={0.7} />
      <S d="M-52 6Q-26-18 6-13 26-8 20 4 8 18-16 15-36 13-52 6Z" fill={c.wing} />
      <L d="M-22-5Q-14 4-18 14M-4-10Q6 0 0 13" tone={c.bar} w={5} />
      <S d="M56-40L71-33Q70-29 57-30Z" fill="#E9B768" />
      <Tint d="M55-41q6-1 7 4-4 2-6 1Z" fill="#fff" />
      <Dot cx={46} cy={-39} r={3.6} ry={4.2} />
      <Tint d="M45-41h.01" line="#fff" w={2.4} />
    </>
  );
  return (
    <>
      <g transform="translate(574 546)">{bird({ body: "#9FB0B5", shade: "#6E838A", wing: "#7D9299", bar: "#46585F", neck: "#3B7D66" })}</g>
      <g transform="translate(726 550) scale(-1 1)">{bird({ body: "#D8C7AE", shade: "#AE9777", wing: "#BFA585", bar: "#7E6248", neck: "#B8704F" })}</g>
    </>
  );
}

const DRAW = { stand: Stand, girl: Girl, guitarist: Guitarist, bicycle: Bicycle, pigeons: Pigeons } satisfies Record<MarketPart, () => React.ReactNode>;
/** Back to front. */
const LAYERS: MarketPart[] = ["stand", "guitarist", "bicycle", "girl", "pigeons"];

/**
 * The edge each name hangs from, in the 880 x 600 drawing: the top of the awning, the hat and the handlebar, the left of the balloon,
 * the ground under the pigeons. The stylesheet adds the gap in pixels, so the names stay clear of the drawing at every size.
 */
const LABEL_AT: Record<MarketPart, [x: number, y: number]> = {
  stand: [674, 92],
  guitarist: [276, 196],
  girl: [377, 48],
  bicycle: [125, 397],
  pigeons: [652, 596],
};

/**
 * The hero drawing: market day in a square. It is deliberately not the kitchen, so nobody sees the test picture early.
 * An element in `cited` is in colour and carries its name; the others are outlines.
 */
export default function MarketScene({ cited, labels, description, live = false }: { cited: readonly MarketPart[]; labels: Record<MarketPart, string>; description: string; live?: boolean }) {
  return (
    <figure className="market" data-live={live || undefined} role="img" aria-label={description}>
      <svg viewBox="0 0 880 600" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false">
        <g className="backdrop">
          <path className="town" d="M196 470V300H304V470ZM304 470V330H392V470ZM392 470V210H456V470ZM456 470V280H560V470ZM560 470V320H680V470ZM680 470V250H790V470ZM790 470V310H900V470Z" />
          <path className="town-roofs" d="M186 304L250 252 314 304ZM300 334L312 308H384L396 334ZM384 214L424 148 464 214ZM452 284V272H564V284ZM550 324L620 268 690 324ZM674 254V242H796V254ZM780 314L845 260 910 314Z" />
          <path className="town-lines" d="M392 300H456M456 330H560M680 300H790" />
          <path className="town-openings" d="M214 322H240V358H214ZM258 322H284V358H258ZM214 386H240V422H214ZM324 356H346V390H324ZM356 356H378V390H356ZM410 276V244Q424 226 438 244V276ZM476 300H498V322H476ZM518 300H540V322H518ZM836 336H864V376H836Z" />
          <path className="ground" d="M-4000 470H5000V1600H-4000Z" />
          <path className="paving" d="M-560 520h70M-420 566h92M-250 508h60M-130 572h80M-60 530h34M300 584h64M372 566h30M640 590h40M770 566h56M850 524h60M960 576h80M1080 512h70M1200 560h90" />
        </g>
        {LAYERS.map((part) => {
          const Part = DRAW[part];
          return (
            <g key={part} data-part={part} data-cited={cited.includes(part) || undefined}>
              <Part />
            </g>
          );
        })}
      </svg>
      {cited.map((part) => (
        <span key={part} className="scene-label" data-for={part} style={{ left: `${LABEL_AT[part][0] / 8.8}%`, top: `${LABEL_AT[part][1] / 6}%` }}>
          {labels[part]}
        </span>
      ))}
    </figure>
  );
}
