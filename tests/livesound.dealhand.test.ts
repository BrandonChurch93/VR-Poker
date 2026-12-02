// THE DEAL OVER A WHOLE HAND OF THE GAME ITSELF (the manager's call M49; the lead's B170, point 2):
// the game is run in node as a take runs it (startNight, preset hand.whole, seed 2), tick by tick,
// in the game's own order of systems. On every tick the table's `dealt` rows are read; at the end
// they are counted against the rows of cards.deal in the game's own sound log.
//
// On a tree whose table writes no `dealt` row yet (before the engine's half is joined), there is no
// card and there must be no sound of cards.deal either: the deal as a whole has none of its own.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { DEAL_ID, dealCounts, type DealtRow } from "../src/sound/deal";
import { TUNING } from "../src/sound/tuning";
// @ts-expect-error a plain script of node, with no types of its own
import { dealTable } from "../src/sound/testing/dealtable.mjs";

describe("the deal over a whole hand of the game itself (hand.whole, seed 2)", () => {
  it("as many sounds of cards.deal as cards dealt and drawn, one a card, at its place, none before it leaves, none the piece of the card before", () => {
    const night = startNight({ preset: "hand.whole", seed: 2, mode: "capture" });
    const hz = 60;
    const ticks = Math.floor(gamePresets[night.preset].seconds * hz);
    const cards: DealtRow[] = [];
    for (let t = 1; t <= ticks; t++) {
      night.engine.step(1);
      for (const h of night.engine.world.things.happened as unknown as DealtRow[]) if ((h.what as string) === "dealt") cards.push(JSON.parse(JSON.stringify(h)));
    }
    const world = night.engine.world;
    const sounds = world.sound.events.filter((e) => e.id === DEAL_ID && e.action === "play");
    const plan = dealCounts(world);
    expect(sounds.length).toBe(cards.length);
    expect(plan.cards).toBe(cards.length);
    expect(plan.sounds).toBe(cards.length);
    expect(plan.waiting).toBe(0);
    expect(plan.noneLeft).toBe(0);
    if (!cards.length) return; // the table of this tree writes no row yet
    // A whole hand: twenty cards dealt, and those drawn.
    expect(cards.filter((c) => !c.draw).length).toBe(20);
    const t = dealTable({ cards, sound: world.sound.events, hz, markSeconds: TUNING.dealMarkSeconds, pieceSeconds: TUNING.dealMarkSeconds.map(() => 1) });
    expect(t.counts).toMatchObject({ cardsWithOneSound: cards.length, soundsOfNoCard: 0, sameAsBeforeByRest: 0, startBeforeLeaving: 0 });
    expect(t.counts.worstOffMs).toBeLessThanOrEqual(500 / hz + 0.1);
  }, 180_000);
});
