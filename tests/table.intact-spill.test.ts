import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Pose } from "../src/core/world";
import { stepBroken } from "../src/scenes/table/acts";
import { stepLiquids } from "../src/scenes/table/glass";
import { POUR, litresOf, lostByLean, stepPours, wetSpotsOf } from "../src/scenes/table/pour";
import { makeThing } from "../src/scenes/table/things";

const clock = clockNumbers();
const gap = Math.round(POUR.gapSeconds * clock.tickHz);
const away: Pose = { p: [0, 1.2, 1], q: [0, 1, 0, 0] };
const watching: Pose = { p: away.p, q: [-Math.sin(0.2), 0, 0, Math.cos(0.2)] };

it("tidies only idle, unseen landings of an intact bottle between hands (kit/13 §7)", () => {
  const world = emptyWorld(config, config.seed);
  const bottle = makeThing(world.things, "whiskey_bottle", [-0.2, 1.2, 0], {
    q: [1, 0, 0, 0], data: { fill: 1 },
  });
  const spots = () => {
    const rows: number[] = [];
    wetSpotsOf(world.things, (x, _y, _z, litres, _at, on) => {
      expect(on).toBe("felt");
      expect(litres).toBeGreaterThan(0);
      rows.push(x);
    });
    return rows;
  };
  const pour = (tick: number) => {
    stepLiquids(world.things, lostByLean);
    stepPours(world.things, tick, clock.tickHz);
  };
  world.game.view = { stage: "none", handNumber: 1 } as never;
  world.hands.head = away;
  pour(1);
  bottle.p[0] = 0.2;
  const end = gap + 5;
  for (let tick = 2; tick <= end; tick++) {
    pour(tick);
    stepBroken(world, away, tick, clock);
  }
  // The first landing is already old but the same source is still pouring.
  const both = [-0.2, 0.2];
  expect(bottle.data.pourTick).toBe(end);
  expect(spots()).toEqual(both);
  bottle.q = [0, 0, 0, 1];
  pour(end + 1);
  const fill = bottle.data.fill;
  const spilled = Number(bottle.data.wetL);
  expect(Number(fill) * litresOf(bottle.kind) + spilled).toBeCloseTo(litresOf(bottle.kind), 10);
  stepBroken(world, away, end + gap, clock);
  expect(spots()).toEqual(both);
  let tick = end + gap;
  const keep = (raw: Pose | undefined, derived: Pose | undefined, fov?: number) => {
    world.hands.head = derived!;
    stepBroken(world, raw, ++tick, clock, fov);
    expect(spots()).toEqual(both);
  };
  world.game.view = { stage: "draw", handNumber: 1 } as never;
  keep(away, away);
  world.game.view = { stage: "none", handNumber: 0 } as never;
  keep(away, away);
  world.game.view = { stage: "none", handNumber: 1 } as never;
  keep(undefined, away, 60);
  keep(away, undefined, 60);
  keep({ p: away.p, q: [0, 0, 0, 0] }, away, 60);
  keep(away, { p: [0, NaN, 1], q: away.q }, 60);
  keep(watching, away, 60);
  keep(away, watching, 60);
  // No desktop edge: the centre of the left patch is behind the eye, but its edge is not clear.
  const right: Pose = { p: [-0.19, 1.2, 0], q: [0, -Math.SQRT1_2, 0, Math.SQRT1_2] };
  keep(right, right);
  right.p = [0, 1.2, 0];
  world.hands.head = right;
  stepBroken(world, right, ++tick, clock);
  expect(spots(), "only the right-hand landing stays visible").toEqual([0.2]);
  world.hands.head = away;
  stepBroken(world, away, ++tick, clock);
  expect(spots()).toEqual([]);
  expect(bottle.data).toMatchObject({ fill, neck: 0, wetL: spilled, wetTick: end });
  expect(bottle.where).not.toBe("away");
  expect(bottle.data.wetPending).toBeUndefined();
});
