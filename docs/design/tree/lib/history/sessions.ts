import type { Language } from "@/lib/i18n";
import type { Family } from "@/lib/scoring/insights";

export type SessionSummary = {
  pauses: number;
  longPauses: number;
  fillers: number;
  mattr: number;
  speechRatio: number;
};

/** The first eight fields are exactly v1, so both versions can read the same storage. */
export type Session = {
  id: string;
  date: string;
  lang: Language;
  source: "mic" | "demo";
  score: number;
  band: "low" | "moderate" | "elevated";
  summary: SessionSummary | string; // text in the oldest sessions
  v?: 2;
  partial?: boolean;
  durationSec?: number;
  insights?: { family: Family; share: number }[];
  /** `level`: mean loudness of each second, 0 to 100. `pauses`: start and length in seconds, over 0.5 s only. */
  glyph?: { level: number[]; pauses: [start: number, length: number][] };
};

const KEY = "voxscreen-history";
const EVENT = "voxscreen-history-updated";
const MAX = 30;
const EMPTY: Session[] = [];

const isSession = (value: unknown): value is Session => {
  const s = value as Session | null;
  return !!s && typeof s === "object" && typeof s.id === "string" && typeof s.score === "number" && !!s.date;
};

// useSyncExternalStore needs the same array back while nothing changed, or React renders forever.
let cachedText: string | null = null;
let cached: Session[] = EMPTY;

export function readSessions(): Session[] {
  try {
    const text = localStorage.getItem(KEY);
    if (text === cachedText) return cached;
    const value: unknown = JSON.parse(text ?? "[]");
    cached = Array.isArray(value) ? value.filter(isSession) : EMPTY;
    cachedText = text;
  } catch {
    cached = EMPTY;
  }
  return cached;
}
export const readOnServer = () => EMPTY;

export function subscribeSessions(notify: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) notify();
  };
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** False when the browser refuses to store. Tell the person; do not fail. */
export function saveSession(session: Session): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify([session, ...readSessions()].slice(0, MAX)));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearSessions() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const OLD_TEXT =
  /([\d.]+)\s*\/\s*([\d.]+)\s*pauses.*?([\d.]+)\s*fillers.*?MATTR\s*([\d.]+).*?speech ratio\s*([\d.]+)/i;

/** Numbers of a session, also for the oldest ones that stored a sentence. null = show the sentence as it is. */
export function summaryOf(session: Session): SessionSummary | null {
  if (typeof session.summary !== "string") return session.summary;
  const m = session.summary.match(OLD_TEXT);
  if (!m) return null;
  const [pauses, longPauses, fillers, mattr, speechRatio] = m.slice(1).map(Number);
  return { pauses, longPauses, fillers, mattr, speechRatio };
}
