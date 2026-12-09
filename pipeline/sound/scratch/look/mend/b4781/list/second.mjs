// The lead's B4781, the costed list: the SECOND stretch of F1.17's first two takes (bought Dec 7), cut by the rule
// of pipeline/sound/halves.mjs (twoHalves: 0.15 s of the silence kept each side, never past the middle of the
// silence, a 5 ms fade at each end), for measure only: no call, nothing shipped, nothing written in the repo.
// node <this> <out folder outside the repo>. Numbers only; nobody in the build can hear.
import fs from "node:fs";
import path from "node:path";
import { twoHalves, HALVES } from "/home/user/workspace/VR-Poker/pipeline/sound/halves.mjs";
import { burstsOf, noWordReasons, pitchedShare, BREATH9 } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const wav = (p) => {
  const b = fs.readFileSync(p);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) { const id = b.toString("ascii", at, at + 4); const n = b.readUInt32LE(at + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) }; if (id === "data") data = b.subarray(at + 8, at + 8 + n); at += 8 + n + (n & 1); }
  const n = data.length / 2 / fmt.ch; const x = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE(2 * (i * fmt.ch + c)); x[i] = s / fmt.ch / 32768; }
  return { x, rate: fmt.rate };
};
const write = (p, x, rate) => {
  const d = Buffer.alloc(44 + 2 * x.length);
  d.write("RIFF", 0); d.writeUInt32LE(36 + 2 * x.length, 4); d.write("WAVEfmt ", 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(rate, 24); d.writeUInt32LE(2 * rate, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write("data", 36); d.writeUInt32LE(2 * x.length, 40);
  for (let i = 0; i < x.length; i++) d.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32768))), 44 + 2 * i);
  fs.writeFileSync(p, d);
};
const db = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : "-inf");
for (const stem of ["F1.17.take1", "F1.17.take1.remake"]) {
  const { x, rate } = wav(`audio/voice/source/${stem}.wav`);
  const h = twoHalves(x, rate);
  if (!h.silence) { console.log(`${stem}: no silence found by twoHalves`); continue; }
  h.stretches.forEach((s, i) => {
    const a = Math.round(s.start * rate), b = Math.round(s.end * rate);
    const y = Float64Array.from(x.subarray(a, b));
    const f = Math.round(HALVES.fadeSeconds * rate);
    for (let k = 0; k < f; k++) { y[k] *= k / f; y[y.length - 1 - k] *= k / f; }
    const seconds = y.length / rate;
    let top = 0; for (const v of y) top = Math.max(top, Math.abs(v));
    const tail = y.subarray(Math.max(0, y.length - Math.round(0.05 * rate)));
    let t2 = 0; for (const v of tail) t2 += v * v;
    const ps = pitchedShare(y, rate);
    const B = burstsOf(y, rate);
    const R = noWordReasons(B, seconds);
    const named = B.stopStart.named;
    const p = path.join(out, `${stem}.stretch${i + 1}.wav`);
    write(p, y, rate);
    console.log(`${stem} stretch ${i + 1}: cut ${s.start.toFixed(3)} to ${s.end.toFixed(3)} s of the take, ${seconds.toFixed(3)} s; bursts ${B.count} (${B.lengths.join(", ")} s; gaps ${B.gaps.join(", ") || "none"}); stop-start named: ${named ? "YES" : "no"}; peak ${db(top)} dBFS; last 50 ms ${db(Math.sqrt(t2 / tail.length))} dB; pitched ${ps.pitched} of ${ps.sounding} = ${ps.in100.toFixed(1)} in 100 (a breath's bar: at most ${BREATH9.maxPitchedIn100}); written ${p}`);
    console.log(`   the check's own words: ${R.join(" | ").slice(0, 420)}`);
  });
}
