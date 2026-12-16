// A BANG MAKES WHAT LIES NEAR IT JUMP (the shop's builder's ask, Dec 15, 2026, 9:18 PM MT; the lead's B8045 and
// B8048). The word: `world.shop.jolt`, rows { p, reachM, mps }, on one tick (the lead's type, 5444f1c76). What
// the table does with it (src/scenes/table/bought.ts, `stepJolts`): every loose thing lying on the table in no
// hand within reachM of p (level) leaves with mps x (1 - d / reachM) away from p and half of that upward, no
// spin; the house card and a held thing are left; a card of a row and a stack of a seat's pile come back to
// their places; the dice stay where they land. The shop's slice is written by hand, as in tests/table.usedup.
// Asserted by ticks and millimetres. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3 } from "../src/core/world";
import { TABLE, system } from "../src/scenes/table";
import { worthOf, moneyOf } from "../src/scenes/table/money";

const clock = clockNumbers();
type Jolt = { p: Vec3; reachM: number; mps: number };
type Word = { jolt?: Jolt[] };

const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      delete (world.shop as Word).jolt;
    }
  };
  const by = (id: string): Thing => world.things.list.find((t) => t.id === id)!;
  return { world, step, by, tick: () => tick };
};
const flat = (a: Thing | Vec3, b: Vec3): number => { const p = Array.isArray(a) ? a : (a as Thing).p; return Math.hypot(p[0] - b[0], p[2] - b[2]); };

describe("a bang makes what lies near it jump (world.shop.jolt)", () => {
  it("the string (reach 0.25 m, 1.2 m/s) beside the dice: both dice leave away from it on that tick, the nearer the faster, half of the speed upward, no spin; the house card, a thing in a hand and what lies outside the reach do not move; the dice come to rest where they land and say no die.rest", () => {
    const n = night();
    n.step(5);
    const d0 = n.by("dice.0"), d1 = n.by("dice.1"), house = n.by("house_card"), glass = n.by("glass.You"), bottle = n.by("whiskey_bottle");
    const p: Vec3 = [0.06, TABLE.feltY, 0.16];
    const was = { d0: [...d0.p] as Vec3, d1: [...d1.p] as Vec3, house: [...house.p] as Vec3, bottle: [...bottle.p] as Vec3 };
    // the glass in his hand, inside the reach
    glass.heldBy = "left"; glass.where = "hand"; glass.p = [0.0, TABLE.feltY + 0.1, 0.2];
    const far0 = flat(d0, p), far1 = flat(d1, p);
    expect(far0).toBeLessThan(0.25);
    expect(far1).toBeLessThan(0.25);
    expect(flat(house, p), "the house card lies inside the reach").toBeLessThan(0.25);
    (n.world.shop as Word).jolt = [{ p, reachM: 0.25, mps: 1.2 }];
    n.step(1);
    for (const [d, far, w] of [[d0, far0, was.d0], [d1, far1, was.d1]] as [Thing, number, Vec3][]) {
      const want = 1.2 * (1 - far / 0.25);
      const level = Math.hypot(d.v[0], d.v[2]);
      console.log(`[jolt] ${d.id}: ${(far * 1000).toFixed(0)} mm from the bang, level speed ${level.toFixed(3)} m/s (asked ${want.toFixed(3)}), upward ${d.v[1].toFixed(3)}, where ${d.where}`);
      expect(d.where).toBe("air");
      // one tick of flight later: the level speed within a tenth of the asked, away from the bang
      expect(level).toBeGreaterThan(want * 0.85);
      expect(level).toBeLessThanOrEqual(want + 1e-9);
      expect((d.v[0] * (w[0] - p[0]) + d.v[2] * (w[2] - p[2])) / (level * far)).toBeGreaterThan(0.999);
      expect(d.v[1]).toBeGreaterThan(0);
      expect(d.w).toEqual([0, 0, 0]);
    }
    expect(flat(house, was.house) * 1000, "the house card").toBe(0);
    expect(glass.heldBy).toBe("left");
    expect(flat(bottle, was.bottle) * 1000, "the bottle, outside the reach").toBe(0);
    n.step(400);
    expect(d0.asleep && d1.asleep, "the dice lie still").toBe(true);
    expect(flat(d0, was.d0)).toBeGreaterThan(0.01);
    expect(n.world.things.happened.filter((h) => h.what === "activity" && h.cue === "die.rest")).toEqual([]);
    expect(d0.data.throwTick).toBeUndefined();
    console.log(`[jolt] at rest: dice.0 ${(flat(d0, was.d0) * 1000).toFixed(0)} mm from where it lay (${d0.where}), dice.1 ${(flat(d1, was.d1) * 1000).toFixed(0)} mm (${d1.where})`);
  });

  it("a cracker (reach 0.10 m, 0.6 m/s) at the player's first pile: its stacks jump and each is put back in its pile; the seat's money is worth what it was and no stack is in a hand or away", () => {
    const n = night();
    n.step(5);
    const worth = worthOf(moneyOf(n.world.things, "You"));
    const mine = n.world.things.list.filter((t) => t.kind === "stack" && t.owner === "You");
    const top = mine.reduce((a, b) => (b.p[1] > a.p[1] ? b : a));
    const home = [...top.p] as Vec3;
    (n.world.shop as Word).jolt = [{ p: [top.p[0] + 0.02, TABLE.feltY, top.p[2]], reachM: 0.1, mps: 0.6 }];
    n.step(1);
    const jumped = mine.filter((t) => t.where === "air");
    expect(jumped.length).toBeGreaterThan(0);
    expect(jumped.every((t) => typeof t.data.jolt === "number")).toBe(true);
    let back = -1;
    for (let i = 0; i < 1500 && back < 0; i++) {
      n.step(1);
      if (mine.every((t) => t.asleep && t.where === "table" && t.data.path !== true && t.data.jolt === undefined)) back = i + 1;
    }
    const most = Math.max(...jumped.map((t) => Math.min(...[0, 1, 2, 3].map(() => flat(t, home)))));
    console.log(`[jolt] the cracker at his pile: ${jumped.length} of ${mine.length} stacks jumped; all at rest in their piles again ${back} ticks later; the furthest of them ${(most * 1000).toFixed(0)} mm from the top one's old place; came_back rows ${n.world.things.happened.length}`);
    expect(back, "ticks until all lie in their piles again").toBeGreaterThan(0);
    expect(worthOf(moneyOf(n.world.things, "You"))).toBe(worth);
    for (const t of jumped) expect(Math.hypot(t.p[0], t.p[2]), `${t.id} lies on the felt`).toBeLessThan(TABLE.feltRadius);
    for (const t of jumped) expect(flat(t, home), `${t.id} is back at a pile`).toBeLessThan(0.16);
  });

  it("a word that is no list, or a row with no finite place, no reach or no speed, moves nothing", () => {
    const n = night();
    n.step(5);
    const before = n.world.things.list.map((t) => [...t.p]);
    (n.world.shop as { jolt?: unknown }).jolt = "bang";
    n.step(1);
    (n.world.shop as { jolt?: unknown }).jolt = [{ p: [0, NaN, 0], reachM: 0.25, mps: 1.2 }, { p: [0.1, 0.74, 0.15], reachM: 0, mps: 1.2 }, { p: [0.1, 0.74, 0.15], reachM: 0.25, mps: 0 }, null];
    n.step(1);
    expect(n.world.things.list.map((t) => [...t.p])).toEqual(before);
  });
});
