// B2245 (4)-(5): Row-first contract for focus-follows-look thin lens (desktop tier=film).
// Focus distance follows where the ray from the eye along the look meets the felt, a man's head,
// or a room wall (no depth-buffer readback), tick-eased with half-time ~0.25 s, clamped [0.30, 3.0] m,
// radius stays 0.0015, and the same tick drawn twice gives the same focus distance to <= 1 mm.
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { lensForEyes, readingFocusTarget } from "../src/capture/focus";
import { system as uiSystem } from "../src/ui/system";
import type { Ctx, Inputs, Quat, Vec3, World } from "../src/core/world";

const pitchQuat = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];

const makeWorld = (headP: Vec3, headQ: Quat): { world: World; ctx: Ctx; inputs: Inputs } => {
  const ctx = { config, clock: clockNumbers(config) } as Ctx;
  const world = {
    tick: 0,
    game: {
      started: true,
      view: { handNumber: 1, stage: "betting1", seats: { You: { handName: null } } },
      pending: { actor: "You", what: "move" },
      happenings: [],
    },
    talk: { speaking: [], pending: [] },
    hands: {
      head: { p: headP, q: headQ },
      left: { wrist: { p: [-0.25, 0.85, 0.45], q: [0, 0, 0, 1] } },
      right: { wrist: { p: [0.25, 0.85, 0.45], q: [0, 0, 0, 1] } },
      presses: [],
      more: { watch: { up: false, touching: null, touchingSince: 0 } },
    },
    things: { list: [] },
    ui: undefined,
  } as unknown as World;
  uiSystem.init(world, ctx);
  const inputs: Inputs = {
    head: { p: headP, q: headQ },
    hands: {
      left: { p: [-0.25, 0.85, 0.45], q: [0, 0, 0, 1], pinch: 0 },
      right: { p: [0.25, 0.85, 0.45], q: [0, 0, 0, 1], pinch: 0 },
    },
    actions: {},
  } as unknown as Inputs;
  return { world, ctx, inputs };
};

describe("B2245 (4)-(5) focus-follows-look lens", () => {
  it("looking down at the lying card on the felt pulls focus to ~0.70 m (eased ~0.25 s half-time) while keeping radius 0.0015", () => {
    const base = look.lens;
    expect(base.radiusM).toBeCloseTo(0.0015, 6);

    // Start from the seat looking straight ahead at Sal ([0, 1.20, 0.898], pitch 0)
    const { world, ctx, inputs } = makeWorld([0, 1.20, 0.898], [0, 0, 0, 1]);
    uiSystem.step(world, inputs, 1, ctx);
    const seatLens = lensForEyes(world, base);
    expect(seatLens.radiusM).toBeCloseTo(0.0015, 6);
    expect(seatLens.focusM).toBeGreaterThanOrEqual(1.35);
    expect(seatLens.focusM).toBeLessThanOrEqual(1.90);

    // Pitch head down -36.87 deg toward lying card at [0, 0.78, 0.34] (distance 0.70 m)
    const downQ = pitchQuat(-0.6435);
    world.hands.head.q = downQ;
    inputs.head.q = downQ;

    // After 0.25 s (1 half-time), focus should be roughly halfway between seatLens.focusM and 0.70 m
    const halfTicks = Math.round(0.25 * ctx.clock.tickHz);
    for (let i = 1; i <= halfTicks; i++) {
      world.tick = 1 + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    const midLens = lensForEyes(world, base);
    const expectedMid = 0.70 + 0.5 * (seatLens.focusM - 0.70);
    expect(Math.abs(midLens.focusM - expectedMid)).toBeLessThan(0.12);

    // After 1.5 s (6 half-times), focus settles at ~0.70 m on the felt
    const settleTicks = Math.round(1.25 * ctx.clock.tickHz);
    for (let i = 1; i <= settleTicks; i++) {
      world.tick = 1 + halfTicks + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    const downLens = lensForEyes(world, base);
    expect(downLens.radiusM).toBeCloseTo(0.0015, 6);
    expect(downLens.focusM).toBeGreaterThanOrEqual(0.65);
    expect(downLens.focusM).toBeLessThanOrEqual(0.76);
  });

  it("same tick drawn twice gives the same focus distance to <= 1 mm and clamps to [0.30, 3.0] m", () => {
    const base = look.lens;
    const downQ = pitchQuat(-0.6435);
    const run = () => {
      const { world, ctx, inputs } = makeWorld([0, 1.20, 0.898], downQ);
      for (let t = 1; t <= 30; t++) {
        world.tick = t;
        uiSystem.step(world, inputs, t, ctx);
      }
      return lensForEyes(world, base).focusM;
    };
    const f1 = run();
    const f2 = run();
    expect(Math.abs(f1 - f2)).toBeLessThanOrEqual(0.001);
    expect(f1).toBeGreaterThanOrEqual(0.30);
    expect(f1).toBeLessThanOrEqual(3.0);
  });

  it("B2338 (1): helpOpen locks blend=1 (ignoring base.focusM, explaining g24 pixel-identity) and fails to release focus when looking away from the help card", () => {
    // 1. Place left wrist with help card 0.40 m in front of the seat eye
    const { world, ctx, inputs } = makeWorld([0, 1.25, 0.898], [0, 0, 0, 1]);
    world.hands.left.wrist = { p: [-0.05, 1.15, 0.50], q: [0, 0, 0, 1] };
    world.ui.helpOpen = true;
    for (let t = 1; t <= 20; t++) {
      world.tick = t;
      uiSystem.step(world, inputs, t, ctx);
    }
    const a = lensForEyes(world, { radiusM: 0.0015, focusM: 1.25 });
    const b = lensForEyes(world, { radiusM: 0.0015, focusM: 2.5 });
    // MEASURED root cause of g24 rows 1 & 2 being pixel-identical: at blend=1, base.focusM has 0 weight.
    expect(a.focusM).toBeCloseTo(b.focusM, 6);
    expect(a.radiusM).toBeCloseTo(b.radiusM, 6);

    // 2. Turn head 40 deg right (away from the help card); focus should release (null)
    const yawRight40: Quat = [0, Math.sin(-Math.PI / 9), 0, Math.cos(-Math.PI / 9)];
    world.hands.head.q = yawRight40;
    const away = readingFocusTarget(world, false);
    expect(away.depthM, `helpOpen still locks focus to ${away.depthM} m even when looking 40 deg away`).toBeNull();
  });
});
