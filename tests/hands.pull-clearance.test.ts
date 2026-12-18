import { expect, it } from "vitest";
import { clearances, handsBench } from "../src/hands/bench";
import { playerHands } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { cardsOf, rowCardPose } from "../src/scenes/table";

it("the real draw of three clears the fan through the last pull, without delaying the swap or the end", () => {
  const b = handsBench({ seed: 3, real: true, game: true });
  const player = playerHands(b.config, b.table.port, b.engine.ctx.random, { fingersOnly: true });
  b.engine.setSource(player);
  let gap = Infinity, ended = -1;
  const draws = [];
  for (let t = 0; t < 12000 && ended < 0; t++) {
    const w = b.tick();
    gap = Math.min(gap, clearances(w).hands);
    for (const m of w.hands.moves) if (m.do === "cards_past_line") draws.push([t, m.cards]);
    if (w.game.happenings.some((e) => e.kind === "hand_ended")) ended = t;
  }
  expect(draws).toEqual([[4142, [2, 3, 4]]]);
  expect(ended).toBe(7380);
  expect(player.skipped).toEqual([]);
  expect(gap).toBeGreaterThan(0);
});

// The actual table and deck, with a fresh row as in hands.fan-hold.test.ts.
for (const hand of ["left", "right"] as const) {
  const holder = hand === "left" ? "right" : "left";
  for (const card of hand === "left" ? [4, 2] : [0, 1]) {
    it(`${hand} pulls slot ${card} clear of the other hand, with and without named holds`, () => {
      for (const fingersOnly of [true, false]) {
        const b = handsBench({ seed: 5, real: true });
        const row = cardsOf(b.world.things).slice(0, 5);
        row.forEach((t, slot) => {
          const { p, q } = rowCardPose("You", slot, false);
          Object.assign(t, { p, q, where: "table", heldBy: null });
          Object.assign(t.data, { seat: "You", spot: "row", slot });
          delete t.data.path;
        });
        const script = scriptedHands(b.config, b.table.port, b.engine.ctx.random, [
          { do: "take", hand: holder, thing: "fan.You" },
          { do: "look", hand: holder },
          { do: "pull", hand, card },
          { do: "wait", seconds: 0.4 },
        ], { fingersOnly });
        b.engine.setSource(script);
        let gap = Infinity;
        const holds = new Set<string>();
        for (let t = 0; t < 1000 && !script.idle(); t++) {
          const w = b.tick();
          gap = Math.min(gap, clearances(w).hands);
          const id = w.hands[hand].holds;
          if (id) holds.add(id);
          if (script.doing()?.do === "pull") expect(w.hands[holder].holds).toBe("fan.You");
        }
        expect(script.idle()).toBe(true);
        expect(script.skipped).toEqual([]);
        expect([...holds]).toEqual([row[card].id]);
        expect(b.world.hands[hand].holds).toBe(row[card].id);
        expect(b.world.hands[holder].holds).toBe("fan.You");
        expect(gap).toBeGreaterThan(0);
      }
    });
  }
}
