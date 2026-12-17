import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { createNight } from "../src/game/night";
import { stepPaths } from "../src/scenes/table/cards";
import { loseKeys, stakeKeys, stepKeysTaken, winKeys } from "../src/scenes/table/keysend";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { hold, release, releaseTo } from "../src/scenes/table/queries";
import { setTable } from "../src/scenes/table/setup";
import { layAt } from "../src/scenes/table/things";

const clock = clockNumbers();
const start = 120;
const table = () => {
  const world = emptyWorld(config, 96);
  const { things, men: { Sal } } = world;
  setTable(things);
  const ring = things.list.find(t => t.kind === "keys")!;
  const die = things.list.find(t => t.kind === "die")!;
  const home = [...ring.p] as const;
  const view = createNight({ seed: world.seed }).game.view();
  world.game.view = { ...view, player: { ...view.player, hasKeys: false } };
  const putIn = () => {
    layAt(things, ring, -0.06, 0.04, ring.q);
    stakeKeys(things, start, clock);
    expect(ring).toMatchObject({ owner: null, where: "table", data: { spot: "pot", path: false } });
  };
  const finish = (from: number, owner: "Sal" | "You") => {
    for (let tick = from; tick <= from + 2 * clock.tickHz; ++tick) {
      stepKeysTaken(world, "Sal", tick, clock);
      stepPaths(things, tick);
    }
    expect(things.list.filter(t => t.kind === "keys")).toEqual([ring]);
    expect(ring).toMatchObject({ owner, heldBy: null, where: "table", asleep: true, data: { path: false } });
    expect(ring.data.spot).toBeUndefined();
    expect(ring.data.keysLostAt).toBeUndefined();
    expect(ring.p[1]).toBeCloseTo(home[1], 6);
    if (owner === "Sal") expect(ring.p[2]).toBeLessThan(-0.2);
    expect(things.happened.filter(e => e.what === "landed" && e.id === ring.id)).toHaveLength(1);
  };
  return { world, things, ring, die, Sal, home, putIn, finish };
};

describe("the one car key ring", () => {
  it("uses the second drop, not a stale destination, and ignores an extra button-up or stake", () => {
    const { things, ring, home, putIn, finish } = table();
    Object.assign(ring.data, { toX: 0.33, toZ: 0.15, letGo: true, letGoRefused: true });
    putIn();
    const before = structuredClone(ring);
    release(things, ring.id, [3, 0, 2]);
    expect(releaseTo(things, ring.id, [0.1, 0.3])).toBe(false);
    stakeKeys(things, start + 1, clock);
    expect(ring).toEqual(before);
    expect(ring.data.letGoRefused).toBeUndefined();
    expect([ring.p[0], ring.p[2]]).toEqual([-0.06, 0.04]);
    winKeys(things, start + 2, clock);
    winKeys(things, start + 3, clock);
    expect(ring.data.pathT0).toBe(start + 2);
    finish(start + 2, "You");
    expect(ring.p).toEqual(home);
  });

  it.each(["left", "right"] as const)("Y from the %s grip is one path even if the user releases during the slide", side => {
    const { things, ring } = table();
    expect(hold(things, ring.id, side, { p: [-0.23, 0.84, 0.3], q: ring.q })).toBe(true);
    stakeKeys(things, start, clock);
    const first = structuredClone(ring);
    expect(first).toMatchObject({ heldBy: null, data: { spot: "pot", path: true } });
    release(things, ring.id, [1, 1, -2]);
    stakeKeys(things, start + 1, clock);
    expect(ring).toEqual(first);
    for (let t = start; t <= start + 2 * clock.tickHz; t++) stepPaths(things, t);
    expect(ring).toMatchObject({ owner: null, where: "table", asleep: true, data: { spot: "pot", path: false } });
    expect(Math.hypot(ring.p[0], ring.p[2])).toBeLessThan(0.16);
  });

  it("returns beside an occupied home without moving the die or stacking the ring on it", () => {
    const { things, ring, die, home, putIn, finish } = table();
    putIn();
    layAt(things, die, home[0], home[2], die.q);
    const fixed = [...die.p];
    winKeys(things, start + 1, clock);
    finish(start + 1, "You");
    expect(die.p).toEqual(fixed);
    expect(gapBetween(footprintOf(die), footprintOf(ring))).toBeGreaterThan(0);
    expect(Math.hypot(ring.p[0] - home[0], ring.p[2] - home[2])).toBeLessThan(0.15);
  });

  it("does not move a pending ring until the player's loss is explicit", () => {
    const { world, things, ring, putIn, finish } = table();
    putIn();
    loseKeys(things, "Sal", start);
    const lost = world.game.view!;
    const before = structuredClone(ring);
    // The hands bench can supply the stage but not the player's stake.
    const stageOnly = { stage: "keys_offer", keysHand: true } as typeof lost;
    let tick = start + 6 * clock.tickHz;
    for (const view of [null, stageOnly, { ...lost, player: { ...lost.player, hasKeys: true } }]) {
      world.game.view = view;
      stepKeysTaken(world, "Sal", tick++, clock);
      expect(ring).toEqual(before);
    }
    world.game.view = lost;
    finish(tick, "Sal");
  });

  it.each(["missing", "queued", "interrupted"])("settles once without inventing a grab when Sal's take is %s", how => {
    const { world, things, Sal, ring, putIn, finish } = table();
    putIn();
    loseKeys(things, "Sal", start);
    if (how === "queued") Sal.queue.push({ action: "take the keys", args: [], ticks: 80 });
    if (how === "interrupted") Object.assign(Sal, { action: "take the keys", actionSince: start, actionUntil: start + 100 });
    const delay = how === "queued" ? 5 * clock.tickHz : how === "missing" ? 2 * clock.tickHz / clock.puppetStepHz : 1;
    for (let tick = start; tick < start + delay; tick++) stepKeysTaken(world, "Sal", tick, clock);
    expect(ring.data.path).toBe(false);
    if (how === "interrupted") {
      expect(ring.data.keysSince).toBe(start);
      Sal.action = "idle";
    }
    loseKeys(things, "Sal", start + delay);
    stepKeysTaken(world, "Sal", start + delay, clock);
    expect(ring.data.path).toBe(true);
    expect(ring.data.mvSeat).toBeUndefined();
    finish(start + delay, "Sal");
  });

  it("rechecks the dealer's landing if the player puts a die there while the take is queued", () => {
    const { world, things, Sal, ring, die, putIn, finish } = table();
    putIn();
    loseKeys(things, "Sal", start);
    Sal.queue.push({ action: "take the keys", args: [], ticks: 80 });
    stepKeysTaken(world, "Sal", start, clock);
    layAt(things, die, Number(ring.data.keysToX), Number(ring.data.keysToZ), die.q);
    const fixed = [...die.p];
    Sal.queue.length = 0;
    Object.assign(Sal, { action: "take the keys", actionSince: start + 8, actionUntil: start + 88 });
    finish(start + 8, "Sal");
    expect(ring.data.mvKind).toBe("keys");
    expect(die.p).toEqual(fixed);
    expect(gapBetween(footprintOf(die), footprintOf(ring))).toBeGreaterThan(0);
  });
});
