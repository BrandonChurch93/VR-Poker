// B11291 / B11389. Once the other hand paid the ante, reaching straight to
// the handle pushed the boombox off the rail on tick 10 of the second reach.
import { expect, it } from "vitest";
import type { Vec3 } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table/kinds";
import { delta, pickupNight } from "./shop.pickup.helpers";

it("picks up a boombox from the rail before and after the other hand pays the ante", { timeout: 240_000 }, () => {
  const { world, mouse, step, button, key, activate, go, point, holder, take, release } = pickupNight([[30, "boombox"]]);
  const box = () => world.things.list.find(t => t.kind === "boombox" && t.data?.bought !== undefined);
  for (let i = 0; i < 7200 && !(box()?.asleep && box()?.where === "floor"); i++) step(1);
  step(60);
  const b = box()!;
  expect(b).toMatchObject({ where: "floor", asleep: true });
  const halfY = kindOf(b.kind).size[1] / 2;
  const top = (): Vec3 => [b.p[0], b.p[1] + halfY, b.p[2]];
  const look = () => (mouse.save() as { s: { yaw: number; pitch: number } }).s;
  const { yaw, pitch } = look();

  // Turn toward the floor delivery and lean down to the handle.
  const side = b.p[0] < 0 ? -1 : 1;
  if (side < 0) activate("left");
  go(-0.9 * side, 0.95, 5); button("down"); step(2);
  go(0.9 * side, -0.95, 20); button("up"); step(5);
  point(top(), 20); step(10); key("lean", true); step(60);
  point(top(), 6); step(20); button("down"); step(120);
  expect(holder(b), "floor pickup").not.toBeNull();
  step(80); key("lean", false); step(80);
  const felt: Vec3 = [0.15, TABLE.feltY, 0.3];
  point(felt, 60); step(120); point(felt, 30); step(220);
  release(b, 900, 90);

  // Reverse the look by dragging on empty space. Never reset the hands.
  for (let r = 0; r < 4; r++) {
    const dyaw = look().yaw - yaw, dpitch = look().pitch - pitch;
    if (Math.hypot(dyaw, dpitch) <= 0.002) break;
    const dx = dyaw / 1.0472, dy = -dpitch / 0.5236;
    const sx = dx > 0 ? -0.6 : 0.6, sy = dy > 0 ? -0.9 : 0.9;
    go(sx, sy, 5); button("down"); step(2);
    go(sx + dx, sy + dy, 20); button("up"); step(30);
  }
  go(0, -0.2, 20); step(60);
  const mark: Vec3 = [...b.p];
  expect(Math.hypot(mark[0], mark[2]), "on the outer rail").toBeGreaterThan(0.5);
  function handle(label: string) {
    const others = world.things.list.filter(t => t.id !== b.id && t.heldBy === null)
      .map(t => [t, [...t.p] as Vec3] as const);
    point(top(), 20, 0.98); step(10);
    const grip = take(b, label);
    expect(grip?.hand, label).toBe("right");
    expect(others.filter(([t, p]) => t.heldBy === null && delta(t.p, p) > 0.001).map(([t]) => t.id),
      label + ": neighbours moved over 1 mm").toEqual([]);
    return grip!.tick;
  }
  const direct = handle("before ante");
  expect(direct, "unobstructed approach stays direct").toBe(47);
  step(380); release(b, 900, 60);

  const potBefore = Number(world.game.view?.potStacks);
  const pile = world.things.list.filter(t => t.owner === "You" && t.kind === "stack" && t.heldBy === null && t.where === "table")
    .sort((a, b) => b.p[1] - a.p[1])[0];
  expect(pile).toBeDefined();
  point(pile.p, 20); step(10); button("down");
  for (let i = 0; i < 240 && !holder(pile); i++) step(1);
  expect(holder(pile), "the left hand pays").toBe("left");
  point([-0.04, TABLE.feltY, 0.09], 30); step(50); button("up");
  for (let i = 0; i < 600 && (world.hands.right.holds !== null || world.hands.left.holds !== null); i++) step(1);
  step(120);
  expect(Number(world.game.view?.potStacks)).toBe(potBefore + 1);
  expect(b.where).toBe("table");
  expect(delta(b.p, mark), "same position for both reaches").toBeLessThan(0.001);
  expect(mouse.active()).toBe("left");
  handle("after ante");
  release(b, 900, 60);
});
