// What a use of a bought thing makes (rulings B367, 4 and B380, 7): the shop names it for one tick in
// world.shop.made and the table makes the things (src/scenes/table/bought.ts, `makeMade`). The shop's slice
// is written here by hand, as the shop's engine writes it; the last test plays the shop's own engine.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { scriptedSource } from "../src/core/inputs";
import { deliveredFaults, stepToDelivered } from "./shop.delivered-helper";
import { MADE, TABLE, footprintOf, gapBetween, kindOf, madeIds, makeThing, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();

/** A night at the table whose shop is written by hand. What is written in `made` and `gone` lasts one tick, as the shop's does. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
  /** A bought thing lying at rest on the felt, as a serve leaves it. */
  const lay = (id: string, kind: string, x: number, z: number): Thing => {
    const t = makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, z], { id, owner: "You", data: { bought: id, item: kind } });
    return t;
  };
  return { world, step, lay, tick: () => tick };
};
const madeBy = (world: World, id: string): Thing[] => world.things.list.filter((t) => t.data?.made === id);
const seen = (t: Thing): boolean => t.where !== "away";

describe("what a use of a bought thing makes", () => {
  it("the things of one row are named from its one name", () => {
    expect(madeIds("made.4", 1)).toEqual(["made.4"]);
    expect(madeIds("made.4", 3)).toEqual(["made.4", "made.4.2", "made.4.3"]);
  });

  it("a roll cracked on the felt: nine loose quarters where the roll lay, the player's, and the roll gone on the same tick", () => {
    const n = night();
    n.step(3);
    const roll = n.lay("bought.1", "quarters", 0.2, 0.1);
    n.step(30);
    const at = [roll.p[0], roll.p[1], roll.p[2]];
    const before = n.world.things.list.length;
    n.world.shop.made = [{ id: "made.1", kind: "quarter", count: 9, from: "bought.1" }];
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    const made = madeBy(n.world, "made.1");
    expect(made.map((t) => t.id)).toEqual(madeIds("made.1", 9));
    expect(n.world.things.list.length).toBe(before + 9);
    for (const t of made) {
      expect(t.kind).toBe("quarter");
      expect(t.owner).toBe("You");
      expect(t.data.from).toBe("bought.1");
      expect(t.heldBy).toBe(null);
      expect(seen(t)).toBe(true);
    }
    expect(roll.where).toBe("away");
    // Nothing more is made on the ticks after: the row lasted one tick.
    n.step(180);
    expect(madeBy(n.world, "made.1")).toHaveLength(9);
    // MEASURED three seconds on: where the nine lie.
    const far = made.map((t) => Math.hypot(t.p[0] - at[0], t.p[2] - at[2]));
    const low = Math.min(...made.map((t) => t.p[1] - kindOf("quarter").size[1] / 2));
    const high = Math.max(...made.map((t) => t.p[1] + kindOf("quarter").size[1] / 2));
    const asleep = made.filter((t) => t.asleep).length;
    let least = Infinity;
    for (let a = 0; a < made.length; a++) for (let b = a + 1; b < made.length; b++) if (Math.abs(made[a].p[1] - made[b].p[1]) < kindOf("quarter").size[1] * 0.5) least = Math.min(least, gapBetween(footprintOf(made[a]), footprintOf(made[b])));
    console.log(`MEASURED, nine quarters out of a roll on the felt, 180 ticks on: ${asleep} of 9 at rest; from the roll's middle ${Math.min(...far).toFixed(3)} to ${Math.max(...far).toFixed(3)} m; undersides from ${(low - TABLE.feltY).toFixed(4)} m over the felt, tops to ${(high - TABLE.feltY).toFixed(4)} m; the least gap between two at one height ${least.toFixed(4)} m`);
    for (const t of made) {
      expect(t.p.every(Number.isFinite)).toBe(true);
      expect(seen(t)).toBe(true);
      // On the table still, near where the roll lay, none under the felt.
      expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[2])).toBeLessThan(0.15);
      expect(t.p[1] - kindOf("quarter").size[1] / 2).toBeGreaterThan(TABLE.feltY - 1e-6);
    }
    expect(asleep).toBe(9);
  });

  it("a roll cracked in the player's hand is used up out of the hand, and the quarters are made where the hand is", () => {
    const n = night();
    n.step(3);
    const roll = n.lay("bought.1", "quarters", 0.2, 0.1);
    n.step(10);
    // As the things' step leaves a thing a hand holds: over the table, in the right hand.
    roll.heldBy = "right";
    roll.where = "hand";
    roll.p = [0.15, TABLE.feltY + 0.25, 0.35];
    n.world.shop.made = [{ id: "made.1", kind: "quarter", count: 9, from: "bought.1" }];
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    expect(roll.where).toBe("away");
    expect(roll.heldBy).toBe(null);
    const made = madeBy(n.world, "made.1");
    expect(made).toHaveLength(9);
    for (const t of made) expect(Math.hypot(t.p[0] - 0.15, t.p[2] - 0.35)).toBeLessThan(0.05);
    // And an order the shop's rule sends away while a hand holds it stays in the hand, as before.
    const glass = n.lay("bought.2", "glass", -0.2, 0.1);
    glass.heldBy = "left";
    glass.where = "hand";
    n.world.shop.gone = ["bought.2"];
    n.step(1);
    expect(glass.where).toBe("hand");
    expect(glass.heldBy).toBe("left");
  });

  it("a print out of the camera and one cracker off the string are made beside the camera and the string, which stay where they are", () => {
    const n = night();
    n.step(3);
    const camera = n.lay("bought.1", "camera", 0.2, 0.1);
    const string = n.lay("bought.2", "firecrackers", -0.2, 0.1);
    n.step(30);
    n.world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }, { id: "made.2", kind: "firecracker", count: 1, from: "bought.2" }];
    n.step(1);
    const print = thingById(n.world.things, "made.1")!;
    const cracker = thingById(n.world.things, "made.2")!;
    expect(print.kind).toBe("print");
    expect(cracker.kind).toBe("firecracker");
    // Each is made beside what it came out of, off its end nearer the player, clear of its outline, and not in it.
    for (const [made, from] of [[print, camera], [cracker, string]] as const) {
      const gap = gapBetween(footprintOf(made), footprintOf(from));
      expect(gap).toBeGreaterThan(MADE.besideM - 1e-9);
      expect(gap).toBeLessThan(0.04);
      expect(made.p[2]).toBeGreaterThan(from.p[2]);
      // At its height (less the fall of the one tick since).
      expect(Math.abs(made.p[1] - from.p[1])).toBeLessThan(0.005);
    }
    const cameraAt = [camera.p[0], camera.p[2]];
    const stringAt = [string.p[0], string.p[2]];
    const crackerAt = [cracker.p[0], cracker.p[2]];
    n.step(180);
    expect(seen(camera)).toBe(true);
    expect(seen(string)).toBe(true);
    console.log(`MEASURED 180 ticks on: the print lies ${Math.hypot(print.p[0] - camera.p[0], print.p[2] - camera.p[2]).toFixed(3)} m from the camera's middle, its underside ${(print.p[1] - kindOf("print").size[1] / 2 - TABLE.feltY).toFixed(4)} m over the felt, at rest ${print.asleep}; the camera has moved ${Math.hypot(camera.p[0] - cameraAt[0], camera.p[2] - cameraAt[1]).toFixed(4)} m. The cracker lies ${Math.hypot(cracker.p[0] - string.p[0], cracker.p[2] - string.p[2]).toFixed(3)} m from the string's middle and ${Math.hypot(cracker.p[0] - crackerAt[0], cracker.p[2] - crackerAt[1]).toFixed(4)} m from where it was made, at rest ${cracker.asleep}; the string has moved ${Math.hypot(string.p[0] - stringAt[0], string.p[2] - stringAt[1]).toFixed(4)} m.`);
    // Nothing is pushed: what they came out of has not moved, and the cracker lies where it was made.
    expect(Math.hypot(camera.p[0] - cameraAt[0], camera.p[2] - cameraAt[1])).toBeLessThan(1e-6);
    expect(Math.hypot(string.p[0] - stringAt[0], string.p[2] - stringAt[1])).toBeLessThan(1e-6);
    expect(Math.hypot(cracker.p[0] - crackerAt[0], cracker.p[2] - crackerAt[1])).toBeLessThan(0.005);
    expect(print.asleep && cracker.asleep).toBe(true);
    for (const t of [print, cracker]) {
      expect(t.p.every(Number.isFinite)).toBe(true);
      expect(seen(t)).toBe(true);
    }
    // A print the shop no longer keeps is named in `gone` by its row's id, and is taken away.
    n.world.shop.gone = ["made.1"];
    n.step(1);
    expect(print.where).toBe("away");
    expect(seen(cracker)).toBe(true);
  });

  it("a row makes nothing when it names no kind of the table's, no thing in the world, no count, or an id already made; and never more than nine", () => {
    const n = night();
    n.step(3);
    n.lay("bought.1", "quarters", 0.2, 0.1);
    n.step(10);
    const before = n.world.things.list.length;
    const bad = [
      { id: "made.1", kind: "no-such-kind", count: 1, from: "bought.1" },
      { id: "made.2", kind: "quarter", count: 1, from: "bought.99" },
      { id: "made.3", kind: "quarter", count: 0, from: "bought.1" },
      { id: "made.4", kind: "quarter", count: Number.NaN, from: "bought.1" },
      { id: "", kind: "quarter", count: 1, from: "bought.1" },
    ];
    n.world.shop.made = bad;
    n.step(1);
    expect(n.world.things.list.length).toBe(before);
    n.world.shop.made = [{ id: "made.5", kind: "quarter", count: 40, from: "bought.1" }];
    n.step(1);
    expect(madeBy(n.world, "made.5")).toHaveLength(MADE.countMost);
    // The same row seen a second time (a take cut and played on over the tick) makes nothing more.
    n.world.shop.made = [{ id: "made.5", kind: "quarter", count: 40, from: "bought.1" }];
    n.step(1);
    expect(madeBy(n.world, "made.5")).toHaveLength(MADE.countMost);
  });

  it("in a night the shop's own engine plays: a roll bought, served and cracked leaves loose quarters in world.things and no roll", () => {
    const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;
    // B10219: keep the old press as a negative control. Sal is still reaching
    // under the table at 600; use the actual roll the first tick it lies there.
    const crack = use({ item: "quarters", kind: "crack_roll" });
    const play = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:quarters"] }, { tick: 600, presses: [crack] }] });
    const w = play.engine.world;
    const early: number[] = [];
    const delivery = stepToDelivered(w, () => play.engine.step(1), "quarters", () => {
      if (w.shop.made.length || w.things.list.some(t => t.kind === "quarter")) early.push(w.tick);
    });
    console.log("MEASURED quarters delivery", delivery);
    expect(deliveredFaults(delivery)).toEqual([]);
    expect(early).toEqual([]);
    expect(play.set.shop.refusedPresses()).toContainEqual({ tick: play.startTick + 600, press: crack, why: "not served tonight" });
    play.setSource(scriptedSource([{ tick: w.tick, presses: [crack] }], config));
    let madeTick = -1;
    let row: { id: string; kind: string; count: number; from: string } | null = null;
    // Keep the original two seconds of observation after the crack.
    for (let i = 0; i < 2 * config.clock.tickHz; i++) {
      play.engine.step(1);
      if (w.shop.made.length) {
        expect(w.shop.made, "one made row in the tick").toHaveLength(1);
        expect(madeTick, "only one made tick").toBe(-1);
      }
      if (w.shop.made.length > 0 && madeTick < 0) { madeTick = w.tick; row = { ...w.shop.made[0] }; }
    }
    expect(row).not.toBe(null);
    expect(madeTick).toBe(delivery.lyingTick + 1);
    expect(row).toMatchObject({ from: delivery.uid, kind: "quarter", count: MADE.countMost });
    const quarters = w.things.list.filter((t) => t.data?.made === row!.id);
    console.log(`MEASURED in night.later: the shop named ${JSON.stringify(row)} on tick ${madeTick}; ${quarters.length} quarter(s) in world.things after, ${quarters.filter((t) => t.where !== "away").length} in view; the roll is ${thingById(w.things, row!.from)?.where}`);
    expect(quarters).toHaveLength(row!.count);
    expect(quarters.every((t) => t.kind === "quarter" && t.owner === "You")).toBe(true);
    expect(thingById(w.things, row!.from)?.where).toBe("away");
  });
});
