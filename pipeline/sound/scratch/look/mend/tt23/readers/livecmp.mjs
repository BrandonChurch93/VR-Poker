// READER 4 OF 5: THE SMALL DRAW'S JAW AGAINST THE CLIP'S. The page stepped with a 64x36 frame drawn on the even ticks
// (platesound.mjs --mouths; its kept frames) against the 320x180 clip's frames of the same take: on how many frames
// each man's jaw is the same to 0.0001.
// node livecmp.mjs --live <live600.json | a platesound --mouths record> --drawn <clip.state.json | drawn-jaw.json> [--out file.json]
import fs from "node:fs";
import { drawnJaw, readJson, arg } from "./common.mjs";
const j = readJson(arg("--live")), clip = drawnJaw(arg("--drawn")), EPS = 0.0001;
const rows = j.rows?.[0]?.m ? j.rows.map((r) => ({ tick: r.tick, jaw: Object.fromEntries(r.m.map((x) => [x.man, x.jawOpen])) })) : (j.mouths?.frames ?? j.frames ?? []);
let read = 0, same = 0, notInClip = 0; const differ = [];
for (const r of rows) {
  const c = clip.get(r.tick / 2); if (!c || r.tick % 2) { notInClip++; continue; }
  read++;
  const bad = Object.keys(r.jaw).filter((man) => typeof c[man] !== "number" || Math.abs(c[man] - r.jaw[man]) > EPS);
  if (bad.length) differ.push({ tick: r.tick, men: bad.map((man) => `${man}: small draw ${r.jaw[man]} clip ${c[man]}`) }); else same++;
}
const out = { framesOfTheSmallDraw: rows.length, framesAlsoInTheClip: read, sameTo: EPS, same, differ, notInTheClip: notInClip };
if (arg("--out")) fs.writeFileSync(arg("--out"), JSON.stringify(out, null, 1));
console.log(`${same} of ${read} frames give the same jaw to ${EPS} for every man read; ${differ.length} differ; ${notInClip} frames of the small draw are not in the clip.`);
for (const d of differ.slice(0, 20)) console.log(`tick ${d.tick}: ${d.men.join("; ")}`);
