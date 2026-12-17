import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type ThingHappening } from "../src/core/world";
import { TABLE, grabbable, halfOf, hold, isFree, keepOut, letFly, radiusOf, supportOf, system, thingById, undersideOf } from "../src/scenes/table";
import { placeBack } from "../src/scenes/table/queries";
import { makeBrokenDraw } from "../src/scenes/table/brokendraw";

it("one intact glass lands three times, shatters once and remains the same drawn debris after the return interval", () => {
  const world = emptyWorld(config, 42);
  const ctx = { clock: clockNumbers(), config, random: createRandom(42) };
  system.init(world, ctx);
  const { things } = world;
  const glass = thingById(things, "glass.You")!;
  const ids = () => things.list.filter(t => t.kind === "glass").map(t => t.id);
  const before = ids();
  const rows: ThingHappening[] = [];
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick++, ctx);
    rows.push(...things.happened.filter(r => r.id === glass.id));
  };
  expect(glass.data.broken).not.toBe(true);
  glass.p = keepOut([0.05, TABLE.feltY + 1.35, 0.1], halfOf(glass), radiusOf(glass));
  letFly(glass, [0, -1000, 0], [40, -30, 20]);
  while (!glass.asleep && tick < 600) step();
  const p = [...glass.p];
  const broke = glass.data.brokeTick;
  const check = () => {
    expect(ids()).toEqual(before);
    expect(thingById(things, "glass.You")).toBe(glass);
    expect(glass).toMatchObject({ where: "shards", asleep: true, heldBy: null, p, v: [0, 0, 0], data: { broken: true, fill: 0, brokeTick: broke } });
    expect(isFree(glass)).toBe(false);
    expect(undersideOf(glass)).toBeCloseTo(TABLE.feltY, 6);
    expect(supportOf(things.list, glass)).toBeCloseTo(TABLE.feltY, 6);
    const land = rows.filter(r => r.what === "landed");
    expect(land).toHaveLength(3);
    expect(land[0]).toMatchObject({ on: "felt", speed: 18 });
    const smash = rows.filter(r => r.cue === "glass.smash");
    expect(smash).toHaveLength(1);
    expect(smash[0]).toMatchObject({ on: "felt", speed: 18, at: land[0]!.at });
    expect(rows.some(r => r.what === "came_back")).toBe(false);
    const draw = makeBrokenDraw({ plain: true });
    try {
      draw.begin();
      draw.put(glass, glass.p, glass.q, world.tick);
      draw.end();
      expect(draw.group.userData.rows).toEqual([expect.objectContaining({ id: glass.id, position: p, brokeTick: broke, shardCount: 8 })]);
    } finally { draw.dispose(); }
  };
  check();
  expect(grabbable(things, glass.p, 0.2).some(g => g.id === glass.id)).toBe(false);
  expect(hold(things, glass.id, "left", world.hands.head)).toBe(false);
  expect(placeBack(things, glass.id, tick, ctx.clock)).toBe(false);
  for (let n = 0; n < 400; n++) step();
  check();
});
