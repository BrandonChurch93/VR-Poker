import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs, type World } from "../src/core/world";
import { initRoom, playerLitCigarTip, stepRoom, timing } from "../src/scenes/room";

const makeCtx = (seed = 11): Ctx => ({
  config,
  random: createRandom(seed),
  clock: clockNumbers(),
});

const emptyInputs = (tick = 0): Inputs => ({
  tick,
  head: { p: [0, 1.32, 0.72], q: [0, 0, 0, 1] },
  hands: {
    left: { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
    right: { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
  },
  presses: [],
});

const makeWorld = (seed = 11): { world: World; ctx: Ctx } => {
  const ctx = makeCtx(seed);
  const world = emptyWorld(config, seed);
  initRoom(world, ctx);
  return { world, ctx };
};

describe("room functional lifecycle and player cigar smoke (B8045 / B8064)", () => {
  it("dims the lamp smoothly on night_ended and restores lamp on/level=1 on night_started", () => {
    const { world, ctx } = makeWorld(11);
    const hz = ctx.clock.tickHz;
    expect(world.room.lamp.on).toBe(true);
    expect(world.room.lamp.level).toBe(1);

    // night_ended: lamp goes down smoothly without incrementing player pulls.
    world.game.happenings = [{ kind: "night_ended", tick: 100, hand: 12, reason: "done" } as never];
    stepRoom(world, emptyInputs(100), 100, ctx);
    expect(world.room.lamp.on).toBe(false);
    expect(world.room.lamp.pulls).toBe(0);
    expect(world.room.lamp.level).toBeLessThan(1);
    expect(world.room.lamp.level).toBeGreaterThan(0);

    world.game.happenings = [];
    const dimTicks = Math.ceil(timing.lamp.dimSeconds * hz) + 2;
    for (let t = 101; t <= 100 + dimTicks; t++) {
      stepRoom(world, emptyInputs(t), t, ctx);
    }
    expect(world.room.lamp.level).toBe(0);

    // night_started: restores lamp.on = true and level = 1 cleanly for the next night.
    world.game.happenings = [
      { kind: "night_started", tick: 200, hand: 0, seed: 12, nightNumber: 2, lastNightBust: false, startDollars: config.game.startMoney } as never,
    ];
    stepRoom(world, emptyInputs(200), 200, ctx);
    expect(world.room.lamp.on).toBe(true);
    expect(world.room.lamp.level).toBe(1);
  });

  it("playerLitCigarTip returns null unless world.shop.cigar is lit, and follows the actual thing", () => {
    const { world } = makeWorld(11);
    const cigarThing = {
      id: "shop.cigar.1",
      kind: "cigar",
      where: "hand",
      heldBy: "right" as const,
      p: [0.1, 0.9, 0.4] as [number, number, number],
      q: [0, 0, 0, 1] as [number, number, number, number],
      v: [0, 0, 0] as [number, number, number],
      w: [0, 0, 0] as [number, number, number],
      asleep: false,
      data: {},
    };
    world.things.list.push(cigarThing as never);

    // No world.shop.cigar -> null (even while held!)
    expect(playerLitCigarTip(world)).toBeNull();

    // Unlit world.shop.cigar -> null
    (world.shop as unknown as Record<string, unknown>).cigar = {
      thing: "shop.cigar.1",
      cut: true,
      lit: false,
      litTick: null,
      drawTick: null,
    };
    expect(playerLitCigarTip(world)).toBeNull();

    // Lit world.shop.cigar -> tracks the actual thing's world position + tip offset
    (world.shop as unknown as Record<string, unknown>).cigar = {
      thing: "shop.cigar.1",
      cut: true,
      lit: true,
      litTick: 50,
      drawTick: null,
    };
    const tip1 = playerLitCigarTip(world);
    expect(tip1).not.toBeNull();
    expect(tip1![0]).toBeCloseTo(0.1, 5);
    expect(tip1![1]).toBeCloseTo(0.9, 5);
    expect(tip1![2]).toBeCloseTo(0.465, 5);

    // Moves when the actual thing moves and rotates (90 deg around Y -> +Z maps to +X)
    cigarThing.p = [0.25, 0.95, 0.3];
    const s = Math.SQRT1_2;
    cigarThing.q = [0, s, 0, s];
    const tip2 = playerLitCigarTip(world);
    expect(tip2).not.toBeNull();
    expect(tip2![0]).toBeCloseTo(0.25 + 0.065, 5);
    expect(tip2![1]).toBeCloseTo(0.95, 5);
    expect(tip2![2]).toBeCloseTo(0.3, 5);

    // Put away -> null
    cigarThing.where = "away";
    expect(playerLitCigarTip(world)).toBeNull();
  });
});
