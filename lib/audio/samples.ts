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
      ["Atrás deles, a mãe está lavando louça na pia enquanto a torneira ficou aberta e a pia transbordou.", 0.58],
      ["A água escorre pelo armário e forma uma poça no chão.", 0.74],
      ["No fogão, a chaleira de cobre solta vapor.", 0.62],
      ["Um gato preto e branco observa tudo, sentado perto da fruteira.", 0.7],
      ["Na janela, um cachorro apoia as patas e olha o jardim, onde faz sol.", 0.64],
      ["No canto, um copo de leite virou e um prato se quebrou.", 0.6],
      ["Parece uma manhã bem agitada.", 0],
    ],
    2: [
      ["É…", 1.4],
      ["bom, tem um menino…", 1.7],
      ["ele está ali no… no banquinho.", 1.3],
      ["Quer pegar…", 0.62],
      ["hã… os biscoitos.", 1.9],
      ["A menina… a menina está esperando.", 0.8],
      ["A pia…", 1.8],
      ["a pia está… é… transbordando.", 1.5],
      ["Tem um gato, né.", 1.4],
      ["E ela está ali parada,", 1.2],
      ["e esse aqui, ele está olhando aquilo…", 1.7],
      ["não sei.", 0.7],
      ["E o leite…", 1.3],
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
      ["Behind them, the mother is washing dishes at the sink while the tap was left open and the sink has overflowed.", 0.58],
      ["Water is pouring down the cabinet and making a puddle on the floor.", 0.74],
      ["On the stove, a copper kettle is letting off steam.", 0.62],
      ["A black and white cat is watching everything, sitting next to the fruit bowl.", 0.7],
      ["At the window, a dog rests its paws and looks out at the sunny garden.", 0.64],
      ["In the corner, a glass of milk tipped over and a plate broke.", 0.6],
      ["It looks like a very busy morning.", 0],
    ],
    2: [
      ["Um…", 1.4],
      ["well, there is a boy…", 1.7],
      ["he is up on the… on the stool.", 1.3],
      ["He wants…", 0.62],
      ["uh… the cookies.", 1.9],
      ["The girl… the girl is waiting.", 0.8],
      ["The sink…", 1.8],
      ["the sink is… um… overflowing.", 1.5],
      ["There is a cat, uh.", 1.4],
      ["And she is just standing there,", 1.2],
      ["and this one here, he is looking at it…", 1.7],
      ["I don't know.", 0.7],
      ["And the milk…", 1.3],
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
      ["Detrás de ellos, la madre está lavando platos en el fregadero mientras el grifo quedó abierto y se desbordó.", 0.58],
      ["El agua baja por el mueble y forma un charco en el suelo.", 0.74],
      ["En la cocina de gas, una tetera de cobre suelta vapor.", 0.62],
      ["Un gato blanco y negro lo mira todo, sentado junto al frutero.", 0.7],
      ["En la ventana, un perro apoya las patas y mira el jardín, donde hace sol.", 0.64],
      ["En el rincón, un vaso de leche se volcó y un plato se rompió.", 0.6],
      ["Parece una mañana muy ajetreada.", 0],
    ],
    2: [
      ["Eh…", 1.4],
      ["bueno, hay un niño…", 1.7],
      ["él está ahí en el… en el taburete.", 1.3],
      ["Quiere coger…", 0.62],
      ["eh… las galletas.", 1.9],
      ["La niña… la niña está esperando.", 0.8],
      ["El fregadero…", 1.8],
      ["el fregadero está… em… desbordado.", 1.5],
      ["Hay un gato, pues.", 1.4],
      ["Y ella está ahí parada,", 1.2],
      ["y este de aquí, él está mirando eso…", 1.7],
      ["no sé.", 0.7],
      ["Y la leche…", 1.3],
      ["la leche se cayó.", 0],
    ],
  },
};

// Sample 1 rests long enough between sentences for the sound check to hear the quiet room.
const SAMPLE_1_PAUSE = 1.6;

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
    t += pause * (kind === 1 ? SAMPLE_1_PAUSE : 1);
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
