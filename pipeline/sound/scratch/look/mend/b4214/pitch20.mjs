// Machine-only (B3599): the pitch of a take's cut by 20 ms steps, as the hum rule's counter reads it (the lead's mail B4214 (B)).
// Run from the repo's root: node pipeline/sound/scratch/look/mend/b4214/pitch20.mjs <wav> <from s> <to s>
import path from "node:path";
import { pathToFileURL } from "node:url";
const lib = (f) => import(pathToFileURL(path.resolve("pipeline/sound/lib", f)).href);
const { decode } = await lib("files.mjs");
const { voicedFrames, PITCH } = await lib("pitch.mjs");
const { humNotes, burstsOf, HUM9 } = await lib("noword.mjs");
const [file, from, to] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const d = decode(file);
const mono = d.mono.subarray(Math.round(from * d.rate), Math.round(to * d.rate));
const frames = voicedFrames(mono, d.rate);
console.log(`${file}, ${from} to ${to} s of the take (${(mono.length / d.rate).toFixed(3)} s); the pitch reader: frames of ${PITCH.frameSeconds} s every ${PITCH.hopSeconds} s, ${PITCH.minHz} to ${PITCH.maxHz} Hz, clarity ${PITCH.clarity} or more; ${frames.length} voiced frames`);
console.log("t (s) from the cut's start | Hz | semitones over 55 Hz | '-' = no pitch read (unvoiced or under the clarity line)");
const rows = [];
for (let t = 0; t <= mono.length / d.rate + 1e-9; t += 0.02) {
  let best = null;
  for (const f of frames) if (Math.abs(f.t - t) <= 0.0026 && (!best || Math.abs(f.t - t) < Math.abs(best.t - t))) best = f;
  rows.push(best ? `${t.toFixed(2)} | ${best.hz.toFixed(1)} | ${(12 * Math.log2(best.hz / 55)).toFixed(2)}` : `${t.toFixed(2)} | - | -`);
}
console.log(rows.join("\n"));
const notes = humNotes(mono, d.rate);
console.log(`notes by the counter (${HUM9.noteSeconds} s or more held within ${HUM9.withinSemitones} of a semitone, not sliding over ${HUM9.slideSemitonesASecond} semitones a second): ${notes.length}: ${JSON.stringify(notes)}`);
const b = burstsOf(mono, d.rate);
console.log(`bursts: ${JSON.stringify(b)}`.slice(0, 400));
