"""Render the spoken-result clips from lib/speech/result-speech.json with Kokoro-82M (Apache 2.0).
Usage: python render_result_speech.py <result-speech.json> <output dir> [language] [clip name]
Run one process per language to render in parallel."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from kokoro import KPipeline
from misaki import espeak
SR = 24000
copy = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")); out = Path(sys.argv[2])
only_lang, only_clip = (sys.argv[3:] + [None, None])[:2]
def trim(a):
    i = np.where(np.abs(a) > 0.01 * np.abs(a).max())[0]
    return a[max(0, i[0] - int(.03 * SR)) : i[-1] + int(.06 * SR)]
for lang, code, voice in (("en", "a", "af_heart"), ("pt", "p", "pf_dora"), ("es", "e", "ef_dora")):
    if only_lang and lang != only_lang:
        continue
    pipe = KPipeline(lang_code=code, repo_id="hexgrad/Kokoro-82M")
    if lang == "es":
        pipe.g2p = espeak.EspeakG2P(language="es-419")
    (out / lang).mkdir(parents=True, exist_ok=True)
    clips = {f"count-{i}": t for i, t in enumerate(copy[lang]["count"])} | copy[lang]["outcome"]
    for name, text in clips.items():
        if only_clip and name != only_clip:
            continue
        parts = [np.zeros(int(.1 * SR), dtype=np.float32)]
        for sentence in text.replace(". ", ".|").split("|"):
            audio = np.concatenate([np.asarray(a) for _, _, a in pipe(sentence, voice=voice, speed=0.9)]).astype(np.float32)
            parts += [trim(audio), np.zeros(int(.38 * SR), dtype=np.float32)]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-18:TP=-2", "-ar", str(SR), "-b:a", "48k", str(out / lang / f"{name}.mp3")], input=np.concatenate(parts).tobytes(), check=True)
