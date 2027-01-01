"use client";
import { ESTIMATE, EVIDENCE, FAIRNESS, METHOD, SOURCES } from "@/lib/evidence";
import { localeFor } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const PILOT_ICONS = ["look", "care", "result", "clinic"] as const;
const FIGURES = { ...ESTIMATE, ...FAIRNESS, ...METHOD } as unknown as Record<string, number>;

export default function EvidenceView() {
  const { lang } = useI18n();
  const c = EVIDENCE[lang];
  const number = new Intl.NumberFormat(localeFor[lang]);
  const fill = (text: string) => text.replace(/\{(\w+)\}/g, (_, key: string) => number.format(FIGURES[key]));
  const rates = [
    { copy: c.estimate.found, value: ESTIMATE.found, of: ESTIMATE.withDementia },
    { copy: c.estimate.alarms, value: ESTIMATE.falseAlarms, of: ESTIMATE.without },
  ];
  const sides = [
    { flagged: FAIRNESS.flaggedStandard, level: FAIRNESS.example.standard },
    { flagged: FAIRNESS.flaggedInformal, level: FAIRNESS.example.informal },
  ];
  return (
    <>
      <SiteHeader />
      <main className="page-main">
        <div className="container">
          <div className="page-title">
            <h1>{c.title}</h1>
            <p className="lede">{c.lede}</p>
          </div>
          <section className="evidence">
            <div className="section-head">
              <h2>{c.estimate.title}</h2>
              <p>{c.estimate.tag}</p>
            </div>
            <div className="evidence-top">
              <div>
                <p className="auc">{ESTIMATE.flagged}</p>
                <p className="auc-plain">{c.estimate.flagged}</p>
                <p>{fill(c.estimate.basis)}</p>
              </div>
              <div className="rates">
                {rates.map(({ copy: [name, detail], value, of }) => (
                  <div key={name}>
                    <div className="rate-head">
                      <span>{name}</span>
                      <b>{value}</b>
                    </div>
                    <div className="rate-bar" aria-hidden="true">
                      <i style={{ width: `${(value / of) * 100}%` }} />
                    </div>
                    <p>{fill(detail)}</p>
                  </div>
                ))}
              </div>
            </div>
            <ul className="limits">
              {c.estimate.notes.map(([title, body]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{fill(body)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="container section">
          <div className="section-head">
            <h2>{c.scope.title}</h2>
          </div>
          <div className="compare">
            {c.scope.cols.map(({ title, items }) => (
              <article key={title}>
                <h3>{title}</h3>
                <ul className="next-list">
                  {items.map((item) => (
                    <li key={item}>{fill(item)}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="section-tint">
          <div className="container">
            <div className="section-head">
              <h2>{c.bias.title}</h2>
              <p>{fill(c.bias.body)}</p>
            </div>
            <div className="compare">
              {sides.map(({ flagged, level }, i) => (
                <article key={c.bias.names[i]}>
                  <h3>{c.bias.names[i]}</h3>
                  <blockquote lang="en">{c.bias.quotes[i]}</blockquote>
                  <dl>
                    {[flagged, level, `${FAIRNESS.example.details}/12`].map((value, k) => (
                      <div key={c.bias.stats[k]}>
                        <dt>{fill(c.bias.stats[k])}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
            <p className="compare-note">{fill(c.bias.fix)}</p>
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <h2>{c.method.title}</h2>
            <p>{c.method.body}</p>
          </div>
          <div className="compare">
            {c.method.rows.map(([name, detail]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>{fill(detail)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <h2>{c.pilot.title}</h2>
            <p>{c.pilot.tag}</p>
          </div>
          <ol className="steps">
            {c.pilot.steps.map(([title, body], i) => (
              <li key={title}>
                <span className="icon-tile">
                  <Icon name={PILOT_ICONS[i]} size={26} />
                </span>
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="container section">
          <h2>{c.sources}</h2>
          <ul className="next-list">
            {SOURCES.map(({ name, url }) => (
              <li key={url}>
                <a href={url}>{name}</a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
