import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKET_PARTS } from "@/components/scene/MarketScene";
import { HOME } from "@/lib/copy";
import { EXAMPLE, exampleAt } from "@/lib/landing/example";

const LANGS = ["pt", "en", "es"] as const;
const audioPath = (lang: string) => path.resolve(__dirname, `../public/audio/instructions-${lang}.mp3`);

function mp3Info(buf: Buffer) {
  // Skip an ID3v2 tag if present, then read the first MPEG audio frame header.
  let offset = 0;
  if (buf.subarray(0, 3).toString("latin1") === "ID3") {
    offset = 10 + ((buf[6] & 0x7f) << 21) + ((buf[7] & 0x7f) << 14) + ((buf[8] & 0x7f) << 7) + (buf[9] & 0x7f);
  }
  const header = buf.readUInt32BE(offset);
  const sync = (header >>> 21) & 0x7ff;
  const versionBits = (header >>> 19) & 0x3;
  const layerBits = (header >>> 17) & 0x3;
  const bitrateIndex = (header >>> 12) & 0xf;
  const sampleRateIndex = (header >>> 10) & 0x3;
  return { sync, versionBits, layerBits, bitrateIndex, sampleRateIndex };
}

describe("Spoken instructions audio", () => {
  it("ships a playable MP3 for every supported language", () => {
    for (const lang of LANGS) {
      const file = audioPath(lang);
      const size = statSync(file).size;
      expect(size).toBeGreaterThan(50_000);
      const info = mp3Info(readFileSync(file));
      expect(info.sync).toBe(0x7ff);
      expect(info.layerBits).toBe(0b01); // Layer III
      expect(info.bitrateIndex).toBeGreaterThan(0);
      expect(info.sampleRateIndex).toBeLessThan(3);
    }
  });

  it("keeps the total added audio well under 2 MB", () => {
    const total = LANGS.reduce((sum, lang) => sum + statSync(audioPath(lang)).size, 0);
    expect(total).toBeLessThan(2 * 1024 * 1024);
  });

  it("plays the recorded voice first and keeps speech synthesis only as a fallback", () => {
    const source = readFileSync(path.resolve(__dirname, "../components/ScreenView.tsx"), "utf8");
    expect(source).toContain("/audio/instructions-${lang}.mp3");
    expect(source).toContain("speakInstructionsFallback");
    expect(source).toContain("ref={instructionsRef}");
  });

  it("plays the hero example only on request and says the voice is synthetic", () => {
    const source = readFileSync(path.resolve(__dirname, "../components/Hero.tsx"), "utf8");
    expect(source).toContain("/audio/example-${lang}.mp3");
    expect(source).not.toMatch(/autoplay/i);
    for (const lang of LANGS) {
      const file = path.resolve(__dirname, `../public/audio/example-${lang}.mp3`);
      expect(statSync(file).size).toBeLessThan(150_000);
      const info = mp3Info(readFileSync(file));
      expect([info.sync, info.layerBits]).toEqual([0x7ff, 0b01]);
      expect(HOME[lang].example.voice).toMatch(/sint[ée]tica|synthetic/);
    }
  });

  it("times every spoken word and names the five elements in order", () => {
    const manifestOrder = [...MARKET_PARTS];
    for (const lang of LANGS) {
      const lines = EXAMPLE[lang];
      const starts = lines.flatMap((l) => l.words.map(([, start]) => start));
      expect(starts).toEqual([...starts].sort((a, b) => a - b));
      expect(lines.flatMap((l) => l.part ?? [])).toEqual(manifestOrder);
      for (const l of lines) for (const [, start] of l.words) expect(start >= l.start && start < l.end).toBe(true);
      // An element is in colour from the first word that names it, and not before.
      for (const [i, l] of lines.entries()) {
        if (!l.part || !l.phrase) continue;
        const said = l.words[l.phrase[0]][1];
        expect(exampleAt(lines, said - 0.01).cited).toEqual(manifestOrder.slice(0, i - 1));
        expect(exampleAt(lines, said).cited).toEqual(manifestOrder.slice(0, i));
      }
    }
  });
});
