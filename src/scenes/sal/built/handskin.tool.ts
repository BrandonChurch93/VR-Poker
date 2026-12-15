// THE SKIN OF SAL'S LEFT HAND AS POINTS ON ITS JOINTS (Dec 15, 2026, the men's builder; after the lead's B8024 (4)(i)).
//
// Run: npx tsx src/scenes/sal/built/handskin.tool.ts [--write]
//
// Reads the two bodies' files (rough and film) and writes src/scenes/sal/built/handskin.json: the points of the
// bodies' skin weighted most to his left hand's joint or to a joint of its fingers, with the joints that carry
// each, their weights, and the point in each joint's own axes, to a hundredth of a millimetre: laid on the bones as
// the skin itself is laid. Both files' points in one table, so that the two tiers ask the same points and his hand
// is drawn alike on both (film's skin has points rough's has not: MEASURED, with rough's alone the film's skin
// stood to 3.9 mm under the top in 14 of 3,135 poses near it). Every point is kept: the top has a step at the
// rail's wall, so a point inside the others can be the one under it. The table's guard of his drawer (./man.ts,
// `liftBlendClearance`) asks them beside the joints and the fingertips.
// Without --write it says whether the file stands as the tool reads it. tests/men.salhandskin.test.ts holds the same.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { builtPaths, joinFromDisk } from "./testing";

export interface HandSkin {
  about: string;
  /** The sha256 of the two bodies' files the points were read from. */
  from: { rough: string; film: string };
  /** The joints the points hang on, by the number the points name them with. */
  joints: string[];
  /** A point a row: for each joint that carries it, the joint's number, its weight, and the point in that joint's own axes, metres. */
  L: number[][];
}

export const HAND_SKIN_FILE = join(dirname(fileURLToPath(import.meta.url)), "handskin.json");
const ABOUT =
  "Made by `npx tsx src/scenes/sal/built/handskin.tool.ts --write` from the two bodies' files. Do not edit by hand. The points of the skin weighted most to Sal's left hand's joint or to a joint of its fingers, rough's and film's in one table. A point a row: for each joint that carries it, the joint's number in `joints`, its weight, and the point in that joint's own axes, metres. The table's guard of his drawer (man.ts) asks them on both tiers.";
const round = (n: number): number => Math.round(n * 1e5) / 1e5;

/** The points of a hand's skin: each with the joints that carry it, their weights, and the point in each joint's own axes. */
export const handSkinPoints = (body: THREE.Object3D, side: "L" | "R"): { joints: string[]; points: number[][] } => {
  const mine = new RegExp(`^(?:hand|thumb|index|middle|ring|little)(?:_\\d)?_${side}$`);
  const joints: string[] = [];
  const points: number[][] = [];
  const v = new THREE.Vector3(), b = new THREE.Vector3();
  body.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const pos = m.geometry.getAttribute("position"), si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
    if (!pos || !si || !sw) return;
    for (let i = 0; i < pos.count; i++) {
      let best = 0, sum = 0;
      for (let k = 0; k < 4; k++) { sum += sw.getComponent(i, k); if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k; }
      const lead = m.skeleton.bones[si.getComponent(i, best)];
      if (!lead || !mine.test(lead.name) || sum <= 0) continue;
      b.fromBufferAttribute(pos, i).applyMatrix4(m.bindMatrix);
      const row: number[] = [];
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(i, k) / sum, bi = si.getComponent(i, k), bone = m.skeleton.bones[bi];
        if (!bone || w < 0.0005) continue;
        let j = joints.indexOf(bone.name);
        if (j < 0) j = joints.push(bone.name) - 1;
        v.copy(b).applyMatrix4(m.skeleton.boneInverses[bi]!);
        row.push(j, Math.round(w * 1e4) / 1e4, round(v.x), round(v.y), round(v.z));
      }
      points.push(row);
    }
  });
  return { joints, points };
};

/** What the tool reads from the two files on this machine. */
export const readHandSkin = async (): Promise<HandSkin> => {
  const joints: string[] = [];
  const rows = new Map<string, number[]>();
  const from = { rough: "", film: "" };
  for (const tier of ["rough", "film"] as const) {
    const man = await joinFromDisk(tier);
    from[tier] = createHash("sha256").update(readFileSync(builtPaths(tier).body)).digest("hex");
    const read = handSkinPoints(man.root, "L");
    for (const row of read.points) {
      // The joints' numbers are the table's own, in the order the joints are first met.
      const mine = row.slice();
      for (let i = 0; i + 4 < mine.length; i += 5) {
        const name = read.joints[mine[i]!]!;
        let j = joints.indexOf(name);
        if (j < 0) j = joints.push(name) - 1;
        mine[i] = j;
      }
      rows.set(JSON.stringify(mine), mine);
    }
  }
  const kept = [...rows.values()];
  kept.sort((a, b) => a[0]! - b[0]! || a.length - b.length || a[2]! - b[2]! || a[3]! - b[3]! || a[4]! - b[4]!);
  return { about: ABOUT, from, joints, L: kept };
};

/** The file's text: a point a line. */
export const textOf = (h: Readonly<HandSkin>): string =>
  `{\n "about": ${JSON.stringify(h.about)},\n "from": ${JSON.stringify(h.from)},\n "joints": ${JSON.stringify(h.joints)},\n "L": [\n${h.L.map((row) => `  ${JSON.stringify(row)}`).join(",\n")}\n ]\n}\n`;

const main = async (): Promise<void> => {
  const read = await readHandSkin();
  const text = textOf(read);
  const count = read.L.length;
  if (process.argv.includes("--write")) {
    writeFileSync(HAND_SKIN_FILE, text);
    console.log(`handskin: written, ${count} points on ${read.joints.length} joints, from rough ${read.from.rough.slice(0, 12)} and film ${read.from.film.slice(0, 12)}`);
    return;
  }
  let kept = "";
  try { kept = readFileSync(HAND_SKIN_FILE, "utf8"); } catch { /* not there */ }
  console.log(`handskin: ${count} points on ${read.joints.length} joints, from rough ${read.from.rough.slice(0, 12)} and film ${read.from.film.slice(0, 12)}; the file ${kept === text ? "stands as read" : "DIFFERS from what is read"}`);
  if (kept !== text) process.exitCode = 1;
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
