import type { Language } from "@/lib/i18n";
import { MODEL_CARD } from "@/lib/scoring/model";
import benchmark from "@/ml/benchmark.json";

const percent = (rate: number) => Math.round(rate * 1000) / 10;

/** Every figure on the science page comes from ml/benchmark.json or the shipped model card. */
export const FIGURES = {
  auc: Math.round(MODEL_CARD.auc * 1000) / 1000,
  sens: percent(MODEL_CARD.highSensSensitivity),
  spec: percent(MODEL_CARD.highSensSpecificity),
  samples: MODEL_CARD.samples,
  dementia: benchmark.dataset.dementia_count,
  control: benchmark.dataset.control_count,
};

export const SOURCES: { name: string; url: string }[] = [
  { name: "Vox-1 model card", url: "https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md" },
  { name: "ADReSS challenge: dementia recognition from speech", url: "https://arxiv.org/abs/2004.06833" },
  { name: "WHO: dementia fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/dementia" },
  { name: "WHO EB156/36", url: "https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf" },
  { name: "Age and Ageing 2026 (Brazil)", url: "https://doi.org/10.1093/ageing/afag163" },
  { name: "ELSI-Brazil study 2026", url: "https://doi.org/10.1002/gps.70219" },
];

export const EVIDENCE = {
  en: {
    title: "The science behind VoxScreen",
    lede: "How we describe a picture says a lot about memory and language. VoxScreen turns one minute of speech into a clear result.",
    results: {
      title: "How well it works",
      tag: "5-fold cross-validation on {samples} English transcripts",
      auc: "AUC: how well Vox-1 separates people with dementia from people without. 1 is perfect, 0.5 is chance.",
      rates: [
        ["Sensitivity", "It caught about 85 of every 100 dementia cases in testing."],
        ["Specificity", "It correctly left about 74 of every 100 people without dementia unflagged."],
      ],
    },
    how: {
      title: "From speech to result",
      steps: [
        ["You describe the picture", "Up to 60 seconds, in your own words."],
        ["Speech becomes text", "You choose how: in the browser, in the cloud with your consent, or typed."],
        ["Vox-1 reads the wording", "It looks at 18 measures and gives a level from 0 to 100, on your own device."],
        ["You get a next step", "The picture shows what was mentioned, and the page says who to contact and what to take."],
      ],
    },
    basis: {
      title: "What it is built on",
      cards: [
        ["The model", "Vox-1 is our own lightweight model: a logistic regression on wording, grammar and scene content. Small enough to run in a phone's browser, and every result shows what shaped it."],
        ["The data", "{samples} English picture descriptions by older adults from the DementiaBank Pitt Corpus, a reference dataset in this field: {dementia} from people with dementia and {control} from people without."],
        ["The method", "Picture description is an established research task for language and dementia, and the basis of international challenges such as ADReSS."],
        ["Open to check", "The code, the model card and the results are public. Automated tests confirm that the app scores exactly like the trained model."],
      ],
    },
    next: {
      title: "What comes next",
      steps: [
        ["Usability test", "With older adults and caregivers, in Portuguese, in early 2027."],
        ["Research advisor", "Work with a PUCRS faculty advisor on the Portuguese validation."],
        ["Clinic pilot", "Test the full workflow in a public clinic (UBS) in Porto Alegre."],
      ],
    },
    sources: "Sources",
  },
  pt: {
    title: "A ciência por trás do VoxScreen",
    lede: "O jeito de descrever uma imagem diz muito sobre memória e linguagem. O VoxScreen transforma um minuto de fala em um resultado claro.",
    results: {
      title: "Quão bem funciona",
      tag: "Validação cruzada de 5 partes, com {samples} transcrições em inglês",
      auc: "AUC: o quanto o Vox-1 separa pessoas com e sem demência. 1 é perfeito, 0,5 é acaso.",
      rates: [
        ["Sensibilidade", "Identificou cerca de 85 de cada 100 casos de demência nos testes."],
        ["Especificidade", "Deixou corretamente sem alerta cerca de 74 de cada 100 pessoas sem demência."],
      ],
    },
    how: {
      title: "Da fala ao resultado",
      steps: [
        ["Você descreve a imagem", "Até 60 segundos, com suas palavras."],
        ["A fala vira texto", "Você escolhe como: no navegador, na nuvem com o seu consentimento ou digitando."],
        ["O Vox-1 lê as palavras", "Ele observa 18 medidas em inglês, 8 em português, e dá um nível de 0 a 100, no seu aparelho."],
        ["Você recebe o próximo passo", "A imagem mostra o que foi citado, e a página diz com quem falar e o que levar."],
      ],
    },
    basis: {
      title: "Em que ele se baseia",
      cards: [
        ["O modelo", "O Vox-1 é nosso próprio modelo leve: uma regressão logística sobre palavras, gramática e conteúdo da cena. Cabe no navegador do celular, e cada resultado mostra o que pesou nele."],
        ["Os dados", "{samples} descrições de imagem em inglês, feitas por pessoas idosas, do DementiaBank Pitt Corpus, um conjunto de referência na área: {dementia} de pessoas com demência e {control} de pessoas sem."],
        ["O método", "Descrever uma imagem é uma tarefa reconhecida na pesquisa sobre linguagem e demência, e a base de desafios internacionais como o ADReSS."],
        ["Aberto para conferir", "O código, a ficha do modelo e os resultados são públicos. Testes automáticos confirmam que o app calcula exatamente como o modelo treinado."],
      ],
    },
    next: {
      title: "Próximas etapas",
      steps: [
        ["Teste de usabilidade", "Com pessoas idosas e cuidadores, em português, no início de 2027."],
        ["Orientação de pesquisa", "Trabalhar com um professor orientador da PUCRS na validação em português."],
        ["Piloto em clínica", "Testar o fluxo completo em uma UBS de Porto Alegre."],
      ],
    },
    sources: "Fontes",
  },
  es: {
    title: "La ciencia detrás de VoxScreen",
    lede: "La forma de describir una imagen dice mucho sobre la memoria y el lenguaje. VoxScreen convierte un minuto de habla en un resultado claro.",
    results: {
      title: "Qué tan bien funciona",
      tag: "Validación cruzada de 5 partes, con {samples} transcripciones en inglés",
      auc: "AUC: cuánto separa Vox-1 a las personas con y sin demencia. 1 es perfecto, 0,5 es azar.",
      rates: [
        ["Sensibilidad", "Identificó cerca de 85 de cada 100 casos de demencia en las pruebas."],
        ["Especificidad", "Dejó correctamente sin alerta a cerca de 74 de cada 100 personas sin demencia."],
      ],
    },
    how: {
      title: "Del habla al resultado",
      steps: [
        ["Describes la imagen", "Hasta 60 segundos, con tus palabras."],
        ["El habla se vuelve texto", "Tú eliges cómo: en el navegador, en la nube con tu consentimiento o escribiendo."],
        ["Vox-1 lee las palabras", "Observa 18 medidas en inglés, 8 en español, y da un nivel de 0 a 100, en tu equipo."],
        ["Recibes el siguiente paso", "La imagen muestra lo que se mencionó, y la página dice con quién hablar y qué llevar."],
      ],
    },
    basis: {
      title: "En qué se basa",
      cards: [
        ["El modelo", "Vox-1 es nuestro propio modelo ligero: una regresión logística sobre palabras, gramática y contenido de la escena. Cabe en el navegador del teléfono, y cada resultado muestra qué influyó en él."],
        ["Los datos", "{samples} descripciones de una imagen en inglés, hechas por personas mayores, del DementiaBank Pitt Corpus, un conjunto de referencia en el área: {dementia} de personas con demencia y {control} de personas sin ella."],
        ["El método", "Describir una imagen es una tarea reconocida en la investigación sobre lenguaje y demencia, y la base de desafíos internacionales como ADReSS."],
        ["Abierto para revisar", "El código, la ficha del modelo y los resultados son públicos. Pruebas automáticas confirman que la app calcula exactamente como el modelo entrenado."],
      ],
    },
    next: {
      title: "Próximas etapas",
      steps: [
        ["Prueba de usabilidad", "Con personas mayores y cuidadores, en portugués, a inicios de 2027."],
        ["Orientación de investigación", "Trabajar con un profesor orientador de la PUCRS en la validación en portugués."],
        ["Piloto en clínica", "Probar el flujo completo en una clínica pública (UBS) de Porto Alegre."],
      ],
    },
    sources: "Fuentes",
  },
} as const satisfies Record<Language, unknown>;
