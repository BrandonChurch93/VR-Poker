#!/usr/bin/env node
// node tools/previewcheck.mjs --file CLIP.mp4 [--record FILE.json] [--take-record FILE.json]
// The checks kit/09-QA-GAUNTLET.md names for the preview of one whole hand (export.files.previewWholeHand):
// "frames equal length times rate; H.264 with AAC; plays on a phone; captions on; the mixed sound of its take",
// with kit/08's "one whole hand with banter and several gags" and kit/07's tier, size and length. One line each,
// PASS, FAIL or NOT MEASURED (no phone is held by the build: its line never prints PASS). The file is read with
// ffprobe; the rest is read from the record beside it (keep, fit, clip) and from the record of its take
// (tools/wholehand.mjs; looked for beside the file as <file>.take.record.json when --take-record is not given).
// Exit 0 only when every line is PASS.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { UsageError, main, parse, safeInput, shown, config } from "./lib/cli.mjs";
import { previewLines, lastLine } from "./lib/previewcheck-plan.mjs";

export const USAGE = "Usage: node tools/previewcheck.mjs --file CLIP.mp4 [--record FILE.json] [--take-record FILE.json]";

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

/** What ffprobe says of the file: the frames are counted, not read from the header. */
export const fileFacts = (path) => {
  const data = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,profile,level,width,height,r_frame_rate,nb_read_packets,sample_rate,channels,pix_fmt,duration:format=duration,format_name", "-of", "json", path], { encoding: "utf8", maxBuffer: 1 << 26 }));
  const v = (data.streams || []).find((s) => s.codec_type === "video");
  const a = (data.streams || []).find((s) => s.codec_type === "audio");
  const rate = v?.r_frame_rate ? v.r_frame_rate.split("/").map(Number) : null;
  return {
    format: data.format?.format_name ?? "",
    seconds: data.format?.duration !== undefined ? Number(data.format.duration) : null,
    video: v ? { codec: v.codec_name, profile: v.profile ?? null, level: Number(v.level ?? 0), width: v.width, height: v.height, pixFmt: v.pix_fmt, fps: rate && rate[1] ? rate[0] / rate[1] : null, frames: Number(v.nb_read_packets ?? 0) } : null,
    audio: a ? { codec: a.codec_name, profile: a.profile ?? null, rate: Number(a.sample_rate), channels: a.channels } : null,
    audioSeconds: a && a.duration !== undefined ? Number(a.duration) : NaN,
  };
};

export const checkPreview = ({ file, record = null, takeRecord = null }) => {
  const path = safeInput(file).path;
  const recordFile = record ?? `${path}.record.json`;
  const takeFile = takeRecord ?? `${path}.take.record.json`;
  return previewLines({ file: fileFacts(path), record: existsSync(recordFile) ? readJson(recordFile) : null, take: existsSync(takeFile) ? readJson(takeFile) : null, cfg: config() });
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["file", "record", "take-record"] });
  if (!o.file || o._.length) throw new UsageError("--file CLIP.mp4 is needed.");
  if (!existsSync(o.file)) throw new Error(`No such file: ${o.file}`);
  const lines = checkPreview({ file: o.file, record: o.record ?? null, takeRecord: o["take-record"] ?? null });
  console.log(`Preview check of ${shown(safeInput(o.file).path)}`);
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  const last = lastLine(lines);
  console.log(last);
  return last.startsWith("Preview check: PASS") ? 0 : 1;
};

await main(import.meta.url, "Preview check", USAGE, run);
