// THE HAND'S SIZE BY A MEASURE THE LENS CANNOT MOVE (ruling B541, 3): "knuckle width over the held card's short side,
// and thumb length over the card's long side, on your copy of H5 and on the build, each within 10 in 100".
// On H5 (pipeline/look/bench/hands_tools/size_measure.py on a copy of the approved picture; the reading is kept in
// pipeline/look/bench/hands_pass30/size/h5.json) the front card's edges were fitted and the left thumb, which lies on
// that card's face, was measured against them: from its tip to the middle of the two crease lines of its end joint
// 0.367 of the card's long side (0.340 to the first line, 0.395 to the second), and 0.309 of the card's short side
// across. The thumb's base joint and the knuckle row are behind the cards on H5: not measured there, so no bar here;
// the build's knuckle row is printed for the record.
// On the build: each hand's file of each tier is read off the disk, at rest, and the same two lengths are taken on the
// clay of the thumb's end bone, over the game's own card (src/scenes/table/kinds.ts).
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";
import type { HandSide } from "../src/core/world";
import { HAND } from "../src/hands/skeleton";
import { kindOf } from "../src/scenes/table/index";

/** H5, the left thumb on the front card: tip to end joint over the card's long side; breadth over its short side. */
export const H5_THUMB_END_OVER_LONG = 0.367;
export const H5_THUMB_BREADTH_OVER_SHORT = 0.309;
/** B541 (3): within 10 in 100. */
const WITHIN = 0.1;

const SIDES: HandSide[] = ["left", "right"];
const TIERS = ["rough", "film"] as const;
const [CARD_SHORT, , CARD_LONG] = kindOf("card").size;

export interface ThumbSize { endBoneM: number; tipToEndJointM: number; breadthM: number; thicknessM: number; knuckleRowM: number }
export const thumbSize = (clay: Clay): ThumbSize => {
  clay.mesh.updateWorldMatrix(true, true);
  const bone = (name: string) => {
    const b = clay.mesh.skeleton.bones.find((x) => x.name === name);
    if (!b) throw new Error(`no bone ${name}`);
    return b.getWorldPosition(new THREE.Vector3());
  };
  const joint = bone("thumb-phalanx-distal"), tip = bone("thumb-tip");
  const endBoneM = tip.distanceTo(joint);
  const ax = tip.clone().sub(joint).normalize();
  const pos = clay.mesh.geometry.getAttribute("position");
  const v = new THREE.Vector3();
  const pad: THREE.Vector3[] = [];
  const all: THREE.Vector3[] = [];
  clay.index.forEach((i, k) => {
    v.fromBufferAttribute(pos, i).applyMatrix4(clay.mesh.matrixWorld);
    if (clay.group[k] === "thumb pad") pad.push(v.clone());
    else if (clay.group[k] !== "thumb root") all.push(v.clone());
  });
  const along = pad.map((p) => p.clone().sub(joint).dot(ax));
  const reach = Math.max(...along);
  // across the middle of the end bone's clay: the two widths along the main directions of its ring of points
  const u1 = new THREE.Vector3(0, 1, 0).cross(ax).normalize(), u2 = ax.clone().cross(u1).normalize();
  const ring = pad.filter((_, k) => Math.abs(along[k]! - reach / 2) < 0.003).map((p) => { const r = p.clone().sub(joint); return [r.dot(u1), r.dot(u2)] as const; });
  const mean = [0, 1].map((c) => ring.reduce((a, r) => a + r[c]!, 0) / ring.length);
  let sxx = 0, sxy = 0, syy = 0;
  for (const r of ring) { const x = r[0] - mean[0]!, y = r[1] - mean[1]!; sxx += x * x; sxy += x * y; syy += y * y; }
  const turn = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const width = (a: number) => { const w = ring.map((r) => r[0] * Math.cos(a) + r[1] * Math.sin(a)); return Math.max(...w) - Math.min(...w); };
  const widths = [width(turn), width(turn + Math.PI / 2)].sort((a, b) => a - b);
  // the knuckle row: the clay's width across the hand at the four knuckles' height, the thumb left out
  const kn = ["index", "middle", "ring", "pinky"].map((f) => bone(`${f}-finger-phalanx-proximal`));
  const z0 = kn.reduce((a, k) => a + k.z, 0) / 4, lo = Math.min(...kn.map((k) => k.x)) - 0.02, hi = Math.max(...kn.map((k) => k.x)) + 0.02;
  const band = all.filter((p) => Math.abs(p.z - z0) < 0.004 && p.x > lo && p.x < hi).map((p) => p.x);
  return { endBoneM, tipToEndJointM: reach, breadthM: widths[1]!, thicknessM: widths[0]!, knuckleRowM: Math.max(...band) - Math.min(...band) };
};

describe("the hand's size over the card it holds, against H5 (B541, 3)", () => {
  const sizes = new Map<string, ThumbSize>();
  beforeAll(async () => {
    for (const side of SIDES) for (const tier of TIERS) sizes.set(`${side} ${tier}`, thumbSize(await loadClay(side, tier)));
  });

  it("the thumb, from its tip to its end joint, over the card's long side is within 10 in 100 of H5's 0.367, both hands, both tiers", () => {
    const off: string[] = [];
    for (const [name, s] of sizes) {
      const share = s.tipToEndJointM / CARD_LONG, ratio = share / H5_THUMB_END_OVER_LONG;
      console.log(`[size] ${name}: thumb tip to end joint ${(s.tipToEndJointM * 1000).toFixed(2)} mm (end bone ${(s.endBoneM * 1000).toFixed(1)}), ${share.toFixed(3)} of the card's long side, ${ratio.toFixed(3)} of H5's`);
      if (Math.abs(ratio - 1) > WITHIN) off.push(`${name}: ${share.toFixed(3)} of the card's long side is ${ratio.toFixed(3)} of H5's ${H5_THUMB_END_OVER_LONG}`);
    }
    expect(off).toEqual([]);
  });

  it("the thumb's breadth over the card's short side is within 10 in 100 of H5's 0.309, both hands, both tiers", () => {
    const off: string[] = [];
    for (const [name, s] of sizes) {
      const share = s.breadthM / CARD_SHORT, ratio = share / H5_THUMB_BREADTH_OVER_SHORT;
      console.log(`[size] ${name}: thumb ${(s.breadthM * 1000).toFixed(2)} mm across (${(s.thicknessM * 1000).toFixed(2)} thick), ${share.toFixed(3)} of the card's short side, ${ratio.toFixed(3)} of H5's`);
      if (Math.abs(ratio - 1) > WITHIN) off.push(`${name}: ${share.toFixed(3)} of the card's short side is ${ratio.toFixed(3)} of H5's ${H5_THUMB_BREADTH_OVER_SHORT}`);
    }
    expect(off).toEqual([]);
  });

  it("the file's thumb is the skeleton's: the end bone of every file is HAND.thumbBones[2] to 0.01 mm, and the clay ends 4 to 8 mm beyond the tip joint", () => {
    for (const [name, s] of sizes) {
      expect(Math.abs(s.endBoneM - HAND.thumbBones[2]) * 1000, `${name} end bone`).toBeLessThanOrEqual(0.01);
      const beyond = (s.tipToEndJointM - s.endBoneM) * 1000;
      expect(beyond, `${name} clay beyond the tip joint, mm`).toBeGreaterThanOrEqual(4);
      expect(beyond, `${name} clay beyond the tip joint, mm`).toBeLessThanOrEqual(8);
      console.log(`[size] ${name}: knuckle row ${(s.knuckleRowM * 1000).toFixed(1)} mm, ${(s.knuckleRowM / CARD_SHORT).toFixed(3)} of the card's short side (H5's row is behind its cards: no bar)`);
    }
  });
});
