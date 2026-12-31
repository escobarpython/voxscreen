import type { IcuId } from "@/lib/nlp/icu";
import { kitchenMarkup } from "./kitchenMarkup";

/**
 * The kitchen as the result shows it. It is derived from the test drawing, which stays untouched: every shape is tagged with
 * the scene element it belongs to, so mentioned elements keep their colour and the others become outlines.
 * Things that are not among the 12 elements (clock, cat, stove...) turn into pale flat shapes, so grey never reads as "not mentioned".
 */
type Paint = { fill: string; stroke: string; width: number };
type Frame = Paint & { icu: IcuId | null; hidden: boolean };

const OUTLINE = "#6F7F77";
const PAPER = "#FBFCFA";

/** Groups of the drawing that are one element, by `data-part` or class. */
const GROUP: Record<string, IcuId | null> = {
  window: "window", "curtain-l": "window", "curtain-r": "window",
  cupboard: "cupboard", jar: "cookies", "cookie-fall": "cookies",
  sink: "sink", stream: "water", fall: "water", puddle: "water",
  mother: "mother", child1: "boy", child2: "girl",
  room: null, decor: null, clock: null, art: null, shelf: null, light: null, counter: null, stove: null, kettle: null, cat: null, bowl: null, spill: null, plate: null, dog: null,
};
/** Single shapes that belong to another element than the group around them, by how their path or position starts. */
const SHAPE: [parent: IcuId, start: RegExp, icu: IcuId][] = [
  ["sink", / d="M(786 492q|790 492q)/, "dishes"],
  ["sink", /<circle cx="7(42|56|72)" cy="(500|496|501)"/, "dishes"],
  ["mother", /<ellipse cx="778" cy="482"/, "dishes"],
  ["mother", / d="M782 478q/, "dishes"],
  ["boy", / d="M(592 596L|590 712H|572 596L|558 700H|552 582q|552 590q)/, "stool"],
];

const attr = (tag: string, name: string) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
const set = (tag: string, values: Record<string, string>) => {
  for (const [name, value] of Object.entries(values)) {
    const found = new RegExp(` ${name}="[^"]*"`);
    tag = found.test(tag) ? tag.replace(found, ` ${name}="${value}"`) : tag.replace(/^<(\w+)/, `<$1 ${name}="${value}"`);
  }
  return tag;
};

/** A pale grey-green with a hint of the original light and dark. */
function pale(colour: string) {
  if (colour === "none") return colour;
  const hex = colour.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  const full = hex?.length === 3 ? hex.replace(/./g, "$&$&") : (hex ?? "999999");
  const light = [0, 2, 4].reduce((sum, i) => sum + parseInt(full.slice(i, i + 2), 16), 0) / 765;
  const mix = (from: number, to: number) => Math.round(from + (to - from) * light).toString(16).padStart(2, "0");
  return `#${mix(212, 247)}${mix(221, 250)}${mix(216, 248)}`;
}

/** One shape as an outline. Limbs are thick strokes, so they get an edge with a hollow core. Shading and highlights go. */
function outlined(tag: string, paint: Paint) {
  const opacity = Number(attr(tag, "opacity") ?? 1);
  const radius = Number(attr(tag, "r") ?? attr(tag, "rx") ?? 99);
  if (opacity < 1 && !/ d="M(700 506|612 806)/.test(tag)) return "";
  if (tag.startsWith("<circle") && radius < 3) return "";
  tag = tag.replace(/ opacity="[^"]*"/, "");
  if (paint.fill !== "none") return set(tag, { fill: PAPER, stroke: OUTLINE, "stroke-width": "4", "stroke-linejoin": "round" });
  if (paint.width >= 14)
    return set(tag, { stroke: OUTLINE, "stroke-width": String(paint.width) }) + set(tag, { stroke: PAPER, "stroke-width": String(paint.width - 8) });
  return set(tag, { stroke: OUTLINE, "stroke-width": String(Math.min(paint.width, 4)) });
}

export function resultMarkup(mentioned: readonly IcuId[]) {
  const cited = new Set(mentioned);
  const [, defs, body] = kitchenMarkup.match(/<defs>([\s\S]*?)<\/defs>([\s\S]*)<\/svg>/)!;
  const stack: Frame[] = [{ fill: "#000", stroke: "none", width: 1, icu: null, hidden: false }];
  let out = "";
  for (const [tag] of body.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<[^>]+>/g)) {
    const top = stack[stack.length - 1];
    if (tag === "</g>") { stack.pop(); out += tag; continue; }
    if (tag.startsWith("<clipPath")) { stack.push({ ...top, hidden: true }); out += tag; continue; }
    if (tag === "</clipPath>") { stack.pop(); out += tag; continue; }
    const name = attr(tag, "data-part") ?? attr(tag, "class") ?? "";
    let icu = name in GROUP ? GROUP[name] : top.icu;
    // The view through the glass is the garden; the cookie in the boy's raised hand is a cookie.
    if (attr(tag, "clip-path") === "url(#vx-pane)") icu = "outside";
    if (tag.includes('transform="translate(503 246)')) icu = "cookies";
    for (const [parent, start, other] of SHAPE) if (top.icu === parent && start.test(tag)) icu = other;
    const paint = { fill: attr(tag, "fill") ?? top.fill, stroke: attr(tag, "stroke") ?? top.stroke, width: Number(attr(tag, "stroke-width") ?? top.width) };
    if (!tag.endsWith("/>")) { stack.push({ ...paint, icu, hidden: top.hidden }); out += tag.replace(/ data-part="[^"]*"/, ""); continue; }
    if (top.hidden) { out += tag; continue; }
    const mark = icu ? ` data-icu="${icu}"${cited.has(icu) ? " data-cited" : ""}` : "";
    const drawn = icu === null ? set(tag, { fill: pale(paint.fill), stroke: pale(paint.stroke) }) : cited.has(icu) ? tag : outlined(tag, paint);
    out += drawn.replace(/<(path|circle|ellipse|rect)/g, `<$1${mark}`);
  }
  // Falling is an action, not a thing: marks on both sides of the boy show the wobble.
  const falling = cited.has("falling");
  out += `<path data-icu="falling"${falling ? " data-cited" : ""} d="M524 452q-14 34-4 70M504 464q-11 24-4 48M664 452q14 34 4 70M684 464q11 24 4 48" fill="none" stroke="${falling ? "#A8431F" : OUTLINE}" stroke-width="${falling ? 8 : 4}" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" aria-hidden="true" focusable="false"><defs>${defs}</defs>${out}</svg>`.replaceAll("vx-", "vr-");
}
