// What the table promises of every thing Sal serves (rulings B367, 3 and B368). The shop gave up its 18
// fixed places when the landing place became the table's; the promises its tests of them measured are
// held here, against the table's own `orderLandings` and `serveWayOf`:
//   1. a landed thing is clear of every other thing at rest;
//   2. no landing place is under a hand at rest;
//   3. the way from Sal's edge to the landing place goes through no thing;
// and B368's: Sal's hand is on the thing the whole carried part (his left hand to a place on the player's
// right, his right to one on the player's left, the come-down within the palm's reach of that shoulder as
// he leans), and the last stretch is a push his fingertips reach to its end. No hand is drawn by the table.
//
//
// ONE ORDER IS ONE GROUP (ruling B380, 3): two dice, three darts. One arm carries them in one carry and
// sets them down side by side. For the choice of a place the order is one outline (`orderKind`). Held here:
// from the tick they are made to the tick they rest no two things of an order overlap; at rest they are
// separate loose things 5 mm or more apart, in one turn (the darts parallel, the dice likewise).
// A TRIAL (the lead's B4880 (3), Dec 9, 2026), where an order of darts is laid head to tail: the darts' rows
// are written anew, for the darts alone. Their turn: the first and the third in one turn, the second half a
// turn from them. Apart: 1.0 mm or more between the darts as the shop draws them, rough and film, read as
// tests/table.dartflights.test.ts reads them, in place of 5 mm between boxes that do not hold the flights.
// The dice's rows are word for word as they were.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import {
  BOUGHT, LANDING, SAL_REACH, SERVE, TABLE, blockersOf, boughtIds, footprintOf, gapBetween, hasKind, insideReach, isFree, kindOf, landingFor, landingQ, layAt, makeThing,
  memberStep, orderChoice, orderKind, orderLandings, serveCarry, servePalm, servePlacesOf, servePoseAt, serveSide, serveStart, serveWayOf, shapeAt, system, type Flat, type Landing,
} from "../src/scenes/table";
import { startNight } from "../src/capture/worldtake";
import { buildShopScene } from "../src/shop/draw3d";
import { apart, closed, ctx as drawCtx, frame, makeStage, seenFromAbove } from "./table.asdrawn.helpers";
import salPlaces from "../src/scenes/sal/built/places.json";

const clock = clockNumbers();
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const ITEMS = Object.keys(BOUGHT);

/** T's table at the start of a night, with a shop written by hand as the shop's engine writes it. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; } };
  const slide = (uid: string, item: string) => { world.shop.serve = { uid, item, phase: "sliding", since: tick - 1 }; };
  return { world, ctx, step, slide, tick: () => tick };
};
/** A table in the middle of a later night, played by the whole game: stacks in the pot, cards dealt, men's piles changed. */
const played = (): World => {
  const n = startNight({ preset: "night.later", script: [] });
  n.engine.step(240);
  return n.engine.world;
};
const upright = (t: Thing): boolean => Math.abs(t.q[0]) < 1e-9 && Math.abs(t.q[2]) < 1e-9;
const topOf = (t: Thing): number => {
  const k = kindOf(t.kind);
  return t.p[1] + (upright(t) ? k.size[1] : Math.max(k.size[0], k.size[1], k.size[2])) / 2;
};
const standing = (kindName: string, l: Landing): Thing => ({
  id: "standing", kind: kindName, p: [l.at[0], (l.on === "felt" ? TABLE.feltY : 0) + kindOf(kindName).size[1] / 2, l.at[1]], q: landingQ(l.yaw),
  v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, owner: "You", where: l.on === "felt" ? "table" : "floor", data: {},
});
const onTable = (world: World) => world.things.list.filter((t) => t && hasKind(t.kind) && t.where === "table" && t.heldBy === null);
const handBoxes = (): Flat[][] => {
  const h = LANDING.handBox;
  return [1, -1].map((s) => [[s * h.x0, h.z0], [s * h.x1, h.z0], [s * h.x1, h.z1], [s * h.x0, h.z1]] as Flat[]);
};
const shoulder = (side: 1 | -1): Vec3 => (side === 1 ? SAL_REACH.shoulder.left : SAL_REACH.shoulder.right);
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const TABLES: [string, () => World][] = [["T's table at the start of a night", () => night().world], ["a table in the middle of a later night", played]];

describe.each(TABLES)("the landing places on %s", (_name, make) => {
  const world = make();
  const others = onTable(world).map((t) => ({ id: t.id, poly: footprintOf(t) }));

  it("has things on the felt to keep clear of", () => {
    expect(others.length).toBeGreaterThan(20);
  });

  it.each(ITEMS)("%s: each landed thing is clear of every other thing at rest and of the others of its order (promise 1)", (item) => {
    const kindName = BOUGHT[item].kind;
    const landings = orderLandings(world.things.list, item);
    expect(landings.length).toBe(BOUGHT[item].count);
    const outlines = landings.map((l) => footprintOf(standing(kindName, l)));
    landings.forEach((l, i) => {
      if (l.on !== "felt") return;
      for (const p of outlines[i]) expect(insideReach(p), `${item} ${i + 1} on the felt`).toBe(true);
      for (const o of others) expect(gapBetween(outlines[i], o.poly), `${item} ${i + 1} against ${o.id}`).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
      for (let j = 0; j < i; j++) if (landings[j].on === "felt") expect(gapBetween(outlines[i], outlines[j]), `${item} ${i + 1} against ${j + 1}`).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
    });
  });

  // This measures the outcome. MEASURED: it still passes with the hands' boxes taken out of the search,
  // because on these tables the roomiest places lie nearer Sal than the hands (his reach, the player's own
  // cards and things). What fails when the boxes are taken out: the last test of this file (a felt with room
  // left only under a resting hand), tests/table.landing.test.ts ("clear of every blocker, the two resting
  // hands among them"), and tests/table.serve.places.test.ts, which measures every place of every list.
  it.each(ITEMS)("%s: no landing place, and no last stretch to one, is under a hand at rest (promise 2)", (item) => {
    const kindName = BOUGHT[item].kind;
    for (const l of orderLandings(world.things.list, item)) {
      if (l.on !== "felt") continue;
      for (const at of [l.at, l.down]) {
        const outline = footprintOf(standing(kindName, { ...l, at }));
        for (const hand of handBoxes()) expect(gapBetween(outline, hand), `${item} at ${at}`).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
      }
    }
  });

  it.each(ITEMS)("%s: one hand, on the side of its place, carries the whole order; the come-down is within his palm's reach, and his fingertips reach it at rest (B368; B380, 3)", (item) => {
    // The order is one outline: the thing itself, or the box around the two dice or the three darts.
    const group = orderKind(item)!;
    const l = orderChoice(world.things.list, item)!.landing;
    const each = orderLandings(world.things.list, item);
    expect(each.length).toBe(BOUGHT[item].count);
    if (l.on !== "felt") return;
    const side = serveSide(l.at[0]);
    expect(side).toBe(l.at[0] < 0 ? -1 : 1);
    // The way starts on that side of him, the same place mirrored.
    const from = serveStart(group, side);
    expect(Math.sign(from[0])).toBe(side);
    expect(serveStart(group, -1)).toEqual([-serveStart(group, 1)[0], serveStart(group, 1)[1], serveStart(group, 1)[2]]);
    // The come-down lies on the line from there to the place, comeDownShortM short of it.
    const whole = Math.hypot(l.at[0] - from[0], l.at[1] - from[2]);
    const push = Math.hypot(l.at[0] - l.down[0], l.at[1] - l.down[1]);
    expect(push).toBeCloseTo(Math.min(config.table.serve.comeDownShortM, whole * 0.4), 9);
    expect(Math.hypot(l.down[0] - from[0], l.down[1] - from[2]) + push).toBeCloseTo(whole, 9);
    // His palm is on the order as it comes down, and his fingertips reach its middle.
    const palm = servePalm(group, side, l.down, l.yaw);
    expect(far(palm.at, shoulder(side))).toBeCloseTo(palm.far, 12);
    expect(palm.far, `${item}: palm`).toBeLessThanOrEqual(SAL_REACH.palmM);
    expect(palm.middle, `${item}: middle`).toBeLessThanOrEqual(SAL_REACH.fingertipM);
    // The point his palm is on is a point of the order's outline (or on it), no higher than its top.
    expect(gapBetween([[palm.at[0], palm.at[2]], [palm.at[0] + 1e-6, palm.at[2]], [palm.at[0], palm.at[2] + 1e-6]], shapeAt(group, l.down[0], l.down[1], l.yaw))).toBeLessThan(1e-6);
    expect(palm.at[1]).toBeGreaterThanOrEqual(TABLE.feltY - 1e-12);
    expect(palm.at[1]).toBeLessThanOrEqual(TABLE.feltY + group.size[1] + 1e-12);
    // Pushed to its place, that point is still within his fingertips' reach.
    const pushed: Vec3 = [palm.at[0] + l.at[0] - l.down[0], palm.at[1], palm.at[2] + l.at[1] - l.down[1]];
    expect(far(pushed, shoulder(side)), `${item}: at rest`).toBeLessThanOrEqual(SAL_REACH.fingertipM);
    // Each thing of the order: the order's own landing, stepped to its place in the row; all inside the order's outline.
    const outline = shapeAt(group, l.at[0], l.at[1], l.yaw);
    each.forEach((m, n) => {
      const step = memberStep(item, n, l.yaw);
      expect(m.at).toEqual([l.at[0] + step[0], l.at[1] + step[1]]);
      expect(m.down).toEqual([l.down[0] + step[0], l.down[1] + step[1]]);
      expect(m.yaw).toBe(l.yaw);
      expect(m.arc).toBe(l.arc);
      for (const corner of footprintOf(standing(BOUGHT[item].kind, m))) expect(gapBetween([corner, [corner[0] + 1e-7, corner[1]], [corner[0], corner[1] + 1e-7]], outline), `${item} ${n + 1} inside the order's outline`).toBeLessThan(1e-6);
    });
  });
});

describe("Sal's reach", () => {
  it("is the reach Sal's scene measured on his seated skeleton (ruling B368)", () => {
    // src/scenes/sal/built/places.json, `reach` (ruling B380, 2). Sal's scene writes the key; where the file
    // has it, the table's numbers are compared with the file itself. Where the file has no `reach` yet (this
    // branch until Sal's branch is merged), only the numbers below hold them, and the test says so.
    const reach = (salPlaces as { reach?: { leanDeg: number; shoulder: { L: number[]; R: number[] }; palmM: number; fingertipM: number } }).reach;
    if (reach) {
      expect(SAL_REACH.leanDegrees).toBe(reach.leanDeg);
      expect([...SAL_REACH.shoulder.left]).toEqual(reach.shoulder.L);
      expect([...SAL_REACH.shoulder.right]).toEqual(reach.shoulder.R);
      expect(SAL_REACH.palmM).toBe(reach.palmM);
      expect(SAL_REACH.fingertipM).toBe(reach.fingertipM);
    } else console.log("STATED: src/scenes/sal/built/places.json has no `reach` on this commit; SAL_REACH is compared with the numbers written in this test only.");
    expect(SAL_REACH.leanDegrees).toBe(25);
    expect(SAL_REACH.shoulder.left).toEqual([0.3313, 0.9484, -0.6092]);
    expect(SAL_REACH.shoulder.right).toEqual([-0.3347, 0.9478, -0.6079]);
    expect(SAL_REACH.palmM).toBe(0.6577);
    expect(SAL_REACH.fingertipM).toBe(0.7369);
    // The push is short enough that fingers on the thing at the come-down are on it at rest.
    expect(SAL_REACH.palmM + config.table.serve.comeDownShortM).toBeLessThan(SAL_REACH.fingertipM);
  });

  it("his right hand carries what lands on the player's left: with every place on the player's right taken, each order of the menu lands on the left, from his right side", () => {
    let landed = 0;
    for (const item of ITEMS) {
      const places = servePlacesOf(item);
      if (!places.some((p) => p.at[0] < 0)) continue;
      const n = night();
      n.step(2);
      places.forEach((place, k) => {
        if (place.at[0] < 0) return;
        const t = makeThing(n.world.things, "die", [0, 0, 0], { id: `in-the-way.${k}`, owner: "You" });
        layAt(n.world.things, t, place.at[0], place.at[1], landingQ(0));
      });
      n.slide("bought.1", item);
      n.step(1);
      const ways = boughtIds("bought.1", BOUGHT[item].count).map((id) => serveWayOf(n.world.things.list, n.world.things.list.find((t) => t.id === id)!)!);
      if (ways[0].byFloor) continue;
      landed++;
      for (const w of ways) {
        expect(w.side, item).toBe(-1);
        expect(w.rest[0] - memberStep(item, w.index, 2 * Math.atan2(w.q[1], w.q[3]))[0], item).toBeLessThan(0);
        expect(w.from[0], item).toBeLessThan(0);
        expect(w.down[0], item).toBeLessThan(0);
      }
    }
    // Nine of the menu, exactly (it was "ten or more" and ten landed). The tenth was the flare, at [-0.22, 0.10]
    // by an arc of 0.438 m over Vince's roll of bills, 54 mm tall: the lead's ruling B411 (5) puts that place
    // out (no arc over what it clears plus 50 mm), and with it the flare goes by the floor on this table.
    expect(landed).toBe(9);
  });

  // The reach is in the search, and the search makes the lists (src/scenes/table/serve-list.ts): so the
  // search is asked here. That every place of every list is within the reach as it stands:
  // tests/table.serve.places.test.ts.
  it("a place whose come-down his palm does not reach is not taken: with a shorter arm the search lands a thing nearer him or sends it by the floor", () => {
    const world = night().world;
    const kind = kindOf("glass");
    const now = landingFor(world.things.list, kind, serveCarry(kind));
    expect(now.on).toBe("felt");
    expect(now.at.map((v) => Number(v.toFixed(4)))).toEqual(servePlacesOf("glass")[0].at);
    const reach = SAL_REACH as { palmM: number };
    const kept = reach.palmM;
    try {
      reach.palmM = 0.6;
      const short = landingFor(world.things.list, kind, serveCarry(kind));
      if (short.on === "felt") expect(servePalm(kind, serveSide(short.at[0]), short.down, short.yaw).far).toBeLessThanOrEqual(0.6);
      expect(short.at).not.toEqual(now.at);
      reach.palmM = 0.3;
      expect(landingFor(world.things.list, kind, serveCarry(kind)).on).toBe("floor");
    } finally {
      reach.palmM = kept;
    }
  });
});

describe("the way of a served thing, tick by tick (no hand is drawn on it by the table)", () => {
  it.each(ITEMS)("%s: goes through no thing from Sal's edge to its place (promise 3), with his palm's place within reach the whole carried part", (item) => {
    const n = night();
    n.step(2);
    const others = onTable(n.world).map((t) => ({ id: t.id, poly: footprintOf(t), top: topOf(t) }));
    n.slide("bought.1", item);
    const since = n.tick() - 1;
    n.step(1);
    const made = boughtIds("bought.1", BOUGHT[item].count).map((id) => n.world.things.list.find((t) => t.id === id)!);
    expect(made.every(Boolean)).toBe(true);
    const kind = kindOf(BOUGHT[item].kind);
    const group = orderKind(item)!;
    const ways = made.map((t) => serveWayOf(n.world.things.list, t)!);
    // One order, one hand: the same side, the same ticks, the same arc, and his palm at one point in the room.
    for (const way of ways) {
      expect([way.item, way.count, way.side, way.fromTick, way.downTick, way.restTick, way.arc]).toEqual([item, made.length, ways[0].side, ways[0].fromTick, ways[0].downTick, ways[0].restTick, ways[0].arc]);
      if (way.palm) for (let a = 0; a < 3; a++) expect(way.down[a] + way.palm[a]).toBeCloseTo(ways[0].down[a] + ways[0].palm![a], 12);
    }
    expect(ways.map((w) => w.index)).toEqual(ways.map((_, i) => i));
    let ticks = 0;
    made.forEach((t, i) => {
      const way = ways[i];
      // It stops on the tick the shop's phase ends.
      expect(way.restTick).toBe(since + slideTicks);
      if (way.byFloor) {
        expect(way.side).toBe(0);
        expect(way.palm).toBeNull();
        return;
      }
      const step = memberStep(item, i, 2 * Math.atan2(way.q[1], way.q[3]));
      expect(way.side).toBe(serveSide(way.rest[0] - step[0]));
      const start = serveStart(group, way.side as 1 | -1);
      expect(way.from).toEqual([start[0] + step[0], start[1], start[2] + step[1]]);
      const sh = shoulder(way.side as 1 | -1);
      for (let tick = way.fromTick; tick <= way.restTick; tick++) {
        ticks++;
        const pose = servePoseAt(n.world.things.list, t, tick);
        const there: Thing = { ...t, p: pose.p, q: pose.q };
        const under = pose.p[1] - kind.size[1] / 2;
        const poly = footprintOf(there);
        expect(under, `${item} at tick ${tick}`).toBeGreaterThanOrEqual(TABLE.feltY - 1e-9);
        for (const o of others) {
          const gap = gapBetween(poly, o.poly);
          // Whatever its outline is over, its underside is above; on the felt it is beside everything.
          if (gap === 0) expect(under, `${item} over ${o.id} at tick ${tick}`).toBeGreaterThan(o.top);
          if (tick >= way.downTick) expect(gap, `${item} beside ${o.id} at tick ${tick}`).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
        }
        // Where his palm is on it: within the palm's reach while it is carried, within the fingertips' while it is pushed.
        const palm: Vec3 = [pose.p[0] + way.palm![0], pose.p[1] + way.palm![1], pose.p[2] + way.palm![2]];
        expect(far(palm, sh), `${item}: palm at tick ${tick}`).toBeLessThanOrEqual((tick <= way.downTick ? SAL_REACH.palmM : SAL_REACH.fingertipM) + 1e-9);
      }
    });
    if (ways.some((w) => !w.byFloor)) expect(ticks).toBeGreaterThanOrEqual(slideTicks - 1);
  });
});

describe("one order is one group: two dice, three darts (ruling B380, 3)", () => {
  const SEVERAL = ITEMS.filter((item) => BOUGHT[item].count > 1);
  const APART = 0.005;
  /** The least gap, seen from above, between any two of these things as they lie. */
  const leastBetween = (things: Thing[]): number => {
    let least = Infinity;
    for (let i = 0; i < things.length; i++) for (let j = 0; j < i; j++) least = Math.min(least, gapBetween(footprintOf(things[i]), footprintOf(things[j])));
    return least;
  };

  it("the orders of several things are the dice and the darts, and they are set down more than 5 mm apart", () => {
    expect(SEVERAL.sort()).toEqual(["darts", "dice"]);
    expect(SERVE.besideM).toBeGreaterThanOrEqual(APART);
  });

  // On the place the order takes on T's table, and on the places it takes when a thing is put by hand on
  // that one, then on the next it takes, and the next: four tables, four different places.
  // MEASURED: with three of the darts' places taken by a die each, a fourth three of darts has no place left
  // of its list and goes by the floor; so the darts are tried with none, one and two taken.
  it.each(SEVERAL.filter((item) => item !== "darts").flatMap((item) => (item === "darts" ? [0, 1, 2] : [0, 1, 2, 3]).map((taken) => [item, taken] as [string, number])))("%s with %i of its places taken: no two of them overlap on any tick from the tick they are made to rest, and at rest they are loose, 5 mm or more apart and in one turn", (item, taken) => {
    const n = night();
    n.step(2);
    const before: string[] = [];
    for (let k = 0; k < taken; k++) {
      const l = orderChoice(n.world.things.list, item)!.landing;
      expect(l.on).toBe("felt");
      before.push(`${l.at} ${l.yaw}`);
      const t = makeThing(n.world.things, "die", [0, 0, 0], { id: `in-the-way.${k}`, owner: "You" });
      layAt(n.world.things, t, l.at[0], l.at[1], landingQ(0));
    }
    const place = orderChoice(n.world.things.list, item)!.landing;
    expect(place.on).toBe("felt");
    expect(before).not.toContain(`${place.at} ${place.yaw}`);
    expect(new Set(before).size).toBe(taken);
    n.slide("bought.1", item);
    n.step(1);
    const made = boughtIds("bought.1", BOUGHT[item].count).map((id) => n.world.things.list.find((t) => t.id === id)!);
    expect(made.every(Boolean)).toBe(true);
    const way = serveWayOf(n.world.things.list, made[0])!;
    expect(way.byFloor).toBe(false);
    // Tick by tick, as the table moves them: side by side, none in another, each at the others' height.
    let ticks = 0;
    let least = Infinity;
    for (let tick = way.fromTick; tick <= way.restTick; tick++) {
      ticks++;
      const gap = leastBetween(made);
      least = Math.min(least, gap);
      expect(gap, `${item} at tick ${tick}`).toBeGreaterThanOrEqual(APART - 1e-9);
      for (const t of made) expect(t.p[1], `${item} at tick ${tick}`).toBeCloseTo(made[0].p[1], 12);
      n.step(1);
    }
    expect(ticks).toBeGreaterThanOrEqual(slideTicks - 1);
    // At rest, and three seconds on: loose things of the table, apart, in one turn.
    for (const settle of [0, 180]) {
      n.step(settle);
      for (const t of made) {
        expect(t.where, `${t.id} after ${settle}`).toBe("table");
        expect(t.data.path, `${t.id} after ${settle}`).not.toBe(true);
        expect(isFree(t), `${t.id} after ${settle}`).toBe(true);
        for (let a = 0; a < 4; a++) expect(t.q[a], `${t.id} after ${settle}`).toBeCloseTo(made[0].q[a], 9);
        const step = memberStep(item, made.indexOf(t), place.yaw);
        expect(Math.hypot(t.p[0] - (place.at[0] + step[0]), t.p[2] - (place.at[1] + step[1])), `${t.id} after ${settle}`).toBeLessThan(1e-6);
      }
      expect(leastBetween(made), `${item} after ${settle}`).toBeGreaterThanOrEqual(APART - 1e-9);
    }
    if (taken === 0) console.log(`MEASURED, ${item}: least gap between two of the order over ${ticks} ticks of the way ${(least * 1000).toFixed(2)} mm; at rest ${(leastBetween(made) * 1000).toFixed(2)} mm (no hand on it: the table draws none)`);
  });

  // THE DARTS' ROWS, WRITTEN ANEW (the lead's B4880 (3)). The table as above, with none, one and two of the
  // darts' places taken. What differs from the dice's rows, and nothing else:
  //   the turn: the first and the third dart in one turn, the second half a turn about the upright from them,
  //   each number of the turn within the same tolerance as the dice's (9 places);
  //   apart: no two darts AS THE SHOP DRAWS THEM nearer than 1.0 mm, seen from above, on any tick of the way
  //   and at rest, on both tiers. Each tier's drawer is given three darts that stand, tick by tick, where the
  //   table has its three and in their turns, and every triangle it draws is read (table.asdrawn.helpers).
  const DRAWN_APART = 0.001;
  const TIERS = ["rough", "film"] as const;
  /** Half a turn about the upright before `q`: (0, 1, 0, 0) times q. */
  const halfTurnFrom = (q: readonly number[]): number[] => [q[2], q[3], -q[0], -q[1]];
  /** The three darts of an order as each tier's shop draws them where the table has them now; the least distance between two, seen from above. */
  const drawnDarts = (kindName: string, ids: string[]) => {
    const tiers = TIERS.map((tier) => {
      const drawer = buildShopScene(makeStage(tier), drawCtx);
      const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
      const copies = ids.map((id) => makeThing(world.things, kindName, [0, 0, 0], { id, owner: "You", data: { bought: "bought.1" } }));
      return { tier, drawer, world, copies };
    });
    let frames = 0;
    return {
      /** The least distance between two of them as drawn, by tier, m (0: one is in another). */
      least: (made: Thing[]): number[] => {
        frames++;
        return tiers.map(({ tier, drawer, world, copies }) => {
          copies.forEach((c, n) => { c.p = [...made[n].p] as Vec3; c.q = [...made[n].q] as Thing["q"]; });
          drawer.draw(world, frame(frames), closed, 500);
          const seen = copies.map((c) => {
            const model = drawer.activePropsGroup.children.find((m) => m.userData.thing === c.id);
            expect(model, `${tier}: the shop draws ${c.id}`).toBeDefined();
            return seenFromAbove(model!);
          });
          let least = Infinity;
          for (let i = 0; i < seen.length; i++) for (let j = 0; j < i; j++) least = Math.min(least, apart(seen[i], seen[j]));
          return least;
        });
      },
      dispose: () => tiers.forEach((t) => t.drawer.dispose()),
    };
  };

  it.each([0, 1, 2].map((taken) => ["darts", taken] as [string, number]))("%s with %i of its places taken: no two of them as they are drawn are nearer than 1 mm on any tick from the tick they are made to rest, and at rest they are loose, 1 mm or more apart as drawn, the first and the third in one turn and the second half a turn from them", (item, taken) => {
    const n = night();
    n.step(2);
    const before: string[] = [];
    for (let k = 0; k < taken; k++) {
      const l = orderChoice(n.world.things.list, item)!.landing;
      expect(l.on).toBe("felt");
      before.push(`${l.at} ${l.yaw}`);
      const t = makeThing(n.world.things, "die", [0, 0, 0], { id: `in-the-way.${k}`, owner: "You" });
      layAt(n.world.things, t, l.at[0], l.at[1], landingQ(0));
    }
    const place = orderChoice(n.world.things.list, item)!.landing;
    expect(place.on).toBe("felt");
    expect(before).not.toContain(`${place.at} ${place.yaw}`);
    expect(new Set(before).size).toBe(taken);
    n.slide("bought.1", item);
    n.step(1);
    const ids = boughtIds("bought.1", BOUGHT[item].count);
    const made = ids.map((id) => n.world.things.list.find((t) => t.id === id)!);
    expect(made.every(Boolean)).toBe(true);
    expect(made.length).toBe(3);
    const way = serveWayOf(n.world.things.list, made[0])!;
    expect(way.byFloor).toBe(false);
    const drawn = drawnDarts(BOUGHT[item].kind, ids);
    // Tick by tick, as the table moves them: side by side, none as drawn in another, each at the others' height.
    let ticks = 0;
    const least = TIERS.map(() => Infinity);
    for (let tick = way.fromTick; tick <= way.restTick; tick++) {
      ticks++;
      drawn.least(made).forEach((gap, k) => {
        least[k] = Math.min(least[k], gap);
        expect(gap, `${item} as drawn, ${TIERS[k]}, at tick ${tick}`).toBeGreaterThanOrEqual(DRAWN_APART - 1e-9);
      });
      for (const t of made) expect(t.p[1], `${item} at tick ${tick}`).toBeCloseTo(made[0].p[1], 12);
      n.step(1);
    }
    expect(ticks).toBeGreaterThanOrEqual(slideTicks - 1);
    // At rest, and three seconds on: loose things of the table, apart as drawn, head to tail.
    let atRest: number[] = [];
    for (const settle of [0, 180]) {
      n.step(settle);
      const half = halfTurnFrom(made[0].q);
      for (const t of made) {
        expect(t.where, `${t.id} after ${settle}`).toBe("table");
        expect(t.data.path, `${t.id} after ${settle}`).not.toBe(true);
        expect(isFree(t), `${t.id} after ${settle}`).toBe(true);
        // The first and the third in one turn; the second half a turn from them (q and -q are one turn).
        const turned = made.indexOf(t) === 1;
        const want = turned ? half : made[0].q;
        const sign = turned && want[0] * t.q[0] + want[1] * t.q[1] + want[2] * t.q[2] + want[3] * t.q[3] < 0 ? -1 : 1;
        for (let a = 0; a < 4; a++) expect(t.q[a], `${t.id} after ${settle}${turned ? ", half a turn from the first" : ""}`).toBeCloseTo(sign * want[a], 9);
        const step = memberStep(item, made.indexOf(t), place.yaw);
        expect(Math.hypot(t.p[0] - (place.at[0] + step[0]), t.p[2] - (place.at[1] + step[1])), `${t.id} after ${settle}`).toBeLessThan(1e-6);
      }
      atRest = drawn.least(made);
      atRest.forEach((gap, k) => expect(gap, `${item} as drawn, ${TIERS[k]}, after ${settle}`).toBeGreaterThanOrEqual(DRAWN_APART - 1e-9));
    }
    drawn.dispose();
    if (taken === 0) console.log(`MEASURED, ${item}: least distance between two of the order as drawn over ${ticks} ticks of the way ${TIERS.map((tier, k) => `${tier} ${(least[k] * 1000).toFixed(2)} mm`).join(", ")}; at rest ${TIERS.map((tier, k) => `${tier} ${(atRest[k] * 1000).toFixed(2)} mm`).join(", ")}; between their boxes at rest ${(leastBetween(made) * 1000).toFixed(2)} mm (no hand on it: the table draws none)`);
  });
});

describe("promise 2 where only the hands' boxes hold it (ruling B380, 5)", () => {
  // On the tables above the roomy places lie nearer Sal than the resting hands, so those tests pass with the
  // hands' boxes taken out of the search. Here all the felt but the place under the right hand at rest is
  // taken (four outlines around the hand's box, flush with it), nothing loose lies on the felt, and the
  // search is asked with no limit of reach (a start point alone). The only room left is under that hand,
  // so the first choice of a search without the hands' boxes lies there. The search must not take it.
  it("a felt with room left only under a resting hand: the search does not land a die there, and sends it by the floor", () => {
    const h = LANDING.handBox;
    const far = 2;
    const around: Flat[][] = [
      [[-far, -far], [h.x0, -far], [h.x0, far], [-far, far]],
      [[h.x1, -far], [far, -far], [far, far], [h.x1, far]],
      [[h.x0, -far], [h.x1, -far], [h.x1, h.z0], [h.x0, h.z0]],
      [[h.x0, h.z1], [h.x1, h.z1], [h.x1, far], [h.x0, far]],
    ];
    const die = kindOf("die");
    // There is room under the hand: measured here against the felt's edge, the fixed places and the four outlines, the hands left out.
    let room = -Infinity;
    let at: Flat = [0, 0];
    for (let x = h.x0; x <= h.x1 + 1e-9; x += 0.01) for (let z = h.z0; z <= h.z1 + 1e-9; z += 0.01) {
      const poly = shapeAt(die, x, z, 0);
      let least = Infinity;
      for (const p of poly) least = Math.min(least, insideReach(p) ? TABLE.feltRadius - Math.hypot(p[0], p[1]) : 0);
      for (const b of blockersOf([], false)) least = Math.min(least, gapBetween(poly, b.poly));
      for (const b of around) least = Math.min(least, gapBetween(poly, b));
      if (least > room) { room = least; at = [x, z]; }
    }
    expect(room).toBeGreaterThan(LANDING.clearM);
    const l = landingFor([], die, serveStart(die), around);
    console.log(`MEASURED, a felt taken everywhere but under the right hand at rest (the most room there, hands left out: ${(room * 1000).toFixed(1)} mm at ${at.map((v) => v.toFixed(2))}): the die lands on the ${l.on}${l.on === "felt" ? ` at ${l.at}` : ""}`);
    expect(l.on).toBe("floor");
  });
});
