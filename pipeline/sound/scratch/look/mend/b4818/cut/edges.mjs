// B4818 (2), a read before the cut: the take's level in 10 ms slices around the second burst, no call, nothing written.
import { readWav } from "./wav16.mjs";
import { faceFields } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
import { twoHalves } from "/home/user/workspace/VR-Poker/pipeline/sound/halves.mjs";
const db = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : "-inf");
for (const stem of ["F1.17.take1", "F1.17.take1.remake"]) {
  const w = readWav(`audio/voice/source/${stem}.wav`);
  const x = w.x, rate = w.rate;
  const f = faceFields(x, rate);
  const h = twoHalves(x, rate);
  let top = 0; for (const v of x) top = Math.max(top, Math.abs(v));
  const [a, b] = f.bursts[1];
  console.log(`${stem}: take's peak ${db(top)} dBFS; bursts ${JSON.stringify(f.bursts)}; the tool's silence ${JSON.stringify(h.silence)}; its stretches ${JSON.stringify(h.stretches)}`);
  const row = (from, to) => { const out = []; for (let t = from; t < to - 1e-9; t += 0.01) { const s = x.subarray(Math.round(t * rate), Math.round((t + 0.01) * rate)); let q = 0, m = 0; for (const v of s) { q += v * v; m = Math.max(m, Math.abs(v)); } out.push(`${t.toFixed(2)}:${db(Math.sqrt(q / s.length))}/${db(m)}`); } return out.join("  "); };
  console.log(`  before the burst (s: rms/peak dB of 10 ms): ${row(a - 0.16, a + 0.02)}`);
  console.log(`  after the burst: ${row(b - 0.02, Math.min(x.length / rate, b + 0.36))}`);
}
