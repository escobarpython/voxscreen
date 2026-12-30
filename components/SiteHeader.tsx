"use client";
import Link from "next/link";
import { useState } from "react";
import { CHROME } from "@/lib/copy";
import BrandMark from "./BrandMark";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";

const NAMES = { pt: "Português", en: "English", es: "Español" } as const;

/** `cta` is off on the screening page, where recording is the only primary action. */
export default function SiteHeader({ cta = true }: { cta?: boolean }) {
  const { lang, setLang, fontScale, toggleFontScale } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const c = CHROME[lang];
  const close = () => setMenuOpen(false);

  const links = (
    <>
      <Link href="/#how" onClick={close}>
        {c.how}
      </Link>
      <Link href="/#clinics" onClick={close}>
        {c.clinics}
      </Link>
      <Link href="/#evidence" onClick={close}>
        {c.evidence}
      </Link>
      <Link href="/#privacy" onClick={close}>
        {c.privacy}
      </Link>
      <Link href="/history" onClick={close}>
        {c.history}
      </Link>
    </>
  );

  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <div className="container header-row">
        <Link className="brand" href="/" aria-label="VoxScreen">
          <BrandMark />
          <span>VoxScreen</span>
        </Link>
        <nav className="header-nav" aria-label={c.mainNav}>
          {links}
        </nav>
        <div className="header-tools">
          <button
            type="button"
            className="font-toggle"
            aria-pressed={fontScale === "large"}
            aria-label={c.fontSize}
            title={c.fontSize}
            onClick={toggleFontScale}
          >
            <span aria-hidden="true">
              A<b>A</b>
            </span>
          </button>
          <div className="lang-switch" role="group" aria-label={c.language}>
            {(["pt", "en", "es"] as const).map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={lang === code}
                aria-label={`${code.toUpperCase()} — ${NAMES[code]}`}
                title={NAMES[code]}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          {cta && (
            <Link className="button primary compact header-cta" href="/screen">
              {c.start}
            </Link>
          )}
          <button
            type="button"
            className="menu-button"
            aria-label={c.menu}
            aria-expanded={menuOpen}
            aria-controls="mobile-links"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={24} />
          </button>
        </div>
      </div>
      <nav id="mobile-links" hidden={!menuOpen} className="mobile-links" aria-label={c.menu}>
        {links}
        {cta && (
          <Link href="/screen" onClick={close}>
            {c.start}
          </Link>
        )}
        <button type="button" aria-pressed={fontScale === "large"} onClick={toggleFontScale}>
          {c.fontSize}
          {fontScale === "large" && <Icon name="check" />}
        </button>
      </nav>
    </header>
  );
}
