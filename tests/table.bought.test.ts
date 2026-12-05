// The bought things (ruling B357): the table makes, carries over and takes away every thing the shop sells
// (src/scenes/table/bought.ts). The shop's slice is written here by hand, as the shop's engine writes it.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import {
  BOUGHT, LANDING, SEATS, SERVE, SIDE_TABLE, TABLE, boughtIds, comesOutAt, footprintOf, gapBetween, hasKind, insideReach, kindOf, servePoseAt, serveStart, serveWayOf, setPictureT, setTable, system,
  thingById, type Flat,
} from "../src/scenes/table";

const clock = clockNumbers();
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const reachTicks = Math.max(1, Math.round(config.shop.reachUnderSeconds * clock.tickHz));

/** A night at the table whose shop is written by hand: `buy` plays one order through its phases as the shop does. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; } };
  /** The shop steps after the things: what it writes in a tick the table reads in the next. */
  const phase = (uid: string, item: string, name: "taking_payment" | "reaching_under" | "sliding") => { world.shop.serve = { uid, item, phase: name, since: tick - 1 }; };
  const delivered = (uid: string, item: string) => { world.shop.serve = null; world.shop.bought.push({ uid, item, tick: tick - 1 }); };
  return { world, step, phase, delivered, tick: () => tick };
};
const ofOrder = (world: World, uid: string): Thing[] => world.things.list.filter((t) => t.data?.bought === uid);
const upright = (t: Thing): boolean => Math.abs(t.q[0]) < 1e-9 && Math.abs(t.q[2]) < 1e-9;
/** The top of a thing where it stands or lies. */
const topOf = (t: Thing): number => {
  const k = kindOf(t.kind);
  return t.p[1] + (upright(t) ? k.size[1] : Math.max(k.size[0], k.size[1], k.size[2])) / 2;
};

describe("the bought things are the table's from the slide", () => {
  it("no thing of the table's own bears an order's name", () => {
    const world = emptyWorld(config, config.seed);
    setTable(world.things);
    for (const t of world.things.list) expect(t.id.startsWith("bought.")).toBe(false);
    const t = emptyWorld(config, config.seed);
    setPictureT(t.things);
    for (const thing of t.things.list) expect(thing.id.startsWith("bought.")).toBe(false);
  });

  it("an order's things are named from its one name", () => {
    expect(boughtIds("bought.7", 1)).toEqual(["bought.7"]);
    expect(boughtIds("bought.7", 3)).toEqual(["bought.7", "bought.7.2", "bought.7.3"]);
  });

  it("nothing is made while Sal takes the price or reaches under; the thing is made as the slide begins", () => {
    const n = night();
    n.step(3);
    const before = n.world.things.list.length;
    n.phase("bought.1", "lighter", "taking_payment");
    n.step(5);
    n.phase("bought.1", "lighter", "reaching_under");
    n.step(reachTicks);
    expect(n.world.things.list.length).toBe(before);
    n.phase("bought.1", "lighter", "sliding");
    const since = n.tick() - 1;
    n.step(1);
    const made = ofOrder(n.world, "bought.1");
    expect(made.map((t) => t.id)).toEqual(["bought.1"]);
    const t = made[0];
    expect(t.kind).toBe("lighter");
    expect(t.owner).toBe("You");
    expect(t.where).toBe("air");
    expect(t.data.item).toBe("lighter");
    // It starts over the rail at Sal's edge, on his left, its underside over the felt.
    const start = serveStart(kindOf("lighter"));
    expect(Math.hypot(start[0], start[2])).toBeGreaterThan(TABLE.feltRadius);
    expect(Math.hypot(start[0], start[2])).toBeLessThan(TABLE.radius);
    expect(start[0]).toBeGreaterThan(0);
    expect(start[2]).toBeLessThan(SEATS.Sal.at[1] / 2);
    // It is not yet at rest one tick before the phase ends, and is at rest on the tick it ends.
    n.step(since + slideTicks - n.tick());
    expect(t.data.path).toBe(true);
    n.step(1);
    expect(n.tick() - 1).toBe(since + slideTicks);
    expect(Boolean(t.data.path)).toBe(false);
    expect(t.where).toBe("table");
    expect(upright(t)).toBe(true);
    expect(insideReach([t.p[0], t.p[2]])).toBe(true);
    // The serve ends; the shop names it bought; nothing more is made.
    n.delivered("bought.1", "lighter");
    n.step(30);
    expect(ofOrder(n.world, "bought.1")).toHaveLength(1);
    expect([t.p[0], t.p[2]]).toEqual([made[0].p[0], made[0].p[2]]);
    expect(n.world.things.list.length).toBe(before + 1);
  });

  it.each(Object.keys(BOUGHT))("a bought %s is carried to its place touching nothing, and stops as the phase ends", (item) => {
    const n = night();
    n.step(2);
    const others = n.world.things.list.filter((t) => hasKind(t.kind) && t.where === "table").map((t) => ({ id: t.id, poly: footprintOf(t), top: topOf(t) }));
    n.phase("bought.1", item, "sliding");
    const since = n.tick() - 1;
    n.step(1);
    const made = ofOrder(n.world, "bought.1");
    expect(made.map((t) => t.id)).toEqual(boughtIds("bought.1", BOUGHT[item].count));
    for (const t of made) expect(t.kind).toBe(BOUGHT[item].kind);
    const kind = kindOf(BOUGHT[item].kind);
    let seen = 0;
    while (n.tick() - 1 < since + slideTicks) {
      for (const t of made) {
        if (t.where === "away") continue; // under the table: not drawn
        seen++;
        const under = t.p[1] - kind.size[1] / 2;
        const poly = footprintOf(t);
        // Over the table it is over the felt or the rail; off it, it is on the boards.
        if (Math.hypot(t.p[0], t.p[2]) <= TABLE.radius) expect(under).toBeGreaterThanOrEqual(TABLE.feltY - 1e-9);
        else expect(under).toBeGreaterThanOrEqual(-1e-9);
        // It touches nothing: whatever its outline is over, its underside is above.
        for (const o of others) if (gapBetween(poly, o.poly) === 0) expect(under, `${item} over ${o.id} at tick ${n.tick() - 1}`).toBeGreaterThan(o.top);
      }
      n.step(1);
    }
    expect(seen).toBeGreaterThan(0);
    // At rest, upright, each clear of every other thing and of the others of its order.
    const rest = made.map((t) => footprintOf(t));
    made.forEach((t, i) => {
      expect(Boolean(t.data.path), `${t.id} is still on its way`).toBe(false);
      expect(upright(t)).toBe(true);
      expect(t.v).toEqual([0, 0, 0]);
      if (t.where === "table") {
        expect(insideReach([t.p[0], t.p[2]])).toBe(true);
        expect(t.p[1]).toBeCloseTo(TABLE.feltY + kind.size[1] / 2, 9);
        for (const o of others) expect(gapBetween(rest[i], o.poly), `${t.id} against ${o.id}`).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
      } else {
        // By the floor: on the boards on the player's right, between the chair and the side table.
        expect(t.where).toBe("floor");
        expect(t.p[1]).toBeCloseTo(kind.size[1] / 2, 9);
        for (const p of rest[i]) {
          expect(p[0]).toBeGreaterThan(LANDING.chairSideX);
          expect(p[0]).toBeLessThan(SIDE_TABLE.x0);
          expect(Math.hypot(p[0], p[1])).toBeGreaterThan(TABLE.radius);
        }
      }
      for (let j = 0; j < i; j++) expect(gapBetween(rest[i], rest[j])).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
    });
    // Nothing else on the table was moved by it.
    for (const o of others) {
      const t = thingById(n.world.things, o.id)!;
      expect(gapBetween(footprintOf(t), o.poly), `${o.id} was moved`).toBe(0);
      expect(topOf(t)).toBeCloseTo(o.top, 9);
    }
  });

  it("the things that fit the felt and the things that go by the floor, as T's table lies at the start of a night", () => {
    const where: Record<string, string> = {};
    for (const item of Object.keys(BOUGHT)) {
      const n = night();
      n.step(2);
      n.phase("bought.1", item, "sliding");
      n.step(slideTicks + 2);
      where[item] = ofOrder(n.world, "bought.1").map((t) => t.where).join(",");
    }
    const byFloor = Object.keys(where).filter((item) => where[item].includes("floor"));
    // MEASURED: a thing up to 0.28 m long has a place on the felt and a longer one has none (landing test).
    // The boombox is 0.45 m. The bottle rocket is ruled 0.28 m and on the felt (B361, 3); while its row
    // still says 0.30 m it goes by the floor.
    const longest = (item: string) => Math.max(kindOf(BOUGHT[item].kind).size[0], kindOf(BOUGHT[item].kind).size[2]);
    expect(byFloor.sort()).toEqual(Object.keys(BOUGHT).filter((item) => longest(item) > 0.28 + 1e-9).sort());
    expect(byFloor).toContain("boombox");
    for (const item of Object.keys(where)) if (!byFloor.includes(item)) expect(where[item].split(",").every((w) => w === "table"), `${item}: ${where[item]}`).toBe(true);
  });

  it("a thing that goes by the floor is not drawn under the table, comes out from under its edge and slows to its place", () => {
    const n = night();
    n.step(2);
    n.phase("bought.1", "boombox", "sliding");
    const since = n.tick() - 1;
    n.step(1);
    const t = thingById(n.world.things, "bought.1")!;
    expect(t.where).toBe("away");
    const out = comesOutAt(kindOf("boombox"), LANDING.floorAt);
    expect(Math.hypot(out[0], out[1])).toBeGreaterThan(TABLE.radius);
    let first: Flat | null = null;
    let last: Flat = [t.p[0], t.p[2]];
    let lastStep = Infinity;
    while (n.tick() - 1 < since + slideTicks) {
      n.step(1);
      if (t.where === "away") continue;
      const at: Flat = [t.p[0], t.p[2]];
      if (!first) {
        first = at;
        expect(Math.hypot(at[0] - out[0], at[1] - out[1])).toBeLessThan(0.02);
      } else if (t.data.path) {
        // Each tick it goes no farther than the tick before: it slows all the way.
        const went = Math.hypot(at[0] - last[0], at[1] - last[1]);
        expect(went).toBeLessThanOrEqual(lastStep + 1e-9);
        lastStep = went;
      }
      last = at;
      expect(t.p[1]).toBeCloseTo(kindOf("boombox").size[1] / 2, 9);
    }
    expect(first).not.toBeNull();
    expect(t.where).toBe("floor");
    expect([t.p[0], t.p[2]]).toEqual([LANDING.floorAt[0], LANDING.floorAt[1]]);
  });

  it("what the shop sends away is taken away, every thing of the order; a thing in a hand is left there", () => {
    const n = night();
    n.step(2);
    n.phase("bought.1", "dice", "sliding");
    n.step(slideTicks + 1);
    n.delivered("bought.1", "dice");
    n.phase("bought.2", "glass", "sliding");
    n.step(slideTicks + 1);
    n.delivered("bought.2", "glass");
    n.step(1);
    expect(ofOrder(n.world, "bought.1").map((t) => t.where)).toEqual(["table", "table"]);
    const own = n.world.things.list.filter((t) => !t.data?.bought).map((t) => `${t.id}:${t.where}`);
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    expect(ofOrder(n.world, "bought.1").map((t) => t.where)).toEqual(["away", "away"]);
    expect(ofOrder(n.world, "bought.2").map((t) => t.where)).toEqual(["table"]);
    // A name that is no order's takes nothing away, and none of the table's own things goes.
    n.world.shop.gone = ["glass.You", "bought.99"];
    n.step(1);
    expect(n.world.things.list.filter((t) => !t.data?.bought).map((t) => `${t.id}:${t.where}`)).toEqual(own);
    // Held, it stays.
    const glass = thingById(n.world.things, "bought.2")!;
    glass.heldBy = "right";
    n.world.shop.gone = ["bought.2"];
    n.step(1);
    expect(glass.where).not.toBe("away");
  });

  it("a bought glass and a bought bottle hold whiskey; the same order is never made twice", () => {
    const n = night();
    n.step(2);
    n.phase("bought.1", "whiskey_bottle", "sliding");
    n.step(slideTicks + 1);
    expect(thingById(n.world.things, "bought.1")!.data.fill).toBe(SERVE.fill.whiskey_bottle);
    // The serve's row still says "sliding" for a tick after the thing is at rest; and after it is taken away.
    n.step(3);
    expect(ofOrder(n.world, "bought.1")).toHaveLength(1);
    n.world.shop.gone = ["bought.1"];
    n.step(2);
    expect(ofOrder(n.world, "bought.1")).toHaveLength(1);
    expect(thingById(n.world.things, "bought.1")!.where).toBe("away");
  });

  it("the way of a thing being served is given whole from its first tick, and the thing keeps to it", () => {
    const n = night();
    n.step(2);
    n.phase("bought.1", "camera", "sliding");
    const since = n.tick() - 1;
    n.step(1);
    const t = thingById(n.world.things, "bought.1")!;
    const way = serveWayOf(n.world.things.list, t)!;
    expect(way).not.toBeNull();
    expect(way.uid).toBe("bought.1");
    expect(way.byFloor).toBe(false);
    expect(way.from).toEqual(serveStart(kindOf("camera")));
    expect(way.restTick).toBe(since + slideTicks);
    // It comes down the config's distance before its place and is pushed the rest in the config's time.
    expect(Math.hypot(way.rest[0] - way.down[0], way.rest[2] - way.down[2])).toBeCloseTo(config.table.serve.comeDownShortM, 9);
    expect(way.restTick - way.downTick).toBe(Math.round(config.table.serve.pushSeconds * clock.tickHz));
    expect(way.down[1]).toBeCloseTo(TABLE.feltY + kindOf("camera").size[1] / 2, 9);
    // MEASURED on T's table: the 1 cm grid's place needs an arc of 0.19 m where the 2 cm grid's needs 0.345 m.
    expect(way.arc).toBeLessThan(0.2);
    let top = 0;
    while (n.tick() - 1 < way.restTick) {
      const said = servePoseAt(n.world.things.list, t, n.tick() - 1);
      expect(t.p).toEqual(said.p);
      expect(t.q).toEqual(said.q);
      top = Math.max(top, t.p[1]);
      n.step(1);
    }
    expect(t.p[0]).toBeCloseTo(way.rest[0], 9);
    expect(t.p[2]).toBeCloseTo(way.rest[2], 9);
    expect(top).toBeGreaterThan(way.down[1] + 0.05);
    // At rest it has no way; nor has a thing in a hand, nor one of the table's own.
    expect(serveWayOf(n.world.things.list, t)).toBeNull();
    expect(serveWayOf(n.world.things.list, n.world.things.list.find((o) => !o.data?.bought)!)).toBeNull();
    // By the floor: no arc, and its way starts where it comes out.
    n.delivered("bought.1", "camera");
    n.phase("bought.2", "boombox", "sliding");
    n.step(1);
    const floor = serveWayOf(n.world.things.list, thingById(n.world.things, "bought.2")!)!;
    expect(floor.byFloor).toBe(true);
    expect(floor.arc).toBe(0);
    expect(Math.hypot(floor.from[0], floor.from[2])).toBeGreaterThan(TABLE.radius);
    expect([floor.rest[0], floor.rest[2]]).toEqual([LANDING.floorAt[0], LANDING.floorAt[1]]);
  });

  it("the same night gives the same things", () => {
    const run = () => {
      const n = night();
      n.step(2);
      n.phase("bought.1", "darts", "sliding");
      n.step(slideTicks + 1);
      n.delivered("bought.1", "darts");
      n.phase("bought.2", "camera", "sliding");
      n.step(slideTicks + 1);
      return JSON.stringify(n.world.things.list.filter((t) => t.data?.bought));
    };
    expect(run()).toBe(run());
  });
});
