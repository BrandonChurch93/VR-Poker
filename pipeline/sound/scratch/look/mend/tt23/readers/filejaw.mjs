// READER 2 OF 5: THE FACE FILE'S JAW AGAINST THE DRAWN TICK. For each row: the first frame of its face file whose
// jawOpen is over the rest band (5 of 255 over the file's frame 0), and the tick of the first DRAWN frame in which
// the speaker's jaw is over the band (from the plate's reader's record: rows[].mouth.firstOffRestTick).
// node filejaw.mjs --tree <repo> --rows <pm-first20.read.json> [--out file.json]
import fs from "node:fs";
import path from "node:path";
import { BAND, curveOf, readJson, r3, arg } from "./common.mjs";
const tree = path.resolve(arg("--tree", "."));
const out = readJson(arg("--rows")).rows.map((r) => {
  const face = readJson(path.join(tree, `public/faces/${r.id}.json`)), jaw = curveOf(face, "jawOpen") ?? [];
  const over = jaw.findIndex((v) => v > (jaw[0] ?? 0) + BAND + 1e-9);
  return { id: r.id, hz: face.hz, frames: face.frames, jaw0: r3(jaw[0] ?? null), fileJawFirstOver: over < 0 ? null : over, drawnTick: r.mouth?.firstOffRestTick ?? null, begins: r.sound.beginsTick };
});
if (arg("--out")) fs.writeFileSync(arg("--out"), JSON.stringify(out, null, 1));
for (const r of out) console.log([r.id.padEnd(6), "file frame", r.fileJawFirstOver, "= tick", r.fileJawFirstOver === null ? null : r.begins + r.fileJawFirstOver, "drawn tick", r.drawnTick].join(" "));
