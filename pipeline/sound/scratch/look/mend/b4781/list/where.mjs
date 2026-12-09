// B4781, the costed list: WHERE the pitched frames lie in the second stretches cut by second.mjs, and how the count
// moves with the silence kept each side (the tool's own rule keeps 0.15 s). No call. node <this> <wav> ...
import fs from "node:fs";
import { voicedFrames } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/pitch.mjs";
import { faceFields, pitchedShare } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
const wav = (p) => { const b = fs.readFileSync(p); const n = (b.length - 44) / 2; const x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(44 + 2 * i) / 32768; return { x, rate: b.readUInt32LE(24) }; };
for (const p of process.argv.slice(2)) {
  const { x, rate } = wav(p);
  const f = faceFields(x, rate);
  const [a, b] = f.bursts[0];
  const V = voicedFrames(x, rate);
  const keys = V.length ? Object.keys(V[0]) : [];
  const t = (v) => v.t ?? v.at ?? v.time ?? v.start;
  console.log(`${p}: burst ${a.toFixed(2)} to ${b.toFixed(2)} s; ${V.length} pitched frames (fields ${keys.join(",")}): ${V.map((v) => `${Number(t(v)).toFixed(3)}s ${Math.round(v.hz)}Hz`).join("; ")}`);
  for (const pad of [0.15, 0.10, 0.05, 0.02, 0]) {
    const s = x.subarray(Math.max(0, Math.round((a - pad) * rate)), Math.min(x.length, Math.round((b + pad) * rate)));
    const ps = pitchedShare(s, rate);
    console.log(`   silence kept each side ${pad.toFixed(2)} s: ${(s.length / rate).toFixed(3)} s; pitched ${ps.pitched} of ${ps.sounding} = ${ps.in100.toFixed(1)} in 100`);
  }
}
