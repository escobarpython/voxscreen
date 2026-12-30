import type { Language } from "@/lib/i18n";
import { ICU_TERMS, canonicalTokens, matchedIcus, stripDiacritics } from "@/lib/nlp/canonical";

export { stripDiacritics };

export type IcuId =
  | "boy"
  | "stool"
  | "falling"
  | "girl"
  | "cookies"
  | "cupboard"
  | "mother"
  | "sink"
  | "water"
  | "dishes"
  | "window"
  | "outside";

export type IcuItem = {
  id: IcuId;
  label: Record<Language, string>;
};

export type IcuAnalysis = {
  icuCount: number;
  icuTotal: number;
  icuCoverage: number;
  icuPerMinute: number;
  mentioned: IcuItem[];
  missed: IcuItem[];
};

type IcuDefinition = IcuItem & {
  terms: Record<Language, string[]>;
};

const SCENE_ITEMS: IcuItem[] = [
  {
    id: "boy",
    label: { en: "Boy / child", pt: "Menino / criança", es: "Niño / chico" },
  },
  {
    id: "stool",
    label: { en: "Stool / chair", pt: "Banquinho / cadeira", es: "Taburete / silla" },
  },
  {
    id: "falling",
    label: { en: "Falling / wobbling", pt: "Caindo / desequilibrando", es: "Cayendo / tambaleando" },
  },
  {
    id: "girl",
    label: { en: "Girl / sister", pt: "Menina / irmã", es: "Niña / hermana" },
  },
  {
    id: "cookies",
    label: { en: "Cookies / jar", pt: "Biscoitos / pote", es: "Galletas / frasco" },
  },
  {
    id: "cupboard",
    label: { en: "Cupboard / cabinet", pt: "Armário / balcão", es: "Armario / alacena" },
  },
  {
    id: "mother",
    label: { en: "Mother / woman", pt: "Mãe / mulher", es: "Madre / mujer" },
  },
  {
    id: "sink",
    label: { en: "Sink / faucet", pt: "Pia / torneira", es: "Fregadero / grifo" },
  },
  {
    id: "water",
    label: { en: "Water / overflowing", pt: "Água / transbordando", es: "Agua / desbordando" },
  },
  {
    id: "dishes",
    label: { en: "Dishes / washing", pt: "Louça / lavando", es: "Platos / lavando" },
  },
  {
    id: "window",
    label: { en: "Window / curtain", pt: "Janela / cortina", es: "Ventana / cortina" },
  },
  {
    id: "outside",
    label: { en: "Garden / outside", pt: "Jardim / lá fora", es: "Jardín / afuera" },
  },
];

/** The 12 scene elements. Their word lists live in lexicon.json, shared with the training code. */
export const KITCHEN_ICUS: IcuDefinition[] = SCENE_ITEMS.map((item) => ({ ...item, terms: ICU_TERMS[item.id] }));

export function analyzeIcus(transcript: string, lang: Language, durationSec: number): IcuAnalysis {
  const hits = new Set(matchedIcus(canonicalTokens(transcript, lang), lang));
  const mentioned = SCENE_ITEMS.filter((item) => hits.has(item.id));
  const missed = SCENE_ITEMS.filter((item) => !hits.has(item.id));
  const icuTotal = SCENE_ITEMS.length;
  const icuCount = mentioned.length;
  return {
    icuCount,
    icuTotal,
    icuCoverage: icuCount / icuTotal,
    icuPerMinute: icuCount / Math.max(1 / 60, durationSec / 60),
    mentioned,
    missed,
  };
}
