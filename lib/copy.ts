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

/** Landing page. Every figure written here is checked against ml/benchmark.json, the model card and the README in tests/landing.test.ts. */
export const HOME = {
  pt: {
    title: "Triagem cognitiva a partir de um minuto de fala.",
    body: "Descreva uma imagem em voz alta. O VoxScreen indica se vale a pena fazer uma avaliação de memória mais completa.",
    start: "Começar triagem",
    pilot: "Fale conosco sobre um piloto",
    pilotSubject: "Piloto do VoxScreen",
    note: "Um apoio à triagem, não um diagnóstico.",
    why: {
      label: "Por que importa",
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
      ["Veja o resultado", "Um índice de 0 a 100 e o que fazer em seguida."],
    ],
    compare: {
      title: "A mesma cena, dois jeitos de falar",
      names: ["Fala contínua", "Mais hesitações"],
      legend: { scene: "Elemento da cena", hesitation: "Hesitação", repetition: "Repetição" },
      stats: ["Elementos da cena", "Hesitações por 100 palavras", "Índice"],
      open: "Abrir exemplo",
      scored: "O índice usa 12 medidas das palavras e do conteúdo da cena. Pausas e tom de voz aparecem à parte e não entram no índice.",
      note: "Quanto maior o índice, mais motivo para investigar. Trechos de duas amostras sintéticas; os números valem para a amostra inteira.",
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
      auc: "de AUC em validação cruzada de 5 partes (IC 95% 0,816–0,883), com 497 transcrições clínicas em inglês do DementiaBank Pitt Corpus.",
      sensitivity: ["Sensibilidade", "220 de 256 transcrições de pessoas com demência foram sinalizadas; 36 passaram sem alerta."],
      specificity: ["Especificidade", "157 de 241 transcrições do grupo controle foram liberadas; 84 foram alarmes falsos."],
      threshold: "Taxas no limiar para atenção primária (índice 37,39)",
      limits: [
        ["Só validação interna", "Sem separação por participante e ainda sem teste com dados externos."],
        ["Treinado em inglês", "Português e espanhol são experimentais, ainda sem validação clínica."],
        ["Um alerta não é um achado", "Onde 5–10% das pessoas têm demência, estima-se que só 11,5–21,5% dos alertas estejam certos."],
      ],
      link: "Ler a ficha do modelo",
    },
    privacy: {
      title: "Para onde vai a sua voz?",
      body: "O índice é calculado no seu navegador. O VoxScreen não armazena gravações em servidor. Você escolhe como a fala é transcrita.",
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
        "E se o resultado ficar elevado?",
        "Não se assuste: cansaço, barulho e muitos outros motivos podem mudar a fala. Não se baseie em uma única gravação. Salve o relatório em PDF e converse com a UBS, um geriatra ou um neurologista.",
      ],
      [
        "E se a gravação ficar curta demais?",
        "Gravações com menos de 10 segundos ou menos de 15 palavras não recebem um índice. O VoxScreen mostra o resultado como inconclusivo, em vez de arriscar um palpite.",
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
    why: {
      label: "Why it matters",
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
      ["See your result", "An index from 0 to 100, and what to do next."],
    ],
    compare: {
      title: "Same scene, two ways of speaking",
      names: ["Continuous speech", "More hesitations"],
      legend: { scene: "Scene element", hesitation: "Hesitation", repetition: "Repetition" },
      stats: ["Scene elements", "Hesitations per 100 words", "Index"],
      open: "Open example",
      scored: "The index uses 12 measures of wording and scene content. Pauses and pitch are shown separately and are not in the score.",
      note: "A higher index means more reason to follow up. Excerpts from two synthetic samples; figures cover each full sample.",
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
      auc: "AUC in 5-fold cross-validation (95% CI 0.816–0.883) on 497 English clinical transcripts from the DementiaBank Pitt Corpus.",
      sensitivity: ["Sensitivity", "220 of 256 transcripts from people with dementia were flagged; 36 were missed."],
      specificity: ["Specificity", "157 of 241 control transcripts were cleared; 84 were false alarms."],
      threshold: "Rates at the primary-care threshold (index 37.39)",
      limits: [
        ["Internal validation only", "Not split by participant, and not yet tested on outside data."],
        ["Trained on English", "Portuguese and Spanish are experimental, not yet clinically validated."],
        ["A flag is not a finding", "Where 5–10% of people have dementia, an estimated 11.5–21.5% of flags would be correct."],
      ],
      link: "Read the model card",
    },
    privacy: {
      title: "Where does your voice go?",
      body: "The index is calculated in your browser. VoxScreen does not store recordings on any server. You choose how your speech is transcribed.",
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
        "What if the result is elevated?",
        "Try not to worry: tiredness, noise and many other things can change how we speak. Never rely on a single recording alone. Save the PDF report and talk to primary care, geriatrics or neurology.",
      ],
      [
        "What if the recording is too short?",
        "Recordings under 10 seconds or under 15 words do not get an index. VoxScreen shows the result as inconclusive instead of guessing.",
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
    why: {
      label: "Por qué importa",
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
      ["Mira tu resultado", "Un índice de 0 a 100 y qué hacer después."],
    ],
    compare: {
      title: "La misma escena, dos formas de hablar",
      names: ["Habla fluida", "Más vacilaciones"],
      legend: { scene: "Elemento de la escena", hesitation: "Vacilación", repetition: "Repetición" },
      stats: ["Elementos de la escena", "Vacilaciones por 100 palabras", "Índice"],
      open: "Abrir ejemplo",
      scored: "El índice usa 12 medidas de las palabras y del contenido de la escena. Las pausas y el tono se muestran aparte y no entran en el índice.",
      note: "Cuanto mayor el índice, más motivo para consultar. Fragmentos de dos muestras sintéticas; las cifras corresponden a la muestra completa.",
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
      auc: "de AUC en validación cruzada de 5 partes (IC 95% 0,816–0,883), con 497 transcripciones clínicas en inglés del DementiaBank Pitt Corpus.",
      sensitivity: ["Sensibilidad", "220 de 256 transcripciones de personas con demencia fueron señaladas; 36 pasaron sin alerta."],
      specificity: ["Especificidad", "157 de 241 transcripciones del grupo de control fueron descartadas; 84 fueron falsas alarmas."],
      threshold: "Tasas en el umbral de atención primaria (índice 37,39)",
      limits: [
        ["Solo validación interna", "Sin separación por participante y aún sin prueba con datos externos."],
        ["Entrenado en inglés", "Español y portugués son experimentales, aún sin validación clínica."],
        ["Una alerta no es un hallazgo", "Donde el 5–10% de las personas tiene demencia, se estima que solo el 11,5–21,5% de las alertas sería correcto."],
      ],
      link: "Leer la ficha del modelo",
    },
    privacy: {
      title: "¿A dónde va tu voz?",
      body: "El índice se calcula en tu navegador. VoxScreen no guarda grabaciones en servidores. Tú eliges cómo se transcribe tu voz.",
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
        "¿Y si el resultado sale elevado?",
        "No te asustes: el cansancio, el ruido y muchos otros motivos pueden cambiar el habla. Nunca te bases en una sola grabación. Guarda el informe en PDF y habla con atención primaria, geriatría o neurología.",
      ],
      [
        "¿Y si la grabación es demasiado corta?",
        "Las grabaciones de menos de 10 segundos o de menos de 15 palabras no reciben un índice. VoxScreen muestra el resultado como inconcluso en lugar de adivinar.",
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
