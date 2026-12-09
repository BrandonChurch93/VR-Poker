// B4781, the costed list: the two bought takes of tape.load, the parts that count and the silences between them,
// by the kit's own countingParts of tools/lib/audiochecks.mjs, each take decoded as the check decodes it. No call,
// nothing written. Numbers only; nobody in the build can hear.
import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const A = await import(`${root}/tools/lib/audiochecks.mjs`);
const { decode } = await import(`${root}/pipeline/sound/lib/files.mjs`);
const { checksFor } = await import(`${root}/pipeline/sound/lib/shape.mjs`);
const cfg = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8")).elevenlabs.checks;
const row = JSON.parse(fs.readFileSync(`${root}/sound/sounds.json`, "utf8")).sounds.find((s) => s.id === "tape.load");
for (const f of ["tape.load.take1.wav", "tape.load.take1.remake.wav"]) {
  const d = decode(`${root}/audio/sfx/source/${f}`);
  const checks = checksFor(row, cfg, f);
  const all = A.checkSound ? A.checkSound(d.mono, d.rate, row, checks) : [];
  const parts = A.countingParts(d.mono, d.rate, checks);
  console.log(`${f}: ${(d.mono.length / d.rate).toFixed(3)} s; allowed silence ${checks.oneSilenceMaxSeconds} s`);
  console.log(`  countingParts: ${JSON.stringify(parts).slice(0, 900)}`);
  for (const c of all) console.log(`  ${c.pass ? "PASS" : "FAIL"} ${c.name}: ${String(c.detail).slice(0, 260)}`);
}
