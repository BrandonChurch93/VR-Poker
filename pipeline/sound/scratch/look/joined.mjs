import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { laughPulses } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
const r2 = (x) => Math.round(x * 100) / 100;
const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return r2(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2); };
const levels = (mono, rate) => { const n = Math.floor(mono.length / (rate * 0.01)); const L = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; const a = Math.floor(i * rate * 0.01), b = Math.floor((i + 1) * rate * 0.01); for (let k = a; k < b; k++) s += mono[k] * mono[k]; L[i] = Math.sqrt(s / Math.max(1, b - a)); } return L; };
const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));
export const JOIN = 0.16; // the lead's number (his mail B874 (2), Dec 5, 2026): tops nearer than this are one syllable
export const BAR = { medianLow: 0.20, medianHigh: 0.33, mostInFirst2s: 0.45, quietShare: 25 }; // the lead's working range (B874 (3)); it calls nothing a laugh
export const joined = (file, join = JOIN) => {
  const d = decode(file);
  const P = laughPulses(d.mono, d.rate);
  const E = levels(d.mono, d.rate);
  const lv = (t) => dB(E[Math.min(Math.round(t * 100), E.length - 1)]);
  const S = [];
  for (const p of P) { const last = S[S.length - 1]; if (last && p.peak - last.tops[last.tops.length - 1] < join) last.tops.push(p.peak); else S.push({ tops: [p.peak] }); }
  for (const s of S) { s.at = s.tops[0]; s.high = s.tops.reduce((a, t) => (lv(t) > lv(a) ? t : a), s.tops[0]); }
  const read = (key) => {
    const t = S.map((s) => s[key]);
    const gaps = t.slice(1).map((x, i) => r2(x - t[i]));
    const in2 = t.filter((x) => x - t[0] <= 2);
    const gaps2 = in2.slice(1).map((x, i) => r2(x - in2[i]));
    return { gaps, median: med(gaps), least: gaps.length ? Math.min(...gaps) : null, most: gaps.length ? Math.max(...gaps) : null, aSecondInFirst2s: r2(in2.length / Math.min(2, Math.max(d.seconds - t[0], 0.01))), countInFirst2s: in2.length, mostInFirst2s: gaps2.length ? Math.max(...gaps2) : null };
  };
  let q = 0, span = 0;
  for (let i = 1; i < S.length; i++) { const a = Math.round(S[i - 1].high * 100), b = Math.round(S[i].high * 100); const line = Math.min(lv(S[i - 1].high), lv(S[i].high)) - 12; for (let k = a; k <= b && k < E.length; k++) if (dB(E[k]) <= line) q++; span += b - a; }
  const first = read("at"), high = read("high");
  const quietShare = span ? Math.round(100 * q / span) : null;
  const inside = (r) => r.median !== null && r.median >= BAR.medianLow && r.median <= BAR.medianHigh && (r.mostInFirst2s ?? 0) <= BAR.mostInFirst2s && quietShare >= BAR.quietShare;
  return { seconds: r2(d.seconds), pulses: P.length, syllables: S.length, tops: S.map((s) => s.tops.length).join(""), first, high, quietShare, inside: inside(first), insideByHighTop: inside(high) };
};
if (process.argv[1].endsWith("joined.mjs")) for (const arg of process.argv.slice(2)) {
  const [name, p] = arg.split("=");
  const j = joined(p);
  const f = j.first, h = j.high;
  console.log(`${name} | ${j.seconds} s | pulses ${j.pulses} -> syllables ${j.syllables} (tops in each ${j.tops}) | syl-to-syl ${JSON.stringify(f.gaps)} | median ${f.median} least ${f.least} most ${f.most} | first 2 s: ${f.countInFirst2s} syllables, ${f.aSecondInFirst2s} a second, most ${f.mostInFirst2s} | quiet ${j.quietShare} in 100 | inside ${j.inside} || by highest top: median ${h.median} least ${h.least} most ${h.most}, first 2 s most ${h.mostInFirst2s}, ${h.aSecondInFirst2s} a second, inside ${j.insideByHighTop}`);
}
