#!/usr/bin/env node
// node pipeline/sound/laughread.mjs [--write]
// The laughs read side by side: a DESCRIPTION, never a gate (the lead's mails B874 (2), B884 (1) and B884 (4),
// Dec 5, 2026). No call, no credit, no key. For each file: its pulses, its syllables (tops nearer than 0.16 s joined,
// the lead's number), the steps between them, and the three rows of B884 (4): the pitch's fall from the first
// syllable to the last, what the time between syllables is made of, the steps' spread. With --write the numbers go
// to audio/trials/laugh9/reading.json. Nobody in the build can hear: nothing here says how a file sounds, none is
// called a laugh, and no file goes into the game or stays out of it on these numbers.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "./lib/files.mjs";
import { laughSyllables, laughShape, LAUGH_SYLLABLES, LAUGH_SHAPE } from "./lib/laugh.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const FILES = Object.freeze([
  { name: "Sal F1.03", file: "audio/voice/cuts/F1.03.wav", is: "a row in the game; Brandon has not faulted it" },
  { name: "Donnie F1.33", file: "audio/voice/cuts/F1.33.wav", is: "a row in the game" },
  { name: "Vince A", file: "audio/trials/laugh9/a-shipped/cuts/C6.21.wav", is: "in the game until Dec 5, 2026, 10:25 AM MT; heard and faulted by Brandon" },
  { name: "Vince B", file: "audio/trials/laugh9/b-take3-whole/cuts/C6.21.wav", is: "not in the game (the lead's mail B874 (4))" },
  { name: "Vince C", file: "audio/trials/laugh9/c-take2-cut/cuts/C6.21.wav", is: "in the game since then (the lead's mail B884 (2)); not heard by anyone" },
  { name: "Vince D", file: "audio/trials/laugh9/d-alone-call4/cuts/C6.21.wav", is: "for Brandon's ear only, never in the game (the lead's mail B884 (3))" },
  { name: "Donnie F1.31", file: "audio/voice/cuts/F1.31.wav", is: "a row in the game" },
  { name: "Sal D2.10", file: "audio/voice/cuts/D2.10.wav", is: "a row in the game" },
]);

export const readOne = (f) => {
  const d = decode(path.join(root, f.file));
  return { ...f, seconds: Math.round(d.seconds * 100) / 100, syllables: laughSyllables(d.mono, d.rate), shape: laughShape(d.mono, d.rate) };
};
// The eight in the list's order. readSome(from, to) reads a part of the list by the same reading, so that a test
// reads the eight in two halves, each under its time (the lead's mail B1311 (4), Dec 5, 2026: the test's limit stands).
export const readSome = (from = 0, to = FILES.length) => FILES.slice(from, to).map(readOne);
export const readAll = () => readSome();

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rows = readAll();
  console.log("file | seconds | pulses -> syllables | steps by first top: median, least, most | a second in the first 2 s | quiet share | pitch first -> last (semitones) | between syllables: seconds; voiced / breathed / silent in 100 | spread by first top / by highest top");
  for (const r of rows) {
    const s = r.syllables, h = r.shape, t = s.byFirstTop;
    console.log(`${r.name} | ${r.seconds} | ${s.pulses} -> ${s.syllables} | ${t.median}, ${t.least}, ${t.most} | ${t.aSecondInFirst} | ${s.quietShare} | ${h.firstHz} -> ${h.lastHz} Hz (${h.fallSemitones}), ${h.pitched} of ${h.syllables} syllables with a pitch | ${h.between.seconds} s; ${h.between.voiced} / ${h.between.breathed} / ${h.between.silent} | ${h.spread.byFirstTop} / ${h.spread.byHighestTop}`);
  }
  if (process.argv.includes("--write")) {
    const out = { what: "The laughs read side by side: a description, not a gate. MEASURED from the files; nobody in the build has heard them, none is called a laugh here, and no file goes into the game or stays out of it on these numbers (the lead's mails B884 (1) and (4), Dec 5, 2026). Brandon's ear rules.", numbers: { syllables: LAUGH_SYLLABLES, shape: LAUGH_SHAPE, whose: "joinSeconds 0.16 is the lead's; every other number is the sound owner's and no ear has ruled it" }, rows };
    fs.writeFileSync(path.join(root, "audio/trials/laugh9/reading.json"), JSON.stringify(out, null, 1) + "\n");
    console.log("Written: audio/trials/laugh9/reading.json");
  }
}
