"use client";
import Link from "next/link";
import { Fragment } from "react";
import { CONTACT_EMAIL, HOME } from "@/lib/copy";
import { localeFor } from "@/lib/i18n";
import { LANDING_SAMPLES, type WordMark } from "@/lib/landing/samples";
import { MODEL_CARD } from "@/lib/scoring/model";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const MODEL_CARD_URL = "https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md";
const STEP_ICONS = ["look", "mic", "result"] as const;
const MARK_CLASS: Record<Exclude<WordMark, "">, string> = {
  scene: "said scene-word",
  hesitation: "said hesitation",
  repetition: "said repetition",
};
/** People without a diagnosis, out of 100: worldwide, then low- and middle-income countries. */
const UNDIAGNOSED = [75, 90];

/** The logo's waveform, spoken in phrases. Zero is a pause and is drawn as a dot. */
const HERO_WAVE = Array.from({ length: 150 }, (_, i) => {
  const phrase = Math.sin((i / 150) * Math.PI * 7 + 0.6);
  if (Math.abs(phrase) < 0.17) return 0;
  const detail = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61));
  return Math.round(12 + 116 * Math.abs(phrase) * detail);
});

function HeroWave() {
  return (
    <svg className="hero-wave" viewBox={`0 0 ${HERO_WAVE.length * 12} 130`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {HERO_WAVE.map((h, i) =>
        h ? (
          <rect key={i} x={i * 12 + 3} y={65 - h / 2} width="6" height={h} rx="3" style={{ animationDelay: `${-((i * 7) % 32) / 10}s` }} />
        ) : (
          <circle key={i} cx={i * 12 + 6} cy="65" r="2.5" />
        ),
      )}
    </svg>
  );
}

/** One hundred people; the filled dots are the ones with a diagnosis. */
function Dots({ missing }: { missing: number }) {
  return (
    <svg className="dots" viewBox="0 0 200 200" aria-hidden="true">
      {Array.from({ length: 100 }, (_, i) => (
        <circle key={i} className={i < 100 - missing ? undefined : "missing"} cx={(i % 10) * 20 + 10} cy={Math.floor(i / 10) * 20 + 10} r="7" />
      ))}
    </svg>
  );
}

function Said({ text, mark }: { text: string; mark: WordMark }) {
  if (!mark) return text;
  const [, word, tail] = text.match(/^(.*?)([.,…]*)$/)!;
  return (
    <>
      <span className={MARK_CLASS[mark]}>{word}</span>
      {tail}
    </>
  );
}

export default function HomeView() {
  const { lang } = useI18n();
  const c = HOME[lang];
  const num = (value: number, digits: number) =>
    new Intl.NumberFormat(localeFor[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  const pilotHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(c.pilotSubject)}`;
  // Counts from the published confusion matrix: 220 of 256 flagged, 157 of 241 cleared.
  const rates = [
    { copy: c.evidence.sensitivity, value: (220 / MODEL_CARD.dementiaCount) * 100 },
    { copy: c.evidence.specificity, value: (157 / MODEL_CARD.controlCount) * 100 },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container">
            <h1>{c.title}</h1>
            <p className="hero-body">{c.body}</p>
            <Link className="button light" href="/screen">
              <Icon name="mic" /> {c.start}
            </Link>
            <p className="hero-note">{c.note}</p>
          </div>
          <HeroWave />
        </section>

        <section className="container section why">
          <div>
            <p className="eyebrow">{c.why.label}</p>
            <h2>{c.why.title}</h2>
            <dl className="why-facts">
              {c.why.facts.map(([value, label]) => (
                <div key={value}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="fine">{c.why.source}</p>
          </div>
          <div className="why-gaps">
            {c.why.gaps.map(([value, label], i) => (
              <div key={value}>
                <Dots missing={UNDIAGNOSED[i]} />
                <dl className="why-gap">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </dl>
              </div>
            ))}
            <ul className="dot-key">
              {c.why.legend.map((label, i) => (
                <li key={label}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <circle className={i ? "missing" : undefined} cx="8" cy="8" r="7" />
                  </svg>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" className="container section">
          <div className="section-head">
            <h2>{c.howTitle}</h2>
          </div>
          <ol className="steps">
            {c.steps.map(([title, body], i) => (
              <li key={title}>
                <span className="icon-tile">
                  <Icon name={STEP_ICONS[i]} size={26} />
                </span>
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="section-tint">
          <div className="container">
            <div className="section-head">
              <h2>{c.compare.title}</h2>
              <ul className="word-key">
                {(["scene", "hesitation", "repetition"] as const).map((mark) => (
                  <li key={mark}>
                    <span className={MARK_CLASS[mark]}>{c.compare.legend[mark]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="compare">
              {LANDING_SAMPLES[lang].map((sample, i) => (
                <article key={c.compare.names[i]}>
                  <div className="compare-head">
                    <h3>{c.compare.names[i]}</h3>
                    <Link className="text-link" href={`/screen?sample=${i + 1}`} aria-label={`${c.compare.open}: ${c.compare.names[i]}`}>
                      {c.compare.open}
                    </Link>
                  </div>
                  <blockquote>
                    {sample.excerpt.map(([text, mark], w) => (
                      <Fragment key={w}>
                        <Said text={text} mark={mark} />{" "}
                      </Fragment>
                    ))}
                  </blockquote>
                  <dl>
                    <div>
                      <dt>{c.compare.stats[0]}</dt>
                      <dd>
                        {sample.icuCount}
                        <small>/12</small>
                      </dd>
                    </div>
                    <div>
                      <dt>{c.compare.stats[1]}</dt>
                      <dd>{num(sample.fillerRate, 1)}</dd>
                    </div>
                    <div>
                      <dt>{c.compare.stats[2]}</dt>
                      <dd>
                        {sample.score}
                        <small>/100</small>
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
            <div className="compare-notes">
              <p>{c.compare.scored}</p>
              <p className="fine">{c.compare.note}</p>
            </div>
          </div>
        </section>

        <section id="clinics" className="container section">
          <div className="section-head">
            <h2>{c.pathsTitle}</h2>
          </div>
          <div className="paths">
            <article className="path">
              <h3>{c.family.title}</h3>
              <p>{c.family.body}</p>
              <ul className="check-list">
                {c.family.items.map((item) => (
                  <li key={item}>
                    <Icon name="check" /> {item}
                  </li>
                ))}
              </ul>
              <Link className="button primary" href="/screen">
                <Icon name="mic" /> {c.start}
              </Link>
            </article>
            <article className="path clinic">
              <h3>{c.clinic.title}</h3>
              <p>{c.clinic.body}</p>
              <ol className="two-step">
                {c.clinic.steps.map(([title, body], i) => (
                  <li key={title}>
                    <h4>
                      <span>{i + 1}</span> {title}
                    </h4>
                    <p>{body}</p>
                  </li>
                ))}
              </ol>
              <a className="button outline" href={pilotHref}>
                {c.pilot}
              </a>
            </article>
          </div>
        </section>

        <section id="evidence" className="container section">
          <div className="evidence">
            <div className="section-head">
              <h2>{c.evidence.title}</h2>
              <p>{c.evidence.threshold}</p>
            </div>
            <div className="evidence-top">
              <div>
                <p className="auc">{num(MODEL_CARD.auc, 2)}</p>
                <p>{c.evidence.auc}</p>
                <a href={MODEL_CARD_URL}>{c.evidence.link}</a>
              </div>
              <div className="rates">
                {rates.map(({ copy: [name, detail], value }) => (
                  <div key={name}>
                    <div className="rate-head">
                      <span>{name}</span>
                      <b>{num(value, 1)}%</b>
                    </div>
                    <div className="rate-bar" aria-hidden="true">
                      <i style={{ width: `${value}%` }} />
                    </div>
                    <p>{detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <ul className="limits">
              {c.evidence.limits.map(([title, body]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="privacy" className="container section privacy">
          <div>
            <h2>{c.privacy.title}</h2>
            <p className="privacy-lede">{c.privacy.body}</p>
          </div>
          <ul>
            {c.privacy.routes.map(([name, body, where], i) => (
              <li className="route" key={name}>
                <h3>{name}</h3>
                <span className="tag" data-stays={i === 2 || undefined}>
                  {where}
                </span>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="container section">
          <div className="section-head">
            <div className="planned">
              <h2>{c.roadmap.title}</h2>
              <span className="tag">{c.roadmap.tag}</span>
            </div>
            <p>{c.roadmap.body}</p>
          </div>
          <ul className="roadmap">
            {c.roadmap.items.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="container section faq">
          <div className="section-head">
            <h2>{c.faqTitle}</h2>
          </div>
          <div className="accordion">
            {c.faq.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Icon name="chevron" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <Link className="button primary" href="/screen">
            <Icon name="mic" /> {c.start}
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
