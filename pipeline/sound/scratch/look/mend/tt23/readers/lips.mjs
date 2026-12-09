// READER 1 OF 5: THE LIPS' GAP IN MM, from each row's face file laid on the man's head (no draw, no camera):
// the faces' own measure (pipeline/faces/lib/mouth.mjs: findMouth, measurePose). For each row: the gap at rest, the
// gap at the file's frame 0, the first frame the gap is over rest by 0.2, 0.5 and 1.0 mm, the widest gap.
// node lips.mjs --tree <repo> --rows <pm-first20.read.json> [--head film|rough] [--out file.json]
import fs from "node:fs";
import path from "node:path";
import { curveOf, weightsAt, readJson, r3, arg } from "./common.mjs";
const tree = path.resolve(arg("--tree", ".")), tier = arg("--head", "film");
const { findMouth, measurePose, loadHead } = await import(path.join(tree, "pipeline/faces/lib/mouth.mjs"));
const ids = readJson(arg("--rows")).rows.map((r) => r.id);
const heads = new Map();
const headOf = (man) => { if (!heads.has(man)) { const head = loadHead(path.join(tree, `public/assets/men/${man.toLowerCase()}-head.${tier}.glb`)); const mouth = findMouth(head); heads.set(man, { head, mouth, restMm: measurePose(head, mouth, {}).lipGap * 1000 }); } return heads.get(man); };
const out = ids.map((id) => {
  const face = readJson(path.join(tree, `public/faces/${id}.json`)), { head, mouth, restMm } = headOf(face.man);
  const curves = Object.keys(face.curves).filter((n) => head.shapes.has(n)).map((n) => [n, curveOf(face, n)]);
  const gaps = []; for (let f = 0; f < face.frames; f++) gaps.push(measurePose(head, mouth, weightsAt(face, f, curves)).lipGap * 1000);
  const first = (mm) => { const i = gaps.findIndex((g) => g > restMm + mm); return i < 0 ? null : i; };
  return { id, man: face.man, hz: face.hz, frames: face.frames, restGapMm: r3(restMm), gap0: r3(gaps[0]), f05: first(0.5), f10: first(1.0), f02: first(0.2), maxGapMm: Math.round(Math.max(...gaps) * 100) / 100 };
});
if (arg("--out")) fs.writeFileSync(arg("--out"), JSON.stringify(out, null, 1));
for (const r of out) console.log([r.id.padEnd(6), r.man.padEnd(6), "rest", r.restGapMm, "frame0", r.gap0, "over 0.2/0.5/1.0 mm at frame", r.f02, r.f05, r.f10, "widest", r.maxGapMm].join(" "));
