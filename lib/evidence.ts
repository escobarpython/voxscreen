import type { Language } from "@/lib/i18n";
import { MODEL_CARD } from "@/lib/scoring/model";
import benchmark from "@/ml/benchmark.json";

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

const held = benchmark.inconclusive_rules.held_out_inconclusive.any;
const percent = (rate: number) => Math.round(rate * 1000) / 10;
/** How firm the headline figures are. The number of candidates is in the model card; the rest is in ml/benchmark.json. */
export const METHOD = {
  samples: MODEL_CARD.samples,
  candidates: 32,
  nestedSens: percent(benchmark.repeated_cv.nested_threshold_sensitivity),
  nestedSpec: percent(benchmark.repeated_cv.nested_threshold_specificity),
  sens: percent(MODEL_CARD.highSensSensitivity),
  spec: percent(MODEL_CARD.highSensSpecificity),
  incDementia: held.dementia,
  incControl: held.control,
  dementia: benchmark.dataset.dementia_count,
  control: benchmark.dataset.control_count,
};

/** English pairs in ml/fairness. tests/evidence.test.ts checks these against ml/fairness/results.json. */
export const FAIRNESS = { pairs: 24, flaggedStandard: 4, flaggedInformal: 19, medianGap: 33.9, worstGap: 69.4, fixFall: 24, fixNeeded: 30, example: { standard: 4, informal: 49, details: 12 } };

export const SOURCES: { name: string; url: string }[] = [
  { name: "Vox-1 model card", url: "https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md" },
  { name: "Fairness test and data", url: "https://github.com/escobarpython/voxscreen/tree/main/ml/fairness" },
  { name: "Pilot protocol", url: "https://github.com/escobarpython/voxscreen/blob/main/docs/PILOT_PROTOCOL.md" },
  { name: "WHO: dementia fact sheet", url: "https://www.who.int/news-room/fact-sheets/detail/dementia" },
  { name: "WHO EB156/36", url: "https://apps.who.int/gb/ebwha/pdf_files/EB156/B156_36-en.pdf" },
  { name: "Age and Ageing 2026 (Brazil)", url: "https://doi.org/10.1093/ageing/afag163" },
  { name: "ELSI-Brazil study 2026", url: "https://doi.org/10.1002/gps.70219" },
];

export const EVIDENCE = {
  en: {
    title: "What the evidence says, and what it doesn't",
    lede: "VoxScreen is an experimental research prototype, not cleared by ANVISA or the FDA. Every figure here comes from English transcripts, not from real use.",
    estimate: {
      title: "If 1,000 older adults used it",
      tag: "Hypothetical estimate, not observed",
      flagged: "people would be flagged for a second check, if 100 of the 1,000 have dementia.",
      basis: "Assumptions: {withDementia} of {people} have dementia (10%), with {sens}% sensitivity and {spec}% specificity from the internal English test. Counts are rounded. Nobody has tested whether these rates hold in real use.",
      found: ["Have dementia and are flagged", "{found} of {withDementia}. The other {missed} would be missed."],
      alarms: ["Do not have dementia but are flagged", "{falseAlarms} of {without}. These are false alarms, so a flag only means a proper check is worth it."],
      notes: [
        ["Most flags are false alarms", "About 1 in 4 flagged people would have dementia. A clinic needs time for these second checks."],
        ["No flag is not an all-clear", "{notFlagged} people would not be flagged, and {missed} of them would have dementia."],
        ["Portuguese is not validated", "These rates do not apply to Portuguese or Spanish, where the reading is experimental."],
      ],
    },
    scope: {
      title: "What this evidence is, and isn't",
      cols: [
        { title: "It is", items: [
          "A test on {samples} English transcripts of older adults describing one picture",
          "Measured as {sens}% sensitivity and {spec}% specificity, with an internal test only",
          "Cross-validation: the model is scored on transcripts left out of its training",
          "Public: the code, the figures and a bias test the model fails",
        ] },
        { title: "It isn't", items: [
          "External validation: no second dataset has been used",
          "Proof on new people: with no speaker IDs, the same person may be in both training and test",
          "A test of this drawing: the transcripts describe a different kitchen picture",
          "Evidence for Portuguese or Spanish",
        ] },
      ],
    },
    method: {
      title: "How firm the figures are",
      body: "The headline figures are internal and probably a little generous. These are the reasons.",
      rows: [
        ["Model choice", "Vox-1 was picked from {candidates} candidates compared on the same data, so part of its lead may be luck."],
        ["Threshold", "Level 39.3 was picked on the same predictions it is scored on. Picking it on training data only gave {nestedSens}% sensitivity and {nestedSpec}% specificity, instead of {sens}% and {spec}%."],
        ["No result given", "{incDementia} of {dementia} dementia transcripts and {incControl} of {control} control transcripts would be inconclusive in the app. An inconclusive result is not reassuring."],
        ["Separate speakers", "There is no speaker-independent figure. The public copy of the data has no speaker IDs, so it cannot be calculated."],
      ],
    },
    bias: {
      title: "We found a bias against casual English",
      body: "We wrote {pairs} pairs of descriptions of the same scene, one in standard English and one in casual or dialect English. All are synthetic. The casual version scored higher: the median gap was {medianGap} points, and the worst was {worstGap}.",
      names: ["Standard English", "Casual or dialect English"],
      quotes: [
        "“The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him.”",
        "“He's on a stool and it ain't steady, he's gonna fall off of there.”",
      ],
      stats: ["Flagged, of {pairs}", "Level in this example", "Details in this example"],
      fix: "We tried a fix. On pairs kept aside for testing, it cut the median gap by {fixFall}%. We had required at least {fixNeeded}%, so it is not in the app. Until this is solved, do not use VoxScreen to compare people who speak differently.",
    },
    pilot: {
      title: "What comes next",
      tag: "Planned, no partner yet",
      steps: [
        ["Usability test", "3 to 5 older adults or caregivers, in Portuguese, in February or March 2027. No consent, no test."],
        ["Advisor and clinic", "Look for a PUCRS faculty advisor and one public clinic (UBS) in Porto Alegre. Without both, the plan stops here."],
        ["Ethics approval", "The advisor and clinic help prepare the request. Without approval, no pilot."],
        ["Small pilot", "About 5 health workers and 30 older adults, to test the workflow. Thirty people cannot show accuracy. The clinic's own test decides any referral."],
      ],
    },
    sources: "Sources",
  },
  pt: {
    title: "O que a evidência diz, e o que não diz",
    lede: "O VoxScreen é um protótipo de pesquisa experimental, sem registro na ANVISA ou na FDA. Todos os números aqui vêm de transcrições em inglês, não do uso real.",
    estimate: {
      title: "Se 1.000 pessoas idosas usassem",
      tag: "Estimativa hipotética, não observada",
      flagged: "pessoas seriam sinalizadas para uma segunda avaliação, se 100 das 1.000 tiverem demência.",
      basis: "Premissas: {withDementia} de {people} têm demência (10%), com {sens}% de sensibilidade e {spec}% de especificidade no teste interno em inglês. Os números são arredondados. Ninguém testou se essas taxas se mantêm no uso real.",
      found: ["Têm demência e são sinalizadas", "{found} de {withDementia}. As outras {missed} passariam sem alerta."],
      alarms: ["Não têm demência, mas são sinalizadas", "{falseAlarms} de {without}. São alarmes falsos, então um alerta só quer dizer que vale a pena fazer uma avaliação."],
      notes: [
        ["A maioria dos alertas é falsa", "Cerca de 1 em cada 4 pessoas sinalizadas teria demência. A clínica precisa de tempo para essas avaliações."],
        ["Sem alerta não é garantia", "{notFlagged} pessoas não seriam sinalizadas, e {missed} delas teriam demência."],
        ["O português não foi validado", "Essas taxas não valem para português nem espanhol, em que a leitura é experimental."],
      ],
    },
    scope: {
      title: "O que esta evidência é, e o que não é",
      cols: [
        { title: "É", items: [
          "Um teste com {samples} transcrições em inglês de pessoas idosas descrevendo uma imagem",
          "Medida em {sens}% de sensibilidade e {spec}% de especificidade, só em teste interno",
          "Validação cruzada: o modelo é avaliado em transcrições que ficaram fora do treino",
          "Pública: o código, os números e um teste de viés em que o modelo falha",
        ] },
        { title: "Não é", items: [
          "Validação externa: nenhum outro conjunto de dados foi usado",
          "Prova com pessoas novas: sem identificação, a mesma pessoa pode estar no treino e no teste",
          "Um teste deste desenho: as transcrições descrevem outra imagem de cozinha",
          "Evidência para português ou espanhol",
        ] },
      ],
    },
    method: {
      title: "Quão firmes são os números",
      body: "Os números principais são internos e provavelmente um pouco otimistas. Os motivos são estes.",
      rows: [
        ["Escolha do modelo", "O Vox-1 foi escolhido entre {candidates} candidatos comparados nos mesmos dados, então parte da vantagem pode ser sorte."],
        ["Limiar", "O nível 39,3 foi escolhido nas mesmas previsões em que é avaliado. Escolhido só nos dados de treino, deu {nestedSens}% de sensibilidade e {nestedSpec}% de especificidade, em vez de {sens}% e {spec}%."],
        ["Sem resultado", "{incDementia} de {dementia} transcrições de pessoas com demência e {incControl} de {control} do grupo controle seriam inconclusivas no app. Um resultado inconclusivo não tranquiliza."],
        ["Pessoas separadas", "Não existe um número com pessoas separadas entre treino e teste. A cópia pública dos dados não identifica quem fala, então não dá para calcular."],
      ],
    },
    bias: {
      title: "Encontramos um viés contra o inglês informal",
      body: "Escrevemos {pairs} pares de descrições da mesma cena, uma em inglês padrão e outra em inglês informal ou regional. Todas são sintéticas. A versão informal teve nível mais alto: a diferença mediana foi de {medianGap} pontos, e a maior, de {worstGap}.",
      names: ["Inglês padrão", "Inglês informal ou regional"],
      quotes: [
        "“The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him.”",
        "“He's on a stool and it ain't steady, he's gonna fall off of there.”",
      ],
      stats: ["Sinalizadas, de {pairs}", "Nível neste exemplo", "Elementos neste exemplo"],
      fix: "Tentamos uma correção. Nos pares reservados para teste, ela reduziu a diferença mediana em {fixFall}%. Havíamos exigido pelo menos {fixNeeded}%, então ela não está no app. Até resolver isso, não use o VoxScreen para comparar pessoas que falam de jeitos diferentes.",
    },
    pilot: {
      title: "Próximas etapas",
      tag: "Planejado, ainda sem parceiro",
      steps: [
        ["Teste de usabilidade", "De 3 a 5 pessoas idosas ou cuidadores, em português, em fevereiro ou março de 2027. Sem consentimento, não há teste."],
        ["Orientação e clínica", "Procurar um professor orientador na PUCRS e uma UBS em Porto Alegre. Sem os dois, o plano para aqui."],
        ["Aprovação ética", "O orientador e a clínica ajudam a preparar o pedido. Sem aprovação, não há piloto."],
        ["Piloto pequeno", "Cerca de 5 agentes de saúde e 30 pessoas idosas, para testar o fluxo de trabalho. Trinta pessoas não bastam para medir a precisão. O teste da própria clínica decide os encaminhamentos."],
      ],
    },
    sources: "Fontes",
  },
  es: {
    title: "Lo que dice la evidencia, y lo que no dice",
    lede: "VoxScreen es un prototipo de investigación experimental, sin autorización de ANVISA ni de la FDA. Todas las cifras vienen de transcripciones en inglés, no del uso real.",
    estimate: {
      title: "Si lo usaran 1.000 personas mayores",
      tag: "Estimación hipotética, no observada",
      flagged: "personas recibirían una alerta para una segunda evaluación, si 100 de las 1.000 tienen demencia.",
      basis: "Supuestos: {withDementia} de {people} tienen demencia (10%), con {sens}% de sensibilidad y {spec}% de especificidad en la prueba interna en inglés. Las cifras están redondeadas. Nadie ha probado si estas tasas se mantienen en el uso real.",
      found: ["Tienen demencia y reciben alerta", "{found} de {withDementia}. Las otras {missed} pasarían sin alerta."],
      alarms: ["No tienen demencia, pero reciben alerta", "{falseAlarms} de {without}. Son falsas alarmas, así que una alerta solo indica que vale la pena una evaluación."],
      notes: [
        ["La mayoría de las alertas son falsas", "Cerca de 1 de cada 4 personas con alerta tendría demencia. La clínica necesita tiempo para esas evaluaciones."],
        ["Sin alerta no es garantía", "{notFlagged} personas no recibirían alerta, y {missed} de ellas tendrían demencia."],
        ["El español no está validado", "Estas tasas no valen para español ni portugués, donde la lectura es experimental."],
      ],
    },
    scope: {
      title: "Qué es esta evidencia, y qué no es",
      cols: [
        { title: "Es", items: [
          "Una prueba con {samples} transcripciones en inglés de personas mayores que describen una imagen",
          "Medida en {sens}% de sensibilidad y {spec}% de especificidad, solo en una prueba interna",
          "Validación cruzada: el modelo se evalúa con transcripciones que quedaron fuera del entrenamiento",
          "Pública: el código, las cifras y una prueba de sesgo que el modelo no supera",
        ] },
        { title: "No es", items: [
          "Validación externa: no se ha usado ningún otro conjunto de datos",
          "Prueba con personas nuevas: sin identificación, la misma persona puede estar en entrenamiento y prueba",
          "Una prueba de este dibujo: las transcripciones describen otra imagen de cocina",
          "Evidencia para español o portugués",
        ] },
      ],
    },
    method: {
      title: "Qué tan firmes son las cifras",
      body: "Las cifras principales son internas y probablemente algo optimistas. Estos son los motivos.",
      rows: [
        ["Elección del modelo", "Vox-1 se eligió entre {candidates} candidatos comparados con los mismos datos, así que parte de su ventaja puede ser suerte."],
        ["Umbral", "El nivel 39,3 se eligió con las mismas predicciones con que se evalúa. Elegido solo con datos de entrenamiento, dio {nestedSens}% de sensibilidad y {nestedSpec}% de especificidad, en vez de {sens}% y {spec}%."],
        ["Sin resultado", "{incDementia} de {dementia} transcripciones de personas con demencia y {incControl} de {control} del grupo de control serían inconclusas en la app. Un resultado inconcluso no es tranquilizador."],
        ["Personas separadas", "No existe una cifra con personas separadas entre entrenamiento y prueba. La copia pública de los datos no identifica a quien habla, así que no se puede calcular."],
      ],
    },
    bias: {
      title: "Encontramos un sesgo contra el inglés informal",
      body: "Escribimos {pairs} pares de descripciones de la misma escena, una en inglés estándar y otra en inglés informal o regional. Todas son sintéticas. La versión informal tuvo un nivel más alto: la diferencia mediana fue de {medianGap} puntos, y la mayor, de {worstGap}.",
      names: ["Inglés estándar", "Inglés informal o regional"],
      quotes: [
        "“The boy stands on an unsteady stool that is about to fall, and the girl reaches toward him.”",
        "“He's on a stool and it ain't steady, he's gonna fall off of there.”",
      ],
      stats: ["Con alerta, de {pairs}", "Nivel en este ejemplo", "Elementos en este ejemplo"],
      fix: "Probamos una corrección. En los pares reservados para la prueba, redujo la diferencia mediana un {fixFall}%. Habíamos exigido al menos un {fixNeeded}%, así que no está en la app. Hasta resolverlo, no uses VoxScreen para comparar a personas que hablan de formas distintas.",
    },
    pilot: {
      title: "Próximas etapas",
      tag: "Planificado, aún sin socio",
      steps: [
        ["Prueba de usabilidad", "De 3 a 5 personas mayores o cuidadores, en portugués, en febrero o marzo de 2027. Sin consentimiento, no hay prueba."],
        ["Orientación y clínica", "Buscar un profesor orientador en la PUCRS y una clínica pública (UBS) en Porto Alegre. Sin ambos, el plan se detiene aquí."],
        ["Aprobación ética", "El orientador y la clínica ayudan a preparar la solicitud. Sin aprobación, no hay piloto."],
        ["Piloto pequeño", "Unos 5 agentes de salud y 30 personas mayores, para probar el flujo de trabajo. Treinta personas no bastan para medir la precisión. La prueba de la propia clínica decide las derivaciones."],
      ],
    },
    sources: "Fuentes",
  },
} as const satisfies Record<Language, unknown>;
