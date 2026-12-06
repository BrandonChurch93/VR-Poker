// THE SIP'S LIPS' STEP ON THE BUILT HEADS (the lead's B1195 (1), B1257 (2) and (4), B1266 (1b), Dec 5, 2026):
// at the held step of each sip where the rim's lowest point comes nearest the point between the lips of the
// man's BUILT head (read from the head's file, `measureLips` of src/scenes/men/holds.tool.ts), as the table
// draws it, on both tiers and with the same figures for Vince and Donnie:
//   the rim's lowest point is at most 6 mm from the lips' point;
//   the glass's axis is at most 60 degrees from upright;
//   the fingers are on the wall: the nearest pad 0 to 3 mm outside it, no point of the hand over 1 mm inside.
// And over EVERY held step of each sip (the lead's B1266 (2) and B1276 (4)): the nearest pad 0 to 3 mm from the
// wall and the hand's SURFACE (its points and every triangle between them, each against the glass directly)
// nowhere over 1 mm inside, at all of the held steps.
// The poses are the men's builder's (pipeline/blender/{vince,donnie}/); this file holds the bar and moves no pose.
// No browser: the files are read from this machine's disk, nothing is rendered.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { glassFileOf, HELD_MEN, measureLips, measureMan, type FileSet } from "../src/scenes/men/holds.tool";

const SETS: readonly FileSet[] = ["rough", "film"];
const RIM_TO_LIPS_MOST_MM = 6;
const TILT_MOST_DEG = 60;
const PAD_MOST_MM = 3;
const INSIDE_MOST_MM = 1;

describe("the sip's lips' step is at the built head's lips", () => {
  for (const who of HELD_MEN) {
    for (const set of SETS) {
      it(`${who} ${set}: the rim's lowest point at most ${RIM_TO_LIPS_MOST_MM} mm from the lips' point, the tilt at most ${TILT_MOST_DEG} degrees, the fingers on the wall`, async () => {
        const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances;
        const lips = await measureLips(who, set, rows);
        expect(Object.keys(lips.sips).length).toBeGreaterThan(0);
        for (const [name, a] of Object.entries(lips.sips)) {
          const at = `${who} ${set} ${name} step ${a.step} (head ${lips.head.slice(0, 12)})`;
          console.log(`MEASURED ${at}: the rim's lowest point ${a.rimLowestToLipsMm} mm from the lips' point; tilt ${a.tiltDeg} degrees; nearest pad ${a.nearestPadMm} mm; the hand's deepest point ${a.handDeepestMm} mm; the move to the lips in his build frame, m ${JSON.stringify(a.moveM)}`);
          expect.soft(a.rimLowestToLipsMm, `${at}: the rim's lowest point from the lips' point, mm`).toBeLessThanOrEqual(RIM_TO_LIPS_MOST_MM);
          expect.soft(a.tiltDeg, `${at}: the glass's axis from upright, degrees`).toBeLessThanOrEqual(TILT_MOST_DEG);
          expect.soft(a.nearestPadMm, `${at}: the nearest finger pad from the wall, mm (under 0 is inside)`).toBeGreaterThanOrEqual(0);
          expect.soft(a.nearestPadMm, `${at}: the nearest finger pad from the wall, mm`).toBeLessThanOrEqual(PAD_MOST_MM);
          expect.soft(a.handDeepestMm, `${at}: the hand's surface at its deepest, mm (under 0 is inside; its points alone ${a.handDeepestPointMm})`).toBeGreaterThanOrEqual(-INSIDE_MOST_MM);
        }
      }, 120000);
    }
  }
});

describe("through the whole carry the fingers are on the wall and the hand's surface is not in the glass", () => {
  for (const who of HELD_MEN) {
    for (const set of SETS) {
      it(`${who} ${set}: at every held step the nearest pad 0 to ${PAD_MOST_MM} mm from the wall and the hand's surface nowhere over ${INSIDE_MOST_MM} mm inside`, async () => {
        const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances;
        const sips = await measureMan(who, set, rows);
        expect(Object.keys(sips).length).toBeGreaterThan(0);
        for (const [name, m] of Object.entries(sips)) {
          const at = `${who} ${set} ${name}`;
          const where = m.handDeepestWhere ? `step ${m.handDeepestWhere.step}, between vertices ${m.handDeepestWhere.vertices.map((x, k) => `${x} (${m.handDeepestWhere!.bones[k]})`).join(", ")}, ${m.handDeepestWhere.aboveMiddleMm} mm above the glass's middle height` : "nowhere";
          console.log(`MEASURED ${at}: over ${m.heldSteps} held steps the nearest pad ${m.nearestPadLeastMm} to ${m.nearestPadMostMm} mm; the hand's surface at its deepest ${m.handDeepestMm} mm (${m.handPointsRead} points and ${m.handTrianglesRead} triangles; its points alone ${m.handDeepestPointMm} mm), ${where}; in the bar at ${m.heldStepsInBar} of ${m.heldSteps} (by the points alone at ${m.heldStepsInBarByPoints})`);
          expect.soft(m.handDeepestMm, `${at}: the hand's surface at its deepest over the held steps, mm (under 0 is inside; its points alone ${m.handDeepestPointMm}; ${where})`).toBeGreaterThanOrEqual(-INSIDE_MOST_MM);
          expect.soft(m.nearestPadLeastMm, `${at}: the nearest finger pad at its least, mm (under 0 is inside)`).toBeGreaterThanOrEqual(0);
          expect.soft(m.nearestPadMostMm, `${at}: the nearest finger pad at its most, mm`).toBeLessThanOrEqual(PAD_MOST_MM);
          expect.soft(m.heldStepsInBar, `${at}: held steps in the bar, of ${m.heldSteps}`).toBe(m.heldSteps);
        }
      }, 120000);
    }
  }
});
