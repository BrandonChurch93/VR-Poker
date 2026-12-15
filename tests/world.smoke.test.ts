// Tests for room.smoke-in-the-room and sal.light.smoke (B8036):
// night-long thickening, hand and thrown-thing disturbances, fan coupling, player lit-cigar thread,
// deterministic tick-based decay, and finite bounds on degenerate inputs.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config, look } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type World } from "../src/core/world";
import { initRoom, SMOKE_DISTURB, smokeStateOf, stepRoom, ticksOf } from "../src/scenes/room/room";
import {
  buildSmoke,
  SMOKE_MAX_SWIRLS,
  SMOKE_NIGHT,
  smokeNightProgress,
  smokeSwirlStrength,
} from "../src/world/smoke";

const makeCtx = (seed = 42, tickHz = 60): Ctx => ({
  config,
  clock: { tickHz, physicsSubsteps: 2, captureFps: 30, puppetStepHz: 15, faceStepHz: 15, maxCatchUpTicks: 4 },
  random: createRandom(seed),
});

const emptyInputs = (): Inputs => ({
  tick: 0,
  head: { p: [0, 1.2, 0.7], q: [0, 0, 0, 1] },
  hands: {
    left: { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
    right: { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
  },
  presses: [],
});

const makeWorld = (seed = 42): { world: World; ctx: Ctx } => {
  const ctx = makeCtx(seed);
  const world = emptyWorld(config, seed);
  initRoom(world, ctx);
  return { world, ctx };
};

const baseLightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0] as readonly [number, number, number],
  pivot: [0, 2.3, 0] as readonly [number, number, number],
};

describe("world.smoke (room.smoke-in-the-room & sal.light.smoke)", () => {
  it("thickens monotonically over the night by tick and hand count, starting at 0 on tick 0 hand <= 1", () => {
    expect(smokeNightProgress(0, 60, 0)).toBe(0);
    expect(smokeNightProgress(0, 60, 1)).toBe(0);
    const midTime = smokeNightProgress(27000, 60, 1); // 450 s = half of 900 s
    const fullTime = smokeNightProgress(54000, 60, 1); // 900 s
    const pastTime = smokeNightProgress(120000, 60, 1);
    expect(midTime).toBeCloseTo(0.5, 5);
    expect(fullTime).toBe(1);
    expect(pastTime).toBe(1);
    expect(smokeNightProgress(0, 60, 7)).toBeCloseTo(0.5, 5);
    expect(smokeNightProgress(0, 60, 13)).toBe(1);
    // Degenerate inputs stay finite and bounded in [0, 1].
    expect(smokeNightProgress(Number.NaN, 60, Number.NaN)).toBe(0);
    expect(smokeNightProgress(-100, 0, -5)).toBe(0);
  });

  it("decays swirl strength deterministically by tick count and expires at lifetimeTicks", () => {
    const hz = 60;
    const lifeTicks = ticksOf(SMOKE_NIGHT.swirlLifetimeSeconds, hz);
    expect(smokeSwirlStrength(1, 100, 100, hz)).toBe(1);
    const half = smokeSwirlStrength(1, 100, 100 + lifeTicks / 2, hz);
    expect(half).toBeCloseTo(0.25, 5);
    expect(smokeSwirlStrength(1, 100, 100 + lifeTicks, hz)).toBe(0);
    expect(smokeSwirlStrength(1, 100, 99, hz)).toBe(0);
    expect(smokeSwirlStrength(Number.NaN, 100, 110, hz)).toBe(0);
  });

  it("records a swirl when a hand moves fast through the smoke layer and expires it after lifetimeTicks", () => {
    const { world, ctx } = makeWorld(7);
    const inputs = emptyInputs();
    const hz = ctx.clock.tickHz;
    const lifeTicks = ticksOf(SMOKE_DISTURB.lifetimeSeconds, hz);

    // Tick 0: hand starts inside the smoke layer.
    world.hands.right.wrist.p = [0.0, 1.4, 0.0];
    world.room.handsWas.right = [0.0, 1.4, 0.0];
    stepRoom(world, inputs, 0, ctx);
    expect(smokeStateOf(world.room).swirls.length).toBe(0);

    // Tick 1: hand sweeps 0.04 m in 1 tick (2.4 m/s > handMinSpeed 0.35 m/s).
    world.hands.right.wrist.p = [0.04, 1.4, 0.0];
    stepRoom(world, inputs, 1, ctx);
    const afterWave = smokeStateOf(world.room);
    expect(afterWave.swirls.length).toBe(1);
    expect(afterWave.swirls[0]!.tick).toBe(1);
    expect(afterWave.swirls[0]!.dir[0]).toBeCloseTo(1, 5);
    expect(afterWave.swirls[0]!.strength).toBeGreaterThan(0.5);

    // Hold hand still until lifetimeTicks elapses: swirl clears at tick 1 + lifeTicks.
    for (let t = 2; t < 1 + lifeTicks; t++) {
      stepRoom(world, inputs, t, ctx);
    }
    expect(smokeStateOf(world.room).swirls.length).toBe(1);
    stepRoom(world, inputs, 1 + lifeTicks, ctx);
    expect(smokeStateOf(world.room).swirls.length).toBe(0);
  });

  it("records a swirl when a thrown loose thing passes through the smoke volume, ignoring asleep or held things", () => {
    const { world, ctx } = makeWorld(11);
    const inputs = emptyInputs();

    // Asleep or held things do not disturb smoke.
    world.things.list.push(
      { id: "card.1", kind: "card", p: [0, 1.4, 0], q: [0, 0, 0, 1], v: [3, 0, 0], w: [0, 0, 0], where: "air", heldBy: null, owner: null, asleep: true, data: {} },
      { id: "glass.1", kind: "glass", p: [0, 1.4, 0], q: [0, 0, 0, 1], v: [3, 0, 0], w: [0, 0, 0], where: "hand", heldBy: "left", owner: null, asleep: false, data: {} },
    );
    stepRoom(world, inputs, 5, ctx);
    expect(smokeStateOf(world.room).swirls.length).toBe(0);

    // Moving awake thrown thing inside smoke volume disturbs it.
    world.things.list.push({
      id: "coin.1",
      kind: "quarter",
      p: [0.1, 1.45, -0.05],
      q: [0, 0, 0, 1],
      v: [0, 0, -2.5],
      w: [0, 0, 0],
      where: "air",
      heldBy: null,
      owner: null,
      asleep: false,
      data: {},
    });
    stepRoom(world, inputs, 6, ctx);
    const s = smokeStateOf(world.room);
    expect(s.swirls.length).toBe(1);
    expect(s.swirls[0]!.tick).toBe(6);
    expect(s.swirls[0]!.dir[2]).toBeCloseTo(-1, 5);
    expect(s.swirls[0]!.radius).toBe(SMOKE_DISTURB.thingRadiusM);

    // night_started resets swirls and nightThick cleanly.
    world.game.happenings.push({ kind: "night_started" } as never);
    world.things.list.length = 0;
    stepRoom(world, inputs, 0, ctx);
    expect(smokeStateOf(world.room).swirls.length).toBe(0);
    expect(smokeStateOf(world.room).nightThick).toBe(0);
  });

  it("updates sheet/thread density, swirl uniforms, fan coupling and player lit-cigar thread deterministically", () => {
    const parent = new THREE.Group();
    const smoke = buildSmoke(parent, "rough", [0, 0, 0], [0.5, 1.8, -1.6], [0.075, 1.165, -0.78]);
    const sheets = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
    const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
    const su = (sheets.material as unknown as { uniforms: Record<string, THREE.IUniform> }).uniforms;
    const tu = (threads.material as unknown as { uniforms: Record<string, THREE.IUniform> }).uniforms;
    const frame0: FrameInfo = { frame: 0, tick: 0, shutter: 0, seed: 42, tier: "rough", diagnostic: "", captions: false, next: null };

    // At tick 0 with no disturbances and no player cigar: base density, zero swirl, player thread gain 0.
    smoke.set(baseLightsNow, frame0, 60, null, { nightThick: 0, swirls: [], fanSpeed: 1.5, playerCigarTip: null });
    expect(su.uSheet.value.x).toBeCloseTo(look.smoke.sheet.density, 6);
    expect(tu.uThick.value).toBeCloseTo(look.smoke.thread.density, 6);
    expect((su.uSwirlPos.value as THREE.Vector4[]).every((v) => v.w === 0)).toBe(true);
    const gainAttr = threads.geometry.getAttribute("aGain") as THREE.InstancedBufferAttribute;
    expect(gainAttr.count).toBe(look.smoke.thread.starts.length + 1);
    expect(gainAttr.getX(0)).toBe(1);
    expect(gainAttr.getX(1)).toBe(1);
    expect(gainAttr.getX(2)).toBe(0);

    // Late night + active swirl + lit player cigar: thickened density, active swirl uniform, player thread gain 1.
    const frameLate: FrameInfo = { frame: 300, tick: 600, shutter: 0, seed: 42, tier: "rough", diagnostic: "", captions: false, next: null };
    smoke.set(baseLightsNow, frameLate, 60, null, {
      nightThick: 1,
      swirls: [{ at: [0.1, 1.45, 0], dir: [1, 0, 0], strength: 0.8, radius: 0.34, tick: 600 }],
      fanSpeed: 0,
      playerCigarTip: [0.05, 0.92, 0.42],
    });
    expect(su.uSheet.value.x).toBeCloseTo(look.smoke.sheet.density * (1 + SMOKE_NIGHT.sheetGain), 6);
    expect(tu.uThick.value).toBeCloseTo(look.smoke.thread.density * (1 + SMOKE_NIGHT.threadGain), 6);
    expect((su.uSwirlPos.value as THREE.Vector4[])[0]!.w).toBeCloseTo(0.8, 6);
    expect((su.uSwirlPos.value as THREE.Vector4[]).length).toBe(SMOKE_MAX_SWIRLS);
    expect(gainAttr.getX(2)).toBe(1);

    // Fan off slows sheet drift vs fan on at the same tick.
    const driftFanOff = su.uTime.value.x;
    smoke.set(baseLightsNow, frameLate, 60, null, { nightThick: 1, swirls: [], fanSpeed: 2.0, playerCigarTip: null });
    expect(su.uTime.value.x).toBeGreaterThan(driftFanOff);
    expect(gainAttr.getX(2)).toBe(0);

    smoke.dispose();
  });
});
