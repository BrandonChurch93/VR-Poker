#!/usr/bin/env node
// npm run compare -- --frame FRAME.png (--key V1 | --picture FILE) [--view NAME] [--out PATH] [--max WIDTHxHEIGHT]
// Run it as: node tools/compare.mjs --frame out/work/stills/some-still.png --key V1
// A frame beside its approved picture, both drawn at the same size and labelled, on one sheet
// (kit/05-ARCHITECTURE.md, The helper commands; kit/07-QUALITY-BAR.md, Judged views and R1).
// The approved picture is first copied to out/work/copies/ and only the copy is read. When the copy is not
// the size of the frame it is fitted to the frame's size, keeping its shape, as a second working file; the
// record says so. The sheet is drawn by tools/sheet.mjs: the frame on the left, the picture on the right.
// The sheet goes to out/work/compare/ with its record.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { UsageError, main, parse, probe, ffmpeg, safeInput, safeOutput, safeName, sha256Of, shown, recordOf, writeJson, config, at } from "./lib/cli.mjs";
import { commit, dirty } from "./lib/paths.mjs";

export const USAGE = "Usage: node tools/compare.mjs --frame FRAME.png (--key KEY | --picture FILE) [--view NAME] [--out PATH] [--max WIDTHxHEIGHT]";

/** The two labels and the title. Pure. A label may not hold the bar that separates labels. */
export const compareWords = ({ view, key, shows, frameSize, pictureSize, fitted, commitText }) => {
  const clean = (t) => String(t).replace(/\|/g, "/");
  return {
    title: clean(`${view} beside ${key ? `approved picture ${key}` : "its picture"}`),
    labels: [clean(`the build, ${view}, ${frameSize.width}x${frameSize.height}, commit ${commitText}`), clean(`approved${key ? ` ${key}` : ""}${shows ? `: ${shows}` : ""}, ${pictureSize.width}x${pictureSize.height}${fitted ? `, fitted to ${frameSize.width}x${frameSize.height}` : ""}`)],
  };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["frame", "key", "picture", "view", "out", "max"] });
  if (!o.frame || o._.length) throw new UsageError("--frame FRAME is needed, and nothing else without a name.");
  if (!o.key === !o.picture) throw new UsageError("Give --key KEY or --picture FILE, one of the two.");
  if (o.max && !/^\d+x\d+$/.test(o.max)) throw new UsageError(`--max is WIDTHxHEIGHT, not ${o.max}.`);
  const cfg = config();
  if (o.key && !cfg.keys[o.key]) throw new UsageError(`No approved picture has the key ${o.key}. The keys are ${Object.keys(cfg.keys).join(", ")}.`);
  const frame = safeInput(o.frame);
  if (frame.approved) throw new UsageError("--frame is a frame of the build, not an approved picture.");
  const picture = safeInput(o.key ? at(cfg.keys[o.key].file) : o.picture);
  const frameSize = probe(frame.readFrom).video;
  const pictureSize = probe(picture.readFrom).video;
  if (!frameSize || !pictureSize) throw new Error("Both files must be pictures.");
  const view = o.view ?? basename(frame.path, extname(frame.path));
  const name = `compare.${safeName(basename(frame.path, extname(frame.path)))}.${safeName(o.key ?? basename(picture.path, extname(picture.path)))}`;
  const out = safeOutput(o.out ? resolve(o.out) : join(at("out", "work", "compare"), `${name}.png`));
  const fitted = frameSize.width !== pictureSize.width || frameSize.height !== pictureSize.height;
  let beside = picture.readFrom;
  if (fitted) {
    beside = safeOutput(join(at("out", "work", "compare"), `${name}.picture-fitted.${frameSize.width}x${frameSize.height}.png`));
    const { width: w, height: h } = frameSize;
    ffmpeg(["-i", picture.readFrom, "-frames:v", "1", "-vf", `scale=${w}:${h}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=0x141110`, "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact", beside]);
  }
  const words = compareWords({ view, key: o.key, shows: o.key ? cfg.keys[o.key].shows : "", frameSize, pictureSize, fitted, commitText: commit() + (dirty() ? "+changes" : "") });
  const r = spawnSync(process.execPath, [at("tools", "sheet.mjs"), "--out", out, "--title", words.title, "--cols", "2", "--labels", words.labels.join("|"), ...(o.max ? ["--max", o.max] : []), frame.readFrom, beside], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`the sheet could not be drawn: ${(r.stderr || r.stdout || "").trim().split("\n")[0]}`);
  const sheet = existsSync(`${out}.record.json`) ? JSON.parse(readFileSync(`${out}.record.json`, "utf8")) : null;
  const size = probe(out).video;
  writeJson(`${out}.record.json`, await recordOf(import.meta.url, {
    what: "compare",
    view,
    key: o.key ?? null,
    frame: { path: frame.path, sha256: sha256Of(frame.readFrom), ...frameSize },
    picture: { path: picture.path, readFrom: picture.readFrom, sha256: sha256Of(picture.readFrom), width: pictureSize.width, height: pictureSize.height, fitted, ...(fitted ? { fittedFile: beside } : {}) },
    sameSizeOnTheSheet: sheet ? sheet.inputs.every((i) => i.drawn.width === sheet.inputs[0].drawn.width && i.drawn.height === sheet.inputs[0].drawn.height) : null,
    title: words.title,
    labels: words.labels,
    output: { path: out, width: size.width, height: size.height, bytes: statSync(out).size, sha256: sha256Of(out) },
    sheet,
  }, { browser: true }));
  console.log(`Compare: ${shown(out)}, ${size.width}x${size.height} px, ${statSync(out).size} bytes; ${view} beside ${o.key ?? shown(picture.path)}${fitted ? ` (the picture's copy fitted from ${pictureSize.width}x${pictureSize.height} to ${frameSize.width}x${frameSize.height})` : ""}`);
  return 0;
};

await main(import.meta.url, "Compare", USAGE, run);
