"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { HOME } from "@/lib/copy";
import { localeFor } from "@/lib/i18n";
import { useMotionAllowed } from "@/lib/motion/motion";
import { MODEL_CARD } from "@/lib/scoring/model";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

function Ribbon() {
  const ref = useRef<SVGSVGElement>(null);
  const moving = useMotionAllowed();

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>(".ribbon-wave"));
    let frame = 0;
    let start = 0;

    const draw = (now: number) => {
      if (!start) start = now;
      const phase = ((now - start) / 1000) * 0.4;
      paths.forEach((path, i) => {
        const base = 235 + (i - 15.5) * 5;
        const offset = i * 0.23;
        const y = (x: number) => base + Math.sin(x / 120 + phase + offset) * 32 + Math.sin(x / 245 - phase * 0.62 + offset * 0.7) * 13;
        const d = `M0 ${y(0) + 30} C120 ${y(120) - 85} 205 ${y(205) - 65} 300 ${y(300)} S455 ${y(455) + 72} 550 ${y(550)} C600 ${y(600) - 45} 650 ${y(650) - 45} 700 ${y(700)} S805 ${y(805) + 82} 880 ${y(880)} C970 ${y(970) - 75} 1060 ${y(1060) - 55} 1200 ${y(1200) + 20}`;
        path.setAttribute("d", d);
      });
      frame = requestAnimationFrame(draw);
    };

    if (moving) frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  return (
    <div className="ribbon-stage" aria-hidden="true">
      <svg ref={ref} className="ribbon-svg" viewBox="0 60 1200 350" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ribbon" x1="0" x2="1">
            <stop stopColor="#8AB2A1" />
            <stop offset=".42" stopColor="#2F7360" />
            <stop offset=".72" stopColor="#BF7D12" />
            <stop offset=".84" stopColor="#97241C" />
            <stop offset="1" stopColor="#1B4D3E" />
          </linearGradient>
        </defs>
        {Array.from({ length: 32 }, (_, i) => {
          const y = 235 + (i - 15.5) * 5;
          return (
            <path
              className="ribbon-wave"
              key={i}
              d={`M0 ${y + 30} C120 ${y - 110},200 ${y - 100},300 ${y + 5} S460 ${y + 80},550 ${y + 5} C600 ${y - 55},650 ${y - 55},700 ${y + 5} S800 ${y + 100},880 ${y + 3} C960 ${y - 100},1050 ${y - 80},1200 ${y + 20}`}
              fill="none"
              stroke="url(#ribbon)"
              strokeWidth="1.5"
              opacity={i % 5 === 0 ? 0.95 : 0.55}
            />
          );
        })}
      </svg>
    </div>
  );
}

/** `children` is the kitchen drawing, rendered on the server to keep it out of the JavaScript bundle. */
export default function HomeView({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const c = HOME[lang];
  const num = (value: number, digits: number) =>
    new Intl.NumberFormat(localeFor[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  const stats = [num(MODEL_CARD.auc, 2), `${num(MODEL_CARD.highSensSensitivity * 100, 1)}%`, String(MODEL_CARD.samples)];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <h1>{c.title}</h1>
              <p className="lede">{c.body}</p>
              <div className="hero-actions">
                <Link className="button primary" href="/screen">
                  {c.start}
                </Link>
                <Link className="text-link" href="/screen?sample=1">
                  {c.demo}
                </Link>
              </div>
              <p className="hero-note">{c.note}</p>
            </div>
            <figure className="hero-scene">
              <div className="scene-crop" role="img" aria-label={c.scene}>
                {children}
              </div>
              <figcaption>{c.caption}</figcaption>
            </figure>
          </div>
          <Ribbon />
        </section>

        <section className="container values">
          {c.values.map(([title, body]) => (
            <article key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </section>

        <section id="how" className="container home-section">
          <h2>{c.howTitle}</h2>
          <ol className="steps">
            {c.steps.map(([title, body], i) => (
              <li key={title}>
                <span className="step-num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="evidence" className="evidence">
          <div className="container">
            <h2>{c.evidenceTitle}</h2>
            <dl className="stats">
              {stats.map((value, i) => (
                <div key={value}>
                  <dt>{c.evidence[i]}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div>
                <dt>{c.browserBody}</dt>
                <dd className="stat-words">{c.browserStat}</dd>
              </div>
            </dl>
            <p className="evidence-note">
              {c.evidenceNote} <a href="https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md">{c.evidenceLink}</a>
            </p>
          </div>
        </section>

        <section className="container home-section more">
          <div>
            <h2>{c.moreTitle}</h2>
            <p>{c.moreBody}</p>
          </div>
          <div className="accordion">
            <details>
              <summary>
                {c.measuresTitle}
                <Icon name="chevron" />
              </summary>
              <dl className="marker-list">
                {c.markers.map(([name, body]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{body}</dd>
                  </div>
                ))}
              </dl>
              <p>{c.markersNote}</p>
            </details>
            <details>
              <summary>
                {c.samplesTitle}
                <Icon name="chevron" />
              </summary>
              <p>{c.samplesBody}</p>
              <div className="sample-pair">
                {c.samples.map(([name, body, open], i) => (
                  <div key={name}>
                    <h3>{name}</h3>
                    <p>{body}</p>
                    <Link className="button outline compact" href={`/screen?sample=${i + 1}`}>
                      {open}
                    </Link>
                  </div>
                ))}
              </div>
            </details>
            <details>
              <summary>
                {c.aboutTitle}
                <Icon name="chevron" />
              </summary>
              <p>{c.aboutBody}</p>
            </details>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
