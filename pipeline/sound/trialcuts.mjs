#!/usr/bin/env node
// Two cuts of the laugh's take for Brandon's ear (the manager's call M75, Dec 2, 2026, 3:38 PM MT). No call, no
// credits. Neither cut is in the game and neither is shipped: nothing under public/audio/ or audio/voice/cuts/ is
// written here. The two cuts and their records go to audio/trials/laugh/short/ and audio/trials/laugh/whole/.
//
//   node pipeline/sound/trialcuts.mjs
//
// The rules are the manager's (M75, point 3):
// - both cuts start 0.03 s (the kit's lead) before the first run of the laugh's measure that is 0.3 s or longer;
// - WHOLE ends at the take's end;
// - SHORT ends in the middle of the first measured silence after that run, by the kit's own silence line (slices
//   of 10 ms by the loudest sample, 40 dB under the scene's loudest sample, 0.05 s or longer).
// On each cut: the laugh's three marks, the words heard by the speech-to-text tool, the row's level and the
// read-back, the last two by the ship's own code pointed at the trial folder.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { decode } from "./lib/files.mjs";
import { marksLaugh, soundRuns, NOTE_MARKS, RUNS_BY, peak, rms } from "../../tools/lib/audiochecks.mjs";
import { shipVoice, setsOf, voiceGain } from "./lib/ship.mjs";
import { hearing, twoHearings } from "./lib/words.mjs";
import { hearFiles, sameWords, readData, MODELS, TOOL, toolThere, root } from "./hear.mjs";

const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const checks = config.elevenlabs.checks;
const format = JSON.parse(fs.readFileSync(path.join(root, "audio/FORMAT.json"), "utf8"));
const lines = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
const TAKE = "audio/voice/source/peanut.note.wordless.wav";
const ROW = "C6.21";
const BEFORE = "C6.20";
/** Where the laugh's own cut began when the take was measured (the join after C6.20, Dec 2, 2026, 3:22 PM MT). */
const JOIN = 3.97;
const LEAD = 0.03;
const FIRST_RUN_SECONDS = 0.3;
const OUT = path.join(root, "audio/trials/laugh");
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const r3 = (x) => Math.round(x * 1000) / 1000;
const r1 = (x) => Math.round(x * 10) / 10;
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";

const d = decode(path.join(root, TAKE));
const rate = d.rate;
// The laugh's measure: runs by each slice's mean level, on the laugh's stretch alone (from the join to the end).
const from = Math.round(JOIN * rate);
const runs = soundRuns(d.mono.subarray(from), rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level).map((r) => ({ start: r3(JOIN + r.start), end: r3(JOIN + r.end) }));
const first = runs.find((r) => r.end - r.start >= FIRST_RUN_SECONDS - 1e-9);
if (!first) throw new Error("No run of 0.3 s or longer in the laugh's stretch. Nothing was written.");
const start = r3(first.start - LEAD);
// The kit's silence line over the whole scene.
const size = Math.round(0.01 * rate);
const floor = peak(d.mono) * Math.pow(10, -checks.silenceBelowPeakDb / 20);
const quiet = [];
for (let s = 0; s * size < d.mono.length; s++) quiet.push(peak(d.mono.subarray(s * size, Math.min(d.mono.length, (s + 1) * size))) < floor);
const silences = [];
for (let s = 0, a = -1; s <= quiet.length; s++) {
  if (s < quiet.length && quiet[s]) { if (a < 0) a = s; }
  else if (a >= 0) { if ((s - a) * 0.01 >= 0.05 - 1e-9) silences.push({ from: r3(a * 0.01), to: r3(s * 0.01) }); a = -1; }
}
const after = silences.find((x) => x.from >= first.end - 1e-9);
if (!after) throw new Error("No measured silence after the first run. Nothing was written.");
const startIn = silences.find((x) => x.from <= start + 1e-9 && x.to >= start - 1e-9) ?? null;
const cutsWanted = [
  { name: "short", film: "Test Talk 11", start, end: r3((after.from + after.to) / 2), endBy: `the middle of the first measured silence after that run (${after.from} to ${after.to} s of the scene)` },
  { name: "whole", film: "Test Talk 12", start, end: r3(d.seconds), endBy: "the take's end" },
];
const was = JSON.parse(fs.readFileSync(path.join(root, "out/work/sound/note-cuts/peanut.note.wordless", `${ROW}.json`), "utf8"));
const { same, wordless } = sameWords();
const rowOf = (id) => lines.find((l) => l.id === id) ?? {};
const heardData = readData();
const meanDb = (x, a, b) => db(rms(x, a, b));
const out = [];
for (const c of cutsWanted) {
  const dir = path.join(OUT, c.name);
  const cutsDir = path.join(dir, "cuts");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(cutsDir, { recursive: true });
  const wav = path.join(cutsDir, `${ROW}.wav`);
  const len = r3(c.end - c.start);
  // The same command the scene's cuts are written with: a 5 ms fade at each end.
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(c.start), "-t", String(len), "-i", path.join(root, TAKE), "-af", `afade=t=in:st=0:d=0.005,afade=t=out:st=${Math.max(0, len - 0.005)}:d=0.005`, "-c:a", "pcm_s16le", wav]);
  if (r.status !== 0) throw new Error(`The cut could not be written: ${String(r.stderr).slice(0, 200)}`);
  const cut = decode(wav);
  const a0 = Math.round(c.start * rate);
  const a1 = Math.round(c.end * rate);
  const marks = marksLaugh(cut.mono, cut.rate);
  const cutRuns = soundRuns(cut.mono, cut.rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level).map((x) => ({ start: r3(x.start), end: r3(x.end) }));
  // The cut's own timing record, as the scene's cuts have one: no word was sent, so it holds no word.
  const timing = { ...was, scene: { file: TAKE, start: c.start, end: c.end }, seconds: r3(cut.seconds), characters: [], trial: `not shipped: a cut for Brandon's ear only (the manager's call M75), the film "${c.film}"` };
  fs.writeFileSync(path.join(cutsDir, `${ROW}.json`), JSON.stringify(timing, null, 1) + "\n");
  // The words heard, by both models; a cut sent with no word passes when no word of the row before is heard in it.
  let words = { tool: TOOL, ran: false, why: "the speech-to-text tool is not set up on this machine" };
  if (toolThere()) {
    const hear = (model) => {
      const h = hearFiles([wav], model, heardData).get(wav);
      return { model, heard: h.text, ...hearing({ spoken: "", heard: h.text, wordless: true, before: rowOf(BEFORE).spoken ?? "", after: "", direction: rowOf(ROW).tag ?? "", same, syllables: wordless.syllables }) };
    };
    const a = hear(MODELS[0]);
    const b = hear(MODELS[1]);
    words = { tool: TOOL, ran: true, first: a, second: b, ...twoHearings(a, b) };
  }
  // The row's level and the read-back, by the ship's own code, written into the trial folder and nowhere else.
  const ctx = { root, cutsDir, shipDir: dir, sets: setsOf(format), checks, truePeakMaxDb: config.mix.truePeakMaxDb };
  const entry = shipVoice(ROW, ctx);
  const files = Object.fromEntries(Object.entries(entry.files).map(([set, f]) => [set, { ...f, sha256Whole: sha(path.join(root, f.file)), gainInTheMix: voiceGain(f, config.mix) }]));
  const record = {
    what: `A cut of the laugh's take for Brandon's ear only (the manager's call M75, Dec 2, 2026, 3:38 PM MT), the film "${c.film}". NOT SHIPPED and not in the game: nothing under public/audio/ or audio/voice/cuts/ was written. How it sounds is UNKNOWN until he has heard it.`,
    written: mtNow(),
    row: ROW,
    name: c.name,
    film: c.film,
    take: TAKE,
    takeSha256: sha(path.join(root, TAKE)),
    start: c.start,
    end: c.end,
    seconds: r3(cut.seconds),
    startBy: `${LEAD} s before the first run of the laugh's measure that is ${FIRST_RUN_SECONDS} s or longer (${first.start} to ${first.end} s of the scene)${startIn ? `; it lies in the measured silence of ${startIn.from} to ${startIn.to} s` : "; it lies in NO measured silence of the kit's line"}`,
    endBy: c.endBy,
    marks: marks.map((m) => ({ name: m.name, pass: m.pass, value: m.value, detail: m.detail })),
    marksPass: marks.every((m) => m.pass),
    runs: cutRuns,
    edges: { firstTenMsMeanDb: r1(meanDb(d.mono, a0, a0 + size)), lastTenMsMeanDb: r1(meanDb(d.mono, a1 - size, a1)), note: "the mean level of the first and the last 10 ms of the stretch, read on the take before the fades" },
    wordsHeard: words,
    cut: { file: path.relative(root, wav), bytes: fs.statSync(wav).size, sha256: sha(wav), seconds: r3(cut.seconds), peakDb: r1(db(peak(cut.mono))), timing: path.relative(root, path.join(cutsDir, `${ROW}.json`)) },
    level: { gainDb: entry.gainDb, peakHold: entry.peakHold ?? null, voiceLufs: config.mix.voiceLufs, truePeakMaxDb: config.mix.truePeakMaxDb },
    files,
    readBackPass: Object.values(files).every((f) => f.readBack?.pass),
    entry,
  };
  fs.writeFileSync(path.join(dir, "record.json"), JSON.stringify(record, null, 1) + "\n");
  out.push(record);
  console.log(`${c.name} ("${c.film}"): ${c.start} to ${c.end} s, ${record.seconds} s; marks: ${marks.map((m) => `${m.pass ? "PASS" : "MISS"} ${m.name} ${typeof m.value === "number" ? m.value.toFixed(3) : m.value}`).join("; ")}`);
  console.log(`  runs in the cut: ${cutRuns.map((x) => `${x.start}-${x.end}`).join(", ")}; edges ${record.edges.firstTenMsMeanDb} and ${record.edges.lastTenMsMeanDb} dB`);
  console.log(`  words heard: ${words.ran ? `${MODELS[0]} "${words.first.heard}" (${words.first.pass ? "pass" : "not passed"}); ${MODELS[1]} "${String(words.second.heard).slice(0, 80)}" (${words.second.pass ? "pass" : "not passed"}); ${words.verdict}` : words.why}`);
  for (const [set, f] of Object.entries(files)) console.log(`  ${set}: ${f.file}, ${f.bytes} bytes, ${f.seconds} s, peak ${f.peakDb} dB, ${f.lufs ?? "no"} LUFS, sha256 ${f.sha256}; read-back ${f.readBack.pass ? "PASS" : "FAIL"} (${f.readBack.lines.length} checks); gain in the mix ${f.gainInTheMix.gainDb} dB by ${f.gainInTheMix.by}${f.gainInTheMix.heldDb ? `, held ${f.gainInTheMix.heldDb} dB under` : ""}`);
  console.log(`  the cut: ${record.cut.file}, peak ${record.cut.peakDb} dB, sha256 ${record.cut.sha256.slice(0, 16)}; the ship's gain on it ${entry.gainDb} dB; timing ${entry.timing.passed ? "passed" : "not passed"}: ${entry.timing.state}`);
}
console.log(`the laugh's runs from the join (${JOIN} s): ${runs.map((x) => `${x.start}-${x.end}`).join(", ")}`);
console.log(`the scene's measured silences: ${silences.map((x) => `${x.from}-${x.to}`).join(", ")}`);
