"use client";
import Link from "next/link";
import { useI18n } from "./I18nProvider";

const NAMES = { pt: "Português", en: "English", es: "Español" } as const;

export default function SiteHeader() {
  const { lang, setLang, fontScale, toggleFontScale } = useI18n();
  const copy = {
    pt: ["Como funciona", "Histórico", "Começar triagem", "Menu", "Alternar tamanho da fonte"],
    en: ["How it works", "History", "Start screening", "Menu", "Toggle font size"],
    es: ["Cómo funciona", "Historial", "Comenzar cribado", "Menú", "Cambiar tamaño de fuente"],
  }[lang];

  return (
    <header className="site-header container">
      <Link className="brand" href="/" aria-label="VoxScreen">
        <svg
          viewBox="0 0 44 24"
          fill="none"
          stroke="#1B4D3E"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2 12c2.2-8 4.4-8 6.6 0s4.4 8 6.6 0" />
          <path d="M19 12h8" stroke="#C86432" />
          <path d="M31 12c1.8-6.5 3.6-6.5 5.4 0s3.6 6.5 5.4 0" />
        </svg>
        <span>VoxScreen</span>
      </Link>
      <nav className="header-nav">
        <Link href="/#how">{copy[0]}</Link>
        <Link href="/#history">{copy[1]}</Link>
      </nav>
      <span className="header-spacer" />
      <button
        type="button"
        className="font-toggle"
        aria-pressed={fontScale === "large"}
        aria-label={copy[4]}
        onClick={toggleFontScale}
      >
        {fontScale === "large" ? "A+" : "A"}
      </button>
      <div className="lang-switch" role="group" aria-label={lang === "en" ? "Language" : "Idioma"}>
        {(["pt", "en", "es"] as const).map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={lang === code}
            aria-label={`${code.toUpperCase()} — ${NAMES[code]}`} title={NAMES[code]}
            onClick={() => setLang(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <Link className="button primary header-cta" href="/screen">
        {copy[2]}
      </Link>
      <button
        type="button"
        className="menu-button"
        aria-label={copy[3]}
        onClick={() => document.getElementById("mobile-links")?.toggleAttribute("hidden")}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <nav id="mobile-links" hidden className="mobile-links">
        <Link href="/#how">{copy[0]}</Link>
        <Link href="/#history">{copy[1]}</Link>
        <Link href="/screen">{copy[2]}</Link>
      </nav>
    </header>
  );
}
