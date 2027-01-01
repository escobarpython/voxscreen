"use client";
import { EVIDENCE, FIGURES, SOURCES } from "@/lib/evidence";
import { localeFor } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const NEXT_ICONS = ["look", "care", "clinic"] as const;

export default function EvidenceView() {
  const { lang } = useI18n();
  const c = EVIDENCE[lang];
  const number = new Intl.NumberFormat(localeFor[lang], { maximumFractionDigits: 3 });
  const fill = (text: string) => text.replace(/\{(\w+)\}/g, (_, key: string) => number.format(FIGURES[key as keyof typeof FIGURES]));
  const rates = [FIGURES.sens, FIGURES.spec];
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
              <h2>{c.results.title}</h2>
              <p>{fill(c.results.tag)}</p>
            </div>
            <div className="evidence-top">
              <div>
                <p className="auc">{number.format(FIGURES.auc)}</p>
                <p className="auc-plain">{c.results.auc}</p>
              </div>
              <div className="rates">
                {c.results.rates.map(([name, detail], i) => (
                  <div key={name}>
                    <div className="rate-head">
                      <span>{name}</span>
                      <b>{number.format(rates[i])}%</b>
                    </div>
                    <div className="rate-bar" aria-hidden="true">
                      <i style={{ width: `${rates[i]}%` }} />
                    </div>
                    <p>{detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <section className="container section">
          <div className="section-head">
            <h2>{c.how.title}</h2>
          </div>
          <div className="compare">
            {c.how.steps.map(([title, body], i) => (
              <article key={title}>
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-tint">
          <div className="container">
            <div className="section-head">
              <h2>{c.basis.title}</h2>
            </div>
            <div className="compare">
              {c.basis.cards.map(([title, body]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{fill(body)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <h2>{c.next.title}</h2>
          </div>
          <ol className="steps">
            {c.next.steps.map(([title, body], i) => (
              <li key={title}>
                <span className="icon-tile">
                  <Icon name={NEXT_ICONS[i]} size={26} />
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
