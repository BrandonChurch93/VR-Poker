// B2338 (1) & B2442 (5)-(6): Row-first contract for help-card gaze gate and seat-view lens removal.
// Note (B2442 (5)): cce21c89f's focus-follows-look row (1.25 vs 1.35) is withdrawn because neither
// blind reader parted far-only from no-lens on m37, so the thin lens comes off the seat's view on film
// while remaining active only for close reading (watch, help card, held cards).
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { lensForEyes, readingFocusTarget } from "../src/capture/focus";
import { system as uiSystem } from "../src/ui/system";
import type { Ctx, Inputs, Quat, Vec3, World } from "../src/core/world";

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

describe("B2338 (1) & B2442 (5)-(6): help-card gaze gate & seat-view lens", () => {
  it("B2338 (1): helpOpen locks blend=1 (ignoring base.focusM, explaining g24 pixel-identity) and releases focus when looking away from the help card", () => {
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

  it("B2442 (5) (m37): thin lens is off (radiusM=0) on the seat's view on film and acts only while reading", () => {
    const base = look.lens;
    const { world, ctx, inputs } = makeWorld([0, 1.25, 0.898], [0, 0, 0, 1]);
    uiSystem.step(world, inputs, 1, ctx);
    const seatLens = lensForEyes(world, base);
    expect(seatLens.radiusM).toBe(0);
    expect(seatLens.focusM).toBeCloseTo(base.focusM, 4);

    // When reading the help card within 30 deg, the reading lens engages with non-zero radiusM.
    world.hands.left.wrist = { p: [-0.05, 1.15, 0.50], q: [0, 0, 0, 1] };
    world.ui.helpOpen = true;
    for (let t = 2; t <= 22; t++) {
      world.tick = t;
      uiSystem.step(world, inputs, t, ctx);
    }
    const readLens = lensForEyes(world, base);
    expect(readLens.radiusM).toBeGreaterThan(0);
    expect(readLens.focusM).toBeLessThan(0.6);
  });
});
