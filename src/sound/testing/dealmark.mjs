#!/usr/bin/env node
// npm run sound:dealmark [-- --check] [-- --json]
// THE MARK OF EACH PIECE OF cards.deal, MEASURED (the manager's call M52, step 1; RULE A, the lead,
// Dec 2, 2026, 3:25 PM MT): "The mark of a piece is measured once, on the cut itself
// (audio/sfx/cuts/<id>.piece<N>.wav, its loudest sample), and the test holds each shipped set's own
// loudest sample within one tick of it."
//
// What it does: decodes each cut and each shipped file of both sets with ffmpeg to one channel at
// 48000 Hz, finds the loudest sample (the first one, where two are equal), and prints its time in
// seconds, the tick it rounds to, and how far each set's own loudest sample stands from the cut's,
// in ticks. Nothing is changed and nothing is heard: the answer is numbers.
//
// --check: exit 1 when a number of TUNING.dealMarkSeconds (src/sound/tuning.ts) is not the cut's
//          to four places, or a set's own loudest sample is one tick or more from the cut's.
// --json:  the rows as JSON, for a record.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const here = dirname(new URL(import.meta.url).pathname);
export const ROOT = resolve(here, "../../..");
export const RATE = 48000;
export const ID = "cards.deal";

/** A file as one channel of samples at 48000 Hz, by ffmpeg. */
export const decode = (file) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 1 << 26 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 4)));
};

/** The loudest sample: its time in seconds, its height, and the length of the file. */
export const loudest = (x) => {
  let top = 0;
  let at = 0;
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > top) (top = Math.abs(x[i])), (at = i);
  return { seconds: at / RATE, height: top, length: x.length / RATE };
};

/** The cut of a piece, by its number from 1. */
export const cutOf = (id, n) => `audio/sfx/cuts/${id}.piece${n}.wav`;

/** One row a piece: the cut's mark and each shipped set's own loudest sample against it. */
export const dealMarks = (root = ROOT) => {
  const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
  const hz = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8")).clock.tickHz;
  return list.items[ID].pieces.map((p, i) => {
    const cut = cutOf(ID, i + 1);
    const c = loudest(decode(join(root, cut)));
    const sets = {};
    for (const [name, set] of Object.entries(list.sets)) {
      const file = `public/audio/${set.dir}/${p.file}.${set.ext}`;
      const s = loudest(decode(join(root, file)));
      sets[name] = { file, seconds: s.seconds, tick: Math.round(s.seconds * hz), ticksFromCut: (s.seconds - c.seconds) * hz };
    }
    return { piece: i, file: p.file, cut, listSource: p.source ?? null, seconds: c.seconds, tick: Math.round(c.seconds * hz), length: c.length, sets, hz };
  });
};

/** The numbers of TUNING.dealMarkSeconds, read from the text of src/sound/tuning.ts. */
export const tuningMarks = (root = ROOT) => {
  const m = /dealMarkSeconds:\s*\[([^\]]*)\]/.exec(readFileSync(join(root, "src/sound/tuning.ts"), "utf8"));
  return m ? m[1].split(",").map((v) => Number(v.trim())).filter((v) => Number.isFinite(v)) : [];
};

/** What --check faults: one sentence a fault. */
export const markFaults = (rows, tuning) => {
  const faults = [];
  if (tuning.length !== rows.length) faults.push(`TUNING.dealMarkSeconds has ${tuning.length} numbers and ${ID} ships ${rows.length} pieces`);
  for (const r of rows) {
    if (r.listSource !== r.cut) faults.push(`piece ${r.piece + 1}: the list names the source ${r.listSource} and the mark was read on ${r.cut}`);
    const t = tuning[r.piece];
    if (t !== undefined && Math.abs(t - r.seconds) >= 0.00005) faults.push(`piece ${r.piece + 1}: TUNING.dealMarkSeconds has ${t} s and the cut's loudest sample is at ${r.seconds.toFixed(4)} s`);
    for (const [name, s] of Object.entries(r.sets)) if (Math.abs(s.ticksFromCut) >= 1) faults.push(`piece ${r.piece + 1}: the ${name} set's own loudest sample is ${s.ticksFromCut.toFixed(2)} ticks from the cut's (rule A allows less than one)`);
  }
  return faults;
};

export const main = (argv = process.argv) => {
  for (let n = 1; n <= 5; n++) if (!existsSync(join(ROOT, cutOf(ID, n)))) console.error(`sound:dealmark: ${cutOf(ID, n)} is not on this machine.`);
  const rows = dealMarks();
  const tuning = tuningMarks();
  if (argv.includes("--json")) console.log(JSON.stringify({ rows, tuning }, null, 1));
  else {
    console.log(`sound:dealmark: the loudest sample of each piece of ${ID} (ffmpeg, one channel, ${RATE} Hz; a tick is 1/${rows[0].hz} s). MEASURED now.`);
    console.log("piece | the cut: seconds, tick | first set: seconds, tick, ticks from the cut | second set: seconds, tick, ticks from the cut | tuning.ts today");
    for (const r of rows) {
      const set = (s) => `${s.seconds.toFixed(4)} s, ${s.tick}, ${s.ticksFromCut >= 0 ? "+" : ""}${s.ticksFromCut.toFixed(2)}`;
      console.log(`${r.piece + 1} | ${r.seconds.toFixed(4)} s, ${r.tick} | ${set(r.sets.first)} | ${set(r.sets.second)} | ${tuning[r.piece] ?? "none"}`);
    }
    console.log(`By rule A, TUNING.dealMarkSeconds is: [${rows.map((r) => r.seconds.toFixed(4)).join(", ")}]`);
  }
  const faults = markFaults(rows, tuning);
  for (const f of faults) console.error(`sound:dealmark: ${f}`);
  if (argv.includes("--check")) {
    if (!faults.length) console.log("sound:dealmark: the tuning's marks are the cuts', and both sets stand within one tick of them.");
    return faults.length ? 1 : 0;
  }
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === new URL(import.meta.url).pathname) process.exit(main());
