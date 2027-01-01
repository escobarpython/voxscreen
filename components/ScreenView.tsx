"use client";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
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
import { FLOW, HOME, RESULT } from "@/lib/copy";
import { localeFor } from "@/lib/i18n";
import type { ServiceWord } from "@/lib/nlp/timing";
import { MODEL_CARD } from "@/lib/scoring/model";
import { hasValidatedBands, preloadOnnxSession } from "@/lib/scoring/onnx";
import HistoryPanel from "./HistoryPanel";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";
import KitchenScene from "./scene/KitchenScene";
import ResultScene from "./scene/ResultScene";
import SceneFigure from "./scene/SceneFigure";
import ResultSpeech from "./ResultSpeech";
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

const COPY = {
  pt: {
    title: "Vamos conversar sobre esta cozinha",
    scene: "Ilustração de cozinha para descrever em voz alta",
    enlarge: "Ampliar imagem",
    enlargeShort: "Ampliar",
    close: "Fechar imagem",
    record: "Começar a gravar",
    stop: "Parar gravação",
    hint: "Fale do seu jeito, com calma, por pelo menos 30 segundos. Você tem até um minuto e pode parar quando terminar.",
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
      "Observando as pausas e o ritmo da fala",
      "Lendo com atenção o que você contou",
      "Juntando tudo no seu resultado",
    ],
    technicalDetails: "Detalhes técnicos",
    modeLabel: "Modo de transcrição",
    modeCloud: "Whisper na nuvem (Groq)",
    modeLocal: "Fala do Navegador (sem Groq)",
    consentText:
      "Concordo em enviar este áudio à Groq, um serviço na nuvem, para transcrição. Esta opção vale só para a Groq. O VoxScreen não armazena gravações em servidor.",
    localNote:
      "Nada vai para a Groq, mas a fala do navegador pode enviar o áudio ao serviço de voz do fabricante, fora do aparelho. Se o navegador não tiver reconhecimento de fala, você digita o texto e o áudio fica no aparelho.",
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
    low: "Nível baixo",
    moderate: "Nível moderado",
    elevated: "Nível alto",
    inconclusive: "Ainda não deu para concluir",
    disclaimer: "Protótipo de pesquisa experimental, sem registro na ANVISA ou na FDA. Não é um teste de triagem validado nem um diagnóstico, e não substitui avaliação clínica.",
    insights: "O que mais se destacou nesta gravação",
    icuTitle: "Cobertura semântica da cena (ICUs)",
    icuMentioned: "Mencionados",
    icuMissed: "Não mencionados",
    modelCardTitle: "Vox-1: resultados do teste interno e ficha do modelo",
    nextStepsTitle: "Próximos passos sugeridos",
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
      too_short: "A gravação ficou curtinha. Conte a cena por uns 30 segundos ou mais.",
      low_speech: "Ouvimos pouca fala. Conte o que está acontecendo na cena por um pouco mais de tempo.",
      clipping: "O som ficou distorcido. Afaste um pouco o microfone e tente de novo.",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "Nesta gravação, sua fala ficou dentro das faixas esperadas. Para acompanhar ao longo do tempo, repita a triagem em 3–6 meses no mesmo perfil e assim construa sua linha de base pessoal.",
      moderate:
        "Acima do limiar de alta sensibilidade do app (nível {threshold} · {sensitivity}% de sensibilidade em teste interno em inglês). Repita em ambiente silencioso e, se persistir ou houver queixas de memória, encaminhe para triagem de 2ª etapa (MMSE/MoCA) na UBS ou geriatria com o relatório PDF.",
      elevated:
        "Desvio consistente em múltiplos marcadores de fala/conteúdo (nível 65 ou mais). Exporte o resumo de pesquisa em PDF e agende avaliação na atenção primária (UBS), geriatria ou neurologia — não se baseie em uma única gravação isolada.",
      experimental:
        "Modelo treinado em inglês, sem limiar validado em português: não use o nível para encaminhar nem para descartar. Considere a transcrição, os elementos da cena, as pausas e a queixa da pessoa. Havendo preocupação, siga com avaliação cognitiva formal (MEEM/MoCA).",
      inconclusive:
        "Sem nível desta vez. Se a pessoa não consegue dar uma descrição mais completa ao repetir, ou se há queixa de memória, considere avaliação clínica: o resultado inconclusivo não descarta nada.",
    },
  },
  en: {
    title: "Let's talk about this kitchen",
    scene: "Kitchen illustration to describe aloud",
    enlarge: "Enlarge image",
    enlargeShort: "Enlarge",
    close: "Close image",
    record: "Start recording",
    stop: "Stop recording",
    hint: "Speak in your own way, calmly, for at least 30 seconds. You have up to one minute and can stop whenever you finish.",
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
      "Looking at the pauses and rhythm of the speech",
      "Reading carefully what you told us",
      "Putting it all together in your result",
    ],
    technicalDetails: "Technical details",
    modeLabel: "Transcription mode",
    modeCloud: "Cloud Whisper (Groq)",
    modeLocal: "Browser Speech (no Groq)",
    consentText: "I agree to send this audio to Groq, a cloud service, for transcription. This box covers Groq only. VoxScreen does not store recordings on any server.",
    localNote:
      "Nothing goes to Groq, but browser speech may send your audio to the browser maker's speech service, off this device. If your browser has no speech recognition, you type the text and the audio stays here.",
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
    low: "Low level",
    moderate: "Moderate level",
    elevated: "High level",
    inconclusive: "Not enough to conclude yet",
    disclaimer:
      "Experimental research prototype, not cleared by ANVISA or the FDA. It is not a validated screening test or a diagnosis, and it does not replace clinical evaluation.",
    insights: "What stood out in this recording",
    icuTitle: "Semantic scene coverage (ICUs)",
    icuMentioned: "Mentioned",
    icuMissed: "Not mentioned",
    modelCardTitle: "Vox-1: internal test results and model card",
    nextStepsTitle: "Suggested next steps",
    timeline: "Speech timeline",
    transcript: "Annotated transcript",
    measures: "All measures and reference ranges",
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
      too_short: "The recording was quite short. Please describe the scene for about 30 seconds or more.",
      low_speech: "We heard only a little speech. Please talk about what is happening in the scene for a bit longer.",
      clipping: "The sound came out distorted. Move a little farther from the microphone and try again.",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "In this recording, your speech was within the expected reference ranges. To follow it over time, repeat the screening in 3–6 months under the same profile to build your personal baseline.",
      moderate:
        "Above the app's high-sensitivity threshold (level {threshold} · {sensitivity}% sensitivity in an internal English test). Repeat in a quiet room when rested; if persistent or paired with memory concerns, follow up with Stage-2 primary care cognitive testing (MMSE/MoCA) using the PDF report.",
      elevated:
        "Consistent deviations across multiple speech/content markers (level 65 or more). Export the PDF research summary and schedule a follow-up with primary care, geriatrics, or neurology — never rely on a single recording alone.",
      experimental:
        "Trained on English, with no validated threshold in this recording's language: do not use the level to refer or to rule out. Consider the transcript, scene elements, pauses and the person's own concerns. If there is concern, proceed to formal cognitive testing (MMSE/MoCA).",
      inconclusive:
        "No level this time. If the person cannot give a fuller description when repeating, or has memory concerns, consider a clinical assessment: an inconclusive result rules nothing out.",
    },
  },
  es: {
    title: "Vamos a conversar sobre esta cocina",
    scene: "Ilustración de cocina para describir en voz alta",
    enlarge: "Ampliar imagen",
    enlargeShort: "Ampliar",
    close: "Cerrar imagen",
    record: "Empezar a grabar",
    stop: "Detener grabación",
    hint: "Habla a tu manera, con calma, durante al menos 30 segundos. Tienes hasta un minuto y puedes detenerte cuando termines.",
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
      "Observando las pausas y el ritmo del habla",
      "Leyendo con atención lo que contaste",
      "Reuniendo todo en tu resultado",
    ],
    technicalDetails: "Detalles técnicos",
    modeLabel: "Modo de transcripción",
    modeCloud: "Whisper en la nube (Groq)",
    modeLocal: "Voz del Navegador (sin Groq)",
    consentText: "Acepto enviar este audio a Groq, un servicio en la nube, para su transcripción. Esta casilla vale solo para Groq. VoxScreen no guarda grabaciones en servidores.",
    localNote:
      "Nada va a Groq, pero la voz del navegador puede enviar el audio al servicio de voz del fabricante, fuera del equipo. Si tu navegador no reconoce la voz, escribes el texto y el audio se queda en el equipo.",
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
    low: "Nivel bajo",
    moderate: "Nivel moderado",
    elevated: "Nivel alto",
    inconclusive: "Todavía no se pudo concluir",
    disclaimer: "Prototipo de investigación experimental, sin autorización de ANVISA ni de la FDA. No es una prueba de cribado validada ni un diagnóstico, y no sustituye una evaluación clínica.",
    insights: "Qué destacó en esta grabación",
    icuTitle: "Cobertura semántica de la escena (ICUs)",
    icuMentioned: "Mencionados",
    icuMissed: "No mencionados",
    modelCardTitle: "Vox-1: resultados de la prueba interna y ficha del modelo",
    nextStepsTitle: "Próximos pasos sugeridos",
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
      too_short: "La grabación quedó muy corta. Cuenta la escena durante unos 30 segundos o más.",
      low_speech: "Escuchamos poca habla. Cuenta lo que sucede en la escena durante un poco más de tiempo.",
      clipping: "El sonido salió distorsionado. Aléjate un poco del micrófono e inténtalo de nuevo.",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "En esta grabación, tu habla quedó dentro de los rangos esperados. Para seguirla a lo largo del tiempo, repite el cribado en 3–6 meses en el mismo perfil y así construye tu línea base personal.",
      moderate:
        "Por encima del umbral de alta sensibilidad de la app (nivel {threshold} · {sensitivity}% de sensibilidad en una prueba interna en inglés). Repite en un ambiente silencioso y, si persiste o hay quejas de memoria, continúa con evaluación de 2ª etapa (MMSE/MoCA) en atención primaria usando el informe PDF.",
      elevated:
        "Desviación consistente en múltiples marcadores de habla/contenido (nivel 65 o más). Exporta el resumen de investigación en PDF y solicita evaluación en atención primaria, geriatría o neurología — nunca te bases en una sola grabación.",
      experimental:
        "Modelo entrenado en inglés, sin umbral validado en español: no uses el nivel para derivar ni para descartar. Considera la transcripción, los elementos de la escena, las pausas y la preocupación de la persona. Si hay preocupación, continúa con evaluación cognitiva formal (MMSE/MoCA).",
      inconclusive:
        "Sin nivel esta vez. Si la persona no logra una descripción más completa al repetir, o hay quejas de memoria, considera una evaluación clínica: un resultado inconcluso no descarta nada.",
    },
  },
} as const;

const fam = (f: string, c: { paused: string; hesitations: string; pace: string; vocabulary: string; voice: string }) =>
  ({ pauses: c.paused, hesitation: c.hesitations, pace: c.pace, vocabulary: c.vocabulary, voice: c.voice })[f] ?? f;

const CARE_SOURCES = ["https://www.nhs.uk/symptoms/confusion/", "https://www.nhs.uk/conditions/dementia/symptoms-and-diagnosis/tests/"];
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
          transcript: data.text ?? "",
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

      // Browser speech recognition. The browser may send audio to its maker's service.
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
          : result?.band === "experimental"
            ? r.experimentalBand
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
  const gateMessage = result ? r.gate[result.transcriptGateReason ?? "too_few_words"] : "";
  const validated = result ? hasValidatedBands(result.lang) : true;
  const isSample = result?.source === "demo";
  // The headline of the page. Without a score there is no count to celebrate or to judge, so it says that instead.
  const sceneCount =
    result?.icu && result.mode !== "acoustic-only"
      ? r.count.replace("{n}", String(result.icu.icuCount)).replace("{total}", String(result.icu.icuTotal))
      : null;
  const clinicalNextStep = result
    ? (isSample && result.band === "low" ? r.sampleClinicalLow : c.nextSteps[result.band])
        .replace("{threshold}", fmt(MODEL_CARD.highSensThreshold * 100, 1))
        .replace("{sensitivity}", fmt(MODEL_CARD.highSensSensitivity * 100, 1))
    : "";
  // Inconclusive results come from the acoustic panel alone, so they do not carry the model's name.
  const versionLabel = result?.ml ? `Vox-1 · ${result.algorithmVersion}` : result?.algorithmVersion;
  const fillEvidence = (text: string) =>
    text
      .replace("{samples}", String(MODEL_CARD.samples))
      .replace("{threshold}", fmt(MODEL_CARD.highSensThreshold * 100, 1))
      .replace("{sens}", fmt(MODEL_CARD.highSensSensitivity * 100, 1))
      .replace("{spec}", fmt(MODEL_CARD.highSensSpecificity * 100, 1));
  const lowLimit = fmt(MODEL_CARD.highSensThreshold * 100, 1);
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
          ? "Corrigir ou completar o que foi dito (pelo menos 40 palavras)"
          : lang === "es"
            ? "Corregir o completar lo que se dijo (al menos 40 palabras)"
            : "Correct or complete what was said (at least 40 words)"}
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
                <SceneFigure
                  label={c.scene}
                  openText={c.enlargeShort}
                  openLabel={c.enlarge}
                  closeLabel={c.close}
                  tools={
                    state === "idle" &&
                    (speakingHelp ? (
                      <button type="button" className="button outline compact listen-btn" onClick={stopInstructions}>
                        <Icon name="stop" /> {c.stopListen}
                      </button>
                    ) : (
                      <button type="button" className="button outline compact listen-btn" onClick={playInstructions}>
                        <Icon name={instructionsEnded ? "replay" : "speaker"} /> {instructionsEnded ? c.replay : c.listen}
                      </button>
                    ))
                  }
                >
                  <KitchenScene />
                </SceneFigure>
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
                  <button type="button" className="button stop record-action" onClick={stopRecording}>
                    <Icon name="stop" size={24} /> {c.stop}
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
                    <p className="consent-note">
                      <Link className="text-link" href="/#privacy">{HOME[lang].privacy.title}</Link>
                    </p>
                    {err && (
                      <p role="alert" className="status">
                        {err}
                      </p>
                    )}
                    <button type="button" className="button primary record-action" onClick={() => void startRecording()}>
                      <Icon name="mic" size={24} /> {c.record}
                    </button>
                    <p className="record-limit">{flow.upTo}</p>
                  </div>

                  <div className="instructions">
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
                <span>{r.evidence.samples}</span>
                <Link className="text-link" href="/evidence">
                  {r.evidence.link}
                </Link>
              </p>
            )}
          </div>
        )}

        {state === "result" && result && (
          <section className="results" id="results">
            <div className="print-meta">
              <h1>
                {lang === "pt"
                  ? "VoxScreen: resumo de pesquisa de um protótipo"
                  : lang === "es"
                    ? "VoxScreen: resumen de investigación de un prototipo"
                    : "VoxScreen: research prototype summary"}
              </h1>
              <p>
                {new Date(result.createdAt).toLocaleString(localeFor[lang])} · {resultProfileName} · {result.lang.toUpperCase()} ·{" "}
                {result.source === "demo" ? c.demo : c.mic} · {versionLabel}
              </p>
              {isSample && (
                <p>
                  <strong>{r.demoNote}</strong>
                </p>
              )}
              <p>
                SNR: {fmt(result.quality.snrDb, 1)} dB ({result.quality.status}) ·{" "}
                {lang === "pt" ? "Fala" : lang === "es" ? "Habla" : "Speech"}: {fmt(result.quality.speechDurationSec, 1)} s /{" "}
                {fmt(result.durationSec, 1)} s{result.icu ? ` · ICUs: ${result.icu.icuCount}/${result.icu.icuTotal}` : ""}
                {baseline && baseline.count > 0
                  ? ` · Baseline: ${baseline.meanScore} ${r.gauge.of} (${baseline.latestDelta !== null && baseline.latestDelta >= 0 ? "+" : ""}${baseline.latestDelta ?? 0})`
                  : ""}
              </p>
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
              <div className="result-count">
                <h1>{result.band === "inconclusive" ? bandLabel : (sceneCount ?? bandLabel)}</h1>
                {result.band === "inconclusive" && (
                  <p>
                    {gateMessage} {r.inconclusiveNote}
                  </p>
                )}
                {isSample && <p className="lede">{r.demoNote}</p>}
                {sceneCount && result.icu && result.band !== "inconclusive" && <ResultScene icu={result.icu} lang={lang} copy={r.scene} />}
              </div>

              <div className="result-next screen-only">
                <ResultSpeech
                  key={`${result.id}-${result.score}-${lang}`}
                  lang={lang}
                  band={result.band}
                  count={sceneCount && result.icu ? result.icu.icuCount : null}
                />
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
                  {!needsTranscript && (
                    <button type="button" className="button primary" onClick={() => window.print()}>
                      <Icon name="download" /> {r.saveReport}
                    </button>
                  )}
                  <button
                    type="button"
                    className={needsTranscript ? "button primary" : "button outline"}
                    onClick={() => {
                      setResult(null);
                      setState("idle");
                      setErr("");
                    }}
                  >
                    {needsTranscript ? r.recordAgain : c.new}
                  </button>
                  {needsTranscript && !editingTranscript && (
                    <button type="button" className="button outline" onClick={openEditor}>
                      {editLabel}
                    </button>
                  )}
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

              <section className="result-level sheet" data-scored={result.band !== "inconclusive" || undefined}>
                {result.band !== "inconclusive" && (
                  <>
                    {validated ? (
                      <div>
                        <ScoreGauge score={result.score} band={result.band} lang={lang} />
                        <p className="gauge-hint">{r.gauge.hint}</p>
                      </div>
                    ) : null}
                    <div>
                      {validated ? (
                        <div className="level-line">
                          <h2>{bandLabel}</h2>
                          {isSample && <span className="tag">{c.demo}</span>}
                        </div>
                      ) : (
                        <>
                          <div className="level-line">
                            <h2>
                              {r.gauge.level}: {result.score} {r.gauge.of}
                            </h2>
                            <span className="tag">{r.experimentalTag}</span>
                            {isSample && <span className="tag">{c.demo}</span>}
                          </div>
                          <p className="gauge-hint">{r.gauge.hint}</p>
                        </>
                      )}
                      <p className={validated ? "result-summary screen-only" : "result-summary"}>
                        {(isSample ? r.sampleSummary : r.summary)[result.band]}
                      </p>
                    </div>
                  </>
                )}
                <div className="level-notes">
                  {validated && (
                    <div className="band-chips screen-hide">
                      {[c.low, c.moderate, c.elevated].map((label, i) => (
                        <span
                          key={label}
                          className={`band-chip ${result.band !== "inconclusive" && i === (result.band === "low" ? 0 : result.band === "moderate" ? 1 : 2) ? "current" : ""}`}
                        >
                          {label}
                          <br />
                          {i === 0 ? `< ${lowLimit}` : i === 1 ? `${lowLimit}–64` : "65–100"}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="meta-badges screen-hide">
                    <span className="meta-badge mono">SNR {fmt(result.quality.snrDb, 1)} dB</span>
                    <span className="meta-badge mono">{result.algorithmVersion}</span>
                    {result.mode === "acoustic-only" && <span className="meta-badge warn">{c.acousticOnlyBadge}</span>}
                  </div>
                  {baseline && baseline.count > 0 && result.source === "mic" && (
                    <p className="baseline-note screen-hide">
                      {lang === "pt" ? "Linha de base pessoal" : lang === "es" ? "Línea base personal" : "Personal baseline"}:{" "}
                      <strong>
                        {baseline.meanScore} {r.gauge.of}
                      </strong>{" "}
                      ({baseline.count}{" "}
                      {lang === "pt" ? "sessões" : lang === "es" ? "sesiones" : "sessions"}) · Δ{" "}
                      <strong>
                        {baseline.latestDelta !== null && baseline.latestDelta >= 0 ? "+" : ""}
                        {baseline.latestDelta ?? 0} pts
                      </strong>
                    </p>
                  )}
                  <p className="ethics-note">{c.disclaimer}</p>
                  <section className="evidence-scope" aria-labelledby="evidence-scope-title">
                    <h3 id="evidence-scope-title">{r.evidence.title}</h3>
                    <dl>
                      {r.evidence.rows.map(([name, detail]) => (
                        <div key={name}>
                          <dt>{fillEvidence(name)}</dt>
                          <dd>{fillEvidence(detail)}</dd>
                        </div>
                      ))}
                    </dl>
                    <p>{r.ageNote}</p>
                    <Link className="text-link screen-only" href="/evidence">
                      {r.evidence.link}
                    </Link>
                  </section>
                </div>
              </section>
            </div>

            <dl className="glance screen-only" aria-label={flow.glance}>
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

            <section className="result-section sheet pad care-card">
              <h2>{r.care.title}</h2>
              <ul className="limits">
                {r.care.cols.map(([title, body]) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </li>
                ))}
              </ul>
              <p>
                <strong>{r.care.low}</strong>
              </p>
              <p>{r.care.urgent}</p>
              <p className="fine">
                {CARE_SOURCES.map((url, i) => (
                  <Fragment key={url}>
                    {i > 0 && " · "}
                    <a href={url}>{r.care.sources[i]}</a>
                  </Fragment>
                ))}
              </p>
            </section>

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
                        {baseline.meanScore} {r.gauge.of} ({baseline.count} {r.sessions}) · Δ {(baseline.latestDelta ?? 0) >= 0 ? "+" : ""}
                        {baseline.latestDelta ?? 0} pts
                      </dd>
                    </div>
                  )}
                  {validated && (
                    <div>
                      <dt>{r.facts.bands}</dt>
                      <dd>
                        {c.low} &lt; {lowLimit} · {c.moderate} {lowLimit}–64 · {c.elevated} 65–100
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>{r.facts.version}</dt>
                    <dd>{versionLabel}</dd>
                  </div>
                </dl>

                <section className="result-section sheet next-steps-card">
                  <h2>{c.nextStepsTitle}</h2>
                  <p>
                    {result.band === "inconclusive" ? `${gateMessage} ${clinicalNextStep}` : clinicalNextStep}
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
                          <span className="field-label">{c.icuMentioned}</span>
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
                            <span className="field-label">{c.icuMissed}</span>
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
                          ? `Vox-1: ${result.ml.score} ${r.gauge.of} · ${result.ml.engine === "onnxruntime-web" ? "ONNX WASM" : "Deterministic Linear Fallback"}`
                          : lang === "pt"
                            ? "Inconclusivo (Vox-1 não executado)"
                            : lang === "es"
                              ? "Inconcluso (Vox-1 no ejecutado)"
                              : "Inconclusive (Vox-1 not run)"}
                      </span>
                    </div>
                    {result.ml?.fallbackReason && (
                      <p className="record-help" role="status">
                        Engine note: {result.ml.fallbackReason} (same weights, computed without ONNX).
                      </p>
                    )}
                    <div className="acoustic-complement">
                      <span>
                        {lang === "pt"
                          ? "Painel complementar · Medidas acústicas e qualidade"
                          : lang === "es"
                            ? "Panel complementario · Medidas acústicas y calidad"
                            : "Complementary panel · Acoustic measures and quality"}
                      </span>
                      <strong className="mono">
                        {lang === "pt" ? "Índice Acústico" : lang === "es" ? "Índice Acústico" : "Acoustic Index"}: {result.acousticScore}{" "}
                        {r.gauge.of} · {lang === "pt" ? "Pausas" : lang === "es" ? "Pausas" : "Pauses"}: {fmt(result.acoustic.pausesPerMin, 1)}/min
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
                        <small>High sensitivity, used in the app @{MODEL_CARD.highSensThreshold.toFixed(4)}</small>
                        <strong>
                          {(MODEL_CARD.highSensSensitivity * 100).toFixed(1)}% Sens / {(MODEL_CARD.highSensSpecificity * 100).toFixed(1)}%
                          Spec
                        </strong>
                      </div>
                      <div>
                        <small>F1 / Brier / Scene ΔAUC</small>
                        <strong>
                          {MODEL_CARD.f1.toFixed(3)} / {MODEL_CARD.brier.toFixed(4)} / +{MODEL_CARD.sceneAucGain.toFixed(4)}
                        </strong>
                      </div>
                    </div>
                    {result.ml && (
                      <div className="ml-contrib-list">
                        <span className="field-label">
                          {lang === "pt"
                            ? "Principais contribuições do modelo (log-odds)"
                            : lang === "es"
                              ? "Principales contribuciones del modelo (log-odds)"
                              : "Top model feature contributions (log-odds)"}
                        </span>
                        <div className="icu-chips">
                          {result.ml.contributions.filter((item) => item.contribution !== 0).slice(0, 6).map((item) => (
                            <span key={item.name} className={`icu-chip ${item.contribution > 0 ? "contrib-up" : "hit"}`}>
                              {item.name}: {item.contribution >= 0 ? "+" : ""}
                              {item.contribution.toFixed(2)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="record-help">{r.scope}</p>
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
                                ? "Parte dos desvios das faixas de referência que veio desta categoria. Pausas e hesitações não entram no nível de sinais de alerta."
                                : lang === "es"
                                  ? "Parte de las desviaciones de las referencias que vino de esta categoría. Las pausas y vacilaciones no entran en el nivel de señales de alerta."
                                  : "Share of this recording's deviations from the reference ranges. Pauses and hesitations are not in the warning-sign level."}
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
                        ? "Verde: fala. Faixa cinza e baixa: pausa acima de 0,5 s. Faixa terracota e alta: pausa acima de 1 s."
                        : lang === "es"
                          ? "Verde: habla. Franja gris y baja: pausa superior a 0,5 s. Franja terracota y alta: pausa superior a 1 s."
                          : "Green: speech. Short grey band: pause over 0.5 s. Tall terracotta band: pause over 1 s."}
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
                            ? "Sublinhado ondulado: hesitação. Sublinhado duplo: repetição. Clique ou pressione Enter em qualquer palavra para ouvir."
                            : lang === "es"
                              ? "Subrayado ondulado: vacilación. Subrayado doble: repetición. Haz clic o pulsa Enter en cualquier palabra para escuchar."
                              : "Wavy underline: hesitation. Double underline: repetition. Click or press Enter on any word to listen."}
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
            y={p.kind === "long" ? 8 : 32}
            width={Math.max(4, (p.durationMs / 1000 / duration) * W)}
            height={p.kind === "long" ? 130 : 82}
          />
        ))}
      <polygon points={`${upper} ${lower}`} className="thread-area" />
      <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} className="thread-inner" />
      <line x1={(current / duration) * W} x2={(current / duration) * W} y1="16" y2="132" stroke="var(--color-ink)" strokeWidth="2" />
      {Array.from({ length: Math.min(13, Math.ceil(duration / 5) + 1) }, (_, i) => {
        const sec = i * 5;
        if (sec > duration) return null;
        return (
          <text key={sec} x={(sec / duration) * W} y="158" fontSize="16" fill="var(--color-ink-soft)">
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
          g.fillStyle = level < 0.06 ? "#6F7F77" : "#1F5C49";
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
