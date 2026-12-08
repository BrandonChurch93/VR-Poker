// B3628 (2): the cut of the third take, measured by the kit's checks as they stand and beside the proposed rules. No call.
import fs from "node:fs";
import path from "node:path";
const root = "/home/user/workspace/VR-Poker";
const { soundingParts, peak, db, checkSound, PIECE_MIN_SECONDS } = await import(`${root}/tools/lib/audiochecks.mjs`);
const { decode, loudness } = await import(`${root}/pipeline/sound/lib/files.mjs`);
const { checksFor } = await import(`${root}/pipeline/sound/lib/shape.mjs`);
const cfg = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8")).elevenlabs.checks;
const row = JSON.parse(fs.readFileSync(`${root}/sound/sounds.json`, "utf8")).sounds.find((s) => s.id === "rocket.launch");
const RULES = [[0.05, 30], [0.02, 30], [0.02, 39]];
const out = [];
for (const f of process.argv.slice(2)) {
  const d = decode(f);
  const checks = checksFor(row, cfg, "rocket.launch.take1.third.wav");
  const top = peak(d.mono);
  const parts = soundingParts(d.mono, d.rate, checks).map((p) => {
    let pk = 0;
    for (let i = Math.round(p.start * d.rate); i < Math.min(d.mono.length, Math.round(p.end * d.rate)); i++) pk = Math.max(pk, Math.abs(d.mono[i]));
    return { ...p, seconds: p.end - p.start, under: db(top) - db(pk) };
  });
  const worst = (c) => { let w = 0; for (let i = 1; i < c.length; i++) w = Math.max(w, c[i].start - c[i - 1].end); return w; };
  out.push(`${path.basename(f)}: ${(d.mono.length / d.rate).toFixed(3)} s, ${d.rate} Hz; loudest sample of the two channels mixed to one ${db(top).toFixed(1)} dB`);
  let l = null; try { l = loudness(f); } catch (e) { l = String(e.message).slice(0, 80); }
  out.push(`  loudness and true peak (ffmpeg): ${JSON.stringify(l)}`);
  out.push("  the kit's checks as they stand:");
  for (const x of checkSound(d.mono, d.rate, row, checks)) out.push(`    ${x.pass ? "PASS" : "FAIL"}: ${x.name}: ${x.detail}`);
  out.push(`  sounding parts: ${parts.map((p) => `${p.start.toFixed(2)}-${p.end.toFixed(2)} s (${p.seconds.toFixed(2)} s, ${p.under.toFixed(1)} dB under the peak)`).join("; ")}`);
  for (const [n, m] of RULES) {
    const c = parts.filter((p) => p.seconds >= n - 1e-9 || p.under <= m + 1e-9);
    const w = worst(c);
    out.push(`  proposed rule N ${n} s, M ${m} dB: ${c.length} parts count; the longest silence between two is ${w.toFixed(3)} s (allowed ${checks.oneSilenceMaxSeconds} s): ${c.length > 0 && w <= checks.oneSilenceMaxSeconds + 1e-9 ? "PASS" : "FAIL"}`);
  }
}
fs.writeFileSync("/tmp/look/mend/b3628/cut-measured.txt", out.join("\n") + "\n");
console.log(out.join("\n"));
