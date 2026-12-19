// B12351. Supply only the offer and mirrored pickup positions. The mouse,
// hand, grip and move reader decide the rest (including the settle timer).
import { afterEach, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HAND_SIDES, type Vec3, type World } from "../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../src/hands/bench";
import { dist, qAngle, rot } from "../src/hands/math";
import { carryPose } from "../src/hands/poses";
import { shoulderFor } from "../src/hands/sleeve";
import { BOUND, HOVER, mouseHands, mouseKeys } from "../src/hands/sources/mouse";

const hz = config.clock.tickHz;
const commit = Math.round(config.game.commitSeconds * hz);
const felt = config.seat.tableHeightM;

const wasBound = BOUND.on, wasHover = HOVER.onArm;
afterEach(() => {
  BOUND.on = wasBound;
  HOVER.onArm = wasHover;
});
it.each(HAND_SIDES.flatMap(side => [false, true].map(bound => ({ side, bound }))))(
  "$side, bound=$bound: the keys turn in the grip, come home without a wager and stake once on release", ({ side, bound }) => {
  HOVER.onArm = true;
  BOUND.on = bound;
  const b = handsBench({ seed: 1987 });
  const { table, world, engine } = b;
  const mouse = mouseHands(config, table.port);
  const sign = side === "left" ? -1 : 1;
  const { id } = table.put(world, "keys", sign * 0.28, 0.42, {}, "You");
  const keys = () => table.port.shape(world, id)!;
  const eye = () => rot(keys().q, [0, 1, 0]);
  const aim = (at: Vec3) => {
    const [x, y] = mouse.screenOf(at)!;
    mouse.push(world.tick, { type: "move", x, y });
  };
  engine.setSource(mouse);
  world.game.view = { stage: "keys_offer", keysHand: true, nightOver: false } as World["game"]["view"];
  const stakes: number[] = [];
  let settled = -1;
  let step = 0, turn = 0, deep = 0, off = 0, reach = 0, below = 0, gap = Infinity;
  const wait = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = world.tick;
      const hand = world.hands[side];
      const { p, q } = hand.wrist;
      const held = hand.holds === id;
      b.tick();
      if (world.hands.moves.some(m => m.do === "stake_keys")) stakes.push(tick);
      if (settled < 0 && table.port.pastTheLine(world).keys) settled = tick;
      const next = world.hands[side];
      // Include the release and the empty hand's return. In the desktop
      // replay a parked pointer pulled it beyond 0.81 m AFTER the stroke.
      for (const which of HAND_SIDES) {
        const { wrist } = world.hands[which];
        reach = Math.max(reach, dist(shoulderFor(which, wrist), wrist.p));
      }
      // Tick zero supplies the first mouse pose, replacing the empty
      // world's placeholder. Only two mouse poses define a wrist step.
      if (tick > 0) step = Math.max(step, dist(p, next.wrist.p));
      if (!held || next.holds !== id) continue;
      turn = Math.max(turn, qAngle(q, next.wrist.q));
      deep = Math.max(deep, skinDepth(world, side, table));
      off = Math.max(off, thumbFromSeat(world, side, table) ?? 0);
      below = Math.max(below, underFelt(world, table));
      const clear = clearances(world);
      gap = Math.min(gap, clear.hands, clear.head);
    }
  };
  if (mouse.active() !== side) {
    const code = mouseKeys.keys.find(k => k.do === "switch")!.codes[0]!;
    mouse.push(0, { type: "key", code, down: true });
    mouse.push(3, { type: "key", code, down: false });
    wait(20);
  }
  const take = () => {
    aim(keys().p);
    wait(25);
    mouse.push(world.tick, { type: "down" });
    wait(85);
    expect(world.hands[side].holds).toBe(id);
    // The ordinary pickup already pitches the fingers up a little. Compare
    // that grip to the actual wrist instead of treating it as flat felt.
    const normal = carryPose(side, config, keys(), keys().p);
    const up: Vec3 = [0, 1, 0];
    expect(eye()[1]).toBeCloseTo(rot(normal.q, up)[1], 4);
  };
  const across = (farSide: boolean) => {
    // The near aim mirrors the keys hand in hands.mouse-table. For the
    // wager, leave the pointer parked over the opposite half of the pot.
    aim(farSide ? [-sign * 0.07, felt, 0.06] : [sign * 0.02, felt, 0.05]);
    wait(100 + commit);
    expect(world.hands[side].holds).toBe(id);
    // Show the ring INSIDE the line on the near side before withdrawing.
    // On the far side it may need the final stroke to cross the line.
    if (!farSide) expect(Math.hypot(keys().p[0], keys().p[2])).toBeLessThan(table.port.layout(world).lineRadius);
    expect(Math.abs(eye()[1])).toBeLessThan(0.5);
    expect(stakes).toEqual([]);
  };
  take();
  across(false);
  aim([sign * 0.23, felt, 0.38]);
  wait(90);
  mouse.push(world.tick, { type: "up" });
  wait(120 + commit);
  expect(world.hands[side].holds).toBeNull();
  expect(eye()[1]).toBeGreaterThan(0.99);
  expect(settled).toBe(-1);
  expect(stakes).toEqual([]);
  take();
  across(true);
  mouse.push(world.tick, { type: "up" });
  wait(120 + 2 * commit);
  expect(settled).toBeGreaterThan(0);
  expect(stakes).toEqual([settled + commit]);
  expect(step).toBeGreaterThan(0);
  // The recorded wrist positions, not just the unrounded target, must meet the limit.
  expect(step * hz).toBeLessThanOrEqual(2.2);
  expect(turn).toBeLessThan(Math.PI / 6);
  expect(reach).toBeLessThanOrEqual(BOUND.reachM);
  expect(deep * 1000).toBeLessThanOrEqual(config.hands.checks.skinDeepMm);
  expect(off * 1000).toBeLessThanOrEqual(config.hands.checks.thumbSeatMm);
  expect(below).toBeLessThanOrEqual(1e-6);
  expect(gap).toBeGreaterThanOrEqual(0);
});
