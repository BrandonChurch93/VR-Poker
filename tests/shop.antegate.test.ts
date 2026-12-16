// THE ANTE CALLED AND NOT YET PUT IN, AS THE SHOP READS IT FROM THE GAME (the lead's B8742 and B8766, Dec 16, 2026).
// src/shop/system.ts gives the shop's engine `anteOwedDollars` on every tick; the take-off counts it out of the
// dollars that cover an order's price (tests/shop.takeoff.test.ts holds that rule). Here: the gate says the ante
// on the ticks the game itself has it called and unpaid by the player, and on no other tick. Read from the game's
// own happenings (ante_called, ante_paid), by ticks; no wall time is asserted.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 180_000 });

const SEED = 93;
const RUN_TICKS = 9_000;

describe("shop.antegate: the shop's gate says the ante the game has called", () => {
  it("night.later, seed 93, nothing pressed: the gate's ante is the game's ante from the tick after it is called to the tick the player puts it in, and 0 on every other tick", async () => {
    await readTheList();
    const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    let said = 0;
    const stepWas = shop.step.bind(shop);
    shop.step = (gate) => {
      said = gate?.anteOwedDollars ?? 0;
      return stepWas(gate);
    };
    const ante = config.game.anteStacks * config.game.stackValue;
    let owed = false;
    const spans: { called: number; paid: number }[] = [];
    let called = -1;
    for (let i = 0; i < RUN_TICKS && !w.game.over; i++) {
      night.engine.step(1);
      const t = w.tick - night.startTick;
      let calledNow = false;
      for (const h of w.game.happenings as readonly { kind: string; seat?: string }[]) {
        if (h.kind === "ante_called") { owed = true; calledNow = true; called = t; }
        if (h.kind === "ante_paid" && h.seat === "You") { owed = false; spans.push({ called, paid: t }); }
      }
      // The game steps before the shop in a tick: on the tick the ante is called the step in wait is already an
      // ante, and on the tick the player puts it in the step in wait is the next one.
      expect(said, `tick ${t}: the gate's ante (the game: ${owed ? "called, not put in" : "none in wait"}${calledNow ? ", called on this tick" : ""})`).toBe(owed ? ante : 0);
    }
    expect(spans.length, "antes of the player's read").toBeGreaterThanOrEqual(2);
    console.log(`MEASURED seed ${SEED}, ${RUN_TICKS} ticks: the ante (${ante} dollars) called and put in by the player on ticks ${spans.map((s) => `${s.called} to ${s.paid}`).join(", ")}.`);
  });
});
