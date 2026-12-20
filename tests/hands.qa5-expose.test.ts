// kit/02 B7. Same unstacked deal and check, with or without the turn
// of the left fan. Visibility, Vince's decision and speech come from play.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { dot, norm, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort as port } from "../src/hands/table-port";
import { handsTuning } from "../src/hands/tuning";
import { cardOfThing, cardsOf, deckCards, handOf } from "../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
const observers = ["Vince", "Sal"] as const;
const dwell = Math.round(config.game.cardsSeenSeconds * config.clock.tickHz);

function play(desktop: boolean, expose: boolean) {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, port, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  const script = scriptedHands(config, port, engine.ctx.random);
  night.setSource(desktop ? mouse : script);
  const view = () => w.game.view!;
  const balance = () => {
    const cash = seats.map(s => worthOf(moneyOf(w.things, s)));
    const pot = worthOf(potOf(w.things));
    assert.deepEqual(cash, seats.map(s => view().seats[s].stacks));
    assert.equal(pot, view().potStacks);
    assert.equal(cash.reduce((a, b) => a + b, pot), 80);
    return [...cash, pot];
  };
  const deal = () => {
    const deck = deckCards(w.things);
    const hands = seats.map(s => handOf(w.things, s));
    assert.equal(deck.length, 32);
    hands.forEach((a, i) => {
      assert.equal(a.length, 5);
      assert.deepEqual(a.map(cardOfThing), view().seats[seats[i]].cards);
    });
    const all = [...deck, ...hands.flat()];
    assert.equal(cardsOf(w.things).length, 52);
    assert.equal(new Set(all.map(t => t.id)).size, 52);
    assert.equal(new Set(all.map(t => t.data.index)).size, 52);
    return all.map(t => t.id);
  };
  let paid = -1, seen = -1, checked = -1, acted = -1;
  const inputs: string[] = [], lines: (string | number)[][] = [];
  const sight = { Vince: 0, Sal: 0, Donnie: 0 };
  const tick = () => {
    const t = w.tick;
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
    const moves = w.hands.moves.filter(m => m.do !== "thing");
    for (const m of moves) inputs.push(m.do);
    // Independently measure all five normals at the actual held positions.
    if (w.hands.left.holds === "fan.You" && seen < 0) {
      const cards = port.playerCards(w), eyes = port.layout(w).menEyes;
      for (const man of ["Vince", "Sal", "Donnie"] as const) {
        const facing = cards.length === 5 && cards.every(c => c.heldBy === "left" &&
          dot(c.faceNormal, norm(sub(eyes[man], port.shape(w, c.id)!.p))) >= handsTuning.facesMen);
        sight[man] = facing ? sight[man] + 1 : 0;
      }
    }
    for (const e of w.game.happenings) {
      assert.notEqual(e.kind, "move_refused");
      if (e.kind === "ante_paid" && e.seat === "You") {
        assert.deepEqual(moves, [{ do: "push_stacks", stacks: 1 }]);
        assert.equal(e.stacks, 1);
        paid = e.tick;
      }
      if (e.kind === "cards_seen") {
        assert(expose && seen < 0 && checked < 0);
        assert.equal(e.tick, t);
        assert.deepEqual(moves, [{ do: "show_cards_to", men: observers }]);
        assert.deepEqual(e.by, observers);
        assert.deepEqual(view().player.cardsSeenBy, observers);
        const since = w.hands.more.reader.seenBySince;
        for (const man of observers) {
          assert(sight[man] >= dwell + 1);
          assert(t - since[man] >= dwell);
        }
        assert.equal(t - Math.max(since.Vince, since.Sal), dwell);
        assert.equal(since.Donnie, -1);
        assert.equal(sight.Donnie, 0);
        seen = t;
      }
      if (e.kind === "move" && e.seat === "You") {
        assert.deepEqual(moves, [{ do: "knock" }]);
        assert.equal(e.move, "check");
        assert.equal(e.tick, t);
        checked = t;
      }
      if (e.kind === "move" && e.seat === "Vince") {
        assert(checked > paid && checked < t && acted < 0);
        assert.deepEqual([e.move, e.why?.code, e.stacks], expose ? ["bet", "saw_weak", 1] : ["check", "weak_checks", 0]);
        acted = t;
      }
    }
    for (const l of w.talk.started) if (l.lineId.startsWith("B7.") || (acted >= 0 && l.speaker === "Vince")) {
      assert.equal(l.startTick, t);
      assert.notEqual(l.notLoaded, true);
      assert.equal(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
        !s.silent && s.tick === t && s.id === l.lineId).length, 1);
      lines.push([l.setOffTick!, t, l.speaker, l.momentId!, l.lineId]);
    }
  };
  const step = (n: number) => { for (let i = 0; i < n; i++) tick(); };
  const until = (ok: () => boolean, limit: number) => {
    for (let i = 0; i < limit && !ok(); i++) tick();
    assert(ok(), JSON.stringify([w.tick, w.game.pending, inputs, lines]));
  };
  let x = 0, y = -0.2;
  const point = (p: Vec3) => {
    const xy = mouse.screenOf(p);
    assert(xy && xy.every(v => Math.abs(v) <= 1));
    const x0 = x, y0 = y;
    for (let i = 1; i <= 28; i++) {
      x = x0 + (xy[0] - x0) * i / 28;
      y = y0 + (xy[1] - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      tick();
    }
    step(18);
  };
  const key = (code: string) => {
    for (const down of [true, false]) { mouse.push(w.tick, { type: "key", code, down }); tick(); }
  };
  step(368);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  if (desktop) {
    key("Tab"); // choose left before paying; a hand lent just for cash would switch back
    point(port.shape(w, "stack.You.14")!.p);
    mouse.push(w.tick, { type: "down" }); step(90);
    assert.equal(w.hands.left.holds, "stack.You.14");
    point([-0.04, port.layout(w).feltY, 0.09]);
    mouse.push(w.tick, { type: "up" });
  } else {
    step(2);
    script.add(scriptFor(config, port, w, { do: "push_stacks", stacks: 1 }, false)!);
  }
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn", 3000);
  step(60);
  assert(paid > 0 && view().stage === "before_draw");
  const prompt = w.game.stepNumber, cards = deal(), money = balance();
  assert.deepEqual(money, [19, 19, 19, 19, 4]);
  if (desktop) {
    // The abstract fan origin can be below the viewport. Click a visible card.
    point(port.shape(w, port.playerCards(w)[2].id)!.p);
    mouse.push(w.tick, { type: "down" }); step(90);
    key("KeyF");
  } else script.add([{ do: "take", hand: "left", thing: "fan.You" }, { do: "look", hand: "left" }]);
  step(154);
  const privateFan = () => {
    assert.equal(w.hands.left.holds, "fan.You");
    const five = port.playerCards(w);
    assert.equal(five.length, 5);
    assert(five.every(c => c.heldBy === "left" && dot(c.faceNormal, norm(sub(w.hands.head.p, port.shape(w, c.id)!.p))) > 0.7));
    assert.deepEqual(view().player.cardsSeenBy, []);
    assert.equal(seen, -1);
  };
  privateFan();
  if (desktop) { if (expose) key("KeyF"); else step(2); }
  else if (expose) script.add([{ do: "show", hand: "left", seconds: 3 }]);
  step(240);
  assert.equal(w.hands.left.holds, "fan.You");
  assert.equal(w.game.stepNumber, prompt);
  assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
  assert.deepEqual(balance(), money);
  assert.deepEqual(deal(), cards);
  if (!expose) privateFan();
  else assert(seen > paid && lines.length === 1);
  if (desktop) {
    key("Tab"); mouse.push(w.tick, { type: "up" }); step(30); key("Space");
  } else script.add([{ do: "knock", hand: "right" }]);
  until(() => acted >= 0, 600);
  step(90); // let Vince's own line start, before Sal's next move
  console.log(desktop ? "mouse" : "script", { expose, paid, seen, checked, acted, lines, sight });
  assert.deepEqual(script.skipped, []);
  assert.deepEqual(inputs, expose ? ["push_stacks", "show_cards_to", "knock"] : ["push_stacks", "knock"]);
  assert.deepEqual(lines, expose ? [[seen, seen + 45, "Sal", "B7.m03", "B7.11"],
    [acted, acted + 45, "Vince", "A6.m02", "A6.22"]] :
    [[acted, acted + 45, "Vince", "A6.m01", "A6.07"]]);
  assert.deepEqual(deal(), cards);
  assert.deepEqual(balance(), expose ? [19, 18, 19, 19, 5] : money);
  return cards;
}

for (const desktop of [false, true]) it((desktop ? "mouse" : "scripted") +
  ": B7 exposure makes Vince bet; the identical private fan leaves him checking", () => {
  const shown = play(desktop, true);
  assert.deepEqual(play(desktop, false), shown);
}, 60_000);
