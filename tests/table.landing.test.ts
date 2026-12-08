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
import { hyp2 } from "../src/scenes/table/hyp";
import { qTurn, qUnit } from "../src/scenes/table/kinds";
import { LANDING, arcOver, blockersOf, footprintInto, footprintOf, gapBetween, hullOf, keptFoot, landingFor, landingQ } from "../src/scenes/table/landing";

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

// The outline of a thing on the felt, to the last bit (the lead's B2278, 5: the warm pass's makers, row first;
// tests/table.steady-alloc.test.ts, the fourth row, counts what footprintOf makes). What is held here is that
// the numbers do not move: for every kind, in 40 turns each (lying, standing, tipped, and turns not of length
// one), footprintOf gives the hull of the eight corners turned by kinds.ts's qTurn, number for number, and a
// round thing standing gives the round outline exactly when qTurn's way up says so.
describe("a thing's outline is the hull of its eight corners turned by qTurn, to the last bit", () => {
  const things = pictureT();
  let seed = 20261207;
  const next = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const turns: [number, number, number, number][] = [[0, 0, 0, 1], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0.7071067811865476, 0, 0.7071067811865476], [0.7071067811865476, 0, 0, 0.7071067811865476], [0, 0, 0.7071067811865476, 0.7071067811865476], [0.5, 0.5, 0.5, 0.5]];
  while (turns.length < 32) {
    const yaw = next() * Math.PI * 2;
    turns.push([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]);
  }
  while (turns.length < 40) turns.push([next() * 2 - 1, next() * 2 - 1, next() * 2 - 1, next() * 2 - 1]);

  it("for every kind in 40 turns", () => {
    let boxes = 0;
    let rounds = 0;
    for (const kindName of Object.keys(KINDS)) {
      const kind = kindOf(kindName);
      for (const turn of turns) {
        const at: Flat = [next() * 0.8 - 0.4, next() * 0.8 - 0.4];
        const t = makeThing({ ...things, list: [], made: {} } as ThingsSlice, kindName, [at[0], TABLE.feltY + kind.size[1] / 2, at[1]], { q: turn });
        const q = qUnit(t.q);
        const up = qTurn(q, [0, 1, 0]);
        const got = footprintOf(t);
        if (kind.shape === "disc" && Math.abs(up[1]) > 0.99) {
          rounds++;
          expect(got.length, `${kindName} standing, turn ${turn.join(", ")}: the round outline's corners`).toBe(LANDING.roundSides);
          continue;
        }
        boxes++;
        const [w, h, d] = kind.size;
        const corners: Flat[] = [];
        for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
          const c = qTurn(q, [sx * w, sy * h, sz * d]);
          corners.push([t.p[0] + c[0], t.p[2] + c[2]]);
        }
        const want = hullOf(corners);
        expect(got.length, `${kindName}, turn ${turn.join(", ")}: corners of the outline`).toBe(want.length);
        for (let i = 0; i < want.length; i++) {
          expect(Object.is(got[i]![0], want[i]![0]) && Object.is(got[i]![1], want[i]![1]), `${kindName}, turn ${turn.join(", ")}, corner ${i}: ${got[i]} against ${want[i]}`).toBe(true);
        }
      }
    }
    console.log(`MEASURED ${Object.keys(KINDS).length} kinds in ${turns.length} turns each: ${boxes} outlines read corner by corner against qTurn's, ${rounds} round ones by their count of corners.`);
    expect(boxes, "outlines read corner by corner").toBeGreaterThan(Object.keys(KINDS).length * 8);
    expect(rounds, "round outlines met").toBeGreaterThan(0);
  });
});

// The outline written into lists the caller keeps, footprintInto (the lead's B2402: the set-up under
// warmFreePlace, the next maker by the page's built bundle; tests/table.steady-alloc.test.ts, the ninth row,
// counts the askings of footprintOf in lack). What is held here is that no outline moves and none is spoiled:
// for every kind in the same 40 turns, footprintInto gives the same count of corners and the same numbers in
// the same order as footprintOf, by Object.is; it gives back the kept list and writes over the outline it
// gave before; and footprintOf asked after it, or after an asking that failed, still gives a list of its own
// and leaves the kept lists as they were.
describe("a thing's outline written into kept lists is footprintOf's, to the last bit", () => {
  const things = pictureT();
  let seed = 20261208;
  const next = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const turns: [number, number, number, number][] = [[0, 0, 0, 1], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0.7071067811865476, 0, 0.7071067811865476], [0.7071067811865476, 0, 0, 0.7071067811865476], [0, 0, 0.7071067811865476, 0.7071067811865476], [0.5, 0.5, 0.5, 0.5]];
  while (turns.length < 32) {
    const yaw = next() * Math.PI * 2;
    turns.push([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]);
  }
  while (turns.length < 40) turns.push([next() * 2 - 1, next() * 2 - 1, next() * 2 - 1, next() * 2 - 1]);
  const thingAt = (kindName: string, turn: [number, number, number, number]) => {
    const at: Flat = [next() * 0.8 - 0.4, next() * 0.8 - 0.4];
    return makeThing({ ...things, list: [], made: {} } as ThingsSlice, kindName, [at[0], TABLE.feltY + kindOf(kindName).size[1] / 2, at[1]], { q: turn });
  };
  const numbers = (poly: readonly Flat[]): number[] => poly.flatMap((p) => [p[0], p[1]]);
  const same = (a: readonly number[], b: readonly number[]): number => {
    if (a.length !== b.length) return -1;
    let off = 0;
    for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) off++;
    return off;
  };

  it("for every kind in 40 turns: the same numbers in the same order, in the one kept list", () => {
    const kept = keptFoot();
    let read = 0;
    let rounds = 0;
    let offBy = 0;
    for (const kindName of Object.keys(KINDS)) {
      for (const turn of turns) {
        const t = thingAt(kindName, turn);
        const want = numbers(footprintOf(t));
        const got = footprintInto(t, kept);
        expect(got, `${kindName}, turn ${turn.join(", ")}: the list given back is the kept one`).toBe(kept.out);
        const off = same(numbers(got), want);
        expect(off, `${kindName}, turn ${turn.join(", ")}: numbers off by any bit (-1: another count of corners)`).toBe(0);
        if (off !== 0) offBy++;
        if (got.length === LANDING.roundSides && kindOf(kindName).shape === "disc") rounds++;
        read++;
      }
    }
    console.log(`MEASURED ${Object.keys(KINDS).length} kinds in ${turns.length} turns each: ${read} outlines written into one set of kept lists and read number by number against footprintOf's, ${offBy} off by any bit; ${rounds} of them round.`);
    expect(read, "outlines read").toBe(Object.keys(KINDS).length * turns.length);
    expect(rounds, "round outlines met").toBeGreaterThan(0);
  });

  it("the next asking writes over the outline given before; footprintOf asked after it gives a list of its own and writes nothing into the kept lists", () => {
    const kept = keptFoot();
    const names = Object.keys(KINDS);
    let read = 0;
    for (let i = 0; i < names.length; i++) {
      const a = thingAt(names[i]!, turns[i % turns.length]!);
      const b = thingAt(names[(i + 1) % names.length]!, turns[(i + 7) % turns.length]!);
      const first = footprintInto(a, kept);
      const firstNumbers = numbers(first);
      // footprintOf asked next: its own list, and the kept lists as they were.
      const own = footprintOf(b);
      expect(own, `${names[i]}: footprintOf's list after footprintInto is not the kept one`).not.toBe(kept.out);
      for (const p of own) expect(kept.pts.includes(p), `${names[i]}: a corner of footprintOf's list is a kept one`).toBe(false);
      expect(same(numbers(kept.out), firstNumbers), `${names[i]}: the kept outline after footprintOf was asked of another thing`).toBe(0);
      // And asked twice more: a list of its own each time.
      expect(footprintOf(b), `${names[i]}: footprintOf's second list`).not.toBe(own);
      // The next asking with the kept lists writes over the first.
      const second = footprintInto(b, kept);
      expect(second, `${names[i]}: the second asking gives back the same kept list`).toBe(first);
      expect(same(numbers(second), numbers(own)), `${names[i]}: the second outline against footprintOf's`).toBe(0);
      read++;
    }
    expect(read, "pairs read").toBe(names.length);
  });

  it("an asking that fails takes the kept lists with it: footprintOf asked next writes nothing into them", () => {
    const kept = keptFoot();
    const t = thingAt("lighter", turns[9]!);
    const before = numbers(footprintInto(t, kept));
    const unknown = { ...t, kind: "no such kind" };
    expect(() => footprintInto(unknown, kept), "a thing of no kind").toThrow();
    const other = thingAt("whiskey_bottle", turns[4]!);
    const own = footprintOf(other);
    expect(own, "footprintOf's list after the failed asking is not the kept one").not.toBe(kept.out);
    for (const p of own) expect(kept.pts.includes(p), "a corner of footprintOf's list is a kept one").toBe(false);
    expect(same(numbers(kept.out), before), "the kept outline after the failed asking and footprintOf").toBe(0);
  });
});

// The gap between two outlines, gapBetween, against its steps written out here as they stood on 71b1dae5: a
// corner of one inside the other gives 0, two edges that cross give 0, else the least way from a corner of one
// to an edge of the other, asked of segDist, which asked hyp2 (the lead's B2449, 2; tests/table.steady-alloc
// .test.ts, the tenth row, counts the askings of segDist in gapBetween). What is held here is that no gap
// moves by a bit: outlines apart, touching, crossing and one inside the other, outlines with a corner twice
// and with an edge of no length, lists of one and two points, an empty list, and numbers without end or not
// numbers at all among the corners.
describe("gapBetween gives the gap its written-out steps give, to the last bit", () => {
  const cross = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const segDist = (p: Flat, a: Flat, b: Flat): number => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len2 = dx * dx + dz * dz;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2)) : 0;
    return hyp2(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
  };
  const inside = (p: Flat, poly: Flat[]): boolean => {
    let sign = 0;
    for (let i = 0; i < poly.length; i++) {
      const c = cross(poly[i]!, poly[(i + 1) % poly.length]!, p);
      if (c === 0) continue;
      if (sign === 0) sign = Math.sign(c);
      else if (Math.sign(c) !== sign) return false;
    }
    return true;
  };
  const written = (a: Flat[], b: Flat[]): number => {
    if (a.length === 0 || b.length === 0) return Infinity;
    if (inside(a[0]!, b) || inside(b[0]!, a)) return 0;
    let least = Infinity;
    for (let i = 0; i < a.length; i++) {
      const a0 = a[i]!;
      const a1 = a[(i + 1) % a.length]!;
      for (let j = 0; j < b.length; j++) {
        const b0 = b[j]!;
        const b1 = b[(j + 1) % b.length]!;
        if (cross(a0, a1, b0) * cross(a0, a1, b1) < 0 && cross(b0, b1, a0) * cross(b0, b1, a1) < 0) return 0;
        const d = segDist(a0, b0, b1);
        if (d < least) least = d;
        const e = segDist(b0, a0, a1);
        if (e < least) least = e;
      }
    }
    return least;
  };

  it("for 60,000 drawn pairs of outlines", () => {
    let seed = 91207;
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const PAIRS = 60_000;
    const SIZES = [0, 1, 2, 3, 4, 4, 4, 5, 8, 8, 12, 24];
    const ODD = [Infinity, -Infinity, NaN, 0, -0];
    /** A drawn outline about (cx, cz): a hull of drawn points, or the points as drawn (not an outline at all), a corner twice, an edge of no length. */
    const drawn = (cx: number, cz: number, wide: number): Flat[] => {
      const n = SIZES[Math.floor(next() * SIZES.length)]!;
      const pts: Flat[] = [];
      for (let i = 0; i < n; i++) pts.push([cx + (next() - 0.5) * wide, cz + (next() - 0.5) * wide]);
      const way = next();
      let poly = way < 0.7 ? hullOf(pts) : pts;
      if (way >= 0.6 && way < 0.7 && poly.length > 0) poly = [...poly, poly[Math.floor(next() * poly.length)]!];
      if (way >= 0.5 && way < 0.6 && poly.length > 0) {
        const at = Math.floor(next() * poly.length);
        poly = [...poly.slice(0, at), [poly[at]![0], poly[at]![1]], ...poly.slice(at)];
      }
      return poly;
    };
    let read = 0;
    let zero = 0;
    let apart = 0;
    let endless = 0;
    let notNumbers = 0;
    let withOdd = 0;
    const off: string[] = [];
    for (let k = 0; k < PAIRS; k++) {
      const wide = 0.02 + next() * 0.3;
      const a = drawn(0, 0, wide);
      // The second one: about the first's middle, beside it, or far from it; now and then the first itself, or shifted by one of its own widths.
      const far = next();
      const reach = far < 0.4 ? wide * 0.6 : far < 0.8 ? wide * 1.5 : 2;
      let b = far > 0.98 ? a : far > 0.96 ? a.map((p): Flat => [p[0] + wide, p[1]]) : drawn((next() - 0.5) * reach * 2, (next() - 0.5) * reach * 2, 0.02 + next() * 0.3);
      if (k % 50 === 49) {
        // A number without end, a NaN or a zero put in place of one number of one corner.
        const which = next() < 0.5 && a.length > 0 ? a : b;
        if (which.length > 0) {
          const copy = which.map((p): Flat => [p[0], p[1]]);
          copy[Math.floor(next() * copy.length)]![next() < 0.5 ? 0 : 1] = ODD[Math.floor(next() * ODD.length)]!;
          if (which === a && a !== b) { const got = gapBetween(copy, b); const want = written(copy, b); if (!Object.is(got, want)) off.push(`pair ${k} (odd in the first): ${got} against ${want}`); }
          else { b = copy; }
          withOdd++;
        }
      }
      const got = gapBetween(a, b);
      const want = written(a, b);
      if (!Object.is(got, want) && off.length < 20) off.push(`pair ${k}: ${a.length} and ${b.length} corners, ${got} against ${want}`);
      if (want === 0) zero++;
      else if (want === Infinity) endless++;
      else if (want !== want) notNumbers++;
      else apart++;
      // And the other way about: the same gap is asked with the two changed over all through the table's code.
      const gotBack = gapBetween(b, a);
      const wantBack = written(b, a);
      if (!Object.is(gotBack, wantBack) && off.length < 20) off.push(`pair ${k}, changed over: ${gotBack} against ${wantBack}`);
      read += 2;
    }
    console.log(`MEASURED ${PAIRS} drawn pairs of outlines, each asked both ways about: ${read} gaps read against the steps written out, ${off.length} off by any bit; ${zero} of the first askings 0 (touching, crossing, one in the other), ${apart} apart, ${endless} without end, ${notNumbers} not a number; ${withOdd} pairs with a number without end, a NaN or a zero put in.`);
    expect(off, "gaps off by any bit").toEqual([]);
    expect(read, "gaps read").toBe(PAIRS * 2);
    expect(zero, "pairs that touch, cross or lie in one another").toBeGreaterThan(PAIRS / 20);
    expect(apart, "pairs apart").toBeGreaterThan(PAIRS / 4);
    expect(endless, "pairs with an empty list or a gap without end").toBeGreaterThan(0);
    expect(withOdd, "pairs with an odd number put in").toBeGreaterThan(PAIRS / 100);
  });

  it("for every pair of kinds standing and lying at drawn places: the things' own outlines", () => {
    const things = pictureT();
    let seed = 81207;
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const names = Object.keys(KINDS);
    let read = 0;
    let zero = 0;
    const off: string[] = [];
    for (const one of names) for (const two of names) for (let k = 0; k < 6; k++) {
      const yawA = next() * Math.PI * 2;
      const yawB = next() * Math.PI * 2;
      const far = k < 2 ? 0.03 : k < 4 ? 0.12 : 0.5;
      const a = outlineAt(things, one, [0, 0], yawA);
      const b = outlineAt(things, two, [(next() - 0.5) * far * 2, (next() - 0.5) * far * 2], yawB);
      const got = gapBetween(a, b);
      const want = written(a, b);
      if (!Object.is(got, want) && off.length < 20) off.push(`${one} and ${two}, read ${k}: ${got} against ${want}`);
      if (want === 0) zero++;
      read++;
    }
    console.log(`MEASURED ${names.length} kinds by ${names.length} kinds, 6 places each: ${read} gaps between things' outlines read against the steps written out, ${off.length} off by any bit; ${zero} of them 0.`);
    expect(off, "gaps off by any bit").toEqual([]);
    expect(read, "gaps read").toBe(names.length * names.length * 6);
    expect(zero, "pairs that touch or overlap").toBeGreaterThan(read / 20);
    expect(read - zero, "pairs apart").toBeGreaterThan(read / 4);
  });
});

// The outline around a set of points, hullOf, against its steps written out here as they stood on 22b60e6c:
// the points copied and put in order by the engine's own sort (by x, then by z), the lower half and the upper
// half walked, the two joined (the lead's B2341, 5: "then the pass's largest maker"; tests/table.steady-alloc
// .test.ts, the sixth row, reads what hullOf makes). What is held here is that no outline moves: the same
// points, the very same ones, in the same order, for sets with points twice, points in a line and points on a
// grid, and for the sizes the warm pass hands it (8, 24, 28, 32 and 128 points). Sets with a NaN are not read:
// no order of such a set is one order.
describe("hullOf gives the outline its written-out steps give: the same points in the same order", () => {
  const cross = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const written = (points: Flat[]): Flat[] => {
    const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const lower: Flat[] = [];
    for (const q of p) {
      while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, q) <= 0) lower.pop();
      lower.push(q);
    }
    const upper: Flat[] = [];
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i]!;
      while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, q) <= 0) upper.pop();
      upper.push(q);
    }
    lower.pop();
    upper.pop();
    return lower.concat(upper);
  };

  it("for 20,000 drawn sets of 0 to 128 points", () => {
    let seed = 71207;
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const SETS = 20_000;
    const SIZES = [0, 1, 2, 3, 4, 5, 8, 8, 8, 13, 24, 28, 32, 64, 128];
    let read = 0;
    let corners = 0;
    let most = 0;
    const off: string[] = [];
    for (let k = 0; k < SETS; k++) {
      const n = SIZES[Math.floor(next() * SIZES.length)]!;
      const way = k % 5; // 0 any place on the felt, 1 a grid of 5 by 5 (points twice and in lines), 2 one line, 3 round outlines side by side, 4 some of the points handed in twice
      const points: Flat[] = [];
      for (let i = 0; i < n; i++) {
        if (way === 0) points.push([next() * 1.2 - 0.6, next() * 1.2 - 0.6]);
        else if (way === 1) points.push([Math.floor(next() * 5) * 0.05, Math.floor(next() * 5) * 0.05]);
        else if (way === 2) points.push([Math.floor(next() * 9) * 0.01, 0.25]);
        else if (way === 3) {
          const c = Math.floor(i / LANDING.roundSides);
          const a = ((i % LANDING.roundSides) / LANDING.roundSides) * Math.PI * 2;
          points.push([c * 0.03 + 0.02 * Math.cos(a), 0.02 * Math.sin(a)]);
        } else if (i > 0 && next() < 0.3) points.push(points[Math.floor(next() * i)]!);
        else points.push([next() * 0.4 - 0.2, next() * 0.4 - 0.2]);
      }
      const before = [...points];
      const want = written(points);
      const got = hullOf(points);
      read++;
      corners += want.length;
      most = Math.max(most, want.length);
      const same = got.length === want.length && got.every((q, i) => q === want[i]) && points.length === before.length && points.every((q, i) => q === before[i]) && got !== points;
      if (!same && off.length < 5) off.push(`set ${k} (${n} points, way ${way}): ${got.length} corners against ${want.length}`);
    }
    console.log(`MEASURED hullOf against its written-out steps: ${read.toLocaleString("en-US")} sets of 0 to 128 points, ${corners.toLocaleString("en-US")} corners (the most in one outline ${most}), ${off.length} sets not the same points in the same order; the list handed in is left as it was and is not the list given back`);
    expect(read).toBe(SETS);
    expect(most, "the most corners in one outline (the sets are not all small)").toBeGreaterThan(16);
    expect(off, "sets whose outline is not the same points in the same order (the first five)").toEqual([]);
  });

  it("an outline given once is not changed by the next asking", () => {
    const a = hullOf([[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1], [0.05, 0.05]]);
    const kept = a.map((q) => q);
    const b = hullOf([[1, 1], [1.2, 1], [1.2, 1.3], [1, 1.3], [1.1, 1.1], [1.1, 1.2], [1.05, 1.05]]);
    expect(a.length).toBe(4);
    expect(b.length).toBe(4);
    expect(a.every((q, i) => q === kept[i]), "the first outline's points after the second asking").toBe(true);
    expect(a).not.toBe(b);
  });
});
