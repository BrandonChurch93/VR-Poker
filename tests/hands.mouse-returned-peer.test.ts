// The page.seatpress late-up visit, with measurements through the empty hand's
// withdrawal. No saved world, injected table actions or prescribed deal tick.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { Vec3 } from "../src/core/world";
import { clearances, underFelt } from "../src/hands/bench";
import { add, dist, sub } from "../src/hands/math";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const delay of [32, 0]) it("rejoins the thrown card, clears the fan and takes a different card after " + delay + " ticks", () => {
  const n = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = n.engine.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const m = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(m);
  const cards = () => tablePort.playerCards(w).sort((a, b) => a.place - b.place);
  const ids = () => cards().map(c => c.id);
  const hands = () => [w.hands.left.holds, w.hands.right.holds];
  const traded: (readonly number[])[] = [], swaps: number[] = [], thrown = new Set<string>();
  let returned = 0, rejoined = 0, closest = 0, gap = Infinity, head = Infinity, depth = -Infinity;
  let watch = 0, arm = 0;
  const speed = { raw: 0, solved: 0 }, previous = new Map<string, Vec3>();
  const step = (count: number) => {
    for (let i = 0; i < count; ++i) {
      n.engine.step(1);
      const view = w.game.view!;
      assert.equal(Object.values(view.seats).reduce((sum, s) => sum + s.dollars, view.potDollars), 800);
      const deck = w.things.list.filter(t => t.kind === "card");
      assert.equal(deck.length, 52);
      assert.equal(new Set(deck.map(t => t.data.index)).size, 52);
      for (const flight of w.things.cardThrows ?? []) thrown.add(flight.id);
      for (const move of w.hands.moves) if (move.do === "cards_past_line") traded.push(move.cards);
      for (const e of w.game.happenings) {
        assert.notEqual(e.kind, "move_refused");
        if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
      }
      if (!returned) continue;
      if (w.ui.watchUp || w.ui.helpOpen || w.hands.presses.length) watch ||= w.tick;
      const input = n.engine.lastInputs!, c = clearances(w);
      if (c.hands < gap) { gap = c.hands; closest = w.tick; }
      head = Math.min(head, c.head);
      depth = Math.max(depth, underFelt(w, { port: tablePort }));
      for (const [name, hs, eye] of [["raw", input.hands, input.head], ["solved", w.hands, w.hands.head]] as const) {
        for (const side of ["left", "right"] as const) {
          const p = hs[side].wrist.p, key = name + side, was = previous.get(key);
          if (was) speed[name] = Math.max(speed[name], config.clock.tickHz * dist(was, p));
          previous.set(key, [...p]);
          arm = Math.max(arm, dist(p, add(shoulderOf(side, config), sub(eye.p, seatEyes(config)))));
        }
      }
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; i < 6000; ++i) { step(1); if (done()) return; }
    throw Error("gesture did not complete at " + w.tick);
  };
  const prompt = (what: string) => wait(() => w.game.pending?.actor === "You" && w.game.pending.what === what);
  const point = (x: number, y: number) => m.push(w.tick, { type: "move", x, y });
  const at = (p: Vec3 | string) => {
    const xy = m.screenOf(typeof p === "string" ? w.things.list.find(t => t.id === p)!.p : p);
    assert(xy); point(...xy);
  };
  const press = (type: "down" | "up" | "cancel") => m.push(w.tick, { type });
  const key = (code: string, shift = false) => {
    for (const down of [true, false]) m.push(w.tick, { type: "key", code, down, shift });
  };
  const take = (id: string, pause = 32) => { at(id); step(pause); press("down"); step(110); };
  const pile = () => w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0].p;
  prompt("ante"); at(pile()); step(20); press("down"); step(110); at([0,.74,.1]); step(135);
  m.push(w.tick, { type: "key", code: "KeyW", down: true }); step(8); press("cancel"); step(100); press("up");
  m.push(w.tick, { type: "key", code: "KeyW", down: false }); point(850/640-1, 1-352/360); step(250);
  assert.equal(w.game.pending?.what, "ante");
  at(pile()); press("down"); step(85); at([0,.74,.1]); step(135); press("up"); prompt("turn");
  point(-.1,.95); press("down"); step(2); point(-.1,1-94/360); step(35); press("up"); step(20);
  key("Space"); prompt("draw");
  const old = ids();
  take(old[2]); key("KeyF"); step(70); key("Tab"); step(6); press("up"); step(12);
  take(old[2]); at(w.men.Vince.headDrawn!.p); step(55); key("KeyT", true); press("up");
  wait(() => {
    const t = w.things.list.find(t => t.id === old[2])!;
    return thrown.has(t.id) && t.where === "table" && !t.heldBy && t.asleep && !t.data.path && !t.data.faceUp && t.data.spot === "row";
  });
  returned = w.tick;
  take(old[2]); assert.deepEqual(hands(), [old[2], "fan.You"]); at(old[1]); step(55); press("up");
  wait(() => cards().filter(t => t.inFan && t.heldBy === "right").length === 5);
  rejoined = w.tick;
  assert.deepEqual(ids(), old); assert.deepEqual(hands(), [null, "fan.You"]); assert.deepEqual(traded, []);
  take(old[1], delay); assert.deepEqual(hands(), [old[1], "fan.You"]);
  at([-.07,.74,.085]); step(60); press("up"); at([-.25,.74,.38]); prompt("turn");
  console.log({ delay, returned, rejoined, gap, closest, head, speed, arm, depth, watch, traded });
  assert.deepEqual(traded, [[1]]); assert.deepEqual(swaps, [1]);
  assert(!old.includes(ids()[1])); assert.deepEqual(ids(), [old[0], ids()[1], ...old.slice(2)]);
  assert(gap > 0 && head > 0 && depth <= 1e-6);
  assert(Math.max(speed.raw, speed.solved) <= 2.2 && arm <= SLEEVE.upperArmM + SLEEVE.forearmM);
  assert.equal(watch, 0);
}, 180_000);
