const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB
const TIMEOUT_MS = 25_000;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 min
const RATE_LIMIT = 20;

const ALLOWED_MIME_PREFIXES = [
  "audio/webm",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/ogg",
  "audio/wav",
  "audio/mpeg",
  "audio/aac",
  "video/webm",
];

const HESITATION_PROMPTS: Record<"en" | "pt" | "es", string> = {
  en: "Verbatim transcription preserving all pauses, repetitions, and hesitations such as um, uh, er, uhm, like, you know.",
  pt: "Transcrição literal preservando todas as pausas, repetições e hesitações como é..., éé, hã, ahn, hum, tipo, né.",
  es: "Transcripción literal preservando todas las pausas, repeticiones y vacilaciones como eh, em, mmm, este, pues, o sea.",
};

const ipBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    ipBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipBuckets.set(ip, hits);
  return false;
}

function filenameForMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes("mp4") || lower.includes("m4a") || lower.includes("aac")) return "recording.mp4";
  if (lower.includes("ogg")) return "recording.ogg";
  if (lower.includes("wav")) return "recording.wav";
  if (lower.includes("mpeg") || lower.includes("mp3")) return "recording.mp3";
  return "recording.webm";
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  if (isRateLimited(ip)) {
    return Response.json(
      { fallback: true, code: "rate_limited", reason: "Too many transcription requests. Try again in a few minutes." },
      { status: 429 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_AUDIO_BYTES + 65_536) {
    return Response.json(
      { fallback: true, code: "payload_too_large", reason: "Audio exceeds 15 MB limit" },
      { status: 413 }
    );
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return Response.json(
      { fallback: true, code: "not_configured", reason: "GROQ_API_KEY is not configured" },
      { status: 503 }
    );
  }

  try {
    const incoming = await request.formData();
    const consent = incoming.get("consent");
    if (consent !== "true") {
      return Response.json(
        {
          fallback: true,
          code: "consent_required",
          reason: "Explicit user opt-in consent is required before sending audio to cloud transcription.",
        },
        { status: 403 }
      );
    }

    const audio = incoming.get("audio");
    const rawLang = incoming.get("language");
    const lang: "en" | "pt" | "es" = rawLang === "pt" ? "pt" : rawLang === "es" ? "es" : "en";

    if (!(audio instanceof Blob)) {
      return Response.json(
        { fallback: true, code: "missing_audio", reason: "Audio file is missing" },
        { status: 400 }
      );
    }

    if (audio.size === 0) {
      return Response.json(
        { fallback: true, code: "empty_audio", reason: "Audio file is empty" },
        { status: 400 }
      );
    }

    if (audio.size > MAX_AUDIO_BYTES) {
      return Response.json(
        { fallback: true, code: "payload_too_large", reason: "Audio exceeds 15 MB limit" },
        { status: 413 }
      );
    }

    const mime = (audio.type || "").toLowerCase();
    if (mime && !ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix))) {
      return Response.json(
        { fallback: true, code: "unsupported_mime", reason: "Unsupported audio format: " + mime },
        { status: 400 }
      );
    }

    const body = new FormData();
    body.append("file", audio, filenameForMime(mime));
    body.append("model", "whisper-large-v3-turbo");
    body.append("response_format", "verbose_json");
    body.append("timestamp_granularities[]", "word");
    body.append("language", lang);
    body.append("prompt", HESITATION_PROMPTS[lang]);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: "Bearer " + key },
        body,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      return Response.json(
        { fallback: true, code: "upstream_error", reason: "Transcription service returned " + response.status },
        { status: response.status >= 500 ? 503 : 502 }
      );
    }

    const data = (await response.json()) as {
      text?: string;
      words?: Array<{ word: string; start: number; end: number }>;
    };

    return Response.json({
      text: data.text ?? "",
      words: data.words ?? [],
      source: "groq",
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return Response.json(
      {
        fallback: true,
        code: isAbort ? "timeout" : "unavailable",
        reason: isAbort ? "Transcription timed out" : "Transcription service unavailable",
      },
      { status: isAbort ? 504 : 503 }
    );
  }
}
