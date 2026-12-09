// The lead's B4818 (2), Dec 9, 2026: TRIALS only, 0 credits, no call, nothing into the shipped tree, no rule of any
// tool changed. From each of F1.17's first two takes (bought Dec 7) the SECOND burst, as the stop-start check counts
// bursts (faceFields of pipeline/sound/lib/noword.mjs), with KEEP seconds of the take kept each side and a linear
// fade of FADE seconds at both ends; each once more raised to D2.r04's loudness; and one wav of six parts with half
// a second of digital silence between them. Run from the clone's root: node <this> <out folder>.
// Numbers only; nobody in the build can hear. How any of it sounds: UNKNOWN.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { readWav, writeWav } from "./wav16.mjs";
const { faceFields, burstsOf, noWordReasons, pitchedShare, BREATH9 } = await import(path.resolve("pipeline/sound/lib/noword.mjs"));
const { loudness } = await import(path.resolve("pipeline/sound/lib/files.mjs"));

const KEEP = 0.05; // the lead's number
const FADE = 0.05; // my choice (see the README): the whole kept part, so no sample of the burst is changed
const GAP = 0.5;
const out = process.argv[2];
if (!out) throw new Error("node cut.mjs <out folder>");
fs.mkdirSync(out, { recursive: true });
const db = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : "-inf");
const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const say = (s) => console.log(s);

/** The measures the lead names, of a file as it lies. */
const measure = (label, file) => {
  const { int, rate, x } = readWav(file);
  const seconds = int.length / rate;
  let top = 0; for (const v of x) top = Math.max(top, Math.abs(v));
  const ps = pitchedShare(x, rate);
  const B = burstsOf(x, rate);
  const F = faceFields(x, rate);
  const R = noWordReasons(B, seconds);
  const L = loudness(file);
  let q = 0; for (const v of x) q += v * v;
  const n5 = Math.round(0.005 * rate);
  const end = (from) => {
    let most = 0, step = 0;
    for (let i = from; i < from + n5; i++) { most = Math.max(most, Math.abs(int[i])); if (i > from) step = Math.max(step, Math.abs(int[i] - int[i - 1])); }
    return { most, step };
  };
  const a = end(0), z = end(int.length - n5);
  say(`${label}: ${file}`);
  say(`   ${fs.statSync(file).size} bytes, sha256 ${sha(file)}; ${rate} Hz, one channel, 16 bit; ${int.length} samples = ${seconds.toFixed(3)} s`);
  say(`   pitched: ${ps.pitched} of ${ps.sounding} sounding frames = ${ps.in100.toFixed(1)} in 100 (a breath's bar: at most ${BREATH9.maxPitchedIn100})`);
  say(`   loudest sample ${db(top)} dBFS; loudness ${L.lufs} LUFS, true peak ${L.truePeak} dBFS (ffmpeg's ebur128, the repo's loudness()); mean level of the whole file ${db(Math.sqrt(q / x.length))} dB`);
  say(`   the stop-start check: ${B.count} burst${B.count === 1 ? "" : "s"} (${B.lengths.join(", ")} s; at ${JSON.stringify(F.bursts)}; gaps ${B.gaps.join(", ") || "none"}); named stop-start: ${B.stopStart.named ? "YES" : "no"}`);
  say(`   the check's own words: ${R.join(" | ").slice(0, 400)}`);
  say(`   first 5 ms (${n5} samples): first sample ${int[0]}, largest sample ${a.most} of 32768 (${db(a.most / 32768)} dBFS), largest step between two samples ${a.step} (${db(a.step / 32768)} dBFS)`);
  say(`   last 5 ms: last sample ${int[int.length - 1]}, largest sample ${z.most} (${db(z.most / 32768)} dBFS), largest step ${z.step} (${db(z.step / 32768)} dBFS)`);
  return { int, rate, seconds, lufs: L.lufs, top };
};

say(`KEEP ${KEEP} s each side; FADE ${FADE} s linear at both ends; GAP ${GAP} s`);
const d2 = measure("D2.r04 as it stands in", "audio/voice/cuts/D2.r04.wav");
const f117 = measure("F1.17's cut he already has (of the fourth take)", "audio/voice/cuts/F1.17.wav");

const trials = [];
for (const stem of ["F1.17.take1", "F1.17.take1.remake"]) {
  const src = `audio/voice/source/${stem}.wav`;
  const { int, rate, x } = readWav(src);
  const f = faceFields(x, rate);
  if (f.bursts.length !== 2) throw new Error(`${src}: ${f.bursts.length} bursts, not 2`);
  const [a, b] = f.bursts[1];
  const from = Math.round((a - KEEP) * rate), to = Math.round((b + KEEP) * rate);
  if (from < 0 || to > int.length) throw new Error(`${src}: the kept part runs off the take`);
  const y = Int16Array.from(int.subarray(from, to));
  // the take's level at the two edges before the fade (10 ms each)
  const lvl = (i0) => { let q = 0; const n = Math.round(0.01 * rate); for (let i = i0; i < i0 + n; i++) q += (int[i] / 32768) ** 2; return db(Math.sqrt(q / n)); };
  const n = Math.round(FADE * rate);
  for (let k = 0; k < n; k++) { y[k] = Math.round((y[k] * k) / n); y[y.length - 1 - k] = Math.round((y[y.length - 1 - k] * k) / n); }
  // MEASURED: every sample between the two fades is the take's own
  let same = 0, differ = 0;
  for (let i = n; i < y.length - n; i++) (y[i] === int[from + i] ? same++ : differ++);
  const file = path.join(out, `${stem}.burst2.wav`);
  writeWav(file, y, rate);
  say(`\nCUT of ${src} (sha256 ${sha(src)}): the take's bursts ${JSON.stringify(f.bursts)}; the second burst ${a.toFixed(2)} to ${b.toFixed(2)} s; cut ${(from / rate).toFixed(3)} to ${(to / rate).toFixed(3)} s of the take (samples ${from} to ${to}); the take's level in the 10 ms at the cut's start ${lvl(from)} dB, in the 10 ms before its end ${lvl(to - Math.round(0.01 * rate))} dB (before the fade); between the two fades ${same} samples are the take's own, ${differ} differ`);
  trials.push({ stem, file, m: measure(`trial cut, ${stem}, as it is`, file) });
}

say("");
const raised = [];
for (const t of trials) {
  const gainDb = d2.lufs - t.m.lufs;
  const g = 10 ** (gainDb / 20);
  let clipped = 0;
  const y = Int16Array.from(t.m.int, (v) => { const r = Math.round(v * g); if (r > 32767 || r < -32768) clipped++; return Math.max(-32768, Math.min(32767, r)); });
  const file = path.join(out, `${t.stem}.burst2.raised.wav`);
  writeWav(file, y, t.m.rate);
  say(`RAISED ${t.stem}: D2.r04 ${d2.lufs} LUFS less the cut's ${t.m.lufs} LUFS = a gain of ${gainDb.toFixed(1)} dB (times ${g.toFixed(4)}); samples clipped: ${clipped}`);
  raised.push({ stem: t.stem, file, gainDb, m: measure(`trial cut, ${t.stem}, raised by ${gainDb.toFixed(1)} dB`, file) });
}

// The one wav: six parts, GAP of digital silence between them.
const parts = [
  { name: "D2.r04 as it stands in", file: "audio/voice/cuts/D2.r04.wav", int: d2.int },
  { name: "F1.17's cut he already has (the fourth take's)", file: "audio/voice/cuts/F1.17.wav", int: f117.int },
  { name: "trial cut of the first take, as it is", file: trials[0].file, int: trials[0].m.int },
  { name: "trial cut of the second take, as it is", file: trials[1].file, int: trials[1].m.int },
  { name: `trial cut of the first take, raised ${raised[0].gainDb.toFixed(1)} dB`, file: raised[0].file, int: raised[0].m.int },
  { name: `trial cut of the second take, raised ${raised[1].gainDb.toFixed(1)} dB`, file: raised[1].file, int: raised[1].m.int },
];
const rate = d2.rate;
for (const t of [f117, ...trials.map((t) => t.m), ...raised.map((t) => t.m)]) if (t.rate !== rate) throw new Error("rates differ");
const gap = Math.round(GAP * rate);
const total = parts.reduce((s, p) => s + p.int.length, 0) + gap * (parts.length - 1);
const all = new Int16Array(total);
let at = 0;
const where = [];
parts.forEach((p, i) => { all.set(p.int, at); where.push({ ...p, from: at, to: at + p.int.length }); at += p.int.length + (i < parts.length - 1 ? gap : 0); });
const one = path.join(out, "D2.r04.F1.17.and.two.trial.cuts.wav");
writeWav(one, all, rate);
// Read back: each part byte for byte its own file, each gap digital silence.
const back = readWav(one);
say(`\nTHE ONE WAV: ${one}: ${fs.statSync(one).size} bytes, sha256 ${sha(one)}; ${rate} Hz, one channel, 16 bit; ${back.int.length} samples = ${(back.int.length / rate).toFixed(3)} s`);
where.forEach((p, i) => {
  const own = readWav(p.file).int;
  let differ = own.length === p.to - p.from ? 0 : -1;
  if (differ === 0) for (let k = 0; k < own.length; k++) if (back.int[p.from + k] !== own[k]) differ++;
  say(`   part ${i + 1}: ${(p.from / rate).toFixed(3)} to ${(p.to / rate).toFixed(3)} s: ${p.name} (${p.file}); samples that differ from its own file: ${differ}`);
  if (i < where.length - 1) { let nz = 0; for (let k = p.to; k < p.to + gap; k++) if (back.int[k] !== 0) nz++; say(`      ${(p.to / rate).toFixed(3)} to ${((p.to + gap) / rate).toFixed(3)} s: silence, samples that are not 0: ${nz}`); }
});
const Lall = loudness(one);
let topAll = 0; for (const v of back.int) topAll = Math.max(topAll, Math.abs(v));
say(`   the whole file: loudest sample ${db(topAll / 32768)} dBFS, true peak ${Lall.truePeak} dBFS`);
