// A video of plain cards with a soundtrack: what the samplers and the test talking are made of
// (kit/12-SOUND.md, section 9; kit/11-TALK.md, section 8). The cards are drawn by tools/lib/cards.py as PNG
// files and handed to ffmpeg as raw RGB, frame by frame, so the number of frames is exact and no JPEG is
// ever a source (kit/PROGRESS.md, Workspace record: a JPEG source makes ffmpeg write full-range colour).
// The colour range is converted to the narrow range all the same, and named in the file.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ffmpeg, probe, rawRgb } from "./cli.mjs";
import { RATE, integratedLufs, truePeakDb, wavBytes } from "./mixer.mjs";

const here = dirname(fileURLToPath(import.meta.url));

/** Draws the cards of `spec` ({ width, height, cards: [{ out, ... }] }); returns what cards.py printed. */
export const drawCards = (spec, specFile) => {
  mkdirSync(dirname(specFile), { recursive: true });
  writeFileSync(specFile, JSON.stringify(spec, null, 1) + "\n");
  const text = execFileSync("python3", [join(here, "cards.py"), specFile], { encoding: "utf8", maxBuffer: 1 << 26 });
  return JSON.parse(text.trim().split("\n").pop());
};

/** The sound coder of every card video: one place, so a trial of the sound alone meets the same coder as the finished file. */
export const AUDIO = { codec: "aac", kbps: 192 };
const audioArgs = (kbps = AUDIO.kbps) => ["-c:a", AUDIO.codec, "-b:a", `${kbps}k`, "-ar", String(RATE), "-ac", "2"];

/** The two channels of a file's sound, at RATE, as a player would decode them. */
export const twoChannels = (file) => {
  const bytes = ffmpeg(["-i", file, "-map", "0:a:0", "-ac", "2", "-ar", String(RATE), "-f", "f32le", "-c:a", "pcm_f32le", "-"]);
  const all = new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 4));
  const left = new Float32Array(all.length >> 1);
  const right = new Float32Array(all.length >> 1);
  for (let n = 0; n < left.length; n++) {
    left[n] = all[2 * n];
    right[n] = all[2 * n + 1];
  }
  return [left, right];
};

/** How far under the limit a second try aims, in dB, when the coder has pushed the peak over it. This command's own number. */
export const PEAK_MARGIN_DB = 0.1;

/**
 * The next trim, in dB, after a reading: nothing while the peak read back is at or under the limit, else the
 * overshoot and the margin on top of what was already taken. Pure.
 */
export const nextTrimDb = (trimDb, readBackTruePeakDb, maxDb, marginDb = PEAK_MARGIN_DB) => (readBackTruePeakDb <= maxDb ? trimDb : trimDb + (readBackTruePeakDb - maxDb) + marginDb);

/**
 * Holds the true peak of the FINISHED file's sound at or under `maxDb` (mix.truePeakMaxDb is the kit's number
 * for a finished video's sound, and the AAC coder moves a peak by some hundredths of a dB). The sound alone is
 * put through the same coder and read back; while its true peak is over the limit the one gain of the whole
 * file is lowered by the overshoot and PEAK_MARGIN_DB and it is tried again. Nothing else is done to the sound:
 * no limiter, no gain of its own for any part.
 * `coded(wavFile)` gives the two channels after the coder; left out, it is the real coder (ffmpeg).
 * Returns { left, right, trimDb, marginDb, tries: [{ trimDb, handedTruePeakDb, readBackTruePeakDb }], readBack: { truePeakDb, lufs } }
 * and leaves the sound it settled on in `wav`.
 */
export const holdPeak = ({ left, right, maxDb, wav, marginDb = PEAK_MARGIN_DB, most = 5, coded = null, kbps = AUDIO.kbps }) => {
  mkdirSync(dirname(wav), { recursive: true });
  const through = coded ?? ((file) => {
    const trial = `${file}.trial.m4a`;
    ffmpeg(["-i", file, "-map", "0:a:0", ...audioArgs(kbps), trial]);
    const channels = twoChannels(trial);
    rmSync(trial, { force: true });
    return channels;
  });
  const tries = [];
  let trimDb = 0;
  for (;;) {
    const g = Math.pow(10, -trimDb / 20);
    const l = trimDb ? left.map((v) => v * g) : left;
    const r = trimDb ? right.map((v) => v * g) : right;
    writeFileSync(wav, wavBytes(l, r));
    const back = through(wav);
    const peak = truePeakDb(back);
    tries.push({ trimDb: Number(trimDb.toFixed(4)), handedTruePeakDb: Number(truePeakDb([l, r]).toFixed(3)), readBackTruePeakDb: Number(peak.toFixed(3)) });
    const next = nextTrimDb(trimDb, peak, maxDb, marginDb);
    if (next === trimDb) return { left: l, right: r, trimDb: Number(trimDb.toFixed(4)), marginDb, tries, readBack: { truePeakDb: peak, lufs: integratedLufs(back) } };
    if (tries.length >= most) throw new Error(`The true peak read back after the coder is still ${peak.toFixed(2)} dB, over ${maxDb} dB, after ${tries.length} tries.`);
    trimDb = next;
  }
};

/**
 * Writes the video: `cards` is [{ png, frames }] in order, `wav` the soundtrack, `out` the MP4.
 * H.264 (yuv420p, narrow range, BT.709) with AAC. Returns what ffprobe says of the file written.
 */
export const encodeCards = async ({ cards, wav, out, width, height, fps, audioKbps = AUDIO.kbps }) => {
  mkdirSync(dirname(out), { recursive: true });
  const args = [
    "-v", "error", "-nostdin", "-y",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-video_size", `${width}x${height}`, "-framerate", String(fps), "-i", "pipe:0",
    "-i", wav,
    "-map", "0:v:0", "-map", "1:a:0",
    "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", String(fps * 2),
    "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    ...audioArgs(audioKbps),
    "-movflags", "+faststart", "-shortest", out,
  ];
  const child = spawn("ffmpeg", args, { stdio: ["pipe", "ignore", "pipe"] });
  let err = "";
  child.stderr.on("data", (d) => (err += d));
  const done = new Promise((res, rej) => {
    child.on("error", rej);
    child.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ended with ${code}: ${err.trim().split("\n").pop() ?? ""}`))));
  });
  child.stdin.on("error", () => {}); // a broken pipe is reported by ffmpeg's own exit code
  let frames = 0;
  for (const card of cards) {
    const rgb = rawRgb(card.png);
    if (rgb.width !== width || rgb.height !== height) throw new Error(`${card.png} is ${rgb.width}x${rgb.height}, not ${width}x${height}.`);
    for (let n = 0; n < card.frames; n++) {
      if (!child.stdin.write(rgb.data)) await new Promise((res) => child.stdin.once("drain", res));
      frames++;
    }
  }
  child.stdin.end();
  await done;
  return { frames, probe: probe(out) };
};
