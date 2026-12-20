import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Quat, type Vec3 } from "../../src/core/world";
import { footprintOf, gapBetween, hold, qLying, release, system, thingById, yawOf } from "../../src/scenes/table";

// B14827 original mouse route: last held opener pose at 1667. Keep the real
// tilt, not just the planar yaw used when looking for somewhere to put it.
const q: Quat = [-0.32483008905006566, -0.7057639762088873, 0.32054168919462644, -0.5418815817333186];
it.each(["left", "right"] as const)("a %s-hand vertical opener drop clear of the house card stays put", side => {
  const world = emptyWorld(config, config.seed);
  const ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  const things = world.things;
  const opener = thingById(things, "bottle_opener")!;
  const house = thingById(things, "house_card")!;
  const p: Vec3 = [0.1414807, 0.7607146, 0.3220531];
  expect(hold(things, opener.id, side, { p, q })).toBe(true);
  opener.p = [...p];
  opener.q = [...q];
  const card = footprintOf(house);
  const yaw = yawOf(q);
  const tilted = gapBetween(footprintOf(opener), card);
  const laid = gapBetween(footprintOf({ ...opener, q: qLying(yaw) }), card);
  expect(tilted).toBeGreaterThan(0);
  expect(laid).toBeGreaterThan(0.005);
  release(things, opener.id, [0, 0, 0]);
  let drift = 0, speed = 0;
  for (let tick = 0; tick < 45; tick++) {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    drift = Math.max(drift, Math.hypot(opener.p[0] - p[0], opener.p[2] - p[2]));
    speed = Math.max(speed, Math.hypot(opener.v[0], opener.v[2]));
  }
  console.log({ side, tilted, laid, drift, speed });
  expect(opener.asleep).toBe(true);
  expect(footprintOf(house)).toEqual(card);
  expect(yawOf(opener.q)).toBeCloseTo(yaw, 12);
  expect(drift).toBe(0);
  expect(speed).toBe(0);
});

it("a genuine overlap still slides off the house card", () => {
  const world = emptyWorld(config, config.seed);
  const ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  const things = world.things;
  const opener = thingById(things, "bottle_opener")!;
  const house = thingById(things, "house_card")!;
  const p: Vec3 = [0.110, 0.7607146, 0.3220531];
  expect(hold(things, opener.id, "left", { p, q })).toBe(true);
  opener.p = [...p];
  opener.q = [...q];
  const card = footprintOf(house);
  expect(gapBetween(footprintOf(opener), card)).toBe(0);
  expect(gapBetween(footprintOf({ ...opener, q: qLying(yawOf(q)) }), card)).toBe(0);
  release(things, opener.id, [0, 0, 0]);
  for (let tick = 0; tick < 45; tick++) {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
  }
  expect(opener.asleep).toBe(true);
  expect(footprintOf(house)).toEqual(card);
  expect(gapBetween(footprintOf(opener), card)).toBeGreaterThanOrEqual(0.003);
});
