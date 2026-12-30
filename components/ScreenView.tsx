"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { assembleResultAsync, toSession } from "@/lib/analysis/assemble";
import type { AnalysisResult } from "@/lib/analysis/types";
import { toMono } from "@/lib/audio/acoustics";
import { makeSample, measureSignal } from "@/lib/audio/measure";
import type { AudioQuality, AudioQualityReason } from "@/lib/audio/signal";
import {
  computeBaseline,
  deleteSession,
  readActiveProfileId,
  readActiveProfileOnServer,
  readOnServer,
  readProfiles,
  readProfilesOnServer,
  readSessions,
  resolveSessionProfileName,
  saveSession,
  subscribeProfiles,
  subscribeSessions,
} from "@/lib/history/sessions";
import { FLOW, RESULT } from "@/lib/copy";
import { localeFor, type Language } from "@/lib/i18n";
import type { ServiceWord } from "@/lib/nlp/timing";
import { MODEL_CARD } from "@/lib/scoring/model";
import { preloadOnnxSession } from "@/lib/scoring/onnx";
import HistoryPanel from "./HistoryPanel";
import { useI18n } from "./I18nProvider";
import DottedWave from "./DottedWave";
import Icon from "./Icon";
import KitchenScene from "./scene/KitchenScene";
import SceneFigure from "./scene/SceneFigure";
import ScoreGauge from "./ScoreGauge";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type WindowWithWebSpeech = Window & {
  webkitAudioContext?: typeof AudioContext;
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function extensionForMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes("mp4") || lower.includes("m4a") || lower.includes("aac")) return "recording.mp4";
  if (lower.includes("ogg")) return "recording.ogg";
  if (lower.includes("wav")) return "recording.wav";
  return "recording.webm";
}

const sampleText = (lang: Language, k: 1 | 2) =>
  ({
    pt:
      k === 1
        ? "Na cozinha, um menino subiu num banquinho para pegar biscoitos no armário, e o banquinho está balançando. A irmã dele está embaixo, com os braços para cima, esperando um biscoito que já vem caindo. Atrás deles, a torneira ficou aberta e a pia transbordou. A água escorre pelo armário e forma uma poça no chão. No fogão, a chaleira de cobre solta vapor. Um gato preto e branco observa tudo, sentado perto da fruteira. Na janela, um cachorro apoia as patas e olha o jardim, onde faz sol. No canto, um copo de leite virou e um prato se quebrou. Parece uma manhã bem agitada."
        : "É… na cozinha tem um menino… ele está subindo no… no banquinho. Quer pegar… hã… os biscoitos. A menina… a menina está esperando. A pia… a pia está… é… transbordando. Tem um gato, né. E o cachorro está olhando… a janela. O leite… o leite caiu.",
    en:
      k === 1
        ? "In the kitchen, a boy has climbed onto a stool to get cookies from the cupboard, and the stool is wobbling. His sister is standing below with both arms up, waiting for a cookie that is already falling. Behind them, someone left the tap running and the sink has overflowed. Water is pouring down the cabinet and making a puddle on the floor. On the stove, a copper kettle is letting off steam. A black and white cat is watching everything, sitting next to the fruit bowl. At the window, a dog rests its paws and looks out at the sunny garden. In the corner, a glass of milk tipped over and a plate broke. It looks like a very busy morning."
        : "Um… in the kitchen there is a boy… he is climbing on the… on the stool. He wants… uh… the cookies. The girl… the girl is waiting. The sink… the sink is… um… overflowing. There is a cat, uh. And the dog is looking out… the window. The milk… the milk fell.",
    es:
      k === 1
        ? "En la cocina, un niño se subió a un taburete para sacar galletas del armario, y el taburete se tambalea. Su hermana está abajo, con los brazos en alto, esperando una galleta que ya viene cayendo. Detrás de ellos, alguien dejó el grifo abierto y el fregadero se desbordó. El agua baja por el mueble y forma un charco en el suelo. En la cocina de gas, una tetera de cobre suelta vapor. Un gato blanco y negro lo mira todo, sentado junto al frutero. En la ventana, un perro apoya las patas y mira el jardín, donde hace sol. En el rincón, un vaso de leche se volcó y un plato se rompió. Parece una mañana muy ajetreada."
        : "Eh… en la cocina hay un niño… se está subiendo al… al taburete. Quiere coger… eh… las galletas. La niña… la niña está esperando. El fregadero… el fregadero está… em… desbordado. Hay un gato, pues. Y el perro está mirando… la ventana. La leche… la leche se cayó.",
  })[lang];

const COPY = {
  pt: {
    title: "Vamos conversar sobre esta cozinha",
    scene: "Ilustração de cozinha para descrever em voz alta",
    enlarge: "Ampliar imagem",
    close: "Fechar imagem",
    record: "Começar a gravar",
    stop: "Parar gravação",
    hint: "Fale do seu jeito, com calma, por pelo menos 15 segundos. Você tem até um minuto e pode parar quando terminar.",
    listen: "Ouvir as instruções",
    stopListen: "Parar áudio",
    spokenInstructions:
      "Olá! Que bom ter você aqui. Olhe a cena da cozinha com calma, no seu tempo. Quando quiser, toque em gravar e conte, com suas palavras, tudo o que está acontecendo na imagem. Você tem até um minuto e pode parar quando terminar. Não existe resposta certa ou errada. Fique à vontade.",
    replay: "Ouvir de novo",
    listenError: "Não conseguimos tocar o áudio agora. Você pode ler as instruções abaixo.",
    instructionsText:
      "Olá! Que bom ter você aqui. Olhe a cena da cozinha com calma, no seu tempo. Quando quiser, toque em gravar e conte, com suas palavras, tudo o que está acontecendo na imagem. Você tem até um minuto e pode parar quando terminar. Não existe resposta certa ou errada. Fique à vontade.",
    recordingNow: "Estamos ouvindo você",
    encourage: [
      "Pode começar quando quiser. Sem pressa.",
      "Isso, continue contando o que você vê.",
      "Você está indo muito bem. Fale com calma.",
      "Quando terminar, é só tocar em parar.",
    ],
    timeLeft: "Tempo restante",
    analyzingTitle: "Obrigado! Estamos preparando o seu resultado…",
    analyzingSteps: [
      "Organizando o áudio",
      "Observando as pausas e o ritmo da sua fala",
      "Lendo com atenção o que você contou",
      "Juntando tudo no seu resultado",
    ],
    technicalDetails: "Detalhes técnicos",
    modeLabel: "Modo de transcrição",
    modeCloud: "Whisper na nuvem (Groq)",
    modeLocal: "Fala do Navegador (sem Groq)",
    consentText:
      "Concordo em enviar apenas este áudio para a API da Groq para transcrição. O VoxScreen não armazena gravações em servidor.",
    localNote:
      "Usa a Web Speech API do navegador sem enviar áudio à Groq (o navegador pode usar o serviço de voz do fabricante/SO). Para não usar nenhum serviço de voz, edite ou digite a transcrição manualmente após gravar.",
    try1: "Amostra 1",
    try2: "Amostra 2",
    partial: "Não conseguimos escrever automaticamente o que você disse",
    partialBody: "Tudo bem, isso acontece. Você pode escrever ou corrigir o que disse, ou continuar só com a análise do som da sua voz.",
    textLabel: "O que você disse",
    textHint: "Com o texto, conseguimos ver também quais partes da cena você mencionou.",
    analyzeText: "Analisar com o texto",
    voiceOnly: "Continuar só com o som da voz",
    acousticOnlyBadge: "Só o som da voz — sem análise das palavras",
    new: "Nova gravação",
    other: "Ver a outra amostra",
    low: "Baixa atenção",
    moderate: "Atenção moderada",
    elevated: "Atenção elevada",
    inconclusive: "Ainda não deu para concluir",
    disclaimer: "Triagem vocal indicativa e monitoramento longitudinal. Não constitui diagnóstico médico nem substitui avaliação clínica.",
    insights: "O que mais pesou nesta gravação",
    icuTitle: "Cobertura semântica da cena (ICUs)",
    icuMentioned: "Mencionados",
    icuMissed: "Não mencionados",
    modelCardTitle: "Evidência científica & Model Card (ONNX)",
    nextStepsTitle: "Próximos passos clínicos sugeridos",
    timeline: "Linha do tempo da fala",
    transcript: "Transcrição anotada",
    measures: "Todas as medidas e faixas de referência",
    play: "Ouvir",
    pause: "Pausar",
    within: "Na faixa",
    below: "Abaixo da faixa",
    above: "Acima da faixa",
    notMeasured: "Não medido",
    range: "Faixa de referência",
    demo: "Amostra sintética",
    mic: "Microfone",
    paused: "Pausas",
    hesitations: "Hesitações",
    pace: "Ritmo",
    vocabulary: "Vocabulário & ICUs",
    voice: "Estabilidade vocal",
    qualityBlocked: "Vamos tentar mais uma vez?",
    qualityWarn: "O som desta gravação ficou um pouco difícil de ouvir, então o resultado pode variar um pouco mais.",
    startOver: "Tentar gravar de novo",
    reasons: {
      silence: "Não ouvimos nenhum som. Veja se o microfone está ligado e tente de novo.",
      low_snr: "O ambiente estava barulhento e ficou difícil ouvir a sua voz. Se puder, tente de novo em um lugar mais quieto.",
      too_short: "A gravação ficou curtinha. Conte a cena por pelo menos 10 segundos.",
      low_speech: "Ouvimos pouca fala. Conte o que está acontecendo na cena por um pouco mais de tempo.",
      clipping: "O som ficou distorcido. Afaste um pouco o microfone e tente de novo.",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "Nesta gravação, sua fala ficou dentro das faixas esperadas. Para acompanhar ao longo do tempo, repita a triagem em 3–6 meses no mesmo perfil e assim construa sua linha de base pessoal.",
      moderate:
        "Acima do limiar de alta sensibilidade da atenção primária (p ≥ 0,3739 · 85,9% sensibilidade). Repita em ambiente silencioso e, se persistir ou houver queixas de memória, encaminhe para triagem de 2ª etapa (MMSE/MoCA) na UBS ou geriatria com o relatório PDF.",
      elevated:
        "Desvio consistente em múltiplos marcadores de fala/conteúdo (p ≥ 0,65). Exporte o relatório clínico em PDF e agende avaliação na atenção primária (UBS), geriatria ou neurologia — não se baseie em uma única gravação isolada.",
      inconclusive:
        "Desta vez não conseguimos gerar um resultado, porque o texto ficou vazio, curto, muito repetitivo, fora do tema ou não foi reconhecido no idioma escolhido. Isso não diz nada sobre a sua memória. Quando quiser, grave de novo em um lugar tranquilo, falando naturalmente por 30 a 60 segundos, ou toque em “Editar / completar transcrição” abaixo.",
    },
  },
  en: {
    title: "Let's talk about this kitchen",
    scene: "Kitchen illustration to describe aloud",
    enlarge: "Enlarge image",
    close: "Close image",
    record: "Start recording",
    stop: "Stop recording",
    hint: "Speak in your own way, calmly, for at least 15 seconds. You have up to one minute and can stop whenever you finish.",
    listen: "Listen to instructions",
    stopListen: "Stop audio",
    spokenInstructions:
      "Hello, and welcome. Take your time looking at the kitchen picture. When you are ready, press record and tell us, in your own words, everything you see happening. You have up to one minute, and you can stop whenever you finish. There is no right or wrong answer. Just relax and speak naturally.",
    replay: "Listen again",
    listenError: "We couldn't play the audio just now. You can read the instructions below.",
    instructionsText:
      "Hello, and welcome. Take your time looking at the kitchen picture. When you are ready, press record and tell us, in your own words, everything you see happening. You have up to one minute, and you can stop whenever you finish. There is no right or wrong answer. Just relax and speak naturally.",
    recordingNow: "We're listening",
    encourage: [
      "Start whenever you are ready. Take your time.",
      "That's it, keep telling us what you see.",
      "You are doing well. Speak calmly.",
      "When you finish, just press stop.",
    ],
    timeLeft: "Time left",
    analyzingTitle: "Thank you! We're preparing your result…",
    analyzingSteps: [
      "Getting the audio ready",
      "Looking at the pauses and rhythm of your speech",
      "Reading carefully what you told us",
      "Putting it all together in your result",
    ],
    technicalDetails: "Technical details",
    modeLabel: "Transcription mode",
    modeCloud: "Cloud Whisper (Groq)",
    modeLocal: "Browser Speech (no Groq)",
    consentText: "I consent to send this audio clip to Groq API for transcription. VoxScreen does not store recordings on any server.",
    localNote:
      "Uses the browser Web Speech API without sending audio to Groq (your browser may still use its OS/vendor speech service). To avoid any speech service, edit or type the transcript manually after recording.",
    try1: "Sample 1",
    try2: "Sample 2",
    partial: "We couldn't write down what you said automatically",
    partialBody: "That's okay, it happens. You can type or correct what you said, or continue with just the sound of your voice.",
    textLabel: "What you said",
    textHint: "With the text, we can also see which parts of the scene you mentioned.",
    analyzeText: "Analyze with transcript",
    voiceOnly: "Continue with just the sound of my voice",
    acousticOnlyBadge: "Voice sound only — words not analyzed",
    new: "New recording",
    other: "Try the other sample",
    low: "Low attention",
    moderate: "Moderate attention",
    elevated: "Elevated attention",
    inconclusive: "Not enough to conclude yet",
    disclaimer:
      "Indicative vocal screening and longitudinal monitoring. This is not a medical diagnosis and does not replace clinical evaluation.",
    insights: "What drove this recording",
    icuTitle: "Semantic scene coverage (ICUs)",
    icuMentioned: "Mentioned",
    icuMissed: "Not mentioned",
    modelCardTitle: "Scientific Evidence & Model Card (ONNX)",
    nextStepsTitle: "Suggested clinical next steps",
    timeline: "Speech timeline",
    transcript: "Annotated transcript",
    measures: "All biomarkers and reference ranges",
    play: "Play",
    pause: "Pause",
    within: "In range",
    below: "Below range",
    above: "Above range",
    notMeasured: "Not measured",
    range: "Reference range",
    demo: "Synthetic sample",
    mic: "Microphone",
    paused: "Pauses",
    hesitations: "Hesitations",
    pace: "Pace",
    vocabulary: "Vocabulary & ICUs",
    voice: "Vocal stability",
    qualityBlocked: "Shall we try once more?",
    qualityWarn: "This recording was a little hard to hear, so the result may vary a bit more.",
    startOver: "Record again",
    reasons: {
      silence: "We didn't hear any sound. Please check that the microphone is on and try again.",
      low_snr: "It was noisy around you and hard to hear your voice. If you can, try again somewhere quieter.",
      too_short: "The recording was quite short. Please describe the scene for at least 10 seconds.",
      low_speech: "We heard only a little speech. Please talk about what is happening in the scene for a bit longer.",
      clipping: "The sound came out distorted. Move a little farther from the microphone and try again.",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "In this recording, your speech was within the expected reference ranges. To follow it over time, repeat the screening in 3–6 months under the same profile to build your personal baseline.",
      moderate:
        "Above the Primary Care High-Sensitivity threshold (p ≥ 0.3739 · 85.9% sensitivity). Repeat in a quiet room when rested; if persistent or paired with memory concerns, follow up with Stage-2 primary care cognitive testing (MMSE/MoCA) using the PDF report.",
      elevated:
        "Consistent deviations across multiple speech/content markers (p ≥ 0.65). Export the Clinical PDF report and schedule a follow-up with primary care, geriatrics, or neurology — never rely on a single recording alone.",
      inconclusive:
        "This time we couldn't produce a result, because the text was empty, too short, very repetitive, off-topic, or not recognized in the selected language. This says nothing about your memory. Whenever you like, record again in a quiet place, speaking naturally for 30–60 seconds, or tap “Edit / complete transcript” below.",
    },
  },
  es: {
    title: "Vamos a conversar sobre esta cocina",
    scene: "Ilustración de cocina para describir en voz alta",
    enlarge: "Ampliar imagen",
    close: "Cerrar imagen",
    record: "Empezar a grabar",
    stop: "Detener grabación",
    hint: "Habla a tu manera, con calma, durante al menos 15 segundos. Tienes hasta un minuto y puedes detenerte cuando termines.",
    listen: "Escuchar las instrucciones",
    stopListen: "Detener audio",
    spokenInstructions:
      "¡Hola! Qué bueno tenerte aquí. Mira la escena de la cocina con calma, a tu ritmo. Cuando quieras, pulsa grabar y cuenta, con tus palabras, todo lo que sucede en la imagen. Tienes hasta un minuto y puedes detenerte cuando termines. No hay respuestas correctas ni incorrectas. Habla con tranquilidad.",
    replay: "Escuchar de nuevo",
    listenError: "No pudimos reproducir el audio ahora. Puedes leer las instrucciones abajo.",
    instructionsText:
      "¡Hola! Qué bueno tenerte aquí. Mira la escena de la cocina con calma, a tu ritmo. Cuando quieras, pulsa grabar y cuenta, con tus palabras, todo lo que sucede en la imagen. Tienes hasta un minuto y puedes detenerte cuando termines. No hay respuestas correctas ni incorrectas. Habla con tranquilidad.",
    recordingNow: "Te estamos escuchando",
    encourage: [
      "Empieza cuando quieras. Sin prisa.",
      "Eso es, sigue contando lo que ves.",
      "Lo estás haciendo muy bien. Habla con calma.",
      "Cuando termines, solo pulsa detener.",
    ],
    timeLeft: "Tiempo restante",
    analyzingTitle: "¡Gracias! Estamos preparando tu resultado…",
    analyzingSteps: [
      "Organizando el audio",
      "Observando las pausas y el ritmo de tu habla",
      "Leyendo con atención lo que contaste",
      "Reuniendo todo en tu resultado",
    ],
    technicalDetails: "Detalles técnicos",
    modeLabel: "Modo de transcripción",
    modeCloud: "Whisper en la nube (Groq)",
    modeLocal: "Voz del Navegador (sin Groq)",
    consentText: "Acepto enviar este audio a la API de Groq para su transcripción. VoxScreen no guarda grabaciones en servidores.",
    localNote:
      "Usa la Web Speech API del navegador sin enviar audio a Groq (el navegador puede usar el servicio de voz del sistema/fabricante). Para no usar ningún servicio de voz, edita o escribe la transcripción manualmente tras grabar.",
    try1: "Muestra 1",
    try2: "Muestra 2",
    partial: "No pudimos escribir automáticamente lo que dijiste",
    partialBody: "No pasa nada, a veces ocurre. Puedes escribir o corregir lo que dijiste, o continuar solo con el sonido de tu voz.",
    textLabel: "Lo que dijiste",
    textHint: "Con el texto, también podemos ver qué partes de la escena mencionaste.",
    analyzeText: "Analizar con texto",
    voiceOnly: "Continuar solo con el sonido de la voz",
    acousticOnlyBadge: "Solo el sonido de la voz — sin análisis de las palabras",
    new: "Nueva grabación",
    other: "Probar la otra muestra",
    low: "Atención baja",
    moderate: "Atención moderada",
    elevated: "Atención elevada",
    inconclusive: "Todavía no se pudo concluir",
    disclaimer: "Cribado vocal indicativo y seguimiento longitudinal. No es un diagnóstico médico ni sustituye una evaluación clínica.",
    insights: "Qué impulsó esta grabación",
    icuTitle: "Cobertura semántica de la escena (ICUs)",
    icuMentioned: "Mencionados",
    icuMissed: "No mencionados",
    modelCardTitle: "Evidencia científica & Model Card (ONNX)",
    nextStepsTitle: "Próximos pasos clínicos sugeridos",
    timeline: "Línea de tiempo del habla",
    transcript: "Transcripción anotada",
    measures: "Todas las medidas y referencias",
    play: "Escuchar",
    pause: "Pausar",
    within: "En rango",
    below: "Por debajo",
    above: "Por encima",
    notMeasured: "No medido",
    range: "Rango de referencia",
    demo: "Muestra sintética",
    mic: "Micrófono",
    paused: "Pausas",
    hesitations: "Vacilaciones",
    pace: "Ritmo",
    vocabulary: "Vocabulario e ICUs",
    voice: "Estabilidad vocal",
    qualityBlocked: "¿Lo intentamos otra vez?",
    qualityWarn: "El sonido de esta grabación fue un poco difícil de oír, así que el resultado puede variar un poco más.",
    startOver: "Grabar de nuevo",
    reasons: {
      silence: "No escuchamos ningún sonido. Revisa que el micrófono esté encendido e inténtalo de nuevo.",
      low_snr: "Había mucho ruido alrededor y costó escuchar tu voz. Si puedes, inténtalo de nuevo en un lugar más tranquilo.",
      too_short: "La grabación quedó muy corta. Cuenta la escena durante al menos 10 segundos.",
      low_speech: "Escuchamos poca habla. Cuenta lo que sucede en la escena durante un poco más de tiempo.",
      clipping: "El sonido salió distorsionado. Aléjate un poco del micrófono e inténtalo de nuevo.",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "En esta grabación, tu habla quedó dentro de los rangos esperados. Para seguirla a lo largo del tiempo, repite el cribado en 3–6 meses en el mismo perfil y así construye tu línea base personal.",
      moderate:
        "Por encima del umbral de alta sensibilidad de atención primaria (p ≥ 0,3739 · 85,9% sensibilidad). Repite en un ambiente silencioso y, si persiste o hay quejas de memoria, continúa con evaluación de 2ª etapa (MMSE/MoCA) en atención primaria usando el informe PDF.",
      elevated:
        "Desviación consistente en múltiples marcadores de habla/contenido (p ≥ 0,65). Exporta el informe clínico en PDF y solicita evaluación en atención primaria, geriatría o neurología — nunca te bases en una sola grabación.",
      inconclusive:
        "Esta vez no pudimos generar un resultado, porque el texto quedó vacío, demasiado corto, muy repetitivo, fuera de tema o no se reconoció en el idioma elegido. Esto no dice nada sobre tu memoria. Cuando quieras, graba de nuevo en un lugar tranquilo, hablando con naturalidad durante 30–60 segundos, o pulsa “Editar / completar transcripción” abajo.",
    },
  },
} as const;

const fam = (f: string, c: { paused: string; hesitations: string; pace: string; vocabulary: string; voice: string }) =>
  ({ pauses: c.paused, hesitation: c.hesitations, pace: c.pace, vocabulary: c.vocabulary, voice: c.voice })[f] ?? f;

const CLINICIAN_TABS = ["speech", "scene", "measures", "model", "history"] as const;
type ClinicianTab = (typeof CLINICIAN_TABS)[number];

export default function ScreenView() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const r = RESULT[lang];
  const flow = FLOW[lang];
  const query = useSearchParams();
  const sessions = useSyncExternalStore(subscribeSessions, readSessions, readOnServer);
  const profiles = useSyncExternalStore(subscribeProfiles, readProfiles, readProfilesOnServer);
  const activeProfileId = useSyncExternalStore(subscribeProfiles, readActiveProfileId, readActiveProfileOnServer);

  const [state, setState] = useState<"idle" | "recording" | "analyzing" | "rejected" | "needsText" | "result">("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [rejectedQuality, setRejectedQuality] = useState<AudioQuality | null>(null);
  const [draft, setDraft] = useState("");
  const [recordingSec, setRecordingSec] = useState(0);
  const [transcribeMode, setTranscribeMode] = useState<"groq" | "local">("groq");
  const [cloudConsent, setCloudConsent] = useState(false);
  const [editingTranscript, setEditingTranscript] = useState(false);
  const [editedTranscript, setEditedTranscript] = useState("");
  const [rescoring, setRescoring] = useState(false);
  const [speakingHelp, setSpeakingHelp] = useState(false);
  const [instructionsEnded, setInstructionsEnded] = useState(false);
  const [instructionsFailed, setInstructionsFailed] = useState(false);
  const [err, setErr] = useState("");
  const [liveStream, setLiveStream] = useState<MediaStream | null>(null);
  const [playTime, setPlayTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [clinicianOpen, setClinicianOpen] = useState(false);
  const [tab, setTab] = useState<ClinicianTab>("speech");

  const audioRef = useRef<HTMLAudioElement>(null);
  const instructionsRef = useRef<HTMLAudioElement>(null);
  const fallbackTokenRef = useRef(-1);
  const instructionsTokenRef = useRef(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const speechRecRef = useRef<SpeechRecognitionLike | null>(null);
  const localTranscriptRef = useRef("");
  const pendingAudioRef = useRef<AudioBuffer | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedRef = useRef(0);
  const startingRef = useRef(false);
  const processedHashRef = useRef(false);

  // Preload ONNX WASM session in background
  useEffect(() => {
    void preloadOnnxSession();
  }, []);

  // Cleanup microphone tracks, AudioContext, and speech synthesis on unmount
  useEffect(() => {
    const instructions = instructionsRef.current;
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        speechRecRef.current?.stop();
      } catch {}
      void audioCtxRef.current?.close();
      instructions?.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop the spoken instructions if the interface language changes mid-playback
  const [instructionsLang, setInstructionsLang] = useState(lang);
  if (instructionsLang !== lang) {
    setInstructionsLang(lang);
    setSpeakingHelp(false);
    setInstructionsEnded(false);
    setInstructionsFailed(false);
  }
  useEffect(() => {
    instructionsTokenRef.current += 1;
    const audio = instructionsRef.current;
    if (audio && !audio.paused) audio.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [lang]);

  const audioUrl = useMemo(() => {
    if (!result?.audio) return "";
    const b = result.audio;
    const pcm = b.getChannelData(0);
    const buf = new ArrayBuffer(44 + pcm.length * 2);
    const v = new DataView(buf);
    const put = (s: string, o: number) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    put("RIFF", 0);
    v.setUint32(4, 36 + pcm.length * 2, true);
    put("WAVE", 8);
    put("fmt ", 12);
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, b.sampleRate, true);
    v.setUint32(28, b.sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    put("data", 36);
    v.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) {
      v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 32767, true);
    }
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }, [result]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.pause();
    audio.src = audioUrl;
    audio.load();
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const finish = useCallback((r: AnalysisResult) => {
    setResult(r);
    setRejectedQuality(null);
    setEditingTranscript(false);
    setPlaying(false);
    setPlayTime(0);
    setState("result");
    if (r.band !== "inconclusive") {
      saveSession(toSession(r));
    }
    setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }, 20);
  }, []);

  const runSample = useCallback(
    async (k: 1 | 2) => {
      setState("analyzing");
      setErr("");
      setRejectedQuality(null);
      try {
        const data = await makeSample(lang, k);
        const AudioCtx = window.AudioContext || (window as WindowWithWebSpeech).webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: data.sampleRate });
        const audio = ctx.createBuffer(1, data.mono.length, data.sampleRate);
        audio.copyToChannel(data.mono, 0);
        const analysis = await assembleResultAsync({
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          source: "demo",
          sample: k,
          lang,
          profileId: activeProfileId,
          signal: data.signal,
          transcript: data.text || sampleText(lang, k),
          serviceWords: data.words as ServiceWord[],
          audio,
        });
        await ctx.close();
        finish(analysis);
      } catch {
        setErr(
          lang === "pt"
            ? "Não conseguimos preparar a amostra neste navegador. Você pode tentar de novo."
            : lang === "es"
              ? "No pudimos preparar la muestra en este navegador. Puedes intentarlo de nuevo."
              : "We couldn't prepare the sample in this browser. You can try again.",
        );
        setState("idle");
      }
    },
    [lang, activeProfileId, finish],
  );

  useEffect(() => {
    const key = query.get("sample");
    const hash = location.hash;
    if (processedHashRef.current) return;
    const k = key === "1" || hash === "#sample-1" ? 1 : key === "2" || hash === "#sample-2" ? 2 : 0;
    if (k) {
      processedHashRef.current = true;
      history.replaceState(null, "", location.pathname);
      queueMicrotask(() => {
        void runSample(k);
      });
    }
  }, [query, runSample]);

  const stopRecording = useCallback(() => {
    const rec = recRef.current;
    try {
      speechRecRef.current?.stop();
    } catch {}
    speechRecRef.current = null;
    if (!rec || rec.state !== "recording") return;
    setState("analyzing");
    rec.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (state !== "recording") return;
    const id = window.setInterval(() => {
      const n = Math.floor((performance.now() - startedRef.current) / 1000);
      setRecordingSec(Math.min(n, 60));
      if (n >= 60) stopRecording();
    }, 200);
    return () => clearInterval(id);
  }, [state, stopRecording]);

  const analyzeMicBuffer = useCallback(
    async (buffer: AudioBuffer, text: string, serviceWords?: ServiceWord[]) => {
      setState("analyzing");
      try {
        // Run DSP off the main thread in Web Worker
        const measured = await measureSignal(toMono(buffer), buffer.sampleRate);
        if (measured.signal.quality.status === "rejected") {
          setRejectedQuality(measured.signal.quality);
          setState("rejected");
          return;
        }
        const analysis = await assembleResultAsync({
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          source: "mic",
          sample: 0,
          lang,
          profileId: activeProfileId,
          signal: measured.signal,
          transcript: text,
          serviceWords,
          audio: buffer,
        });
        pendingAudioRef.current = null;
        finish(analysis);
      } catch {
        setState("idle");
        setErr(
          lang === "pt"
            ? "Não conseguimos analisar esta gravação. Vamos tentar gravar de novo?"
            : lang === "es"
              ? "No pudimos analizar esta grabación. ¿Lo intentamos de nuevo?"
              : "We couldn't analyze this recording. Shall we try recording again?",
        );
      }
    },
    [lang, activeProfileId, finish],
  );

  const stopInstructions = () => {
    instructionsTokenRef.current += 1;
    const audio = instructionsRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {}
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingHelp(false);
  };

  // Last-resort fallback: only used when the recorded neural voice cannot be played.
  const speakInstructionsFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeakingHelp(false);
      setInstructionsFailed(true);
      return;
    }
    // The play() rejection and the element's error event can both report the same failure.
    if (fallbackTokenRef.current === instructionsTokenRef.current) return;
    fallbackTokenRef.current = instructionsTokenRef.current;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(c.spokenInstructions);
    utter.lang = localeFor[lang];
    utter.rate = 0.9;
    utter.onend = () => {
      setSpeakingHelp(false);
      setInstructionsEnded(true);
    };
    utter.onerror = () => {
      setSpeakingHelp(false);
      setInstructionsFailed(true);
    };
    setSpeakingHelp(true);
    window.speechSynthesis.speak(utter);
  };

  const playInstructions = () => {
    const audio = instructionsRef.current;
    if (!audio) {
      speakInstructionsFallback();
      return;
    }
    const token = ++instructionsTokenRef.current;
    setInstructionsFailed(false);
    setInstructionsEnded(false);
    const expected = `/audio/instructions-${lang}.mp3`;
    if (!audio.getAttribute("src") || !audio.src.endsWith(expected) || audio.error) {
      audio.src = expected;
      audio.load();
    }
    try {
      audio.currentTime = 0;
    } catch {}
    setSpeakingHelp(true);
    audio.play().catch((error: unknown) => {
      // A stopped or replaced playback rejects with AbortError; that is not a load failure.
      if (instructionsTokenRef.current !== token) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      speakInstructionsFallback();
    });
  };

  async function startRecording() {
    if (startingRef.current || state === "recording" || state === "analyzing") return;
    if (transcribeMode === "groq" && !cloudConsent) {
      setOptionsOpen(true);
      setErr(
        lang === "pt"
          ? "Antes de gravar, marque a opção de consentimento para enviar o áudio à Groq, ou escolha Fala do Navegador (sem Groq)."
          : lang === "es"
            ? "Antes de grabar, marca la opción de consentimiento para enviar el audio a Groq, o elige Voz del Navegador (sin Groq)."
            : "Before recording, please tick the consent option to send the audio to Groq, or choose Browser Speech (no Groq).",
      );
      return;
    }
    startingRef.current = true;
    stopInstructions();
    setErr("");
    setRejectedQuality(null);
    localTranscriptRef.current = "";

    try {
      // Create and resume AudioContext INSIDE the user click gesture (critical for Safari/iOS)
      const AudioCtx = window.AudioContext || (window as WindowWithWebSpeech).webkitAudioContext;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
      const ctx = new AudioCtx();
      await ctx.resume();
      audioCtxRef.current = ctx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setLiveStream(stream);

      const candidateTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
      const mime = candidateTypes.find((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recRef.current = rec;
      chunksRef.current = [];

      // Start 100% on-device Web Speech API recognition when Local mode is chosen
      if (transcribeMode === "local") {
        const w = window as WindowWithWebSpeech;
        const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
        if (SpeechRec) {
          try {
            const sr = new SpeechRec();
            sr.lang = localeFor[lang];
            sr.continuous = true;
            sr.interimResults = false;
            sr.onresult = (event) => {
              let collected = "";
              for (let i = 0; i < event.results.length; i++) {
                collected += event.results[i][0].transcript + " ";
              }
              localTranscriptRef.current = collected.trim();
            };
            sr.onerror = () => {};
            sr.start();
            speechRecRef.current = sr;
          } catch {}
        }
      }

      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };

      rec.onstop = async () => {
        setLiveStream(null);
        const activeCtx = audioCtxRef.current;
        try {
          const actualMime = rec.mimeType || mime || "audio/webm";
          const blob = new Blob(chunksRef.current, { type: actualMime });
          const decodeCtx = activeCtx ?? new (window.AudioContext || (window as WindowWithWebSpeech).webkitAudioContext)();
          const buffer = await decodeCtx.decodeAudioData(await blob.arrayBuffer());
          await decodeCtx.close();
          audioCtxRef.current = null;

          // Check Audio Quality Gate immediately via Web Worker before hitting transcription API
          const probe = await measureSignal(toMono(buffer), buffer.sampleRate);
          if (probe.signal.quality.status === "rejected") {
            setRejectedQuality(probe.signal.quality);
            setState("rejected");
            return;
          }

          if (transcribeMode === "local") {
            const localText = localTranscriptRef.current.trim();
            if (localText.split(/\s+/).filter(Boolean).length >= 15) {
              const analysis = await assembleResultAsync({
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
                source: "mic",
                sample: 0,
                lang,
                profileId: activeProfileId,
                signal: probe.signal,
                transcript: localText,
                audio: buffer,
              });
              finish(analysis);
              return;
            }
            pendingAudioRef.current = buffer;
            setDraft(localText);
            setState("needsText");
            return;
          }

          // Cloud Whisper (Groq) with real MIME-derived filename for Safari/iOS compatibility
          const form = new FormData();
          form.append("audio", blob, extensionForMime(actualMime));
          form.append("language", lang);
          form.append("consent", "true");
          try {
            const response = await fetch("/api/transcribe", { method: "POST", body: form });
            const d = (await response.json()) as { text?: string; words?: ServiceWord[]; fallback?: boolean };
            if (d.text?.trim()) {
              const analysis = await assembleResultAsync({
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
                source: "mic",
                sample: 0,
                lang,
                profileId: activeProfileId,
                signal: probe.signal,
                transcript: d.text,
                serviceWords: d.words,
                audio: buffer,
              });
              finish(analysis);
              return;
            }
          } catch {}

          pendingAudioRef.current = buffer;
          setDraft("");
          setState("needsText");
        } catch {
          setState("idle");
          setErr(
            lang === "pt"
              ? "Não conseguimos abrir esta gravação. Tente de novo ou veja uma das amostras."
              : lang === "es"
                ? "No pudimos abrir esta grabación. Inténtalo de nuevo o mira una de las muestras."
                : "We couldn't open this recording. Try again, or look at one of the samples.",
          );
        }
      };

      rec.start(200);
      startedRef.current = performance.now();
      setRecordingSec(0);
      setState("recording");
    } catch {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setLiveStream(null);
      setErr(
        lang === "pt"
          ? "Não conseguimos usar o microfone. Veja se o navegador tem permissão para usá-lo, ou experimente uma das amostras."
          : lang === "es"
            ? "No pudimos usar el micrófono. Revisa si el navegador tiene permiso para usarlo, o prueba una de las muestras."
            : "We couldn't use the microphone. Please check that the browser is allowed to use it, or try one of the samples.",
      );
    } finally {
      startingRef.current = false;
    }
  }

  const finishText = () => {
    const b = pendingAudioRef.current;
    if (b) void analyzeMicBuffer(b, draft);
  };

  const handleRescoreTranscript = async () => {
    if (!result) return;
    setRescoring(true);
    try {
      const updated = await assembleResultAsync({
        id: result.id,
        createdAt: result.createdAt,
        source: result.source,
        sample: result.sample,
        lang: result.lang,
        profileId: result.profileId,
        signal: { ...result.acoustic, track: result.track },
        transcript: editedTranscript.trim(),
        audio: result.audio,
      });
      setResult(updated);
      setEditingTranscript(false);
      if (updated.band === "inconclusive") {
        // Remove the previous score: it no longer corresponds to the edited transcript.
        deleteSession(updated.id);
      } else {
        saveSession(toSession(updated));
      }
    } finally {
      setRescoring(false);
    }
  };

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      void a.play();
      setPlaying(true);
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  const seek = (sec: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = sec;
      setPlayTime(sec);
    }
  };

  const resultProfileName = result
    ? resolveSessionProfileName(profiles, result.profileId, lang)
    : resolveSessionProfileName(profiles, activeProfileId, lang);
  const baseline =
    result && result.band !== "inconclusive"
      ? computeBaseline(sessions, result.profileId, result.id, result.score, {
          lang: result.lang,
          mode: result.mode,
          algorithmVersion: result.algorithmVersion,
        })
      : null;

  const bandLabel =
    result?.band === "inconclusive"
      ? c.inconclusive
      : result?.band === "low"
        ? c.low
        : result?.band === "moderate"
          ? c.moderate
          : c.elevated;
  const measureNames: Record<string, string> = {
    pausesPerMin: lang === "pt" ? "Pausas > 0,5 s / min" : lang === "es" ? "Pausas > 0,5 s / min" : "Pauses > 0.5 s / min",
    longPausesPerMin: lang === "pt" ? "Pausas > 1 s / min" : lang === "es" ? "Pausas > 1 s / min" : "Long pauses > 1 s / min",
    meanPause: lang === "pt" ? "Pausa média" : lang === "es" ? "Pausa media" : "Mean pause",
    speechRatio: lang === "pt" ? "Fala / silêncio" : lang === "es" ? "Habla / silencio" : "Speech to silence",
    f0Cv: lang === "pt" ? "Variabilidade tonal (F0 CV)" : lang === "es" ? "Variabilidad tonal (F0 CV)" : "Pitch variability (F0 CV)",
    jitter: lang === "pt" ? "Jitter vocal" : lang === "es" ? "Jitter vocal" : "Vocal jitter",
    rmsStd: lang === "pt" ? "Variação de volume" : lang === "es" ? "Variación de volumen" : "Loudness variation",
    zcr: lang === "pt" ? "Taxa de cruzamento por zero" : lang === "es" ? "Tasa de cruce por cero" : "Zero-crossing rate",
    icuCoverage: lang === "pt" ? "Cobertura da cena (ICUs)" : lang === "es" ? "Cobertura de escena (ICUs)" : "Scene coverage (ICUs)",
    fillers: lang === "pt" ? "Hesitações / min" : lang === "es" ? "Vacilaciones / min" : "Hesitations / min",
    repetition: lang === "pt" ? "Repetições" : lang === "es" ? "Repeticiones" : "Repetitions",
    lexical: lang === "pt" ? "Variedade lexical (MATTR)" : lang === "es" ? "Variedad léxica (MATTR)" : "Word variety (MATTR)",
    wpm: lang === "pt" ? "Velocidade (palavras/min)" : lang === "es" ? "Velocidad (palabras/min)" : "Speaking rate (WPM)",
    pronounRatio: lang === "pt" ? "Razão pronome / conteúdo" : lang === "es" ? "Razón pronombre / contenido" : "Pronoun-to-content ratio",
    ttr: "TTR",
    contentRatio: lang === "pt" ? "Palavras de conteúdo" : lang === "es" ? "Palabras de contenido" : "Content words",
  };

  const fmt = (n: number, d = 1) =>
    new Intl.NumberFormat(localeFor[lang], { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);

  // Without a usable transcript there is no score: the summary explains why and offers the editor right there.
  const pace = result?.measures.find((m) => m.key === "wpm");
  const needsTranscript = Boolean(result && (result.insufficientWords || result.mode === "acoustic-only"));
  const gateMessage = !result
    ? ""
    : result.transcriptGateReason === "unrecognized_language"
      ? lang === "pt"
        ? "Não reconhecemos o texto no idioma selecionado, então ainda não há resultado. Confira o idioma ou grave de novo."
        : lang === "es"
          ? "No reconocimos el texto en el idioma seleccionado, así que todavía no hay resultado. Revisa el idioma o graba de nuevo."
          : "We didn't recognize the text in the selected language, so there is no result yet. Check the language or record again."
      : result.transcriptGateReason === "degenerate_transcript"
        ? lang === "pt"
          ? "O texto ficou com poucas palavras diferentes ou muitas repetições, então ainda não há resultado. Você pode gravar de novo ou completar a transcrição."
          : lang === "es"
            ? "El texto quedó con pocas palabras distintas o muchas repeticiones, así que todavía no hay resultado. Puedes grabar de nuevo o completar la transcripción."
            : "The text had very few different words or many repetitions, so there is no result yet. You can record again or complete the transcript."
        : result.transcriptGateReason === "off_topic"
          ? lang === "pt"
            ? "A descrição parece não ser sobre a cena da cozinha, então ainda não há resultado. Conte o que está acontecendo na cozinha."
            : lang === "es"
              ? "La descripción parece no tratar de la escena de la cocina, así que todavía no hay resultado. Cuenta lo que sucede en la cocina."
              : "The description doesn't seem to be about the kitchen scene, so there is no result yet. Please tell what is happening in the kitchen."
          : lang === "pt"
            ? "Ouvimos poucas palavras (menos de 15), então ainda não há resultado completo. Você pode gravar de novo falando um pouco mais, ou completar a transcrição."
            : lang === "es"
              ? "Escuchamos pocas palabras (menos de 15), así que todavía no hay un resultado completo. Puedes grabar de nuevo hablando un poco más, o completar la transcripción."
              : "We heard only a few words (fewer than 15), so there is no full result yet. You can record again and speak a little longer, or complete the transcript.";
  const editLabel =
    lang === "pt" ? "Editar / completar transcrição" : lang === "es" ? "Editar / completar transcripción" : "Edit / complete transcript";
  const openEditor = () => {
    if (!result) return;
    setEditedTranscript(result.transcript);
    setEditingTranscript(true);
  };
  const transcriptEditor = editingTranscript ? (
    <div className="transcript-edit-box">
      <label htmlFor="edit-transcript-area" className="field-label">
        {lang === "pt"
          ? "Corrigir ou completar o que foi dito (pelo menos 15 palavras)"
          : lang === "es"
            ? "Corregir o completar lo que se dijo (al menos 15 palabras)"
            : "Correct or complete what was said (at least 15 words)"}
      </label>
      <textarea id="edit-transcript-area" rows={4} value={editedTranscript} onChange={(e) => setEditedTranscript(e.target.value)} />
      <div className="button-row">
        <button type="button" className="button primary compact" disabled={rescoring} onClick={() => void handleRescoreTranscript()}>
          {rescoring ? "..." : lang === "pt" ? "Analisar de novo" : lang === "es" ? "Analizar de nuevo" : "Analyze again"}
        </button>
        <button type="button" className="button quiet compact" onClick={() => setEditingTranscript(false)}>
          {lang === "pt" ? "Cancelar" : lang === "es" ? "Cancelar" : "Cancel"}
        </button>
      </div>
    </div>
  ) : null;

  const onTabKey = (e: React.KeyboardEvent) => {
    const at = CLINICIAN_TABS.indexOf(tab);
    const last = CLINICIAN_TABS.length - 1;
    const to =
      e.key === "ArrowRight"
        ? at === last
          ? 0
          : at + 1
        : e.key === "ArrowLeft"
          ? at === 0
            ? last
            : at - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : -1;
    if (to < 0) return;
    e.preventDefault();
    setTab(CLINICIAN_TABS[to]);
    document.getElementById(`tab-${CLINICIAN_TABS[to]}`)?.focus();
  };
  const panel = (name: ClinicianTab) => ({
    id: `panel-${name}`,
    role: "tabpanel",
    "aria-labelledby": `tab-${name}`,
    className: tab === name ? "tab-panel" : "tab-panel screen-hide",
  });

  return (
    <>
      <SiteHeader cta={false} />
      <main className="container screen-main">
        <Stepper label={flow.progress} steps={flow.steps} at={state === "idle" ? 0 : state === "result" ? 2 : 1} />
        {state !== "result" && (
          <div className="screen-layout" data-state={state}>
            <h1 className="screen-title">{c.title}</h1>
            <audio
              ref={instructionsRef}
              src={`/audio/instructions-${lang}.mp3`}
              preload="auto"
              onEnded={() => {
                setSpeakingHelp(false);
                setInstructionsEnded(true);
              }}
              onError={() => {
                // Only react while this recording is the active playback (not after stop or a language switch).
                const audio = instructionsRef.current;
                if (speakingHelp && audio && !audio.paused) speakInstructionsFallback();
              }}
            />
            <div className="scene-column">
              <div className="scene-plate">
                <div className="scene-frame">
                  <SceneFigure label={c.scene} openLabel={c.enlarge} closeLabel={c.close}>
                    <KitchenScene />
                  </SceneFigure>
                </div>
              </div>
            </div>

            <section className="record-panel">
              {state === "recording" ? (
                <div className="recording-layout">
                  <span className="live-pill">
                    <i /> {c.recordingNow}
                  </span>
                  <Countdown elapsed={recordingSec} />
                  <div className="live-stack">
                    <LiveVisualizer stream={liveStream} />
                    <p className="record-help encourage" aria-live="polite">
                      {c.encourage[recordingSec < 6 ? 0 : recordingSec < 20 ? 1 : recordingSec < 45 ? 2 : 3]}
                    </p>
                    <p className="visually-hidden">
                      {c.timeLeft}: {String(Math.floor((60 - recordingSec) / 60)).padStart(2, "0")}:
                      {String((60 - recordingSec) % 60).padStart(2, "0")}
                    </p>
                  </div>
                  <button type="button" className="stop record-action record-round" onClick={stopRecording}>
                    <span className="record-disc">
                      <Icon name="stop" size={32} />
                    </span>
                    <span className="record-label">{c.stop}</span>
                  </button>
                </div>
              ) : state === "analyzing" ? (
                <>
                  <h2 aria-live="polite">{c.analyzingTitle}</h2>
                  <ul className="analyzing-list">
                    {c.analyzingSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </>
              ) : state === "rejected" && rejectedQuality ? (
                <div className="quality-reject-card" role="alert">
                  <h2>{c.qualityBlocked}</h2>
                  <ul className="quality-reasons">
                    {rejectedQuality.reasons.map((reason) => (
                      <li key={reason}>{c.reasons[reason]}</li>
                    ))}
                  </ul>
                  <details className="disclosure">
                    <summary>
                      {c.technicalDetails}
                      <Icon name="chevron" />
                    </summary>
                    <p className="mono">
                      SNR: {fmt(rejectedQuality.snrDb, 1)} dB · {fmt(rejectedQuality.speechDurationSec, 1)} s /{" "}
                      {fmt(rejectedQuality.durationSec, 1)} s
                    </p>
                  </details>
                  <button
                    type="button"
                    className="button primary record-action"
                    onClick={() => {
                      setRejectedQuality(null);
                      setState("idle");
                    }}
                  >
                    {c.startOver}
                  </button>
                </div>
              ) : state === "needsText" ? (
                <>
                  <h2>{c.partial}</h2>
                  <p>{c.partialBody}</p>
                  <label htmlFor="transcript" className="field-label">
                    {c.textLabel}
                  </label>
                  <textarea className="fallback-area" id="transcript" value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <p className="record-help">{c.textHint}</p>
                  <button
                    type="button"
                    className="button primary record-action"
                    disabled={draft.trim().split(/\s+/).length < 3}
                    onClick={finishText}
                  >
                    {c.analyzeText}
                  </button>
                  <button
                    type="button"
                    className="button outline record-action"
                    onClick={() => {
                      const b = pendingAudioRef.current;
                      if (b) void analyzeMicBuffer(b, "");
                    }}
                  >
                    {c.voiceOnly}
                  </button>
                </>
              ) : (
                <>
                  <div className="instructions">
                    {speakingHelp ? (
                      <button type="button" className="button tint listen-btn" onClick={stopInstructions}>
                        <Icon name="stop" /> {c.stopListen}
                      </button>
                    ) : (
                      <button type="button" className="button tint listen-btn" onClick={playInstructions}>
                        <Icon name={instructionsEnded ? "replay" : "speaker"} /> {instructionsEnded ? c.replay : c.listen}
                      </button>
                    )}
                    {instructionsFailed && (
                      <p className="record-help" role="status">
                        {c.listenError}
                      </p>
                    )}
                    <details className="disclosure" open={instructionsFailed || undefined}>
                      <summary>
                        {lang === "pt" ? "Ler as instruções" : lang === "es" ? "Leer las instrucciones" : "Read the instructions"}
                        <Icon name="chevron" />
                      </summary>
                      <p>{c.instructionsText}</p>
                    </details>
                  </div>

                  <div className="record-block">
                    <p className="record-help">{c.hint}</p>
                    {transcribeMode === "groq" ? (
                      <label className="consent">
                        <input type="checkbox" checked={cloudConsent} onChange={(e) => setCloudConsent(e.target.checked)} />
                        <span>{c.consentText}</span>
                      </label>
                    ) : (
                      <p className="consent-note">{c.localNote}</p>
                    )}
                    {err && (
                      <p role="alert" className="status">
                        {err}
                      </p>
                    )}
                    <button type="button" className="record-action record-round" onClick={() => void startRecording()}>
                      <span className="record-disc">
                        <Icon name="mic" size={40} />
                      </span>
                      <span className="record-label">{c.record}</span>
                    </button>
                    <p className="record-limit">{flow.upTo}</p>
                  </div>

                  <details className="disclosure" open={optionsOpen} onToggle={(e) => setOptionsOpen(e.currentTarget.open)}>
                    <summary>
                      {r.options}
                      <Icon name="chevron" />
                    </summary>
                    <div className="mode-pills" role="radiogroup" aria-label={c.modeLabel}>
                      {(["groq", "local"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          role="radio"
                          aria-checked={transcribeMode === mode}
                          className="mode-pill"
                          onClick={() => {
                            setTranscribeMode(mode);
                            setErr("");
                          }}
                        >
                          {mode === "groq" ? c.modeCloud : c.modeLocal}
                        </button>
                      ))}
                    </div>
                  </details>
                </>
              )}
            </section>
            {state === "idle" && (
              <p className="sample-row">
                <span>{r.samplesLead}</span>
                <button type="button" className="text-link" onClick={() => void runSample(1)}>
                  {c.try1}
                </button>
                <button type="button" className="text-link" onClick={() => void runSample(2)}>
                  {c.try2}
                </button>
              </p>
            )}
          </div>
        )}

        {state === "result" && result && (
          <section className="results" id="results">
            <div className="print-meta">
              <h1>
                {lang === "pt"
                  ? "Relatório Clínico de Triagem Vocal — VoxScreen"
                  : lang === "es"
                    ? "Informe Clínico de Cribado Vocal — VoxScreen"
                    : "VoxScreen Clinical Voice Screening Report"}
              </h1>
              <p>
                {new Date(result.createdAt).toLocaleString(localeFor[lang])} · {resultProfileName} · {result.lang.toUpperCase()} ·{" "}
                {result.source === "demo" ? c.demo : c.mic} · {result.algorithmVersion}
              </p>
              <p>
                SNR: {fmt(result.quality.snrDb, 1)} dB ({result.quality.status}) ·{" "}
                {lang === "pt" ? "Fala" : lang === "es" ? "Habla" : "Speech"}: {fmt(result.quality.speechDurationSec, 1)} s /{" "}
                {fmt(result.durationSec, 1)} s{result.icu ? ` · ICUs: ${result.icu.icuCount}/${result.icu.icuTotal}` : ""}
                {baseline && baseline.count > 0
                  ? ` · Baseline: ${baseline.meanScore}/100 (${baseline.latestDelta !== null && baseline.latestDelta >= 0 ? "+" : ""}${baseline.latestDelta ?? 0})`
                  : ""}
              </p>
            </div>

            <div className="page-title screen-only">
              <h1>{result.source === "demo" ? r.demoTitle : r.title}</h1>
              {result.source === "demo" && <p className="lede">{r.demoNote}</p>}
            </div>

            {result.quality.status === "warning" && (
              <div className="quality-warn-banner" role="status">
                <strong>{c.qualityWarn}</strong> (SNR {fmt(result.quality.snrDb, 1)} dB)
              </div>
            )}

            <div className="minute-strip sheet screen-hide" aria-hidden="true">
              {Array.from({ length: Math.min(120, result.track.level.length) }, (_, i) => {
                const level = result.track.level[Math.floor((i * result.track.level.length) / 120)] ?? 0;
                return <i key={i} style={{ height: `${5 + level * 44}px` }} />;
              })}
            </div>

            <div className="result-grid">
              <div className="result-overview sheet">
                <div>
                  <ScoreGauge score={result.score} band={result.band} lang={lang} />
                  <div className="band-chips screen-hide">
                    {[c.low, c.moderate, c.elevated].map((label, i) => (
                      <span
                        key={label}
                        className={`band-chip ${result.band !== "inconclusive" && i === (result.band === "low" ? 0 : result.band === "moderate" ? 1 : 2) ? "current" : ""}`}
                      >
                        {label}
                        <br />
                        {i === 0 ? "< 37.39" : i === 1 ? "37.39–64" : "65–100"}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="band-title" data-band={result.band}>
                    {bandLabel}
                  </h2>
                  <div className="meta-badges screen-hide">
                    <span className="meta-badge mono">SNR {fmt(result.quality.snrDb, 1)} dB</span>
                    <span className="meta-badge mono">{result.algorithmVersion}</span>
                    {result.mode === "acoustic-only" && <span className="meta-badge warn">{c.acousticOnlyBadge}</span>}
                  </div>
                  {baseline && baseline.count > 0 && result.source === "mic" && (
                    <p className="baseline-note screen-hide">
                      {lang === "pt" ? "Linha de base pessoal" : lang === "es" ? "Línea base personal" : "Personal baseline"}:{" "}
                      <strong>{baseline.meanScore}/100</strong> ({baseline.count}{" "}
                      {lang === "pt" ? "sessões" : lang === "es" ? "sesiones" : "sessions"}) · Δ{" "}
                      <strong>
                        {baseline.latestDelta !== null && baseline.latestDelta >= 0 ? "+" : ""}
                        {baseline.latestDelta ?? 0} pts
                      </strong>
                    </p>
                  )}
                  <p className="result-summary screen-only">
                    {result.band === "inconclusive" ? `${gateMessage} ${r.inconclusiveNote}` : r.summary[result.band]}
                  </p>
                  <p className="ethics-note">{c.disclaimer}</p>
                  {r.experimental && <p className="ethics-note screen-only">{r.experimental}</p>}
                </div>
                <DottedWave className="result-wave screen-only" count={72} />
              </div>

              <div className="result-next sheet screen-only">
                {result.band !== "inconclusive" && (
                  <div>
                    <h2>{r.nextTitle}</h2>
                    <ul className="next-list">
                      {r.next[result.band].map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {needsTranscript && transcriptEditor}
                <div className="button-row">
                  {needsTranscript ? (
                    !editingTranscript && (
                      <button type="button" className="button primary" onClick={openEditor}>
                        {editLabel}
                      </button>
                    )
                  ) : (
                    <button type="button" className="button primary" onClick={() => window.print()}>
                      <Icon name="download" /> {r.saveReport}
                    </button>
                  )}
                  <button
                    type="button"
                    className="button outline"
                    onClick={() => {
                      setResult(null);
                      setState("idle");
                      setErr("");
                    }}
                  >
                    {c.new}
                  </button>
                  {result.source === "demo" && (
                    <button type="button" className="text-link" onClick={() => void runSample(result.sample === 1 ? 2 : 1)}>
                      {c.other}
                    </button>
                  )}
                  {needsTranscript && (
                    <button type="button" className="text-link" onClick={() => window.print()}>
                      {r.saveReport}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <dl className="glance screen-only" aria-label={flow.glance}>
              {result.icu && result.mode !== "acoustic-only" && (
                <div>
                  <dt>{flow.tiles.scene}</dt>
                  <dd>
                    {result.icu.icuCount}{" "}
                    <small>
                      {flow.of} {result.icu.icuTotal}
                    </small>
                  </dd>
                </div>
              )}
              <div>
                <dt>{flow.tiles.speech}</dt>
                <dd>
                  {fmt(result.quality.speechDurationSec, 0)} <small>s</small>
                </dd>
              </div>
              <div>
                <dt>{flow.tiles.pauses}</dt>
                <dd>{fmt(result.acoustic.pausesPerMin, 1)}</dd>
              </div>
              {pace?.measured && (
                <div>
                  <dt>{flow.tiles.pace}</dt>
                  <dd>{fmt(pace.value, 0)}</dd>
                </div>
              )}
            </dl>

            <div className="clinician sheet">
              <button
                type="button"
                className="clinician-toggle screen-only"
                data-clinician-toggle
                aria-expanded={clinicianOpen}
                aria-controls="clinician-view"
                onClick={() => setClinicianOpen((open) => !open)}
              >
                <span className="icon-tile">
                  <Icon name="clinic" size={24} />
                </span>
                <span className="toggle-copy">
                  <strong>{r.clinicianTitle}</strong>
                  <span>{r.clinicianBody}</span>
                </span>
                <span className="toggle-state">
                  {clinicianOpen ? r.hide : r.show} <Icon name="chevron" />
                </span>
              </button>

              {/* Everything below stays mounted so the PDF report always prints in full, whichever tab is open. */}
              <div id="clinician-view" className={clinicianOpen ? "clinician-view" : "clinician-view screen-hide"}>
                <dl className="facts screen-only">
                  <div>
                    <dt>{r.facts.signal}</dt>
                    <dd>SNR {fmt(result.quality.snrDb, 1)} dB</dd>
                  </div>
                  <div>
                    <dt>{r.facts.speech}</dt>
                    <dd>
                      {fmt(result.quality.speechDurationSec, 1)} / {fmt(result.durationSec, 1)} s
                    </dd>
                  </div>
                  {baseline && baseline.count > 0 && result.source === "mic" && (
                    <div>
                      <dt>{r.facts.baseline}</dt>
                      <dd>
                        {baseline.meanScore}/100 ({baseline.count} {r.sessions}) · Δ {(baseline.latestDelta ?? 0) >= 0 ? "+" : ""}
                        {baseline.latestDelta ?? 0} pts
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>{r.facts.bands}</dt>
                    <dd>
                      {c.low} &lt; {fmt(MODEL_CARD.highSensThreshold * 100, 2)} · {c.moderate} {fmt(MODEL_CARD.highSensThreshold * 100, 2)}
                      –64 · {c.elevated} 65–100
                    </dd>
                  </div>
                  <div>
                    <dt>{r.facts.version}</dt>
                    <dd>{result.algorithmVersion}</dd>
                  </div>
                </dl>

                <section className="result-section sheet next-steps-card">
                  <h2>{c.nextStepsTitle}</h2>
                  <p>
                    {result.band === "inconclusive" && result.transcriptGateReason === "off_topic"
                      ? lang === "pt"
                        ? "Desta vez não geramos um resultado, porque a descrição parece não ser sobre a cena da cozinha. Isso não diz nada sobre a sua memória. Quando quiser, grave de novo ou edite a transcrição contando o que está acontecendo na cozinha."
                        : lang === "es"
                          ? "Esta vez no generamos un resultado, porque la descripción parece no tratar de la escena de la cocina. Esto no dice nada sobre tu memoria. Cuando quieras, graba de nuevo o edita la transcripción contando lo que sucede en la cocina."
                          : "This time we didn't generate a result, because the description doesn't seem to be about the kitchen scene. This says nothing about your memory. Whenever you like, record again or edit the transcript to tell what is happening in the kitchen."
                      : c.nextSteps[result.band]}
                  </p>
                </section>

                <div className="tabs screen-only" role="tablist" aria-label={r.clinicianTitle} onKeyDown={onTabKey}>
                  {CLINICIAN_TABS.map((name) => (
                    <button
                      key={name}
                      id={`tab-${name}`}
                      type="button"
                      role="tab"
                      aria-selected={tab === name}
                      aria-controls={`panel-${name}`}
                      tabIndex={tab === name ? 0 : -1}
                      onClick={(e) => {
                        setTab(name);
                        e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                      }}
                    >
                      {r.tabs[name]}
                    </button>
                  ))}
                </div>

                <div {...panel("scene")}>
                  {result.icu && (
                    <section className="result-section sheet icu-panel">
                      <div className="icu-header">
                        <h2>{c.icuTitle}</h2>
                        <strong className="mono">
                          {result.icu.icuCount} / {result.icu.icuTotal} ({Math.round(result.icu.icuCoverage * 100)}%) ·{" "}
                          {fmt(result.icu.icuPerMinute, 1)} /min
                        </strong>
                      </div>
                      <div className="icu-groups">
                        <div>
                          <span className="eyebrow">{c.icuMentioned}</span>
                          <div className="icu-chips">
                            {result.icu.mentioned.map((item) => (
                              <span key={item.id} className="icu-chip hit">
                                ✓ {item.label[lang]}
                              </span>
                            ))}
                          </div>
                        </div>
                        {result.icu.missed.length > 0 && (
                          <div>
                            <span className="eyebrow">{c.icuMissed}</span>
                            <div className="icu-chips">
                              {result.icu.missed.map((item) => (
                                <span key={item.id} className="icu-chip miss">
                                  {item.label[lang]}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </div>

                <div {...panel("model")}>
                  <section className="result-section sheet model-card-panel">
                    <div className="icu-header">
                      <h2>{c.modelCardTitle}</h2>
                      <span className="meta-badge mono">
                        {result.ml
                          ? `ONNX: ${result.ml.score}/100 · ${result.ml.engine === "onnxruntime-web" ? "ONNX WASM" : "Deterministic Linear Fallback"}`
                          : lang === "pt"
                            ? "Inconclusivo (ONNX não executado)"
                            : lang === "es"
                              ? "Inconcluso (ONNX no ejecutado)"
                              : "Inconclusive (ONNX not run)"}
                      </span>
                    </div>
                    {result.ml?.fallbackReason && (
                      <p className="record-help" role="status">
                        Engine note: {result.ml.fallbackReason} (exact linear parity ≤ 1.2×10⁻⁷).
                      </p>
                    )}
                    <div className="acoustic-complement">
                      <span>
                        {lang === "pt"
                          ? "Painel complementar · Biomarcadores Acústicos & Qualidade"
                          : lang === "es"
                            ? "Panel complementario · Biomarcadores Acústicos y Calidad"
                            : "Complementary Panel · Acoustic Biomarkers & Quality"}
                      </span>
                      <strong className="mono">
                        {lang === "pt" ? "Índice Acústico" : lang === "es" ? "Índice Acústico" : "Acoustic Index"}: {result.acousticScore}
                        /100 · {lang === "pt" ? "Pausas" : lang === "es" ? "Pausas" : "Pauses"}: {fmt(result.acoustic.pausesPerMin, 1)}/min
                        · SNR: {fmt(result.quality.snrDb, 1)} dB · F0 CV: {fmt(result.acoustic.f0Cv, 2)}
                      </strong>
                    </div>
                    <div className="model-metrics-grid">
                      <div>
                        <small>Dataset (EN)</small>
                        <strong>DementiaBank Pitt (n={MODEL_CARD.samples})</strong>
                      </div>
                      <div>
                        <small>5-fold CV AUC-ROC</small>
                        <strong>
                          {MODEL_CARD.auc.toFixed(4)} (95% CI {MODEL_CARD.aucCi95[0].toFixed(4)}–{MODEL_CARD.aucCi95[1].toFixed(4)})
                        </strong>
                      </div>
                      <div>
                        <small>Default @0.50 (Sens / Spec)</small>
                        <strong>
                          {(MODEL_CARD.sensitivity * 100).toFixed(1)}% / {(MODEL_CARD.specificity * 100).toFixed(1)}%
                        </strong>
                      </div>
                      <div>
                        <small>Primary Care High-Sens @{MODEL_CARD.highSensThreshold.toFixed(4)}</small>
                        <strong>
                          {(MODEL_CARD.highSensSensitivity * 100).toFixed(1)}% Sens / {(MODEL_CARD.highSensSpecificity * 100).toFixed(1)}%
                          Spec
                        </strong>
                      </div>
                      <div>
                        <small>F1 / Brier / ICU ΔAUC</small>
                        <strong>
                          {MODEL_CARD.f1.toFixed(3)} / {MODEL_CARD.brier.toFixed(4)} / +{MODEL_CARD.icuAucGain.toFixed(4)}
                        </strong>
                      </div>
                    </div>
                    {result.ml && (
                      <div className="ml-contrib-list">
                        <span className="eyebrow">
                          {lang === "pt"
                            ? "Principais contribuições do modelo (log-odds)"
                            : lang === "es"
                              ? "Principales contribuciones del modelo (log-odds)"
                              : "Top model feature contributions (log-odds)"}
                        </span>
                        <div className="icu-chips">
                          {result.ml.contributions.slice(0, 6).map((item) => (
                            <span key={item.name} className={`icu-chip ${item.contribution > 0 ? "contrib-up" : "hit"}`}>
                              {item.name}: {item.contribution >= 0 ? "+" : ""}
                              {item.contribution.toFixed(2)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {lang !== "en" && (
                      <p className="quality-warn-banner" role="note">
                        {lang === "pt"
                          ? "Aviso cross-lingual (PT-BR): o modelo ONNX foi avaliado por validação cruzada em transcrições clínicas em inglês (DementiaBank Pitt Corpus, n=497). O uso em português é uma adaptação experimental ainda sem validação clínica prospectiva."
                          : "Aviso cross-lingual (ES): el modelo ONNX fue evaluado mediante validación cruzada en transcripciones clínicas en inglés (DementiaBank Pitt Corpus, n=497). El uso en español es una adaptación experimental aún sin validación clínica prospectiva."}
                      </p>
                    )}
                    <p className="record-help">{MODEL_CARD.scope}</p>
                  </section>
                </div>

                <div {...panel("speech")}>
                  <section className="result-section">
                    <h2>{c.insights}</h2>
                    <div className="sheet insights-sheet">
                      {result.insights.map((x) => (
                        <article className="insight" key={x.family}>
                          <h3>{fam(x.family, c)}</h3>
                          <strong>{x.withinRange ? c.within : `${Math.round(x.share * 100)}%`}</strong>
                          {!x.withinRange && (
                            <div className="meter">
                              <i style={{ width: `${Math.max(2, x.share * 100)}%` }} />
                            </div>
                          )}
                          <p>
                            {x.withinRange
                              ? lang === "pt"
                                ? "As medidas desta categoria ficaram dentro das faixas de referência."
                                : lang === "es"
                                  ? "Las medidas de esta categoría quedaron dentro de las referencias."
                                  : "Measures in this group fell within reference ranges."
                              : lang === "pt"
                                ? "Esta categoria teve maior contribuição para o índice desta gravação."
                                : lang === "es"
                                  ? "Esta categoría contribuyó más al índice de esta grabación."
                                  : "This group contributed more to the index in this recording."}
                          </p>
                        </article>
                      ))}
                    </div>
                  </section>

                  <section className="result-section sheet timeline-box">
                    <h2>{c.timeline}</h2>
                    <audio
                      ref={audioRef}
                      preload="none"
                      onTimeUpdate={(e) => setPlayTime(e.currentTarget.currentTime)}
                      onEnded={() => setPlaying(false)}
                    />
                    <div className="player">
                      <button type="button" aria-label={playing ? c.pause : c.play} onClick={togglePlay}>
                        <Icon name={playing ? "pause" : "play"} />
                      </button>
                      <span className="mono">
                        {fmt(playTime, 1)} / {fmt(result.durationSec, 1)} s
                      </span>
                      <input
                        aria-label={c.timeline}
                        type="range"
                        min="0"
                        max={result.durationSec}
                        step="0.05"
                        value={Math.min(playTime, result.durationSec)}
                        onChange={(e) => seek(+e.target.value)}
                      />
                    </div>
                    <div className="timeline-scroll">
                      <Timeline result={result} seek={seek} current={playTime} />
                    </div>
                    <p className="record-help">
                      {lang === "pt"
                        ? "Verde: fala. Linha âmbar: pausa acima de 0,5 s. Linha vermelha: pausa acima de 1 s."
                        : lang === "es"
                          ? "Verde: habla. Línea ámbar: pausa superior a 0,5 s. Línea roja: pausa superior a 1 s."
                          : "Green: speech. Amber line: pause over 0.5 s. Red line: pause over 1 s."}
                    </p>
                    <details className="disclosure">
                      <summary>
                        {lang === "en" ? "View pauses as a list" : "Ver pausas como lista"}
                        <Icon name="chevron" />
                      </summary>
                      <ul className="history-list">
                        {result.pauses
                          .filter((x) => x.durationMs > 500)
                          .map((p, i) => (
                            <li key={i}>
                              <span>{fmt(p.startSec, 1)} s</span>
                              <b>
                                {c.paused} · {fmt(p.durationMs / 1000, 1)} s
                              </b>
                              <button type="button" className="button outline compact" onClick={() => seek(Math.max(0, p.startSec - 1))}>
                                {c.play}
                              </button>
                            </li>
                          ))}
                      </ul>
                    </details>

                    {needsTranscript && (
                      <div className="transcript-warning screen-hide">
                        <strong>{gateMessage}</strong> <span>{editLabel}</span>
                      </div>
                    )}

                    {!needsTranscript && transcriptEditor}

                    {result.words.length > 0 && (
                      <>
                        <div className="icu-header">
                          <h3>{c.transcript}</h3>
                          {!editingTranscript && !needsTranscript && (
                            <button type="button" className="button outline compact screen-only" onClick={openEditor}>
                              {lang === "pt"
                                ? "Editar transcrição e reavaliar"
                                : lang === "es"
                                  ? "Editar transcripción y reevaluar"
                                  : "Edit transcript & re-score"}
                            </button>
                          )}
                        </div>
                        <p className="transcript-text">
                          {result.words.map((w) => (
                            <button
                              key={w.index}
                              type="button"
                              className={`word-btn ${w.filler ? "word-filler" : ""} ${w.repeat !== null ? "word-repeat" : ""}`}
                              lang={lang}
                              onClick={() => seek(w.startSec)}
                            >
                              {w.text}
                            </button>
                          ))}
                        </p>
                        <p className="record-help">
                          {lang === "pt"
                            ? "Terracota: hesitação. Sublinhado ocre duplo: repetição. Clique ou pressione Enter em qualquer palavra para ouvir."
                            : lang === "es"
                              ? "Terracota: vacilación. Subrayado ocre doble: repetición. Haz clic o pulsa Enter en cualquier palabra para escuchar."
                              : "Terracotta: hesitation. Double ochre underline: repetition. Click or press Enter on any word to listen."}
                        </p>
                      </>
                    )}
                  </section>
                </div>

                <div {...panel("measures")}>
                  <section className="result-section">
                    <h2>{c.measures}</h2>
                    <div className="sheet pad table-scroll">
                      <table className="metric-table">
                        <thead>
                          <tr>
                            <th>{lang === "pt" ? "Medida" : lang === "es" ? "Medida" : "Measure"}</th>
                            <th>{lang === "pt" ? "Valor" : lang === "es" ? "Valor" : "Value"}</th>
                            <th>{c.range}</th>
                            <th>{lang === "pt" ? "Situação" : lang === "es" ? "Estado" : "Status"}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.measures.map((m) => {
                            const statusLabel = !m.measured
                              ? c.notMeasured
                              : m.status === "below_range"
                                ? c.below
                                : m.status === "above_range"
                                  ? c.above
                                  : c.within;
                            return (
                              <tr key={m.key}>
                                <td>{measureNames[m.key] ?? m.key}</td>
                                <td>
                                  {m.measured ? `${fmt(m.value, m.unit === "%" || m.unit === "wpm" ? 0 : 2)} ${m.unit}` : c.notMeasured}
                                </td>
                                <td>
                                  <div className="metric-track">
                                    <span
                                      className="ref"
                                      style={{
                                        left: `${((m.referenceMin - m.axisMin) / (m.axisMax - m.axisMin)) * 100}%`,
                                        width: `${((m.referenceMax - m.referenceMin) / (m.axisMax - m.axisMin)) * 100}%`,
                                      }}
                                    />
                                    {m.measured && (
                                      <i
                                        className="value"
                                        style={{
                                          left: `${Math.max(0, Math.min(100, ((m.value - m.axisMin) / (m.axisMax - m.axisMin)) * 100))}%`,
                                        }}
                                      />
                                    )}
                                  </div>
                                </td>
                                <td>{statusLabel}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>

                <div {...panel("history")}>
                  <section className="result-section sheet pad screen-only">
                    <HistoryPanel hideBaseline />
                  </section>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function Stepper({ label, steps, at }: { label: string; steps: readonly string[]; at: number }) {
  return (
    <ol className="stepper screen-only" aria-label={label}>
      {steps.map((step, i) => (
        <li key={step} data-done={i < at || undefined} aria-current={i === at ? "step" : undefined}>
          <span className="step-dot" aria-hidden="true">
            {i < at ? <Icon name="check" size={16} /> : i + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

function Countdown({ elapsed }: { elapsed: number }) {
  const left = 60 - elapsed;
  return (
    <div className="countdown" aria-hidden="true">
      <span>
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </span>
      <div className="countdown-bar">
        <i style={{ width: `${(elapsed / 60) * 100}%` }} />
      </div>
    </div>
  );
}

function Timeline({ result, seek, current }: { result: AnalysisResult; seek: (x: number) => void; current: number }) {
  const W = 900;
  const H = 170;
  const duration = Math.max(0.1, result.durationSec);
  const median = result.acoustic.meanF0Hz || 150;
  const pts = Array.from(result.track.level, (v, i) => {
    const f = result.track.f0[i] || median;
    return [((i * result.track.hopSec) / duration) * W, 85 - Math.max(-1, Math.min(1, Math.log2(f / median) / 5)) * 18, 2 + v * 20];
  });
  const upper = pts.map(([x, y, w]) => `${x},${y - w}`).join(" ");
  const lower = [...pts]
    .reverse()
    .map(([x, y, w]) => `${x},${y + w}`)
    .join(" ");
  return (
    <svg
      className="timeline-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="slider"
      tabIndex={0}
      aria-label="Speech timeline"
      aria-valuemin={0}
      aria-valuemax={duration}
      aria-valuenow={current}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        seek(((e.clientX - rect.left) / rect.width) * duration);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") seek(Math.max(0, current - 1));
        if (e.key === "ArrowRight") seek(Math.min(duration, current + 1));
        if (e.key === "Home") seek(0);
        if (e.key === "End") seek(duration);
      }}
    >
      <rect x="0" y="0" width={W} height={H} fill="transparent" />
      {result.pauses
        .filter((p) => p.durationMs > 500)
        .map((p, i) => (
          <rect
            key={i}
            className={`timeline-pause ${p.kind}`}
            x={(p.startSec / duration) * W}
            y="20"
            width={Math.max(4, (p.durationMs / 1000 / duration) * W)}
            height="106"
          />
        ))}
      <polygon points={`${upper} ${lower}`} className="thread-area" />
      <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} className="thread-inner" />
      <line x1={(current / duration) * W} x2={(current / duration) * W} y1="16" y2="132" stroke="var(--color-ink)" strokeWidth="2" />
      {Array.from({ length: Math.min(13, Math.ceil(duration / 5) + 1) }, (_, i) => {
        const sec = i * 5;
        if (sec > duration) return null;
        return (
          <text key={sec} x={(sec / duration) * W} y="158" fontSize="13" fill="var(--color-ink-2)">
            {sec}s
          </text>
        );
      })}
    </svg>
  );
}

function LiveVisualizer({ stream }: { stream: MediaStream | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !stream) return;
    let context: AudioContext | undefined;
    let frame = 0;
    try {
      const AudioCtx = window.AudioContext || (window as WindowWithWebSpeech).webkitAudioContext;
      context = new AudioCtx();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const wave = new Float32Array(analyser.fftSize);
      const g = canvas.getContext("2d");
      if (!g) return;
      const bars = 48;
      const levels: number[] = Array(bars).fill(0);
      let peak = 0;
      let last = 0;
      // Newest sound enters on the right. Silence is drawn as a dot.
      const draw = (now = 0) => {
        frame = requestAnimationFrame(draw);
        analyser.getFloatTimeDomainData(wave);
        peak = Math.max(peak, Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length));
        if (now - last < 70) return;
        last = now;
        levels.push(Math.min(1, peak * 6));
        levels.shift();
        peak = 0;
        const w = canvas.width;
        const h = canvas.height;
        const step = w / bars;
        g.clearRect(0, 0, w, h);
        levels.forEach((level, i) => {
          const height = Math.max(8, level * h);
          g.fillStyle = level < 0.06 ? "#93D9BE" : "#162F2A";
          g.beginPath();
          g.roundRect(i * step + step / 2 - 4, (h - height) / 2, 8, height, 4);
          g.fill();
        });
      };
      draw();
      return () => {
        cancelAnimationFrame(frame);
        source.disconnect();
        void context?.close();
      };
    } catch {
      return () => {
        cancelAnimationFrame(frame);
        void context?.close();
      };
    }
  }, [stream]);
  return <canvas ref={ref} className="visualizer" width={864} height={192} aria-hidden="true" />;
}
