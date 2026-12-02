#!/usr/bin/env node
// npm run pack -- --name NAME [--round N] FILE [FILE ...]
// Run it as: node tools/pack.mjs --name sal-r1 out/work/stills/sal.seat.png out/work/copies/delivered-1.png
// A reviewer pack for a fresh reviewer: files only, under neutral names, with the key to the names kept
// outside the pack (kit/07-QUALITY-BAR.md, Packs; kit/shared/quality-bar.md, rules 30 to 34).
//   - The pack is the folder out/work/packs/<name>/. It holds pictures and clips and nothing else: no
//     record, no path, no project name, no word of which file comes from the build.
//   - Names are item-01, item-02, ... in an order shuffled from the config's seed and the pack's name, so
//     the same pack is made the same way again and the order says nothing about where a file came from.
//   - Every picture is written again as a PNG without metadata; a clip is copied with its metadata
//     stripped. Consistent formatting: every picture is 8-bit RGB PNG.
//   - No picture in a pack is larger than the largest a reviewer sees unscaled (1568 pixels on its longest
//     edge, measured in Phase 0). A larger still goes as full-size crops, item-03.crop-1 and so on, beside a
//     whole view of it scaled down to fit, item-03.whole.
//   - The key is out/work/packs/<name>.key.json, beside the folder and never in it: which item is which
//     file, its hash, and the record of this run. It stays private until the reviews are in.
// An approved picture goes into a pack only as a copy of its copy in out/work/copies/.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { UsageError, REVIEWER_EDGE, main, parse, whole, probe, ffmpeg, safeInput, safeName, sha256, sha256Of, shown, recordOf, writeJson, config, at } from "./lib/cli.mjs";
import { cropBoxes } from "./crops.mjs";

export const USAGE = "Usage: node tools/pack.mjs --name NAME [--round N] [--limit N] FILE [FILE ...]";

/** A whole number from a seed and a text, the same every time: the start of the shuffle. */
const seedOf = (seed, text) => Number.parseInt(sha256(`${seed}|${text}`).slice(0, 8), 16);
/** mulberry32: a small fixed sequence from a seed. No Math.random anywhere near a pack. */
const sequence = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** The order of the pack: which given file becomes item 1, 2, ... Pure; the same for the same seed and name. */
export const packOrder = (count, seed, name) => {
  const next = sequence(seedOf(seed, name));
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

export const itemName = (n, count) => `item-${String(n).padStart(Math.max(2, String(count).length), "0")}`;

/** What one picture becomes in the pack: itself, or a scaled whole view and full-size crops. Pure. */
export const piecesOf = ({ width, height }, limit = REVIEWER_EDGE) => {
  if (Math.max(width, height) <= limit) return [{ suffix: "", kind: "whole", scale: 1, width, height }];
  const scale = limit / Math.max(width, height);
  const whole = { suffix: ".whole", kind: "whole, scaled to fit", scale, width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
  return [whole, ...cropBoxes({ width, height }, null, limit).map((b, i) => ({ suffix: `.crop-${i + 1}`, kind: "crop, full size", scale: 1, width: b.width, height: b.height, box: b }))];
};

const VIDEO = /\.(mp4|mov|webm)$/i;
const PICTURE = /\.(png|jpe?g|webp)$/i;

const run = async (argv) => {
  const o = parse(argv, { valued: ["name", "round", "limit"] });
  if (!o.name || !o._.length) throw new UsageError("--name NAME and at least one file are needed.");
  if (safeName(o.name) !== o.name) throw new UsageError(`A pack's name holds letters, digits, dots, dashes and underscores only, not ${o.name}.`);
  const limit = o.limit ? whole(o.limit, "limit", 16, 16384) : REVIEWER_EDGE;
  const round = o.round ? whole(o.round, "round", 1) : null;
  const cfg = config();
  for (const f of o._) if (!PICTURE.test(f) && !VIDEO.test(f)) throw new UsageError(`A pack holds pictures and clips only, not ${f}.`);
  const inputs = o._.map((f) => safeInput(f));
  const hashes = inputs.map((i) => sha256Of(i.readFrom));
  if (new Set(hashes).size !== hashes.length) throw new UsageError("The same file is given twice: a reviewer would rank it against itself.");
  const dir = join(at("out", "work", "packs"), o.name);
  const keyFile = join(at("out", "work", "packs"), `${o.name}.key.json`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const order = packOrder(inputs.length, cfg.seed, o.name);
  const items = [];
  for (const [place, index] of order.entries()) {
    const input = inputs[index];
    const item = itemName(place + 1, inputs.length);
    const files = [];
    if (VIDEO.test(input.path)) {
      const file = `${item}${extname(input.path).toLowerCase()}`;
      ffmpeg(["-i", input.readFrom, "-map", "0", "-c", "copy", "-map_metadata", "-1", "-map_chapters", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact", "-flags:a", "+bitexact", join(dir, file)]);
      const p = probe(join(dir, file));
      files.push({ file, kind: "clip", scale: 1, width: p.video?.width ?? null, height: p.video?.height ?? null, frames: p.video?.frames ?? null, seconds: p.seconds });
    } else {
      const size = probe(input.readFrom).video;
      if (!size) throw new Error(`Not a picture: ${input.given}`);
      for (const piece of piecesOf(size, limit)) {
        const file = `${item}${piece.suffix}.png`;
        const filter = piece.box ? `crop=${piece.box.width}:${piece.box.height}:${piece.box.x}:${piece.box.y}` : piece.scale === 1 ? "null" : `scale=${piece.width}:${piece.height}:flags=lanczos`;
        ffmpeg(["-i", input.readFrom, "-frames:v", "1", "-vf", filter, "-pix_fmt", "rgb24", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact", join(dir, file)]);
        files.push({ file, kind: piece.kind, scale: piece.scale, width: piece.width, height: piece.height, ...(piece.box ? { box: piece.box } : {}) });
      }
    }
    for (const f of files) {
      f.bytes = statSync(join(dir, f.file)).size;
      f.sha256 = sha256Of(join(dir, f.file));
    }
    items.push({ item, given: index + 1, source: shown(input.path), approvedPicture: input.approved, sourceSha256: hashes[index], files });
  }
  const inPack = readdirSync(dir).sort();
  const listed = items.flatMap((i) => i.files.map((f) => f.file)).sort();
  if (JSON.stringify(inPack) !== JSON.stringify(listed)) throw new Error("The pack holds a file the key does not name.");
  const tooLarge = items.flatMap((i) => i.files).filter((f) => f.kind !== "clip" && Math.max(f.width, f.height) > limit);
  if (tooLarge.length) throw new Error(`A picture in the pack is over ${limit} pixels: ${tooLarge[0].file}`);
  writeJson(keyFile, await recordOf(import.meta.url, { what: "pack.key", private: "until the reviews are in (kit/07-QUALITY-BAR.md, Packs)", name: o.name, round, pack: shown(dir), seed: cfg.seed, limit, files: inPack.length, items }));
  if (existsSync(join(dir, `${o.name}.key.json`))) throw new Error("The key must never be inside the pack.");
  console.log(`Pack: ${shown(dir)}, ${items.length} items in ${inPack.length} files, every picture at most ${limit} pixels a side, no metadata, names item-01 to ${itemName(items.length, items.length)}.`);
  console.log(`Key, kept outside the pack and private until the reviews are in: ${shown(keyFile)}`);
  return 0;
};

await main(import.meta.url, "Pack", USAGE, run);
