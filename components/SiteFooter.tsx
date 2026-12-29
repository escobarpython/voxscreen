"use client";
import Link from "next/link";
import { CHROME } from "@/lib/copy";
import { setMotion, useMotionAllowed } from "@/lib/motion/motion";
import BrandMark from "./BrandMark";
import { useI18n } from "./I18nProvider";

const REPO = "https://github.com/escobarpython/voxscreen";

export default function SiteFooter() {
  const { lang } = useI18n();
  const moving = useMotionAllowed();
  const c = CHROME[lang];
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Link className="brand" href="/" aria-label="VoxScreen">
            <BrandMark />
            <span>VoxScreen</span>
          </Link>
          <p>{c.disclaimer}</p>
          <span className="proto-badge">{c.badge}</span>
        </div>
        <nav className="footer-col" aria-label={c.product}>
          <h2>{c.product}</h2>
          <Link href="/screen">{c.start}</Link>
          <Link href="/#how">{c.how}</Link>
          <Link href="/history">{c.history}</Link>
        </nav>
        <nav className="footer-col" aria-label={c.resources}>
          <h2>{c.resources}</h2>
          <Link href="/#evidence">{c.evidence}</Link>
          <a href={`${REPO}/blob/main/ml/MODEL_CARD.md`}>{c.modelCard}</a>
          <a href={REPO}>{c.source}</a>
        </nav>
        <div className="footer-col">
          <h2>{c.settings}</h2>
          <button type="button" onClick={() => setMotion(!moving)}>
            {moving ? c.pauseMotion : c.resumeMotion}
          </button>
        </div>
      </div>
    </footer>
  );
}
