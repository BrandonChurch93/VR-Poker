/**
 * SCRATCH, OF NO RECORD. Not a bar: it counts and prints.
 * CASE 1 of the lid: one of the five let-go things (the roll) let go with no speed INSIDE the cigar box's open lid.
 * Counted on every count until it rests: is any part of the roll inside the lid's solid; the first place of its way.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type World } from "../src/core/world";
import { alsoOf, halfOf, hold, release, system } from "../src/scenes/table";

const clock = clockNumbers();
const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, step, tick: () => tick };
};

describe("the lid, CASE 1: the roll let go with no speed inside the open lid (scratch, of no record)", () => {
  for (const side of [-1, 1] as const) {
    it(`let go ${side < 0 ? "behind" : "before"} the lid's middle: counted, printed`, () => {
      const n = setUp(1987);
      n.step(2);
      const box = n.things.list.find((t) => t.kind === "cigar_box")!;
      const roll = n.things.list.find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table")!;
      const lid = alsoOf(box)!;
      expect(lid, "the box has its second solid").not.toBeNull();
      // Taken in the right hand and carried into the lid's solid, a third of its half depth to one side of its middle.
      expect(hold(n.things, roll.id, "right", { p: [roll.p[0], roll.p[1], roll.p[2]], q: [roll.q[0], roll.q[1], roll.q[2], roll.q[3]] })).toBe(true);
      roll.p = [lid.x, (lid.y0 + lid.y1) / 2, lid.z + side * lid.hz / 3];
      const from = [roll.p[0], roll.p[1], roll.p[2]];
      release(n.things, roll.id, [0, 0, 0]);
      const inLid = () => roll.p[1] - halfOf(roll) < lid.y1 && roll.p[1] + halfOf(roll) > lid.y0 && Math.abs(roll.p[0] - lid.x) < lid.hx && Math.abs(roll.p[2] - lid.z) < lid.hz;
      let inside = 0;
      let first: number[] | null = null;
      let rested = -1;
      for (let i = 0; i < 600 && rested < 0; i++) {
        n.step();
        if (!first) first = [roll.p[0], roll.p[1], roll.p[2]];
        if (inLid()) inside++;
        if (roll.heldBy === null && !roll.data.path && roll.asleep) rested = i;
      }
      const mm = (v: number) => (v * 1000).toFixed(1);
      console.log(`side ${side}: let go at (${from.map(mm).join(", ")}) mm; first place of its way (${first!.map(mm).join(", ")}) mm; counts with its middle inside the lid ${inside}; at rest after ${rested} counts at (${[roll.p[0], roll.p[1], roll.p[2]].map(mm).join(", ")}) mm; rule: ${String(roll.data.letGoRule ?? "none")}`);
      expect(rested, "it comes to rest inside 600 counts").toBeGreaterThanOrEqual(0);
    });
  }
});
