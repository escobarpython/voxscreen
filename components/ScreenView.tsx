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
import { localeFor, type Language } from "@/lib/i18n";
import { setMotion } from "@/lib/motion/motion";
import type { ServiceWord } from "@/lib/nlp/timing";
import { MODEL_CARD } from "@/lib/scoring/model";
import { preloadOnnxSession } from "@/lib/scoring/onnx";
import HistoryPanel from "./HistoryPanel";
import { useI18n } from "./I18nProvider";
import KitchenScene from "./scene/KitchenScene";
import SceneFigure from "./scene/SceneFigure";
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
    title: "Conte o que você vê acontecendo na cozinha",
    scene: "Ilustração de cozinha para descrever em voz alta",
    enlarge: "Ampliar imagem",
    close: "Fechar imagem",
    record: "Gravar por até 1 minuto",
    stop: "Parar gravação",
    hint: "Fale naturalmente por pelo menos 15 segundos. Você pode parar quando terminar.",
    listen: "Ouvir instruções",
    stopListen: "Parar áudio",
    spokenInstructions:
      "Observe a cena da cozinha com calma. Quando estiver pronto, toque em gravar e conte em voz alta tudo o que está acontecendo na imagem, por até um minuto. Não existe resposta certa ou errada.",
    modeLabel: "Modo de transcrição",
    modeCloud: "Whisper na nuvem (Groq)",
    modeLocal: "Fala do Navegador (sem Groq)",
    consentText:
      "Concordo em enviar apenas este áudio para a API da Groq para transcrição. O VoxScreen não armazena gravações em servidor.",
    localNote:
      "Usa a Web Speech API do navegador sem enviar áudio à Groq (o navegador pode usar o serviço de voz do fabricante/SO). Para não usar nenhum serviço de voz, edite ou digite a transcrição manualmente após gravar.",
    try1: "Testar amostra 1",
    try2: "Testar amostra 2",
    partial: "Não foi possível transcrever automaticamente",
    partialBody: "Você pode revisar/digitar o que disse ou continuar somente com os biomarcadores acústicos da voz.",
    textLabel: "O que você disse",
    textHint: "A pontuação e os elementos da cena ativam o modelo ONNX e o painel de ICUs.",
    analyzeText: "Analisar com o texto",
    voiceOnly: "Continuar só com voz (acústico)",
    acousticOnlyBadge: "Sem escore — modelo ONNX lexical não executado",
    new: "Nova gravação",
    print: "Exportar / Imprimir PDF clínico",
    other: "Ver a outra amostra",
    low: "Baixa atenção",
    moderate: "Atenção moderada",
    elevated: "Atenção elevada",
    inconclusive: "Inconclusivo — Regrave ou edite a transcrição",
    disclaimer:
      "Triagem vocal indicativa e monitoramento longitudinal. Não constitui diagnóstico médico nem substitui avaliação clínica.",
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
    qualityBlocked: "Áudio bloqueado pelo controle de qualidade",
    qualityWarn: "Aviso de qualidade do áudio: resultado pode ter maior variação.",
    startOver: "Gravar novamente",
    reasons: {
      silence: "Silêncio absoluto ou microfone mudo detectado.",
      low_snr: "Ruído de fundo muito alto em relação à voz (SNR baixo).",
      too_short: "Gravação curta demais (mínimo de 10 segundos).",
      low_speech: "Tempo de fala insuficiente (fale por pelo menos 6 segundos).",
      clipping: "Áudio severamente saturado/distorcido (afaste um pouco o microfone).",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "Padrão de fala dentro das faixas esperadas nesta sessão. Repita a triagem em 3–6 meses no mesmo perfil para construir sua linha de base longitudinal.",
      moderate: "Acima do limiar de alta sensibilidade da atenção primária (p ≥ 0,3739 · 85,9% sensibilidade). Repita em ambiente silencioso e, se persistir ou houver queixas de memória, encaminhe para triagem de 2ª etapa (MMSE/MoCA) na UBS ou geriatria com o relatório PDF.",
      elevated: "Desvio consistente em múltiplos marcadores de fala/conteúdo (p ≥ 0,65). Exporte o relatório clínico em PDF e agende avaliação na atenção primária (UBS), geriatria ou neurologia — não se baseie em uma única gravação isolada.",
      inconclusive: "A transcrição estava vazia, curta, repetitiva, fora do tema ou não foi reconhecida no idioma selecionado, impedindo a execução do modelo ONNX. Regrave em ambiente silencioso falando naturalmente por 30–60 s, ou clique em 'Editar / completar transcrição' abaixo.",
    },
  },
  en: {
    title: "Describe what you see happening in the kitchen",
    scene: "Kitchen illustration to describe aloud",
    enlarge: "Enlarge image",
    close: "Close image",
    record: "Record up to 1 minute",
    stop: "Stop recording",
    hint: "Speak naturally for at least 15 seconds. You may stop whenever you finish.",
    listen: "Listen to instructions",
    stopListen: "Stop audio",
    spokenInstructions:
      "Take your time looking at the kitchen picture. When you are ready, press record and describe everything you see happening aloud for up to one minute. There is no right or wrong answer.",
    modeLabel: "Transcription mode",
    modeCloud: "Cloud Whisper (Groq)",
    modeLocal: "Browser Speech (no Groq)",
    consentText:
      "I consent to send this audio clip to Groq API for transcription. VoxScreen does not store recordings on any server.",
    localNote:
      "Uses the browser Web Speech API without sending audio to Groq (your browser may still use its OS/vendor speech service). To avoid any speech service, edit or type the transcript manually after recording.",
    try1: "Try sample 1",
    try2: "Try sample 2",
    partial: "Automatic transcription unavailable",
    partialBody: "You can type or edit what you said, or continue with voice-only acoustic biomarkers.",
    textLabel: "What you said",
    textHint: "Adding the transcript unlocks the ONNX model and semantic scene coverage (ICUs).",
    analyzeText: "Analyze with transcript",
    voiceOnly: "Continue acoustic-only",
    acousticOnlyBadge: "No score — ONNX lexical model not run",
    new: "New recording",
    print: "Export / Print Clinical PDF",
    other: "Try the other sample",
    low: "Low attention",
    moderate: "Moderate attention",
    elevated: "Elevated attention",
    inconclusive: "Inconclusive — Re-record or edit transcript",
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
    qualityBlocked: "Audio rejected by Quality Gate",
    qualityWarn: "Audio quality warning: score may have higher variance.",
    startOver: "Record again",
    reasons: {
      silence: "Silence or muted microphone detected.",
      low_snr: "High background noise relative to speech (low SNR).",
      too_short: "Recording is too short (minimum 10 seconds).",
      low_speech: "Not enough detected speech (speak for at least 6 seconds).",
      clipping: "Severe audio clipping/distortion (move slightly back from microphone).",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "Speech biomarkers are within expected reference ranges for this session. Repeat in 3–6 months under the same participant profile to build a personal longitudinal baseline.",
      moderate: "Above the Primary Care High-Sensitivity threshold (p ≥ 0.3739 · 85.9% sensitivity). Repeat in a quiet room when rested; if persistent or paired with memory concerns, follow up with Stage-2 primary care cognitive testing (MMSE/MoCA) using the PDF report.",
      elevated: "Consistent deviations across multiple speech/content markers (p ≥ 0.65). Export the Clinical PDF report and schedule a follow-up with primary care, geriatrics, or neurology — never rely on a single recording alone.",
      inconclusive: "The transcript was empty, too short, repetitive, off-topic, or unrecognized in the selected language, so the ONNX model could not run. Please re-record clearly for 30–60 s in a quiet room, or click 'Edit / complete transcript' below.",
    },
  },
  es: {
    title: "Cuenta lo que ves ocurrir en la cocina",
    scene: "Ilustración de cocina para describir en voz alta",
    enlarge: "Ampliar imagen",
    close: "Cerrar imagen",
    record: "Grabar hasta 1 minuto",
    stop: "Detener grabación",
    hint: "Habla con naturalidad durante al menos 15 segundos. Puedes detenerte al terminar.",
    listen: "Escuchar instrucciones",
    stopListen: "Detener audio",
    spokenInstructions:
      "Observa la escena de la cocina con calma. Cuando estés listo, pulsa grabar y cuenta en voz alta todo lo que sucede en la imagen durante un máximo de un minuto. No hay respuestas correctas o incorrectas.",
    modeLabel: "Modo de transcripción",
    modeCloud: "Whisper en la nube (Groq)",
    modeLocal: "Voz del Navegador (sin Groq)",
    consentText:
      "Acepto enviar este audio a la API de Groq para su transcripción. VoxScreen no guarda grabaciones en servidores.",
    localNote:
      "Usa la Web Speech API del navegador sin enviar audio a Groq (el navegador puede usar el servicio de voz del sistema/fabricante). Para no usar ningún servicio de voz, edita o escribe la transcripción manualmente tras grabar.",
    try1: "Probar muestra 1",
    try2: "Probar muestra 2",
    partial: "Transcripción automática no disponible",
    partialBody: "Puedes escribir lo que dijiste o continuar solo con los biomarcadores acústicos de voz.",
    textLabel: "Lo que dijiste",
    textHint: "Incluir la transcripción activa el modelo ONNX y la cobertura semántica (ICUs).",
    analyzeText: "Analizar con texto",
    voiceOnly: "Continuar solo con voz (acústico)",
    acousticOnlyBadge: "Sin puntuación — modelo ONNX lexical no ejecutado",
    new: "Nueva grabación",
    print: "Exportar / Imprimir PDF clínico",
    other: "Probar la otra muestra",
    low: "Atención baja",
    moderate: "Atención moderada",
    elevated: "Atención elevada",
    inconclusive: "Inconcluso — Graba de nuevo o edita la transcripción",
    disclaimer:
      "Cribado vocal indicativo y seguimiento longitudinal. No es un diagnóstico médico ni sustituye una evaluación clínica.",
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
    qualityBlocked: "Audio rechazado por el control de calidad",
    qualityWarn: "Aviso de calidad de audio: el resultado puede variar más.",
    startOver: "Grabar de nuevo",
    reasons: {
      silence: "Se detectó silencio o micrófono silenciado.",
      low_snr: "Ruido de fondo demasiado alto respecto a la voz (SNR bajo).",
      too_short: "Grabación demasiado corta (mínimo 10 segundos).",
      low_speech: "Tiempo de habla insuficiente (habla al menos 6 segundos).",
      clipping: "Audio saturado o distorsionado (aléjate un poco del micrófono).",
    } as Record<AudioQualityReason, string>,
    nextSteps: {
      low: "Los marcadores se encuentran dentro del rango esperado. Repite en 3–6 meses en el mismo perfil para construir tu línea base longitudinal.",
      moderate: "Por encima del umbral de alta sensibilidad de atención primaria (p ≥ 0,3739 · 85,9% sensibilidad). Repite en un ambiente silencioso y, si persiste o hay quejas de memoria, continúa con evaluación de 2ª etapa (MMSE/MoCA) en atención primaria usando el informe PDF.",
      elevated: "Desviación consistente en múltiples marcadores de habla/contenido (p ≥ 0,65). Exporta el informe clínico en PDF y solicita evaluación en atención primaria, geriatría o neurología — nunca te bases en una sola grabación.",
      inconclusive: "La transcripción estaba vacía, era demasiado corta, repetitiva, fuera de tema o no reconocida en el idioma seleccionado, por lo que no se ejecutó el modelo ONNX. Graba de nuevo durante 30–60 s en un lugar silencioso o pulsa 'Editar / completar transcripción' abajo.",
    },
  },
} as const;

const fam = (f: string, c: { paused: string; hesitations: string; pace: string; vocabulary: string; voice: string }) =>
  ({ pauses: c.paused, hesitation: c.hesitations, pace: c.pace, vocabulary: c.vocabulary, voice: c.voice })[f] ?? f;

export default function ScreenView() {
  const { lang } = useI18n();
  const c = COPY[lang];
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
  const [err, setErr] = useState("");
  const [liveStream, setLiveStream] = useState<MediaStream | null>(null);
  const [playTime, setPlayTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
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
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        speechRecRef.current?.stop();
      } catch {}
      void audioCtxRef.current?.close();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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
        const r = await assembleResultAsync({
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
        finish(r);
      } catch {
        setErr(
          lang === "pt"
            ? "Não foi possível gerar a amostra neste navegador."
            : lang === "es"
              ? "No se pudo generar la muestra en este navegador."
              : "Could not generate the sample in this browser."
        );
        setState("idle");
      }
    },
    [lang, activeProfileId, finish]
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
        const r = await assembleResultAsync({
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
        finish(r);
      } catch {
        setState("idle");
        setErr(
          lang === "pt"
            ? "Falha ao analisar o áudio. Tente gravar novamente."
            : lang === "es"
              ? "Error al analizar el audio. Inténtalo de nuevo."
              : "Audio analysis failed. Please try recording again."
        );
      }
    },
    [lang, activeProfileId, finish]
  );

  const toggleSpeakInstructions = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingHelp) {
      window.speechSynthesis.cancel();
      setSpeakingHelp(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(c.spokenInstructions);
    utter.lang = localeFor[lang];
    utter.rate = 0.94;
    utter.onend = () => setSpeakingHelp(false);
    utter.onerror = () => setSpeakingHelp(false);
    setSpeakingHelp(true);
    window.speechSynthesis.speak(utter);
  };

  async function startRecording() {
    if (startingRef.current || state === "recording" || state === "analyzing") return;
    if (transcribeMode === "groq" && !cloudConsent) {
      setErr(
        lang === "pt"
          ? "Confirme o consentimento de envio à Groq ou alterne para Fala do Navegador (sem Groq)."
          : lang === "es"
            ? "Confirma el consentimiento para Groq o cambia a Voz del Navegador (sin Groq)."
            : "Please confirm Groq transcription consent or switch to Browser Speech (no Groq)."
      );
      return;
    }
    startingRef.current = true;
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
              const r = await assembleResultAsync({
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
              finish(r);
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
              const r = await assembleResultAsync({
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
              finish(r);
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
              ? "Não foi possível ler o áudio. Tente novamente ou escolha uma amostra."
              : lang === "es"
                ? "No se pudo leer el audio. Inténtalo de nuevo o elige una muestra."
                : "Could not read the audio. Try again or choose a sample."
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
          ? "Não foi possível acessar o microfone. Confira a permissão ou use uma amostra."
          : lang === "es"
            ? "No se pudo acceder al micrófono. Revisa el permiso o usa una muestra."
            : "Could not access the microphone. Check permission or use a sample."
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
  const baseline = result && result.band !== "inconclusive"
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

  return (
    <>
      <SiteHeader />
      <main className="container screen-main">
        <section className="screen-title">
          <h1>{c.title}</h1>
          {state !== "result" && (
            <button type="button" className="button quiet listen-btn" onClick={toggleSpeakInstructions}>
              {speakingHelp ? "■ " + c.stopListen : "🔊 " + c.listen}
            </button>
          )}
        </section>

        {state !== "result" && (
          <div className="screen-layout">
            <div>
              <div className="scene-plate">
                <div className="scene-frame">
                  <SceneFigure label={c.scene} openLabel={c.enlarge} closeLabel={c.close}>
                    <KitchenScene />
                  </SceneFigure>
                </div>
              </div>
              <p className="record-help">
                {lang === "pt"
                  ? "Esta atividade depende de observar a imagem. Você também pode ouvir as instruções ou explorar as amostras."
                  : lang === "es"
                    ? "Esta actividad requiere observar la imagen. También puedes escuchar las instrucciones o explorar las muestras."
                    : "This activity depends on seeing the image. You can also listen to the instructions or explore the samples."}
              </p>
            </div>

            <section className="record-panel">
              {state === "recording" ? (
                <div className="recording-layout">
                  <div>
                    <Dial elapsed={recordingSec} lang={lang} />
                  </div>
                  <div className="live-stack">
                    <span className="live-pill">
                      <i /> {lang === "pt" ? "AO VIVO · REC" : lang === "es" ? "EN VIVO · REC" : "LIVE · REC"}
                    </span>
                    <LiveVisualizer stream={liveStream} />
                    <p className="record-help">{c.hint}</p>
                  </div>
                  <button type="button" className="button stop record-action" onClick={stopRecording}>
                    {c.stop}
                  </button>
                </div>
              ) : state === "analyzing" ? (
                <>
                  <h2>
                    {lang === "pt"
                      ? "Analisando voz, pausas e modelo ONNX"
                      : lang === "es"
                        ? "Analizando voz, pausas y modelo ONNX"
                        : "Analyzing voice, pauses, and ONNX model"}
                  </h2>
                  <ul className="analyzing-list">
                    {(lang === "pt"
                      ? ["Normalizando volume e SNR", "Medindo pausas/min e estabilidade tonal", "Transcrevendo e detectando 12 ICUs", "Executando modelo ONNX (DementiaBank)"]
                      : lang === "es"
                        ? ["Normalizando volumen y SNR", "Midiendo pausas/min y tono", "Transcribiendo y detectando 12 ICUs", "Ejecutando modelo ONNX (DementiaBank)"]
                        : ["Normalizing loudness & SNR", "Measuring pauses/min & pitch stability", "Transcribing & detecting 12 ICUs", "Running ONNX model (DementiaBank)"]
                    ).map((step) => (
                      <li key={step}>◌ &nbsp;{step}</li>
                    ))}
                  </ul>
                </>
              ) : state === "rejected" && rejectedQuality ? (
                <div className="quality-reject-card" role="alert">
                  <h2>{c.qualityBlocked}</h2>
                  <p className="mono" style={{ fontSize: 13 }}>
                    SNR: {fmt(rejectedQuality.snrDb, 1)} dB · {fmt(rejectedQuality.speechDurationSec, 1)} s / {fmt(rejectedQuality.durationSec, 1)} s
                  </p>
                  <ul className="quality-reasons">
                    {rejectedQuality.reasons.map((reason) => (
                      <li key={reason}>{c.reasons[reason]}</li>
                    ))}
                  </ul>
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
                  <label htmlFor="transcript" className="eyebrow">
                    {c.textLabel}
                  </label>
                  <textarea
                    className="fallback-area"
                    id="transcript"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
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
                    style={{ marginTop: 12 }}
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
                  <Dial elapsed={0} lang={lang} />
                  <button type="button" className="button primary record-action" onClick={() => void startRecording()}>
                    {c.record}
                  </button>
                  <p className="record-help">{c.hint}</p>

                  <div className="mode-box">
                    <span className="eyebrow">{c.modeLabel}</span>
                    <div className="mode-pills" role="radiogroup" aria-label={c.modeLabel}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={transcribeMode === "groq"}
                        className={transcribeMode === "groq" ? "mode-pill active" : "mode-pill"}
                        onClick={() => setTranscribeMode("groq")}
                      >
                        {c.modeCloud}
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={transcribeMode === "local"}
                        className={transcribeMode === "local" ? "mode-pill active" : "mode-pill"}
                        onClick={() => setTranscribeMode("local")}
                      >
                        {c.modeLocal}
                      </button>
                    </div>
                    {transcribeMode === "groq" ? (
                      <label className="transcribe-toggle">
                        <input
                          type="checkbox"
                          checked={cloudConsent}
                          onChange={(e) => setCloudConsent(e.target.checked)}
                        />{" "}
                        {c.consentText}
                      </label>
                    ) : (
                      <p className="record-help">{c.localNote}</p>
                    )}
                  </div>

                  <div className="sample-actions">
                    <button type="button" className="button outline" onClick={() => void runSample(1)}>
                      {c.try1}
                    </button>
                    <button type="button" className="button outline" onClick={() => void runSample(2)}>
                      {c.try2}
                    </button>
                  </div>
                </>
              )}
              {err && (
                <p role="status" className="status">
                  {err}
                </p>
              )}
            </section>
          </div>
        )}

        {result && (
          <section className="result-section" id="results">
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
                {fmt(result.durationSec, 1)} s
                {result.icu ? ` · ICUs: ${result.icu.icuCount}/${result.icu.icuTotal}` : ""}
                {baseline && baseline.count > 0
                  ? ` · Baseline: ${baseline.meanScore}/100 (${baseline.latestDelta !== null && baseline.latestDelta >= 0 ? "+" : ""}${baseline.latestDelta ?? 0})`
                  : ""}
              </p>
            </div>

            <div className="result-actions screen-only">
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  setResult(null);
                  setState("idle");
                  setErr("");
                }}
              >
                {c.new}
              </button>
              <button type="button" className="button outline" onClick={() => window.print()}>
                {c.print}
              </button>
              {result.source === "demo" && (
                <button type="button" className="button outline" onClick={() => void runSample(result.sample === 1 ? 2 : 1)}>
                  {c.other}
                </button>
              )}
            </div>

            {result.quality.status === "warning" && (
              <div className="quality-warn-banner" role="status">
                <strong>{c.qualityWarn}</strong> (SNR {fmt(result.quality.snrDb, 1)} dB)
              </div>
            )}

            <div className="minute-strip sheet" aria-hidden="true">
              {Array.from({ length: Math.min(120, result.track.level.length) }, (_, i) => {
                const level = result.track.level[Math.floor((i * result.track.level.length) / 120)] ?? 0;
                return <i key={i} style={{ height: `${5 + level * 44}px` }} />;
              })}
            </div>

            <div className="result-overview">
              <div>
                <Gauge score={result.score} band={result.band} lang={lang} />
                <div className="band-chips">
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
                <h2>{bandLabel}</h2>
                <div className="meta-badges">
                  <span className="meta-badge mono">SNR {fmt(result.quality.snrDb, 1)} dB</span>
                  <span className="meta-badge mono">{result.algorithmVersion}</span>
                  {result.mode === "acoustic-only" && (
                    <span className="meta-badge warn">{c.acousticOnlyBadge}</span>
                  )}
                </div>
                {baseline && baseline.count > 0 && result.source === "mic" && (
                  <p className="baseline-note">
                    {lang === "pt" ? "Linha de base pessoal" : lang === "es" ? "Línea base personal" : "Personal baseline"}:{" "}
                    <strong>{baseline.meanScore}/100</strong> ({baseline.count}{" "}
                    {lang === "pt" ? "sessões" : lang === "es" ? "sesiones" : "sessions"}) · Δ{" "}
                    <strong>
                      {baseline.latestDelta !== null && baseline.latestDelta >= 0 ? "+" : ""}
                      {baseline.latestDelta ?? 0} pts
                    </strong>
                  </p>
                )}
                <p className="ethics-note">{c.disclaimer}</p>
              </div>
            </div>

            <section className="result-section sheet next-steps-card">
              <h2>{c.nextStepsTitle}</h2>
              <p>
                {result.band === "inconclusive" && result.transcriptGateReason === "off_topic"
                  ? lang === "pt"
                    ? "Inconclusivo — possível descrição fora do tema. Nenhum escore foi gerado. Regrave ou edite a transcrição descrevendo o que está acontecendo na cena da cozinha."
                    : lang === "es"
                      ? "Inconcluso — posible descripción fuera de tema. No se generó ninguna puntuación. Graba de nuevo o edita la transcripción describiendo lo que ocurre en la escena de la cocina."
                      : "Inconclusive — possible off-topic description. No score was generated. Re-record or edit the transcript to describe what is happening in the kitchen scene."
                  : c.nextSteps[result.band]}
              </p>
            </section>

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

            <section className="result-section sheet model-card-panel">
              <div className="icu-header">
                <h2>{c.modelCardTitle}</h2>
                <span className="meta-badge mono">
                  {result.ml
                    ? `ONNX: ${result.ml.score}/100 · ${result.ml.engine === "onnxruntime-web" ? "ONNX WASM" : "Deterministic Linear Fallback"}`
                    : lang === "pt" ? "Inconclusivo (ONNX não executado)" : lang === "es" ? "Inconcluso (ONNX no ejecutado)" : "Inconclusive (ONNX not run)"}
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
                  {lang === "pt" ? "Índice Acústico" : lang === "es" ? "Índice Acústico" : "Acoustic Index"}: {result.acousticScore}/100 · {lang === "pt" ? "Pausas" : lang === "es" ? "Pausas" : "Pauses"}: {fmt(result.acoustic.pausesPerMin, 1)}/min · SNR: {fmt(result.quality.snrDb, 1)} dB · F0 CV: {fmt(result.acoustic.f0Cv, 2)}
                </strong>
              </div>
              <div className="model-metrics-grid">
                <div><small>Dataset (EN)</small><strong>DementiaBank Pitt (n={MODEL_CARD.samples})</strong></div>
                <div><small>5-fold CV AUC-ROC</small><strong>{MODEL_CARD.auc.toFixed(4)} (95% CI {MODEL_CARD.aucCi95[0].toFixed(4)}–{MODEL_CARD.aucCi95[1].toFixed(4)})</strong></div>
                <div><small>Default @0.50 (Sens / Spec)</small><strong>{(MODEL_CARD.sensitivity * 100).toFixed(1)}% / {(MODEL_CARD.specificity * 100).toFixed(1)}%</strong></div>
                <div><small>Primary Care High-Sens @{MODEL_CARD.highSensThreshold.toFixed(4)}</small><strong>{(MODEL_CARD.highSensSensitivity * 100).toFixed(1)}% Sens / {(MODEL_CARD.highSensSpecificity * 100).toFixed(1)}% Spec</strong></div>
                <div><small>F1 / Brier / ICU ΔAUC</small><strong>{MODEL_CARD.f1.toFixed(3)} / {MODEL_CARD.brier.toFixed(4)} / +{MODEL_CARD.icuAucGain.toFixed(4)}</strong></div>
              </div>
              {result.ml && (
                <div className="ml-contrib-list">
                  <span className="eyebrow">
                    {lang === "pt" ? "Principais contribuições do modelo (log-odds)" : lang === "es" ? "Principales contribuciones del modelo (log-odds)" : "Top model feature contributions (log-odds)"}
                  </span>
                  <div className="icu-chips">
                    {result.ml.contributions.slice(0, 6).map((item) => (
                      <span key={item.name} className={`icu-chip ${item.contribution > 0 ? "contrib-up" : "hit"}`}>
                        {item.name}: {item.contribution >= 0 ? "+" : ""}{item.contribution.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {lang !== "en" && (
                <p className="quality-warn-banner" role="note" style={{ marginTop: 10 }}>
                  {lang === "pt"
                    ? "Aviso cross-lingual (PT-BR): o modelo ONNX foi avaliado por validação cruzada em transcrições clínicas em inglês (DementiaBank Pitt Corpus, n=497). O uso em português é uma adaptação experimental ainda sem validação clínica prospectiva."
                    : "Aviso cross-lingual (ES): el modelo ONNX fue evaluado mediante validación cruzada en transcripciones clínicas en inglés (DementiaBank Pitt Corpus, n=497). El uso en español es una adaptación experimental aún sin validación clínica prospectiva."}
                </p>
              )}
              <p className="record-help">{MODEL_CARD.scope}</p>
            </section>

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
                  {playing ? "Ⅱ" : "▶"}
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
              <Timeline result={result} seek={seek} current={playTime} />
              <p className="record-help">
                {lang === "pt"
                  ? "Verde: fala. Linha âmbar: pausa acima de 0,5 s. Linha vermelha: pausa acima de 1 s."
                  : lang === "es"
                    ? "Verde: habla. Línea ámbar: pausa superior a 0,5 s. Línea roja: pausa superior a 1 s."
                    : "Green: speech. Amber line: pause over 0.5 s. Red line: pause over 1 s."}
              </p>
              <details>
                <summary>{lang === "pt" ? "Ver pausas como lista" : lang === "es" ? "Ver pausas como lista" : "View pauses as a list"}</summary>
                <ul className="history-list">
                  {result.pauses
                    .filter((x) => x.durationMs > 500)
                    .map((p, i) => (
                      <li key={i}>
                        <span>{fmt(p.startSec, 1)} s</span>
                        <b>
                          {c.paused} · {fmt(p.durationMs / 1000, 1)} s
                        </b>
                        <button type="button" className="button outline" onClick={() => seek(Math.max(0, p.startSec - 1))}>
                          {c.play}
                        </button>
                      </li>
                    ))}
                </ul>
              </details>

              {(result.insufficientWords || result.mode === "acoustic-only") && (
                <div className="transcript-warning" role="status">
                  <strong>
                    {result.transcriptGateReason === "unrecognized_language"
                      ? lang === "pt"
                        ? "Texto não reconhecido no idioma selecionado — resultado inconclusivo (modelo ONNX não executado)."
                        : lang === "es"
                          ? "Texto no reconocido en el idioma seleccionado — resultado inconcluso (modelo ONNX no ejecutado)."
                          : "Transcript text was not recognized in the selected language — inconclusive result (ONNX model not run)."
                      : result.transcriptGateReason === "degenerate_transcript"
                      ? lang === "pt"
                        ? "Transcrição com poucas palavras únicas ou excesso de repetições/hesitações — resultado inconclusivo (modelo ONNX não executado)."
                        : lang === "es"
                          ? "Transcripción con pocas palabras únicas o exceso de repeticiones/vacilaciones — resultado inconcluso (modelo ONNX no ejecutado)."
                          : "Degenerate or overly repetitive transcript detected — inconclusive result (ONNX model not run)."
                      : result.transcriptGateReason === "off_topic"
                      ? lang === "pt"
                        ? "Inconclusivo — possível descrição fora do tema. Descreva a cena da cozinha para gerar um resultado (modelo ONNX não executado)."
                        : lang === "es"
                          ? "Inconcluso — posible descripción fuera de tema. Describe la escena de la cocina para generar un resultado (modelo ONNX no ejecutado)."
                          : "Inconclusive — possible off-topic description. Describe the kitchen scene to generate a result (ONNX model not run)."
                      : lang === "pt"
                        ? "Transcrição vazia ou com menos de 15 palavras — resultado inconclusivo (modelo ONNX lexical não executado)."
                        : lang === "es"
                          ? "Transcripción vacía o con menos de 15 palabras — resultado inconcluso (modelo ONNX lexical no ejecutado)."
                          : "Transcript is empty or has fewer than 15 words — inconclusive result (ONNX lexical model was not run)."}
                  </strong>{" "}
                  <button
                    type="button"
                    className="button quiet"
                    onClick={() => {
                      setEditedTranscript(result.transcript);
                      setEditingTranscript(true);
                    }}
                  >
                    {lang === "pt" ? "Editar / completar transcrição" : lang === "es" ? "Editar / completar transcripción" : "Edit / complete transcript"}
                  </button>
                </div>
              )}

              {editingTranscript && (
                <div className="transcript-edit-box">
                  <label htmlFor="edit-transcript-area" className="eyebrow">
                    {lang === "pt" ? "Corrigir ou completar transcrição (mín. 15 palavras para ONNX)" : lang === "es" ? "Corregir o completar transcripción (mín. 15 palabras para ONNX)" : "Edit or complete transcript (min 15 words for ONNX)"}
                  </label>
                  <textarea
                    id="edit-transcript-area"
                    rows={4}
                    value={editedTranscript}
                    onChange={(e) => setEditedTranscript(e.target.value)}
                  />
                  <div className="export-btns">
                    <button
                      type="button"
                      className="button primary"
                      disabled={rescoring}
                      onClick={() => void handleRescoreTranscript()}
                    >
                      {rescoring
                        ? "..."
                        : lang === "pt"
                          ? "Reavaliar com ONNX"
                          : lang === "es"
                            ? "Reevaluar con ONNX"
                            : "Re-score with ONNX"}
                    </button>
                    <button
                      type="button"
                      className="button quiet"
                      onClick={() => setEditingTranscript(false)}
                    >
                      {lang === "pt" ? "Cancelar" : lang === "es" ? "Cancelar" : "Cancel"}
                    </button>
                  </div>
                </div>
              )}

              {result.words.length > 0 && (
                <>
                  <div className="icu-header">
                    <h3>{c.transcript}</h3>
                    {!editingTranscript && (
                      <button
                        type="button"
                        className="button quiet screen-only"
                        onClick={() => {
                          setEditedTranscript(result.transcript);
                          setEditingTranscript(true);
                        }}
                      >
                        {lang === "pt" ? "Editar transcrição e reavaliar" : lang === "es" ? "Editar transcripción y reevaluar" : "Edit transcript & re-score"}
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
                      ? "Roxo: hesitação. Sublinhado azul duplo: repetição. Clique ou pressione Enter em qualquer palavra para ouvir."
                      : lang === "es"
                        ? "Morado: vacilación. Subrayado azul doble: repetición. Haz clic o pulsa Enter en cualquier palabra para escuchar."
                        : "Purple: hesitation. Double blue underline: repetition. Click or press Enter on any word to listen."}
                  </p>
                </>
              )}
            </section>

            <section className="result-section">
              <h2>{c.measures}</h2>
              <div className="sheet" style={{ padding: 20, overflowX: "auto" }}>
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
                          <td>{m.measured ? `${fmt(m.value, m.unit === "%" || m.unit === "wpm" ? 0 : 2)} ${m.unit}` : c.notMeasured}</td>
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

            <section className="result-section screen-only history-print-hide">
              <HistoryPanel hideBaseline />
            </section>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="container footer-row">
          <span>
            VoxScreen · {lang === "pt" ? "Triagem vocal de pesquisa" : lang === "es" ? "Cribado vocal de investigación" : "Research vocal screening"}
          </span>
          <button type="button" className="button quiet" onClick={() => setMotion(document.documentElement.dataset.motion === "off")}>
            {lang === "pt" ? "Pausar movimento" : lang === "es" ? "Pausar movimiento" : "Pause motion"}
          </button>
        </div>
      </footer>
    </>
  );
}

function Dial({ elapsed, lang }: { elapsed: number; lang: Language }) {
  const ticks = Array.from({ length: 90 }, (_, i) => {
    const angle = ((-162 + (i * 324) / 89) * Math.PI) / 180;
    const r1 = 58;
    const r2 = (elapsed / 60) * 89 > i ? 70 + (i % 5 === 0 ? 7 : 0) : 64;
    return (
      <line
        key={i}
        x1={110 + Math.cos(angle) * r1}
        y1={110 + Math.sin(angle) * r1}
        x2={110 + Math.cos(angle) * r2}
        y2={110 + Math.sin(angle) * r2}
        stroke={(elapsed / 60) * 89 > i ? "#177B5C" : "#B9B19E"}
        strokeWidth="2"
        strokeLinecap="round"
      />
    );
  });
  return (
    <svg className="dial" viewBox="0 0 220 220" aria-hidden="true">
      {ticks}
      <text x="110" y="116" textAnchor="middle" className="dial-text">
        {String(Math.floor((60 - elapsed) / 60)).padStart(2, "0")}:{String((60 - elapsed) % 60).padStart(2, "0")}
      </text>
      {elapsed === 0 && (
        <text x="110" y="144" textAnchor="middle" fontSize="15" fill="#39423E">
          {lang === "pt" ? "um minuto" : lang === "es" ? "un minuto" : "one minute"}
        </text>
      )}
    </svg>
  );
}

function Gauge({ score, band, lang }: { score: number; band: string; lang: Language }) {
  const isInc = band === "inconclusive";
  const angle = Math.PI * (1 + score / 100);
  const x = 220 + 172 * Math.cos(angle);
  const y = 212 + 172 * Math.sin(angle);
  const color = isInc ? "#6B7280" : band === "low" ? "#177B5C" : band === "moderate" ? "#BF7D12" : "#97241C";
  return (
    <svg className="gauge" viewBox="0 0 440 262" role="img" aria-label={isInc ? "Inconclusive" : `${score} / 100`}>
      <path d="M48 212 A172 172 0 0 1 392 212" fill="none" stroke="#A9CCBB" strokeWidth="18" />
      <path d="M163 84 A172 172 0 0 1 277 84" fill="none" stroke="#EBCB92" strokeWidth="18" />
      <path d="M220 40 A172 172 0 0 1 392 212" fill="none" stroke="#DDB0A8" strokeWidth="18" />
      {!isInc && <path d={`M48 212 A172 172 0 0 1 ${x} ${y}`} fill="none" stroke={color} strokeWidth="7" />}
      {!isInc && <circle cx={x} cy={y} r="14" fill={color} stroke="#F6F3EC" strokeWidth="4" />}
      <text className="gauge-number" x="220" y="196" textAnchor="middle">
        {isInc ? "—" : score}
      </text>
      <text x="220" y="232" textAnchor="middle" fontSize="21" fill="#39423E">
        {isInc
          ? lang === "pt"
            ? "resultado inconclusivo"
            : lang === "es"
              ? "resultado inconcluso"
              : "inconclusive result"
          : lang === "pt"
            ? "índice de 0 a 100"
            : lang === "es"
              ? "índice de 0 a 100"
              : "index from 0 to 100"}
      </text>
    </svg>
  );
}

function Timeline({ result, seek, current }: { result: AnalysisResult; seek: (x: number) => void; current: number }) {
  const W = 900;
  const H = 170;
  const duration = Math.max(0.1, result.durationSec);
  const median = result.acoustic.meanF0Hz || 150;
  const pts = Array.from(result.track.level, (v, i) => {
    const f = result.track.f0[i] || median;
    return [
      ((i * result.track.hopSec) / duration) * W,
      85 - Math.max(-1, Math.min(1, Math.log2(f / median) / 5)) * 18,
      2 + v * 20,
    ];
  });
  const upper = pts.map(([x, y, w]) => `${x},${y - w}`).join(" ");
  const lower = [...pts].reverse().map(([x, y, w]) => `${x},${y + w}`).join(" ");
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
      <line x1={(current / duration) * W} x2={(current / duration) * W} y1="16" y2="132" stroke="#141A18" strokeWidth="2" />
      {Array.from({ length: Math.min(13, Math.ceil(duration / 5) + 1) }, (_, i) => {
        const sec = i * 5;
        if (sec > duration) return null;
        return (
          <text key={sec} x={(sec / duration) * W} y="158" fontSize="13" fill="#39423E" fontFamily="var(--font-jetbrains)">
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
      analyser.smoothingTimeConstant = 0;
      analyser.minDecibels = -90;
      analyser.maxDecibels = -25;
      source.connect(analyser);
      const freq = new Uint8Array(analyser.frequencyBinCount);
      const wave = new Float32Array(analyser.fftSize);
      const g = canvas.getContext("2d");
      if (!g) return;
      const draw = () => {
        frame = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(freq);
        analyser.getFloatTimeDomainData(wave);
        const w = canvas.width;
        const h = canvas.height;
        g.clearRect(0, 0, w, h);
        const bars = 28;
        for (let i = 0; i < bars; i++) {
          const bin = Math.min(
            freq.length - 1,
            Math.floor(2 * Math.pow(80 * 50 ** (i / (bars - 1)), Math.log2(8000 / 80) / Math.log2(context!.sampleRate / 2)))
          );
          const height = Math.max(2, (freq[bin] / 255) * h * 0.7);
          g.fillStyle = "rgba(23,123,92,.22)";
          g.beginPath();
          g.roundRect(i * (w / bars) + 2, h - height, w / bars - 5, height, 4);
          g.fill();
        }
        g.beginPath();
        g.strokeStyle = "#1B4D3E";
        g.lineWidth = 2;
        wave.forEach((v, i) => {
          const x = (i / (wave.length - 1)) * w;
          const y = h * 0.52 - v * h * 0.28;
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        });
        g.stroke();
        g.fillStyle = "#C86432";
        g.beginPath();
        g.arc(w - 13, h * 0.52, 4, 0, Math.PI * 2);
        g.fill();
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
  return <canvas ref={ref} className="visualizer" width={432} height={90} aria-hidden="true" />;
}
