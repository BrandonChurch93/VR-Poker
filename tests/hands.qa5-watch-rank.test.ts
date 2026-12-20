// Live ante, real activity reader, no injected presses, facts, moves, or speech.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sub, toLocal } from "../src/hands/math";
import { handPoints } from "../src/hands/skeleton";
import { touchedSpot } from "../src/hands/watch";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const driver of ["mouse", "script"] as const) for (const rank of [true, false]) {
  const fact = rank ? "ranking_card.pickup" : "watch.help";
  const line = rank ? "B11.02" : "B11.05";
  it(driver + " " + fact + " starts " + line + " without advancing or paying the ante", () => {
    const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
    const { engine } = n, w = engine.world, { aim, from } = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(aim, from) });
    const script = scriptedHands(config, tablePort, engine.ctx.random);
    n.setSource(driver === "mouse" ? mouse : script);
    for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) engine.step(1);
    assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
    const balance = () => {
      const view = w.game.view!;
      return [view.handNumber, view.stage, view.seats.You.dollars, view.potDollars,
        worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))];
    };
    const start = w.tick, before = balance();
    const actions: number[] = [], presses: string[] = [], spoken: [string, number][] = [];
    let touches = 0, held = 0, watch = 0, firstHold = -1;
    function step(count: number) {
      for (let i = 0; i < count; i++) {
        const t = w.tick;
        engine.step(1);
        assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
        assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
        assert.deepEqual(balance(), before);
        assert.equal(w.shop.spends.length + w.shop.orders.length + w.shop.bought.length, 0);
        assert(!w.game.happenings.some(e => e.kind === "move_refused" || e.kind === "ante_paid" ||
          e.kind === "move" || e.kind === "money_spent"));
        const card = w.things.list.find(t => t.id === "ranking_card")!;
        const inHand = card.where === "hand" && card.heldBy !== null && w.hands[card.heldBy].holds === card.id;
        if (inHand && held++ === 0) firstHold = t;
        if (w.ui.watchUp) watch++;
        if (moreOf(w).watch.touching === "seat") touches++;
        presses.push(...w.hands.presses);
        for (const move of w.hands.moves) {
          assert.equal(move.do, "thing");
          if (move.do === "thing" && move.name === fact) {
            if (rank) {
              assert(inHand && firstHold === t);
            } else {
              const { left, right } = w.hands;
              const tip = handPoints("right", right.wrist, right.pinch, right.curl).tips[1];
              assert.equal(touchedSpot(config, toLocal(left.wrist, tip), false, left.wrist), "watch");
              assert(w.ui.watchUp && w.hands.presses.includes("watch.help") && w.ui.helpOpen);
            }
            actions.push(t);
          }
        }
        for (const l of w.talk.started) if (l.lineId.startsWith("B11.")) spoken.push([l.lineId, t]);
      }
    }
    const tap = (code: string) => {
      for (const down of [true, false]) { mouse.push(w.tick, { type: "key", code, down }); step(1); }
    };
    step(120);
    if (rank) {
      if (driver === "mouse") {
        const [x, y] = mouse.screenOf(tablePort.shape(w, "ranking_card")!.p)!;
        assert(Math.max(Math.abs(x), Math.abs(y)) < 1);
        mouse.push(w.tick, { type: "move", x, y });
        step(46);
        mouse.push(w.tick, { type: "down" });
      } else script.add([{ do: "take", hand: "right", thing: "ranking_card" }]);
      step(180);
      assert(held >= 72, "real ranking card held past commit time: " + held);
      assert.equal((w.ui as { rankingOpen?: number }).rankingOpen, 1);
      assert(!w.ui.helpOpen);
    } else {
      if (driver === "mouse") tap("KeyW");
      else script.add([{ do: "watch", up: true }]);
      step(100);
      assert(w.ui.watchUp && !w.ui.helpOpen);
      assert.deepEqual([actions, presses, spoken], [[], [], []]);
      if (driver === "mouse") tap("KeyH");
      else script.add([{ do: "press", item: "watch", seconds: 0.15 }]);
      step(130);
      assert(w.ui.helpOpen);
      // The menu needs a continuous hold. Make real contact but withdraw early.
      if (driver === "mouse") {
        mouse.push(w.tick, { type: "key", code: "KeyR", down: true });
        for (let i = 0; i < 150 && !touches; i++) step(1);
        mouse.push(w.tick, { type: "key", code: "KeyR", down: false });
      } else script.add([{ do: "press", item: "seat", seconds: 0.15 }]);
      step(120);
      assert(touches > 0 && touches < config.clock.tickHz, "seat contact ticks: " + touches);
      assert(w.ui.helpOpen);
    }
    step(240);
    console.log(JSON.stringify({ driver, fact, start, before, end: w.tick, held, watch, touches, actions, presses, spoken }));
    assert.deepEqual(script.skipped, []);
    assert.deepEqual(presses, rank ? [] : ["watch.help"]);
    assert.equal(actions.length, 1);
    assert.deepEqual(spoken.map(([id]) => id), [line]);
    assert(spoken[0][1] >= actions[0]);
  }, 90_000);
}
