// The first press must not borrow another hand's reach or turn a cancelled click into a wager.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, Vec3 } from "../src/core/world";
import { add, dist, sub, tidy3 } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { BOUND } from "../src/hands/reach";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function visit() {
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  n.setSource(mouse);
  // A live pose is quantised by the input source, but the unstepped seed pose is not.
  const seated = tidy3(w.hands.head.p);
  const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
  assert.equal(arm, .56); assert.equal(BOUND.reachM, .71); assert.equal(config.clock.tickHz, 60);
  const id = "stack.You.14";
  const moves: unknown[] = [], payments: string[] = [];
  const faults = new Map<string, string>();
  function limit(key: string, value: number, cap: number) {
    if (!(value <= cap) && !faults.has(key)) faults.set(key, key + " at " + w.tick + ": " + value + " > " + cap);
  }
  const pose = (v: Inputs | typeof w.hands) => {
    const h = "hands" in v ? v.hands : v;
    return structuredClone({ head: v.head.p, left: h.left.wrist.p, right: h.right.wrist.p });
  };
  let raw = pose(w.hands), solved = pose(w.hands), permitted = false, grips = 0;
  function tick() {
    const right = w.hands.right.holds;
    engine.step(1);
    const input = engine.lastInputs!, h = w.hands, view = w.game.view;
    const r = pose(input), s = pose(h);
    for (const k of ["head", "left", "right"] as const) {
      const cap = k === "head" ? .7 : 2.2;
      limit("raw speed " + k, 60 * dist(raw[k], r[k]), cap);
      limit("solved speed " + k, 60 * dist(solved[k], s[k]), cap);
      if (k === "head") continue;
      for (const [label, p] of [["raw", r], ["solved", s]] as const) {
        const shoulder = add(shoulderOf(k, config), sub(p.head, seated));
        limit(label + " arm " + k, dist(shoulder, p[k]), arm);
        limit(label + " reach " + k, dist(shoulder, p[k]), BOUND.reachM);
      }
      if (h[k].holds != null) assert.equal(h[k].holds, id);
    }
    if (right === null && h.right.holds === id) grips++;
    raw = r; solved = s;
    assert(!h.autoplay && !h.presses.length && !w.shop.serve);
    const deck = w.things.list.filter(t => t.kind === "card");
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(t => t.data.index)).size, 52);
    if (view) assert.equal(Object.values(view.seats).reduce((sum, x) => sum + x.dollars, view.potDollars), 800);
    const seats = ["You", "Sal", "Vince", "Donnie"] as const;
    assert.equal(seats.reduce((sum, k) => sum + worthOf(moneyOf(w.things, k)), worthOf(potOf(w.things))), 80);
    moves.push(...h.moves.filter(m => m.do !== "thing"));
    for (const e of w.game.happenings) {
      assert(!["move_refused", "money_spent", "keys_staked", "roll_broken"].includes(e.kind));
      if ("seat" in e && e.seat === "You") payments.push(e.kind);
    }
    if (!permitted) { assert.deepEqual(moves, []); assert(!payments.includes("ante_paid")); }
  }
  const run = (count: number) => { for (let i = 0; i < count; i++) tick(); };
  const button = (type: "down" | "up" | "cancel") => mouse.push(w.tick, { type });
  let x = 0, y = -.2;
  function point(p: Vec3) {
    const q = mouse.screenOf(p), x0 = x, y0 = y;
    assert(q && q.every(k => Math.abs(k) <= 1));
    for (let i = 1; i <= 28; i++) {
      x = x0 + (q[0] - x0) * i / 28; y = y0 + (q[1] - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y }); tick();
    }
    run(18);
  }
  const { feltY } = tablePort.layout(w);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) tick();
  run(120);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  const stack = moneyOf(w.things, "You").find(t => t.id === id)!;
  // Reach the far resting place by a real put-down, not a test write to the money.
  point(stack.p); button("down"); run(90);
  assert.equal(w.hands.left.holds, id);
  point([.115, feltY, .19]); button("up"); run(180);
  const at = [...stack.p] as Vec3;
  const goal = graspPose("right", config, tablePort.shape(w, id)!).p;
  assert(dist(shoulderOf("right", config), goal) > arm + .08);
  function unpaid() {
    assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
    assert.equal(w.game.view!.seats.You.dollars, 200);
    assert.equal(w.game.view!.potDollars, 30);
    assert.equal(stack.owner, "You");
    assert(!isPastLineOf("You", [stack.p[0], stack.p[2]]));
    assert.deepEqual(w.hands.head.p, seated);
  }
  function abort(after: number, how: "up" | "cancel" | "move") {
    point(at); button("down"); run(after);
    if (after <= 6) assert.deepEqual(w.hands.head.p, seated);
    else assert(dist(seated, w.hands.head.p) > .02);
    if (after >= 25) assert.equal(engine.lastInputs!.hands.right.pendingPickup, id);
    if (how === "move") mouse.push(w.tick, { type: "move", x: x + .08, y }); else button(how);
    run(120);
    if (how === "move") { button("up"); run(60); }
    assert.equal(grips, 0); assert.equal(stack.heldBy, null); assert.equal(stack.where, "table");
    assert.deepEqual(stack.p, at); unpaid();
  }
  function lift() {
    point(at); button("down"); run(6);
    assert.deepEqual(w.hands.head.p, seated);
    for (let t = 0; t < 84 && stack.heldBy === null; t++) tick();
    assert.equal(stack.heldBy, "right");
    assert(dist(seated, w.hands.head.p) > .1);
    assert(dist(w.hands.right.wrist.p, goal) < 1e-5);
    assert.equal(grips, 1); run(90);
    assert.equal(w.hands.right.holds, id); unpaid();
  }
  function finish(bet: boolean) {
    if (bet) { point([-.04, feltY, .09]); permitted = true; }
    button("up"); run(360);
    assert.equal(stack.heldBy, null);
    if (!bet) { unpaid(); assert(stack.asleep && stack.where === "table"); }
    else {
      assert.deepEqual(moves, [{ do: "push_stacks", stacks: 1 }]);
      assert.equal(payments.filter(k => k === "ante_paid").length, 1);
      assert.equal(w.game.view!.seats.You.dollars, 190);
      assert.equal(w.game.view!.potDollars, 40);
    }
    assert.deepEqual([...faults.values()], []);
  }
  return { abort, lift, finish };
}

it("drops a short or interrupted reach, including while closing, and never bets a stationary pickup", () => {
  const p = visit();
  p.abort(4, "up"); p.abort(12, "move"); p.abort(26, "cancel"); p.abort(30, "up");
  p.lift(); p.finish(false);
});

it("leans in, takes the same ten, sits back within both arm limits and pays only on a deliberate drag", () => {
  const p = visit();
  p.lift(); p.finish(true);
});
