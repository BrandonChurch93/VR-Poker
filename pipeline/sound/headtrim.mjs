#!/usr/bin/env node
// Trims the head of the cut of each row the lead named for it (pipeline/sound/lib/headtrim.mjs). No call, no credits.
//
//   node pipeline/sound/headtrim.mjs            says what it would do; writes nothing
//   node pipeline/sound/headtrim.mjs --write    keeps the untrimmed cut and its record under audio/voice/source/untrimmed/,
//                                               writes the trimmed cut and its moved record over audio/voice/cuts/<id>.wav and .json
//
// After it, as after any new cut: `node pipeline/sound/hear.mjs --cuts --piece <id>` (the words check hears the file
// that ships), `node pipeline/sound/sound.mjs ship --piece <id>`, then the made files (HANDOVER.md).
// A take measured again (`scene ... --measure`) writes the untrimmed cut back: run this again after it.
// Exit 0: done, or nothing to do. 3: a row's head cannot be trimmed by the rule (said why). 7: a file is not as the table names it.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { HEAD_TRIM, headTrimSeconds, moveCut } from "./lib/headtrim.mjs";
import { soundOfSamples } from "./lib/retime.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const write = process.argv.includes("--write");
const sha16 = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 16);
const samplesOf = (wav) => {
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).stdout;
  return new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
};

let exit = 0;
for (const [id, row] of Object.entries(HEAD_TRIM.rows)) {
  const wav = path.join(root, "audio/voice/cuts", `${id}.wav`);
  const json = path.join(root, "audio/voice/cuts", `${id}.json`);
  const uWav = path.join(root, `${row.untrimmed}.wav`);
  const uJson = path.join(root, `${row.untrimmed}.json`);
  if (!fs.existsSync(wav) || !fs.existsSync(json)) {
    console.log(`${id}: no cut on this machine (audio/voice/cuts/${id}.wav and .json).`);
    exit = Math.max(exit, 7);
    continue;
  }
  const cut = JSON.parse(fs.readFileSync(json, "utf8"));
  if (cut.timing?.headTrim && fs.existsSync(uWav) && fs.existsSync(uJson) && sha16(uWav) === row.sha16 && cut.timing.cut === sha16(wav)) {
    console.log(`${id}: already trimmed by ${cut.timing.headTrim.seconds} s; the untrimmed cut is kept at ${row.untrimmed}.wav. Nothing to do.`);
    continue;
  }
  if (sha16(wav) !== row.sha16) {
    console.log(`${id}: the cut on this machine (sha256 ${sha16(wav)}...) is not the untrimmed cut the table names (${row.sha16}...). Nothing is trimmed; the table is the lead's (${HEAD_TRIM.rule}).`);
    exit = Math.max(exit, 7);
    continue;
  }
  const samples = samplesOf(wav);
  const t = headTrimSeconds(samples, 48000, cut.wordTimes);
  if (!t.ok) {
    console.log(`${id}: not trimmed: ${t.why}.`);
    exit = Math.max(exit, 3);
    continue;
  }
  console.log(`${id}: MEASURED on the untrimmed cut (${(samples.length / 48000).toFixed(3)} s): it sounds from ${t.before.from} to ${t.before.to} s, its loudest sample there ${t.before.peakDbUnderFilePeak} dB under the file's peak; silence from ${t.silence.from} to ${t.silence.to} s; the first word "${cut.wordTimes[0].w}" starts at ${cut.wordTimes[0].start} s. The trim: ${t.seconds} s (the cut's lead of ${HEAD_TRIM.leadSeconds} s before the word).`);
  if (!write) {
    console.log(`${id}: nothing written (no --write).`);
    continue;
  }
  fs.mkdirSync(path.dirname(uWav), { recursive: true });
  fs.copyFileSync(wav, uWav);
  fs.copyFileSync(json, uJson);
  const tmp = `${wav}.trim.wav`;
  // -ss stands BEFORE -i, as where the cuts are made (sound.mjs, measureScene): the fade counts from 0 of the new cut.
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t.seconds), "-i", uWav, "-af", `afade=t=in:st=0:d=${HEAD_TRIM.fadeSeconds}`, "-c:a", "pcm_s16le", "-bitexact", tmp], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg did not trim ${id}: ${String(r.stderr).slice(-300)}`);
  fs.renameSync(tmp, wav);
  const sound = soundOfSamples(samplesOf(wav), 48000);
  const moved = moveCut(cut, t.seconds, { sound: { from: sound.from, to: sound.to }, sha16: sha16(wav), untrimmed: { wav: `${row.untrimmed}.wav`, json: `${row.untrimmed}.json`, sha16: row.sha16 }, before: t.before });
  fs.writeFileSync(json, JSON.stringify(moved, null, 1) + "\n");
  console.log(`${id}: written. The cut is ${moved.seconds} s (was ${cut.seconds} s), sha256 ${moved.timing.cut}...; it sounds from ${sound.from} to ${sound.to} s; the first word starts at ${moved.wordTimes[0].start} s, the last ends at ${moved.wordTimes[moved.wordTimes.length - 1].end} s. The untrimmed cut and its record are kept at ${row.untrimmed}.wav and .json. ${HEAD_TRIM.unknown}.`);
}
process.exit(exit);
