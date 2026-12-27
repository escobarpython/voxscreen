import type { Language } from "@/lib/i18n";
import type { Family } from "@/lib/scoring/insights";
import type { AnalysisMode } from "@/lib/scoring/model";

export type SessionSummary = {
  pauses: number;
  longPauses: number;
  fillers: number;
  mattr: number;
  speechRatio: number;
};

export type ParticipantProfile = {
  id: string;
  name: string;
  createdAt: string;
};

export type Session = {
  id: string;
  date: string;
  lang: Language;
  source: "mic" | "demo";
  isDemo?: boolean;
  profileId?: string;
  sample?: 0 | 1 | 2;
  score: number;
  band: "low" | "moderate" | "elevated";
  summary: SessionSummary | string;
  v?: 2;
  partial?: boolean;
  mode?: AnalysisMode;
  icuCount?: number;
  snrDb?: number;
  algorithmVersion?: string;
  durationSec?: number;
  insights?: { family: Family; share: number }[];
  glyph?: { level: number[]; pauses: [start: number, length: number][] };
};

export type BaselineSummary = {
  count: number;
  meanScore: number;
  latestDelta: number | null;
  significantShift: boolean;
};

const KEY = "voxscreen-history";
const EVENT = "voxscreen-history-updated";
const PROFILES_KEY = "voxscreen-profiles";
const ACTIVE_PROFILE_KEY = "voxscreen-active-profile";
const PROFILE_EVENT = "voxscreen-profiles-updated";
const MAX = 50;
const EMPTY: Session[] = [];
const DEFAULT_PROFILES: ParticipantProfile[] = [
  { id: "self", name: "Self", createdAt: "2026-01-01T00:00:00.000Z" },
];

const isSession = (value: unknown): value is Session => {
  const s = value as Session | null;
  return !!s && typeof s === "object" && typeof s.id === "string" && typeof s.score === "number" && !!s.date;
};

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

export function saveSession(session: Session): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify([session, ...readSessions()].slice(0, MAX)));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function deleteSession(id: string): void {
  try {
    const next = readSessions().filter((s) => s.id !== id);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function clearSessions() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

// --- Participant profiles (Self / Caregiver / Community Health Worker) ---
let cachedProfilesText: string | null = null;
let cachedProfiles: ParticipantProfile[] = DEFAULT_PROFILES;

export function readProfiles(): ParticipantProfile[] {
  try {
    const text = localStorage.getItem(PROFILES_KEY);
    if (text === cachedProfilesText) return cachedProfiles;
    const parsed: unknown = JSON.parse(text ?? "[]");
    if (Array.isArray(parsed) && parsed.length > 0) {
      const valid = parsed.filter(
        (p): p is ParticipantProfile =>
          !!p && typeof p === "object" && typeof (p as ParticipantProfile).id === "string" && typeof (p as ParticipantProfile).name === "string"
      );
      cachedProfiles = valid.some((p) => p.id === "self") ? valid : [...DEFAULT_PROFILES, ...valid];
    } else {
      cachedProfiles = DEFAULT_PROFILES;
    }
    cachedProfilesText = text;
  } catch {
    cachedProfiles = DEFAULT_PROFILES;
  }
  return cachedProfiles;
}

export const readProfilesOnServer = () => DEFAULT_PROFILES;

export function readActiveProfileId(): string {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY) || "self";
  } catch {
    return "self";
  }
}

export const readActiveProfileOnServer = () => "self";

export function setActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  } catch {}
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export function addProfile(name: string): ParticipantProfile {
  const trimmed = name.trim().slice(0, 40);
  const profile: ParticipantProfile = {
    id: "p-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
    name: trimmed || "Participant",
    createdAt: new Date().toISOString(),
  };
  try {
    const next = [...readProfiles(), profile];
    localStorage.setItem(PROFILES_KEY, JSON.stringify(next));
    localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
  } catch {}
  window.dispatchEvent(new Event(PROFILE_EVENT));
  return profile;
}

export function subscribeProfiles(notify: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key === PROFILES_KEY || event.key === ACTIVE_PROFILE_KEY || event.key === null) notify();
  };
  window.addEventListener(PROFILE_EVENT, notify);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    window.removeEventListener(PROFILE_EVENT, notify);
    window.removeEventListener("storage", fromOtherTab);
  };
}

/** Returns real (non-demo) sessions for a given participant profile, newest first. */
export function realSessionsForProfile(sessions: Session[], profileId = "self"): Session[] {
  return sessions.filter((s) => {
    const isDemo = s.isDemo ?? s.source === "demo";
    const pid = s.profileId ?? "self";
    return !isDemo && pid === profileId;
  });
}

/**
 * Computes personal longitudinal baseline strictly from previous real (non-demo) sessions.
 * When `currentScore` is provided, compares it against the prior baseline.
 */
export function computeBaseline(
  sessions: Session[],
  profileId = "self",
  excludeSessionId?: string,
  currentScore?: number
): BaselineSummary {
  const real = realSessionsForProfile(sessions, profileId).filter((s) => s.id !== excludeSessionId);
  if (real.length === 0) {
    return { count: 0, meanScore: 0, latestDelta: null, significantShift: false };
  }
  const meanScore = Math.round(real.reduce((sum, s) => sum + s.score, 0) / real.length);
  const target = currentScore ?? real[0].score;
  const latestDelta = currentScore !== undefined ? target - meanScore : real.length >= 2 ? real[0].score - Math.round(real.slice(1).reduce((a, b) => a + b.score, 0) / (real.length - 1)) : null;
  return {
    count: real.length,
    meanScore,
    latestDelta,
    significantShift: latestDelta !== null && Math.abs(latestDelta) >= 10,
  };
}

const OLD_TEXT =
  /([\d.]+)\s*\/\s*([\d.]+)\s*pauses.*?([\d.]+)\s*fillers.*?MATTR\s*([\d.]+).*?speech ratio\s*([\d.]+)/i;

export function summaryOf(session: Session): SessionSummary | null {
  if (typeof session.summary !== "string") return session.summary;
  const m = session.summary.match(OLD_TEXT);
  if (!m) return null;
  const [pauses, longPauses, fillers, mattr, speechRatio] = m.slice(1).map(Number);
  return { pauses, longPauses, fillers, mattr, speechRatio };
}
