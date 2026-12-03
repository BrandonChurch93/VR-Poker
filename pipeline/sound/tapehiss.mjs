#!/usr/bin/env node
// Measure (c) of the lead's item 60, on the tape's loop that ships (the manager's call M74): how far the tape's
// hiss stands under the tape's music. No call, no credits; it reads two shipped files and writes nothing.
//
//   node pipeline/sound/tapehiss.mjs [more files]
//
// The method, as this owner read the player's rule (STATED from the code, not heard):
// - the hiss is a plain sound, played at its file's own level; its loudness is read on the whole shipped file, one
//   channel, after the tape's band of 90 to 9000 Hz, by the mixer's own `lufsAfterBand` (tools/lib/mixer.mjs);
// - the tape's music is brought to mix.voiceLufs - mix.radioBelowVoiceDb + tapeAboveRadioDb after the same band
//   (tapeAboveRadioDb is 8, src/sound/tuning.ts), and keeps that level with distance;
// - the hiss falls as 1/distance beyond 1 m, so at 2 m it is 6.02 dB lower.
// The tools' owner's own way for item 60 is not on disk. On the old loop this way read about 1.5 dB off its numbers.
import fs from "node:fs";
import path from "node:path";
import { decode } from "./lib/files.mjs";
import { lufsAfterBand } from "../../tools/lib/mixer.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
export const TAPE_BAND = [90, 9000];
export const TAPE_ABOVE_RADIO_DB = 8;
const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const music = cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb + TAPE_ABOVE_RADIO_DB;
const files = process.argv.length > 2 ? process.argv.slice(2) : ["public/audio/opus/sfx/tape.hiss.ogg", "public/audio/mp3/sfx/tape.hiss.mp3"];
console.log(`The tape's music is set to ${music} LUFS after the band of ${TAPE_BAND[0]} to ${TAPE_BAND[1]} Hz (mix.voiceLufs ${cfg.mix.voiceLufs} - mix.radioBelowVoiceDb ${cfg.mix.radioBelowVoiceDb} + ${TAPE_ABOVE_RADIO_DB}).`);
for (const f of files) {
  const d = decode(path.resolve(root, f));
  const read = lufsAfterBand(d.mono, TAPE_BAND, d.rate);
  const l = typeof read === "number" ? read : read.lufs;
  console.log(`${f} (${d.seconds.toFixed(3)} s): ${l.toFixed(2)} LUFS after the band; the hiss stands ${(music - l).toFixed(1)} dB under the tape's music at 1 m and ${(music - l + 20 * Math.log10(2)).toFixed(1)} dB under it at 2 m.`);
}
