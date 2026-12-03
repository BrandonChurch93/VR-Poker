#!/usr/bin/env node
// A look over every shipped voice cut for a small sound at its head that is not the row's own (the manager's call
// M75, point 6, Dec 2, 2026, 3:38 PM MT). No call, no credits, and no file is written or cut by it.
//
//   node pipeline/sound/headsounds.mjs [--all]
//
// The sign he names: a sounding part in the cut's first 0.1 s, most of its energy above 5 kHz, and a silence after
// it. Read here by the kit's own silence line on the cut (slices of 10 ms by the loudest sample, 40 dB under the
// cut's loudest sample; a silence is 0.05 s or longer). A row is listed when its first sounding part starts in the
// first 0.1 s, a measured silence follows it and more sound follows that, and more than half of the part's energy
// lies above 5 kHz. `--all` prints every row whose first part is followed by a silence, with its share.
import fs from "node:fs";
import path from "node:path";
import { decode } from "./lib/files.mjs";
import { peak } from "../../tools/lib/audiochecks.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const below = config.elevenlabs.checks.silenceBelowPeakDb;
export const HEAD_SECONDS = 0.1;
export const HIGH_HZ = 5000;
export const HIGH_SHARE = 0.5;
export const SILENCE_SECONDS = 0.05;

/**
 * The share of a stretch's energy above `hz`, read on its spectrum (one transform over the whole stretch, a Hann
 * window, zeros added up to a power of two). MEASURED on the laugh's take, 4.00 to 4.03 s of the scene, where the
 * manager read 58 percent: see the record line the command prints.
 */
export const shareAbove = (x, rate, hz) => {
  let n = 1;
  while (n < Math.max(2, x.length)) n *= 2;
  const re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < x.length; i++) re[i] = x[i] * (x.length > 1 ? 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (x.length - 1)) : 1);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; }
  }
  for (let len = 2; len <= n; len *= 2) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  let e = 0, h = 0;
  for (let k = 1; k < n / 2; k++) {
    const p = re[k] * re[k] + im[k] * im[k];
    e += p;
    if ((k * rate) / n >= hz) h += p;
  }
  return e > 0 ? h / e : 0;
};

/** The sounding parts of a cut by the kit's silence line: [{ from, to }] in seconds, parted by silences of 0.05 s or more. */
export const soundingParts = (mono, rate, belowDb = below) => {
  const size = Math.round(0.01 * rate);
  const floor = peak(mono) * Math.pow(10, -belowDb / 20);
  const loud = [];
  for (let s = 0; s * size < mono.length; s++) loud.push(peak(mono.subarray(s * size, Math.min(mono.length, (s + 1) * size))) >= floor);
  const parts = [];
  let a = -1, quiet = 0;
  for (let s = 0; s <= loud.length; s++) {
    if (s < loud.length && loud[s]) { if (a < 0) a = s; quiet = 0; }
    else if (a >= 0) {
      quiet++;
      if (quiet * 0.01 >= SILENCE_SECONDS - 1e-9 || s === loud.length) { parts.push({ from: a * 0.01, to: (s - quiet + 1) * 0.01 }); a = -1; quiet = 0; }
    }
  }
  return parts;
};

/** What the sign reads on one cut, or null when its first sounding part is not followed by a silence and more sound. */
export const headSound = (mono, rate) => {
  const parts = soundingParts(mono, rate);
  if (parts.length < 2) return null;
  const [p, next] = parts;
  if (p.from >= HEAD_SECONDS) return null;
  const share = shareAbove(mono.subarray(Math.round(p.from * rate), Math.round(p.to * rate)), rate, HIGH_HZ);
  return { from: p.from, to: p.to, share, silence: next.from - p.to, sign: share > HIGH_SHARE, whollyInHead: p.to <= HEAD_SECONDS + 1e-9 };
};

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const list = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")).record.voice;
  const all = process.argv.includes("--all");
  const rows = [];
  for (const e of list) {
    const d = decode(path.join(root, e.source));
    const h = headSound(d.mono, d.rate);
    if (h) rows.push({ id: e.id, seconds: d.seconds, ...h });
  }
  const signs = rows.filter((r) => r.sign);
  const say = (r) => `${r.id}: a sounding part at ${r.from.toFixed(2)} to ${r.to.toFixed(2)} s of its ${r.seconds.toFixed(2)} s; ${(r.share * 100).toFixed(0)}% of its energy above ${HIGH_HZ / 1000} kHz; the silence after it ${r.silence.toFixed(2)} s`;
  console.log(`${list.length} shipped voice cuts read (the lossless cut each ships from). ${rows.length} have a first sounding part in the first ${HEAD_SECONDS} s with a measured silence after it and more sound after that.`);
  const small = rows.filter((r) => r.whollyInHead);
  console.log(`Read strictly (the part lies wholly inside the first ${HEAD_SECONDS} s): ${small.length} such parts; ${small.filter((r) => r.sign).length} with more than half of its energy above ${HIGH_HZ / 1000} kHz.`);
  for (const r of small) console.log(`  ${say(r)}${r.sign ? " : THE SIGN" : ""}`);
  console.log(signs.length ? `Read widely (the part starts in the first ${HEAD_SECONDS} s, however long it is): ${signs.length} with more than half of its energy above ${HIGH_HZ / 1000} kHz:` : `Read widely (the part starts in the first ${HEAD_SECONDS} s, however long it is): none with more than half of its energy above ${HIGH_HZ / 1000} kHz.`);
  for (const r of signs) console.log(`  ${say(r)}`);
  if (all) { console.log("All of them, by share:"); for (const r of [...rows].sort((a, b) => b.share - a.share)) console.log(`  ${say(r)}`); }
}
