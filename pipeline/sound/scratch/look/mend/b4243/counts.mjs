// Machine-only (B3599): the hum counter's count on a take's cut as written, and with one number moved (the lead's mail B4243 (b)):
// a note of 0.08 s in place of 0.12 s; held within 1 semitone in place of 0.5; both. No call. The rule itself is not changed.
// Run from the repo's root: node pipeline/sound/scratch/look/mend/b4243/counts.mjs <wav> <from s> <to s> [<wav> <from> <to> ...]
import path from "node:path";
import { pathToFileURL } from "node:url";
const lib = (f) => import(pathToFileURL(path.resolve("pipeline/sound/lib", f)).href);
const { decode } = await lib("files.mjs");
const { humNotes, HUM9 } = await lib("noword.mjs");
const a = process.argv.slice(2);
const kinds = [
  ["as written", {}],
  ["a note of 0.08 s or more (0.12 as written)", { noteSeconds: 0.08 }],
  ["held within 1 semitone (0.5 as written)", { withinSemitones: 1 }],
  ["both: 0.08 s and 1 semitone", { noteSeconds: 0.08, withinSemitones: 1 }],
];
for (let i = 0; i + 2 < a.length + 0; i += 3) {
  const [file, from, to] = [a[i], Number(a[i + 1]), Number(a[i + 2])];
  const d = decode(file);
  const mono = d.mono.subarray(Math.round(from * d.rate), Math.round(to * d.rate));
  console.log(`${file}, ${from} to ${to} s of the take (${(mono.length / d.rate).toFixed(3)} s)`);
  for (const [name, change] of kinds) {
    const n = { ...HUM9, ...change };
    const notes = humNotes(mono, d.rate, n);
    console.log(`  ${name} [noteSeconds ${n.noteSeconds}, withinSemitones ${n.withinSemitones}, slide ${n.slideSemitonesASecond} st/s, break ${n.breakSeconds} s, stray ${n.strayFrames}]: ${notes.length} notes${notes.length >= HUM9.minNotes ? "" : `, under ${HUM9.minNotes}`}: ${notes.map((x) => `${x.hz} Hz ${x.start.toFixed(2)} to ${x.end.toFixed(2)} s (slide ${x.slide})`).join("; ") || "none"}`);
  }
}
