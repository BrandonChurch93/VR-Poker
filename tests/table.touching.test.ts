// TWO THINGS PUSHED APART COME TO REST (a finding on the way to the lead's B1235, 1, Dec 5, 2026).
//
// MEASURED before the mend: a glass put down against a die. `pushApart` moved them apart to their radii's sum,
// 0.047 m, and they came to lie 0.046999999999999986 m apart; that is under the sum by a rounding, so the next
// tick pushed again (a push of 1.4e-17 m, which moves neither) and woke both. Neither slept: both awake at
// tick 390, when the reading stopped. A thing that does not sleep is stepped on every tick.
// The mend: two things nearer than a millionth of a millimetre to touching are apart (TOUCHING_M, things.ts).
// Nothing is drawn. Read in Node, not in a headset.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type ThingsSlice } from "../src/core/world";
import { TABLE, halfOf, hold, qLying, radiusOf, release, system, thingById } from "../src/scenes/table";

const makeWorld = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  return { things: world.things, step };
};
const putDown = (things: ThingsSlice, t: Thing, x: number, z: number) => {
  expect(hold(things, t.id, "right", { p: [x, TABLE.feltY + 0.02, z], q: qLying(0) })).toBe(true);
  t.p = [x, TABLE.feltY + halfOf(t) + 0.02, z];
  t.q = qLying(0);
  release(things, t.id, [0, 0, 0]);
};

describe("two things that are pushed apart come to rest", () => {
  it("a glass put down against a die, from eight sides and four depths: both sleep within 300 ticks, apart by their radii's sum", () => {
    const made = makeWorld();
    const { things } = made;
    const glass = thingById(things, "glass.You")!;
    const die = thingById(things, "dice.0")!;
    const sum = radiusOf(glass) + radiusOf(die);
    let cases = 0;
    let mostTicks = 0;
    let leastM = Infinity;
    for (let side = 0; side < 8; side++) {
      for (const inM of [0.001, 0.004, 0.01, 0.02]) {
        // The die on the open felt on the player's side, clear of every thing; the glass let go `inM` inside it.
        putDown(things, die, -0.15, 0.36);
        for (let i = 0; i < 200 && !die.asleep; i++) made.step();
        expect(die.asleep, "the die alone sleeps").toBe(true);
        const a = (side * Math.PI) / 4;
        const label = `the glass let go ${inM * 1000} mm inside the die, from ${side * 45} degrees`;
        putDown(things, glass, die.p[0] + Math.cos(a) * (sum - inM), die.p[2] + Math.sin(a) * (sum - inM));
        let ticks = 0;
        for (; ticks < 300 && !(glass.asleep && die.asleep); ticks++) made.step();
        expect([glass.asleep, die.asleep], `${label}: both asleep within 300 ticks`).toEqual([true, true]);
        const apart = Math.hypot(glass.p[0] - die.p[0], glass.p[2] - die.p[2]);
        expect(apart, `${label}: apart`).toBeGreaterThanOrEqual(sum - 1e-9);
        mostTicks = Math.max(mostTicks, ticks);
        leastM = Math.min(leastM, apart);
        cases++;
      }
    }
    expect(cases).toBe(32);
    console.log(`${cases} put-downs of the glass against the die: both asleep in at most ${mostTicks} ticks; the least distance between their middles ${leastM} m for radii's sum ${sum} m`);
  });
});
