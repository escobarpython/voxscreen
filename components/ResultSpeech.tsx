"use client";
import { useEffect, useRef, useState } from "react";
import { RESULT } from "@/lib/copy";
import { localeFor, type Language } from "@/lib/i18n";
import { clipText, clipUrl, resultClips, type SpokenBand } from "@/lib/speech/result-speech";
import Icon from "./Icon";

/** Reads the result aloud, only when asked. Recorded clips first, the browser's own voice if one cannot play. */
export default function ResultSpeech({ lang, band, count }: { lang: Language; band: SpokenBand; count: number | null }) {
  const c = RESULT[lang].speech;
  const clips = resultClips(band, count);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  // Every start and stop gets a new number, so a late event from an old playback is ignored.
  const runRef = useRef(0);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      runRef.current += 1;
      audio?.pause();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const stop = () => {
    runRef.current += 1;
    audioRef.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  };

  const speak = (run: number, from: number) => {
    if (!("speechSynthesis" in window)) {
      setPlaying(false);
      setFailed(true);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clips.slice(from).map((clip) => clipText(lang, clip)).join(" "));
    utter.lang = localeFor[lang];
    utter.rate = 0.9;
    utter.onend = () => runRef.current === run && setPlaying(false);
    utter.onerror = () => {
      if (runRef.current !== run) return;
      setPlaying(false);
      setFailed(true);
    };
    window.speechSynthesis.speak(utter);
  };

  const playFrom = (run: number, at: number) => {
    const audio = audioRef.current;
    if (!audio || runRef.current !== run) return;
    if (at >= clips.length) {
      setPlaying(false);
      return;
    }
    audio.src = clipUrl(lang, clips[at]);
    audio.onended = () => playFrom(run, at + 1);
    audio.play().catch(() => runRef.current === run && speak(run, at));
  };

  const start = () => {
    stop();
    setFailed(false);
    setPlaying(true);
    playFrom(runRef.current, 0);
  };

  return (
    <div>
      <audio ref={audioRef} preload="none" />
      <div className="button-row">
        <button type="button" className="button outline" data-result-speech aria-pressed={playing} onClick={playing ? stop : start}>
          <Icon name={playing ? "stop" : "speaker"} /> {playing ? c.stop : c.play}
        </button>
      </div>
      <p className="fine" role={failed ? "status" : undefined}>
        {failed ? c.error : c.voice}
      </p>
    </div>
  );
}
