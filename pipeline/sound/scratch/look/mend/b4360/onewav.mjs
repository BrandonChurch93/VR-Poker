// The one wav for Brandon's ears (the lead's B4360 (3), Dec 8, 2026): "the take as bought then the cut as it
// ships, half a second of silence before, between and after, with its measured length in the name". No level
// moved: both stand in it sample for sample. Run from the repo's root: node <this file> <out dir>.
import fs from "node:fs";
import path from "node:path";
import { decode, wavHeader, sha } from "../../../../lib/files.mjs";
import { wordCutWav } from "../../../../lib/wordcuts.mjs";
const root = process.cwd();
const outDir = process.argv[2];
const take = decode(path.join(root, "audio/sfx/source/table.fingertap.take1.wav"));
const cut = decode(path.join(root, "audio/sfx/cuts/table.fingertap.piece1.wav"));
if (take.rate !== cut.rate || take.chans.length !== cut.chans.length) throw new Error("the two files differ in rate or channels");
const gap = Math.round(0.5 * take.rate);
const nT = take.chans[0].length, nC = cut.chans[0].length;
const total = gap + nT + gap + nC + gap;
const chans = take.chans.map((c, i) => {
  const x = new Float32Array(total);
  x.set(c, gap);
  x.set(cut.chans[i], gap + nT + gap);
  return x;
});
const seconds = total / take.rate;
const name = `table.fingertap.take-then-cut.${seconds.toFixed(3)}s.wav`;
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, name);
fs.writeFileSync(file, wordCutWav(chans, take.rate, wavHeader));
const back = decode(file);
let bad = 0;
for (let c = 0; c < chans.length; c++) for (let k = 0; k < total; k++) if (back.chans[c][k] !== chans[c][k]) bad++;
const quiet = (from, n) => back.chans.every((c) => c.subarray(from, from + n).every((v) => v === 0));
console.log(JSON.stringify({ file: path.relative(root, file), bytes: fs.statSync(file).size, sha256: sha(file), seconds: back.seconds, rate: back.rate, channels: back.chans.length, takeSeconds: nT / take.rate, cutSeconds: nC / cut.rate, takeAt: gap / take.rate, cutAt: (gap + nT + gap) / take.rate, samplesNotAsWritten: bad, silenceBefore: quiet(0, gap), silenceBetween: quiet(gap + nT, gap), silenceAfter: quiet(gap + nT + gap + nC, gap) }, null, 1));
