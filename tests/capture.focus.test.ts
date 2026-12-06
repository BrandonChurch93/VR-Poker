// B542 (2) & B550 (3)-(4): Dynamic thin-lens focus for desktop tier=film.
// Moves focus within 0.2 s to a raised watch/help card or a player-held card being read
// (held by player's hand, centre within 15 deg in / 20 deg out of head forward ray, face within 60 deg of eye),
// and returns to base focusM within 0.2 s when lowered or looked away from.
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { lensForEyes, readingFocusTarget, readingRadiusShare } from "../src/capture/focus";
import { system as uiSystem } from "../src/ui/system";
import type { Ctx, Inputs, Quat, World } from "../src/core/world";

// +90 deg around X turns local +Y (card face normal) to +Z (toward player's eye at z = 0.72).
const FACE_TO_EYE: Quat = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
// -90 deg around X turns local +Y to -Z (facing away, toward the men).
const FACE_AWAY: Quat = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];

const makeWorld = (): { world: World; ctx: Ctx; inputs: Inputs } => {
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
      head: { p: [0, 1.32, 0.72], q: [0, 0, 0, 1] },
      left: { wrist: { p: [-0.04, 1.18, 0.36], q: [0, 0, 0, 1] } },
      right: { wrist: { p: [0.25, 0.9, 0.45], q: [0, 0, 0, 1] } },
      presses: [],
      more: { watch: { up: false, touching: null, touchingSince: 0 } },
    },
    things: { list: [] },
    ui: undefined,
  } as unknown as World;
  uiSystem.init(world, ctx);
  const inputs: Inputs = {
    head: { p: [0, 1.32, 0.72], q: [0, 0, 0, 1] },
    hands: {
      left: { p: [-0.04, 1.18, 0.36], q: [0, 0, 0, 1], pinch: 0 },
      right: { p: [0.25, 0.9, 0.45], q: [0, 0, 0, 1], pinch: 0 },
    },
    actions: {},
  } as unknown as Inputs;
  return { world, ctx, inputs };
};

describe("desktop film-tier reading focus (B542 2 & B550 3-4)", () => {
  it("moves focus to a raised watch within 0.2 s and returns to base focusM within 0.2 s when lowered", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    uiSystem.step(world, inputs, 1, ctx);
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);

    (world.hands.more as { watch: { up: boolean } }).watch.up = true;
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = 1 + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    const nearFocus = lensForEyes(world, base).focusM;
    expect(nearFocus).toBeGreaterThan(0.3);
    expect(nearFocus).toBeLessThan(0.42);

    (world.hands.more as { watch: { up: boolean } }).watch.up = false;
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = 1 + ticks02s + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });

  it("moves focus to a player-held card within 15 deg facing eye, holds to 20 deg, and returns past 20 deg", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    // Held by player's right hand, directly on gaze ray (0 deg), face turned to eye (0 deg), depth 0.40 m.
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "hand", heldBy: "right", owner: "You", p: [0, 1.32, 0.32], q: FACE_TO_EYE },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(0.4, 3);

    // Move card to 18 deg off gaze (tan(18 deg) * 0.40 = 0.130 m below eye): stays engaged (hysteresis out at 20 deg).
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "hand", heldBy: "right", owner: "You", p: [0, 1.32 - 0.13, 0.32], q: FACE_TO_EYE },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = ticks02s + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(0.4, 3);

    // Move card to 23 deg off gaze (tan(23 deg) * 0.40 = 0.170 m below eye): disengages and returns to 1.25 m within 0.2 s.
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "hand", heldBy: "right", owner: "You", p: [0, 1.32 - 0.17, 0.32], q: FACE_TO_EYE },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = 2 * ticks02s + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });

  it("never moves focus for a man's held card, even inside 0.7 m and on the gaze ray", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    // Another man's held card (Vince/Sal/Donnie): heldBy is null and/or owner is not You.
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "card.1", kind: "card", where: "hand", heldBy: null, owner: "Vince", p: [0, 1.32, 0.32], q: FACE_TO_EYE },
      { id: "card.2", kind: "card", where: "man", heldBy: null, owner: "Sal", p: [0, 1.32, 0.32], q: FACE_TO_EYE },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });

  it("never moves focus for the player's fan held low outside 20 deg or turned away from the eye", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    // Player's fan held low at ~28 deg below gaze (dy = -0.213 m at dz = -0.40 m), facing eye.
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "card.10", kind: "card", where: "hand", heldBy: "left", owner: "You", p: [-0.08, 1.32 - 0.213, 0.32], q: FACE_TO_EYE },
      // Also a card directly on gaze but turned away from the eye (> 60 deg).
      { id: "card.11", kind: "card", where: "hand", heldBy: "right", owner: "You", p: [0, 1.32, 0.32], q: FACE_AWAY },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });

  it("B725 (1): narrows lens radius only as needed for <= 1 px corner blur circle at 2720x1530, never under 0.15 of rest", () => {
    const base = look.lens;
    const tanHalf = Math.tan(((70 * Math.PI) / 180) / 2);

    // At 0 delta (square to eye), share is 1 (no narrowing).
    expect(readingRadiusShare(0, base.radiusM)).toBe(1);
    // Moderate tilt requiring narrowing: CoC at returned radius equals 1 px exactly.
    const midDelta = 0.6; // 1/m -> R_max = tan(35 deg) / (1530 * 0.6) = 0.0007628 m -> share ~0.5085 at 1.5 mm rest
    const midShare = readingRadiusShare(midDelta, base.radiusM);
    expect(midShare).toBeGreaterThan(0.15);
    expect(midShare).toBeLessThan(1);
    const midCocPx = (1530 / tanHalf) * (base.radiusM * midShare) * midDelta;
    expect(midCocPx).toBeCloseTo(1, 5);
    // Extreme tilt floors at 0.15 of rest radius.
    expect(readingRadiusShare(10, base.radiusM)).toBe(0.15);

    // Verify lensForEyes blends radiusM by share * blend.
    const { world, ctx, inputs } = makeWorld();
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);
    // Steeply tilted ranking card (45 deg pitch from vertical) at 0.35 m so corners span depth.
    const tiltRad = (45 * Math.PI) / 180;
    const cardQ: Quat = [Math.sin(tiltRad / 2), 0, 0, Math.cos(tiltRad / 2)];
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "hand", heldBy: "right", owner: "You", p: [0, 1.32, 0.37], q: cardQ },
    ];
    const target = readingFocusTarget(world);
    expect(target.maxInvDelta).toBeGreaterThan(0.4);
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    const lens = lensForEyes(world, base);
    const expectedShare = readingRadiusShare(target.maxInvDelta, base.radiusM);
    expect(lens.radiusM).toBeCloseTo(base.radiusM * expectedShare, 6);
    expect(lens.radiusM).toBeGreaterThanOrEqual(base.radiusM * 0.15 - 1e-9);
  });

  it("B934 (4): eases focus to a close-held ranking_card or house_card at 0.29 m reading angle (~20 deg below gaze) over 12-18 ticks and eases back when lowered", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks = Math.round(0.2 * ctx.clock.tickHz);
    expect(ticks).toBeGreaterThanOrEqual(12);
    expect(ticks).toBeLessThanOrEqual(18);

    // Held at 0.29 m reading pose (~19.8 deg below horizontal gaze: dx=0.04, dy=-0.09, dz=-0.27 from eye [0, 1.32, 0.72]).
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "hand", heldBy: "right", owner: "You", p: [0.04, 1.32 - 0.09, 0.72 - 0.27], q: FACE_TO_EYE },
    ];
    for (let i = 1; i <= ticks; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(0.27, 2);

    // Lowered back to table: eases back to base.focusM within 12-18 ticks.
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "table", heldBy: null, owner: null, p: [0.1, 0.76, 0.2], q: [0, 0, 0, 1] },
    ];
    for (let i = 1; i <= ticks; i++) {
      world.tick = ticks + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });

  it("B1324 (3): brings a player-held card fan (>= 2 cards in one hand facing eye within 35 deg of gaze) inside film focus", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    // 3 cards fanned in player's right hand at ~0.46 m depth and ~28 deg off-centre (as in hand.whole tick 2065).
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "card.1", kind: "card", where: "hand", heldBy: "right", owner: "You", p: [0.22, 1.22, 0.26], q: FACE_TO_EYE },
      { id: "card.2", kind: "card", where: "hand", heldBy: "right", owner: "You", p: [0.24, 1.22, 0.265], q: FACE_TO_EYE },
      { id: "card.3", kind: "card", where: "hand", heldBy: "right", owner: "You", p: [0.26, 1.22, 0.255], q: FACE_TO_EYE },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    const lens = lensForEyes(world, base);
    expect(lens.focusM).toBeGreaterThan(0.42);
    expect(lens.focusM).toBeLessThan(0.5);
  });
});
