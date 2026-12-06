// THE SIP'S LIPS' STEP ON THE BUILT HEADS (the lead's B1195 (1), B1257 (2) and (4), B1266 (1b), Dec 5, 2026):
// at the held step of each sip where the rim's lowest point comes nearest the point between the lips of the
// man's BUILT head (read from the head's file, `measureLips` of src/scenes/men/holds.tool.ts), as the table
// draws it, on both tiers and with the same figures for Vince and Donnie:
//   the rim's lowest point is at most 6 mm from the lips' point;
//   the glass's axis is at most 60 degrees from upright;
//   the fingers are on the wall: the nearest pad 0 to 3 mm outside it, no point of the hand over 1 mm inside.
// The poses are the men's builder's (pipeline/blender/{vince,donnie}/); this file holds the bar and moves no pose.
// No browser: the files are read from this machine's disk, nothing is rendered.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { glassFileOf, HELD_MEN, measureLips, type FileSet } from "../src/scenes/men/holds.tool";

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
          expect.soft(a.handDeepestMm, `${at}: the hand's deepest point, mm (under 0 is inside)`).toBeGreaterThanOrEqual(-INSIDE_MOST_MM);
        }
      }, 120000);
    }
  }
});
