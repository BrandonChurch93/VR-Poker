// B10090. The live ten-order replay is in shop.pricebeforeroom. Here, ask
// which gaps can start a new take-off without advancing a night.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { CLEARING } from "../src/core/dealerwork";
import { emptyWorld } from "../src/core/world";
import { Game, type Step } from "../src/game/game";
import { computeServeGate } from "../src/shop/system";

const gate = (keysHand: boolean, what: Step["what"], inTicks: number | null) => {
  const w = emptyWorld(config, 1);
  w.tick = 200;
  w.game.view = { ...new Game({ seed: 1 }).view(), stage: "ante", keysHand };
  w.game.pending = { actor: "Sal", what };
  w.game.nextStepTick = inTicks === null ? null : w.tick + inTicks;
  return computeServeGate(w);
};

describe("Sal clears room for an order only outside the committed keys deal", () => {
  it("reserves both gaps after the last match, including while a line holds up the step", () => {
    for (const what of ["shuffle", "deal"] as const) {
      for (const offset of [240, 4, 0, -1]) {
        const g = gate(true, what, offset);
        expect(g.dealImminent, what + " in " + offset).toBe(true);
        expect(g.salDealing).toBe(false); // he is not yet dealing cards
      }
    }
  });

  it("does not reserve matching, the draw or the rest of a keys hand", () => {
    for (const what of ["match_keys", "open_round", "open_draw", "draw", "end_hand"] as const)
      expect(gate(true, what, 4).dealImminent, what).toBe(false);
  });

  it("leaves ordinary shuffles and the exact dated deal window alone", () => {
    expect(gate(false, "shuffle", 4).dealImminent).toBe(false);
    expect(gate(false, "deal", null).dealImminent).toBe(false);
    expect(gate(false, "deal", -1).dealImminent).toBe(false);
    expect(gate(false, "deal", 0).dealImminent).toBe(true);
    expect(gate(false, "deal", CLEARING.touchTicks - 1).dealImminent).toBe(true);
    expect(gate(false, "deal", CLEARING.touchTicks).dealImminent).toBe(false);
  });
});
