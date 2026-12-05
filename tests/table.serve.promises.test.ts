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
// NOT held here, and not true today: the things of one order (two dice, three darts) leave Sal from the one
// place on their side at the one tick, so those that land on the same side pass through each other for the
// first ticks of the way. It is put to the lead with B368's report.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import {
  BOUGHT, LANDING, SAL_REACH, TABLE, boughtIds, footprintOf, gapBetween, hasKind, insideReach, kindOf, landingQ, orderLandings,
  servePalm, servePoseAt, serveSide, serveStart, serveWayOf, system, type Flat, type Landing,
} from "../src/scenes/table";
import { startNight } from "../src/capture/worldtake";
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
  // cards and things). What fails when the boxes are taken out is tests/table.landing.test.ts ("clear of
  // every blocker, the two resting hands among them"), which holds the boxes in the search itself.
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

  it.each(ITEMS)("%s: his hand on that side carries it, the come-down is within his palm's reach, and his fingertips reach it at rest (B368)", (item) => {
    const kind = kindOf(BOUGHT[item].kind);
    for (const l of orderLandings(world.things.list, item)) {
      if (l.on !== "felt") continue;
      const side = serveSide(l.at[0]);
      expect(side).toBe(l.at[0] < 0 ? -1 : 1);
      // The way starts on that side of him, the same place mirrored.
      const from = serveStart(kind, side);
      expect(Math.sign(from[0])).toBe(side);
      expect(serveStart(kind, -1)).toEqual([-serveStart(kind, 1)[0], serveStart(kind, 1)[1], serveStart(kind, 1)[2]]);
      // The come-down lies on the line from there to the place, comeDownShortM short of it.
      const whole = Math.hypot(l.at[0] - from[0], l.at[1] - from[2]);
      const push = Math.hypot(l.at[0] - l.down[0], l.at[1] - l.down[1]);
      expect(push).toBeCloseTo(Math.min(config.table.serve.comeDownShortM, whole * 0.4), 9);
      expect(Math.hypot(l.down[0] - from[0], l.down[1] - from[2]) + push).toBeCloseTo(whole, 9);
      // His palm is on the thing as it comes down, and his fingertips reach its middle.
      const palm = servePalm(kind, side, l.down, l.yaw);
      expect(far(palm.at, shoulder(side))).toBeCloseTo(palm.far, 12);
      expect(palm.far, `${item}: palm`).toBeLessThanOrEqual(SAL_REACH.palmM);
      expect(palm.middle, `${item}: middle`).toBeLessThanOrEqual(SAL_REACH.fingertipM);
      // The point his palm is on is a point of the thing: inside its outline (or on it), no higher than its top.
      expect(gapBetween([[palm.at[0], palm.at[2]], [palm.at[0] + 1e-6, palm.at[2]], [palm.at[0], palm.at[2] + 1e-6]], footprintOf(standing(BOUGHT[item].kind, { ...l, at: l.down })))).toBeLessThan(1e-6);
      expect(palm.at[1]).toBeGreaterThanOrEqual(TABLE.feltY - 1e-12);
      expect(palm.at[1]).toBeLessThanOrEqual(TABLE.feltY + kind.size[1] + 1e-12);
      // Pushed to its place, that point is still within his fingertips' reach.
      const pushed: Vec3 = [palm.at[0] + l.at[0] - l.down[0], palm.at[1], palm.at[2] + l.at[1] - l.down[1]];
      expect(far(pushed, shoulder(side)), `${item}: at rest`).toBeLessThanOrEqual(SAL_REACH.fingertipM);
    }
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

  it("his right hand carries what lands on the player's left: on T's table one die goes to each side, each from its own side of him", () => {
    const n = night();
    n.step(2);
    n.slide("bought.1", "dice");
    n.step(1);
    const ways = boughtIds("bought.1", 2).map((id) => serveWayOf(n.world.things.list, n.world.things.list.find((t) => t.id === id)!)!);
    expect(ways.map((w) => w.side).sort()).toEqual([-1, 1]);
    for (const w of ways) {
      expect(Math.sign(w.rest[0])).toBe(w.side);
      expect(Math.sign(w.from[0])).toBe(w.side);
      expect(Math.sign(w.down[0])).toBe(w.side);
    }
  });

  it("a place whose come-down his palm does not reach is not taken: with a shorter arm the things land nearer him or go by the floor", () => {
    const world = night().world;
    const kind = kindOf("glass");
    const now = orderLandings(world.things.list, "glass")[0];
    expect(now.on).toBe("felt");
    const reach = SAL_REACH as { palmM: number };
    const kept = reach.palmM;
    try {
      reach.palmM = 0.6;
      const short = orderLandings(world.things.list, "glass")[0];
      if (short.on === "felt") expect(servePalm(kind, serveSide(short.at[0]), short.down, short.yaw).far).toBeLessThanOrEqual(0.6);
      expect(short.at).not.toEqual(now.at);
      reach.palmM = 0.3;
      expect(orderLandings(world.things.list, "glass")[0].on).toBe("floor");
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
    const ways = made.map((t) => serveWayOf(n.world.things.list, t)!);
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
      expect(way.side).toBe(serveSide(way.rest[0]));
      expect(way.from).toEqual(serveStart(kind, way.side as 1 | -1));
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
