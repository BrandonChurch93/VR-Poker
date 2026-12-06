#!/usr/bin/env node
// The steady level of the tape's hiss, read apart from its loud events (the manager's call M86). No call, no
// credits; it reads sound files and writes nothing.
//
//   node pipeline/sound/hisssteady.mjs [files]        (with no file: the two shipped files of tape.hiss)
//   git show origin/main:public/audio/opus/sfx/tape.hiss.ogg > out/work/sound/old.ogg   (an older loop to hold beside it)
//
// The measure, in the manager's words of M86: the mean of the channels, 90 to 9000 Hz; the level of the middle
// 10 ms slice; the slices more than 10 dB over it and the loudest of them; the level without those slices.
// "Middle" is read as the median. The band is read two ways, because a band has a shape and M86 names none:
// - "sharp": everything outside 90 to 9000 Hz taken out whole (one transform of the file);
// - "mixer": the mixer's own `narrowBand` (tools/lib/mixer.mjs), the two second-order filters the game's band has.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "./lib/files.mjs";
import { narrowBand } from "../../tools/lib/mixer.mjs";
import { db, rms, windowLevelsDb } from "../../tools/lib/audiochecks.mjs";

export const HISS_BAND = [90, 9000];
export const STEADY = Object.freeze({ sliceSeconds: 0.01, overDb: 10, by: "the manager's call M86 (Dec 2, 2026, 4:53 PM MT)" });
export const BANDS = Object.freeze({ sharp: "sharp: nothing outside the band is left", mixer: "mixer: the mixer's narrowBand" });

const medianOf = (list) => {
  const v = [...list].sort((a, b) => a - b);
  return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
};

// A plain radix-2 transform, in place; `back` turns it round.
const fft = (re, im, back = false) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((back ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k;
        const b = a + len / 2;
        const xr = re[b] * cr - im[b] * ci;
        const xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
  if (back) for (let i = 0; i < n; i++) (re[i] /= n), (im[i] /= n);
};

/** The samples with everything outside `low` to `high` Hz taken out whole. Pure. */
export const sharpBand = (samples, [low, high], rate) => {
  let n = 1;
  while (n < samples.length) n <<= 1;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  re.set(samples);
  fft(re, im);
  for (let k = 0; k < n; k++) {
    const hz = ((k <= n / 2 ? k : n - k) * rate) / n;
    if (hz < low || hz > high) re[k] = im[k] = 0;
  }
  fft(re, im, true);
  return Float32Array.from(re.subarray(0, samples.length));
};

/**
 * The steady level of a sound, apart from its loud events: the median slice, the slices more than `overDb` over
 * it (their count, where they lie, the loudest), and the level of the file without those slices. Pure; no ears.
 */
export const steadyLevel = (samples, rate, marks = STEADY) => {
  const size = Math.max(1, Math.round(rate * marks.sliceSeconds));
  const slices = windowLevelsDb(samples, rate, marks.sliceSeconds);
  const middleDb = medianOf(slices);
  const over = [];
  slices.forEach((v, i) => v - middleDb > marks.overDb && over.push(i));
  const out = new Set(over);
  let sum = 0;
  let count = 0;
  for (let s = 0; s < slices.length; s++) {
    if (out.has(s)) continue;
    for (let i = s * size; i < (s + 1) * size; i++) sum += samples[i] * samples[i];
    count += size;
  }
  return {
    middleDb,
    overCount: over.length,
    overFromSeconds: over.length ? over[0] * marks.sliceSeconds : null,
    overToSeconds: over.length ? (over[over.length - 1] + 1) * marks.sliceSeconds : null,
    loudestOverDb: slices.length ? Math.max(...slices) - middleDb : 0,
    wholeDb: db(rms(samples)),
    withoutDb: count ? 10 * Math.log10(sum / count) : -Infinity,
  };
};

/** One file read both ways. */
export const readHiss = (file) => {
  const d = decode(file);
  return {
    file,
    seconds: d.seconds,
    sharp: steadyLevel(sharpBand(d.mono, HISS_BAND, d.rate), d.rate),
    mixer: steadyLevel(Float32Array.from(narrowBand(d.mono, HISS_BAND, d.rate)), d.rate),
  };
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const files = process.argv.length > 2 ? process.argv.slice(2) : ["public/audio/opus/sfx/tape.hiss.ogg", "public/audio/mp3/sfx/tape.hiss.mp3"];
  const f2 = (x) => x.toFixed(2);
  for (const f of files) {
    const r = readHiss(path.resolve(root, f));
    for (const way of ["sharp", "mixer"]) {
      const s = r[way];
      console.log(`${f} (${r.seconds.toFixed(3)} s), band ${HISS_BAND[0]} to ${HISS_BAND[1]} Hz (${BANDS[way]}): middle 10 ms slice ${f2(s.middleDb)} dB; ${s.overCount} slices more than ${STEADY.overDb} dB over it${s.overCount ? ` (${f2(s.overFromSeconds)} to ${f2(s.overToSeconds)} s)` : ""}; the loudest slice ${s.loudestOverDb.toFixed(1)} dB over; the whole file ${f2(s.wholeDb)} dB; without those slices ${f2(s.withoutDb)} dB.`);
    }
  }
}
