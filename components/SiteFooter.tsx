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
      <div className="container footer-row">
        <div className="footer-about">
          <div className="footer-brand">
            <Link className="brand" href="/" aria-label="VoxScreen">
              <BrandMark />
              <span>VoxScreen</span>
            </Link>
            <span className="proto-badge">{c.badge}</span>
          </div>
          <p>{c.disclaimer}</p>
        </div>
        <div className="footer-links">
          <Link href="/history">{c.history}</Link>
          <a href={`${REPO}/blob/main/ml/MODEL_CARD.md`}>{c.modelCard}</a>
          <a href={REPO}>{c.source}</a>
          <button type="button" onClick={() => setMotion(!moving)}>
            {moving ? c.pauseMotion : c.resumeMotion}
          </button>
        </div>
      </div>
    </footer>
  );
}
