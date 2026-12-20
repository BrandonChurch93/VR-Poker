import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { fakeTable } from "../src/hands/fake-table";
import { norm, sub } from "../src/hands/math";
import { movesSystem } from "../src/hands/moves";
import type { TablePort } from "../src/hands/port";
import { handsSystem } from "../src/hands/system";

// Reader boundary: four cards in the fan, one in the other hand. No poker input.
const need = Math.round(config.game.cardsSeenSeconds * config.clock.tickHz);
function visit() {
  const table = fakeTable(config), p = table.port;
  let held = 5, count = 5, hidden = false;
  const port: TablePort = { ...p, playerCards(w) {
    const eye = p.layout(w).menEyes.Vince;
    return p.playerCards(w).slice(0, count).map((card, i) => ({
      ...card, heldBy: i >= held ? null : i === 0 ? "left" : "right", inFan: i !== 0,
      onFelt: i >= held,
      faceNormal: i >= held || (hidden && i === 0) ? [0, -1, 0] : norm(sub(eye, p.shape(w, card.id)!.p)),
    }));
  }};
  const engine = createEngine({ config, seed: 5, systems: [handsSystem(p), table.system, movesSystem(port)] });
  table.dealRow(engine.world);
  return (ticks: number, holding = 5, present = 5, away = false) => {
    held = holding; count = present; hidden = away;
    const seen: number[] = [];
    for (let i = 0; i < ticks; i++) {
      for (const m of engine.step(1).hands.moves)
        if (m.do === "show_cards_to" && m.men.includes("Vince")) seen.push(i);
    }
    return seen;
  };
}

it.each([[1, 5], [4, 5], [4, 4]])("B7: %i held of %i present cannot grant Vince all five", (held, count) => {
  expect(visit()(2 * need + 1, held, count)).toEqual([]);
});

it("B7: a missing grip or a face turned away interrupts the full wait; both hands together count once", () => {
  const step = visit();
  expect(step(need)).toEqual([]);
  expect(step(1, 4)).toEqual([]);
  expect(step(need)).toEqual([]);
  expect(step(1, 5, 5, true)).toEqual([]);
  expect(step(2 * need + 1)).toEqual([need]);
});
