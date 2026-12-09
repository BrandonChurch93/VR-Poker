// cutfirst.mjs (the lead's B4117 (3), Dec 8, 2026): the first burst of a take bought and not kept, cut as one breath by
// the pipeline's own cut rules, and measured. Scratch (B3599); no call; run from the clone's root:
//   node pipeline/sound/scratch/look/mend/b4057/cutfirst.mjs <take.wav> [...] -- <id> [...]
// The cut: from 0.03 s before the first burst's start to 0.12 s after its end (the pads of planCuts,
// pipeline/sound/lib/scene.mjs: lead 0.03, tail 0.12), by the command of pipeline/sound/sound.mjs line 689 (-ss and -t
// before -i, a 5 ms fade at each end, 16-bit WAV at the take's own rate), written under out/work/sound/b4117/.
// The burst's bounds are faceFields' (pipeline/sound/lib/noword.mjs): the runs the stop-start check counts.
// After `--`: ids whose cut under audio/voice/cuts is measured beside them by the same counters.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
const { burstsOf, faceFields, noWordReasons, stopStartOf } = await import(pathToFileURL(path.resolve("pipeline/sound/lib/noword.mjs")).href);
const wav = (b) => {
  let o = 12, fmt = null, data = null;
  while (o + 8 <= b.length) { const id = b.toString("latin1", o, o + 4), n = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) }; if (id === "data") { data = b.subarray(o + 8, Math.min(b.length, o + 8 + n)); } o += 8 + n + (n & 1); }
  const n = Math.floor(data.length / 2 / fmt.ch); const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2); mono[i] = s / fmt.ch / 32768; }
  return { mono, rate: fmt.rate, seconds: n / fmt.rate };
};
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -120);
// Level pulses: RMS in 10 ms slices smoothed over 3; a pulse is a local top within 20 dB of the loudest slice that
// stands `dip` dB or more over the lowest slice between it and the pulse before it (and after it, to the next).
const pulsesOf = (mono, rate, dip) => {
  const step = Math.round(rate * 0.01), n = Math.floor(mono.length / step), lv = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let k = i * step; k < (i + 1) * step; k++) s += mono[k] * mono[k]; lv.push(Math.sqrt(s / step)); }
  const sm = lv.map((_, i) => { const a = lv.slice(Math.max(0, i - 1), i + 2); return db(Math.sqrt(a.reduce((t, x) => t + x * x, 0) / a.length)); });
  const top = Math.max(...sm); const tops = [];
  let lastTop = null, low = Infinity;
  for (let i = 0; i < n; i++) {
    const isTop = sm[i] >= top - 20 && (i === 0 || sm[i] > sm[i - 1]) && (i === n - 1 || sm[i] >= sm[i + 1]);
    if (lastTop !== null) low = Math.min(low, sm[i]);
    if (!isTop) continue;
    if (lastTop === null) { tops.push(i); lastTop = i; low = sm[i]; continue; }
    if (sm[lastTop] - low >= dip && sm[i] - low >= dip) { tops.push(i); lastTop = i; low = sm[i]; }
    else if (sm[i] > sm[lastTop]) { tops[tops.length - 1] = i; lastTop = i; low = sm[i]; }
  }
  return { tops: tops.map((i) => Math.round((i + 0.5) * 10)), topDb: Math.round(top * 10) / 10 };
};
// Voicing: frames of 40 ms every 10 ms; a frame is voiced where its level is within 25 dB of the loudest frame and the
// normalised autocorrelation has a top of 0.5 or more at a lag of 70 to 400 Hz. Returns the voiced runs and the pitch.
const voicedOf = (mono, rate) => {
  const win = Math.round(rate * 0.04), hop = Math.round(rate * 0.01), lo = Math.floor(rate / 400), hi = Math.ceil(rate / 70);
  const frames = []; let loud = 0;
  for (let s = 0; s + win <= mono.length; s += hop) {
    let e = 0; for (let k = s; k < s + win; k++) e += mono[k] * mono[k];
    let best = 0, lag = 0;
    if (e > 0) for (let L = lo; L <= hi; L++) { let c = 0, e2 = 0; for (let k = s; k + L < s + win; k++) { c += mono[k] * mono[k + L]; } for (let k = s + L; k < s + win; k++) e2 += mono[k] * mono[k]; let e1 = 0; for (let k = s; k + L < s + win; k++) e1 += mono[k] * mono[k]; const r = c / Math.sqrt(e1 * e2 || 1); if (r > best) { best = r; lag = L; } }
    const rms = Math.sqrt(e / win); loud = Math.max(loud, rms);
    let z = 0; for (let k = s + 1; k < s + win; k++) if ((mono[k] >= 0) !== (mono[k - 1] >= 0)) z++;
    frames.push({ t: s / rate, rms, r: best, hz: lag ? rate / lag : 0, zcr: z / (win / rate) });
  }
  const sounding = frames.filter((f) => db(f.rms) >= db(loud) - 25);
  const voiced = sounding.filter((f) => f.r >= 0.5);
  const runs = []; for (const f of voiced) { const last = runs[runs.length - 1]; if (last && f.t - last[1] <= 0.0101) last[1] = f.t; else runs.push([f.t, f.t]); }
  const med = (a) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : 0);
  return { frames: frames.length, sounding: sounding.length, voiced: voiced.length, runs: runs.map(([a, b]) => [Math.round(a * 1000), Math.round(b * 1000) + 40]), medR: Math.round(med(sounding.map((f) => f.r)) * 100) / 100, maxR: Math.round(Math.max(0, ...sounding.map((f) => f.r)) * 100) / 100, medHz: Math.round(med(voiced.map((f) => f.hz))), zcr: Math.round(med(sounding.map((f) => f.zcr))) };
};
const say = (name, c) => {
  const b = burstsOf(c.mono, c.rate), v = voicedOf(c.mono, c.rate), ff = faceFields(c.mono, c.rate), ss = stopStartOf(b);
  const p6 = pulsesOf(c.mono, c.rate, 6), p3 = pulsesOf(c.mono, c.rate, 3);
  console.log(`MEASURED ${name}: ${c.seconds.toFixed(3)} s; the wordless check (stop-start): ${ss.named ? "NAMED by " + ss.why.join("; ") : "not named"}; bursts ${b.count}: lengths ${b.lengths.join(", ")} s, gaps ${b.gaps.join(", ") || "none"} s, at ${JSON.stringify(ff.bursts)}; level pulses with a dip of 6 dB between: ${p6.tops.length} at ${p6.tops.join(", ")} ms; with a dip of 3 dB: ${p3.tops.length} at ${p3.tops.join(", ")} ms; loudest slice ${p6.topDb} dB; voiced frames (pitch 70 to 400 Hz, autocorrelation 0.5 or more) ${v.voiced} of ${v.sounding} sounding frames (${v.frames} in all), voiced runs ${v.runs.length}: ${v.runs.map(([a, z]) => a + "-" + z).join(", ") || "none"} ms; autocorrelation median ${v.medR}, highest ${v.maxR}`);
};
const args = process.argv.slice(2), cutAt = args.indexOf("--");
const takes = cutAt < 0 ? args : args.slice(0, cutAt), ids = cutAt < 0 ? [] : args.slice(cutAt + 1);
fs.mkdirSync("out/work/sound/b4117", { recursive: true });
for (const take of takes) {
  const whole = wav(execFileSync("ffmpeg", ["-v", "error", "-i", take, "-ac", "1", "-f", "wav", "-c:a", "pcm_s16le", "-"], { maxBuffer: 1 << 28 }));
  const first = faceFields(whole.mono, whole.rate).bursts[0];
  const start = Math.max(0, first[0] - 0.03), end = Math.min(whole.seconds, first[1] + 0.12), len = Math.max(0.02, end - start);
  const out = `out/work/sound/b4117/${path.basename(take).replace(/\.wav$/, "")}.firstburst.wav`;
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(start), "-t", String(len), "-i", take, "-af", `afade=t=in:st=0:d=0.005,afade=t=out:st=${Math.max(0, len - 0.005)}:d=0.005`, "-c:a", "pcm_s16le", out]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  console.log(`CUT ${take} (${whole.seconds.toFixed(3)} s, ${whole.rate} Hz): its first burst stands at ${first[0]} to ${first[1]} s; cut ${start.toFixed(3)} to ${end.toFixed(3)} s -> ${out}`);
  say(`the cut ${out}`, wav(fs.readFileSync(out)));
}
for (const id of ids) say(`${id}, the cut audio/voice/cuts/${id}.wav as it ships`, wav(fs.readFileSync(`audio/voice/cuts/${id}.wav`)));
