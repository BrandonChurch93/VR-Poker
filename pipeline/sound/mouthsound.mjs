#!/usr/bin/env node
// The mouth against the sound, from the jaw of the DRAWN mesh (the lead's B1856 (4), Dec 6, 2026).
//
//   node pipeline/sound/mouthsound.mjs --record <clip>.mp4.record.json --man Sal --audio <file> [--audio-from-frame N]
//
// Reads the clip record's field `mouths` (tools/clip.mjs writes it from window.vrPoker.info().mouths: the man's
// jawOpen as the mesh of each frame held it) and a sound file (the row's voice file, or the clip itself), and
// prints how long the jaw rests while the file sounds, the longest such rest, and how the jaw follows the
// loudness. The same reading as the numbers first taken from the mouths' files under public/faces: rest is the
// lowest jaw and anything within 5 of 255 above it; a step sounds when it is within 30 dB of the loudest step.
// One step is one frame of the clip (the files' numbers were read at 60 steps a second, so the two differ by
// up to a frame at each edge). --audio-from-frame: the clip's frame at which the sound file's first sample
// lies; left out, it is the record's first frame (right for the clip's own sound and for a line said at the
// clip's start).
// It measures; it never says how a mouth looks or how a voice sounds. Nobody in the build can hear.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const round = (v, places = 2) => Math.round(v * 10 ** places) / 10 ** places;

/** The loudness (dB of the mean square, full scale 0) of each whole step of `per` 16-bit mono samples, from step `from`, at most `most` steps. Pure. */
export const loudDbOf = (pcm, per, from = 0, most = Infinity) => {
  const db = [];
  for (let t = from; db.length < most && 2 * (t + 1) * per <= pcm.length; t++) {
    let sum = 0;
    for (let i = 0; i < per; i++) {
      const v = pcm.readInt16LE(2 * (t * per + i)) / 32768;
      sum += v * v;
    }
    db.push(10 * Math.log10(sum / per + 1e-12));
  }
  return db;
};

/**
 * The jaw beside the loudness, step by step. `jaw`: the man's jawOpen in each step, 0 to 1. `loudDb`: the
 * file's loudness in the same steps. Fails loudly on a step with no jaw (his head was not seen). Pure.
 */
export const mouthAgainstSoundOf = ({ jaw, loudDb, stepSeconds, restBand = 5 / 255, withinDb = 30 }) => {
  const steps = Math.min(jaw.length, loudDb.length);
  if (!steps) throw new Error("mouthsound: nothing to read (no step holds both a jaw and a loudness)");
  for (let t = 0; t < steps; t++) if (typeof jaw[t] !== "number") throw new Error(`mouthsound: the man's head was not read at step ${t}`);
  const j = jaw.slice(0, steps);
  const db = loudDb.slice(0, steps);
  const peak = Math.max(...db);
  const rest = Math.min(...j);
  let sounding = 0, shut = 0, run = 0, longest = 0;
  for (let t = 0; t < steps; t++) {
    const sounds = db[t] > peak - withinDb;
    if (sounds) sounding++;
    if (sounds && j[t] <= rest + restBand + 1e-9) {
      shut++;
      run++;
      longest = Math.max(longest, run);
    } else run = 0;
  }
  const lin = db.map((d) => 10 ** (d / 20));
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const mj = mean(j), ml = mean(lin);
  let a = 0, b = 0, c = 0;
  for (let t = 0; t < steps; t++) {
    a += (j[t] - mj) * (lin[t] - ml);
    b += (j[t] - mj) ** 2;
    c += (lin[t] - ml) ** 2;
  }
  const widest = Math.max(...j);
  return {
    steps,
    stepSeconds,
    soundsSeconds: round(sounding * stepSeconds),
    restWhileSoundsSeconds: round(shut * stepSeconds),
    longestRestWhileSoundsSeconds: round(longest * stepSeconds),
    correlation: b > 0 && c > 0 ? round(a / Math.sqrt(b * c)) : null,
    jawRest: round(rest, 4),
    widest: { step: j.indexOf(widest), jaw: round(widest, 4) },
  };
};

const main = () => {
  const args = process.argv.slice(2);
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const recordPath = opt("--record"), man = opt("--man"), audio = opt("--audio");
  if (!recordPath || !man || !audio) {
    console.error("usage: node pipeline/sound/mouthsound.mjs --record <clip>.mp4.record.json --man <Sal|Vince|Donnie> --audio <file> [--audio-from-frame N]");
    process.exit(2);
  }
  const record = JSON.parse(readFileSync(recordPath, "utf8"));
  const jaw = record.mouths?.jaw?.[man];
  if (!Array.isArray(jaw)) {
    console.log(`NOT MEASURED: ${recordPath} holds no drawn jaw of ${man} (${record.mouths?.what ?? "the record has no field mouths: it was drawn before tools/clip.mjs read window.vrPoker.info().mouths"})`);
    process.exit(1);
  }
  const fps = record.fps;
  const first = record.mouths.first;
  const audioFrom = opt("--audio-from-frame") === null ? first : Number(opt("--audio-from-frame"));
  if (!Number.isInteger(audioFrom) || audioFrom > first) throw new Error(`mouthsound: --audio-from-frame must be a whole frame at or before the record's first frame ${first}`);
  const got = spawnSync("ffmpeg", ["-v", "error", "-i", audio, "-vn", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], { maxBuffer: 1 << 29 });
  if (got.status !== 0) throw new Error(`mouthsound: ffmpeg could not read ${audio}: ${String(got.stderr).trim()}`);
  const per = Math.round(48000 / fps);
  const loudDb = loudDbOf(got.stdout, per, first - audioFrom, jaw.length);
  const r = mouthAgainstSoundOf({ jaw, loudDb, stepSeconds: 1 / fps });
  console.log(`MEASURED from the drawn mesh (${recordPath}, commit ${record.commit}, tier ${record.tier}, frames ${first} to ${first + r.steps - 1} of ${man}; sound ${audio} from frame ${audioFrom}):`);
  console.log(`  the jaw at rest while the file sounds: ${r.restWhileSoundsSeconds} s of ${r.soundsSeconds} s sounding; the longest such rest ${r.longestRestWhileSoundsSeconds} s; the jaw with the loudness: correlation ${r.correlation}; widest jaw ${r.widest.jaw} at frame ${first + r.widest.step}; jaw at rest ${r.jawRest} (the lowest jaw in these frames: read a whole row, or rest is not his rest)`);
  console.log(JSON.stringify({ record: recordPath, man, audio, audioFromFrame: audioFrom, firstFrame: first, ...r }));
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
