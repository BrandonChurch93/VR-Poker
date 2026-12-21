import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { KINDS, TABLE, makeThing, mouthPointOf, qAxis } from "../../src/scenes/table";
import { createShopEngine } from "../../src/shop/engine";
import { shopRocketOf } from "../../src/shop/rocket";

// Start at the accepted use, not the wick detector. The order that launches is
// deliberately second in the things list; the first can even be a spent rocket.
const kind = "bottle_rocket";
const launch = { item: kind, kind: "launch" } as const;
function stage() {
  const world = emptyWorld(config, 19);
  world.tick = 101;
  const shop = createShopEngine({ startTick: world.tick });
  const order = (uid: string, x: number) => {
    shop.buying.purchaseHistory.push({ uid, itemId: kind, tick: 99, priceDollars: 30 });
    shop.buying.looseItems.push({ uid, itemId: kind, spawnedAtTick: 99, inView: true,
      onTable: true, broken: false, confiscatedByVince: false, flags: {} });
    return makeThing(world.things, kind, [x, TABLE.feltY + KINDS.bottle_rocket.size[1] / 2, 0.18],
      { id: uid, owner: "You", data: { bought: uid, item: kind, on: "felt" } });
  };
  const spare = order("bought.1", 0.22);
  const motor = order("bought.2", -0.15);
  return { world, shop, spare, motor };
}

it.each(["held", "mounted"])("locates only the %s order's own launch sounds, once", mode => {
  const { world, shop, spare, motor } = stage();
  const mounted = mode === "mounted";
  if (mounted) {
    spare.where = "away";
    const bottle = makeThing(world.things, "whiskey_bottle",
      [motor.p[0], TABLE.feltY + KINDS.whiskey_bottle.size[1] / 2, motor.p[2]],
      { owner: "You", data: { fill: 0, sealed: false, on: "felt" } });
    motor.p = mouthPointOf(bottle);
    motor.q = qAxis([0, 0, 1], Math.PI / 2);
    Object.assign(motor.data, { on: "bottle", rocketBottle: bottle.id, rocketX: bottle.p[0], rocketZ: bottle.p[2] });
  } else {
    motor.p[1] += 0.2;
    motor.where = "hand";
    motor.heldBy = "right";
    world.hands.right.holds = motor.id;
  }
  const start = [...motor.p];
  const context = { uid: motor.id, kind } as const;
  const use = () => shop.useItem(launch, context, motor.id, mounted);
  expect(use().effect.blocked).not.toBe(true);
  expect(use().effect.blocked).toBe(true);
  const cursor = shop.syncWorld(world);
  expect(shopRocketOf(world)).toMatchObject({ thing: motor.id, since: 101, from: { p: start } });
  if (!mounted) expect(motor.where).toBe("away");
  shop.syncWorld(world, cursor);
  const rows = world.sound.events.filter(s => s.id.startsWith("rocket."));
  expect(rows.map(s => s.id)).toEqual(mounted ? ["rocket.launch"] : ["rocket.launch", "rocket.skitter"]);
  motor.p[0] += 0.25;
  for (const row of rows) {
    expect(row).toMatchObject({ at: start, tick: 101, source: kind, action: "play", loop: false, key: null });
    expect(row.at).not.toEqual(spare.p);
  }
});

it.each(["absent", "old", "nonfinite"])("keeps the existing placement for an %s flight snapshot", state => {
  const { world, shop, spare, motor } = stage();
  if (state === "absent") motor.where = "away";
  if (state === "nonfinite") motor.p[1] = NaN;
  shop.useItem(launch, { uid: motor.id, kind }, motor.id);
  if (state === "old") {
    const cursor = shop.syncWorld(world);
    world.tick++;
    shop.sounds.push({ id: "rocket.launch", source: kind, tick: world.tick });
    shop.syncWorld(world, cursor);
  } else shop.syncWorld(world);
  const row = world.sound.events.find(s => s.id === "rocket.launch" && s.tick === world.tick);
  expect(row?.at).toEqual(spare.p);
});
