export type Track = {
  hopSec: number;
  level: Float32Array;
  f0: Float32Array;
};

export type AudioQualityReason =
  | "silence"
  | "low_snr"
  | "too_short"
  | "low_speech"
  | "clipping";

export type AudioQuality = {
  status: "ok" | "warning" | "rejected";
  snrDb: number;
  durationSec: number;
  speechDurationSec: number;
  clippingRatio: number;
  reasons: AudioQualityReason[];
};

const TARGET_RMS = 0.1; // ~ -20 dBFS
const MIN_SIGNAL_RMS = 0.0003;
const MIN_SIGNAL_PEAK = 0.001;
const MAX_NORM_GAIN = 120;

function meanOf(values: ArrayLike<number>): number {
  if (!values.length) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}

function stdOf(values: ArrayLike<number>): number {
  if (!values.length) return 0;
  const avg = meanOf(values);
  let sumSq = 0;
  for (let i = 0; i < values.length; i++) {
    const diff = values[i] - avg;
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq / values.length);
}

/**
 * Pure DSP analysis of mono speech audio.
 * Includes RMS normalization, adaptive noise-floor VAD, SNR estimation,
 * Audio Quality Gate, pitch periodicity (F0, CV, jitter), and pause rates per minute.
 */
export function analyzeSignal(mono: Float32Array, sr: number) {
  const n = mono.length;
  const durationSec = sr > 0 ? n / sr : 0;

  // 1. Inspect raw signal for clipping and absolute silence before normalization
  let rawSumSq = 0;
  let rawPeak = 0;
  let clippedSamples = 0;
  for (let i = 0; i < n; i++) {
    const v = mono[i];
    const abs = Math.abs(v);
    rawSumSq += v * v;
    if (abs > rawPeak) rawPeak = abs;
    if (abs >= 0.99) clippedSamples++;
  }
  const rawRms = n > 0 ? Math.sqrt(rawSumSq / n) : 0;
  const clippingRatio = n > 0 ? clippedSamples / n : 0;
  const isSilent = rawRms < MIN_SIGNAL_RMS || rawPeak < MIN_SIGNAL_PEAK;

  // 2. Volume normalization toward TARGET_RMS (~ -20 dBFS), capped to avoid amplifying digital silence
  let gain = 1;
  if (!isSilent && rawRms > 0) {
    const desiredGain = TARGET_RMS / rawRms;
    const peakSafeGain = rawPeak > 0 ? 0.98 / rawPeak : MAX_NORM_GAIN;
    gain = Math.min(desiredGain, peakSafeGain, MAX_NORM_GAIN);
  }
  const norm = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    norm[i] = mono[i] * gain;
  }

  // 3. Short-time RMS and Zero-Crossing Rate (25 ms frame, 10 ms hop)
  const frame = Math.max(1, Math.round(sr * 0.025));
  const hop = Math.max(1, Math.round(sr * 0.01));
  const frameCount = Math.max(0, Math.floor((n - frame) / hop) + 1);
  const rms = new Float32Array(frameCount);
  let zcrSum = 0;

  for (let i = 0; i < frameCount; i++) {
    let energy = 0;
    let crossings = 0;
    let prev = norm[i * hop];
    for (let j = 0; j < frame; j++) {
      const sample = norm[i * hop + j];
      energy += sample * sample;
      if ((sample >= 0) !== (prev >= 0)) crossings++;
      prev = sample;
    }
    rms[i] = Math.sqrt(energy / frame);
    zcrSum += crossings / frame;
  }

  // 4. Adaptive noise floor & SNR estimation via percentiles
  const sorted = Float32Array.from(rms).sort();
  const quantile = (f: number) =>
    frameCount > 0 ? sorted[Math.min(frameCount - 1, Math.floor(frameCount * f))] ?? 0 : 0;

  const p05 = quantile(0.05);
  const p15 = quantile(0.15);
  const p90 = quantile(0.9);

  // If continuous speech has very little silence (<15%), fall back to P05 for noise floor
  const noiseFloor = p15 < p90 * 0.6 ? p15 : p05;
  // Fluent speech can pause for less than 15% of the time, so P15 may be speech. P05 still falls in a pause.
  const snrDb = isSilent
    ? 0
    : Math.max(0, Math.min(60, 20 * Math.log10(Math.max(1e-7, p90) / Math.max(1e-7, p05))));

  // Adaptive VAD threshold sitting cleanly above constant background noise
  const rawGate = Math.max(
    0.004,
    noiseFloor * 1.65,
    noiseFloor + (p90 - noiseFloor) * 0.2
  );
  const gate = isSilent ? Infinity : Math.min(rawGate, Math.max(0.004, p90 * 0.65));

  // 5. Voice Activity Detection (merge micro-gaps < 150 ms, drop blips < 60 ms)
  const segments: { startSec: number; endSec: number }[] = [];
  for (let i = 0, open = -1; i <= frameCount; i++) {
    const active = i < frameCount && rms[i] > gate;
    if (active && open < 0) open = i;
    if (!active && open >= 0) {
      const seg = {
        startSec: (open * hop) / sr,
        endSec: Math.min(n, i * hop + frame * 0.4) / sr,
      };
      const last = segments.at(-1);
      if (last && seg.startSec - last.endSec < 0.15) {
        last.endSec = seg.endSec;
      } else {
        segments.push(seg);
      }
      open = -1;
    }
  }
  const voiced = segments.filter((seg) => seg.endSec - seg.startSec >= 0.06);

  // 6. Pitch estimation: box-decimate to ~8 kHz, normalized autocorrelation with octave guard
  const decimate = Math.max(1, Math.round(sr / 8000));
  const rate = sr / decimate;
  const decimated = new Float32Array(Math.floor(n / decimate));
  for (let i = 0; i < decimated.length; i++) {
    let acc = 0;
    for (let j = 0; j < decimate; j++) acc += norm[i * decimate + j];
    decimated[i] = acc / decimate;
  }

  const hopSec = 0.05;
  const trackLen = Math.ceil(durationSec / hopSec);
  const level = new Float32Array(trackLen);
  const f0 = new Float32Array(trackLen);
  const win = Math.round(rate * 0.04);
  const lo = Math.floor(rate / 400);
  const hi = Math.floor(rate / 65);
  const corr = new Float32Array(hi + 2);

  let segIdx = 0;
  for (let t = 0; t < trackLen; t++) {
    const at = t * hopSec;
    const frameRms = rms[Math.min(frameCount - 1, Math.round((at * sr) / hop))] ?? 0;
    level[t] = isSilent ? 0 : Math.min(1, frameRms / (p90 * 1.35 || 1));

    while (segIdx < voiced.length && voiced[segIdx].endSec < at) segIdx++;
    if (!(segIdx < voiced.length && at >= voiced[segIdx].startSec)) {
      level[t] = 0;
      continue;
    }
    if (frameRms < gate * 1.1) continue;

    const startIdx = Math.round(at * rate);
    if (startIdx + win + hi + 1 >= decimated.length) continue;

    let bestCorr = 0;
    for (let lag = lo - 1; lag <= hi + 1; lag++) {
      let xy = 0;
      let xx = 1e-9;
      let yy = 1e-9;
      for (let j = 0; j < win; j++) {
        const a = decimated[startIdx + j];
        const b = decimated[startIdx + j + lag];
        xy += a * b;
        xx += a * a;
        yy += b * b;
      }
      corr[lag] = xy / Math.sqrt(xx * yy);
      if (lag >= lo && lag <= hi && corr[lag] > bestCorr) bestCorr = corr[lag];
    }

    if (bestCorr < 0.45) continue;
    for (let lag = lo; lag <= hi; lag++) {
      if (corr[lag] >= bestCorr * 0.87 && corr[lag] >= corr[lag - 1] && corr[lag] > corr[lag + 1]) {
        const denom = 2 * (corr[lag - 1] - 2 * corr[lag] + corr[lag + 1]) || 1;
        const delta = Math.max(-0.5, Math.min(0.5, (corr[lag - 1] - corr[lag + 1]) / denom));
        f0[t] = rate / (lag + delta);
        break;
      }
    }
  }

  // Median filter over 5-frame pitch window to remove isolated pitch tracker jumps
  const rawF0 = Float32Array.from(f0);
  for (let t = 0; t < trackLen; t++) {
    if (!rawF0[t]) continue;
    const neighborhood: number[] = [];
    for (let j = t - 2; j <= t + 2; j++) {
      if (rawF0[j]) neighborhood.push(rawF0[j]);
    }
    neighborhood.sort((a, b) => a - b);
    f0[t] = neighborhood[neighborhood.length >> 1];
  }

  // 7. Pause and pitch variability metrics
  const pauses = voiced
    .slice(1)
    .map((seg, i) => ({
      startSec: voiced[i].endSec,
      endSec: seg.startSec,
      durationMs: (seg.startSec - voiced[i].endSec) * 1000,
    }))
    .filter((p) => p.durationMs >= 150);

  const hz = f0.filter((v) => v > 0);
  const meanF0Hz = meanOf(hz);
  const f0StdHz = stdOf(hz);
  const f0Cv = meanF0Hz > 0 ? f0StdHz / meanF0Hz : 0;

  // Local relative pitch jitter across consecutive voiced frames
  let jitterSum = 0;
  let jitterPairs = 0;
  for (let t = 1; t < trackLen; t++) {
    if (f0[t] > 0 && f0[t - 1] > 0 && meanF0Hz > 0) {
      jitterSum += Math.abs(f0[t] - f0[t - 1]) / meanF0Hz;
      jitterPairs++;
    }
  }
  const jitter = jitterPairs > 0 ? jitterSum / jitterPairs : 0;

  const speechDurationSec = voiced.reduce((sum, seg) => sum + (seg.endSec - seg.startSec), 0);
  const pausesOver500 = pauses.filter((p) => p.durationMs > 500).length;
  const pausesOver1000 = pauses.filter((p) => p.durationMs > 1000).length;
  const durationMin = Math.max(1 / 60, durationSec / 60);
  const pausesPerMin = pausesOver500 / durationMin;
  const longPausesPerMin = pausesOver1000 / durationMin;

  // 8. Audio Quality Gate
  const rejectReasons: AudioQualityReason[] = [];
  const warnReasons: AudioQualityReason[] = [];

  if (isSilent) rejectReasons.push("silence");
  if (durationSec < 10) rejectReasons.push("too_short");
  if (speechDurationSec < 6) rejectReasons.push("low_speech");
  if (!isSilent && snrDb < 5) rejectReasons.push("low_snr");
  if (clippingRatio > 0.15) rejectReasons.push("clipping");

  if (rejectReasons.length === 0) {
    if (snrDb < 10) warnReasons.push("low_snr");
    if (clippingRatio > 0.03) warnReasons.push("clipping");
    if (durationSec < 15) warnReasons.push("too_short");
  }

  const quality: AudioQuality = {
    status: rejectReasons.length > 0 ? "rejected" : warnReasons.length > 0 ? "warning" : "ok",
    snrDb: Math.round(snrDb * 10) / 10,
    durationSec: Math.round(durationSec * 10) / 10,
    speechDurationSec: Math.round(speechDurationSec * 10) / 10,
    clippingRatio: Math.round(clippingRatio * 1000) / 1000,
    reasons: rejectReasons.length > 0 ? rejectReasons : warnReasons,
  };

  return {
    durationSec,
    speechDurationSec,
    pauses,
    pausesOver500,
    pausesOver1000,
    pausesPerMin,
    longPausesPerMin,
    meanPauseMs: meanOf(pauses.map((p) => p.durationMs)),
    maxPauseMs: pauses.length > 0 ? Math.max(...pauses.map((p) => p.durationMs)) : 0,
    speechSegments: voiced,
    speechToSilenceRatio: speechDurationSec / Math.max(0.001, durationSec - speechDurationSec),
    rmsMean: meanOf(rms),
    rmsStd: stdOf(rms),
    zcrMean: frameCount > 0 ? zcrSum / frameCount : 0,
    meanF0Hz,
    f0StdHz,
    f0Cv,
    jitter,
    snrDb: quality.snrDb,
    clippingRatio: quality.clippingRatio,
    quality,
    track: { hopSec, level, f0 } as Track,
  };
}
