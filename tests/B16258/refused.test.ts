// kit/02-SUBJECT.md, "Out of turn": nothing counts and the things go back.
// Only emulated grip poses, trigger and squeeze reach a normal live night.
// In particular, do NOT use player-script's draw helper: it manually picks
// up old refused cards, hiding what happens if I simply offer another one.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { console.log((await readTheList()).said); });

for (const early of [false, true]) {
  it((early ? "one refused offer, then " : "control: ") + "trade only the newly chosen card", () => {
    const seed = 5;
    const n = startNight({ mode: "live", preset: "night.later", seed, byHands: true, autoplay: false });
    const w = n.engine.world;
    assert.equal(w.seed, seed);
    const poses = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
    const lean = leaningHead();
    n.setSource(headsetSource((tick, world) => {
      const sample = poses.at(tick, world);
      return { head: lean(sample), left: { ...emulatedController(sample.hands.left), joints: null },
        right: { ...emulatedController(sample.hands.right), joints: null } };
    }, stillInputs(0, config)));
    const mine = () => handOf(w.things, "You");
    const me = () => w.game.view!.seats.You;
    const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
    const crossed: number[][] = [], swaps: number[] = [], refused: string[] = [];
    const log: unknown[] = [];
    const limit = Math.round(config.shop.returnSeconds * config.clock.tickHz);
    let refusal = -1, home = -1, moving = -1;
    const step = () => {
      const before = w.game.pending;
      n.engine.step(1);
      const deck = cardsOf(w.things);
      assert.equal(new Set(deck.map(c => c.id)).size, 52);
      assert.equal(deck.length, 52);
      assert.equal(new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size, 52);
      assert(!w.hands.autoplay && !w.hands.presses.length && !n.engine.lastInputs!.presses.length);
      assert(w.hands.left.tracked && w.hands.right.tracked);
      for (const m of w.hands.moves) if (m.do === "cards_past_line") {
        crossed.push([...m.cards]);
        log.push([w.tick, before, m]);
      }
      for (const e of w.game.happenings) {
        assert(e.kind !== "money_spent");
        if (e.kind === "move_refused") {
          assert.equal(e.tried, "cards_past_line");
          assert.notEqual(before?.actor, "You");
          refused.push(e.reason);
          refusal = e.tick;
        }
        if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
        if (["turn_started", "draw_turn_started", "cards_swapped", "move_refused", "move"].includes(e.kind))
          log.push([w.tick, e]);
      }
      if (refusal >= 0 && home < 0 && w.tick - refusal <= limit) {
        const card = mine()[0]!;
        if (card.data.path && moving < 0) moving = w.tick;
        if (card.data.spot === "row" && !card.data.path && card.asleep && !card.heldBy &&
            dist(card.p, rowCardPose("You", 0, false).p) * 1000 <= config.hands.checks.returnToleranceMm)
          home = w.tick;
      }
    };
    const wait = (name: string, done: () => boolean) => {
      const end = w.tick + 6000;
      while (!done() && !w.game.over && w.tick < end) step();
      assert(done(), name);
    };
    const play = (...steps: ScriptStep[]) => {
      poses.add(steps);
      step();
      wait(steps[0]!.do, () => poses.idle());
      assert.deepEqual(poses.skipped, []);
    };
    const pay = (stacks: number) => {
      // A returned card can be lying beside the four still in the right
      // hand; do not re-grip or lay that fan in order to call with the left.
      const moves = scriptFor(config, tablePort, w, { do: "push_stacks", stacks }, true)!;
      play(...moves.filter(s => "hand" in s && s.hand === "left"));
    };
    const answer = () => {
      const current = w.game.stepNumber, price = w.game.view!.toCallStacks;
      if (price) pay(price);
      else play({ do: "knock", hand: "left" });
      wait("betting action", () => w.game.stepNumber !== current);
    };
    const offer = (slot: number, at: [number, number]) => {
      const card = mine()[slot]!;
      play({ do: "pull", hand: "left", card: slot });
      assert.equal(w.hands.left.holds, card.id);
      assert.equal(card.heldBy, "left");
      log.push([w.tick, "pinched", slot, card.id, w.game.pending]);
      play({ do: "put", hand: "left", at }, { do: "rest", hand: "left" });
    };
    try {
      wait("ante", () => prompt("ante"));
      pay(config.game.anteStacks);
      wait("first bet", () => prompt("turn"));
      play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
      const initial = mine(), ids = initial.map(c => c.id);
      assert.equal(ids.length, 5);
      assert(initial.every(c => c.heldBy === "right"));
      answer();
      if (early) {
        offer(0, [-0.07, 0.085]);
        wait("explicit refusal", () => refusal >= 0 || swaps.length > 0 || prompt("draw"));
        assert.deepEqual(refused, ["out_of_turn"]);
        assert.deepEqual(crossed, [[0]]);
        assert(initial.slice(1).every(c => c.heldBy === "right"));
      }
      while (!prompt("draw")) {
        wait("next decision", () => prompt("turn") || prompt("draw"));
        if (prompt("turn")) answer();
      }
      const cash = me().dollars;
      for (let i = 0; i <= limit; i++) step();
      assert(prompt("draw") && !swaps.length && me().dollars === cash);
      assert.deepEqual(mine().map(c => c.id), ids);
      const old = initial[0]!;
      log.push([w.tick, "before fresh choice", ids, old.data.spot, old.p, moving, home]);
      // Keep going even when the earlier return failed: measure the actual
      // accepted count and card identities, not just the stranded pose.
      offer(1, [-0.025, 0.03]);
      wait("replacement landed", () => swaps.length > 0 && w.game.view?.stage === "after_draw" &&
        mine().length === 5 && mine().every(c => !c.data.path));
      const final = mine();
      assert.equal(me().dollars, cash);
      assert.equal(initial[1]!.data.spot, "discards");
      assert(final.every((c,i) => c.owner === "You" && c.data.slot === i &&
        c.data.rank === me().cards[i]!.rank && c.data.suit === me().cards[i]!.suit));
      assert.deepEqual({ refused, crossed, swaps, returned: !early || (moving > refusal && home > moving &&
        home - refusal <= limit), changed: final.flatMap((c,i) => c.id !== ids[i] ? [i] : []) },
        { refused: early ? ["out_of_turn"] : [], crossed: early ? [[0], [1]] : [[1]],
          swaps: [1], returned: true, changed: [1] });
      assert(!ids.includes(final[1]!.id));
    } finally {
      console.log(JSON.stringify({ seed, early, log, refusal, moving, home, crossed, swaps, tick: w.tick,
        pending: w.game.pending, cards: mine().map(c => [c.id, c.data.spot, c.heldBy, c.p]) }));
    }
  }, 100_000);
}
