import type { Language } from "@/lib/i18n";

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

export const KITCHEN_ICUS: IcuDefinition[] = [
  {
    id: "boy",
    label: { en: "Boy / child", pt: "Menino / criança", es: "Niño / chico" },
    terms: {
      en: ["boy", "boys", "son", "brother", "lad", "kid", "kids", "child"],
      pt: ["menino", "meninos", "garoto", "garotos", "crianca", "criancas", "filho", "filhos", "irmao", "irmaos", "guri", "guris"],
      es: ["nino", "ninos", "chico", "chicos", "muchacho", "muchachos", "hijo", "hijos", "hermano", "hermanos"],
    },
  },
  {
    id: "stool",
    label: { en: "Stool / chair", pt: "Banquinho / cadeira", es: "Taburete / silla" },
    terms: {
      en: ["stool", "stools", "chair", "chairs", "ladder", "stepstool"],
      pt: ["banquinho", "banco", "cadeira", "escada"],
      es: ["taburete", "banquito", "banco", "silla", "escalera"],
    },
  },
  {
    id: "falling",
    label: { en: "Falling / wobbling", pt: "Caindo / desequilibrando", es: "Cayendo / tambaleando" },
    terms: {
      en: ["fall", "falling", "fell", "tip", "tipping", "tipped", "tilt", "tilting", "tilted", "wobble", "wobbling", "wobbly", "balance", "slip", "slipping", "slipped", "tumble", "tumbling", "topple", "toppling"],
      pt: ["cair", "caindo", "caiu", "balancando", "balancar", "desequilibrando", "desequilibrar", "equilibrio", "tombar", "tombando", "virou", "escorregando"],
      es: ["caer", "cayendo", "cayo", "tambaleando", "tambalea", "tambalear", "equilibrio", "volcar", "volco", "resbalando"],
    },
  },
  {
    id: "girl",
    label: { en: "Girl / sister", pt: "Menina / irmã", es: "Niña / hermana" },
    terms: {
      en: ["girl", "girls", "daughter", "sister"],
      pt: ["menina", "meninas", "irma", "irmas", "garota", "garotas", "filha", "filhas", "guria", "gurias"],
      es: ["nina", "ninas", "hermana", "hermanas", "chica", "chicas", "hija", "hijas"],
    },
  },
  {
    id: "cookies",
    label: { en: "Cookies / jar", pt: "Biscoitos / pote", es: "Galletas / frasco" },
    terms: {
      en: ["cookie", "cookies", "biscuit", "biscuits", "jar", "container", "canister"],
      pt: ["biscoito", "biscoitos", "bolacha", "bolachas", "pote", "frasco"],
      es: ["galleta", "galletas", "frasco", "tarro", "bote"],
    },
  },
  {
    id: "cupboard",
    label: { en: "Cupboard / cabinet", pt: "Armário / balcão", es: "Armario / alacena" },
    terms: {
      en: ["cupboard", "cupboards", "cabinet", "cabinets", "shelf", "shelves", "closet", "counter"],
      pt: ["armario", "armarios", "prateleira", "prateleiras", "balcao", "estante"],
      es: ["armario", "armarios", "alacena", "estante", "mueble", "mostrador"],
    },
  },
  {
    id: "mother",
    label: { en: "Mother / woman", pt: "Mãe / mulher", es: "Madre / mujer" },
    terms: {
      en: ["mother", "mom", "mama", "mum", "woman", "lady", "wife", "adult"],
      pt: ["mae", "mamae", "mulher", "senhora", "moca", "adulto"],
      es: ["madre", "mama", "mujer", "senora", "adulto"],
    },
  },
  {
    id: "sink",
    label: { en: "Sink / faucet", pt: "Pia / torneira", es: "Fregadero / grifo" },
    terms: {
      en: ["sink", "basin", "faucet", "tap", "spigot"],
      pt: ["pia", "torneira"],
      es: ["fregadero", "lavabo", "grifo", "llave"],
    },
  },
  {
    id: "water",
    label: { en: "Water / overflowing", pt: "Água / transbordando", es: "Agua / desbordando" },
    terms: {
      en: ["water", "overflow", "overflowing", "overflowed", "spill", "spilling", "spilled", "spilt", "pour", "pouring", "poured", "puddle", "flood", "flooding", "wet"],
      pt: ["agua", "transbordando", "transbordou", "transbordar", "derramado", "derramou", "derramar", "escorrendo", "escorre", "poca", "alagando", "molhado"],
      es: ["agua", "desbordando", "desbordo", "desbordado", "derramada", "derramado", "derramo", "derramar", "charco", "rebosando", "mojado"],
    },
  },
  {
    id: "dishes",
    label: { en: "Dishes / washing", pt: "Louça / lavando", es: "Platos / lavando" },
    terms: {
      en: ["dish", "dishes", "plate", "plates", "cup", "cups", "bowl", "bowls", "saucer", "saucers", "wash", "washing", "washed", "dry", "drying", "dried", "wipe", "wiping", "wiped", "clean", "cleaning", "rinse", "rinsing"],
      pt: ["louca", "loucas", "prato", "pratos", "copo", "copos", "xicara", "tigela", "lavar", "lavando", "lavou", "secar", "secando", "secou", "limpar", "limpando"],
      es: ["plato", "platos", "vajilla", "trastes", "vaso", "taza", "lavar", "lavando", "lavo", "fregar", "fregando", "secar", "secando", "limpiar"],
    },
  },
  {
    id: "window",
    label: { en: "Window / curtain", pt: "Janela / cortina", es: "Ventana / cortina" },
    terms: {
      en: ["window", "windows", "curtain", "curtains", "drape", "drapes"],
      pt: ["janela", "janelas", "cortina", "cortinas"],
      es: ["ventana", "ventanas", "cortina", "cortinas"],
    },
  },
  {
    id: "outside",
    label: { en: "Garden / outside", pt: "Jardim / lá fora", es: "Jardín / afuera" },
    terms: {
      en: ["outside", "garden", "yard", "grass", "bush", "bushes", "shrub", "shrubbery", "tree", "trees", "path", "walkway", "house", "summer", "breeze", "lawn", "flower", "flowers", "sunny", "sun"],
      pt: ["fora", "jardim", "quintal", "grama", "arvore", "arvores", "casa", "sol", "ensolarado", "flores", "flor", "verao"],
      es: ["afuera", "jardin", "patio", "cesped", "arbol", "arboles", "casa", "sol", "soleado", "flores", "flor", "verano"],
    },
  },
];

const NEGATIONS: Record<Language, Set<string>> = {
  en: new Set(["no", "not", "without", "never", "neither", "nor", "nothing", "none"]),
  pt: new Set(["nao", "sem", "nunca", "nem", "nenhum", "nenhuma", "nada"]),
  es: new Set(["no", "sin", "nunca", "ni", "ningun", "ninguno", "ninguna", "nada"]),
};

const TOKEN_RE = /[a-zA-ZÀ-ɏ]+(?:['’-][a-zA-ZÀ-ɏ]+)*/g;

export function stripDiacritics(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function analyzeIcus(transcript: string, lang: Language, durationSec: number): IcuAnalysis {
  const lower = transcript.toLowerCase();
  const rawTokens = lower.match(TOKEN_RE) ?? [];
  const normTokens = rawTokens.map(stripDiacritics);
  const negations = NEGATIONS[lang];

  const mentioned: IcuItem[] = [];
  const missed: IcuItem[] = [];

  for (const def of KITCHEN_ICUS) {
    const termSet = new Set(def.terms[lang]);
    let hit = false;
    for (let idx = 0; idx < normTokens.length; idx++) {
      if (termSet.has(normTokens[idx])) {
        const prevStart = Math.max(0, idx - 4);
        let negated = false;
        for (let p = prevStart; p < idx; p++) {
          if (negations.has(normTokens[p]) || (lang === "en" && (normTokens[p].endsWith("n't") || normTokens[p].endsWith("n\u2019t")))) {
            negated = true;
            break;
          }
        }
        if (!negated) {
          hit = true;
          break;
        }
      }
    }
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
