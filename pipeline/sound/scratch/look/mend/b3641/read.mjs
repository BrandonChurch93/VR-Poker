// B3641 (1): every shipped piece of kind one and the unshipped takes named on the command line, read by the kit's own
// check "one sound, no hole" as the tree has it (checkOne, checkOneKept, strayTicks of tools/lib/audiochecks.mjs), each
// take decoded as the check decodes it and each row with its own allowed silence (checksFor). No call; writes only the
// JSON named first on the command line. Run once before the rule and once after it; table.mjs lays the two side by side.
import fs from "node:fs";
import path from "node:path";
const root = "/home/user/workspace/VR-Poker";
const { checkOne, checkOneKept, strayTicks, soundingParts } = await import(`${root}/tools/lib/audiochecks.mjs`);
const { decode } = await import(`${root}/pipeline/sound/lib/files.mjs`);
const { checksFor } = await import(`${root}/pipeline/sound/lib/shape.mjs`);
const cfg = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8")).elevenlabs.checks;
const sounds = JSON.parse(fs.readFileSync(`${root}/sound/sounds.json`, "utf8")).sounds;
const list = JSON.parse(fs.readFileSync(`${root}/public/audio/manifest.json`, "utf8"));
const [outFile, ...more] = process.argv.slice(2);
const read = (label, file, row) => {
  const d = decode(file);
  const checks = checksFor(row, cfg, path.basename(file));
  const one = checkOne(d.mono, d.rate, checks)[0];
  const kept = checkOneKept(d.mono, d.rate, checks)[0];
  const stray = one.pass ? null : strayTicks(d.mono, d.rate, checks);
  return { label, file: path.basename(file), allowed: checks.oneSilenceMaxSeconds, partsOverTheLine: soundingParts(d.mono, d.rate, checks).length, pass: one.pass, detail: one.detail, keptPass: kept.pass, keptDetail: kept.detail, strayEnd: stray ? stray.end : null, strayTicks: stray ? stray.ticks.length : 0 };
};
const out = [];
const seen = new Set();
for (const e of list.record.sfx.filter((x) => x.kind === "one")) {
  const key = `${e.row}/${e.take_file}`;
  if (seen.has(key)) continue;
  seen.add(key);
  out.push(read(`shipped ${e.id}`, `${root}/audio/sfx/source/${e.take_file}`, sounds.find((s) => s.id === e.row)));
}
for (const f of more) {
  const id = path.basename(f).replace(/\.take\d.*$/, "");
  out.push(read(`not shipped ${id}`, f, sounds.find((s) => s.id === id)));
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(`${out.length} takes read (${seen.size} shipped pieces of kind one, ${more.length} not shipped) into ${outFile}`);
