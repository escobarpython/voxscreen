import type { Language } from "@/lib/i18n";

/** Interface text for the shared chrome, the landing page and the result summary. */

export const CONTACT_EMAIL = "pedro@sterra.dev";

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
    clinics: "Para clínicas",
    privacy: "Privacidade",
    contact: "Contato",
    product: "Produto",
    resources: "Recursos",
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
    clinics: "For clinics",
    privacy: "Privacy",
    contact: "Contact",
    product: "Product",
    resources: "Resources",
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
    clinics: "Para clínicas",
    privacy: "Privacidad",
    contact: "Contacto",
    product: "Producto",
    resources: "Recursos",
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

/** Browser tab title and page description, as [title, description]. */
export const META = {
  pt: {
    home: ["VoxScreen: triagem cognitiva a partir de um minuto de fala", "Descreva uma imagem em voz alta e veja se vale a pena fazer uma avaliação de memória mais completa. Um apoio à triagem, não um diagnóstico."],
    screen: ["Triagem | VoxScreen", "Descreva a imagem em voz alta por até um minuto e veja o resultado da triagem. Não é um diagnóstico."],
    history: ["Histórico | VoxScreen", "Acompanhe as triagens salvas neste dispositivo."],
  },
  en: {
    home: ["VoxScreen: cognitive screening from one minute of speech", "Describe a picture out loud and see whether a fuller memory check may be worth it. A screening aid, not a diagnosis."],
    screen: ["Screening | VoxScreen", "Describe the picture out loud for up to one minute and see your screening result. This is not a diagnosis."],
    history: ["History | VoxScreen", "Follow the screenings saved on this device."],
  },
  es: {
    home: ["VoxScreen: cribado cognitivo a partir de un minuto de habla", "Describe una imagen en voz alta y mira si vale la pena una evaluación de memoria más completa. Una ayuda para el cribado, no un diagnóstico."],
    screen: ["Cribado | VoxScreen", "Describe la imagen en voz alta durante un minuto como máximo y mira el resultado del cribado. No es un diagnóstico."],
    history: ["Historial | VoxScreen", "Sigue los cribados guardados en este dispositivo."],
  },
} as const satisfies Record<Language, unknown>;

/** Landing page. Every figure written here is checked against ml/benchmark.json, the model card and the README in tests/landing.test.ts. */
export const HOME = {
  pt: {
    title: "Triagem cognitiva a partir de um minuto de fala.",
    body: "Descreva uma imagem em voz alta. O VoxScreen indica se vale a pena fazer uma avaliação de memória mais completa.",
    start: "Começar triagem",
    pilot: "Fale conosco sobre um piloto",
    pilotSubject: "Piloto do VoxScreen",
    note: "Um apoio à triagem, não um diagnóstico.",
    example: {
      play: "Ouvir exemplo",
      pause: "Pausar exemplo",
      voice: "O exemplo usa uma voz sintética.",
      label: "Voz sintética:",
      error: "Não conseguimos tocar o exemplo agora. Tente de novo.",
    },
    scene: {
      description: "Ilustração de uma feira na praça, com barraca de frutas, homem tocando violão, menina com balão, bicicleta e dois pombos.",
      parts: { stand: "Barraca de frutas", guitarist: "Violão", girl: "Menina com balão", bicycle: "Bicicleta", pigeons: "Pombos" },
    },
    why: {
      title: "A maioria dos casos de demência não é diagnosticada.",
      facts: [
        ["Mais de 55 milhões", "de pessoas vivem com demência no mundo"],
        ["Cerca de 10 milhões", "de casos novos surgem a cada ano"],
      ],
      gaps: [
        ["~75%", "sem diagnóstico no mundo"],
        ["Até 90%", "sem diagnóstico em países de renda baixa e média"],
      ],
      legend: ["Com diagnóstico", "Sem diagnóstico"],
      source: "Fontes: OMS, 2023; Alzheimer's Disease International, World Alzheimer Report.",
    },
    howTitle: "Três passos, um minuto",
    steps: [
      ["Observe a cena", "Todos veem a mesma imagem de uma cozinha. As instruções também podem ser ouvidas."],
      ["Conte o que vê", "Fale por até 60 segundos, com suas palavras."],
      ["Veja o resultado", "Um nível de atenção de 0 a 100: quanto maior, mais sinais de alerta. E o que fazer em seguida."],
    ],
    compare: {
      title: "A mesma cena, dois jeitos de falar",
      names: ["Fala contínua", "Mais hesitações"],
      legend: { scene: "Elemento da cena", hesitation: "Hesitação", repetition: "Repetição" },
      stats: ["Elementos da cena", "Hesitações por 100 palavras", "Nível de atenção"],
      of: "de 100",
      open: "Abrir exemplo",
      scored: "O modelo tem 18 medidas de palavras, gramática e conteúdo da cena. Em português só 8 entram no nível, porque as outras dependem do inglês. Pausas, tom de voz e sons como “hum” aparecem à parte e não entram no nível.",
      note: "Quanto maior o nível, mais sinais de alerta. Em português ele é experimental. Trechos de duas amostras sintéticas; os números valem para a amostra inteira.",
    },
    pathsTitle: "Feito para casa e para a clínica",
    family: {
      title: "Para pessoas e famílias",
      body: "Faça o teste sozinho ou ao lado de alguém de quem você cuida. Sem cadastro e sem instalar nada.",
      items: ["Texto grande e instruções em voz alta", "Próximos passos em linguagem simples", "Histórico salvo só neste dispositivo"],
    },
    clinic: {
      title: "Para clínicas e equipes de saúde",
      body: "Um primeiro passo de um minuto, que ajuda a decidir quem deve fazer a avaliação completa.",
      steps: [
        ["VoxScreen", "Cerca de 60 segundos, sem especialista. O limiar é ajustado para alta sensibilidade."],
        ["Profissional de saúde", "Revê a transcrição e o relatório em PDF e avalia quem foi sinalizado com MEEM ou MoCA, em 10 a 15 minutos."],
      ],
    },
    evidence: {
      title: "A evidência, com seus limites",
      auc: "de AUC em validação cruzada de 5 partes (IC 95% 0,844–0,904), com 497 transcrições clínicas em inglês do DementiaBank Pitt Corpus.",
      sensitivity: ["Sensibilidade", "218 de 256 transcrições de pessoas com demência foram sinalizadas; 38 passaram sem alerta."],
      specificity: ["Especificidade", "178 de 241 transcrições do grupo controle foram liberadas; 63 foram alarmes falsos."],
      threshold: "Taxas no limiar para atenção primária (nível 39,3)",
      limits: [
        ["Só validação interna", "Os dados não identificam os participantes, então a mesma pessoa pode estar no treino e no teste. Ainda sem dados externos."],
        ["Treinado com idosos, em inglês", "Para pessoas mais jovens o resultado é menos certo. Português e espanhol são experimentais, sem validação clínica."],
        ["Um alerta não é um achado", "Onde 5–10% das pessoas têm demência, estima-se que só 14,6–26,6% dos alertas estejam certos."],
      ],
      model: "O VoxScreen usa o Vox-1, nosso próprio modelo leve, treinado em inglês. Ele calcula o nível no seu navegador, a partir da transcrição.",
      link: "Ler a ficha do modelo Vox-1",
    },
    privacy: {
      title: "Para onde vai a sua voz?",
      body: "O nível é calculado no seu navegador. O VoxScreen não armazena gravações em servidor. Você escolhe como a fala é transcrita.",
      routes: [
        ["Transcrição na nuvem", "O áudio vai para a Groq só se você concordar. Sem consentimento, o servidor recusa.", "Sai do aparelho"],
        ["Fala do navegador", "Nada vai para a Groq, mas o navegador pode usar o serviço de voz do fabricante.", "Pode sair do aparelho"],
        ["Digitação manual", "Se o navegador não tiver reconhecimento de fala, você digita a transcrição e o áudio não é enviado.", "Fica no aparelho"],
      ],
    },
    roadmap: {
      title: "Para onde vamos",
      body: "Hoje o VoxScreen é um protótipo de pesquisa. Nada disto está pronto ainda.",
      tag: "Planejado",
      items: [
        ["Validação externa", "Testar com dados novos, separados por participante."],
        ["Português e espanhol", "Validar os dois idiomas com falantes nativos."],
        ["Piloto na atenção primária", "Testar o fluxo de duas etapas com uma equipe de saúde."],
        ["Integração com sistemas de saúde", "Levar os resultados aos prontuários que as equipes já usam."],
      ],
    },
    faqTitle: "Perguntas frequentes",
    faq: [
      [
        "O VoxScreen dá um diagnóstico?",
        "Não. É uma triagem vocal indicativa: aponta se vale a pena conversar com um profissional de saúde. Não constitui diagnóstico médico nem substitui avaliação clínica.",
      ],
      [
        "E se o nível ficar alto?",
        "Não se assuste: cansaço, barulho e muitos outros motivos podem mudar a fala. Não se baseie em uma única gravação. Salve o relatório em PDF e converse com a UBS, um geriatra ou um neurologista.",
      ],
      [
        "E se a gravação ficar curta demais?",
        "Gravações com menos de 10 segundos, menos de 40 palavras ou menos de 3 elementos da cena não recebem um nível. O VoxScreen mostra o resultado como inconclusivo e convida você a gravar de novo.",
      ],
    ],
  },
  en: {
    title: "Cognitive screening from one minute of speech.",
    body: "Describe a picture out loud. VoxScreen tells you whether a fuller memory check may be worth it.",
    start: "Start screening",
    pilot: "Talk to us about a pilot",
    pilotSubject: "VoxScreen pilot",
    note: "A screening aid, not a diagnosis.",
    example: {
      play: "Hear example",
      pause: "Pause example",
      voice: "The example uses a synthetic voice.",
      label: "Synthetic voice:",
      error: "We couldn't play the example just now. Please try again.",
    },
    scene: {
      description: "Illustration of a market in a town square, with a fruit stand, a man playing guitar, a girl with a balloon, a bicycle and two pigeons.",
      parts: { stand: "Fruit stand", guitarist: "Guitar", girl: "Girl with balloon", bicycle: "Bicycle", pigeons: "Pigeons" },
    },
    why: {
      title: "Most dementia goes undiagnosed.",
      facts: [
        ["55 million+", "people live with dementia worldwide"],
        ["~10 million", "new cases every year"],
      ],
      gaps: [
        ["~75%", "undiagnosed worldwide"],
        ["Up to 90%", "undiagnosed in low- and middle-income countries"],
      ],
      legend: ["Diagnosed", "Undiagnosed"],
      source: "Sources: WHO, 2023; Alzheimer's Disease International, World Alzheimer Report.",
    },
    howTitle: "Three steps, one minute",
    steps: [
      ["Look at the scene", "Everyone sees the same kitchen picture. You can also hear the instructions."],
      ["Say what you see", "Speak for up to 60 seconds, in your own words."],
      ["See your result", "An attention level from 0 to 100: higher means more warning signs. And what to do next."],
    ],
    compare: {
      title: "Same scene, two ways of speaking",
      names: ["Continuous speech", "More hesitations"],
      legend: { scene: "Scene element", hesitation: "Hesitation", repetition: "Repetition" },
      stats: ["Scene elements", "Hesitations per 100 words", "Attention level"],
      of: "of 100",
      open: "Open example",
      scored: "The level uses 18 measures of wording, grammar and scene content. Pauses, pitch and sounds like “um” are shown separately and are not in the level.",
      note: "A higher level means more warning signs. Excerpts from two synthetic samples; figures cover each full sample.",
    },
    pathsTitle: "Built for home and for the clinic",
    family: {
      title: "For people and families",
      body: "Take the test yourself, or sit with someone you care for. No account and nothing to install.",
      items: ["Large text and spoken instructions", "Next steps in plain language", "History saved on this device only"],
    },
    clinic: {
      title: "For clinics and health teams",
      body: "A one-minute first step that helps you decide who should have the full assessment.",
      steps: [
        ["VoxScreen", "About 60 seconds, no specialist needed. The threshold is set for high sensitivity."],
        ["Clinician", "Reviews the transcript and PDF report, then tests the people flagged with MMSE or MoCA, in 10 to 15 minutes."],
      ],
    },
    evidence: {
      title: "The evidence, with its limits",
      auc: "AUC in 5-fold cross-validation (95% CI 0.844–0.904) on 497 English clinical transcripts from the DementiaBank Pitt Corpus.",
      sensitivity: ["Sensitivity", "218 of 256 transcripts from people with dementia were flagged; 38 were missed."],
      specificity: ["Specificity", "178 of 241 control transcripts were cleared; 63 were false alarms."],
      threshold: "Rates at the primary-care threshold (level 39.3)",
      limits: [
        ["Internal validation only", "The data does not identify participants, so the same person may be in both training and test. Not yet tested on outside data."],
        ["Trained on older adults, in English", "Results for younger people are less certain. Portuguese and Spanish are experimental, with no clinical validation."],
        ["A flag is not a finding", "Where 5–10% of people have dementia, an estimated 14.6–26.6% of flags would be correct."],
      ],
      model: "Powered by Vox-1, our own lightweight model. It calculates the level in your browser, from the transcript.",
      link: "Read the Vox-1 model card",
    },
    privacy: {
      title: "Where does your voice go?",
      body: "The level is calculated in your browser. VoxScreen does not store recordings on any server. You choose how your speech is transcribed.",
      routes: [
        ["Cloud transcription", "Audio goes to Groq only if you agree. Without consent, the server refuses it.", "Leaves device"],
        ["Browser speech", "Nothing goes to Groq, but your browser may use its vendor's speech service.", "May leave device"],
        ["Typed by hand", "If your browser has no speech recognition, you type the transcript and the audio is not sent anywhere.", "Stays on device"],
      ],
    },
    roadmap: {
      title: "Where we're going",
      body: "VoxScreen is a research prototype today. None of this is done yet.",
      tag: "Planned",
      items: [
        ["External validation", "Test on new data, separated by participant."],
        ["Portuguese and Spanish", "Validate both languages with native speakers."],
        ["Primary care pilot", "Try the two-step workflow with a health team."],
        ["Health system integration", "Bring results into the records teams already use."],
      ],
    },
    faqTitle: "Frequently asked questions",
    faq: [
      [
        "Does VoxScreen give a diagnosis?",
        "No. It is an indicative vocal screening: it suggests whether it is worth talking to a health professional. It is not a medical diagnosis and does not replace clinical evaluation.",
      ],
      [
        "What if the level is high?",
        "Try not to worry: tiredness, noise and many other things can change how we speak. Never rely on a single recording alone. Save the PDF report and talk to primary care, geriatrics or neurology.",
      ],
      [
        "What if the recording is too short?",
        "Recordings under 10 seconds, under 40 words, or with fewer than 3 scene elements do not get a level. VoxScreen shows the result as inconclusive and invites you to record again.",
      ],
    ],
  },
  es: {
    title: "Cribado cognitivo a partir de un minuto de habla.",
    body: "Describe una imagen en voz alta. VoxScreen te indica si vale la pena una evaluación de memoria más completa.",
    start: "Comenzar cribado",
    pilot: "Hablemos de un piloto",
    pilotSubject: "Piloto de VoxScreen",
    note: "Una ayuda para el cribado, no un diagnóstico.",
    example: {
      play: "Escuchar ejemplo",
      pause: "Pausar ejemplo",
      voice: "El ejemplo usa una voz sintética.",
      label: "Voz sintética:",
      error: "No pudimos reproducir el ejemplo ahora. Inténtalo de nuevo.",
    },
    scene: {
      description: "Ilustración de un mercado en la plaza, con un puesto de frutas, un hombre que toca la guitarra, una niña con un globo, una bicicleta y dos palomas.",
      parts: { stand: "Puesto de frutas", guitarist: "Guitarra", girl: "Niña con globo", bicycle: "Bicicleta", pigeons: "Palomas" },
    },
    why: {
      title: "La mayoría de los casos de demencia no se diagnostica.",
      facts: [
        ["Más de 55 millones", "de personas viven con demencia en el mundo"],
        ["Cerca de 10 millones", "de casos nuevos cada año"],
      ],
      gaps: [
        ["~75%", "sin diagnóstico en el mundo"],
        ["Hasta 90%", "sin diagnóstico en países de ingresos bajos y medios"],
      ],
      legend: ["Con diagnóstico", "Sin diagnóstico"],
      source: "Fuentes: OMS, 2023; Alzheimer's Disease International, World Alzheimer Report.",
    },
    howTitle: "Tres pasos, un minuto",
    steps: [
      ["Observa la escena", "Todos ven la misma imagen de una cocina. También puedes escuchar las instrucciones."],
      ["Cuenta lo que ves", "Habla hasta 60 segundos, con tus palabras."],
      ["Mira tu resultado", "Un nivel de atención de 0 a 100: cuanto más alto, más señales de alerta. Y qué hacer después."],
    ],
    compare: {
      title: "La misma escena, dos formas de hablar",
      names: ["Habla fluida", "Más vacilaciones"],
      legend: { scene: "Elemento de la escena", hesitation: "Vacilación", repetition: "Repetición" },
      stats: ["Elementos de la escena", "Vacilaciones por 100 palabras", "Nivel de atención"],
      of: "de 100",
      open: "Abrir ejemplo",
      scored: "El modelo tiene 18 medidas de palabras, gramática y contenido de la escena. En español solo 8 entran en el nivel, porque las demás dependen del inglés. Las pausas, el tono y los sonidos como “eh” se muestran aparte y no entran en el nivel.",
      note: "Cuanto más alto el nivel, más señales de alerta. En español es experimental. Fragmentos de dos muestras sintéticas; las cifras corresponden a la muestra completa.",
    },
    pathsTitle: "Hecho para la casa y para la clínica",
    family: {
      title: "Para personas y familias",
      body: "Haz la prueba por tu cuenta o junto a alguien a quien cuidas. Sin registro y sin instalar nada.",
      items: ["Texto grande e instrucciones en voz alta", "Próximos pasos en lenguaje sencillo", "Historial guardado solo en este dispositivo"],
    },
    clinic: {
      title: "Para clínicas y equipos de salud",
      body: "Un primer paso de un minuto que ayuda a decidir quién debe hacer la evaluación completa.",
      steps: [
        ["VoxScreen", "Cerca de 60 segundos, sin especialista. El umbral se ajusta para una alta sensibilidad."],
        ["Profesional de salud", "Revisa la transcripción y el informe en PDF, y evalúa a quienes fueron señalados con MMSE o MoCA, en 10 a 15 minutos."],
      ],
    },
    evidence: {
      title: "La evidencia, con sus límites",
      auc: "de AUC en validación cruzada de 5 partes (IC 95% 0,844–0,904), con 497 transcripciones clínicas en inglés del DementiaBank Pitt Corpus.",
      sensitivity: ["Sensibilidad", "218 de 256 transcripciones de personas con demencia fueron señaladas; 38 pasaron sin alerta."],
      specificity: ["Especificidad", "178 de 241 transcripciones del grupo de control fueron descartadas; 63 fueron falsas alarmas."],
      threshold: "Tasas en el umbral de atención primaria (nivel 39,3)",
      limits: [
        ["Solo validación interna", "Los datos no identifican a los participantes, así que la misma persona puede estar en entrenamiento y prueba. Aún sin datos externos."],
        ["Entrenado con personas mayores, en inglés", "Para personas más jóvenes el resultado es menos seguro. Español y portugués son experimentales, sin validación clínica."],
        ["Una alerta no es un hallazgo", "Donde el 5–10% de las personas tiene demencia, se estima que solo el 14,6–26,6% de las alertas sería correcto."],
      ],
      model: "VoxScreen usa Vox-1, nuestro propio modelo ligero, entrenado en inglés. Calcula el nivel en tu navegador, a partir de la transcripción.",
      link: "Leer la ficha del modelo Vox-1",
    },
    privacy: {
      title: "¿A dónde va tu voz?",
      body: "El nivel se calcula en tu navegador. VoxScreen no guarda grabaciones en servidores. Tú eliges cómo se transcribe tu voz.",
      routes: [
        ["Transcripción en la nube", "El audio va a Groq solo si aceptas. Sin consentimiento, el servidor lo rechaza.", "Sale del equipo"],
        ["Voz del navegador", "Nada va a Groq, pero el navegador puede usar el servicio de voz del fabricante.", "Puede salir del equipo"],
        ["Escritura manual", "Si tu navegador no tiene reconocimiento de voz, escribes la transcripción y el audio no se envía.", "Queda en el equipo"],
      ],
    },
    roadmap: {
      title: "Hacia dónde vamos",
      body: "Hoy VoxScreen es un prototipo de investigación. Nada de esto está listo todavía.",
      tag: "Planeado",
      items: [
        ["Validación externa", "Probar con datos nuevos, separados por participante."],
        ["Portugués y español", "Validar ambos idiomas con hablantes nativos."],
        ["Piloto en atención primaria", "Probar el flujo de dos pasos con un equipo de salud."],
        ["Integración con sistemas de salud", "Llevar los resultados a los registros que los equipos ya usan."],
      ],
    },
    faqTitle: "Preguntas frecuentes",
    faq: [
      [
        "¿VoxScreen da un diagnóstico?",
        "No. Es un cribado vocal indicativo: señala si vale la pena hablar con un profesional de salud. No es un diagnóstico médico ni sustituye una evaluación clínica.",
      ],
      [
        "¿Y si el nivel sale alto?",
        "No te asustes: el cansancio, el ruido y muchos otros motivos pueden cambiar el habla. Nunca te bases en una sola grabación. Guarda el informe en PDF y habla con atención primaria, geriatría o neurología.",
      ],
      [
        "¿Y si la grabación es demasiado corta?",
        "Las grabaciones de menos de 10 segundos, menos de 40 palabras o menos de 3 elementos de la escena no reciben un nivel. VoxScreen muestra el resultado como inconcluso y te invita a grabar de nuevo.",
      ],
    ],
  },
} as const satisfies Record<Language, unknown>;

/** Labels for the screening app: progress steps and the plain-language summary tiles. */
export const FLOW = {
  pt: {
    progress: "Etapas da triagem",
    steps: ["Instruções", "Gravação", "Resultado"],
    upTo: "Até 60 segundos",
    glance: "Resumo desta gravação",
    tiles: { pauses: "Pausas por minuto", pace: "Palavras por minuto", speech: "Tempo de fala" },
  },
  en: {
    progress: "Screening steps",
    steps: ["Instructions", "Record", "Result"],
    upTo: "Up to 60 seconds",
    glance: "This recording at a glance",
    tiles: { pauses: "Pauses per minute", pace: "Words per minute", speech: "Speech time" },
  },
  es: {
    progress: "Etapas del cribado",
    steps: ["Instrucciones", "Grabación", "Resultado"],
    upTo: "Hasta 60 segundos",
    glance: "Resumen de esta grabación",
    tiles: { pauses: "Pausas por minuto", pace: "Palabras por minuto", speech: "Tiempo de habla" },
  },
} as const satisfies Record<Language, unknown>;

export const RESULT = {
  pt: {
    /** The one headline of the result page. */
    count: "{n} de {total} elementos citados",
    scene: { cited: "Em cor, os elementos citados", outlined: "Em contorno, os outros elementos", key: "Em cor, o que foi citado. Em contorno, os outros elementos da contagem. O fundo claro não conta." },
    demoNote: "Este é um resultado de exemplo, de uma amostra sintética. Não é a gravação de uma pessoa.",
    summary: {
      low: "Nesta gravação, a sua fala ficou dentro do que esperamos.",
      moderate:
        "Alguns pontos da sua fala chamaram um pouco a atenção. Isso pode acontecer por muitos motivos, como cansaço ou barulho, e uma única gravação não basta para saber.",
      elevated:
        "Vários pontos desta gravação ficaram diferentes do esperado. Isso não é um diagnóstico, mas vale a pena conversar com um profissional de saúde.",
      experimental:
        "Este número vem de um modelo treinado só com fala em inglês e não foi validado em português. Ele não serve de alarme nem de garantia. Veja também o que você contou da cena e o ritmo da sua fala.",
    },
    /** Built-in samples are nobody's speech, so they never say "your speech". */
    sampleSummary: {
      low: "Nesta gravação, a fala do exemplo ficou dentro do que esperamos.",
      moderate:
        "Alguns pontos da fala do exemplo chamaram um pouco a atenção. Isso pode acontecer por muitos motivos, como cansaço ou barulho, e uma única gravação não basta para saber.",
      elevated:
        "Vários pontos da fala do exemplo ficaram diferentes do esperado. Isso não é um diagnóstico. Em um caso real, valeria a pena conversar com um profissional de saúde.",
      experimental:
        "Este número vem de um modelo treinado só com fala em inglês e não foi validado em português. Ele não serve de alarme nem de garantia. Veja também o que a fala do exemplo contou da cena e o ritmo dela.",
    },
    sampleClinicalLow:
      "Nesta gravação, a fala do exemplo ficou dentro das faixas esperadas. Em um caso real, repetir a triagem em 3–6 meses no mesmo perfil constrói a linha de base pessoal.",
    inconclusiveNote: "Isso não diz nada sobre a sua memória. Se acontecer de novo ou se algo preocupa você, converse com um profissional de saúde.",
    gate: {
      too_few_words: "Ouvimos menos de 40 palavras, pouco para uma leitura justa. Grave de novo e conte a cena por uns 30 segundos ou mais.",
      degenerate_transcript: "O texto ficou com poucas palavras diferentes ou muitas repetições. Grave de novo ou corrija a transcrição.",
      unrecognized_language: "Não reconhecemos o texto no idioma selecionado. Confira o idioma e grave de novo.",
      off_topic: "A descrição parece não ser sobre a cena da cozinha. Grave de novo e conte o que está acontecendo na imagem.",
      few_scene_elements: "Reconhecemos menos de 3 elementos da cena, pouco para uma leitura justa. Grave de novo e conte quem aparece, o que cada um faz e o que está acontecendo na cozinha.",
      out_of_range: "Esta descrição é muito diferente das gravações que o modelo conhece, então qualquer número seria um palpite. Confira a transcrição ou grave de novo.",
    },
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
      experimental: [
        "Use este resultado para conhecer a ferramenta, não para tirar conclusões.",
        "Se algo na sua memória preocupa você, converse com um profissional de saúde, qualquer que seja o número.",
      ],
    },
    gauge: { level: "Nível de atenção", of: "de 100", hint: "Quanto maior, mais sinais de alerta", low: "Baixo", high: "Alto" },
    experimentalBand: "Leitura experimental",
    experimentalTag: "Experimental",
    ageNote: "O modelo foi treinado com gravações de idosos (DementiaBank Pitt Corpus). Para pessoas mais jovens, o resultado é menos certo.",
    scope: "O Vox-1 foi treinado com 497 transcrições em inglês de idosos (Pitt Corpus), com validação cruzada de 5 partes. Não há identificação dos participantes, então não dá para excluir a mesma pessoa no treino e no teste. Em português e espanhol, só 8 das 18 medidas entram e não existe limiar validado.",
    recordAgain: "Gravar de novo",
    saveReport: "Salvar relatório (PDF)",
    clinicianTitle: "Visão clínica",
    clinicianBody: "Linha do tempo, transcrição, medidas, evidências e histórico",
    show: "Mostrar",
    hide: "Ocultar",
    facts: {
      signal: "Qualidade do som",
      speech: "Tempo de fala",
      bands: "Faixas do nível",
      version: "Versão",
      baseline: "Linha de base pessoal",
    },
    sessions: "sessões",
    tabs: { speech: "Fala", scene: "Cena", measures: "Medidas", model: "Modelo", history: "Histórico" },
    options: "Opções de transcrição",
    samplesLead: "Quer só conhecer?",
  },
  en: {
    count: "{n} of {total} details mentioned",
    scene: { cited: "In colour, the details mentioned", outlined: "In outline, the other details", key: "In colour, what was mentioned. In outline, the other details in the count. The pale background is not counted." },
    demoNote: "This is an example result from a synthetic sample. It is not a real person's recording.",
    summary: {
      low: "In this recording, your speech was within the range we expect.",
      moderate:
        "Some things in your speech stood out a little. That can happen for many reasons, such as tiredness or noise, and one recording is not enough to know.",
      elevated:
        "Several things in this recording were different from what we expect. This is not a diagnosis, but it is worth talking to a health professional.",
      experimental:
        "This number comes from a model trained only on English speech and has not been validated in this recording's language. It is neither an alarm nor an all-clear. See also what you described and the pace of your speech.",
    },
    sampleSummary: {
      low: "In this recording, the sample's speech was within the range we expect.",
      moderate:
        "Some things in the sample's speech stood out a little. That can happen for many reasons, such as tiredness or noise, and one recording is not enough to know.",
      elevated:
        "Several things in the sample's speech were different from what we expect. This is not a diagnosis. In a real case, it would be worth talking to a health professional.",
      experimental:
        "This number comes from a model trained only on English speech and has not been validated in this recording's language. It is neither an alarm nor an all-clear. See also what the sample's speech described and its pace.",
    },
    sampleClinicalLow:
      "In this recording, the sample's speech was within the expected reference ranges. In a real case, repeating the screening in 3–6 months under the same profile builds the personal baseline.",
    inconclusiveNote: "This says nothing about your memory. If it happens again, or something worries you, talk to a health professional.",
    gate: {
      too_few_words: "We heard fewer than 40 words, too few for a fair reading. Record again and describe the scene for about 30 seconds or more.",
      degenerate_transcript: "The text had very few different words or many repetitions. Record again or correct the transcript.",
      unrecognized_language: "We didn't recognize the text in the selected language. Check the language and record again.",
      off_topic: "The description doesn't seem to be about the kitchen scene. Record again and tell us what is happening in the picture.",
      few_scene_elements: "We recognized fewer than 3 parts of the scene, too few for a fair reading. Record again and say who is there, what each one is doing and what is happening in the kitchen.",
      out_of_range: "This description is very different from the recordings the model knows, so any number would be a guess. Check the transcript or record again.",
    },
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
      experimental: [
        "Use this result to get to know the tool, not to draw conclusions.",
        "If anything about your memory worries you, talk to a health professional, whatever the number says.",
      ],
    },
    gauge: { level: "Attention level", of: "of 100", hint: "Higher means more warning signs", low: "Low", high: "High" },
    experimentalBand: "Experimental reading",
    experimentalTag: "Experimental",
    ageNote: "The model was trained on recordings of older adults (DementiaBank Pitt Corpus). For younger people, the result is less certain.",
    scope: "Vox-1 was trained on 497 English transcripts of older adults (Pitt Corpus) with 5-fold cross-validation. Participants are not identified, so the same person in both training and test cannot be excluded. In Portuguese and Spanish only 8 of the 18 measures are used and no threshold is validated.",
    recordAgain: "Record again",
    saveReport: "Save report (PDF)",
    clinicianTitle: "Clinician view",
    clinicianBody: "Timeline, transcript, measures, model evidence and history",
    show: "Show",
    hide: "Hide",
    facts: { signal: "Sound quality", speech: "Speech time", bands: "Level bands", version: "Version", baseline: "Personal baseline" },
    sessions: "sessions",
    tabs: { speech: "Speech", scene: "Scene", measures: "Measures", model: "Model", history: "History" },
    options: "Transcription options",
    samplesLead: "Just looking?",
  },
  es: {
    count: "{n} de {total} elementos mencionados",
    scene: { cited: "En color, los elementos mencionados", outlined: "En contorno, los otros elementos", key: "En color, lo que se mencionó. En contorno, los otros elementos del conteo. El fondo claro no cuenta." },
    demoNote: "Este es un resultado de ejemplo, de una muestra sintética. No es la grabación de una persona.",
    summary: {
      low: "En esta grabación, tu habla quedó dentro de lo que esperamos.",
      moderate:
        "Algunos puntos de tu habla llamaron un poco la atención. Esto puede pasar por muchos motivos, como el cansancio o el ruido, y una sola grabación no basta para saberlo.",
      elevated:
        "Varios puntos de esta grabación fueron distintos de lo esperado. Esto no es un diagnóstico, pero vale la pena hablar con un profesional de salud.",
      experimental:
        "Este número viene de un modelo entrenado solo con habla en inglés y no ha sido validado en español. No sirve como alarma ni como garantía. Mira también lo que contaste de la escena y el ritmo de tu habla.",
    },
    sampleSummary: {
      low: "En esta grabación, el habla del ejemplo quedó dentro de lo que esperamos.",
      moderate:
        "Algunos puntos del habla del ejemplo llamaron un poco la atención. Esto puede pasar por muchos motivos, como el cansancio o el ruido, y una sola grabación no basta para saberlo.",
      elevated:
        "Varios puntos del habla del ejemplo fueron distintos de lo esperado. Esto no es un diagnóstico. En un caso real, valdría la pena hablar con un profesional de salud.",
      experimental:
        "Este número viene de un modelo entrenado solo con habla en inglés y no ha sido validado en español. No sirve como alarma ni como garantía. Mira también lo que el habla del ejemplo contó de la escena y su ritmo.",
    },
    sampleClinicalLow:
      "En esta grabación, el habla del ejemplo quedó dentro de los rangos esperados. En un caso real, repetir el cribado en 3–6 meses en el mismo perfil construye la línea base personal.",
    inconclusiveNote: "Esto no dice nada sobre tu memoria. Si vuelve a pasar o algo te preocupa, habla con un profesional de salud.",
    gate: {
      too_few_words: "Escuchamos menos de 40 palabras, muy pocas para una lectura justa. Graba de nuevo y cuenta la escena durante unos 30 segundos o más.",
      degenerate_transcript: "El texto quedó con pocas palabras distintas o muchas repeticiones. Graba de nuevo o corrige la transcripción.",
      unrecognized_language: "No reconocimos el texto en el idioma seleccionado. Revisa el idioma y graba de nuevo.",
      off_topic: "La descripción parece no tratar de la escena de la cocina. Graba de nuevo y cuenta lo que sucede en la imagen.",
      few_scene_elements: "Reconocimos menos de 3 elementos de la escena, muy pocos para una lectura justa. Graba de nuevo y cuenta quién aparece, qué hace cada uno y qué sucede en la cocina.",
      out_of_range: "Esta descripción es muy distinta de las grabaciones que el modelo conoce, así que cualquier número sería una suposición. Revisa la transcripción o graba de nuevo.",
    },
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
      experimental: [
        "Usa este resultado para conocer la herramienta, no para sacar conclusiones.",
        "Si algo de tu memoria te preocupa, habla con un profesional de salud, sea cual sea el número.",
      ],
    },
    gauge: { level: "Nivel de atención", of: "de 100", hint: "Cuanto más alto, más señales de alerta", low: "Bajo", high: "Alto" },
    experimentalBand: "Lectura experimental",
    experimentalTag: "Experimental",
    ageNote: "El modelo se entrenó con grabaciones de personas mayores (DementiaBank Pitt Corpus). Para personas más jóvenes, el resultado es menos seguro.",
    scope: "Vox-1 se entrenó con 497 transcripciones en inglés de personas mayores (Pitt Corpus), con validación cruzada de 5 partes. No se identifica a los participantes, así que no se puede excluir a la misma persona en entrenamiento y prueba. En español y portugués solo se usan 8 de las 18 medidas y no hay umbral validado.",
    recordAgain: "Grabar de nuevo",
    saveReport: "Guardar informe (PDF)",
    clinicianTitle: "Vista clínica",
    clinicianBody: "Línea de tiempo, transcripción, medidas, evidencia e historial",
    show: "Mostrar",
    hide: "Ocultar",
    facts: {
      signal: "Calidad del sonido",
      speech: "Tiempo de habla",
      bands: "Rangos del nivel",
      version: "Versión",
      baseline: "Línea base personal",
    },
    sessions: "sesiones",
    tabs: { speech: "Habla", scene: "Escena", measures: "Medidas", model: "Modelo", history: "Historial" },
    options: "Opciones de transcripción",
    samplesLead: "¿Solo quieres conocerlo?",
  },
} as const satisfies Record<Language, unknown>;
