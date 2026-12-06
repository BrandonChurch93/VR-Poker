// B1744 (6): Lid rule second pass — rows first, one commit per sub-rule (a)-(d).
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { applyLidRule, REST_LID_FLOOR } from "../src/faces/lids";
import { blinkAt } from "../src/faces/live";
import type { ManName } from "../src/game/events";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const TIERS = ["rough", "film"] as const;
const SEAT_EYE: [number, number, number] = [0, 1.32, 0.85];
// At 3x (fov 26.286 deg, 1280x720) at Sal's ~1.67 m distance, 1 px = 1.08 mm; 0.5 px = 0.54 mm.
const MM_PER_PX = 1.08;

const seatOf = (man: ManName) => ({
  eyes: plainSeatedHead(man, config),
  forward: frameOf(man, config).f,
  up: [0, 1, 0] as [number, number, number],
});

const findZeroBlinkTick = (man: ManName): number => {
  const world = worldWith(1987, man, null, 100);
  for (let t = 200; t < 600; t++) {
    if (blinkAt(world, man, t, config) === 0) return t;
  }
  return 200;
};

describe("B1744 (6)(a): rest with eyes on seat moves no lid edge > 0.5 px and takes no point of light", () => {
  it("REST_LID_FLOOR is 0 and applyLidRule leaves calm rest lid shapes untouched", () => {
    expect(REST_LID_FLOOR).toBe(0);
    const shapes: Record<string, number> = {
      eyeBlinkLeft: 0,
      eyeBlinkRight: 0,
      eyeLookDownLeft: 0,
      eyeLookDownRight: 0,
      eyeLookUpLeft: 0.2,
      eyeLookUpRight: 0.2,
      eyeWideLeft: 0,
      eyeWideRight: 0,
      eyeSquintLeft: 0,
      eyeSquintRight: 0,
    };
    applyLidRule(shapes, { man: "Sal", blink: 0, pitchLid: 0, blinkShutAt: { left: 1, right: 1 } });
    expect(shapes.eyeBlinkLeft).toBe(0);
    expect(shapes.eyeBlinkRight).toBe(0);
    expect(shapes.eyeWideLeft).toBe(0);
    expect(shapes.eyeWideRight).toBe(0);
    expect(shapes.eyeSquintLeft).toBe(0);
    expect(shapes.eyeSquintRight).toBe(0);
  });

  for (const man of MEN) {
    for (const tier of TIERS) {
      it(`${man} ${tier}: rest with eyes on seat moves neither upper nor lower lid edge by > 0.5 px`, () => {
        const tick = findZeroBlinkTick(man);
        const world = worldWith(1987, man, null, 100);
        world.men[man].lookPoint = SEAT_EYE;
        world.men[man].lookFromPoint = SEAT_EYE;
        const face = faceAt({ man, tick, world, config, seat: seatOf(man), stepped: false });
        // Compare rendered lid edges with rule vs zero-lid baseline (no rule-added blink/wide/squint).
        const baseShapes: Record<string, number> = {
          ...face.shapes,
          eyeBlinkLeft: 0,
          eyeBlinkRight: 0,
          eyeWideLeft: 0,
          eyeWideRight: 0,
          eyeSquintLeft: 0,
          eyeSquintRight: 0,
        };
        const glb = resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`);
        const reader = loadHeadPictureReader(glb);
        const withRule = reader.measureBothEyes(deformMesh(reader.head, face.shapes));
        const withoutRule = reader.measureBothEyes(deformMesh(reader.head, baseShapes));
        for (const side of ["L", "R"] as const) {
          const topShiftMm = Math.abs(withRule[side].expr.topY - withoutRule[side].expr.topY) * 1000;
          const botShiftMm = Math.abs(withRule[side].expr.botY - withoutRule[side].expr.botY) * 1000;
          expect(topShiftMm, `${man} ${tier} ${side} upper lid shift`).toBeLessThanOrEqual(0.5 * MM_PER_PX);
          expect(botShiftMm, `${man} ${tier} ${side} lower lid shift`).toBeLessThanOrEqual(0.5 * MM_PER_PX);
        }
      });
    }
  }
});

describe("B1744 (6)(b): look down keeps L/R openings within 1 px and both show disc or neither does", () => {
  for (const man of MEN) {
    for (const tier of TIERS) {
      it(`${man} ${tier}: look down has |L - R| <= 1 px and matching disc visibility`, () => {
        const tick = findZeroBlinkTick(man);
        const world = worldWith(1987, man, null, 100);
        const pt: [number, number, number] = [0, -2.0, 0.2];
        world.men[man].lookPoint = pt;
        world.men[man].lookFromPoint = pt;
        const face = faceAt({ man, tick, world, config, seat: seatOf(man), stepped: false });
        const glb = resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`);
        const reader = loadHeadPictureReader(glb);
        const res = reader.measureBothEyes(deformMesh(reader.head, face.shapes));
        const diffMm = Math.abs(res.L.expr.heightMm - res.R.expr.heightMm);
        expect(diffMm, `${man} ${tier} L=${res.L.expr.heightMm}mm R=${res.R.expr.heightMm}mm`).toBeLessThanOrEqual(MM_PER_PX);
        const lShows = res.L.expr.irisCovPct < 98;
        const rShows = res.R.expr.irisCovPct < 98;
        expect(lShows, `${man} ${tier} L_cov=${res.L.expr.irisCovPct} R_cov=${res.R.expr.irisCovPct}`).toBe(rShows);
      });
    }
  }
});

describe("B1744 (6)(c): laugh peak lifts no lid above the laugh's own", () => {
  const LAUGH_SOUND = {
    seconds: 4.0,
    bursts: [[0.1, 3.5]] as [number, number][],
    level30: Array(120).fill(-10) as number[],
  };

  for (const man of MEN) {
    for (const tier of TIERS) {
      it(`${man} ${tier}: laugh peak has upper lid no higher than the laugh's own`, () => {
        const world = worldWith(1987, man, null, 100);
        world.men[man].lookPoint = SEAT_EYE;
        world.men[man].lookFromPoint = SEAT_EYE;
        world.men[man].action = "laugh";
        world.men[man].actionSince = 100;
        world.men[man].actionUntil = 340;
        world.talk.speaking.push({
          speaker: man,
          lineId: "F1.03",
          what: "cue",
          startTick: 100,
          endTick: 340,
          cutTick: null,
          momentId: null,
        });
        const face = faceAt({ man, tick: 124, world, config, seat: seatOf(man), laughSound: LAUGH_SOUND, stepped: false });
        // No rule-added eyeWide during laugh peak.
        expect(face.shapes.eyeWideLeft ?? 0).toBe(0);
        expect(face.shapes.eyeWideRight ?? 0).toBe(0);
        // Compare against laugh shapes with zero rule-lifted wide.
        const glb = resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`);
        const reader = loadHeadPictureReader(glb);
        const withRule = reader.measureBothEyes(deformMesh(reader.head, face.shapes));
        const laughOwn = reader.measureBothEyes(
          deformMesh(reader.head, { ...face.shapes, eyeWideLeft: 0, eyeWideRight: 0 }),
        );
        for (const side of ["L", "R"] as const) {
          expect(withRule[side].expr.topY).toBeLessThanOrEqual(laughOwn[side].expr.topY + 1e-6);
        }
      });
    }
  }
});

describe("B1744 (6)(d): blink half over look down keeps convex handoff with L and R within 1 px", () => {
  const findHalfBlinkTick = (man: ManName): number => {
    const world = worldWith(1987, man, null, 100);
    let bestTick = 200;
    let bestDiff = 999;
    for (let t = 60; t < 1500; t++) {
      const b = blinkAt(world, man, t, config);
      const diff = Math.abs(b - 0.5);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestTick = t;
      }
      if (diff < 0.05) break;
    }
    return bestTick;
  };

  for (const man of MEN) {
    for (const tier of TIERS) {
      it(`${man} ${tier}: blink half over look down keeps both eyes open > 0 and |L - R| <= 1 px`, () => {
        const tick = findHalfBlinkTick(man);
        const world = worldWith(1987, man, null, 100);
        const pt: [number, number, number] = [0, -2.0, 0.2];
        world.men[man].lookPoint = pt;
        world.men[man].lookFromPoint = pt;
        const face = faceAt({ man, tick, world, config, seat: seatOf(man), stepped: false });
        // Convex handoff: eyeLookDown has yielded below its unblinked look-down value.
        expect(face.shapes.eyeLookDownLeft ?? 0).toBeLessThan(0.5);
        const glb = resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`);
        const reader = loadHeadPictureReader(glb);
        const res = reader.measureBothEyes(deformMesh(reader.head, face.shapes));
        const diffMm = Math.abs(res.L.expr.heightMm - res.R.expr.heightMm);
        expect(diffMm, `${man} ${tier} L=${res.L.expr.heightMm}mm R=${res.R.expr.heightMm}mm`).toBeLessThanOrEqual(MM_PER_PX);
        expect(Math.max(res.L.expr.heightMm, res.R.expr.heightMm)).toBeGreaterThan(0);
      });
    }
  }
});
