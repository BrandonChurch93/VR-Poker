import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { laughPulses } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
import { voicedFrames, PITCH } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/pitch.mjs";
const r2 = (x) => Math.round(x * 100) / 100, r1 = (x) => Math.round(x * 10) / 10;
const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));
export const FLOOR_DB = 40, NEAR = 0.05, JOIN = 0.16;
export const three = (file) => {
  const d = decode(file); const { mono, rate } = d;
  const size = Math.round(0.01 * rate); const n = Math.floor(mono.length / size);
  const E = Array.from({ length: n }, (_, i) => { let s = 0; for (let k = i * size; k < (i + 1) * size; k++) s += mono[k] * mono[k]; return dB(Math.sqrt(s / size)); });
  const at = (t) => Math.min(Math.max(0, Math.round(t * 100)), n - 1);
  const P = laughPulses(mono, rate); const S = [];
  for (const p of P) { const last = S[S.length - 1]; if (last && p.peak - last.tops[last.tops.length - 1] < JOIN) last.tops.push(p.peak); else S.push({ tops: [p.peak] }); }
  for (const s of S) { s.first = s.tops[0]; s.high = s.tops.reduce((a, t) => (E[at(t)] > E[at(a)] ? t : a), s.tops[0]); }
  const V = voicedFrames(mono, rate);
  const hzAt = (t) => { const f = V.filter((v) => Math.abs(v.t - t) <= NEAR).map((v) => v.hz); return f.length ? med(f) : null; };
  const hz = S.map((s) => hzAt(s.high));
  const firstHz = hz.find((x) => x !== null) ?? null; const lastHz = [...hz].reverse().find((x) => x !== null) ?? null;
  const fall = firstHz && lastHz ? r1(12 * Math.log2(lastHz / firstHz)) : null;
  const a = at(S[0].high), b = at(S[S.length - 1].high); const loudest = Math.max(...E); const floor = loudest - FLOOR_DB;
  const voicedSlice = new Set(V.map((v) => Math.round(v.t * 100)));
  let sounding = 0, voiced = 0, all = 0;
  for (let k = a; k <= b; k++) { all++; if (E[k] > floor) { sounding++; if (voicedSlice.has(k) || voicedSlice.has(k - 1) || voicedSlice.has(k + 1)) voiced++; } }
  let bq = 0, bv = 0, bb = 0;
  for (let i = 1; i < S.length; i++) { const x = at(S[i - 1].high), y = at(S[i].high); const line = Math.min(E[x], E[y]) - 12; for (let k = x + 1; k < y; k++) if (E[k] <= line) { bq++; if (E[k] > floor) { if (voicedSlice.has(k) || voicedSlice.has(k - 1) || voicedSlice.has(k + 1)) bv++; else bb++; } } }
  const spread = (key) => { const t = S.map((s) => s[key]); const st = t.slice(1).map((x, i) => x - t[i]); return st.length ? r2(Math.max(...st) / Math.min(...st)) : null; };
  return { syllables: S.length, pitchedSyllables: hz.filter((x) => x !== null).length, firstHz: firstHz && Math.round(firstHz), lastHz: lastHz && Math.round(lastHz), fallSemitones: fall, hz: hz.map((x) => (x === null ? null : Math.round(x))), between: { slices: bq, voiced: bq ? Math.round(100 * bv / bq) : null, breathed: bq ? Math.round(100 * bb / bq) : null, silent: bq ? Math.round(100 * (bq - bv - bb) / bq) : null }, soundingShare: Math.round(100 * sounding / all), voicedShare: Math.round(100 * voiced / all), breathedShare: Math.round(100 * (sounding - voiced) / all), silentShare: Math.round(100 * (all - sounding) / all), spreadFirstTop: spread("first"), spreadHighestTop: spread("high") };
};
const R = "/home/user/workspace/VR-Poker";
for (const [name, p] of [["Sal F1.03", "audio/voice/cuts/F1.03.wav"], ["Donnie F1.33", "audio/voice/cuts/F1.33.wav"], ["Vince A", "audio/trials/laugh9/a-shipped/cuts/C6.21.wav"], ["Vince B", "audio/trials/laugh9/b-take3-whole/cuts/C6.21.wav"], ["Vince C", "audio/trials/laugh9/c-take2-cut/cuts/C6.21.wav"], ["Donnie F1.31", "audio/voice/cuts/F1.31.wav"], ["Sal D2.10", "audio/voice/cuts/D2.10.wav"], ...process.argv.slice(2).map((x) => x.split("="))]) {
  const t = three(p.startsWith("/") ? p : `${R}/${p}`);
  console.log(`${name} | syl ${t.syllables} (pitched ${t.pitchedSyllables}) | pitch ${t.firstHz} -> ${t.lastHz} Hz: ${t.fallSemitones} st | between syllables (12 dB under the lower top), ${t.between.slices / 100} s: voiced ${t.between.voiced}, breathed ${t.between.breathed}, silent ${t.between.silent} in 100 | whole span: sounding ${t.soundingShare} (voiced ${t.voicedShare}, breathed ${t.breathedShare}), silent ${t.silentShare} in 100 | spread most/least: first top ${t.spreadFirstTop}, highest top ${t.spreadHighestTop} | hz ${JSON.stringify(t.hz)}`);
}
