// MEASURED read of where the sounding parts of a file stand and where its sharpest rise is.
// node pop.mjs FILE [FILE...]   (decoded by ffmpeg to 48 kHz float, both channels)
import { execFileSync } from "node:child_process";
const WIN = 0.005; // s
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
for (const file of process.argv.slice(2)) {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], { maxBuffer: 1 << 28 });
  const s = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const n = s.length / 2, rate = 48000;
  let top = 0, topAt = 0;
  for (let i = 0; i < n; i++) { const a = Math.max(Math.abs(s[2 * i]), Math.abs(s[2 * i + 1])); if (a > top) { top = a; topAt = i; } }
  const w = Math.round(WIN * rate), wins = Math.floor(n / w), pk = new Float64Array(wins), rms = new Float64Array(wins);
  for (let k = 0; k < wins; k++) { let p = 0, q = 0; for (let i = k * w; i < (k + 1) * w; i++) { const l = s[2 * i], r = s[2 * i + 1]; p = Math.max(p, Math.abs(l), Math.abs(r)); q += (l * l + r * r) / 2; } pk[k] = p; rms[k] = Math.sqrt(q / w); }
  console.log(`\n${file}: ${(n / rate).toFixed(4)} s; loudest sample ${db(top).toFixed(1)} dB at ${(topAt / rate).toFixed(4)} s`);
  // parts: windows whose peak is over -45 dBFS (the kit's silent line), joined across gaps under 0.05 s
  for (const line of [-45, db(top) - 30]) {
    const parts = []; let cur = null;
    for (let k = 0; k < wins; k++) { if (db(pk[k]) > line) { if (cur && k - cur.end <= Math.round(0.05 / WIN)) cur.end = k; else { cur = { start: k, end: k }; parts.push(cur); } } }
    console.log(` parts over ${line.toFixed(1)} dB (5 ms windows, gaps under 0.05 s joined): ${parts.length}`);
    for (const p of parts) { let m = 0, at = 0; for (let i = p.start * w; i < (p.end + 1) * w; i++) { const a = Math.max(Math.abs(s[2 * i]), Math.abs(s[2 * i + 1])); if (a > m) { m = a; at = i; } }
      console.log(`  ${(p.start * WIN).toFixed(3)} to ${((p.end + 1) * WIN).toFixed(3)} s (${((p.end + 1 - p.start) * WIN).toFixed(3)} s); loudest ${db(m).toFixed(1)} dB at ${(at / rate).toFixed(4)} s`); }
  }
  // sharpest rises: rms of a 5 ms window over the mean rms of the 20 ms before it
  const rises = [];
  for (let k = 4; k < wins; k++) { const before = Math.max(1e-5, (rms[k - 1] + rms[k - 2] + rms[k - 3] + rms[k - 4]) / 4); rises.push({ t: k * WIN, up: db(rms[k]) - db(before), lvl: db(rms[k]) }); }
  rises.sort((a, b) => b.up - a.up);
  const seen = []; for (const r of rises) { if (r.lvl < -40) continue; if (seen.some((x) => Math.abs(x.t - r.t) < 0.05)) continue; seen.push(r); if (seen.length === 5) break; }
  console.log(" sharpest rises (a 5 ms window's rms over the mean of the 20 ms before it; windows under -40 dB rms left out):");
  for (const r of seen) console.log(`  at ${r.t.toFixed(3)} s: up ${r.up.toFixed(1)} dB to ${r.lvl.toFixed(1)} dB rms`);
}
