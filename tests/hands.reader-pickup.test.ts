// Isolate the count from the arm animation. Real pressed reaches with both
// hands, through the payout, are covered by hands.mouse-table.test.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs, type HandInput } from "../src/core/world";
import { handsBench, movesSystem } from "../src/hands";
import type { PastTheLine } from "../src/hands/port";

const count = Math.round(config.game.commitSeconds * config.clock.tickHz);
const target = "card.40";
const pressed = { pendingPickup: target };

const readDiscards = (reachAt: (tick: number) => Partial<HandInput>) => {
  const { world, engine, table } = handsBench({ seed: 7 });
  world.ui.screen = "seated";
  const cards: PastTheLine["cards"] = [target, "card.6"].map((id, i) => ({
    id, place: 3 - i, faceNormal: [0, -1, 0], faceUp: false, heldBy: null,
    inFan: false, atRest: true, onFelt: true, pastLine: true,
  }));
  const reader = movesSystem({
    ...table.port,
    pastTheLine: () => ({ cards, money: [], keys: false }),
    playerCards: () => cards,
  });
  reader.init?.(world, engine.ctx);
  const told: { tick: number; cards: readonly number[] }[] = [];
  for (let tick = 0; tick <= 3 * count; tick++) {
    const inputs = stillInputs(tick, config);
    Object.assign(inputs.hands.right, { holds: null }, reachAt(tick));
    reader.step?.(world, inputs, tick, engine.ctx);
    for (const move of world.hands.moves) {
      if (move.do === "cards_past_line") told.push({ tick, cards: move.cards });
    }
    if (tick >= count && told.length === 0) {
      expect(world.hands.reading).toMatchObject([{
        input: { do: "cards_past_line" }, sinceTick: 0, commitTick: tick + 1,
      }]);
    }
  }
  return told;
};

describe("a mouse reach to take back a discard", () => {
  const onceAt = (tick: number) => [{ tick, cards: [2, 3] }];

  it("keeps the original deadline when released before it", () => {
    expect(readDiscards(t => t < count - 1 ? pressed : {})).toEqual(onceAt(count));
  });

  it("commits immediately on a late cancellation, not one new count later", () => {
    expect(readDiscards(t => t < count + 3 ? pressed : {})).toEqual(onceAt(count + 3));
  });

  it("stops waiting on the first untracked tick even if the old target remains", () => {
    expect(readDiscards(t => ({ ...pressed, tracked: t !== count + 1 }))).toEqual(onceAt(count + 1));
  });

  it("cannot wait more than one additional count for a stuck reach", () => {
    expect(readDiscards(() => pressed)).toEqual(onceAt(2 * count));
  });

  it("does not wait for another card, a stack or an occupied hand", () => {
    for (const reach of [{ pendingPickup: "card.22" }, { pendingPickup: "stack.You.2" }, { ...pressed, holds: "glass.You" }]) {
      expect(readDiscards(() => reach)).toEqual(onceAt(count));
    }
  });
});
