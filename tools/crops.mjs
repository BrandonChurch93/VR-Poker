#!/usr/bin/env node
// npm run crops -- --in FRAME.png [--boxes "name:x,y,w,h|name:x,y,w,h"] [--limit N] [--out-dir DIR]
// Run it as: node tools/crops.mjs --in out/work/stills/some-still.png
// Full-size crops of a frame at fixed boxes: every pixel of a crop is a pixel of the frame, never scaled
// (kit/05-ARCHITECTURE.md, The helper commands; kit/07-QUALITY-BAR.md, Packs and R3).
// With no --boxes the frame is cut into the fewest equal tiles whose sides are at most the largest picture a
// reviewer sees unscaled (--limit, 1568 as measured in Phase 0), so the same frame size always gives the same
// boxes. A box is in pixels, or in parts of the frame when all four numbers are between 0 and 1.
// Crops go to out/work/crops/<frame name>/, each with its record. A picture of references/approved/ is
// cropped only from its copy in out/work/copies/.
import { join, basename, extname, resolve } from "node:path";
import { statSync } from "node:fs";
import { UsageError, REVIEWER_EDGE, main, parse, whole, probe, ffmpeg, safeInput, safeOutput, safeName, sha256Of, shown, writeRecordFor, at } from "./lib/cli.mjs";

export const USAGE = 'Usage: node tools/crops.mjs --in FRAME.png [--boxes "name:x,y,w,h|name:x,y,w,h"] [--limit N] [--out-dir DIR]';

/** The fixed boxes for a frame size: the named ones, or the fewest equal tiles within the limit. Pure. */
export const cropBoxes = ({ width, height }, text = null, limit = REVIEWER_EDGE) => {
  if (!text) {
    const cols = Math.ceil(width / limit);
    const rows = Math.ceil(height / limit);
    const boxes = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = Math.round((c * width) / cols);
        const y = Math.round((r * height) / rows);
        boxes.push({ name: `r${r + 1}c${c + 1}`, x, y, width: Math.round(((c + 1) * width) / cols) - x, height: Math.round(((r + 1) * height) / rows) - y });
      }
    }
    return boxes;
  }
  const seen = new Set();
  return text.split("|").map((entry, i) => {
    const m = /^(?:([^:]+):)?\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*$/.exec(entry);
    if (!m) throw new UsageError(`A box is name:x,y,w,h, not ${entry}.`);
    const n = m.slice(2).map(Number);
    const parts = n.every((v) => v >= 0 && v <= 1) && n.some((v) => !Number.isInteger(v));
    const [x, y, w, h] = parts ? [n[0] * width, n[1] * height, n[2] * width, n[3] * height].map(Math.round) : n.map(Math.round);
    const name = safeName(m[1] ?? `box${i + 1}`);
    if (seen.has(name)) throw new UsageError(`Two boxes are named ${name}.`);
    seen.add(name);
    if (w < 1 || h < 1 || x + w > width || y + h > height) throw new UsageError(`Box ${name} (${x},${y} ${w}x${h}) does not lie inside the ${width}x${height} frame.`);
    if (w > limit || h > limit) throw new UsageError(`Box ${name} is ${w}x${h}; a reviewer sees at most ${limit} pixels a side unscaled (--limit).`);
    return { name, x, y, width: w, height: h };
  });
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["in", "boxes", "limit", "out-dir"] });
  if (!o.in || o._.length) throw new UsageError("--in FRAME is needed, and nothing else without a name.");
  const limit = o.limit ? whole(o.limit, "limit", 16, 16384) : REVIEWER_EDGE;
  const input = safeInput(o.in);
  const size = probe(input.readFrom).video;
  if (!size) throw new Error(`Not a picture: ${o.in}`);
  const boxes = cropBoxes(size, o.boxes ?? null, limit);
  const base = safeName(basename(input.path, extname(input.path)));
  const dir = o["out-dir"] ? resolve(o["out-dir"]) : join(at("out", "work", "crops"), base);
  const sourceSha256 = sha256Of(input.readFrom);
  for (const b of boxes) {
    const out = safeOutput(join(dir, `${base}.crop.${b.name}.x${b.x}y${b.y}.${b.width}x${b.height}.png`));
    ffmpeg(["-i", input.readFrom, "-frames:v", "1", "-vf", `crop=${b.width}:${b.height}:${b.x}:${b.y}`, "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:v", "+bitexact", out]);
    await writeRecordFor(import.meta.url, out, { what: "crop", scale: 1, box: b, limit, source: { path: input.path, ...(input.approved ? { readFrom: input.readFrom } : {}), sha256: sourceSha256, width: size.width, height: size.height }, output: { width: b.width, height: b.height, bytes: statSync(out).size, sha256: sha256Of(out) } });
    console.log(`Crop ${b.name}: ${shown(out)}, ${b.width}x${b.height} at ${b.x},${b.y}, unscaled`);
  }
  console.log(`Crops: ${boxes.length} of ${shown(input.path)} (${size.width}x${size.height}) in ${shown(dir)}`);
  return 0;
};

await main(import.meta.url, "Crops", USAGE, run);
