// Stock desktop peek: only mouse motion, button, Tab and E enter the night.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { dist, dot, norm, rot, sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { tablePort as port } from "../src/hands/table-port";
import { cardOfThing, cardsOf, deckCards, fanUpOf, handOf } from "../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = ["You", "Vince", "Sal", "Donnie"] as const;
function play(man: "Vince" | "Donnie", seed: number) {
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, port, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  night.setSource(mouse);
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
  let paid = -1;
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
  key("Tab"); // choose left before paying; a hand lent just for cash would switch back
  point(port.shape(w, "stack.You.14")!.p);
  mouse.push(w.tick, { type: "down" }); step(90);
  assert.equal(w.hands.left.holds, "stack.You.14");
  point([-0.04, port.layout(w).feltY, 0.09]);
  mouse.push(w.tick, { type: "up" });
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn", 3000);
  step(60);
  assert(paid > 0 && view().stage === "before_draw");
  if (seed === 4) {
    key("Space"); step(100);
    until(() => w.game.pending?.actor === "You", 2500);
    step(65);
  }
  const prompt = w.game.stepNumber, cards = deal(), money = balance();
  assert.equal(w.game.pending?.what, "turn");
  assert.equal(view().potStacks, seed === 4 ? 7 : 4);
  if (man === "Donnie") key("Tab");
  const row = handOf(w.things, man);
  const target = () => fanAimIn(w, w.tick)(row[2]) ?? row[2].p;
  const progress: [number, number][] = [];
  watch = () => {
    assert.equal(w.game.stepNumber, prompt);
    assert.equal(w.hands.left.holds, null);
    assert.equal(w.hands.right.holds, null);
    const up = fanUpOf(row[0]);
    for (const c of row) {
      assert(c.owner === man && c.data.faceUp !== true && c.heldBy === null);
      assert.equal(fanUpOf(c), up);
    }
    if (progress.at(-1)?.[1] !== up) progress.push([w.tick - 1, up]);
  };
  const seat = w.hands.head.p;
  const read = () => {
    const eye = w.hands.head.p, dir = rot(w.hands.head.q, [0, 0, -1]);
    const draw = fanAimIn(w, w.tick);
    const ps = row.map(c => draw(c) ?? c.p);
    const angle = (p: Vec3) => Math.acos(Math.min(1, dot(dir, norm(sub(p, eye))))) * 180 / Math.PI;
    const horizontal = sub(ps[2], seat);
    horizontal[1] = 0;
    return {
      tick: w.tick, eye, dir, target: ps[2], offset: dist(ps[2], row[2].p),
      advance: dot(sub(eye, seat), norm(horizontal)), angle: angle(ps[2]),
      nearest: Math.min(...ps.map(p => dist(p, eye))), minAngle: Math.min(...ps.map(angle)),
    };
  };
  const lean = (down: boolean, n: number) => {
    mouse.push(w.tick, { type: "key", code: "KeyE", down });
    step(n);
  };
  const home = () => {
    assert(dist(seat, w.hands.head.p) < 0.00001);
    assert.deepEqual([closes, events, lines], [[], [], []]);
  };
  if (man === "Donnie") {
    // E gets the head close enough but its forward vector still misses
    // all five. A second lean at our own visible card is also quiet.
    point(target()); lean(true, 85);
    const wrong = read();
    assert(wrong.advance > 0.24 && wrong.nearest < 0.72 && wrong.minAngle > 25);
    lean(false, 60); home();
    point(port.shape(w, port.playerCards(w)[2].id)!.p); lean(true, 85);
    const own = read();
    assert(own.nearest > 0.81);
    lean(false, 60); home();
    console.log("wrong aim / own card", wrong.minAngle, own.nearest);
  }
  // Drag empty space to put the *visible* middle card at the centre
  // of the view. No pointer press on any man's card, pose or named event.
  const delta = sub(target(), seat);
  const yaw = Math.atan2(delta[0], -delta[2]) * 180 / Math.PI;
  const pitch = Math.asin(norm(delta)[1]) * 180 / Math.PI;
  const dx = yaw / 60, dy = (pitch - Math.asin(read().dir[1]) * 180 / Math.PI) / 30;
  x = man === "Vince" ? 0.92 : -0.92;
  y = 0.7;
  mouse.push(w.tick, { type: "move", x, y }); tick();
  mouse.push(w.tick, { type: "down" }); tick();
  for (let i = 0; i < 20; i++) {
    x += dx / 20; y += dy / 20;
    assert(Math.max(Math.abs(x), Math.abs(y)) <= 1);
    mouse.push(w.tick, { type: "move", x, y }); tick();
  }
  mouse.push(w.tick, { type: "up" }); step(45);
  point(target());
  const look = read();
  assert(look.angle < 3 && look.nearest > 0.81);
  home();
  lean(true, 26);
  const short = read();
  if (man === "Donnie") assert(short.nearest < 0.72 && short.advance > 0.24 && short.angle < 7);
  lean(false, 65); home();
  point(target()); home();

  const start = w.tick;
  lean(true, 50);
  const full = read();
  assert(full.angle < 10);
  if (seed === 4) assert(full.nearest > 0.72 && full.nearest < 0.81 && full.advance > 0.38);
  else assert(full.nearest > 0.45 && full.nearest < 0.72 && full.advance > 0.24);
  if (seed === 4 || man === "Donnie") assert(full.offset > 0.20);
  step(35);
  lean(false, 450);
  console.log({ seed, man, paid, start, full, closes, events, lines, progress, money });
  assert(dist(seat, w.hands.head.p) < 0.00001);
  assert.deepEqual(closes, []);
  assert.deepEqual(inputs, seed === 4 ? ["push_stacks", "knock"] : ["push_stacks"]);
  const [trigger, answer, sal, id] = seed === 4 ? [2351, 2351, 2396, "B8.01"] as const :
    man === "Donnie" ? [2266, 2331, 2476, "B8.06"] as const : [1895, 1953, 2148, "B8.03"] as const;
  assert(trigger >= start + Math.round(config.clock.tickHz / 2) - 1 && trigger < start + 85);
  assert.deepEqual(events, [[trigger, "lean.cards", man]]);
  assert.deepEqual(lines, [[trigger, answer, man, man === "Vince" ? "B8.m01" : "B8.m02", id],
    [trigger, sal, "Sal", "B8.m03", "B8.10"]]);
  if (seed === 4) {
    assert.equal(progress[0][1], 1);
    assert.equal(progress[1][0], answer + 1);
    assert(progress.length > 3);
    assert(progress.slice(1).every(([, up], i) => up < progress[i][1]));
    assert.deepEqual(progress.at(-1), [answer + 13, 0]);
    assert(row.every(c => c.where === "table" && c.data.spot === "row" && c.data.faceUp === false));
  } else assert.deepEqual(progress.map(p => p[1]), [man === "Donnie" ? 1 : 0]);
  assert.deepEqual(deal(), cards);
  assert.deepEqual(balance(), money);
  assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
}

for (const [man, seed] of [["Vince", 4], ["Donnie", 1987], ["Vince", 1987]] as const)
  it(`mouse: B8 ${man} seed ${seed}, only sustained lean and aim, never grabbing`, () => play(man, seed), 60_000);
