// Where the sounding parts of the five rocket.launch takes lie, by the kit's own silence rule (elevenlabs.checks:
// windows of levelWindowSeconds, silent = silenceBelowPeakDb under the take's own peak). No call; writes nothing.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
const cfg = JSON.parse(fs.readFileSync("config/showcase.json", "utf8")).elevenlabs.checks;
const mono = (file) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 4);
};
for (const f of process.argv.slice(2)) {
  const x = mono(f), rate = 48000;
  const win = Math.round(rate * cfg.levelWindowSeconds);
  let pk = 0; for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  const thr = pk * 10 ** (-cfg.silenceBelowPeakDb / 20);
  const parts = []; let cur = null;
  for (let i = 0; i < x.length; i += win) {
    let m = 0; for (let j = i; j < Math.min(i + win, x.length); j++) m = Math.max(m, Math.abs(x[j]));
    const t = i / rate;
    if (m >= thr) { if (!cur) cur = { s: t, e: t + win / rate, pk: m }; else { cur.e = t + win / rate; cur.pk = Math.max(cur.pk, m); } }
    else if (cur) { parts.push(cur); cur = null; }
  }
  if (cur) parts.push(cur);
  const gaps = parts.slice(1).map((p, i) => p.s - parts[i].e);
  const sounding = parts.reduce((t, p) => t + p.e - p.s, 0);
  console.log(`${f.split("/").pop()}\tseconds ${(x.length / rate).toFixed(3)}\tparts ${parts.length}\tsounding ${sounding.toFixed(2)} s\tlongest silence ${gaps.length ? Math.max(...gaps).toFixed(3) : "0"} s\tpeak ${(20 * Math.log10(pk)).toFixed(1)} dB`);
  console.log("  " + parts.map((p) => `${p.s.toFixed(2)}-${p.e.toFixed(2)} s (${(20 * Math.log10(p.pk)).toFixed(0)} dB)`).join("; "));
}
