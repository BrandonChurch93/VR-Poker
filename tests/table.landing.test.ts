// Where a thing Sal sends across the table comes to rest (ruling B357; src/scenes/table/landing.ts).
// The rule under test: the whole footprint, a rectangle in its best turn or a circle, lies inside the dashed
// reach line and on the felt, clear of both resting hands, every thing on the felt, each seat's five card
// places and the pot's disc; the last stretch it slides is clear; what has no such place goes by the floor.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ThingsSlice, type Vec3 } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { KINDS, SIDE_TABLE, TABLE, insideReach, kindOf, makeThing, serveStart, setPictureT, type Flat, type Kind } from "../src/scenes/table";
import { holdPointOf } from "../src/scenes/table/cards";
import { LANDING, arcOver, blockersOf, footprintOf, gapBetween, landingFor, landingQ } from "../src/scenes/table/landing";

const pictureT = (): ThingsSlice => {
  const world = emptyWorld(config, config.seed);
  setPictureT(world.things);
  return world.things;
};
const sal: Vec3 = holdPointOf("Sal");
const made = (shape: Kind["shape"], w: number, h: number, d: number): Kind => ({ ...kindOf("lighter"), shape, size: [w, h, d] });
/** The footprint of a kind standing at a landing: a thing of that kind made in a copy of the list. */
const outlineAt = (things: ThingsSlice, kindName: string, at: Flat, yaw: number): Flat[] => {
  const t = makeThing({ ...things, list: [], made: {} } as ThingsSlice, kindName, [at[0], TABLE.feltY + kindOf(kindName).size[1] / 2, at[1]], { q: landingQ(yaw) });
  return footprintOf(t);
};

describe("where a thing sent across the table lands", () => {
  const things = pictureT();

  it.each(["lighter", "glass", "whiskey_bottle", "beer_bottle", "die", "peanut_bowl", "dart"])("a %s lands on the felt, inside the reach line, clear of everything", (kindName) => {
    const l = landingFor(things.list, kindOf(kindName), sal);
    expect(l.on).toBe("felt");
    const outline = outlineAt(things, kindName, l.at, l.yaw);
    for (const p of outline) {
      expect(insideReach(p), `${kindName}: a corner outside the reach line`).toBe(true);
      expect(Math.hypot(p[0], p[1])).toBeLessThanOrEqual(TABLE.feltRadius - LANDING.clearM + 1e-9);
    }
    // Clear of every blocker, the two resting hands among them, by the stated gap.
    const blockers = blockersOf(things.list, true);
    expect(blockers.some((b) => b.what === "the right hand at rest")).toBe(true);
    expect(blockers.some((b) => b.what === "the pot's disc")).toBe(true);
    expect(blockers.filter((b) => b.what.includes("card place")).length).toBe(20);
    let least = Infinity;
    for (const b of blockers) least = Math.min(least, gapBetween(outline, b.poly));
    expect(least).toBeGreaterThanOrEqual(LANDING.clearM - 1e-9);
    expect(least).toBeCloseTo(l.gap, 6);
    for (const p of outline) expect(TABLE.feltRadius - Math.hypot(p[0], p[1])).toBeGreaterThanOrEqual(l.room - 1e-9);
    // The stretch it slides at the end is short, and clear of every thing (the hands may be anywhere by then).
    expect(Math.hypot(l.at[0] - l.down[0], l.at[1] - l.down[1])).toBeLessThanOrEqual(0.07 + 1e-9);
    const mid: Flat = [(l.at[0] + l.down[0]) / 2, (l.at[1] + l.down[1]) / 2];
    for (const at of [l.down, mid]) {
      const o = outlineAt(things, kindName, at, l.yaw);
      for (const b of blockersOf(things.list, false)) expect(gapBetween(o, b.poly), `${kindName} against ${b.what} on its last stretch`).toBeGreaterThanOrEqual(LANDING.clearM - 1e-9);
    }
    // The arc lifts it over what lies between, and no more than the most allowed.
    expect(l.arc).toBeGreaterThan(0);
    expect(l.arc).toBeLessThanOrEqual(LANDING.arcMostM);
    expect(l.arc).toBe(arcOver(things.list, kindOf(kindName), sal, l.down, undefined, l.yaw));
    // The room it has is the least of the three gaps, and it is the gap wanted or more.
    expect(l.room).toBeLessThanOrEqual(l.gap + 1e-12);
    expect(l.room).toBeGreaterThanOrEqual(LANDING.clearM);
  });

  it("a thing with no place as clear as wanted takes a tighter one before it goes by the floor", () => {
    // The shop's camera (kinds.ts): 0.12 by 0.134 m. MEASURED: 2.8 mm from the whiskey bottle.
    const camera = made("box", 0.12, 0.095, 0.134);
    const l = landingFor(things.list, camera, sal);
    expect(l.on).toBe("felt");
    expect(l.room).toBeGreaterThanOrEqual(LANDING.clearLeastM);
    expect(l.room).toBeLessThan(LANDING.clearM);
    expect(LANDING.clearLeastM).toBeLessThan(LANDING.clearM);
  });

  it("the finer grid is used where it lowers the arc, and never raises it", () => {
    // MEASURED from where Sal serves (bought.ts, serveStart), with the arc measured against the outlines
    // themselves (ruling B368's commit; a round bound before it gave 0.345 m and 0.19 m): the camera has
    // 2.3 mm of room at the 2 cm grid's place and 7.4 mm at the 1 cm grid's, and neither way passes over
    // anything, so each arc is the plain arc of its length (0.089 m, 0.090 m) and the roomier place is taken
    // (ruling B361, 2).
    const camera = kindOf("camera");
    const from = serveStart(camera);
    const l = landingFor(things.list, camera, from);
    expect(l.on).toBe("felt");
    expect(l.arc).toBeLessThan(0.2);
    expect(l.room).toBeGreaterThan(0.007);
    // The place is on the fine grid and not on the coarse one.
    const onGrid = (v: number, g: number) => Math.abs(v / g - Math.round(v / g)) < 1e-6;
    expect(onGrid(l.at[0], LANDING.fineGridM) && onGrid(l.at[1], LANDING.fineGridM)).toBe(true);
    expect(onGrid(l.at[0], LANDING.gridM) && onGrid(l.at[1], LANDING.gridM)).toBe(false);
    expect(LANDING.fineGridM).toBeLessThan(LANDING.gridM);
  });

  it("a stick 0.32 m long has a place on the felt and one 0.33 m long has none", () => {
    // The bottle rocket (ruling B361, 3: 0.28 m, on the felt). MEASURED again with the arc measured against
    // the outlines themselves: 0.29 to 0.32 m, turned away before for an arc the round bound made too high,
    // have a place.
    const from = serveStart(made("box", 0.28, 0.04, 0.04));
    expect(landingFor(things.list, made("box", 0.28, 0.04, 0.04), from).on).toBe("felt");
    expect(landingFor(things.list, made("box", 0.32, 0.04, 0.04), from).on).toBe("felt");
    expect(landingFor(things.list, made("box", 0.33, 0.04, 0.04), from).on).toBe("floor");
  });

  it("the same table gives the same place twice", () => {
    for (const kindName of ["lighter", "glass", "die"]) expect(landingFor(things.list, kindOf(kindName), sal)).toEqual(landingFor(pictureT().list, kindOf(kindName), sal));
  });

  it("a box is tried in its turns: a long thin box finds a place a circle around it does not", () => {
    const long = made("box", 0.2, 0.02, 0.03);
    const round = made("disc", Math.hypot(0.2, 0.03), 0.02, Math.hypot(0.2, 0.03));
    expect(landingFor(things.list, long, sal).on).toBe("felt");
    expect(landingFor(things.list, round, sal).on).toBe("floor");
  });

  it("the second thing of one order is given a place clear of the first", () => {
    const die = kindOf("die");
    const first = landingFor(things.list, die, sal);
    const firstOutline = outlineAt(things, "die", first.at, first.yaw);
    const second = landingFor(things.list, die, sal, [firstOutline]);
    expect(second.on).toBe("felt");
    expect(gapBetween(firstOutline, outlineAt(things, "die", second.at, second.yaw))).toBeGreaterThanOrEqual(LANDING.clearM - 1e-9);
  });

  it("a thing too wide for any clear place on the felt goes by the floor, between the chair and the side table", () => {
    const wide = made("box", 0.45, 0.25, 0.12);
    const l = landingFor(things.list, wide, sal);
    expect(l.on).toBe("floor");
    // Laid with its length along the strip of boards, its width inside the strip.
    expect(l.yaw).toBeCloseTo(Math.PI / 2, 9);
    expect(l.at[0] - 0.12 / 2).toBeGreaterThan(LANDING.chairSideX);
    expect(l.at[0] + 0.12 / 2).toBeLessThan(SIDE_TABLE.x0);
    expect(l.gap).toBeGreaterThan(0);
    expect(Math.hypot(l.at[0], l.at[1])).toBeGreaterThan(TABLE.radius);
  });

  it("a felt with no clear place left sends even a glass by the floor", () => {
    const full = pictureT();
    // Fill the reach with glasses on a close grid, wherever one does not already stand in a thing.
    for (let z = -0.04; z <= 0.5; z += 0.09) for (let x = -0.5; x <= 0.5; x += 0.09) {
      if (Math.hypot(x, z) < TABLE.feltRadius - 0.05) makeThing(full, "glass", [x, TABLE.feltY + KINDS.glass.size[1] / 2, z]);
    }
    expect(landingFor(full.list, kindOf("glass"), sal).on).toBe("floor");
  });

  it("the hand boxes hold the hands' own rest pose", () => {
    for (const side of ["left", "right"] as const) {
      const wrist = restPose(side, config).p;
      const h = LANDING.handBox;
      expect(Math.abs(wrist[0])).toBeGreaterThan(h.x0);
      expect(Math.abs(wrist[0])).toBeLessThan(h.x1);
      expect(wrist[2]).toBeGreaterThan(h.z0);
      expect(wrist[2]).toBeLessThan(h.z1);
    }
  });
});
