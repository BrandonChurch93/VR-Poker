// B542 (2): Dynamic thin-lens focus for desktop tier=film when the watch or a card is raised to be read.
// Moves focus to the raised target within 0.2 s, returns to base focusM within 0.2 s when lowered.
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { lensForEyes } from "../src/capture/focus";
import { system as uiSystem } from "../src/ui/system";
import type { Ctx, Inputs, World } from "../src/core/world";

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

describe("desktop film-tier reading focus (B542 2)", () => {
  it("moves focus to a raised watch within 0.2 s and returns to base focusM within 0.2 s when lowered", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    // At rest: focus stays at base focusM (1.25 m).
    uiSystem.step(world, inputs, 1, ctx);
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);

    // Raise watch at depth ~0.352 m (eye z=0.72, wrist z=0.36, local z=+0.008 -> depth 0.352 m).
    (world.hands.more as { watch: { up: boolean } }).watch.up = true;
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = 1 + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    const nearFocus = lensForEyes(world, base).focusM;
    expect(nearFocus).toBeGreaterThan(0.3);
    expect(nearFocus).toBeLessThan(0.42);

    // Lower watch: focus returns to base focusM within 0.2 s.
    (world.hands.more as { watch: { up: boolean } }).watch.up = false;
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = 1 + ticks02s + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });

  it("moves focus to a held ranking card raised to be read within 0.2 s and back within 0.2 s", () => {
    const { world, ctx, inputs } = makeWorld();
    const base = look.lens;
    const ticks02s = Math.round(0.2 * ctx.clock.tickHz);

    // Hold ranking_card at depth 0.40 m (eye z=0.72, card z=0.32).
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "hand", p: [0, 1.24, 0.32] },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(0.4, 3);

    // Put ranking card back on the table: focus returns to base focusM within 0.2 s.
    (world.things as unknown as { list: unknown[] }).list = [
      { id: "ranking_card", kind: "ranking_card", where: "table", p: [0, 0.76, 0.22] },
    ];
    for (let i = 1; i <= ticks02s; i++) {
      world.tick = ticks02s + i;
      uiSystem.step(world, inputs, world.tick, ctx);
    }
    expect(lensForEyes(world, base).focusM).toBeCloseTo(base.focusM, 4);
  });
});
