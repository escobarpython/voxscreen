import type { Language } from "@/lib/i18n";

/** Interface text for the shared chrome, the landing page and the result summary. */

export const CHROME = {
  pt: {
    badge: "Protótipo de pesquisa",
    how: "Como funciona",
    evidence: "Evidências",
    history: "Histórico",
    start: "Começar triagem",
    menu: "Menu",
    mainNav: "Navegação principal",
    fontSize: "Texto grande",
    language: "Idioma",
    disclaimer: "Triagem vocal indicativa e monitoramento longitudinal. Não constitui diagnóstico médico nem substitui avaliação clínica.",
    source: "Código aberto",
    modelCard: "Ficha do modelo",
    pauseMotion: "Pausar movimento",
    resumeMotion: "Retomar movimento",
    faq: "Perguntas",
    product: "Produto",
    resources: "Recursos",
    settings: "Preferências",
  },
  en: {
    badge: "Research prototype",
    how: "How it works",
    evidence: "Evidence",
    history: "History",
    start: "Start screening",
    menu: "Menu",
    mainNav: "Main navigation",
    fontSize: "Large text",
    language: "Language",
    disclaimer:
      "Indicative vocal screening and longitudinal monitoring. This is not a medical diagnosis and does not replace clinical evaluation.",
    source: "Source code",
    modelCard: "Model card",
    pauseMotion: "Pause motion",
    resumeMotion: "Resume motion",
    faq: "FAQ",
    product: "Product",
    resources: "Resources",
    settings: "Preferences",
  },
  es: {
    badge: "Prototipo de investigación",
    how: "Cómo funciona",
    evidence: "Evidencia",
    history: "Historial",
    start: "Comenzar cribado",
    menu: "Menú",
    mainNav: "Navegación principal",
    fontSize: "Texto grande",
    language: "Idioma",
    disclaimer: "Cribado vocal indicativo y seguimiento longitudinal. No es un diagnóstico médico ni sustituye una evaluación clínica.",
    source: "Código abierto",
    modelCard: "Ficha del modelo",
    pauseMotion: "Pausar movimiento",
    resumeMotion: "Reanudar movimiento",
    faq: "Preguntas",
    product: "Producto",
    resources: "Recursos",
    settings: "Preferencias",
  },
} as const satisfies Record<Language, unknown>;

export const HISTORY_PAGE = {
  pt: {
    title: "Histórico",
    body: "Acompanhe cada pessoa ao longo do tempo. Tudo fica salvo apenas neste dispositivo.",
  },
  en: {
    title: "History",
    body: "Follow each person over time. Everything is saved on this device only.",
  },
  es: {
    title: "Historial",
    body: "Sigue a cada persona a lo largo del tiempo. Todo se guarda solo en este dispositivo.",
  },
} as const satisfies Record<Language, unknown>;

/** What the app returns for sample 1 in each language, shown in the landing page example. */
export const EXAMPLE_SCORE: Record<Language, number> = { pt: 10, en: 4, es: 17 };

export const HOME = {
  pt: {
    title: "Um minuto de fala. Um sinal claro para cuidar da memória.",
    body: "Olhe uma cena de cozinha e conte, do seu jeito, o que está acontecendo. O VoxScreen observa como foi a sua fala e mostra um índice de apoio à triagem cognitiva.",
    start: "Começar triagem",
    demo: "Ver um resultado de exemplo",
    note: "Não existe resposta certa ou errada. Não é um diagnóstico.",
    scene: "Ilustração de uma cozinha movimentada, usada na triagem",
    mock: {
      label: "Exemplo do VoxScreen em uso: a cena da cozinha ao lado de um resultado de exemplo",
      steps: ["Instruções", "Gravação", "Resultado"],
      heard: "O que ouvimos",
      quote: "Na cozinha, um menino subiu num banquinho para pegar biscoitos no armário…",
      result: "Resultado de exemplo",
      synthetic: "Amostra sintética",
    },
    howTitle: "Três passos, um minuto",
    howBody: "Sem cadastro, sem instalar nada. Só uma conversa sobre uma imagem.",
    steps: [
      ["Observe a cena", "Olhe a cozinha com calma, no seu tempo. As instruções também podem ser ouvidas em voz alta."],
      ["Conte o que vê", "Fale por até 60 segundos, com suas palavras. Você pode parar quando quiser."],
      ["Veja o resultado", "Entenda o que apareceu na sua fala e quais são os próximos passos."],
    ],
    evidenceTitle: "Avaliado com transcrições clínicas reais",
    evidence: [
      "de AUC em validação cruzada de 5 partes",
      "de sensibilidade no limiar para atenção primária",
      "transcrições clínicas do DementiaBank Pitt Corpus",
      "do cálculo do índice acontece no seu navegador",
    ],
    evidenceNote:
      "Validação interna em transcrições em inglês. No limiar para atenção primária, a especificidade é de 65,1%. O uso em português e espanhol é experimental, ainda sem validação clínica prospectiva.",
    evidenceLink: "Ler a ficha do modelo",
    builtTitle: "Feito para quem cuida, em casa e na clínica",
    built: [
      [
        "Atenção primária",
        "Um primeiro passo rápido, com faixas ligadas ao limiar de alta sensibilidade. Ajuda a decidir quem se beneficia de uma avaliação mais completa.",
      ],
      ["Cuidadores e famílias", "Linguagem simples, texto grande e instruções em voz alta. Acompanhe cada pessoa ao longo do tempo, só neste dispositivo."],
      ["Profissionais de saúde", "Linha do tempo, transcrição, medidas e contribuições do modelo, com um relatório em PDF para a consulta."],
    ],
    bandsLabel: "Faixas do índice",
    bands: ["Baixa", "Moderada", "Elevada"],
    clinicalItems: ["Linha do tempo", "Transcrição anotada", "Medidas e referências", "Relatório em PDF"],
    careItems: ["Texto grande", "Instruções em voz alta", "Histórico local"],
    measuresTitle: "O que é observado na fala",
    markers: [
      ["Pausas", "O espaço entre trechos de fala e a duração de cada um."],
      ["Tom de voz", "Variabilidade relativa da frequência fundamental (F0 CV), sem penalizar o tom absoluto."],
      ["Cobertura da cena", "Quantos dos 12 elementos-chave da cozinha (ICUs) foram descritos."],
      ["Hesitações", "Sons de preenchimento e palavras repetidas, destacados na transcrição."],
    ],
    markersNote: "As medidas descrevem uma gravação e não determinam uma condição de saúde.",
    samplesTitle: "Compare duas amostras",
    samplesBody: "Dois exemplos sintéticos, que passam pela mesma análise de áudio, ICUs e modelo ONNX.",
    samples: [
      ["Fala contínua", "Fluxo contínuo e poucas pausas longas.", "Abrir amostra 1"],
      ["Pausas e hesitações", "Mais pausas, hesitações e repetições.", "Abrir amostra 2"],
    ],
    faqTitle: "Perguntas frequentes",
    faqBody: "O essencial antes de começar.",
    faq: [
      [
        "O VoxScreen dá um diagnóstico?",
        "Não. É uma triagem vocal indicativa: aponta se vale a pena conversar com um profissional de saúde. Não constitui diagnóstico médico nem substitui avaliação clínica.",
      ],
      [
        "Para onde vai a minha gravação?",
        "O índice é calculado no seu navegador. O áudio só vai para a transcrição na nuvem (Groq) se você concordar, e o VoxScreen não armazena gravações em servidor. O histórico fica salvo apenas neste dispositivo.",
      ],
      [
        "E se o resultado ficar elevado?",
        "Não se assuste: cansaço, barulho e muitos outros motivos podem mudar a fala. Não se baseie em uma única gravação. Salve o relatório em PDF e converse com a UBS, um geriatra ou um neurologista.",
      ],
      [
        "Funciona em português?",
        "Você pode usar em português, inglês e espanhol. O modelo foi avaliado em transcrições em inglês, então o uso em português e espanhol é experimental, ainda sem validação clínica prospectiva.",
      ],
    ],
    aboutTitle: "O que é e o que não é?",
    aboutBody:
      "VoxScreen é uma ferramenta de pesquisa para triagem vocal indicativa e acompanhamento longitudinal. O modelo ONNX foi treinado em 497 transcrições clínicas em inglês do DementiaBank Pitt Corpus (AUC 0,8498 em 5-fold CV), acompanhado de painel complementar de biomarcadores acústicos. Inspirado em Dopke et al., PUCRS (ERAMIA-RS 2025). Não substitui avaliação clínica nem fornece diagnóstico.",
    closingTitle: "Quando quiser, é só começar.",
    closingBody: "Leva cerca de um minuto. Vá no seu tempo.",
  },
  en: {
    title: "One minute of speech. A clearer signal for memory care.",
    body: "Look at a kitchen scene and tell, in your own words, what is happening. VoxScreen listens to how you describe it and shows an index that supports cognitive screening.",
    start: "Start screening",
    demo: "See an example result",
    note: "There is no right or wrong answer. This is not a diagnosis.",
    scene: "Illustration of a busy kitchen, used in the screening",
    mock: {
      label: "Example of VoxScreen in use: the kitchen scene next to an example result",
      steps: ["Instructions", "Record", "Result"],
      heard: "What we heard",
      quote: "In the kitchen, a boy has climbed onto a stool to get cookies from the cupboard…",
      result: "Example result",
      synthetic: "Synthetic sample",
    },
    howTitle: "Three steps, one minute",
    howBody: "No account and nothing to install. Just a conversation about a picture.",
    steps: [
      ["Look at the scene", "Take in the kitchen calmly, in your own time. You can also hear the instructions read aloud."],
      ["Say what you see", "Speak for up to 60 seconds, in your own words. You can stop whenever you like."],
      ["See your result", "Understand what stood out in your speech and what to do next."],
    ],
    evidenceTitle: "Evaluated on real clinical transcripts",
    evidence: [
      "AUC in 5-fold cross-validation",
      "sensitivity at the primary-care threshold",
      "clinical transcripts from the DementiaBank Pitt Corpus",
      "of the index calculation runs in your browser",
    ],
    evidenceNote:
      "Internal validation on English transcripts. Specificity at the primary-care threshold is 65.1%. Use in Portuguese and Spanish is experimental and not yet clinically validated.",
    evidenceLink: "Read the model card",
    builtTitle: "Built for the people who care, at home and in the clinic",
    built: [
      [
        "Primary care",
        "A quick first step, with bands tied to the high-sensitivity threshold. It helps you decide who would benefit from a fuller assessment.",
      ],
      ["Caregivers and families", "Plain language, large text and spoken instructions. Follow each person over time, on this device only."],
      ["Clinicians", "Timeline, transcript, measures and model contributions, with a PDF report to take to the appointment."],
    ],
    bandsLabel: "Index bands",
    bands: ["Low", "Moderate", "Elevated"],
    clinicalItems: ["Speech timeline", "Annotated transcript", "Measures and ranges", "PDF report"],
    careItems: ["Large text", "Spoken instructions", "On-device history"],
    measuresTitle: "What we look at in speech",
    markers: [
      ["Pauses", "The space between stretches of speech, and how long each one lasts."],
      ["Pitch stability", "Relative pitch variability (F0 CV) over time rather than absolute pitch thresholds."],
      ["Scene coverage", "How many of the 12 kitchen Information Content Units (ICUs) were described."],
      ["Hesitations", "Fillers and repeated words, highlighted in the transcript."],
    ],
    markersNote: "These measures describe one recording and do not determine a health condition.",
    samplesTitle: "Compare two samples",
    samplesBody: "Two synthetic examples that run through the same audio, ICU and ONNX model analysis.",
    samples: [
      ["Continuous speech", "A steady flow with few long pauses.", "Open sample 1"],
      ["Pauses and hesitations", "More pauses, hesitations and repetitions.", "Open sample 2"],
    ],
    faqTitle: "Frequently asked questions",
    faqBody: "The essentials before you start.",
    faq: [
      [
        "Does VoxScreen give a diagnosis?",
        "No. It is an indicative vocal screening: it suggests whether it is worth talking to a health professional. It is not a medical diagnosis and does not replace clinical evaluation.",
      ],
      [
        "Where does my recording go?",
        "The index is calculated in your browser. Audio goes to cloud transcription (Groq) only if you agree, and VoxScreen does not store recordings on any server. Your history is saved on this device only.",
      ],
      [
        "What if the result is elevated?",
        "Try not to worry: tiredness, noise and many other things can change how we speak. Never rely on a single recording alone. Save the PDF report and talk to primary care, geriatrics or neurology.",
      ],
      [
        "Which languages does it work in?",
        "You can use it in English, Portuguese and Spanish. The model was evaluated on English transcripts, so use in Portuguese and Spanish is experimental and not yet clinically validated.",
      ],
    ],
    aboutTitle: "What is it, and what is it not?",
    aboutBody:
      "VoxScreen is a research tool for indicative vocal screening and longitudinal monitoring. Its ONNX classifier was trained on 497 English clinical transcripts from the DementiaBank Pitt Corpus (5-fold CV AUC 0.8498), paired with a complementary acoustic biomarkers and quality panel. Inspired by Dopke et al., PUCRS (ERAMIA-RS 2025). It does not replace clinical evaluation and is not a diagnosis.",
    closingTitle: "Start whenever you are ready.",
    closingBody: "It takes about a minute. Go at your own pace.",
  },
  es: {
    title: "Un minuto de habla. Una señal clara para cuidar la memoria.",
    body: "Mira una escena de cocina y cuenta, a tu manera, lo que sucede. VoxScreen observa cómo fue tu habla y muestra un índice de apoyo al cribado cognitivo.",
    start: "Comenzar cribado",
    demo: "Ver un resultado de ejemplo",
    note: "No hay respuestas correctas ni incorrectas. No es un diagnóstico.",
    scene: "Ilustración de una cocina ajetreada, usada en el cribado",
    mock: {
      label: "Ejemplo de VoxScreen en uso: la escena de la cocina junto a un resultado de ejemplo",
      steps: ["Instrucciones", "Grabación", "Resultado"],
      heard: "Lo que escuchamos",
      quote: "En la cocina, un niño se subió a un taburete para sacar galletas del armario…",
      result: "Resultado de ejemplo",
      synthetic: "Muestra sintética",
    },
    howTitle: "Tres pasos, un minuto",
    howBody: "Sin registro y sin instalar nada. Solo una conversación sobre una imagen.",
    steps: [
      ["Observa la escena", "Mira la cocina con calma, a tu ritmo. También puedes escuchar las instrucciones en voz alta."],
      ["Cuenta lo que ves", "Habla hasta 60 segundos, con tus palabras. Puedes parar cuando quieras."],
      ["Mira tu resultado", "Entiende qué se notó en tu habla y cuáles son los próximos pasos."],
    ],
    evidenceTitle: "Evaluado con transcripciones clínicas reales",
    evidence: [
      "de AUC en validación cruzada de 5 partes",
      "de sensibilidad en el umbral de atención primaria",
      "transcripciones clínicas del DementiaBank Pitt Corpus",
      "del cálculo del índice ocurre en tu navegador",
    ],
    evidenceNote:
      "Validación interna con transcripciones en inglés. En el umbral de atención primaria, la especificidad es del 65,1%. El uso en español y portugués es experimental, aún sin validación clínica prospectiva.",
    evidenceLink: "Leer la ficha del modelo",
    builtTitle: "Hecho para quienes cuidan, en casa y en la clínica",
    built: [
      [
        "Atención primaria",
        "Un primer paso rápido, con rangos ligados al umbral de alta sensibilidad. Ayuda a decidir quién se beneficia de una evaluación más completa.",
      ],
      ["Cuidadores y familias", "Lenguaje sencillo, texto grande e instrucciones en voz alta. Sigue a cada persona a lo largo del tiempo, solo en este dispositivo."],
      ["Profesionales de salud", "Línea de tiempo, transcripción, medidas y contribuciones del modelo, con un informe en PDF para la consulta."],
    ],
    bandsLabel: "Rangos del índice",
    bands: ["Baja", "Moderada", "Elevada"],
    clinicalItems: ["Línea de tiempo", "Transcripción anotada", "Medidas y referencias", "Informe en PDF"],
    careItems: ["Texto grande", "Instrucciones en voz alta", "Historial local"],
    measuresTitle: "Qué se observa en el habla",
    markers: [
      ["Pausas", "El espacio entre tramos de habla y cuánto dura cada uno."],
      ["Estabilidad tonal", "Variabilidad relativa de la frecuencia fundamental (F0 CV) en lugar de umbrales de tono absoluto."],
      ["Cobertura de escena", "Cuántos de los 12 elementos clave de la cocina (ICUs) se describieron."],
      ["Vacilaciones", "Muletillas y palabras repetidas, destacadas en la transcripción."],
    ],
    markersNote: "Estas medidas describen una grabación y no determinan una condición de salud.",
    samplesTitle: "Compara dos muestras",
    samplesBody: "Dos ejemplos sintéticos que pasan por el mismo análisis de audio, ICUs y modelo ONNX.",
    samples: [
      ["Habla fluida", "Un flujo continuo con pocas pausas largas.", "Abrir muestra 1"],
      ["Pausas y vacilaciones", "Más pausas, vacilaciones y repeticiones.", "Abrir muestra 2"],
    ],
    faqTitle: "Preguntas frecuentes",
    faqBody: "Lo esencial antes de empezar.",
    faq: [
      [
        "¿VoxScreen da un diagnóstico?",
        "No. Es un cribado vocal indicativo: sugiere si vale la pena hablar con un profesional de salud. No es un diagnóstico médico ni sustituye una evaluación clínica.",
      ],
      [
        "¿A dónde va mi grabación?",
        "El índice se calcula en tu navegador. El audio solo va a la transcripción en la nube (Groq) si aceptas, y VoxScreen no guarda grabaciones en servidores. El historial se guarda solo en este dispositivo.",
      ],
      [
        "¿Y si el resultado sale elevado?",
        "No te asustes: el cansancio, el ruido y muchos otros motivos pueden cambiar el habla. Nunca te bases en una sola grabación. Guarda el informe en PDF y habla con atención primaria, geriatría o neurología.",
      ],
      [
        "¿Funciona en español?",
        "Puedes usarlo en español, portugués e inglés. El modelo se evaluó con transcripciones en inglés, así que el uso en español y portugués es experimental, aún sin validación clínica prospectiva.",
      ],
    ],
    aboutTitle: "¿Qué es y qué no es?",
    aboutBody:
      "VoxScreen es una herramienta de investigación para cribado vocal indicativo y seguimiento longitudinal. Su modelo ONNX fue evaluado por validación cruzada en 497 transcripciones clínicas en inglés del DementiaBank Pitt Corpus (AUC 0,8498 en 5-fold CV). El uso en español y portugués es una adaptación cross-lingual experimental aún sin validación clínica prospectiva. Inspirado en Dopke et al., PUCRS (ERAMIA-RS 2025). No sustituye una evaluación profesional ni constituye un diagnóstico.",
    closingTitle: "Cuando quieras, empezamos.",
    closingBody: "Toma cerca de un minuto. Ve a tu ritmo.",
  },
} as const satisfies Record<Language, unknown>;

/** Labels for the screening app: progress steps and the plain-language summary tiles. */
export const FLOW = {
  pt: {
    progress: "Etapas da triagem",
    steps: ["Instruções", "Gravação", "Resultado"],
    upTo: "Até 60 segundos",
    glance: "Resumo desta gravação",
    tiles: { scene: "Elementos da cena citados", pauses: "Pausas por minuto", pace: "Palavras por minuto", speech: "Tempo de fala" },
    of: "de",
  },
  en: {
    progress: "Screening steps",
    steps: ["Instructions", "Record", "Result"],
    upTo: "Up to 60 seconds",
    glance: "This recording at a glance",
    tiles: { scene: "Scene details mentioned", pauses: "Pauses per minute", pace: "Words per minute", speech: "Speech time" },
    of: "of",
  },
  es: {
    progress: "Etapas del cribado",
    steps: ["Instrucciones", "Grabación", "Resultado"],
    upTo: "Hasta 60 segundos",
    glance: "Resumen de esta grabación",
    tiles: { scene: "Elementos de la escena citados", pauses: "Pausas por minuto", pace: "Palabras por minuto", speech: "Tiempo de habla" },
    of: "de",
  },
} as const satisfies Record<Language, unknown>;

export const RESULT = {
  pt: {
    title: "Seu resultado",
    demoTitle: "Resultado de exemplo",
    demoNote: "Amostra sintética, não é a gravação de uma pessoa.",
    summary: {
      low: "Nesta gravação, a sua fala ficou dentro do que esperamos.",
      moderate:
        "Alguns pontos da sua fala chamaram um pouco a atenção. Isso pode acontecer por muitos motivos, como cansaço ou barulho, e uma única gravação não basta para saber.",
      elevated:
        "Vários pontos desta gravação ficaram diferentes do esperado. Isso não é um diagnóstico, mas vale a pena conversar com um profissional de saúde.",
    },
    inconclusiveNote: "Isso não diz nada sobre a sua memória.",
    nextTitle: "Próximos passos",
    next: {
      low: [
        "Repita a triagem em 3 a 6 meses, no mesmo perfil, para acompanhar ao longo do tempo.",
        "Se algo na sua memória preocupa você, converse com um profissional de saúde mesmo assim.",
      ],
      moderate: [
        "Repita a gravação em um lugar silencioso, quando estiver descansado.",
        "Se o resultado continuar assim, ou se houver queixas de memória, procure a UBS ou um geriatra.",
        "Leve o relatório em PDF para a consulta.",
      ],
      elevated: [
        "Salve o relatório em PDF.",
        "Agende uma avaliação na UBS, com geriatra ou neurologista.",
        "Não se baseie em uma única gravação.",
      ],
    },
    experimental: "O uso em português é experimental, ainda sem validação clínica prospectiva.",
    saveReport: "Salvar relatório (PDF)",
    clinicianTitle: "Visão clínica",
    clinicianBody: "Linha do tempo, transcrição, medidas, evidências e histórico",
    show: "Mostrar",
    hide: "Ocultar",
    facts: {
      signal: "Qualidade do som",
      speech: "Tempo de fala",
      bands: "Faixas do índice",
      version: "Versão",
      baseline: "Linha de base pessoal",
    },
    sessions: "sessões",
    tabs: { speech: "Fala", scene: "Cena", measures: "Medidas", model: "Modelo", history: "Histórico" },
    options: "Opções de transcrição",
    samplesLead: "Quer só conhecer?",
  },
  en: {
    title: "Your result",
    demoTitle: "Example result",
    demoNote: "Synthetic sample, not a real person's recording.",
    summary: {
      low: "In this recording, your speech was within the range we expect.",
      moderate:
        "Some things in your speech stood out a little. That can happen for many reasons, such as tiredness or noise, and one recording is not enough to know.",
      elevated:
        "Several things in this recording were different from what we expect. This is not a diagnosis, but it is worth talking to a health professional.",
    },
    inconclusiveNote: "This says nothing about your memory.",
    nextTitle: "Next steps",
    next: {
      low: [
        "Repeat the screening in 3 to 6 months, under the same profile, to follow it over time.",
        "If anything about your memory worries you, talk to a health professional anyway.",
      ],
      moderate: [
        "Record again in a quiet place, when you are rested.",
        "If the result stays the same, or you have memory concerns, see your primary care clinic.",
        "Take the PDF report with you.",
      ],
      elevated: [
        "Save the PDF report.",
        "Book a follow-up with primary care, geriatrics or neurology.",
        "Never rely on a single recording alone.",
      ],
    },
    experimental: "",
    saveReport: "Save report (PDF)",
    clinicianTitle: "Clinician view",
    clinicianBody: "Timeline, transcript, measures, model evidence and history",
    show: "Show",
    hide: "Hide",
    facts: { signal: "Sound quality", speech: "Speech time", bands: "Index bands", version: "Version", baseline: "Personal baseline" },
    sessions: "sessions",
    tabs: { speech: "Speech", scene: "Scene", measures: "Measures", model: "Model", history: "History" },
    options: "Transcription options",
    samplesLead: "Just looking?",
  },
  es: {
    title: "Tu resultado",
    demoTitle: "Resultado de ejemplo",
    demoNote: "Muestra sintética, no es la grabación de una persona.",
    summary: {
      low: "En esta grabación, tu habla quedó dentro de lo que esperamos.",
      moderate:
        "Algunos puntos de tu habla llamaron un poco la atención. Esto puede pasar por muchos motivos, como el cansancio o el ruido, y una sola grabación no basta para saberlo.",
      elevated:
        "Varios puntos de esta grabación fueron distintos de lo esperado. Esto no es un diagnóstico, pero vale la pena hablar con un profesional de salud.",
    },
    inconclusiveNote: "Esto no dice nada sobre tu memoria.",
    nextTitle: "Próximos pasos",
    next: {
      low: [
        "Repite el cribado en 3 a 6 meses, en el mismo perfil, para seguirlo a lo largo del tiempo.",
        "Si algo de tu memoria te preocupa, habla con un profesional de salud de todos modos.",
      ],
      moderate: [
        "Repite la grabación en un lugar tranquilo, cuando hayas descansado.",
        "Si el resultado sigue igual, o si hay quejas de memoria, acude a tu centro de atención primaria.",
        "Lleva el informe en PDF a la consulta.",
      ],
      elevated: [
        "Guarda el informe en PDF.",
        "Pide una evaluación en atención primaria, geriatría o neurología.",
        "Nunca te bases en una sola grabación.",
      ],
    },
    experimental: "El uso en español es experimental, aún sin validación clínica prospectiva.",
    saveReport: "Guardar informe (PDF)",
    clinicianTitle: "Vista clínica",
    clinicianBody: "Línea de tiempo, transcripción, medidas, evidencia e historial",
    show: "Mostrar",
    hide: "Ocultar",
    facts: {
      signal: "Calidad del sonido",
      speech: "Tiempo de habla",
      bands: "Rangos del índice",
      version: "Versión",
      baseline: "Línea base personal",
    },
    sessions: "sesiones",
    tabs: { speech: "Habla", scene: "Escena", measures: "Medidas", model: "Modelo", history: "Historial" },
    options: "Opciones de transcripción",
    samplesLead: "¿Solo quieres conocerlo?",
  },
} as const satisfies Record<Language, unknown>;
