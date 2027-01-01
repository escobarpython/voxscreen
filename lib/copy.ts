import type { Language } from "@/lib/i18n";

/** Interface text for the shared chrome, the landing page and the result summary. */

export const CONTACT_EMAIL = "pedro@sterra.dev";

export const CHROME = {
  pt: {
    badge: "Protótipo de pesquisa",
    how: "Como funciona",
    evidence: "A ciência",
    history: "Histórico",
    start: "Começar agora",
    menu: "Menu",
    mainNav: "Navegação principal",
    fontSize: "Texto grande",
    language: "Idioma",
    tagline: "O primeiro passo para uma avaliação de memória, em 60 segundos. Grátis, no navegador, em três idiomas.",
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
    evidence: "The science",
    history: "History",
    start: "Start now",
    menu: "Menu",
    mainNav: "Main navigation",
    fontSize: "Large text",
    language: "Language",
    tagline: "A 60-second first step toward a memory check. Free, in your browser, in three languages.",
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
    evidence: "La ciencia",
    history: "Historial",
    start: "Empezar ahora",
    menu: "Menú",
    mainNav: "Navegación principal",
    fontSize: "Texto grande",
    language: "Idioma",
    tagline: "El primer paso hacia una evaluación de memoria, en 60 segundos. Gratis, en el navegador, en tres idiomas.",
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
    home: ["VoxScreen: um minuto de fala, o primeiro passo", "Descreva uma imagem em voz alta e saiba se vale a pena fazer uma avaliação de memória. Grátis, no celular, em três idiomas."],
    screen: ["Triagem | VoxScreen", "Descreva a imagem em voz alta por até um minuto e veja o resultado e o que fazer em seguida."],
    evidence: ["A ciência | VoxScreen", "Como o VoxScreen transforma um minuto de fala em um nível de sinais de alerta: o modelo, os dados e os resultados."],
    history: ["Histórico | VoxScreen", "Acompanhe as triagens salvas neste dispositivo."],
  },
  en: {
    home: ["VoxScreen: one minute of speech, a first step", "Describe a picture out loud and find out whether a memory check is worth booking. Free, on your phone, in three languages."],
    screen: ["Screening | VoxScreen", "Describe the picture out loud for up to one minute and see your result and what to do next."],
    evidence: ["The science | VoxScreen", "How VoxScreen turns one minute of speech into a warning-sign level: the model, the data and the results."],
    history: ["History | VoxScreen", "Follow the screenings saved on this device."],
  },
  es: {
    home: ["VoxScreen: un minuto de habla, el primer paso", "Describe una imagen en voz alta y descubre si vale la pena una evaluación de memoria. Gratis, en tu teléfono, en tres idiomas."],
    screen: ["Cribado | VoxScreen", "Describe la imagen en voz alta durante un minuto como máximo y mira el resultado y qué hacer después."],
    evidence: ["La ciencia | VoxScreen", "Cómo VoxScreen convierte un minuto de habla en un nivel de señales de alerta: el modelo, los datos y los resultados."],
    history: ["Historial | VoxScreen", "Sigue los cribados guardados en este dispositivo."],
  },
} as const satisfies Record<Language, unknown>;

/** Landing page. Every figure written here is checked against ml/benchmark.json, the model card and the README in tests/landing.test.ts. */
export const HOME = {
  pt: {
    title: "O primeiro passo para uma avaliação de memória, em 60 segundos.",
    body: "Descreva uma imagem em voz alta. O VoxScreen mostra o que ouviu e indica se vale a pena fazer uma avaliação de memória.",
    start: "Começar agora",
    pilot: "Fale conosco sobre um piloto",
    pilotSubject: "Piloto do VoxScreen",
    note: "Grátis, no navegador do celular. Sem instalar nada.",
    example: {
      play: "Ouvir exemplo",
      invite: "Clique e veja a cena ganhar cor",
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
        ["57 milhões", "de pessoas viviam com demência no mundo em 2021"],
        ["Quase 10 milhões", "de casos novos surgem a cada ano"],
      ],
      gaps: [
        ["84,3%", "das pessoas com demência no Brasil, com 60 anos ou mais, não tinham diagnóstico em 2024, segundo uma estimativa"],
        ["Mais de 60%", "das pessoas com demência viviam em países de renda baixa e média em 2021"],
      ],
      legend: ["Com diagnóstico", "Sem diagnóstico"],
      source: "Fontes: OMS, ficha informativa sobre demência, outubro de 2026 (estimativas mundiais); Age and Ageing, 2026 (Brasil, 60 anos ou mais).",
    },
    howTitle: "Três passos, cerca de um minuto de fala",
    steps: [
      ["Observe a cena", "Todos veem a mesma imagem de uma cozinha. As instruções também podem ser ouvidas."],
      ["Conte o que vê", "Fale por até 60 segundos, com suas palavras."],
      ["Veja o resultado", "Quantos dos 12 elementos da cena foram citados, um nível de sinais de alerta de 0 a 100 e o que fazer em seguida."],
    ],
    compare: {
      title: "A mesma cena, dois jeitos de falar",
      names: ["Fala contínua", "Fala com menos detalhes"],
      legend: { scene: "Elemento da cena", hesitation: "Hesitação", repetition: "Repetição" },
      stats: ["Elementos da cena", "Hesitações por 100 palavras", "Nível de sinais de alerta"],
      of: "de 100",
      open: "Abrir exemplo",
      note: "Quanto maior o nível, mais sinais de alerta. Trechos de dois exemplos; os números valem para o exemplo inteiro.",
    },
    clinic: {
      title: "Para clínicas e equipes de saúde",
      body: "Um primeiro passo de 60 segundos antes da avaliação do profissional. A equipe recebe a transcrição e um resumo em PDF, prontos para acompanhar o MEEM ou o MoCA.",
      next: "Em seguida: teste de usabilidade em português e um piloto com uma equipe de atenção primária.",
    },
    evidence: {
      title: "A ciência por trás",
      plain: "Compare 100 pares de transcrições, uma de alguém com demência e uma de alguém sem. Em cerca de 87 pares, o Vox-1 deu o nível mais alto à pessoa com demência.",
      auc: "de AUC em validação cruzada de 5 partes (IC 95% 0,844–0,904), com 497 transcrições clínicas em inglês do DementiaBank Pitt Corpus.",
      sensitivity: ["Sensibilidade", "218 de 256 transcrições de pessoas com demência foram sinalizadas."],
      specificity: ["Especificidade", "178 de 241 transcrições do grupo controle ficaram corretamente sem alerta."],
      threshold: "Taxas no limiar usado no app (nível 39,3)",
      points: [
        ["Método reconhecido", "Descrever uma imagem é uma tarefa usada há décadas na pesquisa sobre linguagem e demência."],
        ["Modelo que se explica", "O Vox-1 usa 18 medidas de palavras, gramática e conteúdo da cena, e mostra quais pesaram no resultado."],
        ["Sabe quando não responder", "Se a gravação for curta ou fugir do assunto, o VoxScreen pede uma nova em vez de arriscar um número."],
      ],
      link: "Ler a ficha do modelo Vox-1",
      more: "Veja como funciona",
    },
    privacy: {
      title: "Para onde vai a sua voz?",
      body: "O nível é calculado no seu navegador. O VoxScreen não armazena gravações em servidor. Você escolhe como a fala é transcrita.",
      routes: [
        ["Digitação manual", "Se o navegador não tiver reconhecimento de fala, você digita a transcrição e o áudio não é enviado.", "Fica no aparelho"],
        ["Fala do navegador", "Nada vai para a Groq, mas o navegador pode enviar o áudio ao serviço de voz do fabricante. O consentimento do app não cobre isso.", "Pode sair do aparelho"],
        ["Transcrição na nuvem", "O áudio vai para a Groq só se você marcar o consentimento. Sem ele, o servidor recusa.", "Sai do aparelho"],
      ],
    },
    faqTitle: "Perguntas frequentes",
    faq: [
      [
        "O VoxScreen dá um diagnóstico?",
        "Não. Ele é um apoio à triagem: em um minuto, indica se vale a pena conversar com um profissional de saúde, que faz a avaliação.",
      ],
      [
        "E se o nível ficar alto?",
        "Não se assuste: cansaço e barulho também mudam a fala. Salve o relatório em PDF, grave de novo em outro dia e converse com a UBS, um geriatra ou um neurologista.",
      ],
      [
        "E se a gravação ficar curta demais?",
        "Gravações com menos de 10 segundos, menos de 40 palavras ou menos de 3 elementos da cena não recebem um nível. O VoxScreen mostra o resultado como inconclusivo e convida você a gravar de novo.",
      ],
      [
        "Como o nível é calculado?",
        "O VoxScreen usa o Vox-1, nosso próprio modelo leve, treinado em inglês. Ele calcula o nível no seu navegador, a partir da transcrição: quanto mais as palavras se parecem com as transcrições de pessoas com demência, maior o nível. O modelo tem 18 medidas de palavras, gramática e conteúdo da cena. Em português, o nível usa as 8 que não dependem do inglês. Pausas, tom de voz e sons como “hum” aparecem à parte e não entram no nível.",
      ],
    ],
  },
  en: {
    title: "A 60-second first step toward a memory check.",
    body: "Describe a picture out loud. VoxScreen shows what it heard and tells you whether a memory check is worth booking.",
    start: "Start now",
    pilot: "Talk to us about a pilot",
    pilotSubject: "VoxScreen pilot",
    note: "Free, in your phone's browser. Nothing to install.",
    example: {
      play: "Hear example",
      invite: "Click to bring the scene to life",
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
        ["57 million", "people were living with dementia worldwide in 2021"],
        ["Nearly 10 million", "new cases every year"],
      ],
      gaps: [
        ["84.3%", "of people aged 60+ with dementia in Brazil had no diagnosis in 2024, by one estimate"],
        ["Over 60%", "of people with dementia lived in low- and middle-income countries in 2021"],
      ],
      legend: ["Diagnosed", "Undiagnosed"],
      source: "Sources: WHO dementia fact sheet, October 2026 (worldwide estimates); Age and Ageing, 2026 (Brazil, aged 60+).",
    },
    howTitle: "Three steps, about a minute of speech",
    steps: [
      ["Look at the scene", "Everyone sees the same kitchen picture. You can also hear the instructions."],
      ["Say what you see", "Speak for up to 60 seconds, in your own words."],
      ["See your result", "How many of the 12 scene details were mentioned, a warning-sign level from 0 to 100, and what to do next."],
    ],
    compare: {
      title: "Same scene, two ways of speaking",
      names: ["Continuous speech", "Speech with fewer details"],
      legend: { scene: "Scene element", hesitation: "Hesitation", repetition: "Repetition" },
      stats: ["Scene elements", "Hesitations per 100 words", "Warning-sign level"],
      of: "of 100",
      open: "Open example",
      note: "A higher level means more warning signs. Excerpts from two examples; figures cover each full example.",
    },
    clinic: {
      title: "For clinics and health teams",
      body: "A 60-second first step before the clinician's assessment. Your team gets the transcript and a PDF summary, ready to go alongside the MMSE or MoCA.",
      next: "Coming next: a usability test in Portuguese and a pilot with a primary care team.",
    },
    evidence: {
      title: "The science behind it",
      plain: "Take 100 pairs of transcripts, one from someone with dementia and one from someone without. In about 87 pairs, Vox-1 gave the higher level to the person with dementia.",
      auc: "AUC in 5-fold cross-validation (95% CI 0.844–0.904) on 497 English clinical transcripts from the DementiaBank Pitt Corpus.",
      sensitivity: ["Sensitivity", "218 of 256 transcripts from people with dementia were flagged."],
      specificity: ["Specificity", "178 of 241 control transcripts were correctly left unflagged."],
      threshold: "Rates at the threshold the app uses (level 39.3)",
      points: [
        ["An established method", "Picture description has been used for decades in research on language and dementia."],
        ["A model that explains itself", "Vox-1 uses 18 measures of wording, grammar and scene content, and shows which ones shaped the result."],
        ["It knows when not to answer", "If a recording is too short or off topic, VoxScreen asks for a new one instead of guessing a number."],
      ],
      link: "Read the Vox-1 model card",
      more: "See how the science works",
    },
    privacy: {
      title: "Where does your voice go?",
      body: "The level is calculated in your browser. VoxScreen does not store recordings on any server. You choose how your speech is transcribed.",
      routes: [
        ["Typed by hand", "If your browser has no speech recognition, you type the transcript and the audio is not sent anywhere.", "Stays on device"],
        ["Browser speech", "Nothing goes to Groq, but your browser may send the audio to its maker's speech service. The app's consent box does not cover that.", "May leave device"],
        ["Cloud transcription", "Audio goes to Groq only if you tick the consent box. Without it, the server refuses.", "Leaves device"],
      ],
    },
    faqTitle: "Frequently asked questions",
    faq: [
      [
        "Does VoxScreen give a diagnosis?",
        "No. It is a screening aid: in one minute, it tells you whether it is worth talking to a health professional, who makes the assessment.",
      ],
      [
        "What if the level is high?",
        "Try not to worry: tiredness and noise can also change how we speak. Save the PDF report, record again on another day and talk to primary care, geriatrics or neurology.",
      ],
      [
        "What if the recording is too short?",
        "Recordings under 10 seconds, under 40 words, or with fewer than 3 scene elements do not get a level. VoxScreen shows the result as inconclusive and invites you to record again.",
      ],
      [
        "How is the level calculated?",
        "VoxScreen uses Vox-1, our own lightweight model. It calculates the level in your browser, from the transcript: the closer the wording is to transcripts from people with dementia, the higher the level. It uses 18 measures of wording, grammar and scene content. Pauses, pitch and sounds like “um” are shown separately and are not in the level.",
      ],
    ],
  },
  es: {
    title: "El primer paso hacia una evaluación de memoria, en 60 segundos.",
    body: "Describe una imagen en voz alta. VoxScreen muestra lo que escuchó e indica si vale la pena una evaluación de memoria.",
    start: "Empezar ahora",
    pilot: "Hablemos de un piloto",
    pilotSubject: "Piloto de VoxScreen",
    note: "Gratis, en el navegador del teléfono. Sin instalar nada.",
    example: {
      play: "Escuchar ejemplo",
      invite: "Haz clic y dale color a la escena",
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
        ["57 millones", "de personas vivían con demencia en el mundo en 2021"],
        ["Casi 10 millones", "de casos nuevos cada año"],
      ],
      gaps: [
        ["84,3%", "de las personas con demencia en Brasil, de 60 años o más, no tenían diagnóstico en 2024, según una estimación"],
        ["Más del 60%", "de las personas con demencia vivían en países de ingresos bajos y medios en 2021"],
      ],
      legend: ["Con diagnóstico", "Sin diagnóstico"],
      source: "Fuentes: OMS, nota descriptiva sobre demencia, octubre de 2026 (estimaciones mundiales); Age and Ageing, 2026 (Brasil, 60 años o más).",
    },
    howTitle: "Tres pasos, cerca de un minuto de habla",
    steps: [
      ["Observa la escena", "Todos ven la misma imagen de una cocina. También puedes escuchar las instrucciones."],
      ["Cuenta lo que ves", "Habla hasta 60 segundos, con tus palabras."],
      ["Mira tu resultado", "Cuántos de los 12 elementos de la escena se mencionaron, un nivel de señales de alerta de 0 a 100 y qué hacer después."],
    ],
    compare: {
      title: "La misma escena, dos formas de hablar",
      names: ["Habla fluida", "Habla con menos detalles"],
      legend: { scene: "Elemento de la escena", hesitation: "Vacilación", repetition: "Repetición" },
      stats: ["Elementos de la escena", "Vacilaciones por 100 palabras", "Nivel de señales de alerta"],
      of: "de 100",
      open: "Abrir ejemplo",
      note: "Cuanto más alto el nivel, más señales de alerta. Fragmentos de dos ejemplos; las cifras corresponden al ejemplo completo.",
    },
    clinic: {
      title: "Para clínicas y equipos de salud",
      body: "Un primer paso de 60 segundos antes de la evaluación del profesional. El equipo recibe la transcripción y un resumen en PDF, listos para acompañar el MMSE o el MoCA.",
      next: "Lo que sigue: una prueba de usabilidad en portugués y un piloto con un equipo de atención primaria.",
    },
    evidence: {
      title: "La ciencia detrás",
      plain: "Toma 100 pares de transcripciones, una de alguien con demencia y otra de alguien sin ella. En unos 87 pares, Vox-1 dio el nivel más alto a la persona con demencia.",
      auc: "de AUC en validación cruzada de 5 partes (IC 95% 0,844–0,904), con 497 transcripciones clínicas en inglés del DementiaBank Pitt Corpus.",
      sensitivity: ["Sensibilidad", "218 de 256 transcripciones de personas con demencia fueron señaladas."],
      specificity: ["Especificidad", "178 de 241 transcripciones del grupo de control quedaron correctamente sin alerta."],
      threshold: "Tasas en el umbral que usa la app (nivel 39,3)",
      points: [
        ["Un método reconocido", "Describir una imagen es una tarea usada desde hace décadas en la investigación sobre lenguaje y demencia."],
        ["Un modelo que se explica", "Vox-1 usa 18 medidas de palabras, gramática y contenido de la escena, y muestra cuáles influyeron en el resultado."],
        ["Sabe cuándo no responder", "Si la grabación es corta o se sale del tema, VoxScreen pide otra en vez de adivinar un número."],
      ],
      link: "Leer la ficha del modelo Vox-1",
      more: "Mira cómo funciona",
    },
    privacy: {
      title: "¿A dónde va tu voz?",
      body: "El nivel se calcula en tu navegador. VoxScreen no guarda grabaciones en servidores. Tú eliges cómo se transcribe tu voz.",
      routes: [
        ["Escritura manual", "Si tu navegador no tiene reconocimiento de voz, escribes la transcripción y el audio no se envía.", "Queda en el equipo"],
        ["Voz del navegador", "Nada va a Groq, pero el navegador puede enviar el audio al servicio de voz del fabricante. El consentimiento de la app no cubre eso.", "Puede salir del equipo"],
        ["Transcripción en la nube", "El audio va a Groq solo si marcas el consentimiento. Sin él, el servidor lo rechaza.", "Sale del equipo"],
      ],
    },
    faqTitle: "Preguntas frecuentes",
    faq: [
      [
        "¿VoxScreen da un diagnóstico?",
        "No. Es un apoyo al cribado: en un minuto, indica si vale la pena hablar con un profesional de salud, que hace la evaluación.",
      ],
      [
        "¿Y si el nivel sale alto?",
        "No te asustes: el cansancio y el ruido también cambian el habla. Guarda el informe en PDF, graba de nuevo otro día y habla con atención primaria, geriatría o neurología.",
      ],
      [
        "¿Y si la grabación es demasiado corta?",
        "Las grabaciones de menos de 10 segundos, menos de 40 palabras o menos de 3 elementos de la escena no reciben un nivel. VoxScreen muestra el resultado como inconcluso y te invita a grabar de nuevo.",
      ],
      [
        "¿Cómo se calcula el nivel?",
        "VoxScreen usa Vox-1, nuestro propio modelo ligero, entrenado en inglés. Calcula el nivel en tu navegador, a partir de la transcripción: cuanto más se parecen las palabras a las transcripciones de personas con demencia, más alto el nivel. El modelo tiene 18 medidas de palabras, gramática y contenido de la escena. En español, el nivel usa las 8 que no dependen del inglés. Las pausas, el tono y los sonidos como “eh” se muestran aparte y no entran en el nivel.",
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
    demoNote: "Exemplo. Grave a sua descrição para ver o seu resultado.",
    summary: {
      low: "Nesta gravação, a sua fala ficou dentro do que esperamos.",
      moderate:
        "Alguns pontos da sua fala chamaram um pouco a atenção. Isso pode acontecer por muitos motivos, como cansaço ou barulho. Grave de novo em outro dia para comparar.",
      elevated:
        "Vários pontos desta gravação ficaram diferentes do esperado. Vale a pena conversar com um profissional de saúde.",
      experimental:
        "Em português o nível é experimental: usa as 8 medidas do Vox-1 que não dependem do inglês. Veja também o que você contou da cena e o ritmo da sua fala.",
    },
    /** Built-in samples are nobody's speech, so they never say "your speech". */
    sampleSummary: {
      low: "Nesta gravação, a fala do exemplo ficou dentro do que esperamos.",
      moderate:
        "Alguns pontos da fala do exemplo chamaram um pouco a atenção. Isso pode acontecer por muitos motivos, como cansaço ou barulho. Grave de novo em outro dia para comparar.",
      elevated:
        "Vários pontos da fala do exemplo ficaram diferentes do esperado. Em um caso real, valeria a pena conversar com um profissional de saúde.",
      experimental:
        "Em português o nível é experimental: usa as 8 medidas do Vox-1 que não dependem do inglês. Veja também o que a fala do exemplo contou da cena e o ritmo dela.",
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
    /** Read aloud on request. The spoken text is in lib/speech/result-speech.json. */
    speech: { play: "Ouvir este resultado", stop: "Parar", voice: "Voz sintética.", error: "Não conseguimos tocar o resultado agora. Você pode ler nesta página." },
    nextTitle: "Próximos passos",
    next: {
      low: [
        "Repita a triagem em 3 a 6 meses, no mesmo perfil, para acompanhar ao longo do tempo.",
        "Se algo na sua memória preocupa você, converse com um profissional de saúde, qualquer que seja o nível.",
      ],
      moderate: [
        "Repita a gravação em um lugar silencioso, quando estiver descansado.",
        "Se o resultado continuar assim, ou se houver queixas de memória, procure a UBS ou um geriatra.",
        "Leve o relatório em PDF para a consulta.",
      ],
      elevated: [
        "Salve o relatório em PDF.",
        "Agende uma avaliação na UBS, com geriatra ou neurologista.",
        "Grave de novo em outro dia, para comparar.",
      ],
      experimental: [
        "Salve o relatório em PDF e repita em 3 a 6 meses, no mesmo perfil, para acompanhar.",
        "Se algo na sua memória preocupa você, converse com um profissional de saúde, qualquer que seja o número.",
      ],
    },
    care: {
      title: "Se você decidir procurar ajuda",
      cols: [
        ["Com quem falar", "A UBS do seu bairro ou o agente comunitário de saúde."],
        ["O que levar", "O resumo em PDF, a lista de todos os remédios, quando as mudanças começaram e alguém que conheça bem a pessoa."],
        ["O que podem avaliar", "Memória e raciocínio, os remédios e exames de sangue para outras causas, como problema de tireoide ou falta de vitamina B12."],
      ],
      low: "Se você está preocupado, marque uma consulta, qualquer que seja o nível.",
      urgent: "Confusão mental súbita é uma urgência. Ligue para o SAMU, 192.",
      sources: ["Fontes, em inglês: NHS, confusão súbita", "NHS, exames para demência"],
    },
    gauge: { level: "Nível de sinais de alerta", of: "de 100", hint: "Quanto maior, mais sinais de alerta", low: "Baixo", high: "Alto" },
    experimentalBand: "Leitura experimental",
    experimentalTag: "Experimental",
    /** The only disclaimer on the result screen and in the PDF. */
    aid: "Um apoio à triagem, não um diagnóstico.",
    scope: "O Vox-1 foi treinado com 497 transcrições em inglês de pessoas idosas (Pitt Corpus), com validação cruzada de 5 partes. Em português e espanhol, o nível usa 8 das 18 medidas.",
    recordAgain: "Gravar de novo",
    saveReport: "Salvar relatório (PDF)",
    clinicianTitle: "Visão detalhada",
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
    samplesLead: "Quer só conhecer? Veja um exemplo:",
  },
  en: {
    count: "{n} of {total} details mentioned",
    scene: { cited: "In colour, the details mentioned", outlined: "In outline, the other details", key: "In colour, what was mentioned. In outline, the other details in the count. The pale background is not counted." },
    demoNote: "Example. Record your own description to see your result.",
    summary: {
      low: "In this recording, your speech was within the range we expect.",
      moderate:
        "Some things in your speech stood out a little. That can happen for many reasons, such as tiredness or noise. Record again on another day to compare.",
      elevated:
        "Several things in this recording were different from what we expect. It is worth talking to a health professional.",
      experimental:
        "In this recording's language the level is experimental: it uses the 8 Vox-1 measures that do not depend on English. See also what you described and the pace of your speech.",
    },
    sampleSummary: {
      low: "In this recording, the sample's speech was within the range we expect.",
      moderate:
        "Some things in the sample's speech stood out a little. That can happen for many reasons, such as tiredness or noise. Record again on another day to compare.",
      elevated:
        "Several things in the sample's speech were different from what we expect. In a real case, it would be worth talking to a health professional.",
      experimental:
        "In this recording's language the level is experimental: it uses the 8 Vox-1 measures that do not depend on English. See also what the sample's speech described and its pace.",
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
    speech: { play: "Hear this result", stop: "Stop", voice: "Synthetic voice.", error: "We couldn't play the result just now. You can read it on this page." },
    nextTitle: "Next steps",
    next: {
      low: [
        "Repeat the screening in 3 to 6 months, under the same profile, to follow it over time.",
        "If anything about your memory worries you, talk to a health professional, whatever the level.",
      ],
      moderate: [
        "Record again in a quiet place, when you are rested.",
        "If the result stays the same, or you have memory concerns, see your primary care clinic.",
        "Take the PDF report with you.",
      ],
      elevated: [
        "Save the PDF report.",
        "Book a follow-up with primary care, geriatrics or neurology.",
        "Record again on another day, to compare.",
      ],
      experimental: [
        "Save the PDF report and repeat in 3 to 6 months, under the same profile, to follow it over time.",
        "If anything about your memory worries you, talk to a health professional, whatever the number says.",
      ],
    },
    care: {
      title: "If you decide to get help",
      cols: [
        ["Who to contact", "Your primary care clinic. In Brazil, that is your local UBS or your community health worker."],
        ["What to take", "The PDF summary, a list of all medicines, when the changes began, and someone who knows the person well."],
        ["What they may check", "Memory and thinking, medicines, and blood tests for other causes, such as thyroid problems or low vitamin B12."],
      ],
      low: "If you are worried, book a visit, whatever the level.",
      urgent: "Sudden confusion needs urgent medical care. Call your emergency number (192 in Brazil).",
      sources: ["Sources: NHS, sudden confusion", "NHS, dementia tests"],
    },
    gauge: { level: "Warning-sign level", of: "of 100", hint: "Higher means more warning signs", low: "Low", high: "High" },
    experimentalBand: "Experimental reading",
    experimentalTag: "Experimental",
    /** The only disclaimer on the result screen and in the PDF. */
    aid: "A screening aid, not a diagnosis.",
    scope: "Vox-1 was trained on 497 English transcripts of older adults (Pitt Corpus), with 5-fold cross-validation. In Portuguese and Spanish the level uses 8 of the 18 measures.",
    recordAgain: "Record again",
    saveReport: "Save report (PDF)",
    clinicianTitle: "Detailed view",
    clinicianBody: "Timeline, transcript, measures, model evidence and history",
    show: "Show",
    hide: "Hide",
    facts: { signal: "Sound quality", speech: "Speech time", bands: "Level bands", version: "Version", baseline: "Personal baseline" },
    sessions: "sessions",
    tabs: { speech: "Speech", scene: "Scene", measures: "Measures", model: "Model", history: "History" },
    options: "Transcription options",
    samplesLead: "Just looking? See an example:",
  },
  es: {
    count: "{n} de {total} elementos mencionados",
    scene: { cited: "En color, los elementos mencionados", outlined: "En contorno, los otros elementos", key: "En color, lo que se mencionó. En contorno, los otros elementos del conteo. El fondo claro no cuenta." },
    demoNote: "Ejemplo. Graba tu descripción para ver tu resultado.",
    summary: {
      low: "En esta grabación, tu habla quedó dentro de lo que esperamos.",
      moderate:
        "Algunos puntos de tu habla llamaron un poco la atención. Esto puede pasar por muchos motivos, como el cansancio o el ruido. Graba de nuevo otro día para comparar.",
      elevated:
        "Varios puntos de esta grabación fueron distintos de lo esperado. Vale la pena hablar con un profesional de salud.",
      experimental:
        "En español el nivel es experimental: usa las 8 medidas de Vox-1 que no dependen del inglés. Mira también lo que contaste de la escena y el ritmo de tu habla.",
    },
    sampleSummary: {
      low: "En esta grabación, el habla del ejemplo quedó dentro de lo que esperamos.",
      moderate:
        "Algunos puntos del habla del ejemplo llamaron un poco la atención. Esto puede pasar por muchos motivos, como el cansancio o el ruido. Graba de nuevo otro día para comparar.",
      elevated:
        "Varios puntos del habla del ejemplo fueron distintos de lo esperado. En un caso real, valdría la pena hablar con un profesional de salud.",
      experimental:
        "En español el nivel es experimental: usa las 8 medidas de Vox-1 que no dependen del inglés. Mira también lo que el habla del ejemplo contó de la escena y su ritmo.",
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
    speech: { play: "Escuchar este resultado", stop: "Detener", voice: "Voz sintética.", error: "No pudimos reproducir el resultado ahora. Puedes leerlo en esta página." },
    nextTitle: "Próximos pasos",
    next: {
      low: [
        "Repite el cribado en 3 a 6 meses, en el mismo perfil, para seguirlo a lo largo del tiempo.",
        "Si algo de tu memoria te preocupa, habla con un profesional de salud, sea cual sea el nivel.",
      ],
      moderate: [
        "Repite la grabación en un lugar tranquilo, cuando hayas descansado.",
        "Si el resultado sigue igual, o si hay quejas de memoria, acude a tu centro de atención primaria.",
        "Lleva el informe en PDF a la consulta.",
      ],
      elevated: [
        "Guarda el informe en PDF.",
        "Pide una evaluación en atención primaria, geriatría o neurología.",
        "Graba de nuevo otro día, para comparar.",
      ],
      experimental: [
        "Guarda el informe en PDF y repite en 3 a 6 meses, en el mismo perfil, para seguirlo en el tiempo.",
        "Si algo de tu memoria te preocupa, habla con un profesional de salud, sea cual sea el número.",
      ],
    },
    care: {
      title: "Si decides buscar ayuda",
      cols: [
        ["Con quién hablar", "Tu centro de atención primaria. En Brasil, la UBS de tu barrio o el agente comunitario de salud."],
        ["Qué llevar", "El resumen en PDF, la lista de todos los medicamentos, cuándo empezaron los cambios y alguien que conozca bien a la persona."],
        ["Qué pueden revisar", "La memoria y el razonamiento, los medicamentos y análisis de sangre para otras causas, como problemas de tiroides o falta de vitamina B12."],
      ],
      low: "Si te preocupa, pide una cita, sea cual sea el nivel.",
      urgent: "La confusión repentina es una urgencia. Llama al número de emergencias (192 en Brasil).",
      sources: ["Fuentes, en inglés: NHS, confusión repentina", "NHS, pruebas de demencia"],
    },
    gauge: { level: "Nivel de señales de alerta", of: "de 100", hint: "Cuanto más alto, más señales de alerta", low: "Bajo", high: "Alto" },
    experimentalBand: "Lectura experimental",
    experimentalTag: "Experimental",
    /** The only disclaimer on the result screen and in the PDF. */
    aid: "Un apoyo al cribado, no un diagnóstico.",
    scope: "Vox-1 se entrenó con 497 transcripciones en inglés de personas mayores (Pitt Corpus), con validación cruzada de 5 partes. En español y portugués, el nivel usa 8 de las 18 medidas.",
    recordAgain: "Grabar de nuevo",
    saveReport: "Guardar informe (PDF)",
    clinicianTitle: "Vista detallada",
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
    samplesLead: "¿Solo quieres conocerlo? Mira un ejemplo:",
  },
} as const satisfies Record<Language, unknown>;
