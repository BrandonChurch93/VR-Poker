// C10 at a real betting prompt. A stack can be a gift; the fan must come home free.
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import type { HandSide, Vec3 } from "../src/core/world";
import { add, dist, lerp3, norm, scale, smooth, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { headLean, shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { rowPlace } from "../src/scenes/table/layout";
import { FAN_ID } from "../src/scenes/table/queries";
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import { tablePort as port } from "../src/hands/table-port";
import { cardOfThing, cardsOf, deckCards, handOf } from "../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
const hz = config.clock.tickHz;
function play(mouseMode: boolean, item: "cards" | "cash" | "die", man: "Sal" | "Vince") {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const script = scriptedHands(config, port, engine.ctx.random);
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, port, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(aim, from) });
  night.setSource(mouseMode ? mouse : script);
  const view = () => w.game.view!;
  const balance = () => {
    const cash = seats.map(s => worthOf(moneyOf(w.things, s)));
    const pot = worthOf(potOf(w.things));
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
  const mine = () => handOf(w.things, "You");
  const stack = () => moneyOf(w.things, "You").filter(t => t.kind === "stack").sort((a,b) => b.p[1] - a.p[1])[0]!;
  let watch = () => {};
  let paid = -1;
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      assert(!w.hands.autoplay && !engine.lastInputs!.presses.length);
      for (const e of w.game.happenings) if (e.kind === "ante_paid" && e.seat === "You") paid = w.tick;
      watch();
    }
  };
  let x = 0, y = -0.2;
  function move(a: number, b: number, count = 28) {
    const x0 = x, y0 = y;
    for (let i = 1; i <= count; i++) {
      x = x0 + (a - x0) * i / count;
      y = y0 + (b - y0) * i / count;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(18);
  }
  function point(p: Vec3, count = 28) {
    const xy = mouse.screenOf(p);
    assert(xy && xy.every(v => Math.abs(v) <= 1), JSON.stringify([p, xy]));
    move(xy[0], xy[1], count);
  }
  const down = () => mouse.push(w.tick, { type: "down" });
  const up = () => mouse.push(w.tick, { type: "up" });
  step(370);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  if (mouseMode) {
    point(stack().p); down(); step(90);
    point([-0.04, port.layout(w).feltY, 0.09]); up();
  } else script.add(scriptFor(config, port, w, { do: "push_stacks", stacks: 1 }, false)!);
  for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) step(1);
  step(120);
  assert(paid > 0 && view().stage === "before_draw");
  const money = stack();
  const id = item === "cards" ? FAN_ID : item === "cash" ? money.id : "dice.0";
  const before = deal(), want = balance(), turn = w.game.stepNumber;
  assert.deepEqual(want, [19, 19, 19, 19, 4]);
  const ids = item === "cards" ? mine().map(t => t.id) : [id];
  const throws = new Set<string>(), flights = new Set<string>();
  const hits: number[] = [], sounds: number[] = [], spent: number[] = [];
  const lines: [string, string, number, number][] = [];
  const heard = () => night.set.shop.dispatchedEvents().map(d => d.event).filter(e => /^hands\.(throw|cash|cards)\./.test(e));
  let release = -1, back = -1, peak = 0, stride = 0;
  let throwing = false;
  let side: HandSide = man === "Vince" ? "left" : "right";
  const hand = () => w.hands[side];
  let prev = hand().wrist.p;
  const home = () => mine().every(c => {
    const [a,b] = rowPlace("You", Number(c.data.slot));
    return c.where === "table" && c.asleep && !c.data.path && !c.data.faceUp && c.data.spot === "row" &&
      Math.hypot(a - c.p[0], b - c.p[2]) < 0.001;
  });
  watch = () => {
    const t = w.tick - 1;
    assert.equal(w.game.pending?.actor, "You");
    assert.equal(w.game.pending?.what, "turn");
    assert.equal(w.game.stepNumber, turn);
    // The table processes money_spent on its next tick; check both ledgers every tick.
    assert.deepEqual(balance(), want);
    assert(!w.hands.moves.some(m => m.do !== "thing"), JSON.stringify(w.hands.moves));
    for (const e of w.game.happenings) {
      assert(!["move", "move_refused", "hand_ended", "ante_paid", "cards_swapped"].includes(e.kind));
      if (e.kind === "money_spent") {
        assert.equal(item, "cash");
        assert.deepEqual([e.to, e.stacks, e.what], [man, 1, "hands.cash:" + id]);
        spent.push(t);
        want[0]--; want[seats.indexOf(man)]++;
      }
    }
    assert.deepEqual(deal(), before);
    assert.deepEqual([...seats.map(s => view().seats[s].stacks), view().potStacks], want);
    if (throwing && release < 0) {
      peak = Math.max(peak, dist(add(shoulderOf(side), headLean(w) ?? [0,0,0]), hand().wrist.p));
      stride = Math.max(stride, dist(prev, hand().wrist.p));
      if (hand().holds === null) release = t;
    }
    prev = [...hand().wrist.p];
    for (const f of w.things.cardThrows ?? []) throws.add(f.id);
    for (const c of w.things.list) if (ids.includes(c.id) && c.where === "air" && !c.data.path) flights.add(c.id);
    if (item === "cards" && release >= 0 && back < 0 && home()) back = t;
    for (const r of w.things.happened) if (r.what === "hit" && ids.includes(r.id) && seats.some(s => s === r.on)) {
      assert.equal(r.on, man);
      hits.push(t);
    }
    for (const s of w.sound.events) if (s.tick === t && s.id === "hit.body" && s.action === "play" && !s.silent) sounds.push(t);
    for (const l of w.talk.started) if (l.lineId.startsWith("C10.")) {
      assert.equal(l.startTick, t);
      assert.notEqual(l.notLoaded, true);
      assert.equal(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
        !s.silent && s.tick === t && s.id === l.lineId).length, 1);
      lines.push([l.lineId, l.speaker, l.setOffTick!, t]);
    }
  };
  if (mouseMode) {
    const target = () => point(port.shape(w, item === "cards" ? port.playerCards(w)[2].id : id)!.p);
    target();
    if (item === "die") {
      mouse.push(w.tick, { type: "key", code: "KeyE", down: true });
      step(60); target(); target();
    }
    down(); step(90);
    side = mouse.active();
    if (item === "die") {
      mouse.push(w.tick, { type: "key", code: "KeyE", down: false });
      step(90);
    }
    point(w.men[man].headDrawn!.p);
  } else {
    script.add([{ do: "take", hand: side, thing: id }]);
    step(155);
  }
  assert.equal(hand().holds, id);
  assert.deepEqual([hits, lines, spent, heard()], [[], [], [], []]);
  const pickupM = dist(shoulderOf(side), hand().wrist.p);
  if (mouseMode) {
    if (item !== "die") for (const down of [true, false]) mouse.push(w.tick, { type: "key", code: "KeyT", down, shift: true });
    up();
  } else {
    // ScriptStep.toss aims at the felt. Use native scripted wrist samples instead:
    // draw back, travel five ticks at speed, then open. No hold, hit or move in these rows.
    const S = shoulderOf(side), eyes = port.layout(w).menEyes![man];
    const end = add(S, scale(norm(sub([eyes[0], S[1], eyes[2]], S)), 0.47));
    const at = add(end, sub(port.shape(w, id)!.p, hand().wrist.p));
    const seconds = man === "Sal" ? 0.43 : 0.31;
    const velocity = scale(sub([eyes[0], eyes[1] - 0.25 + 4.905 * seconds ** 2, eyes[2]], at), 1 / seconds);
    const delta = scale(norm(velocity), Math.min(3.22, Math.hypot(...velocity)) / hz);
    const wind = sub(end, scale(delta, 5));
    const { p, q } = hand().wrist;
    const head = engine.lastInputs!.head;
    const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    // The stock scripted take ends over the object, not in a throwing pose.
    // Bring it back in front of the chest first; log the original extension separately.
    const carry = add(S, [0, -0.05, -0.34]);
    const rows: ScriptRow[] = Array.from({ length: 76 }, (_, i) => ({
      tick: w.tick + i, head: { p: lerp3(head.p, seat, smooth(Math.min(1, (i + 1) / 30))), q: head.q },
      [side]: {
        wrist: { p: i < 30 ? lerp3(p, carry, smooth((i + 1) / 30)) :
          i < 70 ? lerp3(carry, wind, smooth((i - 29) / 40)) : add(wind, scale(delta, i - 69)), q },
        pinch: i < 75 ? 1 : 0, curl: i < 75 ? hand().curl : [0, 0, 0, 0, 0],
      },
    }));
    night.setSource(scriptedSource(JSON.parse(JSON.stringify(rows)), config));
    for (let i = 0; i < 30; i++) {
      const old: Vec3 = [...hand().wrist.p];
      step(1);
      assert.equal(hand().holds, id);
      stride = Math.max(stride, dist(old, hand().wrist.p));
    }
  }
  prev = [...hand().wrist.p];
  throwing = true;
  step(12 * hz);
  console.log({ id, side, paid, release, pickupM, peak, stride, flights: [...flights], hits, sounds, back, spent, lines, heard: heard(), want });
  assert(peak <= 0.562 && stride <= 0.055);
  assert(release > paid && hits[0] > release && home());
  assert.deepEqual([...flights].sort(), ids.sort());
  assert.deepEqual(heard(), ["hands." + (item === "die" ? "throw" : item) + "." + man.toLowerCase()]);
  assert.deepEqual(script.skipped, []);
  if (item === "cards") {
    assert.deepEqual([...throws].sort(), ids);
    assert(back > hits[0] && back - release <= config.shop.returnSeconds * hz);
  } else if (item === "cash") {
    assert.equal(spent.length, 1);
    assert.equal(spent[0], hits[0] + 1);
    assert(money.owner === man && money.where === "table" && money.asleep && money.data.spot === "pile");
  } else assert(sounds.includes(hits[0]));
  assert.deepEqual(lines.map(([id, who]) => [id, who]), item === "cards" ? [["C10.07", "Sal"]] :
    item === "die" ? [] : man === "Sal" ? [["C10.01", "Sal"]] :
    [["C10.05", "Vince"], ["C10.06", "Donnie"], ["C10.06a", "Vince"]]);
  for (const [, , cause, start] of lines) assert(cause === hits[0] && start > cause);
}
for (const mouse of [false, true])
  for (const [item, man] of [["cards", "Vince"], ["cash", "Vince"], ["cash", "Sal"], ["die", "Vince"]] as const)
    it((mouse ? "mouse" : "script") + " " + item + " to " + man, () => play(mouse, item, man), 60_000);
