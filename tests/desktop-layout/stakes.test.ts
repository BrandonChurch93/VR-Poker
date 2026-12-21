import { expect, it } from "vitest";
import { copy } from "../../src/copy";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import type { World } from "../../src/core/world";
import { movesSystem } from "../../src/hands/moves";
import { tablePort } from "../../src/hands/table-port";
import { makeThing } from "../../src/scenes/table/things";

// Isolated table samples, not an autoplay or a complete night.
const table = () => createEngine({ seed: 5, config, mode: "live", autoplay: false, systems: [movesSystem(tablePort)] });

it("Y names the offer, both available locations and a fresh press after return", () => {
  const y = Object.fromEntries(copy.howTo.pokerKeys).Y;
  expect(y).toMatch(/Sal offers a last hand.*stake your keys.*your hand or the table/i);
  expect(y).toMatch(/away.*press Y again when they return/i);
  const w = table().world;
  const ring = makeThing(w.things, "keys", [0, config.seat.tableHeightM, .4], { owner: "You" });
  for (const hand of ["left", "right"] as const) {
    ring.where = "hand";
    ring.heldBy = hand;
    w.hands[hand].holds = ring.id;
    expect(tablePort.keyStakeAway!(w), hand).toBe(false);
    ring.heldBy = w.hands[hand].holds = null;
  }
  for (const place of ["air", "floor", "man", "table"] as const) {
    ring.where = place;
    expect(tablePort.keyStakeAway!(w), place).toBe(place !== "table");
  }
});

it.each([true, false])("one settled card counts during betting, faceUp=%s", faceUp => {
  const fold = Object.fromEntries(copy.howTo.moves).Fold;
  expect(fold).toMatch(/betting turn.*one card left past the line folds your whole hand, face up or down/i);
  expect(fold).toContain("Cards dropped on the floor return free.");
  const engine = table(), w = engine.world;
  w.game.view = { stage: "before_draw", handNumber: 1, nightNumber: 1, nightOver: false } as World["game"]["view"];
  w.game.pending = { actor: "You", what: "turn" };
  makeThing(w.things, "card", [0, config.seat.tableHeightM, .08], {
    owner: "You", data: { seat: "You", spot: "loose", slot: 2, faceUp },
  });
  expect(tablePort.pastTheLine(w).cards).toMatchObject([{ place: 2, faceUp }]);
  const moves = [];
  for (let i = 0; i < Math.ceil(config.game.commitSeconds * config.clock.tickHz) + 4; i++) {
    engine.step(1);
    moves.push(...w.hands.moves);
  }
  expect(moves).toEqual([{ do: "cards_past_line", cards: [2] }]);
});
