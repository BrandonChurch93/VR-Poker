import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import fs from "node:fs";
for (const f of ["A9.07.take1.wav", "A9.07.take1.remake.wav"]) {
  const d = decode(f); const size = 480; const n = Math.floor(d.mono.length / size);
  const E = Array.from({ length: n }, (_, i) => { let s = 0; for (let k = i * size; k < (i + 1) * size; k++) s += d.mono[k] ** 2; return 10 * Math.log10(Math.max(s / size, 1e-12)); });
  const top = Math.max(...E); const runs = []; let s = null;
  E.forEach((e, i) => { const on = e > top - 40; if (on && s === null) s = i; if (!on && s !== null) { runs.push([s / 100, i / 100]); s = null; } }); if (s !== null) runs.push([s / 100, n / 100]);
  const j = JSON.parse(fs.readFileSync(f.replace(".wav", ".json"), "utf8"));
  console.log(f, "rate", d.rate, "seconds", d.seconds.toFixed(3), "top", top.toFixed(1), "runs", JSON.stringify(runs));
  console.log("  heard:", JSON.stringify(j.wordsHeard).slice(0, 700));
  console.log("  failedRows:", JSON.stringify(j.failedRows).slice(0, 500));
  console.log("  model_named:", JSON.stringify(j.model_named).slice(0, 200));
}
