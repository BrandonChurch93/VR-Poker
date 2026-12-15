#!/usr/bin/env node
// node tools/fit.mjs --from FILE.mp4 [--max-mb N] [--out FILE.mp4]
// For one: node tools/fit.mjs --from out/work/clips/preview01.wholehand.mp4
// Makes a copy of a clip that is under repo.maxFileMb (config/showcase.json; "No tracked file over
// `repo.maxFileMb` MB", kit/09-QA-GAUNTLET.md, The repo), so `npm run keep` takes it. A whole hand at the preview
// format, as `npm run clip` writes it (x264 at a fixed quality), is over that limit.
// The picture is encoded again, in two passes, at the bit rate that fills the limit less a small headroom
// (tools/lib/fitplan.mjs); its size, rate and count of frames stay; the sound is copied, not encoded again.
// After it the copy is read back: under the limit, the same count of frames, the same rate and size, the same
// sound stream, or the command fails and the copy is removed. A file already under the limit is left alone.
// The record beside the copy holds the first file's hash and its own record, so what the clip is of travels on.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { UsageError, main, parse, probe, ffmpeg, safeInput, safeOutput, sha256Of, shown, recordOf, writeJson, config, mb, tmp } from "./lib/cli.mjs";
import { fitPlan } from "./lib/fitplan.mjs";

export const USAGE = "Usage: node tools/fit.mjs --from FILE.mp4 [--max-mb N] [--out FILE.mp4]";

/** The bytes of a file's sound stream, read by copying it out alone. 0 when it has none. */
const audioBytesOf = (file, dir) => {
  const out = join(dir, "sound.mka");
  try {
    ffmpeg(["-i", file, "-vn", "-c:a", "copy", out]);
    return statSync(out).size;
  } catch {
    return 0;
  }
};
const soundHashOf = (file) => execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-i", file, "-vn", "-c:a", "copy", "-f", "md5", "-"], { encoding: "utf8" }).trim();

export const fitFile = async ({ from, out = null, maxMb = null, metaUrl = import.meta.url }) => {
  const cfg = config();
  const limitMb = maxMb ?? cfg.repo.maxFileMb;
  // As tools/keep.mjs counts it: a megabyte is a million bytes.
  const limitBytes = Math.floor(limitMb * 1e6);
  const source = safeInput(from).path;
  const before = probe(source);
  if (!before.video) throw new Error(`${shown(source)} has no picture stream.`);
  const bytes = statSync(source).size;
  const target = safeOutput(out ?? source.replace(/(\.[^.]+)$/, ".fit$1"));
  if (target === source) throw new UsageError("--out is the file itself: a fitted clip is a copy.");
  const dir = mkdtempSync(join(tmp(), "vrpoker-fit-"));
  try {
    const audioBytes = before.audio ? audioBytesOf(source, dir) : 0;
    const plan = fitPlan({ bytes, seconds: before.seconds, audioBytes, limitBytes });
    if (!plan.needed) return { fitted: false, source, target: null, bytes, limitBytes };
    const log = join(dir, "pass");
    const picture = ["-c:v", "libx264", "-preset", "medium", "-b:v", `${plan.videoKbps}k`, "-maxrate", `${plan.videoKbps}k`, "-bufsize", `${plan.videoKbps * 2}k`, "-pix_fmt", before.video.pixFmt || "yuv420p", "-bf", "0", "-g", String(Math.max(1, Math.round(before.video.fps || 30))), "-fps_mode", "passthrough", "-passlogfile", log];
    ffmpeg(["-i", source, ...picture, "-pass", "1", "-an", "-f", "null", "/dev/null"]);
    ffmpeg(["-i", source, ...picture, "-pass", "2", ...(before.audio ? ["-c:a", "copy"] : ["-an"]), "-movflags", "+faststart", target]);
    const after = probe(target);
    const size = statSync(target).size;
    const faults = [];
    if (size > limitBytes) faults.push(`${mb(size)} is over the limit of ${limitMb} MB`);
    if (after.video?.frames !== before.video.frames) faults.push(`${after.video?.frames} frames, not ${before.video.frames}`);
    if (after.video?.fps !== before.video.fps) faults.push(`${after.video?.fps} frames a second, not ${before.video.fps}`);
    if (after.video?.width !== before.video.width || after.video?.height !== before.video.height) faults.push(`${after.video?.width}x${after.video?.height}, not ${before.video.width}x${before.video.height}`);
    const sound = before.audio ? { before: soundHashOf(source), after: soundHashOf(target) } : null;
    if (sound && sound.before !== sound.after) faults.push("the sound stream is not the one it had");
    if (faults.length) {
      rmSync(target, { force: true });
      throw new Error(`The fitted copy was not kept: ${faults.join("; ")}.`);
    }
    const ownFile = `${source}.record.json`;
    let own = null;
    try {
      own = existsSync(ownFile) ? JSON.parse(readFileSync(ownFile, "utf8")) : null;
    } catch {
      own = null;
    }
    const record = await recordOf(metaUrl, { what: "fit", from: shown(source), fromBytes: bytes, fromSha256: sha256Of(source), limitMb, limitBytes, videoKbps: plan.videoKbps, audioBytes, bytes: size, sha256: sha256Of(target), frames: after.video.frames, fps: after.video.fps, width: after.video.width, height: after.video.height, seconds: after.seconds, soundCopied: sound ? sound.before === sound.after : null, pictureEncodedAgain: true, sourceRecordFile: own ? shown(ownFile) : null, sourceRecord: own });
    writeJson(`${target}.record.json`, record);
    return { fitted: true, source, target, bytes, size, limitBytes, videoKbps: plan.videoKbps, frames: after.video.frames, hadRecord: !!own };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["from", "out", "max-mb"], switches: [] });
  if (!o.from || o._.length) throw new UsageError("--from FILE is needed.");
  const maxMb = o["max-mb"] === undefined ? null : Number(o["max-mb"]);
  if (maxMb !== null && !(maxMb > 0)) throw new UsageError("--max-mb is a number over 0.");
  const r = await fitFile({ from: o.from, out: o.out ?? null, maxMb });
  if (!r.fitted) {
    console.log(`Fit: ${shown(r.source)} is ${mb(r.bytes)}, under the limit of ${(r.limitBytes / 1e6).toFixed(2)} MB already; nothing was made.`);
    return 0;
  }
  console.log(`Fit: ${shown(r.target)}, ${mb(r.size)} (the limit is ${(r.limitBytes / 1e6).toFixed(2)} MB), from ${shown(r.source)}, ${mb(r.bytes)}.`);
  console.log(`The picture was encoded again at ${r.videoKbps} kbit/s in two passes; ${r.frames} frames, the same count, rate and size; the sound was copied. ${r.hadRecord ? "The first file's record is in the copy's record." : "The first file had no record of its own."}`);
  return 0;
};

await main(import.meta.url, "Fit", USAGE, run);
