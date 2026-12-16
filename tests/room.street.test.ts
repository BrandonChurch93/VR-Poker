import { describe, expect, it, afterEach } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs, type World } from "../src/core/world";
import {
  STREET,
  STREET_KEY,
  carTicks,
  hornTicks,
  initRoom,
  sirenHands,
  sirenSoundsAt,
  stepStreet,
  streetDoor,
  streetOff,
  system as roomSystem,
} from "../src/scenes/room";

const makeCtx = (seed = 7): Ctx => ({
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

const makeWorld = (seed = 7): { world: World; ctx: Ctx } => {
  const ctx = makeCtx(seed);
  const world = emptyWorld(config, seed);
  initRoom(world, ctx);
  return { world, ctx };
};

afterEach(() => {
  streetDoor(null);
});

describe("room street schedule and siren hook (B8058)", () => {
  it("sirenHands is deterministic per seed and places 1 or 2 sirens in the middle/late phases", () => {
    const a = sirenHands(1987, config.game.phases);
    const b = sirenHands(1987, config.game.phases);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThanOrEqual(1);
    expect(a.length).toBeLessThanOrEqual(2);
    const [midLo, midHi] = config.game.phases.middleHands;
    expect(a[0]!).toBeGreaterThanOrEqual(midLo!);
    expect(a[0]!).toBeLessThanOrEqual(midHi!);
    if (a.length === 2) {
      expect(a[1]!).toBeGreaterThanOrEqual(config.game.phases.lateFromHand);
    }
  });

  it("carTicks and hornTicks are deterministic and respect spacing", () => {
    const hz = 60;
    const until = 1800 * hz;
    const cars = carTicks(42, until, hz);
    expect(cars).toEqual(carTicks(42, until, hz));
    expect(cars.length).toBeGreaterThan(0);
    for (let i = 1; i < cars.length; i++) {
      expect(cars[i]! - cars[i - 1]!).toBeGreaterThanOrEqual(Math.round(STREET.car.gapSeconds[0] * hz));
    }
    const horns = hornTicks(42, until, hz);
    expect(horns).toEqual(hornTicks(42, until, hz));
    expect(horns.length).toBeGreaterThanOrEqual(1);
  });

  it("runs a full siren event through streetDoor: triggers sirenDue on scheduled hand, plays and pans street.siren_pass", () => {
    const { world, ctx } = makeWorld(1987);
    const hz = ctx.clock.tickHz;
    const due = sirenHands(1987, config.game.phases);
    const targetHand = due[0]!;
    const started: Array<{ startTick: number; hand: number }> = [];
    let dueCalls = 0;

    streetDoor({
      sirenDue: () => {
        dueCalls += 1;
        started.push({ startTick: world.tick, hand: targetHand });
        return true;
      },
      sirensOf: () => started,
    });

    world.tick = 1000;
    world.game.happenings = [
      { kind: "hand_started", tick: 1000, hand: targetHand, dealer: "player", blind: 1 } as never,
    ];
    roomSystem.step(world, emptyInputs(1000), 1000, ctx);

    expect(dueCalls).toBe(1);
    const playRows = world.sound.events.filter((r) => r.id === "street.siren_pass" && (r.action ?? "play") === "play");
    expect(playRows.length).toBe(1);
    expect(playRows[0]!.key).toBe(STREET_KEY.siren);
    expect(sirenSoundsAt(world, 1000, hz)).toBe(true);

    // Step forward: pan updates emit `set` rows along streetPath and never duplicate `play`.
    world.game.happenings = [];
    const setRowsBefore = world.sound.events.filter((r) => r.id === "street.siren_pass" && r.action === "set").length;
    for (let t = 1001; t <= 1040; t++) {
      world.tick = t;
      roomSystem.step(world, emptyInputs(t), t, ctx);
    }
    const playRowsAfter = world.sound.events.filter((r) => r.id === "street.siren_pass" && (r.action ?? "play") === "play");
    const setRowsAfter = world.sound.events.filter((r) => r.id === "street.siren_pass" && r.action === "set").length;
    expect(playRowsAfter.length).toBe(1);
    expect(setRowsAfter).toBeGreaterThan(setRowsBefore);
  });

  it("prevents duplicate starts when a siren preset already started a siren in the same hand", () => {
    const { world, ctx } = makeWorld(1987);
    const targetHand = sirenHands(1987, config.game.phases)[0]!;
    const presetSirens = [{ startTick: 500, hand: targetHand }];
    let dueCalls = 0;

    streetDoor({
      sirenDue: () => {
        dueCalls += 1;
        return true;
      },
      sirensOf: () => presetSirens,
    });

    world.tick = 500;
    world.game.happenings = [
      { kind: "hand_started", tick: 500, hand: targetHand, dealer: "player", blind: 1 } as never,
    ];
    // Simulate a preset that already logged street.siren_pass play at tick 500.
    world.sound.events.push({
      tick: 500,
      id: "street.siren_pass",
      kind: "sound",
      key: STREET_KEY.siren,
      action: "play",
      at: [0, 1.35, -3.5],
      source: "outside",
      gain: 1,
      take: 0,
      fadeTicks: 0,
      offsetTicks: 0,
      rate: 1,
      loop: false,
    });
    stepStreet(world, 500, ctx);

    expect(dueCalls).toBe(0);
    const playsAt500 = world.sound.events.filter((r) => r.tick === 500 && r.id === "street.siren_pass" && (r.action ?? "play") === "play");
    expect(playsAt500.length).toBe(1);
  });

  it("streetOff disables scheduled street traffic and sirens for compat with old presets", () => {
    const { world, ctx } = makeWorld(1987);
    const targetHand = sirenHands(1987, config.game.phases)[0]!;
    let dueCalls = 0;
    streetDoor({
      sirenDue: () => {
        dueCalls += 1;
        return true;
      },
      sirensOf: () => [],
    });

    streetOff(world);
    world.tick = 1000;
    world.game.happenings = [
      { kind: "hand_started", tick: 1000, hand: targetHand, dealer: "player", blind: 1 } as never,
    ];
    stepStreet(world, 1000, ctx);
    expect(dueCalls).toBe(0);
    expect(world.sound.events.filter((r) => r.id.startsWith("street."))).toHaveLength(0);
  });

  it("live play without streetDoor does not crash and still schedules street cars", () => {
    const { world, ctx } = makeWorld(42);
    const hz = ctx.clock.tickHz;
    const firstCar = carTicks(42, 600 * hz, hz)[0]!;
    world.tick = firstCar;
    stepStreet(world, firstCar, ctx);
    const carPlays = world.sound.events.filter((r) => r.id === "street.car_pass" && (r.action ?? "play") === "play");
    expect(carPlays.length).toBe(1);
  });
});
