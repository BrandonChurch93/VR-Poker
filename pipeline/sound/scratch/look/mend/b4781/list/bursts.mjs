// The lead's B4781, the costed list: each burst of a take ALREADY BOUGHT read alone, no call, nothing written.
// node <this> <wav> ... : the runs the stop-start check counts (faceFields.bursts), each with 0.05 s kept either
// side, by pitchedShare (a breath's bar: at most 5 in 100) and humNotes. Numbers only; nobody in the build can hear.
import fs from "node:fs";
import { faceFields, pitchedShare, humNotes, BREATH9 } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
const wav = (p) => {
  const b = fs.readFileSync(p);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) { const id = b.toString("ascii", at, at + 4); const n = b.readUInt32LE(at + 4); if (id === "fmt ") fmt = { ch: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) }; if (id === "data") data = b.subarray(at + 8, at + 8 + n); at += 8 + n + (n & 1); }
  const n = data.length / 2 / fmt.ch; const x = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE(2 * (i * fmt.ch + c)); x[i] = s / fmt.ch / 32768; }
  return { x, rate: fmt.rate };
};
const pad = 0.05;
for (const p of process.argv.slice(2)) {
  const { x, rate } = wav(p);
  const f = faceFields(x, rate);
  console.log(`${p}: ${(x.length / rate).toFixed(3)} s, ${f.bursts.length} bursts`);
  f.bursts.forEach(([a, b], i) => {
    const s = x.subarray(Math.max(0, Math.round((a - pad) * rate)), Math.min(x.length, Math.round((b + pad) * rate)));
    const ps = pitchedShare(s, rate);
    const notes = humNotes(s, rate);
    let top = 0; for (const v of s) top = Math.max(top, Math.abs(v));
    console.log(`  burst ${i + 1}: ${a.toFixed(2)} to ${b.toFixed(2)} s (${(b - a).toFixed(2)} s); peak ${(20 * Math.log10(top)).toFixed(1)} dBFS; pitched ${ps.pitched} of ${ps.sounding} = ${ps.in100.toFixed(1)} in 100 (bar ${BREATH9.maxPitchedIn100}); notes ${notes.length}`);
  });
}
