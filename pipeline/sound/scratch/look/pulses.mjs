import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { laughPulses, PULSES_BY } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
import { NOTE_MARKS } from "/home/user/workspace/VR-Poker/tools/lib/audiochecks.mjs";
const r2 = (x) => Math.round(x * 100) / 100;
const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return r2(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2); };
// level in 10 ms slices, evened over 3
const levels = (mono, rate) => { const n = Math.floor(mono.length / (rate * 0.01)); const L = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; const a = Math.floor(i * rate * 0.01), b = Math.floor((i + 1) * rate * 0.01); for (let k = a; k < b; k++) s += mono[k] * mono[k]; L[i] = Math.sqrt(s / (b - a)); } const E = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 1); j <= Math.min(n - 1, i + 1); j++) { s += L[j] * L[j]; c++; } E[i] = Math.sqrt(s / c); } return E; };
const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));
if (process.argv[2] === "--by") { console.log(PULSES_BY); process.exit(0); }
for (const arg of process.argv.slice(2)) {
  const [name, p] = arg.split("=");
  const d = decode(p);
  const P = laughPulses(d.mono, d.rate);
  const E = levels(d.mono, d.rate);
  const peaks = P.map((x) => x.peak);
  const p2p = peaks.slice(1).map((s, i) => r2(s - peaks[i]));
  // between two pulses: how long the level stays 12 dB or more under the lower of the two tops
  const quiet = P.slice(1).map((x, i) => { const a = Math.round(P[i].peak * 100), b = Math.round(x.peak * 100); const line = Math.min(dB(E[Math.min(a, E.length - 1)]), dB(E[Math.min(b, E.length - 1)])) - 12; let n = 0; for (let k = a; k <= b && k < E.length; k++) if (dB(E[k]) <= line) n++; return r2(n * 0.01); });
  console.log(`${name} | ${d.seconds.toFixed(2)} s | pulses ${P.length} | top-to-top ${JSON.stringify(p2p)} | median ${med(p2p)} | shortest ${p2p.length ? Math.min(...p2p) : "none"} longest ${p2p.length ? Math.max(...p2p) : "none"} | quiet between tops (12 dB or more under the lower top) ${JSON.stringify(quiet)} | median ${med(quiet)} longest ${quiet.length ? Math.max(...quiet) : "none"} | quiet share of the top-to-top time ${p2p.length ? Math.round(100 * quiet.reduce((t, x) => t + x, 0) / p2p.reduce((t, x) => t + x, 0)) : "none"} in 100`);
}
