"use client";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { setMotion, useMotionAllowed } from "@/lib/motion/motion";
import HistoryPanel from "./HistoryPanel";
import { useI18n } from "./I18nProvider";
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
        const y = (x: number) =>
          base + Math.sin(x / 120 + phase + offset) * 32 + Math.sin(x / 245 - phase * 0.62 + offset * 0.7) * 13;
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
      <svg ref={ref} className="ribbon-svg" viewBox="0 0 1200 450" preserveAspectRatio="none">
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
        <path d="M28 396H1172" stroke="#141A18" strokeWidth="1" />
        {Array.from({ length: 21 }, (_, i) => (
          <g key={i}>
            <path d={`M${28 + i * 57.2} 396v${i % 2 === 0 ? 14 : 7}`} stroke="#141A18" />
            <text
              x={28 + i * 57.2}
              y="430"
              textAnchor={i === 0 ? "start" : i === 20 ? "end" : "middle"}
              fill="#39423E"
              fontSize="16"
              fontFamily="var(--font-jetbrains)"
            >
              {i % 2 === 0 ? `${i / 2}s` : ""}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function HomeView() {
  const { lang } = useI18n();
  const [tab, setTab] = useState(0);

  const c = {
    pt: {
      title: "Um minuto de conversa, com calma, sobre uma cena de cozinha.",
      body: "Que bom ter você aqui. Olhe uma cena de cozinha e conte, do seu jeito, o que está acontecendo. Em cerca de um minuto, o VoxScreen mostra como foi a sua fala: as pausas, os detalhes da cena que você mencionou e um índice de apoio à triagem. Não existe resposta certa ou errada.",
      start: "Começar com calma",
      demo: "Ver uma amostra",
      ethics: "Triagem indicativa e monitoramento longitudinal. Não é um diagnóstico.",
      how: "Três passos, um minuto.",
      steps: [
        ["Observe a cena", "Olhe com calma e conte o que está acontecendo, do seu jeito."],
        ["Fale por até 60 segundos", "Você pode parar a qualquer momento. Não há resposta certa."],
        ["Veja o mapa da sua fala", "Explore pausas, elementos da cena (ICUs), tom e explicabilidade do modelo."],
      ],
      explore: "O que a voz mostra além das palavras",
      markers: [
        ["Pausas", "O espaço entre trechos de fala. Pausas mais longas aparecem como linhas finas no tempo."],
        ["Tom de voz", "Variabilidade relativa da frequência fundamental (F0 CV) ao longo da fala, sem penalizar tom absoluto."],
        ["Cobertura da cena", "Mede quantos dos 12 elementos-chave da cozinha (ICUs) foram descritos."],
        ["Hesitações", "Sons de preenchimento e palavras repetidas ficam destacados na transcrição."],
      ],
      dark: "As palavras mudam. O fio continua.",
      darkBody: "O protocolo de descrição de cena atravessa idiomas: as palavras mudam, enquanto o ritmo, a densidade informacional e a organização da fala continuam observáveis.",
      samples: "Duas amostras",
      s1: "Fala contínua",
      s2: "Pausas e hesitações",
      sampleBody: "Ouça e compare dois exemplos sintéticos. As gravações percorrem a mesma análise de áudio, ICUs e modelo ONNX.",
      history: "Um histórico ao longo do tempo",
      ethicsTitle: "O que é e o que não é",
      ethicsBody: "VoxScreen é uma ferramenta de pesquisa para triagem vocal indicativa e acompanhamento longitudinal. O modelo ONNX foi treinado em 497 transcrições clínicas do DementiaBank Pitt Corpus (AUC 0,8498 em 5-fold CV), acompanhado de painel complementar de biomarcadores acústicos. Não substitui avaliação clínica nem fornece diagnóstico.",
      footer: "Triagem vocal de pesquisa · Não diagnóstico",
    },
    en: {
      title: "A calm, one-minute conversation about a kitchen scene.",
      body: "Welcome. Look at a kitchen scene and tell, in your own words, what is happening. In about a minute, VoxScreen shows how your speech went: the pauses, the details of the scene you mentioned, and an index that supports screening. There is no right or wrong answer.",
      start: "Start when you are ready",
      demo: "View a sample",
      ethics: "Indicative screening & longitudinal monitoring. Not a diagnosis.",
      how: "Three steps, one minute.",
      steps: [
        ["Observe the scene", "Take your time and describe what is happening in your own words."],
        ["Speak for up to 60 seconds", "You may stop at any time. There is no right answer."],
        ["See a map of your speech", "Explore pauses, scene units (ICUs), pitch stability, and model explainability."],
      ],
      explore: "What the voice shows beyond words",
      markers: [
        ["Pauses", "Space between stretches of speech. Longer pauses appear as thin marks on the timeline."],
        ["Pitch stability", "Relative pitch variability (F0 CV) over time rather than absolute pitch thresholds."],
        ["Scene coverage", "Measures how many of the 12 kitchen Information Content Units (ICUs) were described."],
        ["Hesitations", "Fillers and repeated words are highlighted in the transcript."],
      ],
      dark: "Words change. The thread holds.",
      darkBody: "A scene-description protocol can travel across languages: the words change while speech rhythm, information density, and structure remain observable.",
      samples: "Two samples",
      s1: "Continuous speech",
      s2: "Pauses and hesitations",
      sampleBody: "Listen to and compare two synthetic examples. Both run through the same audio DSP, ICU analysis, and ONNX model.",
      history: "A view of history over time",
      ethicsTitle: "What it is and what it is not",
      ethicsBody: "VoxScreen is a research tool for indicative vocal screening and longitudinal monitoring. Its ONNX classifier was trained on 497 clinical transcripts from the DementiaBank Pitt Corpus (5-fold CV AUC 0.8498), paired with a complementary acoustic biomarkers & quality panel. It is not a clinical diagnosis.",
      footer: "Research vocal screening · Not a diagnosis",
    },
    es: {
      title: "Un minuto de conversación, con calma, sobre una escena de cocina.",
      body: "Qué bueno tenerte aquí. Mira una escena de cocina y cuenta, a tu manera, lo que sucede. En alrededor de un minuto, VoxScreen muestra cómo fue tu habla: las pausas, los detalles de la escena que mencionaste y un índice de apoyo al cribado. No hay respuestas correctas ni incorrectas.",
      start: "Comenzar con calma",
      demo: "Ver una muestra",
      ethics: "Cribado indicativo y seguimiento longitudinal. No es un diagnóstico.",
      how: "Tres pasos, un minuto.",
      steps: [
        ["Observa la escena", "Mírala con calma y cuenta lo que ocurre con tus propias palabras."],
        ["Habla hasta 60 segundos", "Puedes parar cuando quieras. No hay una respuesta correcta."],
        ["Mira el mapa de tu habla", "Explora pausas, elementos de la escena (ICUs), tono y explicabilidad del modelo."],
      ],
      explore: "Lo que la voz muestra más allá de las palabras",
      markers: [
        ["Pausas", "El espacio entre tramos de habla. Las pausas largas aparecen como líneas finas en el tiempo."],
        ["Estabilidad tonal", "Variabilidad relativa de la frecuencia fundamental (F0 CV) en lugar de umbrales de tono absoluto."],
        ["Cobertura de escena", "Mide cuántos de los 12 elementos clave de la cocina (ICUs) se describieron."],
        ["Vacilaciones", "Las muletillas y palabras repetidas se destacan en la transcripción."],
      ],
      dark: "Las palabras cambian. El hilo permanece.",
      darkBody: "Un protocolo de descripción de escenas puede recorrer varios idiomas: cambian las palabras, mientras el ritmo y la organización del habla siguen siendo observables.",
      samples: "Dos muestras",
      s1: "Habla fluida",
      s2: "Pausas y vacilaciones",
      sampleBody: "Escucha y compara dos ejemplos sintéticos. Ambos pasan por el mismo análisis de audio, ICUs y modelo ONNX.",
      history: "Una vista del historial a lo largo del tiempo",
      ethicsTitle: "Qué es y qué no es",
      ethicsBody: "VoxScreen es una herramienta de investigación para cribado vocal indicativo y seguimiento longitudinal. Su modelo ONNX fue evaluado por validación cruzada en 497 transcripciones clínicas en inglés del DementiaBank Pitt Corpus (AUC 0,8498 en 5-fold CV). El uso en español y portugués es una adaptación cross-lingual experimental aún sin validación clínica prospectiva. No sustituye una evaluación profesional ni constituye un diagnóstico.",
      footer: "Cribado vocal de investigación · No diagnóstico",
    },
  }[lang];

  const detail = useMemo(() => c.markers[tab], [c.markers, tab]);

  return (
    <>
      <SiteHeader />
      <main className="container">
        <section className="hero">
          <div className="hero-copy">
            <h1>{c.title}</h1>
            <p className="hero-lede">{c.body}</p>
            <div className="hero-actions">
              <Link className="button primary" href="/screen">
                {c.start}
              </Link>
              <Link className="button outline" href="/screen?sample=1">
                {c.demo}
              </Link>
              <p className="ethics-inline">{c.ethics}</p>
            </div>
          </div>
          <Ribbon />
          <p className="ribbon-caption">
            {lang === "pt"
              ? "Na cozinha, uma criança tenta alcançar o pote de biscoitos…"
              : lang === "en"
                ? "In the kitchen, a child reaches for the cookie jar…"
                : "En la cocina, un niño intenta alcanzar el tarro de galletas…"}
          </p>
        </section>

        <section id="how" className="landing-section">
          <div className="section-heading">
            <h2>{c.how}</h2>
          </div>
          <div className="how-grid">
            {c.steps.map((s, i) => (
              <article className="how-step" key={s[0]}>
                <span className="step-num">{i + 1}</span>
                <h3>{s[0]}</h3>
                <p className="body-copy">{s[1]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section">
          <div className="section-heading">
            <h2>{c.explore}</h2>
          </div>
          <div className="sheet explorer">
            <div className="explorer-tabs" role="tablist">
              {c.markers.map((m, i) => (
                <button key={m[0]} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}>
                  {m[0]}
                </button>
              ))}
            </div>
            <div className="explorer-detail" role="tabpanel">
              <div className={`mini-visual mini-visual-${tab}`} aria-hidden="true">
                {tab === 0 ? (
                  <div className="pause-visual">
                    {Array.from({ length: 17 }, (_, i) => (
                      <Fragment key={i}>
                        <i style={{ height: `${24 + Math.abs(Math.sin(i * 0.82)) * 50}px` }} />
                        {[4, 10, 14].includes(i) && <b className={i === 14 ? "long-gap" : "short-gap"} />}
                      </Fragment>
                    ))}
                  </div>
                ) : tab === 1 ? (
                  <svg className="pitch-visual" viewBox="0 0 520 100" preserveAspectRatio="none">
                    <path d="M0 62 C40 64 48 34 91 42 S145 73 182 49 S236 18 271 39 S326 76 364 54 S418 30 456 44 S493 58 520 32" fill="none" stroke="#177B5C" strokeWidth="4" />
                    <path d="M0 78 C70 68 118 89 176 71 S285 65 342 79 S445 68 520 73" fill="none" stroke="#BF7D12" strokeWidth="2" strokeDasharray="5 7" />
                  </svg>
                ) : tab === 2 ? (
                  <div className="token-visual">
                    <span className="unique">boy</span>
                    <span className="unique">stool</span>
                    <span className="unique">cookies</span>
                    <span className="unique">sink</span>
                    <span className="unique">kettle</span>
                    <span className="unique">cat</span>
                  </div>
                ) : (
                  <p className="phrase-visual">
                    “É… na cozinha tem uma criança… <span className="hesitation">hã</span> tentando pegar… <span className="repetition">o pote, o pote</span>.”
                  </p>
                )}
              </div>
              <h3>{detail[0]}</h3>
              <p>{detail[1]}</p>
              <p className="body-copy">
                {lang === "pt"
                  ? "As medidas descrevem esta gravação e não determinam uma condição de saúde."
                  : lang === "en"
                    ? "These measures describe this recording and do not determine a health condition."
                    : "Estas medidas describen esta grabación y no determinan una condición de salud."}
              </p>
            </div>
          </div>
        </section>

        <section className="dark-band">
          <div className="container">
            <h2>{c.dark}</h2>
            <p>{c.darkBody}</p>
            <div className="language-score">
              {(
                [
                  ["Português", "O fio da fala"],
                  ["English", "The thread of speech"],
                  ["Español", "El hilo del habla"],
                ] as const
              ).map(([name, phrase]) => (
                <p key={name}>
                  <small>{name}</small>
                  <br />
                  {phrase}
                </p>
              ))}
            </div>
            <p>DementiaBank Pitt Corpus (n=497, AUC 0.8498) · Dopke et al., PUCRS · ERAMIA-RS 2025</p>
          </div>
        </section>

        <section className="landing-section">
          <div className="section-heading">
            <h2>{c.samples}</h2>
            <p>{c.sampleBody}</p>
          </div>
          <div className="sheet sample-pair">
            {([1, 2] as const).map((n) => (
              <article className="sample-half" key={n}>
                <div className={`sample-line sample-line-${n}`} aria-hidden="true">
                  {Array.from({ length: 30 }, (_, i) => (
                    <Fragment key={i}>
                      {n === 2 && [5, 11, 18, 24].includes(i) && <b className={i === 18 ? "long-gap" : "short-gap"} />}
                      <i style={{ height: `${8 + (n === 1 ? Math.abs(Math.sin(i * 0.5)) * 26 : Math.abs(Math.sin(i * 0.32)) * 18)}px` }} />
                    </Fragment>
                  ))}
                </div>
                <h3>{n === 1 ? c.s1 : c.s2}</h3>
                <p>
                  {n === 1
                    ? lang === "pt"
                      ? "Uma descrição com fluxo contínuo e poucas pausas longas."
                      : lang === "en"
                        ? "A description with a steady flow and few long pauses."
                        : "Una descripción continua con pocas pausas largas."
                    : lang === "pt"
                      ? "Uma descrição com mais pausas, hesitações e repetições."
                      : lang === "en"
                        ? "A description with more pauses, hesitations and repetitions."
                        : "Una descripción con más pausas, vacilaciones y repeticiones."}
                </p>
                <Link className="button outline" href={`/screen?sample=${n}`}>
                  {lang === "pt" ? `Explorar amostra ${n}` : lang === "en" ? `Explore sample ${n}` : `Explorar muestra ${n}`}
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="history" className="landing-section">
          <div className="section-heading">
            <h2>{c.history}</h2>
          </div>
          <div className="sheet history-preview">
            <HistoryPanel />
          </div>
        </section>

        <section className="landing-section ethics-section">
          <h2>{c.ethicsTitle}</h2>
          <p>{c.ethicsBody}</p>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container footer-row">
          <strong className="brand">VoxScreen</strong>
          <span>{c.footer}</span>
          <button type="button" className="button quiet" onClick={() => setMotion(document.documentElement.dataset.motion === "off")}>
            {lang === "en" ? "Pause motion" : lang === "es" ? "Pausar movimiento" : "Pausar movimento"}
          </button>
        </div>
      </footer>
    </>
  );
}
