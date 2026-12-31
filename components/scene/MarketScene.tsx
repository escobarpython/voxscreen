/** The five things the spoken example mentions, in the order it mentions them. */
export const MARKET_PARTS = ["stand", "guitarist", "girl", "bicycle", "pigeons"] as const;
export type MarketPart = (typeof MARKET_PARTS)[number];

type Tone = { fill: string };

/** A shape that is filled in colour, or drawn as an outline while nobody has mentioned it. */
function S({ d, fill }: { d: string } & Tone) {
  return <path className="shape" d={d} style={{ "--tone": fill } as React.CSSProperties} />;
}
/** A round shape. */
function O({ cx, cy, r, ry, fill }: { cx: number; cy: number; r: number; ry?: number } & Tone) {
  return <ellipse className="shape" cx={cx} cy={cy} rx={r} ry={ry ?? r} style={{ "--tone": fill } as React.CSSProperties} />;
}
/** A line: spokes, strings, smiles. */
function L({ d, tone, w = 4 }: { d: string; tone: string; w?: number }) {
  return <path className="line" d={d} strokeWidth={w} style={{ "--tone": tone } as React.CSSProperties} />;
}
/** Arms and legs: a thick rounded stroke, hollow in the outline version. */
function Limb({ d, tone, w }: { d: string; tone: string; w: number }) {
  return (
    <g className="limb" style={{ "--tone": tone } as React.CSSProperties}>
      <path className="limb-edge" d={d} strokeWidth={w} />
      <path className="limb-core" d={d} strokeWidth={w - 6} />
    </g>
  );
}

const SKIN = "#E2A778", BROWN = "#94603E", HAIR = "#4A3226", DARK = "#2B2320", CREAM = "#FBF3E2", GREEN = "#2F6B57", WOOD = "#C48A52", RUST = "#C86432", RED = "#C23B2B", GOLD = "#E9B44C", BLUE = "#34566E";

function Stand() {
  const stripe = (i: number) => `M${470 + i * 46} 150H${516 + i * 46}V196Q${493 + i * 46} 222 ${470 + i * 46} 196Z`;
  const roof = (i: number) => `M${496 + i * 38.6} 92H${534.6 + i * 38.6}L${516 + i * 46} 152H${470 + i * 46}Z`;
  return (
    <>
      <S d="M486 190H500V500H486ZM822 190H836V500H822Z" fill="#8A5A33" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <S d={roof(i)} fill={i % 2 ? CREAM : RUST} />
          <S d={stripe(i)} fill={i % 2 ? "#F1E5CC" : "#B8543A"} />
        </g>
      ))}
      {/* scale and hanging bananas */}
      <L d="M560 214V250" tone="#8A5A33" />
      <L d="M556 252Q538 264 536 288M560 252Q556 276 562 298M564 252Q584 262 588 286" tone="#F2C54B" w={13} />
      {/* fruit, back to front */}
      {[0, 1, 2, 3].map((i) => <O key={`w${i}`} cx={526 + i * 30} cy={352} r={17} fill="#C4392B" />)}
      {[0, 1, 2].map((i) => <O key={`o${i}`} cx={641 + i * 30} cy={352} r={17} fill="#E78A34" />)}
      {[0, 1, 2].map((i) => <O key={`g${i}`} cx={738 + i * 30} cy={352} r={17} fill="#7FA84B" />)}
      {[0, 1, 2].map((i) => <O key={`w2${i}`} cx={541 + i * 30} cy={328} r={17} fill="#D9572F" />)}
      {[0, 1].map((i) => <O key={`o2${i}`} cx={656 + i * 30} cy={328} r={17} fill="#F2B53C" />)}
      {[0, 1].map((i) => <O key={`g2${i}`} cx={753 + i * 30} cy={328} r={17} fill="#97BB62" />)}
      <S d="M500 362H618L612 402H506ZM620 362H718L712 402H626ZM720 362H822L816 402H726Z" fill={WOOD} />
      <S d="M474 400H848V424H474Z" fill="#D9A066" />
      <S d="M486 424H836V506H486Z" fill={GREEN} />
      <L d="M602 424V506M720 424V506" tone="#1F4D3E" />
    </>
  );
}

function Guitarist() {
  return (
    <>
      {/* stool */}
      <L d="M306 458L296 536M366 458L376 536" tone="#8F5A2E" w={9} />
      <S d="M290 446H382Q386 462 374 462H298Q286 462 290 446Z" fill={WOOD} />
      <Limb d="M356 440Q392 446 390 526" tone={BLUE} w={32} />
      <Limb d="M326 440Q290 462 312 526" tone={BLUE} w={32} />
      <S d="M296 522H330V540H282Q280 528 296 522ZM376 522H408Q422 528 420 540H376Z" fill="#3B4D46" />
      <S d="M304 322Q340 298 376 322L384 448H296Z" fill="#D9694A" />
      <S d="M328 290H352V320Q340 332 328 320Z" fill="#7E4E31" />
      <O cx={340} cy={264} r={36} fill={BROWN} />
      <S d="M306 270Q302 306 340 308 378 306 374 270 366 288 340 288 314 288 306 270Z" fill="#E6E1D6" />
      <S d="M288 246Q340 226 392 246 392 256 340 252 288 256 288 246Z" fill="#A87843" />
      <S d="M308 244Q306 206 340 206T372 244Q340 234 308 244Z" fill="#D9BE8F" />
      <O cx={328} cy={264} r={4} ry={5} fill={DARK} />
      <O cx={353} cy={264} r={4} ry={5} fill={DARK} />
      <L d="M330 282Q340 290 351 282" tone={DARK} />
      {/* guitar */}
      <S d="M330 384L444 326 450 338 338 398Z" fill="#5B3420" />
      <S d="M440 324L466 306 476 324 450 342Z" fill="#8A5A33" />
      <S d="M254 420Q246 378 286 374 304 374 314 370 340 358 354 380 366 406 342 420 332 426 328 440 316 468 284 458 258 450 254 420Z" fill="#D29A64" />
      <O cx={312} cy={404} r={13} fill="#5B3420" />
      <L d="M286 418L452 326" tone={CREAM} w={2.5} />
      <Limb d="M308 338Q268 366 302 402" tone="#D9694A" w={26} />
      <Limb d="M372 338Q414 380 420 346" tone="#D9694A" w={26} />
      <O cx={307} cy={404} r={11} fill={BROWN} />
      <O cx={420} cy={340} r={11} fill={BROWN} />
    </>
  );
}

function Girl() {
  return (
    <>
      <L d="M432 154Q442 260 418 404" tone="#8A5A33" w={3} />
      <S d="M432 142L422 160H442Z" fill="#A9452C" />
      <S d="M432 20C470 20 488 48 486 78 484 112 456 140 432 146 408 140 380 112 378 78 376 48 394 20 432 20Z" fill={RED} />
      <L d="M402 62Q406 46 420 40" tone="#F6CDB8" w={7} />
      <Limb d="M452 510V562" tone={SKIN} w={18} />
      <Limb d="M476 510V562" tone={SKIN} w={18} />
      <S d="M434 574Q434 560 448 558H462V574ZM467 558H481Q495 560 495 574H467Z" fill={RED} />
      <Limb d="M446 436Q424 430 418 408" tone={SKIN} w={17} />
      <Limb d="M482 436Q500 456 498 482" tone={SKIN} w={17} />
      <S d="M446 424Q464 414 482 424L504 516Q464 530 424 516Z" fill={GOLD} />
      <O cx={430} cy={392} r={13} fill={HAIR} />
      <O cx={498} cy={392} r={13} fill={HAIR} />
      <O cx={464} cy={384} r={33} fill={HAIR} />
      <S d="M436 390Q440 368 464 370 488 368 492 390 490 416 464 418 438 416 436 390Z" fill={SKIN} />
      <O cx={454} cy={390} r={3.6} ry={4.6} fill={DARK} />
      <O cx={475} cy={390} r={3.6} ry={4.6} fill={DARK} />
      <L d="M455 403Q464 411 474 403" tone="#7E3B26" w={3.5} />
      <O cx={418} cy={408} r={8} fill={SKIN} />
    </>
  );
}

function Bicycle() {
  const wheel = (cx: number) => (
    <>
      <L d={`M${cx - 52} 510A52 52 0 1 0 ${cx + 52} 510A52 52 0 1 0 ${cx - 52} 510Z`} tone="#39423E" w={7} />
      <L d={`M${cx} 460V560M${cx - 50} 510H${cx + 50}M${cx - 35} 475L${cx + 35} 545M${cx + 35} 475L${cx - 35} 545`} tone="#7E8A86" w={2} />
    </>
  );
  return (
    <>
      {wheel(66)}
      {wheel(212)}
      <L d="M66 510L104 440H186L136 512ZM104 440L136 512M212 510L182 420" tone="#3F7C8C" w={9} />
      <L d="M182 420L176 404H204M104 440L98 420" tone="#39423E" w={7} />
      <S d="M76 410H122Q126 422 112 422H86Q74 422 76 410Z" fill="#8A5A33" />
      <S d="M196 418H246L238 456H204Z" fill={WOOD} />
      <O cx={136} cy={512} r={11} fill="#39423E" />
    </>
  );
}

function Pigeons() {
  const bird = (body: string, wing: string) => (
    <>
      <L d="M-6 22L-8 40M10 22L10 40" tone="#C86432" w={4} />
      <S d="M-56 -4Q-20 -26 14 -14 30 -34 44 -30 58 -26 54 -10 44 28 4 28 -24 28 -56 -4Z" fill={body} />
      <S d="M-44 -4Q-12 -18 14 0 0 18 -22 12Z" fill={wing} />
      <S d="M54 -22L68 -14 53 -12Z" fill="#E9B768" />
      <O cx={45} cy={-20} r={2.6} fill={DARK} />
    </>
  );
  return (
    <>
      <g transform="translate(560 540)">{bird("#8E9AA0", "#5F6C74")}</g>
      <g transform="translate(690 550) scale(-1 1)">{bird("#B9B2A6", "#8C8478")}</g>
    </>
  );
}

const DRAW = { stand: Stand, girl: Girl, guitarist: Guitarist, bicycle: Bicycle, pigeons: Pigeons } satisfies Record<MarketPart, () => React.ReactNode>;
/** Back to front. */
const LAYERS: MarketPart[] = ["stand", "guitarist", "bicycle", "girl", "pigeons"];

/** Where each name sits, in the 880 x 600 drawing, clear of its neighbours. The girl's ends there, beside the balloon; the rest are centred. */
const LABEL_AT: Record<MarketPart, [x: number, y: number]> = {
  stand: [664, 66],
  guitarist: [290, 182],
  girl: [368, 84],
  bicycle: [130, 384],
  pigeons: [652, 474],
};

/**
 * The hero drawing: market day in a square. It is deliberately not the kitchen, so nobody sees the test picture early.
 * An element in `cited` is in colour and carries its name; the others are outlines.
 */
export default function MarketScene({ cited, labels, description, live = false }: { cited: readonly MarketPart[]; labels: Record<MarketPart, string>; description: string; live?: boolean }) {
  return (
    <figure className="market" data-live={live || undefined} role="img" aria-label={description}>
      <svg viewBox="0 0 880 600" aria-hidden="true" focusable="false">
        <g className="backdrop">
          <path className="ground" d="M-4000 470H5000V1600H-4000Z" />
          <path className="town" d="M196 470V300L250 256 304 300V470ZM304 470V330H392V470ZM392 470V210L424 150 456 210V470ZM456 470V280H560V470ZM560 470V320L620 270 680 320V470ZM680 470V250H790V470ZM790 470V310L845 262 900 310V470Z" />
          <path className="town-openings" d="M236 330H264V372H236ZM330 362H358V404H330ZM412 236H436V276Q424 262 412 276ZM820 340H862V390H820Z" />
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
