import type { Language } from "@/lib/i18n";

export type IcuId =
  | "boy"
  | "stool"
  | "girl"
  | "cookies"
  | "mother"
  | "sink_overflow"
  | "dishes"
  | "kettle_stove"
  | "cat"
  | "dog_window"
  | "spilled_milk"
  | "broken_plate";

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

export const KITCHEN_ICUS: IcuDefinition[] = [
  {
    id: "boy",
    label: { en: "Boy / child", pt: "Menino / criança", es: "Niño / chico" },
    terms: {
      en: ["boy", "boys", "kid", "child", "son", "brother"],
      pt: ["menino", "garoto", "crianca", "filho", "irmao", "guri"],
      es: ["nino", "chico", "muchacho", "hijo", "hermano"],
    },
  },
  {
    id: "stool",
    label: { en: "Wobbling stool", pt: "Banquinho desequilibrando", es: "Taburete tambaleando" },
    terms: {
      en: ["stool", "chair", "falling", "tipping", "wobbling", "wobble", "tilting", "balance"],
      pt: ["banquinho", "banco", "cadeira", "caindo", "balancando", "desequilibrando", "equilibrio", "subiu", "subindo"],
      es: ["taburete", "banquito", "banco", "silla", "cayendo", "tambaleando", "tambalea", "equilibrio"],
    },
  },
  {
    id: "girl",
    label: { en: "Girl / sister", pt: "Menina / irmã", es: "Niña / hermana" },
    terms: {
      en: ["girl", "girls", "sister", "daughter"],
      pt: ["menina", "irma", "garota", "filha", "guria"],
      es: ["nina", "hermana", "chica", "hija"],
    },
  },
  {
    id: "cookies",
    label: { en: "Cookie jar / cookies", pt: "Pote / biscoitos", es: "Galletas / frasco" },
    terms: {
      en: ["cookie", "cookies", "biscuit", "biscuits", "jar", "cupboard", "cabinet"],
      pt: ["biscoito", "biscoitos", "bolacha", "bolachas", "pote", "armario"],
      es: ["galleta", "galletas", "frasco", "tarro", "bote", "armario"],
    },
  },
  {
    id: "mother",
    label: { en: "Mother / woman", pt: "Mãe / mulher", es: "Madre / mujer" },
    terms: {
      en: ["mother", "mom", "mum", "woman", "lady", "adult"],
      pt: ["mae", "mamae", "mulher", "senhora", "moca"],
      es: ["madre", "mama", "mujer", "senora"],
    },
  },
  {
    id: "sink_overflow",
    label: { en: "Overflowing sink / water", pt: "Pia transbordando / água", es: "Fregadero desbordando / agua" },
    terms: {
      en: ["sink", "overflow", "overflowing", "overflowed", "water", "tap", "faucet", "puddle", "flood"],
      pt: ["pia", "transbordando", "transbordou", "agua", "torneira", "poca", "escorre", "escorrendo", "alagando"],
      es: ["fregadero", "lavabo", "desbordando", "desbordo", "agua", "grifo", "llave", "charco", "rebosando"],
    },
  },
  {
    id: "dishes",
    label: { en: "Dishes / plates", pt: "Louça / pratos", es: "Platos / vajilla" },
    terms: {
      en: ["dish", "dishes", "plate", "plates", "washing", "drying"],
      pt: ["louca", "loucas", "prato", "pratos", "lavando", "secando"],
      es: ["plato", "platos", "vajilla", "trastes", "lavando", "fregando", "secando"],
    },
  },
  {
    id: "kettle_stove",
    label: { en: "Kettle / stove / steam", pt: "Chaleira / fogão / vapor", es: "Tetera / estufa / vapor" },
    terms: {
      en: ["kettle", "teapot", "stove", "cooker", "steam", "boiling"],
      pt: ["chaleira", "bule", "fogao", "vapor", "fervendo", "fogo"],
      es: ["tetera", "pava", "estufa", "cocina de gas", "hornilla", "vapor", "hirviendo"],
    },
  },
  {
    id: "cat",
    label: { en: "Cat", pt: "Gato", es: "Gato" },
    terms: {
      en: ["cat", "cats", "kitten", "kitty"],
      pt: ["gato", "gatos", "gatinho", "gata"],
      es: ["gato", "gatos", "gatito", "gata"],
    },
  },
  {
    id: "dog_window",
    label: { en: "Dog / window", pt: "Cachorro / janela", es: "Perro / ventana" },
    terms: {
      en: ["dog", "dogs", "puppy", "window", "garden", "yard"],
      pt: ["cachorro", "cao", "cachorrinho", "janela", "jardim"],
      es: ["perro", "perros", "perrito", "ventana", "jardin"],
    },
  },
  {
    id: "spilled_milk",
    label: { en: "Spilled milk", pt: "Leite derramado", es: "Leche derramada" },
    terms: {
      en: ["milk", "spilled", "spilt", "tipped", "glass of milk"],
      pt: ["leite", "derramado", "derramou", "virou", "copo de leite"],
      es: ["leche", "derramada", "derramo", "volco", "vaso de leche"],
    },
  },
  {
    id: "broken_plate",
    label: { en: "Broken plate", pt: "Prato quebrado", es: "Plato roto" },
    terms: {
      en: ["broken", "shattered", "cracked", "broke", "smashed"],
      pt: ["quebrado", "quebrou", "quebrada", "estilhacado", "partido", "cacos"],
      es: ["roto", "rota", "rompio", "quebrado", "estrellado", "pedazos"],
    },
  },
];

function stripDiacritics(input: string): string {
  return input
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function analyzeIcus(transcript: string, lang: Language, durationSec: number): IcuAnalysis {
  const normalized = stripDiacritics(transcript);
  const mentioned: IcuItem[] = [];
  const missed: IcuItem[] = [];

  for (const def of KITCHEN_ICUS) {
    const terms = def.terms[lang];
    const hit = terms.some((term) => {
      const pattern = new RegExp("(?:^|[^a-z0-9])" + escapeRegExp(term) + "(?:$|[^a-z0-9])", "i");
      return pattern.test(normalized);
    });
    const item: IcuItem = { id: def.id, label: def.label };
    if (hit) mentioned.push(item);
    else missed.push(item);
  }

  const icuTotal = KITCHEN_ICUS.length;
  const icuCount = mentioned.length;
  const icuCoverage = icuTotal > 0 ? icuCount / icuTotal : 0;
  const durationMin = Math.max(1 / 60, durationSec / 60);
  const icuPerMinute = icuCount / durationMin;

  return {
    icuCount,
    icuTotal,
    icuCoverage,
    icuPerMinute,
    mentioned,
    missed,
  };
}
