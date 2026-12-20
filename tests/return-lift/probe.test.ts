import assert from "node:assert/strict";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { HOME_WAY, pathAt, pathEnd, stepPaths } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { FLOOR } from "../../src/scenes/table/landing";
import { CRATE, SEAT_HEIGHT_M, SIDE_TABLE, TABLE } from "../../src/scenes/table/layout";
import { bringBackStrays, grabbable } from "../../src/scenes/table/queries";
import { MEN_SOLIDS, isFree, makeThing } from "../../src/scenes/table/things";

const [width, height, depth] = kindOf("stack").size;
const corner = Math.hypot(width, depth) / 2;
const furniture = [SIDE_TABLE, CRATE, { ...FLOOR.chairBuilt, top: SEAT_HEIGHT_M }];
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Include the actual pickup tick and the space between successive poses.
// A centre-only rail test misses the end of the ten. A straight pull from
// the left floor cuts through the crate before it has cleared the top.
function clear(a: Vec3, b: Vec3) {
  for (let j = 0; j <= 20; j++) {
    const [x, y, z] = a.map((v, i) => v + (b[i] - v) * j / 20);
    const under = y - height / 2;
    assert(under >= -1e-9);
    if (under < TABLE.feltY + TABLE.railRise) assert(Math.hypot(x, z) >= TABLE.radius + corner);
    for (const box of furniture) if (under < box.top) {
      assert(Math.hypot(Math.max(box.x0 - x, x - box.x1, 0), Math.max(box.z0 - z, z - box.z1, 0)) >= corner);
    }
    for (const m of MEN_SOLIDS) assert(Math.hypot(x - m.x, z - m.z) >= m.r + corner);
  }
}

// Measured resting centres from the live seed 1987 throws, seed 96's
// second-hand desktop throw, then tight clearances at both side gaps.
it.each([
  [1.667381, 0.969704], [-1.177657, 1.218568], [0.717031, -1.350301],
  [1.643951, 0.965057], [0.4, 0.55], [-0.4, 0.55], [0.33, 0.94], [-0.33, 0.94],
  [-0.55, -0.39], [-1, 1.08], // a chord spanning the turn used to clip the rail or crate
  [2.361112, 1.915639], [-1.159818, 1.911550],
])("a free ten lifts from (%f, %f) to the unchanged throw", (x, z) => {
  const { things } = emptyWorld(config, 1987), clock = clockNumbers();
  const start: Vec3 = [x, height / 2, z];
  const t = makeThing(things, "stack", start, {
    owner: "You", where: "floor", data: { spot: "pile", pile: 0, stackExit: 0 },
  });
  const deadline = clock.tickHz * config.shop.returnSeconds;
  const pickup = deadline - 80;
  expect(bringBackStrays(things, pickup, clock)).toEqual([t.id]);
  expect(t.p).toEqual(start);
  const launch = Number(t.data.pathT0), hand: Vec3 = [Number(t.data.fromX), Number(t.data.fromY), Number(t.data.fromZ)];
  expect(pathEnd(t)).toBe(deadline);
  assert(launch >= pickup + 40);
  let peak = 0;
  for (let tick = pickup; tick <= launch; tick++) {
    const was = t.p;
    stepPaths(things, tick);
    assert(t.where === "man" && !isFree(t) && t.heldBy === null && !grabbable(things, t.p).length);
    assert(t.owner === "You" && t.data.spot === "pile" && things.list.length === 1);
    clear(was, t.p);
    peak = Math.max(peak, dist(was, t.p));
    if (tick < launch) expect(pathAt(things.list, t, pickup).p).toEqual(start);
  }
  expect(t.p).toEqual(hand);
  expect(t.data.waitX).toBeUndefined();
  expect(t.data.stackLiftTicks).toBeUndefined();
  // A far corner can be >2.8 m away with only 40 ticks available.
  // Bound that case by the straight-line minimum plus detour, not by
  // granting extra time or excluding the first transition.
  const minimum = dist(start, hand) / (launch - pickup);
  expect(peak).toBeLessThanOrEqual(Math.max(HOME_WAY.stepM, minimum + 0.002));
  stepPaths(things, launch + 1);
  expect(t.where).toBe("air");
  stepPaths(things, deadline);
  expect(t.where).toBe("table");
  expect(t.asleep && isFree(t)).toBe(true);
});

it("slides an overhanging corner out along the boards before lifting it over the rail", () => {
  const { things } = emptyWorld(config, 96);
  const t = makeThing(things, "stack", [0.32, height / 2, 0.55], {
    owner: "You", where: "floor", data: { spot: "pile", pile: 0 },
  });
  const radius = () => Math.hypot(t.p[0], t.p[2]);
  assert(radius() > TABLE.radius && radius() < TABLE.radius + corner);
  expect(bringBackStrays(things, 0, clockNumbers())).toEqual([t.id]);
  let out = false;
  for (let tick = 1; tick <= Number(t.data.pathT0); tick++) {
    const was = t.p;
    stepPaths(things, tick);
    assert(dist(was, t.p) <= HOME_WAY.stepM);
    if (out) clear(was, t.p);
    else {
      assert(t.p[1] < TABLE.feltY / 2);
      out = radius() >= TABLE.radius + corner;
    }
  }
  assert(out && t.p[1] > TABLE.feltY);
});
