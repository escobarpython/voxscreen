"use client";
import Link from "next/link";
import { Fragment } from "react";
import { CONTACT_EMAIL, HOME } from "@/lib/copy";
import { localeFor } from "@/lib/i18n";
import { LANDING_SAMPLES, type WordMark } from "@/lib/landing/samples";
import { MODEL_CARD } from "@/lib/scoring/model";
import { useI18n } from "./I18nProvider";
import Hero from "./Hero";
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
/** Older people with dementia but no diagnosis in Brazil, out of 100 (84.3% in 2024, Age and Ageing 2026). */
const UNDIAGNOSED = 84;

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
  const rates = [
    { copy: c.evidence.sensitivity, value: MODEL_CARD.highSensSensitivity * 100 },
    { copy: c.evidence.specificity, value: MODEL_CARD.highSensSpecificity * 100 },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <Hero key={lang} lang={lang} />

        <section id="how" className="section" data-block="how">
          <div className="container">
            <div className="section-head">
              <h2>{c.howTitle}</h2>
              <p>{c.body}</p>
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
          </div>
          <div className="section-tint">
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
                          {sample.score} <small>{c.compare.of}</small>
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
              <p className="fine compare-note">
                {c.compare.note} <Link href="/evidence">{c.evidence.more}</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="container section why" data-block="why">
          <div>
            <h2>{c.why.title}</h2>
            <ul className="why-facts">
              {[...c.why.facts, c.why.gaps[1]].map(([value, label]) => (
                <li key={value}>
                  <b>{value}</b> {label}
                </li>
              ))}
            </ul>
            <p className="fine">{c.why.source}</p>
          </div>
          <div className="why-chart">
            <Dots missing={UNDIAGNOSED} />
            <div>
              <dl className="why-gap">
                <dt>{c.why.gaps[0][1]}</dt>
                <dd>{c.why.gaps[0][0]}</dd>
              </dl>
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
          </div>
        </section>

        <section id="evidence" className="container section" data-block="evidence">
          <div className="evidence">
            <div className="section-head">
              <h2>{c.evidence.title}</h2>
              <p>{c.evidence.threshold}</p>
            </div>
            <div className="evidence-top">
              <div>
                <p className="auc">{num(MODEL_CARD.auc, 2)}</p>
                <p className="auc-plain">{c.evidence.plain}</p>
                <p>{c.evidence.auc}</p>
                <Link href="/evidence">{c.evidence.more}</Link>
                <br />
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

        <section id="privacy" className="container section privacy" data-block="privacy">
          <div>
            <h2>{c.privacy.title}</h2>
            <p className="privacy-lede">{c.privacy.body}</p>
          </div>
          <ul>
            {c.privacy.routes.map(([name, body, where], i) => (
              <li className="route" key={name}>
                <h3>{name}</h3>
                <span className="tag" data-stays={i === 0 || undefined}>
                  {where}
                </span>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="container section closing" data-block="closing">
          <div>
            <h2>{c.faqTitle}</h2>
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
          </div>
          <div id="clinics" className="clinics">
            <h3>{c.clinic.title}</h3>
            <p>{c.clinic.body}</p>
            <a className="button outline" href={pilotHref}>
              {c.pilot}
            </a>
            <p className="fine">{c.clinic.next}</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
