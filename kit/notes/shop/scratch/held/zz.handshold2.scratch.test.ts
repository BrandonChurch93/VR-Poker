import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type HandSide, type Inputs, type InputSource, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { SKIN } from "../src/hands/grips";
import { JOINT, jointPlace, jointsOf } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import * as picture from "../src/shop/printpicture";
import { PRINT_PICTURE, lensOf } from "../src/shop/printpicture";
import { buildPrintPictures } from "../src/shop/printpicture3d";
import { tableStandIn } from "./shop.things-helper";

const rot = (q: readonly number[], v: readonly number[]): Vec3 => {
  const [x, y, z, w] = q, [a, b, c] = v;
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
};
const conj = (q: readonly number[]): Quat => [-q[0], -q[1], -q[2], q[3]];

/** The bones of a hand's thumb and four fingers: the thumb from its metacarpal, a finger from its knuckle, to the tip. */
const FINGERS = ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;
const chainOf = (f: number): number[] =>
  f === 0
    ? [JOINT["thumb-metacarpal"], JOINT["thumb-phalanx-proximal"], JOINT["thumb-phalanx-distal"], JOINT["thumb-tip"]]
    : (["phalanx-proximal", "phalanx-intermediate", "phalanx-distal", "tip"] as const).map((n) => JOINT[`${FINGERS[f]}-${n}` as keyof typeof JOINT]);

/** 26 ways out from a point, each one long. */
const WAYS: Vec3[] = [];
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) { const l = Math.hypot(x, y, z); WAYS.push([x / l, y / l, z / l]); }
const ALONG = 9;
const HALF = ((PRINT_PICTURE.lensDegrees / 2) * Math.PI) / 180;

interface Read {
  /** Skin points inside the view before the glass, and those of them at or past the lens's near plane (drawn). */
  inside: number;
  drawn: number;
  /** The fingers with a point inside. */
  fingers: string[];
  /** The point nearest to being inside: how far outside it is, mm (0 or less: inside), and whose it is. */
  least: number;
  leastOf: string;
  points: number;
}
/**
 * A finger's skin against the lens's view. `bones` are the fingers' chains in room space with half their thickness.
 * A point is inside when it is before the glass's front and within the lens's angle both ways.
 */
const readFingers = (lens: { p: Vec3; q: Quat }, bones: { name: string; chain: Vec3[]; half: number }[]): Read => {
  const out: Read = { inside: 0, drawn: 0, fingers: [], least: Infinity, leastOf: "", points: 0 };
  const back = conj(lens.q);
  for (const bone of bones) {
    for (let i = 0; i + 1 < bone.chain.length; i++) {
      for (let k = 0; k < ALONG; k++) {
        const u = k / (ALONG - 1);
        const c: Vec3 = [0, 1, 2].map((a) => bone.chain[i][a] + (bone.chain[i + 1][a] - bone.chain[i][a]) * u) as Vec3;
        for (const way of [[0, 0, 0] as Vec3, ...WAYS]) {
          const v = rot(back, [c[0] + way[0] * bone.half - lens.p[0], c[1] + way[1] * bone.half - lens.p[1], c[2] + way[2] * bone.half - lens.p[2]]);
          const ahead = -v[2];
          const outside = Math.max(-ahead, Math.abs(v[0]) * Math.cos(HALF) - ahead * Math.sin(HALF), Math.abs(v[1]) * Math.cos(HALF) - ahead * Math.sin(HALF));
          out.points++;
          if (outside < out.least) { out.least = outside; out.leastOf = bone.name; }
          if (outside < 0) {
            out.inside++;
            if (ahead >= PRINT_PICTURE.nearM) out.drawn++;
            if (!out.fingers.includes(bone.name)) out.fingers.push(bone.name);
          }
        }
      }
    }
  }
  out.least *= 1000;
  return out;
};

const SIDE: HandSide = "right";

// SCRATCH READ, NO BAR, NO ROW, NO BUILD: the hands' builder's SECOND hold of 9:27 PM MT, Dec 9 (the lead's B5633 (3);
// numbers only, in no src) set from his numbers and read once by L2's own reader.
const qMul = (a: readonly number[], b: readonly number[]): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
describe("SCRATCH: the hands' second hold of 9:27 PM against the lens's view", () => {
  it("reads it once", () => {
    const PLACE: Vec3 = [-0.0093, -0.1025, -0.10001];
    const TURN: Quat = [0.2175, -0.973, 0.0078, 0.0767];
    const n = Math.hypot(...TURN);
    const turn = TURN.map((x) => x / n) as Quat;
    const AROUND = 0.985;
    const CURL = [0.5, 0.377, 0.249, 0.19, 0.972] as [number, number, number, number, number];
    const camera = { p: [0, 1, 0] as Vec3, q: [0, 0, 0, 1] as Quat };
    const wq = qMul(camera.q, conj(turn));
    const off = rot(wq, PLACE);
    const wrist = { p: [camera.p[0] - off[0], camera.p[1] - off[1], camera.p[2] - off[2]] as Vec3, q: wq };
    const inCam = (v: Vec3): Vec3 => rot(conj(camera.q), v);
    const f1 = (v: number[], k = 1000, d = 1) => v.map((x) => (x * k).toFixed(d)).join(", ");
    const lens = lensOf(camera)!;
    const lensIn = inCam([lens.p[0] - camera.p[0], lens.p[1] - camera.p[1], lens.p[2] - camera.p[2]]);
    console.log(`MEASURED: his numbers set (the turn's length ${n.toFixed(4)}); the lens in the camera thing's own axes (${f1(lensIn, 1000, 2)}) mm, ${PRINT_PICTURE.lensDegrees} degrees, near ${PRINT_PICTURE.nearM * 1000} mm`);
    for (const [name, pinch] of [["at rest on show", 0], ["at the press", 0.85]] as const) {
      const joints = jointsOf(SIDE, wrist, pinch, CURL, AROUND);
      const bones = FINGERS.map((nm, f) => ({ name: nm, chain: chainOf(f).map((j) => jointPlace(joints, j)), half: SKIN[f] }));
      const per = bones.map((b) => { const r = readFingers(lens, [b]); return `${b.name} ${r.inside} of ${r.points} inside (${r.drawn} past the near plane), nearest ${r.least.toFixed(1)} mm ${r.least < 0 ? "INSIDE" : "outside"}`; });
      const read = readFingers(lens, bones);
      const tips = bones.map((b) => { const t = b.chain[b.chain.length - 1]; return `${b.name} ${f1(inCam([t[0] - camera.p[0], t[1] - camera.p[1], t[2] - camera.p[2]]))}`; });
      // The middle finger's tip alone, as a ball of the skin's half thickness: how far ahead of the lens, how far off its line, against the view's edge there.
      const mt = bones[2].chain[bones[2].chain.length - 1];
      const v = rot(conj(lens.q), [mt[0] - lens.p[0], mt[1] - lens.p[1], mt[2] - lens.p[2]]);
      const ahead = -v[2];
      console.log(`MEASURED: the second hold ${name}, pinch ${pinch}, the thumb's turn ${AROUND}: ${read.inside} of ${read.points} skin points inside the lens's view before the glass (${read.drawn} at or past the near plane), fingers: ${read.fingers.join(", ") || "none"}; nearest ${read.least.toFixed(1)} mm (${read.leastOf}); ${per.join("; ")}; the tips in the camera thing's own axes, mm: ${tips.join("; ")}; the middle finger's tip's middle: ${(ahead * 1000).toFixed(1)} mm ahead of the lens, ${(v[0] * 1000).toFixed(1)} mm to its side and ${(v[1] * 1000).toFixed(1)} mm over its line, the view's half width there ${(Math.max(0, ahead) * Math.tan(HALF) * 1000).toFixed(1)} mm, its skin's half thickness ${(SKIN[2] * 1000).toFixed(1)} mm`);
    }
    expect(true).toBe(true);
  });
});
