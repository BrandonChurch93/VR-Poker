// THE SEARCH KNOWS THE LINE (the lead's B4526, Dec 8, 2026: "The betting line is a thing of the table from
// now: no place of a bought or served thing may have an outline over a stitch or its middle past the line.").
//
// tests/table.linestitch.test.ts (the second builder's row) holds every place of the lists to the line with
// its own copy of the stitches. Held here, of the mend itself:
//   the stitches of src/scenes/table/line.ts are the ones the two tiers draw (build_table.py, draw.ts);
//   `onTheLine` (landing.ts) says yes to the places that lay on the line before the mend and no beside them;
//   on T's table the search finds every order of the menu a place off the line;
//   the bottle rocket has a place on T's felt (ruling B361, 3), found on the last grid.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { BOUGHT, kindOf, orderKind, serveCarry, setPictureT, type Flat } from "../src/scenes/table";
import { LANDING, landingFor, onTheLine, shapeAt } from "../src/scenes/table/landing";
import { LINE } from "../src/scenes/table/layout";
import { LINE_DRAWN, filmStitches, roughStitches } from "../src/scenes/table/line";

const pictureT = () => {
  const world = emptyWorld(config, config.seed);
  setPictureT(world.things);
  return world.things.list;
};
const turned = (degrees: number): number => (degrees * Math.PI) / 180;
const lies = (item: string, x: number, z: number, degrees: number): boolean => onTheLine(shapeAt(orderKind(item)!, x, z, turned(degrees)), [x, z]);

describe("the betting line as a thing of the table", () => {
  it("the film tier's stitches of line.ts are the stitches the table's model is built with", () => {
    const py = readFileSync("pipeline/blender/table/build_table.py", "utf8");
    const from = py.indexOf("def build_betting_line(");
    expect(from).toBeGreaterThan(-1);
    const body = py.slice(from, py.indexOf("\ndef ", from + 1));
    expect(body).toContain(`stitches = ${LINE_DRAWN.film.stitchesASeat}\n`);
    expect(body).toContain(`cord_r = ${LINE_DRAWN.film.cordRadiusM}\n`);
    expect(body).toContain(`dash_len = step * ${LINE_DRAWN.film.dashOfStep}\n`);
    expect(filmStitches().length).toBe(4 * LINE_DRAWN.film.stitchesASeat);
  });

  it("the rough tier's stitches of line.ts are the stitches draw.ts draws", () => {
    const ts = readFileSync("src/scenes/table/draw.ts", "utf8");
    const d = LINE_DRAWN.rough;
    expect(ts).toContain(`const STITCHES = ${d.stitchesASeat};\n`);
    expect(ts).toContain(`const from = middle - LINE.halfAngle + span * (i + ${d.begunOfStep});`);
    expect(ts).toContain(`stitches.push(arc(LINE.radius, ${d.widthM}, from, from + span * ${d.dashOfStep}, TABLE.feltY + 0.0012));`);
    expect(ts).toContain(`const steps = ${d.pieces};\n`);
    expect(roughStitches().length).toBe(4 * d.stitchesASeat * d.pieces);
  });

  it("a place over a stitch or with its middle past the line is on the line, and the place beside it is not", () => {
    // MEASURED before the mend (6db6d172): the first place of the rocket's list was (0.18, 0.15) turned 90 and
    // the camera's (0.21, 0.13) turned 0; both lay over stitches of the rough tier's line.
    expect(lies("bottle_rocket", 0.18, 0.15, 90)).toBe(true);
    expect(lies("bottle_rocket", 0.185, 0.155, 90)).toBe(false);
    expect(lies("camera", 0.21, 0.13, 0)).toBe(true);
    expect(lies("camera", 0.21, 0.14, 0)).toBe(false);
    // A place of the darts' list before the mend, (0.17, 0.05) turned 0: one dart's middle was past the line.
    expect(lies("darts", 0.17, 0.05, 0)).toBe(true);
    // Between the pot's disc and the line, over no stitch: past the line by its middle alone.
    const die = shapeAt(kindOf("die"), 0.1, 0.1, 0);
    for (const p of die) expect(Math.hypot(p[0], p[1])).toBeLessThan(LINE.radius - LINE_DRAWN.rough.widthM / 2);
    expect(onTheLine(die, [0.1, 0.1])).toBe(true);
  });

  it("on T's table the search finds every order of the menu a place off the line, the boombox none", { timeout: 60_000 }, () => {
    const onT = pictureT();
    const byFloor: string[] = [];
    for (const item of Object.keys(BOUGHT)) {
      const kind = orderKind(item)!;
      const l = landingFor(onT, kind, serveCarry(kind));
      if (l.on !== "felt") { byFloor.push(item); continue; }
      expect(onTheLine(shapeAt(kind, l.at[0], l.at[1], l.yaw), l.at as Flat), item).toBe(false);
      expect(l.room, item).toBeGreaterThanOrEqual(LANDING.clearLeastM);
    }
    expect(byFloor).toEqual(["boombox"]);
  });

  it("the bottle rocket has a place on T's felt, on the last grid", () => {
    const kind = orderKind("bottle_rocket")!;
    const l = landingFor(pictureT(), kind, serveCarry(kind));
    expect(l.on).toBe("felt");
    expect([Number(l.at[0].toFixed(4)), Number(l.at[1].toFixed(4))]).toEqual([0.185, 0.155]);
    expect(l.yaw).toBeCloseTo(turned(90), 9);
    expect(l.room).toBeGreaterThanOrEqual(LANDING.clearLeastM);
    // Not a place of the 1 cm grid: that grid holds none for it.
    expect(Math.abs((l.at[0] / LANDING.fineGridM) % 1 - 0.5)).toBeLessThan(1e-6);
    expect(LANDING.lastGridM).toBeLessThan(LANDING.fineGridM);
  });
});
