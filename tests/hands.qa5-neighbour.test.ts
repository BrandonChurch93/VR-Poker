// B8: distinguish looking from actually trying to take the neighbour's cards.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { dist, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort as port } from "../src/hands/table-port";
import { cardOfThing, cardsOf, deckCards, handOf } from "../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
function play(desktop: boolean) {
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
  const inputs: string[] = [], lines: (string | number)[][] = [];
  let paid = -1, nearest = Infinity, attempt = -1;
  const closes: (string | number)[][] = [], events: (string | number | null | undefined)[][] = [];
  let watch = () => {};
  const tick = () => {
    const t = w.tick;
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
    for (const m of w.hands.moves) if (m.do !== "thing") inputs.push(m.do);
    for (const e of w.game.happenings) {
      if (e.kind === "ante_paid" && e.seat === "You") paid = t;
      if (e.kind === "thing_done" && (e.name === "lean.cards" || e.name.startsWith("hands.grab.cards.")))
        events.push([t, e.name, e.man]);
    }
    for (const h of w.things.happened) if (h.what === "grabbed") closes.push([t, h.id, String(h.on)]);
    for (const l of w.talk.started) if (l.lineId.startsWith("B8.")) {
      assert.equal(l.startTick, t);
      assert.notEqual(l.notLoaded, true);
      assert.equal(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
        !s.silent && s.tick === t && s.id === l.lineId).length, 1);
      lines.push([l.setOffTick!, t, l.speaker, l.momentId!, l.lineId]);
    }
    watch();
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
  const row = handOf(w.things, "Vince"), card = row[2];
  watch = () => {
    assert.equal(w.game.stepNumber, prompt);
    for (const c of row) {
      assert(c.owner === "Vince" && c.heldBy === null && c.data.faceUp !== true);
      assert(w.hands.left.holds !== c.id && w.hands.right.holds !== c.id);
      if (attempt < 0) nearest = Math.min(nearest, dist(c.p, w.hands.head.p));
    }
  };
  // Negative control: a seated look (or E lean) stays outside the
  // activity reader's 45 cm limit. This does not prove lean.cards.
  if (desktop) {
    assert.equal(mouse.active(), "left");
    point(card.p);
    mouse.push(w.tick, { type: "key", code: "KeyE", down: true });
    step(170);
    point(card.p);
    assert(nearest < 0.7);
  } else {
    script.add([{ do: "gaze", yawDegrees: -14, pitchDegrees: 7, seconds: 2 }]);
    step(215);
  }
  assert(nearest > 0.45 && Number.isFinite(nearest));
  assert.deepEqual([closes, events, lines], [[], [], []]);
  attempt = w.tick;
  if (desktop) {
    mouse.push(w.tick, { type: "down" }); step(100);
    mouse.push(w.tick, { type: "up" }); step(1);
    mouse.push(w.tick, { type: "key", code: "KeyE", down: false });
  } else {
    script.add([{ do: "take", hand: "left", thing: card.id }, { do: "rest", hand: "left" }]);
  }
  step(520);
  console.log({ paid, nearest, attempt, closes, events, lines });
  assert.deepEqual(script.skipped, []);
  assert.deepEqual(inputs, ["push_stacks"]);
  const hit = Number(closes[0]?.[0]);
  assert(hit > attempt);
  assert.deepEqual(closes, [[hit, card.id, "Vince"]]);
  assert.deepEqual(events, [[hit + 1, "hands.grab.cards.vince", "Vince"]]);
  const answer = hit + (desktop ? 77 : 12);
  assert.deepEqual(lines, [[hit, answer, "Vince", "B8.m01", "B8.03"],
    [hit, answer + 195, "Sal", "B8.m03", "B8.10"]]);
  assert.deepEqual(balance(), money);
  assert.deepEqual(deal(), cards);
  assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
}
for (const desktop of [false, true]) it((desktop ? "mouse" : "scripted") +
  ": B8 Vince keeps all five; approaching is quiet, closing on his card draws Vince then Sal", () => play(desktop), 60_000);
