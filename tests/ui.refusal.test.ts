// B397 (d): Refusal line — appears for 3 s at the hand-name plate's place after two refused moves
// in one turn, never shown on the first refusal, resets when the turn passes, and stays clear of
// active caption plates and the serve's landing zone.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { system as uiSystem } from "../src/ui/system";
import { copy } from "../src/copy";
import type { Ctx, Inputs, World } from "../src/core/world";

const makeWorld = (): { world: World; ctx: Ctx; inputs: Inputs } => {
  const ctx = { config, clock: clockNumbers(config) } as Ctx;
  const world = {
    tick: 0,
    game: {
      started: true,
      view: {
        handNumber: 1,
        stage: "betting1",
        seats: { You: { handName: "Two pair" } },
      },
      pending: { actor: "You", what: "move" },
      happenings: [],
    },
    talk: { speaking: [], pending: [] },
    hands: {
      head: { p: [0, 1.32, 0.72], q: [0, 0, 0, 1] },
      left: { wrist: { p: [-0.25, 0.9, 0.45], q: [0, 0, 0, 1] } },
      right: { wrist: { p: [0.25, 0.9, 0.45], q: [0, 0, 0, 1] } },
      presses: [],
      more: null,
    },
    things: { list: [] },
    ui: undefined,
  } as unknown as World;
  uiSystem.init(world, ctx);
  const inputs: Inputs = {
    head: { p: [0, 1.32, 0.72], q: [0, 0, 0, 1] },
    hands: {
      left: { p: [-0.25, 0.9, 0.45], q: [0, 0, 0, 1], pinch: 0 },
      right: { p: [0.25, 0.9, 0.45], q: [0, 0, 0, 1], pinch: 0 },
    },
    actions: {},
  } as unknown as Inputs;
  return { world, ctx, inputs };
};

const refusalOf = (world: World): string | null =>
  (world.ui as { refusalLine?: string | null }).refusalLine ?? null;

describe("ui refusal line (B397 d)", () => {
  it("shows nothing on one refusal, shows for 3 s on two refusals in one turn, and resets on a new turn", () => {
    const { world, ctx, inputs } = makeWorld();
    const step = (tick: number, happenings: unknown[] = []) => {
      world.tick = tick;
      (world.game as unknown as { happenings: unknown[] }).happenings = happenings;
      uiSystem.step(world, inputs, tick, ctx);
    };

    // First refusal in the turn -> nothing shown.
    step(10, [{ kind: "move_refused", seat: "You", reason: "knock_facing_a_bet" }]);
    expect(refusalOf(world)).toBeNull();

    // Still nothing on quiet ticks after a single refusal.
    step(20);
    expect(refusalOf(world)).toBeNull();

    // Second refusal in the same turn -> shows for exactly 3 s.
    const ticks3s = Math.round(3 * ctx.clock.tickHz);
    step(30, [{ kind: "move_refused", seat: "You", reason: "knock_facing_a_bet" }]);
    expect(refusalOf(world)).toBe(copy.world.refusal.knock_facing_a_bet);

    // Still visible on the last tick inside 3 s.
    step(30 + ticks3s - 1);
    expect(refusalOf(world)).toBe(copy.world.refusal.knock_facing_a_bet);

    // Gone once 3 s has elapsed.
    step(30 + ticks3s);
    expect(refusalOf(world)).toBeNull();

    // Turn passes to Sal, then back to You -> counter resets, so one refusal shows nothing.
    (world.game as unknown as { pending: { actor: string; what: string } }).pending = { actor: "Sal", what: "move" };
    step(30 + ticks3s + 1);
    (world.game as unknown as { pending: { actor: string; what: string } }).pending = { actor: "You", what: "move" };
    step(30 + ticks3s + 2, [{ kind: "move_refused", seat: "You", reason: "too_few" }]);
    expect(refusalOf(world)).toBeNull();

    // Second refusal in the new turn shows the new reason's line.
    step(30 + ticks3s + 5, [{ kind: "move_refused", seat: "You", reason: "too_few" }]);
    expect(refusalOf(world)).toBe(copy.world.refusal.too_few);

    // Turn passing while the refusal line is active clears it immediately.
    step(30 + ticks3s + 10, [{ kind: "move", seat: "You", what: "call" }]);
    expect(refusalOf(world)).toBeNull();
  });

  it("uses plain-voice copy with no em dashes or exclamation points for every refusal reason", () => {
    for (const text of Object.values(copy.world.refusal)) {
      expect(text.length).toBeGreaterThan(0);
      expect(text).not.toMatch(/[\u2014!]/);
    }
  });
});
