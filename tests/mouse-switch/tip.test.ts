import { beforeAll, expect, it } from "vitest";
import { rot } from "../../src/hands/math";
import { readTheList } from "../../src/sound/testing/listread";
import { mouseNight } from "../table.mousepour.helpers";

beforeAll(async () => { await readTheList(); });

it("Tab mid-pour keeps the bottle in the outgoing hand but stops the stream", () => {
  const n = mouseNight(1987);
  const bottle = n.thing("whiskey_bottle");
  expect(n.take(bottle.id, true)).toBe(true);
  expect(n.to([0.3, n.thing("glass.You").p[1], 0.36], 40)).toBe(true);
  n.run(40);
  const wet = () => n.wets().reduce((sum, spot) => sum + spot.litres, 0);
  n.key("tip", true);
  for (let i = 0; i < 400 && wet() < 0.01; i++) n.run();
  expect(wet()).toBeGreaterThanOrEqual(0.01);
  expect(n.world.hands.right.holds).toBe(bottle.id);
  n.key("switch", true);
  n.run(2);
  n.key("switch", false);
  n.push({ type: "up" });
  n.key("tip", false);
  const released = n.world.tick;
  n.run(60);
  const settled = wet();
  n.run(90);
  expect(n.world.hands.right.holds).toBe(bottle.id);
  expect(n.world.hands.left.holds).toBeNull();
  // Same allowance for the last drops as table.mousepour.test.ts.
  expect(Number(bottle.data.pourTick) - released).toBeLessThanOrEqual(12);
  expect(wet()).toBeCloseTo(settled, 8);
  expect(rot(bottle.q, [0, 1, 0])[1]).toBeGreaterThan(0.99);
});
