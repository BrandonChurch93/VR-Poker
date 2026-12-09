// Machine-only (B3599). The lead's B4321 (1), (2), Dec 8, 2026: the head cut of table.fingertap.take1.wav measured
// in a scratch folder before any code of the tree is written. No call. Writes nothing into the tree.
//   node pipeline/sound/scratch/look/mend/b4321/measure.mjs   (from the clone's root; it was run from /tmp)
import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const { decode, wavHeader, sha } = await import(path.join(root, "pipeline/sound/lib/files.mjs"));
const { checkSound, soundingParts, peak, db } = await import(path.join(root, "tools/lib/audiochecks.mjs"));
const { checksFor } = await import(path.join(root, "pipeline/sound/lib/shape.mjs"));
const { wordCutWav } = await import(path.join(root, "pipeline/sound/lib/wordcuts.mjs"));
const cfg = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const row = JSON.parse(fs.readFileSync("sound/sounds.json", "utf8")).sounds.find((r) => r.id === "table.fingertap");
const src = "audio/sfx/source/table.fingertap.take1.wav";
const d = decode(src);
console.log("take", src, "sha256", sha(src), d.seconds, "s", d.rate, "Hz", d.chans.length, "ch");
const checks = cfg.elevenlabs.checks;
console.log("checks key found:", !!checks);
const FROM = 0.215, RISE = 0.002;
const a = Math.round(FROM * d.rate), n = Math.round(RISE * d.rate);
for (const pad of [null, 0.48, 0.5]) {
  const len = d.chans[0].length - a;
  const total = pad ? Math.max(len, Math.round(pad * d.rate)) : len;
  const chans = d.chans.map((c) => { const x = new Float32Array(total); x.set(c.subarray(a), 0); for (let k = 0; k < n; k++) x[k] *= k / n; return x; });
  const out = `/tmp/look/mend/b4321/cut.${pad ?? "nopad"}.wav`;
  fs.writeFileSync(out, wordCutWav(chans, d.rate, wavHeader));
  const cd = decode(out);
  const own = checksFor(row, checks, path.basename(src));
  const lines = checkSound(cd.mono, cd.rate, row, own).map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
  const parts = soundingParts(cd.mono, cd.rate, checks);
  console.log(`\npad ${pad}: ${out} ${cd.seconds.toFixed(4)} s, ${total} samples, sha256 ${sha(out).slice(0, 16)}, peak ${db(peak(cd.mono)).toFixed(1)} dB; first sample ${cd.chans.map((c) => c[0])}`);
  for (const l of lines) console.log("  " + l);
  console.log("  parts:", parts.map((p) => `${p.start.toFixed(3)}-${p.end.toFixed(3)}`).join(", "));
}
