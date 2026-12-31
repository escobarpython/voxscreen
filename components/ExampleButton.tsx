"use client";
import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/i18n";
import Icon from "./Icon";

type Copy = { play: string; pause: string; voice: string; error: string };

/** Plays the spoken example only when asked, and always says that the voice is synthetic. Render it with `key={lang}`. */
export default function ExampleButton({ lang, copy }: { lang: Language; copy: Copy }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  // Leaving the page or changing the language stops the voice.
  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (!element.paused) return element.pause();
    setFailed(false);
    element.play().catch((error: unknown) => {
      // Pausing before the clip loads rejects with AbortError, which is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    });
  };

  return (
    <>
      <button type="button" className="button outline" data-example aria-describedby="example-voice" onClick={toggle}>
        <Icon name={playing ? "pause" : "play"} /> {playing ? copy.pause : copy.play}
      </button>
      <p id="example-voice" className="voice-note fine" role="status">
        {failed ? copy.error : copy.voice}
      </p>
      <audio
        ref={audio}
        src={`/audio/example-${lang}.mp3`}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </>
  );
}
