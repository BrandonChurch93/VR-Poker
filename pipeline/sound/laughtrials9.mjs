#!/usr/bin/env node
// Three files of Vince's laugh alone, for Brandon's ear (the lead's mail B503, Dec 5, 2026, 12:05 AM MT; the
// brief kit/notes/brief-sound-ninth-owner.md, Job 1). No call, no credits, no key. Each file is made as it would
// ship: cut by the commands the buying code cuts with, levelled and encoded by the ship's own code (shipVoice)
// pointed at a folder of its own. Nothing under public/audio/ or audio/voice/cuts/ is written here.
//
//   node pipeline/sound/laughtrials9.mjs
//
//   a  audio/trials/laugh9/a-shipped/      call 3's take, ended in the silence inside the laugh: IN THE GAME UNTIL
//                                          Dec 5, 2026, 10:25 AM MT, not since (the folder keeps its name)
//   b  audio/trials/laugh9/b-take3-whole/  call 3's take whole, as the rule written before the call cut it
//   c  audio/trials/laugh9/c-take2-cut/    call 2's take, ended in its last measured silence inside the laugh:
//                                          THE CUT THAT SHIPS since then, in a's place (the lead's mail B884 (2),
//                                          his decision and Brandon's to overrule)
//   d  audio/trials/laugh9/d-alone-call4/  call 4, the row made alone: written by `sound.mjs scene --piece peanut
//                                          --note --laugh 4 --measure`, not by this file, and never in the game
//
// THIS FILE IS NOT RUN AGAIN AS IT STANDS without reading it first: a run writes the three folders anew, and the
// records of a and c were given their words on the change by hand (what, says, inTheGame; a's bursts and level30).
//
// The numbers of each cut (where its work cut starts in the scene, how long the work cut is, where the file ends
// in it) are the ones `sound.mjs scene --piece peanut --note --laugh N --measure` wrote into the take's own JSON
// (laughReadings) and, for c, the ones a dry measure of take 2 gave under the end-in-silence rule. The cut marked
// `ships` (c since B884 (2)) is compared byte for byte with audio/voice/cuts/C6.21.wav: if it differs, nothing is written and the run fails.
// Nobody in the build can hear: a record here holds what was measured, never how it sounds.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { decode, loudness } from "./lib/files.mjs";
import { marksLaugh, peak, rms, clipRuns, NOT_SILENT_MIN_DB } from "../../tools/lib/audiochecks.mjs";
import { shipVoice, setsOf, voiceGain } from "./lib/ship.mjs";
import { laughWords, laughLevel, laughRuns, pulsesFields } from "./lib/laugh.mjs";
import { hearFiles, sameWords, readData, MODELS, TOOL, toolThere, root } from "./hear.mjs";

const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const checks = config.elevenlabs.checks;
const format = JSON.parse(fs.readFileSync(path.join(root, "audio/FORMAT.json"), "utf8"));
const lines = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
const ROW = "C6.21";
const BEFORE = "C6.20";
const OUT = path.join(root, "audio/trials/laugh9");
const FADE = 0.005;
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const r3 = (x) => Math.round(x * 1000) / 1000;
const r1 = (x) => Math.round(x * 10) / 10;
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";

/** The three cuts. `workStart` and `workSeconds`: the laugh's work cut in the scene; `end`: where the file ends in the work cut, null for the whole. */
export const CUTS = Object.freeze([
  { key: "a", name: "a-shipped", call: 3, take: "audio/voice/source/peanut.note.laugh3.wav", workStart: 4.54, workSeconds: 4.13, end: 2.08, says: "call 3's take, its first 2.080 s: the cut that was in the game until Dec 5, 2026, 10:25 AM MT", ships: false },
  { key: "b", name: "b-take3-whole", call: 3, take: "audio/voice/source/peanut.note.laugh3.wav", workStart: 4.54, workSeconds: 4.13, end: null, says: "call 3's take whole", ships: false },
  { key: "c", name: "c-take2-cut", call: 2, take: "audio/voice/source/peanut.note.laugh2.wav", workStart: 4.46, workSeconds: 4.2, end: 3.91, says: "call 2's take, ended in its last silence inside the laugh: the cut that ships since Dec 5, 2026, 10:25 AM MT (the lead's mail B884 (2))", ships: true },
]);

const run = () => {
  if (!toolThere()) throw new Error("The speech-to-text tool is not set up on this machine. Nothing was written.");
  const shippedWav = path.join(root, "audio/voice/cuts", `${ROW}.wav`);
  const shippedJson = JSON.parse(fs.readFileSync(path.join(root, "audio/voice/cuts", `${ROW}.json`), "utf8"));
  const rowOf = (id) => lines.find((l) => l.id === id) ?? {};
  const { same, wordless } = sameWords();
  const heardData = readData();
  const tmp = fs.mkdtempSync(path.join(root, "out/work/sound/laughtrials9-"));
  const made = [];
  // First every cut is written to a work folder; a is proved against the cut that ships before anything is kept.
  for (const c of CUTS) {
    const takeFile = path.join(root, c.take);
    const takeJson = JSON.parse(fs.readFileSync(takeFile.replace(/\.wav$/, ".json"), "utf8"));
    const work = path.join(tmp, `${c.name}.work.wav`);
    const len = c.workSeconds;
    // The scene's own cut command (sound.mjs, measureScene): a 5 ms fade at each end of the work cut.
    let r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(c.workStart), "-t", String(len), "-i", takeFile, "-af", `afade=t=in:st=0:d=${FADE},afade=t=out:st=${Math.max(0, len - FADE)}:d=${FADE}`, "-c:a", "pcm_s16le", work]);
    if (r.status !== 0) throw new Error(`The work cut of ${c.name} could not be written: ${String(r.stderr).slice(0, 200)}`);
    const wav = path.join(tmp, `${c.name}.wav`);
    if (c.end === null) fs.copyFileSync(work, wav);
    else {
      // The laugh's own end (sound.mjs, laughMeasure): the file ends at `end` with a 5 ms fade before it.
      r = spawnSync("ffmpeg", ["-v", "error", "-y", "-t", String(c.end), "-i", work, "-af", `afade=t=out:st=${Math.max(0, c.end - FADE)}:d=${FADE}`, "-c:a", "pcm_s16le", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", wav]);
      if (r.status !== 0) throw new Error(`The cut of ${c.name} could not be written: ${String(r.stderr).slice(0, 200)}`);
    }
    made.push({ c, takeFile, takeJson, work, wav });
  }
  const a = made.find((m) => m.c.ships);
  if (sha(a.wav) !== sha(shippedWav)) throw new Error(`Cut ${a.c.key}, made here from the take, is not the file that ships (audio/voice/cuts/${ROW}.wav): ${sha(a.wav).slice(0, 16)} against ${sha(shippedWav).slice(0, 16)}. Nothing was written.`);

  const out = [];
  for (const { c, takeFile, takeJson, work, wav: made1 } of made) {
    const dir = path.join(OUT, c.name);
    const cutsDir = path.join(dir, "cuts");
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(cutsDir, { recursive: true });
    const wav = path.join(cutsDir, `${ROW}.wav`);
    fs.copyFileSync(made1, wav);
    const cut = decode(wav);
    const w = decode(work);
    const end = c.end ?? c.workSeconds;
    // The fade at the file's end and the level there, read on the work cut before the file's own fade.
    const at = Math.min(w.mono.length, Math.round(end * w.rate));
    const half = Math.round(0.005 * w.rate);
    const lastFive = w.mono.subarray(Math.max(0, at - half), at);
    const around = w.mono.subarray(Math.max(0, at - half), Math.min(w.mono.length, at + half));
    const top = peak(w.mono);
    const runsWork = laughRuns(w.mono, w.rate).map((x) => [r3(x.start), r3(x.end)]);
    const inSilence = c.end === null ? null : (() => { for (let i = 0; i + 1 < runsWork.length; i++) if (end > runsWork[i][1] - 1e-9 && end < runsWork[i + 1][0] + 1e-9) return { from: runsWork[i][1], to: runsWork[i + 1][0], seconds: r3(runsWork[i + 1][0] - runsWork[i][1]) }; return null; })();
    // The timing record, as the shipped cut has one: no word, no spoken character.
    const sent = takeJson.inputs?.[1]?.text ?? takeJson.laughReadings?.sent ?? null;
    const base = c.ships ? shippedJson : {
      ...shippedJson, take: path.basename(c.take, ".wav"), text_sent: sent, scene: { file: c.take, start: c.workStart, end: r3(c.workStart + end) }, seconds: r3(cut.seconds),
      laughWrittenOut: { ...shippedJson.laughWrittenOut, letters: String(sent ?? "").replace(/\[[^\]]*\]/g, "").trim() },
      laughEndsInside: c.end === null ? undefined : { cutEnds: end, how: inSilence ? `in the measured silence of ${inSilence.seconds.toFixed(2)} s (${inSilence.from.toFixed(2)} to ${inSilence.to.toFixed(2)} s of the work cut) inside the laugh, at its middle` : "at no measured silence", secondsLeftOut: r3(runsWork[runsWork.length - 1][1] - (inSilence?.to ?? end)) },
      onBrandonsWord: `call ${c.call} of 4 on Brandon's word on Vince's laugh (kit/notes/brief-sound-ninth-owner.md, Job 1)`,
      trial: "not shipped: a cut for Brandon's ear only (the lead's mail B503)",
    };
    // The lead's mail B511: the timing record of a row with no word carries the laugh's pulses, measured from this cut.
    const timing = { ...base, ...pulsesFields(cut.mono, cut.rate) };
    if (c.ships && JSON.stringify(shippedJson.pulses ?? null) !== JSON.stringify(timing.pulses)) {
      // The cut that ships: its own record is given the pulses, with nothing else changed. `ship --piece peanut` then carries them into the two sets.
      fs.writeFileSync(path.join(root, "audio/voice/cuts", `${ROW}.json`), JSON.stringify(timing, null, 1) + "\n");
      console.log(`The record of the cut that ships (audio/voice/cuts/${ROW}.json) now carries its ${timing.pulses.length} pulses. Next: node pipeline/sound/sound.mjs ship --piece peanut`);
    }
    if (!c.ships) { delete timing.wordTimes; delete timing.timing; }
    fs.writeFileSync(path.join(cutsDir, `${ROW}.json`), JSON.stringify(timing, null, 1) + "\n");
    // The five marks, read the way `--measure` reads them.
    const hearings = MODELS.map((model) => ({ model, text: hearFiles([wav], model, heardData).get(wav).text }));
    const words = laughWords(hearings, { direction: rowOf(ROW).tag ?? "", before: rowOf(BEFORE).spoken ?? "", cutAway: "", same, syllables: wordless.syllables });
    const loud = loudness(wav);
    const level = laughLevel({ truePeakDb: loud.truePeak, lufs: loud.lufs, samplePeakDb: db(peak(cut.mono)), clipRuns: clipRuns(cut.mono, checks.clipRunSamples), seconds: cut.seconds }, { truePeakMaxDb: config.mix.truePeakMaxDb, notSilentMinDb: NOT_SILENT_MIN_DB });
    const three = marksLaugh(cut.mono, cut.rate);
    const marks = [
      ...three.map((m) => ({ name: m.name, pass: m.pass, value: m.value, detail: m.detail })),
      { name: words.name, pass: words.pass, value: words.each.reduce((n, e) => n + e.words.length, 0), detail: words.detail },
      { name: level.name, pass: level.pass, value: loud.truePeak, detail: level.detail },
    ];
    // The level and the encode, by the ship's own code, written into this folder and nowhere else.
    const ctx = { root, cutsDir, shipDir: dir, sets: setsOf(format), checks, truePeakMaxDb: config.mix.truePeakMaxDb };
    const entry = shipVoice(ROW, ctx);
    const files = Object.fromEntries(Object.entries(entry.files).map(([set, f]) => [set, { ...f, sha256Whole: sha(path.join(root, f.file)), gainInTheMix: voiceGain(f, config.mix) }]));
    const sameAsShipped = c.ships ? Object.fromEntries(Object.entries(files).map(([set, f]) => { const pub = path.join(root, "public/audio", path.relative(dir, path.join(root, f.file))); return [set, fs.existsSync(pub) && sha(pub) === f.sha256Whole]; })) : null;
    const record = {
      what: `Vince's laugh alone, cut ${c.key}: ${c.says}. For Brandon's ear (the lead's mail B503, Dec 5, 2026). ${c.ships ? "This is the cut that ships; the files here are made again by the same code and compared with the shipped ones." : "NOT SHIPPED and not in the game."} How it sounds is UNKNOWN until he has heard it.`,
      written: mtNow(),
      row: ROW,
      says: c.says,
      key: c.key,
      name: c.name,
      call: c.call,
      sent,
      model: takeJson.history?.model_id ?? null,
      historyItem: takeJson.history?.history_item_id ?? null,
      charged: takeJson.history?.charged ?? null,
      take: c.take,
      takeSha256: sha(takeFile),
      start: c.workStart,
      end: r3(c.workStart + end),
      seconds: r3(cut.seconds),
      startBy: "where the scene's cutter placed the join after the row before: after the first measured silence after its last word",
      endBy: c.end === null ? "the end of the work cut (the take's laughing whole)" : `${end} s of the work cut${inSilence ? `, in the measured silence ${inSilence.from.toFixed(2)} to ${inSilence.to.toFixed(2)} s (${inSilence.seconds.toFixed(2)} s) between two runs of the laugh` : ", in NO measured silence"}`,
      fadeAtEnd: { milliseconds: FADE * 1000, shape: "linear (ffmpeg afade, its default curve)", levelOfTheLastFiveMsBeforeTheFadeDb: r1(db(rms(lastFive)) - db(top)), levelOfTenMsAroundTheEndDb: r1(db(rms(around)) - db(top)), against: "the work cut's loudest sample", note: c.end === null ? "the whole work cut: its end is the scene cutter's, with the same 5 ms fade" : "read on the work cut, before this file's own fade" },
      fadeAtStart: { milliseconds: FADE * 1000 },
      runsOfTheWorkCut: runsWork,
      runs: laughRuns(cut.mono, cut.rate).map((x) => [r3(x.start), r3(x.end)]),
      pulses: timing.pulses,
      pulsesBy: timing.pulsesBy,
      secondsOfLaughingLeftOut: c.end === null ? 0 : r3(runsWork[runsWork.length - 1][1] - (inSilence?.to ?? end)),
      marks,
      marksPass: marks.every((m) => m.pass),
      wordsHeard: { tool: TOOL, each: words.each.map((e) => ({ model: e.model, heard: e.heard })), note: "STATED by a tool, not a hearing" },
      cut: { file: path.relative(root, wav), bytes: fs.statSync(wav).size, sha256: sha(wav), seconds: r3(cut.seconds), samplePeakDb: r1(db(peak(cut.mono))), truePeakDb: loud.truePeak, lufs: loud.lufs },
      level: { gainDb: entry.gainDb, peakHold: entry.peakHold ?? null, voiceLufs: config.mix.voiceLufs, truePeakMaxDb: config.mix.truePeakMaxDb },
      files,
      ...(sameAsShipped ? { sameBytesAsTheShippedFile: sameAsShipped } : {}),
      readBackPass: Object.values(files).every((f) => f.readBack?.pass),
      entry,
    };
    fs.writeFileSync(path.join(dir, "record.json"), JSON.stringify(record, null, 1) + "\n");
    out.push(record);
    console.log(`${c.key} ${c.name}: ${record.start} to ${record.end} s of ${c.take}, ${record.seconds} s; ${marks.map((m, i) => `mark ${i + 1} ${m.pass ? "PASS" : "MISS"}`).join(", ")}`);
    console.log(`  ends: ${record.endBy}; fade ${record.fadeAtEnd.milliseconds} ms; the last 5 ms before the fade ${record.fadeAtEnd.levelOfTheLastFiveMsBeforeTheFadeDb} dB, 10 ms around the end ${record.fadeAtEnd.levelOfTenMsAroundTheEndDb} dB against the work cut's loudest sample`);
    console.log(`  runs: ${record.runs.map((x) => `${x[0]}-${x[1]}`).join(", ")}; left out ${record.secondsOfLaughingLeftOut} s`);
    console.log(`  pulses (${record.pulses.length}): ${record.pulses.map((x) => `${x.start}-${x.peak}-${x.end} ${x.level} dB`).join(", ")}`);
    console.log(`  heard: ${record.wordsHeard.each.map((e) => `${e.model} "${String(e.heard).slice(0, 60)}"`).join("; ")}`);
    console.log(`  the cut: true peak ${loud.truePeak} dB, ${loud.lufs} LUFS; the ship's gain ${entry.gainDb} dB`);
    for (const [set, f] of Object.entries(files)) console.log(`  ${set}: ${f.file}, ${f.bytes} bytes, ${f.seconds} s, peak ${f.peakDb} dB, ${f.lufs ?? "no"} LUFS, sha256 ${f.sha256Whole.slice(0, 16)}; read-back ${f.readBack.pass ? "PASS" : "FAIL"}; in the mix ${f.gainInTheMix.gainDb} dB by ${f.gainInTheMix.by}${sameAsShipped ? `; same bytes as the shipped file: ${sameAsShipped[set]}` : ""}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return out;
};

if (import.meta.url === `file://${process.argv[1]}`) run();
