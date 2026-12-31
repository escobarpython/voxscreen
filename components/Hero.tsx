"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HOME } from "@/lib/copy";
import type { Language } from "@/lib/i18n";
import { EXAMPLE, exampleAt, type ExampleLine } from "@/lib/landing/example";
import { useMotionAllowed } from "@/lib/motion/motion";
import Icon from "./Icon";
import MarketScene, { MARKET_PARTS, type MarketPart } from "./scene/MarketScene";

/** Elements already in colour when the page opens. */
const AT_REST: readonly MarketPart[] = ["stand", "girl"];

/** The sentence being spoken: the current word is underlined and the words that name an element are marked once said. */
function Caption({ line, said }: { line: ExampleLine; said: number }) {
  const [from, to] = line.phrase ?? [0, 0];
  const words = (a: number, b: number) =>
    line.words.slice(a, b).map(([text], i) => (
      <span key={a + i}>
        <span className="spoken" data-now={a + i === said - 1 || undefined}>
          {text}
        </span>
        {a + i < b - 1 && " "}
      </span>
    ));
  return (
    <>
      {words(0, from)} {to > from && <span className="spoken-phrase" data-cited={said > from || undefined}>{words(from, to)}</span>} {words(to, line.words.length)}
    </>
  );
}

/**
 * The opening scene. "Hear example" plays a synthetic voice, and each thing it names turns from outline to colour as it is said.
 * Nothing plays by itself. With reduced motion the scene is already complete. Render it with `key={lang}`.
 */
export default function Hero({ lang }: { lang: Language }) {
  const c = HOME[lang];
  const lines = EXAMPLE[lang];
  const moving = useMotionAllowed(true);
  const audio = useRef<HTMLAudioElement>(null);
  const [phase, setPhase] = useState<"rest" | "playing" | "paused" | "done">("rest");
  const [at, setAt] = useState(() => exampleAt(lines, 0));
  const [failed, setFailed] = useState(false);
  const [tried, setTried] = useState(false);

  // Leaving the page or changing the language stops the voice.
  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    let frame = 0;
    const follow = () => {
      const next = exampleAt(lines, audio.current?.currentTime ?? 0);
      setAt((now) => (now.line === next.line && now.said === next.said ? now : next));
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [phase, lines]);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (!element.paused) return element.pause();
    setFailed(false);
    setTried(true);
    element.play().catch((error: unknown) => {
      // Pausing before the clip loads rejects with AbortError, which is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setFailed(true);
        setPhase("rest");
      }
    });
  };

  const started = phase === "playing" || phase === "paused";
  const cited = !moving || phase === "done" ? MARKET_PARTS : started ? at.cited : AT_REST;
  // Until the first click. Without motion the scene is already in colour, so there is nothing to invite to.
  const invite = moving && !tried;
  return (
    <section className="hero" data-block="hero">
      <div className="container hero-grid">
        <h1>{c.title}</h1>
        <MarketScene cited={cited} labels={c.scene.parts} description={c.scene.description} live={started} />
        <div className="hero-actions">
          <p className="hero-note">{c.note}</p>
          <div className="hero-buttons">
            <Link className="button primary" href="/screen">
              <Icon name="mic" /> {c.start}
            </Link>
            <div className="example-cta" data-invite={invite || undefined}>
              <button type="button" className="button outline" data-example aria-describedby="example-voice" onClick={toggle}>
                <Icon name={phase === "playing" ? "pause" : phase === "done" ? "replay" : "play"} /> {phase === "playing" ? c.example.pause : c.example.play}
              </button>
              {invite && (
                <p className="invite" aria-hidden="true">
                  <span>{c.example.invite}</span>
                  <svg viewBox="0 0 44 60" preserveAspectRatio="none" focusable="false">
                    <path d="M3 50C17 55 33 44 30 5M19 18C24 14 28 9 30 4 33 9 37 13 42 16" />
                  </svg>
                </p>
              )}
            </div>
          </div>
          {/* The caption repeats the voice, so screen readers get the whole text once instead of word by word. */}
          <p id="example-voice" className="visually-hidden">
            {c.example.voice} {lines.map((l) => l.words.map(([text]) => text).join(" ")).join(" ")}
          </p>
          <p className="caption" aria-hidden="true">
            {started ? (
              <>
                <b>{c.example.label}</b> <Caption line={lines[at.line]} said={at.said} />
              </>
            ) : (
              c.example.voice
            )}
          </p>
          {failed && (
            <p className="fine" role="alert">
              {c.example.error}
            </p>
          )}
          <audio
            ref={audio}
            src={`/audio/example-${lang}.mp3`}
            preload="none"
            onPlay={() => setPhase("playing")}
            onPause={(e) => !e.currentTarget.ended && setPhase("paused")}
            onEnded={() => setPhase("done")}
          />
        </div>
      </div>
    </section>
  );
}
