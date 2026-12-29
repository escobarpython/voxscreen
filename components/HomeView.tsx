"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { EXAMPLE_SCORE, HOME, RESULT } from "@/lib/copy";
import { localeFor } from "@/lib/i18n";
import { MODEL_CARD } from "@/lib/scoring/model";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";
import ScoreGauge from "./ScoreGauge";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const MODEL_CARD_URL = "https://github.com/escobarpython/voxscreen/blob/main/ml/MODEL_CARD.md";
const LOW_BAND = { pt: "Baixa atenção", en: "Low attention", es: "Atención baja" } as const;
const STEP_ICONS = ["look", "mic", "result"] as const;
const MARKER_ICONS = ["clock", "activity", "scene", "voice"] as const;

/** Bar heights of a speech waveform. Zero is a pause and is drawn as a dot. */
const WAVE = [5, 9, 14, 8, 17, 22, 13, 19, 10, 0, 0, 12, 20, 26, 16, 23, 11, 18, 7, 0, 9, 15, 24, 18, 12, 21, 14, 8, 0, 0, 0, 10, 17, 13, 22, 16, 9, 6];
const STEADY = [8, 14, 20, 13, 22, 17, 24, 12, 19, 15, 23, 18, 11, 21, 16, 24, 13, 19, 9, 0, 14, 22, 17, 20, 12, 23, 15, 18, 10, 6];
const HALTING = [9, 16, 12, 0, 0, 0, 14, 20, 8, 0, 0, 17, 11, 0, 0, 0, 0, 13, 19, 10, 0, 0, 15, 9, 0, 0, 0, 12, 7, 0];

function Wave({ bars }: { bars: number[] }) {
  return (
    <svg className="wave" viewBox={`0 0 ${bars.length * 7} 32`} preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {bars.map((h, i) =>
        h ? (
          <rect key={i} x={i * 7 + 1.5} y={16 - h / 2} width="4" height={h} rx="2" />
        ) : (
          <circle key={i} className="wave-pause" cx={i * 7 + 3.5} cy="16" r="1.6" />
        ),
      )}
    </svg>
  );
}

/** `children` is the kitchen drawing, rendered on the server to keep it out of the JavaScript bundle. */
export default function HomeView({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const c = HOME[lang];
  const num = (value: number, digits: number) =>
    new Intl.NumberFormat(localeFor[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  const stats = [
    num(MODEL_CARD.auc, 2),
    `${num(MODEL_CARD.highSensSensitivity * 100, 1)}%`,
    String(MODEL_CARD.samples),
    "100%",
  ];
  const limit = MODEL_CARD.highSensThreshold * 100;

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container">
            <div className="hero-copy">
              <h1>
                {c.title.split(/(?<=\.) /).map((sentence) => (
                  <span key={sentence}>{sentence} </span>
                ))}
              </h1>
              <div className="hero-side">
                <p>{c.body}</p>
                <div className="hero-actions">
                  <Link className="button light" href="/screen">
                    <Icon name="mic" /> {c.start}
                  </Link>
                  <Link className="button ghost" href="/screen?sample=1">
                    {c.demo}
                  </Link>
                </div>
                <p className="hero-note">{c.note}</p>
              </div>
            </div>

            <div className="app-window" role="img" aria-label={c.mock.label}>
              <div className="window-bar" aria-hidden="true">
                <span className="window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <ol className="window-steps">
                  {c.mock.steps.map((step, i) => (
                    <li key={step} data-current={i === 2 || undefined}>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="window-body" aria-hidden="true">
                <div className="window-scene">
                  <div className="window-crop">{children}</div>
                  <div className="window-voice">
                    <strong>{c.mock.heard}</strong>
                    <Wave bars={WAVE} />
                    <p>{c.mock.quote}</p>
                  </div>
                </div>
                <div className="window-result">
                  <div className="window-result-head">
                    <strong>{c.mock.result}</strong>
                    <span className="tag">{c.mock.synthetic}</span>
                  </div>
                  <ScoreGauge score={EXAMPLE_SCORE[lang]} band="low" lang={lang} />
                  <p className="band-pill" data-band="low">
                    {LOW_BAND[lang]}
                  </p>
                  <p>{RESULT[lang].summary.low}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="container section">
          <div className="section-head">
            <h2>{c.howTitle}</h2>
            <p>{c.howBody}</p>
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

        <section id="evidence" className="container section">
          <div className="evidence">
            <h2>{c.evidenceTitle}</h2>
            <dl className="stats">
              {stats.map((value, i) => (
                <div key={value}>
                  <dt>{c.evidence[i]}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="evidence-note">
              {c.evidenceNote} <a href={MODEL_CARD_URL}>{c.evidenceLink}</a>
            </p>
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <h2>{c.builtTitle}</h2>
          </div>
          <div className="built">
            <article className="built-main">
              <Icon name="clinic" size={28} />
              <h3>{c.built[0][0]}</h3>
              <p>{c.built[0][1]}</p>
              <div className="band-scale">
                <strong>{c.bandsLabel}</strong>
                <div className="band-bar" aria-hidden="true">
                  <i data-band="low" style={{ flexGrow: limit }} />
                  <i data-band="moderate" style={{ flexGrow: 65 - limit }} />
                  <i data-band="elevated" style={{ flexGrow: 35 }} />
                </div>
                <ul>
                  <li style={{ flexGrow: limit }}>
                    <b>{c.bands[0]}</b> &lt; {num(limit, 2)}
                  </li>
                  <li style={{ flexGrow: 65 - limit }}>
                    <b>{c.bands[1]}</b> {num(limit, 2)}–64
                  </li>
                  <li style={{ flexGrow: 35 }}>
                    <b>{c.bands[2]}</b> 65–100
                  </li>
                </ul>
              </div>
            </article>
            <article>
              <Icon name="care" size={28} />
              <h3>{c.built[1][0]}</h3>
              <p>{c.built[1][1]}</p>
              <ul className="tag-row">
                {c.careItems.map((item) => (
                  <li key={item} className="tag">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article>
              <Icon name="report" size={28} />
              <h3>{c.built[2][0]}</h3>
              <p>{c.built[2][1]}</p>
              <ul className="tag-row">
                {c.clinicalItems.map((item) => (
                  <li key={item} className="tag">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="section-tint">
          <div className="container measures">
            <div>
              <h2>{c.measuresTitle}</h2>
              <dl className="marker-list">
                {c.markers.map(([name, body], i) => (
                  <div key={name}>
                    <Icon name={MARKER_ICONS[i]} size={22} />
                    <dt>{name}</dt>
                    <dd>{body}</dd>
                  </div>
                ))}
              </dl>
              <p className="fine">{c.markersNote}</p>
            </div>
            <div className="samples">
              <h3>{c.samplesTitle}</h3>
              <p>{c.samplesBody}</p>
              {c.samples.map(([name, body, open], i) => (
                <div className="sample" key={name}>
                  <Wave bars={i ? HALTING : STEADY} />
                  <div>
                    <h4>{name}</h4>
                    <p>{body}</p>
                  </div>
                  <Link className="button outline compact" href={`/screen?sample=${i + 1}`}>
                    {open}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="container section faq">
          <div className="section-head">
            <h2>{c.faqTitle}</h2>
            <p>{c.faqBody}</p>
          </div>
          <div className="accordion">
            {[...c.faq, [c.aboutTitle, c.aboutBody] as const].map(([question, answer], i) => (
              <details key={question} open={i === 0}>
                <summary>
                  {question}
                  <Icon name="chevron" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="container section">
          <div className="closing">
            <div>
              <h2>{c.closingTitle}</h2>
              <p>{c.closingBody}</p>
            </div>
            <Link className="button primary" href="/screen">
              <Icon name="mic" /> {c.start}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
