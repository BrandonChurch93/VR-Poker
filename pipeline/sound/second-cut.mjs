#!/usr/bin/env node
// The numbers for a second cut of one kept perf take (kit/addenda/007, section 3.3).
// It reads the take, cuts nothing, makes no call and writes one record:
//   node pipeline/sound/second-cut.mjs --id money.drop [--take 1]
// The record is audio/records/<id>.second-cut.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "./lib/files.mjs";
import { peak, db } from "../../tools/lib/audiochecks.mjs";
import { stretchesAt, mainAndBumps } from "./lib/secondcut.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or; };
const id = arg("id");
if (!id) { console.error("usage: node pipeline/sound/second-cut.mjs --id <row> [--take 1]"); process.exit(2); }
const take = Number(arg("take", 1));
const remake = process.argv.includes("--remake");
const file = `audio/sfx/source/${id}.take${take}${remake ? ".remake" : ""}.wav`;
const checks = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).elevenlabs.checks;
const d = decode(path.join(root, file));
const r2 = (x) => Math.round(x * 100) / 100, r1 = (x) => Math.round(x * 10) / 10;
const silences = [checks.perfGapMinSeconds, 0.25, 0.2, 0.15, 0.1, 0.09, 0.08, 0.05];
const at = {};
for (const gap of silences) {
  at[String(gap)] = stretchesAt(d.mono, d.rate, checks, gap).map((s) => ({
    start: r2(s.start), end: r2(s.end), seconds: r2(s.seconds), blip: s.blip,
    peakUnderTakeDb: r1(s.peakUnderTakeDb), peakAt: r2(s.peakAt), rmsDb: r1(s.rmsDb),
  }));
}
const first = stretchesAt(d.mono, d.rate, checks, checks.perfGapMinSeconds).filter((s) => !s.blip);
const events = mainAndBumps(d.mono, d.rate, checks, first).map((e) => ({
  piece: e.piece,
  main: e.main && { at: r2(e.main.at), underTakeDb: r1(e.main.underTakeDb) },
  later: e.later.map((x) => ({ at: r2(x.at), underTakeDb: r1(x.underTakeDb), afterMain: r2(x.afterMain), underMainDb: r1(x.underMainDb) })),
}));
const record = {
  note: "MEASURED by `node pipeline/sound/second-cut.mjs`. Slices of elevenlabs.checks.levelWindowSeconds; silence is elevenlabs.checks.silenceBelowPeakDb under the take's own peak. Levels are in dB under the take's peak. A bump is a slice that is the loudest between two dips of 6 dB or more; that 6 dB is a way to look and nothing passes or fails on it. Nothing here says how the take sounds.",
  row: id, take, file, seconds: r2(d.seconds), takePeakDb: r1(db(peak(d.mono))),
  stretchesBySilence: at,
  firstCut: events,
};
const out = `audio/records/${id}${remake ? ".remake" : ""}.second-cut.json`;
fs.writeFileSync(path.join(root, out), JSON.stringify(record, null, 1) + "\n");
for (const gap of silences) console.log(`silence ${gap} s: ` + at[String(gap)].map((s) => `${s.start}-${s.end}${s.blip ? " (blip)" : ""} peak ${s.peakUnderTakeDb}`).join("; "));
for (const e of events) console.log(`piece ${e.piece}: loudest at ${e.main?.at} s (${e.main?.underTakeDb} dB); later bumps: ` + (e.later.map((x) => `${x.at} s, ${x.afterMain} s after, ${x.underMainDb} dB under`).join("; ") || "none"));
console.log(`written: ${out}`);
