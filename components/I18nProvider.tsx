"use client";
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { dictionaries, type Language, type TranslationKey } from "@/lib/i18n";

type FontScale = "normal" | "large";

type Value = {
  lang: Language;
  setLang: (lang: Language) => void;
  fontScale: FontScale;
  toggleFontScale: () => void;
  t: (key: TranslationKey) => string;
};

const Context = createContext<Value | null>(null);
const LANG_KEY = "voxscreen-language";
const LANG_EVENT = "voxscreen-language-change";
const FONT_KEY = "voxscreen-font-scale";
const FONT_EVENT = "voxscreen-font-change";

function readClientLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "pt" || saved === "en" || saved === "es") return saved;
    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("pt")) return "pt";
    if (nav.startsWith("es")) return "es";
  } catch {}
  return "en";
}

function subscribeLang(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_KEY || e.key === null) notify();
  };
  window.addEventListener(LANG_EVENT, notify);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LANG_EVENT, notify);
    window.removeEventListener("storage", onStorage);
  };
}

function readClientFontScale(): FontScale {
  try {
    return localStorage.getItem(FONT_KEY) === "normal" ? "normal" : "large";
  } catch {
    return "large";
  }
}

function subscribeFontScale(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === FONT_KEY || e.key === null) notify();
  };
  window.addEventListener(FONT_EVENT, notify);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(FONT_EVENT, notify);
    window.removeEventListener("storage", onStorage);
  };
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Language>(subscribeLang, readClientLang, () => "en");
  const fontScale = useSyncExternalStore<FontScale>(subscribeFontScale, readClientFontScale, () => "normal");

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang === "es" ? "es-ES" : "en";
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.fontScale = fontScale;
    try {
      if (localStorage.getItem("voxscreen-motion") === "off") {
        document.documentElement.dataset.motion = "off";
      }
    } catch {}
  }, [fontScale]);

  const setLang = (value: Language) => {
    try {
      localStorage.setItem(LANG_KEY, value);
    } catch {}
    window.dispatchEvent(new Event(LANG_EVENT));
  };

  const toggleFontScale = () => {
    const next: FontScale = fontScale === "large" ? "normal" : "large";
    try {
      localStorage.setItem(FONT_KEY, next);
    } catch {}
    window.dispatchEvent(new Event(FONT_EVENT));
  };

  const t = (key: TranslationKey) => String(dictionaries[lang][key]);

  return (
    <Context.Provider value={{ lang, setLang, fontScale, toggleFontScale, t }}>
      {children}
    </Context.Provider>
  );
}

export function useI18n() {
  const value = useContext(Context);
  if (!value) throw new Error("useI18n must be inside I18nProvider");
  return value;
}
