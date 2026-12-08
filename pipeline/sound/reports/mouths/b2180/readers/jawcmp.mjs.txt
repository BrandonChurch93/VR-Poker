// READER 3 OF 5: THE DRAWN JAW LAID ON THE FILE'S JAW, FRAME BY FRAME. For each row and each drawn frame inside its
// face file (tick = 2 x frame; the file's frame = tick - the tick the row's sound begins): "same" when the two are
// within 0.003; "heldAtRest" when the drawn jaw is at the man's rest while the file's is over the band; "other" for
// the rest, each named with both values.
// node jawcmp.mjs --tree <repo> --rows <pm-first20.read.json> --drawn <clip.state.json | drawn-jaw.json> [--out file.json]
import fs from "node:fs";
import path from "node:path";
import { BAND, curveOf, drawnJaw, restOf, readJson, r3, arg } from "./common.mjs";
const tree = path.resolve(arg("--tree", ".")), frames = drawnJaw(arg("--drawn")), rest = restOf(frames), SAME = 0.003;
const out = readJson(arg("--rows")).rows.map((r) => {
  const face = readJson(path.join(tree, `public/faces/${r.id}.json`)), jaw = curveOf(face, "jawOpen") ?? [], man = face.man, b = r.sound.beginsTick;
  const fileOver = jaw.findIndex((v) => v > BAND + 1e-9);
  let drawnOver = null, read = 0, ofRow = 0, same = 0, held = 0, lastHeld = null, other = 0; const diffs = [];
  for (let f = Math.ceil(b / 2); f * 2 < b + face.frames; f++) {
    ofRow++;
    const d = frames.get(f)?.[man]; if (typeof d !== "number") continue;
    read++;
    const tick = f * 2, v = jaw[tick - b];
    if (drawnOver === null && d > rest[man] + BAND + 1e-9) drawnOver = tick;
    if (Math.abs(v - d) <= SAME) { same++; continue; }
    if (d <= rest[man] + 1e-9 && v > BAND + 1e-9) { held++; lastHeld = tick; } else other++;
    diffs.push(`${tick}(+${tick - b}):file ${r3(v)} drawn ${r3(d)}`);
  }
  const fileTick = fileOver < 0 ? null : b + fileOver;
  return { n: r.n, id: r.id, man, begins: b, soundsFrom: r.sound.soundingFromTick, faceFrames: face.frames, fileJawFirstOverTick: fileTick, drawnJawFirstOverTick: drawnOver,
    afterBegins: drawnOver === null ? null : drawnOver - b, afterSounds: drawnOver === null ? null : Math.round((drawnOver - r.sound.soundingFromTick) * 10) / 10, afterFile: drawnOver === null || fileTick === null ? null : drawnOver - fileTick,
    framesRead: read, framesOfRow: ofRow, same, heldAtRest: held, lastHeldTick: lastHeld, other, diffs };
});
if (arg("--out")) fs.writeFileSync(arg("--out"), JSON.stringify(out, null, 1));
const sum = (k) => out.reduce((a, r) => a + r[k], 0);
for (const r of out) console.log(JSON.stringify(r));
console.log(`rows ${out.length}; frames read ${sum("framesRead")} of ${sum("framesOfRow")}; the same within ${SAME}: ${sum("same")}; drawn at rest while the file is over the band: ${sum("heldAtRest")} in ${out.filter((r) => r.heldAtRest).length} rows; other: ${sum("other")}`);
