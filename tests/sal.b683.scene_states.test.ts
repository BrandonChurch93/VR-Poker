// B683 (3)(d): Guard Sal's depth head (both film and rough) under the live scene's face states
// (B685: sip_highest, cards_lifted, ash_tap; B673: laugh peak with sal_cigarClench at 0 and 1).
// Checks:
//  1) Zero turned-over skin triangles (dot(n_rest, n_posed) < 0) in the mouth or eyelid regions.
//  2) Laugh-peak vertical eye opening is not below Sheet F1's 0.58 iris by more than 0.06 iris
//     (i.e. >= 0.52 iris on both eyes, with iris vertical diameter = 14.60 mm).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PARTS } from "../src/faces";
import { posed, readGlb, type GlbPrimitive } from "../src/faces/glb";

const DIR = process.env.FACES_HEAD_DIR ?? "public/models/sal";
const IRIS_DIAMETER_MM = 14.6;
const SHEET_F1_LAUGH_OPEN_IRIS = 0.58;
const MAX_BELOW_F1_IRIS = 0.06;

const SCENE_STATES: Record<string, Record<string, number>> = {
  sip_highest: {
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthShrugLower: 0.6,
    sal_cigarClench: 1.0,
    eyeLookDownLeft: 0.352701,
    eyeLookDownRight: 0.352701,
    eyeLookInLeft: 0.00033,
    eyeLookInRight: 0.136542,
  },
  cards_lifted: {
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthShrugLower: 0.6,
    sal_cigarClench: 1.0,
    eyeLookDownLeft: 0.286441,
    eyeLookDownRight: 0.286441,
    eyeLookInLeft: 0.001883,
    eyeLookInRight: 0.137811,
  },
  ash_tap: {
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthShrugLower: 0.6,
    sal_cigarClench: 1.0,
    eyeLookDownLeft: 0.014289,
    eyeLookDownRight: 0.014289,
    eyeLookInLeft: 0.211144,
    eyeLookOutRight: 0.044449,
  },
  laugh_c0: {
    eyeSquintLeft: 0.7,
    eyeSquintRight: 0.7,
    cheekSquintLeft: 0.75,
    cheekSquintRight: 0.75,
    mouthSmileLeft: 0.85,
    mouthSmileRight: 0.85,
    jawOpen: 0.55,
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthShrugLower: 0.6,
    mouthLowerDownLeft: 0.35,
    mouthLowerDownRight: 0.35,
    mouthUpperUpLeft: 0.2,
    mouthUpperUpRight: 0.2,
    browInnerUp: 0.15,
    browOuterUpLeft: 0.2,
    browOuterUpRight: 0.2,
    noseSneerLeft: 0.15,
    noseSneerRight: 0.15,
    sal_cigarClench: 0.0,
  },
  laugh_c1: {
    eyeSquintLeft: 0.7,
    eyeSquintRight: 0.7,
    cheekSquintLeft: 0.75,
    cheekSquintRight: 0.75,
    mouthSmileLeft: 0.85,
    mouthSmileRight: 0.85,
    jawOpen: 0.55,
    mouthFrownLeft: 0.4,
    mouthFrownRight: 0.4,
    mouthShrugLower: 0.6,
    mouthLowerDownLeft: 0.35,
    mouthLowerDownRight: 0.35,
    mouthUpperUpLeft: 0.2,
    mouthUpperUpRight: 0.2,
    browInnerUp: 0.15,
    browOuterUpLeft: 0.2,
    browOuterUpRight: 0.2,
    noseSneerLeft: 0.15,
    noseSneerRight: 0.15,
    sal_cigarClench: 1.0,
  },
};

function triNormal(
  pts: Float32Array,
  i0: number,
  i1: number,
  i2: number,
): [number, number, number, number] {
  const ax = pts[i1 * 3]! - pts[i0 * 3]!;
  const ay = pts[i1 * 3 + 1]! - pts[i0 * 3 + 1]!;
  const az = pts[i1 * 3 + 2]! - pts[i0 * 3 + 2]!;
  const bx = pts[i2 * 3]! - pts[i0 * 3]!;
  const by = pts[i2 * 3 + 1]! - pts[i0 * 3 + 1]!;
  const bz = pts[i2 * 3 + 2]! - pts[i0 * 3 + 2]!;
  const nx = ay * bz - az * by;
  const ny = az * bx - ax * bz;
  const nz = ax * by - ay * bx;
  const len = Math.hypot(nx, ny, nz);
  if (len < 1e-12) return [0, 0, 0, 0];
  return [nx / len, ny / len, nz / len, 0.5 * len];
}

function countFlippedMouthAndLidTris(
  skin: GlbPrimitive,
  weights: Record<string, number>,
): { mouthFlipped: number; lidFlipped: number } {
  const rest = skin.positions;
  const cur = posed(skin, weights);
  const idx = skin.indices;
  const part = skin.partOfPoint;
  let mouthFlipped = 0;
  let lidFlipped = 0;

  for (let t = 0; t < idx.length; t += 3) {
    const i0 = idx[t]!;
    const i1 = idx[t + 1]!;
    const i2 = idx[t + 2]!;
    if (part && (part[i0] !== 0 || part[i1] !== 0 || part[i2] !== 0)) continue;
    const cx = (rest[i0 * 3]! + rest[i1 * 3]! + rest[i2 * 3]!) / 3;
    const cy = (rest[i0 * 3 + 1]! + rest[i1 * 3 + 1]! + rest[i2 * 3 + 1]!) / 3;
    const cz = (rest[i0 * 3 + 2]! + rest[i1 * 3 + 2]! + rest[i2 * 3 + 2]!) / 3;

    const isMouth = cy > -0.115 && cy < -0.05 && Math.abs(cx) < 0.065 && cz > -0.015;
    const isLid =
      cy > -0.025 &&
      cy < 0.025 &&
      Math.abs(cx) > 0.015 &&
      Math.abs(cx) < 0.072 &&
      cz > -0.015;
    if (!isMouth && !isLid) continue;

    const [nx0, ny0, nz0, area0] = triNormal(rest, i0, i1, i2);
    if (area0 <= 1e-10) continue;
    const [nx1, ny1, nz1] = triNormal(cur, i0, i1, i2);
    const dot = nx0 * nx1 + ny0 * ny1 + nz0 * nz1;
    if (dot < 0) {
      if (isMouth) mouthFlipped++;
      if (isLid) lidFlipped++;
    }
  }
  return { mouthFlipped, lidFlipped };
}

function measureEyeOpeningIris(
  skin: GlbPrimitive,
  pts: Float32Array,
): { L: number; R: number } {
  const part = skin.partOfPoint;
  const n = pts.length / 3;
  const out = { L: 0, R: 0 };
  for (const [side, sgn] of [
    ["L", 1],
    ["R", -1],
  ] as const) {
    const xc = sgn * 0.043;
    const ys: number[] = [];
    for (let i = 0; i < n; i++) {
      if (part && part[i] !== 0) continue;
      const x = pts[i * 3]!;
      const y = pts[i * 3 + 1]!;
      const z = pts[i * 3 + 2]!;
      if (Math.abs(x - xc) < 0.004 && z > -0.004 && y > -0.022 && y < 0.022) {
        ys.push(y);
      }
    }
    ys.sort((a, b) => a - b);
    let maxGap = 0;
    for (let i = 1; i < ys.length; i++) {
      const gap = ys[i]! - ys[i - 1]!;
      if (gap > maxGap) maxGap = gap;
    }
    out[side] = (maxGap * 1000) / IRIS_DIAMETER_MM;
  }
  return out;
}

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/sal-head.${tier}.glb`;
  describe(`B683 scene-state mouth/lid guard (${tier}: ${file})`, () => {
    const there = existsSync(file);

    it.skipIf(!there)(
      "has zero turned-over mouth or lid skin triangles under every scene face state",
      () => {
        const glb = readGlb(new Uint8Array(readFileSync(file)));
        const skin = glb.parts.get(PARTS.head)!.primitives[0]!;
        for (const [name, weights] of Object.entries(SCENE_STATES)) {
          const { mouthFlipped, lidFlipped } = countFlippedMouthAndLidTris(
            skin,
            weights,
          );
          expect(mouthFlipped, `${tier} ${name} mouthFlipped`).toBe(0);
          expect(lidFlipped, `${tier} ${name} lidFlipped`).toBe(0);
        }
      },
    );

    it.skipIf(!there)(
      `keeps laugh-peak eye opening within ${MAX_BELOW_F1_IRIS} iris of Sheet F1 (${SHEET_F1_LAUGH_OPEN_IRIS} iris)`,
      () => {
        const glb = readGlb(new Uint8Array(readFileSync(file)));
        const skin = glb.parts.get(PARTS.head)!.primitives[0]!;
        const minAllowed = SHEET_F1_LAUGH_OPEN_IRIS - MAX_BELOW_F1_IRIS;
        for (const stateName of ["laugh_c0", "laugh_c1"] as const) {
          const open = measureEyeOpeningIris(
            skin,
            posed(skin, SCENE_STATES[stateName]!),
          );
          expect(open.L, `${tier} ${stateName} L iris`).toBeGreaterThanOrEqual(
            minAllowed,
          );
          expect(open.R, `${tier} ${stateName} R iris`).toBeGreaterThanOrEqual(
            minAllowed,
          );
        }
      },
    );
  });
}
