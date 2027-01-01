import type { Language } from "@/lib/i18n";
import { MODEL_CARD } from "@/lib/scoring/model";

/** An estimate, not a measurement: the cross-validation rates applied to 1,000 older adults at 10% prevalence. */
const PEOPLE = 1000;
const WITH_DEMENTIA = 100;
const found = Math.round(WITH_DEMENTIA * MODEL_CARD.highSensSensitivity);
const falseAlarms = Math.round((PEOPLE - WITH_DEMENTIA) * (1 - MODEL_CARD.highSensSpecificity));
export const ESTIMATE = {
  people: PEOPLE,
  withDementia: WITH_DEMENTIA,
  without: PEOPLE - WITH_DEMENTIA,
  found,
  missed: WITH_DEMENTIA - found,
  falseAlarms,
  flagged: found + falseAlarms,
  notFlagged: PEOPLE - found - falseAlarms,
};

/** English pairs in ml/fairness. tests/evidence.test.ts checks these against ml/fairness/results.json. */
export const FAIRNESS = { pairs: 24, flaggedStandard: 4, flaggedInformal: 19, medianGap: 34, worstGap: 69, example: { standard: 4, informal: 49, details: 12 } };

export const SOURCES: { name: string; url: string }[] = [
  { name: "Vox-1 model card", url: "https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md" },
  { name: "Fairness test and data", url: "https://github.com/escobarpython/voxscreen/tree/main/ml/fairness" },
  { name: "Pilot protocol", url: "https://github.com/escobarpython/voxscreen/blob/main/docs/PILOT_PROTOCOL.md" },
  { name: "WHO: dementia fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/dementia" },
  { name: "WHO EB156/36", url: "https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf" },
  { name: "Age and Ageing 2026 (Brazil)", url: "https://academic.oup.com/ageing/article-abstract/55/6/afag163/8703145" },
];

export const EVIDENCE = {
  en: {
    title: "What the evidence says, and what it doesn't",
    lede: "VoxScreen is an experimental research prototype, not cleared by ANVISA or the FDA. Every figure here comes from English transcripts, not from real use.",
    estimate: {
      title: "If 1,000 older adults used it",
      tag: "Estimate",
      flagged: "people would be flagged for a second check, if 100 of the 1,000 have dementia.",
      basis: "This applies our English cross-validation rates to an example group. Nobody has tested whether they hold in real use.",
      found: ["Have dementia and are flagged", "{found} of {withDementia}. The other {missed} would be missed."],
      alarms: ["Do not have dementia but are flagged", "{falseAlarms} of {without}. These are false alarms, so a flag only means a proper check is worth it."],
      notes: [
        ["Most flags are false alarms", "About 1 in 4 flagged people would have dementia. A clinic needs time for these second checks."],
        ["No flag is not an all-clear", "{notFlagged} people would not be flagged, and {missed} of them would have dementia."],
        ["Portuguese is not validated", "These rates do not apply to Portuguese or Spanish, where the reading is experimental."],
      ],
    },
    bias: {
      title: "We found a bias against casual English",
      body: "We wrote {pairs} pairs of descriptions of the same scene, one in standard English and one in casual or dialect English. All are synthetic. The casual version scored {medianGap} points higher in the middle pair, and {worstGap} in the worst.",
      names: ["Standard English", "Casual or dialect English"],
      quotes: [
        "“The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him.”",
        "“He's on a stool and it ain't steady, he's gonna fall off of there.”",
      ],
      stats: ["Flagged, of {pairs}", "Level in this example", "Details in this example"],
      fix: "We tried a fix. It did not pass the test we had set in advance, so it is not in the app. Until this is solved, do not use VoxScreen to compare people who speak differently.",
    },
    pilot: {
      title: "What comes next",
      tag: "Planned, no partner yet",
      steps: [
        ["Usability test", "3 to 5 older adults or caregivers, in Portuguese, with consent, in February or March 2027."],
        ["Advisor and clinic", "Look for a PUCRS faculty advisor and one public clinic (UBS) in Porto Alegre."],
        ["Small pilot", "About 5 health workers and 30 older adults, only after ethics approval. The clinic's own test decides any referral."],
      ],
    },
    sources: "Sources",
  },
  pt: {
    title: "O que a evidência diz, e o que não diz",
    lede: "O VoxScreen é um protótipo de pesquisa experimental, sem registro na ANVISA ou na FDA. Todos os números aqui vêm de transcrições em inglês, não do uso real.",
    estimate: {
      title: "Se 1.000 pessoas idosas usassem",
      tag: "Estimativa",
      flagged: "pessoas seriam sinalizadas para uma segunda avaliação, se 100 das 1.000 tiverem demência.",
      basis: "O cálculo aplica as taxas da validação cruzada em inglês a um grupo de exemplo. Ninguém testou se elas se mantêm no uso real.",
      found: ["Têm demência e são sinalizadas", "{found} de {withDementia}. As outras {missed} passariam sem alerta."],
      alarms: ["Não têm demência, mas são sinalizadas", "{falseAlarms} de {without}. São alarmes falsos, então um alerta só quer dizer que vale a pena fazer uma avaliação."],
      notes: [
        ["A maioria dos alertas é falsa", "Cerca de 1 em cada 4 pessoas sinalizadas teria demência. A clínica precisa de tempo para essas avaliações."],
        ["Sem alerta não é garantia", "{notFlagged} pessoas não seriam sinalizadas, e {missed} delas teriam demência."],
        ["O português não foi validado", "Essas taxas não valem para português nem espanhol, em que a leitura é experimental."],
      ],
    },
    bias: {
      title: "Encontramos um viés contra o inglês informal",
      body: "Escrevemos {pairs} pares de descrições da mesma cena, uma em inglês padrão e outra em inglês informal ou regional. Todas são sintéticas. A versão informal ficou {medianGap} pontos acima no par do meio e {worstGap} no pior.",
      names: ["Inglês padrão", "Inglês informal ou regional"],
      quotes: [
        "“The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him.”",
        "“He's on a stool and it ain't steady, he's gonna fall off of there.”",
      ],
      stats: ["Sinalizadas, de {pairs}", "Nível neste exemplo", "Elementos neste exemplo"],
      fix: "Tentamos uma correção. Ela não passou no teste que havíamos definido antes, então não está no app. Até resolver isso, não use o VoxScreen para comparar pessoas que falam de jeitos diferentes.",
    },
    pilot: {
      title: "Próximas etapas",
      tag: "Planejado, ainda sem parceiro",
      steps: [
        ["Teste de usabilidade", "De 3 a 5 pessoas idosas ou cuidadores, em português, com consentimento, em fevereiro ou março de 2027."],
        ["Orientação e clínica", "Procurar um professor orientador na PUCRS e uma UBS em Porto Alegre."],
        ["Piloto pequeno", "Cerca de 5 agentes de saúde e 30 pessoas idosas, só depois da aprovação ética. O teste da própria clínica decide os encaminhamentos."],
      ],
    },
    sources: "Fontes",
  },
  es: {
    title: "Lo que dice la evidencia, y lo que no dice",
    lede: "VoxScreen es un prototipo de investigación experimental, sin autorización de ANVISA ni de la FDA. Todas las cifras vienen de transcripciones en inglés, no del uso real.",
    estimate: {
      title: "Si lo usaran 1.000 personas mayores",
      tag: "Estimación",
      flagged: "personas recibirían una alerta para una segunda evaluación, si 100 de las 1.000 tienen demencia.",
      basis: "El cálculo aplica las tasas de la validación cruzada en inglés a un grupo de ejemplo. Nadie ha probado si se mantienen en el uso real.",
      found: ["Tienen demencia y reciben alerta", "{found} de {withDementia}. Las otras {missed} pasarían sin alerta."],
      alarms: ["No tienen demencia, pero reciben alerta", "{falseAlarms} de {without}. Son falsas alarmas, así que una alerta solo indica que vale la pena una evaluación."],
      notes: [
        ["La mayoría de las alertas son falsas", "Cerca de 1 de cada 4 personas con alerta tendría demencia. La clínica necesita tiempo para esas evaluaciones."],
        ["Sin alerta no es garantía", "{notFlagged} personas no recibirían alerta, y {missed} de ellas tendrían demencia."],
        ["El español no está validado", "Estas tasas no valen para español ni portugués, donde la lectura es experimental."],
      ],
    },
    bias: {
      title: "Encontramos un sesgo contra el inglés informal",
      body: "Escribimos {pairs} pares de descripciones de la misma escena, una en inglés estándar y otra en inglés informal o regional. Todas son sintéticas. La versión informal quedó {medianGap} puntos por encima en el par del medio y {worstGap} en el peor.",
      names: ["Inglés estándar", "Inglés informal o regional"],
      quotes: [
        "“The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him.”",
        "“He's on a stool and it ain't steady, he's gonna fall off of there.”",
      ],
      stats: ["Con alerta, de {pairs}", "Nivel en este ejemplo", "Elementos en este ejemplo"],
      fix: "Probamos una corrección. No pasó la prueba que habíamos fijado de antemano, así que no está en la app. Hasta resolverlo, no uses VoxScreen para comparar a personas que hablan de formas distintas.",
    },
    pilot: {
      title: "Próximas etapas",
      tag: "Planificado, aún sin socio",
      steps: [
        ["Prueba de usabilidad", "De 3 a 5 personas mayores o cuidadores, en portugués, con consentimiento, en febrero o marzo de 2027."],
        ["Orientación y clínica", "Buscar un profesor orientador en la PUCRS y una clínica pública (UBS) en Porto Alegre."],
        ["Piloto pequeño", "Unos 5 agentes de salud y 30 personas mayores, solo tras la aprobación ética. La prueba de la propia clínica decide las derivaciones."],
      ],
    },
    sources: "Fuentes",
  },
} as const satisfies Record<Language, unknown>;
