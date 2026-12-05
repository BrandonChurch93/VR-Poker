// VINCE'S AND DONNIE'S GLASS HOLDS (the lead's rulings B510 and B621, Dec 5, 2026): one glass at each place,
// the table's, carried in the man's right hand through a sip by the steps of his built/glass.json.
//   1. Each man's glass.json is what `npm run men:holds` gives from his body files in public/assets/men/ now
//      (the rows, the hand, the files' sha256), and src/scenes/men/holds.measured.json is what it measures on
//      them: a rebuilt body file fails here until the tool is run again, and the measures then move with it.
//   2. The rows are read as Sal's are: carried while grab < step < back of a sip that plays.
// The table's drawing of the carried glass is held by tests/table.carryglass.test.ts.
// No browser: the body files are read from this machine's disk, nothing is rendered.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { glassRowOf, holdsGlassAt } from "../src/scenes/men/holds";
import { glassFileOf, HELD_MEN, holdFileOf, MEASURED_FILE, measureMan, type FileSet } from "../src/scenes/men/holds.tool";

const SETS: readonly FileSet[] = ["rough", "film"];

describe("each man's glass.json and the measures stand on his body files as they are", () => {
  for (const who of HELD_MEN) {
    it(`${who}: glass.json is what his two body files give (rows, hand, sha256)`, async () => {
      const made = await holdFileOf(who);
      const onDisk = JSON.parse(readFileSync(glassFileOf(who), "utf8"));
      expect(onDisk).toEqual(made.file);
      expect(onDisk.hand).toBe("R");
      for (const [name, row] of Object.entries(made.file.performances)) {
        expect(row.grab, `${name} grab`).toBeGreaterThan(0);
        expect(row.back, `${name} back`).toBeGreaterThan(row.grab + 1);
        expect(row.back, `${name} back`).toBeLessThan(row.steps);
        // The hold is in its pose of `grab` again at `back`: the glass comes back to its rest.
        expect(made.backFromGrab[name]!.mm, `${name}: hold at back from its pose at grab, mm`).toBeLessThan(0.05);
        expect(made.backFromGrab[name]!.deg, `${name}: hold at back from its pose at grab, degrees`).toBeLessThan(0.1);
      }
    }, 120000);

    it(`${who}: holds.measured.json is what is measured on his files now`, async () => {
      const onDisk = JSON.parse(readFileSync(MEASURED_FILE, "utf8"));
      const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances;
      for (const set of SETS) {
        const now = await measureMan(who, set, rows);
        expect(onDisk[who][set], `${who} ${set}`).toEqual(JSON.parse(JSON.stringify(now)));
        for (const [name, m] of Object.entries(now)) {
          console.log(
            `MEASURED ${who} ${set} ${name}: grab ${m.grab}, back ${m.back} of ${m.steps}; hold to the glass's axis at grab ${m.holdToGlassAxisAtGrabMm} mm; pads at grab ${JSON.stringify(m.padsAtGrabMm)}; nearest pad over ${m.heldSteps} held steps ${m.nearestPadLeastMm} to ${m.nearestPadMostMm} mm, hand's deepest ${m.handDeepestMm} mm, in the bar at ${m.heldStepsInBar}; rim to lips ${m.rimToLipsLeastMm} mm at step ${m.rimToLipsStep}, tilt there ${m.tiltAtLipsDeg} deg, most ${m.tiltMostDeg}; carried from rest at grab ${m.carriedFromRestAtGrabMm} mm, at back ${m.carriedFromRestAtBackMm} mm`,
          );
        }
      }
    }, 120000);
  }
});

describe("the rows are read as Sal's are: carried while grab < step < back of a sip that plays", () => {
  for (const who of HELD_MEN) {
    it(`${who}: every row of his glass.json`, () => {
      const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances as Record<string, { grab: number; back: number; steps: number }>;
      expect(Object.keys(rows).length).toBeGreaterThan(0);
      for (const [name, row] of Object.entries(rows)) {
        expect(glassRowOf(who, { name, step: 0, as: "PLAYS" }, row.steps)).toEqual(row);
        expect(glassRowOf(who, { name, step: row.grab + 1, as: "HOLD" }, row.steps), "held, not played").toBeNull();
        expect(glassRowOf(who, { name, step: row.grab + 1, as: "PLAYS" }, row.steps + 1), "a clip of another length").toBeNull();
        expect(glassRowOf(who, { name: `${name}x`, step: row.grab + 1, as: "PLAYS" }), "not a sip of his").toBeNull();
        for (let s = 0; s < row.steps; s++) {
          expect(holdsGlassAt(who, { name, step: s, as: "PLAYS" }, row.steps), `${name}@${s}`).toBe(s > row.grab && s < row.back);
        }
      }
    });
  }
});

