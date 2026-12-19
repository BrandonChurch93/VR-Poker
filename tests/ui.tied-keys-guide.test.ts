import { expect, it } from "vitest";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { cardIdOf } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";
import { handNamePlate } from "../src/ui/system";
import { LOSE_H1, TIE_KEYS, WIN_KEYS, shortBrokeConfig } from "./helpers/keys-decks";

it("forgets seen cards when a tie for the keys redeals the same hand", async () => {
  await readTheList();
  const cfg = shortBrokeConfig();
  const set = makeSystems({ config: cfg, playerByHands: true,
    stackedDeck: (hand, deal) => hand === 1 ? LOSE_H1 : hand === 2 ? (deal === 1 ? TIE_KEYS : WIN_KEYS) : null });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: false });
  const w = engine.world;
  const hands = playerHands(cfg, tablePort, engine.ctx.random);
  engine.setSource(hands);
  const seen = new Set<string>(), revealed: string[] = [], dealt: number[] = [];
  let deals = 0, ties = 0, won = false, stakes = 0, opened = -1, hiddenAfterDraw = false;
  while (!w.game.over && w.tick < 30000 && deals < 4) {
    engine.step(1);
    if (w.game.happenings.some(e => e.kind === "ante_paid" && e.seat === "You" && e.hand === 1))
      hands.add([{ do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.2 },
        { do: "rest", hand: "right" }, { do: "watch", up: false }]);
    const v = w.game.view!, you = v.seats.You, ids = you.cards.map(cardIdOf);
    const read = w.ui.readCards?.ids ?? [];
    const event = w.game.happenings.map(e => e.kind);
    if (opened < 0 && w.ui.helpOpen) opened = w.tick;
    if (opened >= 0 && !w.ui.helpOpen) throw Error("Help closed at " + w.tick);
    if (event.includes("deal_done")) {
      deals++;
      dealt.push(v.handNumber);
      expect(opened).toBeGreaterThan(0);
      expect(ids).toHaveLength(5);
      expect(read).toEqual([]);
      expect(handNamePlate(w, cfg)).toBeNull();
      // The same jack of spades was visible in the previous ace-high straight.
      if (deals === 3) expect(ids.filter(id => seen.has(id))).toEqual(["card.39"]);
      seen.clear();
    }
    if (event.includes("keys_offered")) {
      const ring = w.things.list.find(t => t.kind === "keys")!;
      hands.add([{ do: "take", hand: "left", thing: ring.id }, { do: "put", hand: "left", at: [0, 0.1] },
        { do: "rest", hand: "left" }]);
    }
    if (event.includes("keys_staked")) stakes++;
    if (event.includes("keys_hand_tied")) {
      ties++;
      expect(read).toEqual([]);
    }
    if (event.includes("keys_won")) won = true;
    // Independent oracle for this route: the player physically lifts each five before showing.
    for (const t of w.things.list) if (t.heldBy && t.where === "hand" && ids.includes(t.id)) seen.add(t.id);
    const known = ids.filter(id => seen.has(id));
    const expected = known.length === 5 ? you.handName : null;
    if (w.ui.handName !== expected || ids.some(id => read.includes(id) !== seen.has(id)))
      throw Error("Rank or known-card mismatch at " + w.tick + ": " + JSON.stringify({ ids, read, known, expected, ui: w.ui.handName }));
    if (!hiddenAfterDraw && deals === 1 && v.stage === "after_draw" && known.length === 2) {
      expect(handNamePlate(w, cfg)).toBeNull();
      hiddenAfterDraw = true;
    }
    if (expected && revealed.at(-1) !== expected) {
      expect(handNamePlate(w, cfg)).not.toBeNull();
      revealed.push(expected);
    }
  }
  expect({ stakes, ties, won, hiddenAfterDraw }).toEqual({ stakes: 1, ties: 1, won: true, hiddenAfterDraw: true });
  expect(dealt).toEqual([1, 2, 2, 3]);
  expect(revealed).toEqual(["nine high", "pair of twos", "straight, ace high", "royal flush"]);
}, 120000);
