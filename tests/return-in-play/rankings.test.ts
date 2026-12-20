import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { GameEvent } from "../../src/game/events";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { alwaysComesBack, homeOf } from "../../src/scenes/table/queries";
import { silentLengths } from "../../src/sound/testing/listread";

const limit = Math.round(config.shop.returnSeconds * config.clock.tickHz);

// Section 7: clock the first unheld tick beyond the rail or reach. A guide
// released beyond the rail goes home in the air (letgo.ts), not via the floor.
// Play through payout before checking the deadline so a late return can't hide a stuck hand.
it.each(["deal", "draw", "after_draw", "showdown"] as const)(
  "returns the same free ranking card within the loss deadline after a throw during %s",
  (phase) => {
    silentLengths();
    const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
    const { engine } = night;
    const w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    night.setSource(hands);
    const card = w.things.list.find(t => t.id === "ranking_card")!;
    expect(alwaysComesBack(card)).toBe(true);
    const [x, z] = homeOf(w.things, card)!.at;
    const home = () => card.where === "table" && card.asleep && card.heldBy === null &&
      insideReach([card.p[0], card.p[2]]) && Math.hypot(card.p[0] - x, card.p[2] - z) <= 0.001 &&
      tablePort.all(w).some(t => t.id === card.id);
    const play: GameEvent[] = [];
    let queued = -1, held = -1, released = -1, lost = -1, back = -1;
    let lostDuring: string | undefined;
    let offTableM = 0, airborne = 0, withinReach = false;
    const deal: { leave: number; rest: number }[] = [];
    let order = false, ended = false;
    for (let i = 0; i < 40_000; i++) {
      const view = w.game.view;
      if (queued < 0 && view?.handNumber === 1 && view.stage === phase) {
        expect(home()).toBe(true);
        queued = w.tick;
        hands.add([
          { do: "take", hand: "right", thing: card.id },
          // Past the player's right edge, in the gap before the side table.
          { do: "toss", hand: "right", toward: [0.42, 0.93] },
          { do: "rest", hand: "right" },
        ]);
      }
      engine.step(1);
      for (const e of w.things.happened) {
        if (e.what === "dealt" && !e.draw && e.leaveTick !== undefined && e.restTick !== undefined)
          deal.push({ leave: e.leaveTick, rest: e.restTick });
      }
      order ||= !!(w.shop.orders.length || w.shop.serve || w.shop.bought.length);
      for (const e of w.game.happenings) {
        if (e.kind === "hand_ended") ended = true;
        play.push(e);
      }
      if (queued >= 0 && back < 0) {
        if (held < 0 && card.heldBy === "right") held = w.tick;
        if (held >= 0 && released < 0 && card.heldBy === null) released = w.tick;
        const [px, , pz] = card.p;
        if (released >= 0 && lost < 0 && (Math.hypot(px, pz) > TABLE.radius || !insideReach([px, pz]))) {
          lost = w.tick;
          lostDuring = w.game.view?.stage;
          withinReach = insideReach([px, pz]);
        }
        if (released >= 0 && card.where === "air" && card.heldBy === null && Math.hypot(px, pz) > TABLE.radius) {
          offTableM = Math.max(offTableM, Math.hypot(px, pz) - TABLE.radius);
          airborne++;
        }
        if (lost >= 0 && home()) back = w.tick;
      }
      if (ended) break;
    }
    const first = Math.min(...deal.map(c => c.leave)), last = Math.max(...deal.map(c => c.rest));
    const trace = { phase, queued, held, released, lost, lostDuring, first, last, offTableM, airborne, back, elapsed: back - lost, limit, ended, order };
    console.log("ranking_card", trace);
    const milestones = ["deal_started", "deal_done", "pot_ended", "pot_pushed", "hand_ended"];
    expect(play.filter(e => milestones.includes(e.kind)).map(e => e.kind)).toEqual(milestones);
    expect(order).toBe(false);
    expect(play.filter(e => e.kind === "money_spent" && e.to === "house")).toEqual([]);
    expect(hands.skipped).toEqual([]);
    expect(queued).toBeGreaterThanOrEqual(0);
    expect(held).toBeGreaterThan(queued);
    expect(released).toBeGreaterThan(held);
    expect(lost).toBeGreaterThanOrEqual(released);
    expect(withinReach).toBe(true);
    // The game's deal stage is one tick. Check the physical deal, from the
    // first card leaving the dealer's hand until the last lands in its row.
    if (phase === "deal") {
      expect(deal).toHaveLength(20);
      expect(lost - 1).toBeGreaterThanOrEqual(first);
      expect(lost - 1).toBeLessThan(last);
    } else expect(lostDuring).toBe(phase);
    expect(offTableM).toBeGreaterThan(0.1);
    expect(airborne).toBeGreaterThan(1);
    expect(back).toBeGreaterThan(lost);
    expect(w.things.list.filter(t => t.id === "ranking_card")).toHaveLength(1);
    expect(w.things.list.find(t => t.id === "ranking_card")).toBe(card);
    expect(card.owner).toBe("You");
    expect(home()).toBe(true);
    expect(back - lost, JSON.stringify(trace)).toBeLessThanOrEqual(limit);
  },
);
