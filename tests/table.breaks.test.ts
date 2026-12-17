// WHAT BREAKS (the lead's B8053, batch 5, Dec 15, 2026): src/scenes/table/things.ts (breakOn) and acts.ts
// (stepBroken). The world alone; the things are let fly by hand. Asserted by ticks and rows. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type ThingHappening } from "../src/core/world";
import { BREAK, TABLE, grabbable, kindOf, letFly, makeThing, system, thingById } from "../src/scenes/table";
import { BROKEN } from "../src/scenes/table/acts";

const clock = clockNumbers();
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: (ThingHappening & { tick: number })[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ ...h, tick });
    }
  };
  return { world, things: world.things, step, rows, tick: () => tick };
};

describe("a glass or a bottle that comes down hard breaks (B8053, batch 5)", () => {
  it.each(["glass.You", "whiskey_bottle"])("clears %s once and starts a whole replacement moving without a second wait (B10232)", (id) => {
    const n = night();
    n.step(5);
    const t = thingById(n.things, id)!;
    const home = [t.p[0], t.p[2]];
    t.p = [0.04, TABLE.feltY + kindOf(t.kind).size[1] / 2 + 0.05, 0.37];
    letFly(t, [0, -6, 0]);
    n.step(12);
    expect(t.data.broken).toBe(true);
    const clear = Number(t.data.brokeTick) + Math.round(BROKEN.cleanSeconds * clock.tickHz);
    n.step(clear - n.tick());
    expect(t.data.broken).toBe(true);
    expect(t.data.path).not.toBe(true);
    n.step();
    expect(n.rows.filter(r => r.id === id && r.what === "came_back").map(r => r.tick)).toEqual([clear]);
    // No frame of shards at the man's toss point and no hovering intact glass.
    expect(t.data.broken).toBeUndefined();
    expect(t.data.brokeFill).toBeUndefined();
    expect(t.data.fill).toBe(id === "glass.You" ? 0 : 1);
    const release = [...t.p];
    n.step();
    expect(t.where).toBe("air");
    expect(t.p).not.toEqual(release);
    const travel = Number(t.data.pathFly) + Number(t.data.pathSlide);
    expect(travel).toBeLessThan(clock.tickHz);
    n.step(travel - 1);
    expect(t.where).toBe("table");
    expect(Math.hypot(t.p[0] - home[0]!, t.p[2] - home[1]!)).toBeLessThan(0.001);
    n.step(Math.round(config.shop.returnSeconds * clock.tickHz));
    expect(n.rows.filter(r => r.id === id && r.what === "came_back")).toHaveLength(1);
    expect(n.rows.filter(r => r.id === id && r.what === "landed" && r.tick >= clear).map(r => r.tick)).toEqual([clear + travel]);
  });

  it("uses the drink left at impact, not the previous break of the same glass (B10190)", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    for (const fill of [0.5, 0]) {
      expect(glass.data.brokeFill).toBeUndefined();
      glass.data.fill = fill;
      glass.p = [0, TABLE.feltY + kindOf("glass").size[1] / 2 + 0.05, 0.3];
      letFly(glass, [0, -6, 0]);
      n.step(60);
      expect(glass.data.broken).toBe(true);
      expect(glass.data.brokeFill).toBe(fill);
      expect(glass.data.fill).toBe(0);
      n.step(400);
      expect(glass.where).toBe("table");
      expect(glass.data.broken).toBeUndefined();
      expect(glass.data.brokeFill).toBeUndefined();
      expect(glass.data.fill).toBe(0);
    }
    expect(n.rows.filter(r => r.id === glass.id && r.cue === "glass.smash")).toHaveLength(2);
    expect(n.rows.filter(r => r.id === glass.id && r.what === "spill")).toEqual([]);
  });

  it("the player's glass let fall from the felt's height beside the table: on the tick it lands on the floor one glass.smash row at the landing's own place, after the landed row; broken, empty, no spill row, no hand can take it; a whole empty glass is back at its place afterwards", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    const home = [glass.p[0], glass.p[2]];
    expect(Number(glass.data.fill)).toBeGreaterThan(0);
    glass.p = [-0.3, TABLE.feltY + 0.05, 1.3];
    letFly(glass, [0, 0, 0]);
    let broke = -1;
    for (let i = 0; i < 120 && broke < 0; i++) {
      n.step(1);
      if (glass.data.broken === true) broke = n.tick() - 1;
    }
    expect(broke).toBeGreaterThan(0);
    const at = n.rows.filter((r) => r.tick === broke && r.id === "glass.You");
    const landed = at.findIndex((r) => r.what === "landed" || r.what === "hit");
    const smash = at.findIndex((r) => r.what === "activity" && r.cue === "glass.smash");
    expect(landed).toBeGreaterThanOrEqual(0);
    expect(smash).toBeGreaterThan(landed);
    expect(at[smash]!.at).toEqual(at[landed]!.at);
    expect(at[smash]!.on).toBe("floor");
    expect(at[smash]!.speed).toBeGreaterThanOrEqual(BREAK.hardMps);
    expect(glass.data.fill).toBe(0);
    expect(n.rows.filter((r) => r.what === "spill" && r.id === "glass.You")).toEqual([]);
    expect(grabbable(n.things, glass.p, 0.3).some((g) => g.id === "glass.You"), "a hand at it").toBe(false);
    console.log(`[breaks] the glass: landed on the floor at ${at[landed]!.speed.toFixed(2)} m/s on tick ${broke}, glass.smash on that tick at (${at[smash]!.at.map((x) => x.toFixed(3)).join(", ")})`);
    n.step(400);
    expect(n.rows.filter((r) => r.what === "activity" && r.cue === "glass.smash").length, "once").toBe(1);
    expect(n.rows.some((r) => r.what === "came_back" && r.id === "glass.You")).toBe(true);
    expect(glass.data.broken).toBeUndefined();
    expect(glass.where).toBe("table");
    expect(glass.data.fill).toBe(0);
    expect(Math.hypot(glass.p[0] - home[0]!, glass.p[2] - home[1]!) * 1000).toBeLessThan(1);
  });

  it("the glass let fall 50 mm onto the felt, and thrown at 3 m/s down onto the felt, does not break; thrown down at 6 m/s it does (the felt is soft: 4.5 m/s)", () => {
    for (const [down, breaks] of [[0, false], [3, false], [6, true]] as [number, boolean][]) {
      const n = night();
      n.step(5);
      const glass = thingById(n.things, "glass.You")!;
      glass.p = [0.0, TABLE.feltY + kindOf("glass").size[1] / 2 + 0.05, 0.3];
      letFly(glass, [0, -down, 0]);
      n.step(60);
      const smashed = n.rows.filter((r) => r.what === "activity" && r.cue === "glass.smash");
      console.log(`[breaks] the glass onto the felt, thrown down at ${down} m/s: ${smashed.length} glass.smash${smashed[0] ? ` at ${smashed[0].speed.toFixed(2)} m/s on ${smashed[0].on}` : ""}`);
      expect(smashed.length).toBe(breaks ? 1 : 0);
      expect(glass.data.broken === true).toBe(breaks);
    }
  });

  it("the whiskey bottle thrown at the wall at 6 m/s: one bottle.smash on the wall; a whole full bottle is back at its place afterwards", () => {
    const n = night();
    n.step(5);
    const bottle = thingById(n.things, "whiskey_bottle")!;
    const home = [bottle.p[0], bottle.p[2]];
    bottle.data.fill = 0.25;
    bottle.p = [1.2, 1.2, 0.3];
    letFly(bottle, [6, 0.5, 0]);
    n.step(90);
    const smashed = n.rows.filter((r) => r.what === "activity" && r.cue === "bottle.smash");
    expect(smashed.length).toBe(1);
    console.log(`[breaks] the whiskey bottle: bottle.smash at ${smashed[0]!.speed.toFixed(2)} m/s on ${smashed[0]!.on} on tick ${smashed[0]!.tick}`);
    expect(smashed[0]!.on).toBe("wall");
    expect(bottle.data.brokeFill).toBe(0.25);
    n.step(500);
    expect(bottle.data.broken).toBeUndefined();
    expect(bottle.data.brokeFill).toBeUndefined();
    expect(bottle.where).toBe("table");
    expect(bottle.data.fill).toBe(1);
    expect(Math.hypot(bottle.p[0] - home[0]!, bottle.p[2] - home[1]!) * 1000).toBeLessThan(1);
    expect(n.rows.filter((r) => r.what === "activity" && r.cue === "bottle.smash").length).toBe(1);
  });

  it("a bought beer let fall to the floor: one beer.smash; it has no place of its own, so it is away 3 s later and stays broken for the shop to read", () => {
    const n = night();
    n.step(5);
    const beer = makeThing(n.things, "beer_bottle", [-0.3, TABLE.feltY + 0.2, 1.3], { id: "bought.3", owner: "You", data: { bought: "bought.3", item: "beer", fill: 1 } });
    letFly(beer, [0, 0, 0]);
    n.step(60);
    const smashed = n.rows.filter((r) => r.what === "activity" && r.cue === "beer.smash");
    expect(smashed.length).toBe(1);
    expect(beer.data.broken).toBe(true);
    expect(beer.data.brokeFill).toBe(1);
    expect(beer.where).not.toBe("away");
    n.step(200);
    expect(beer.where).toBe("away");
    expect(beer.data.broken).toBe(true);
    expect(beer.data.fill).toBe(0);
    console.log(`[breaks] the bought beer: beer.smash at ${smashed[0]!.speed.toFixed(2)} m/s on ${smashed[0]!.on}; away ${beer.where === "away"}`);
  });

  it("a stack of bills thrown at the glass at 5 m/s breaks nothing", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    const stack = n.things.list.find((t) => t.kind === "stack" && t.owner === "You")!;
    stack.p = [glass.p[0] - 0.25, glass.p[1], glass.p[2]];
    letFly(stack, [5, 0.3, 0]);
    n.step(120);
    expect(n.rows.filter((r) => r.what === "activity" && typeof r.cue === "string" && r.cue.endsWith(".smash"))).toEqual([]);
    expect(glass.data.broken).toBeUndefined();
  });
});
