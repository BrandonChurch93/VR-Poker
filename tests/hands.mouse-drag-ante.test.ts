// One real left-hand drag, without a release and a second pickup at the bend.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, Vec3 } from "../src/core/world";
import { add, dist, qConj, rot, sub, tidy3 } from "../src/hands/math";
import type { ThingShape } from "../src/hands/port";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// An intersection witness, not a general separating-axis test: the point on the
// moving bundle nearest the glass centre must never be inside the tumbler.
function checkGlass(bundle: ThingShape, glass: ThingShape, tick: number) {
  assert(bundle.flatHalf);
  const d = rot(qConj(bundle.q), sub(glass.p, bundle.p));
  const half = [bundle.flatHalf[0], bundle.halfHeight, bundle.flatHalf[1]];
  const q = d.map((v, i) => Math.max(-half[i], Math.min(half[i], v))) as Vec3;
  const point = add(bundle.p, rot(bundle.q, q));
  const [x, y, z] = rot(qConj(glass.q), sub(point, glass.p));
  assert(Math.abs(y) >= glass.halfHeight || Math.hypot(x, z) >= glass.radius, "glass at " + tick);
}

function drag(end: "pay" | "cancel" | "glass") {
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, aspect = 16 / 9;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  n.setSource(mouse);
  const seated = tidy3(w.hands.head.p), id = "stack.You.14";
  const arm = SLEEVE.upperArmM + SLEEVE.forearmM, hz = config.clock.tickHz;
  assert.equal(arm, .56); assert.equal(hz, 60);
  const pose = (v: Inputs | typeof w.hands) => {
    const h = "hands" in v ? v.hands : v;
    return structuredClone({ head: v.head.p, left: h.left.wrist.p, right: h.right.wrist.p });
  };
  const seats = ["You", "Vince", "Sal", "Donnie"] as const;
  const moves: unknown[] = [], payments: number[] = [];
  const old = [pose(w.hands), pose(w.hands)];
  let x = 0, y = -.2, grips = 0, released = false, glassAt: Vec3 | undefined;
  const pressed = () => (mouse.save() as { s: { button: boolean } }).s.button;
  const button = (type: "down" | "up" | "cancel") => mouse.push(w.tick, { type });
  function run(count: number) {
    for (let i = 0; i < count; ++i) {
      const held = w.hands.left.holds;
      engine.step(1);
      const h = w.hands, view = w.game.view;
      for (const [j, p] of [pose(engine.lastInputs!), pose(h)].entries()) {
        const why = (j ? "solved" : "input") + " at " + w.tick;
        assert(dist(p.head, seated) <= .45 && hz * dist(p.head, old[j].head) <= .7, why);
        for (const k of ["left", "right"] as const) {
          const shoulder = add(shoulderOf(k, config), sub(p.head, seated));
          assert(dist(p[k], shoulder) <= arm && hz * dist(p[k], old[j][k]) <= 2.2, k + " " + why);
        }
        old[j] = p;
      }
      assert(!h.autoplay && !h.presses.length && !w.shop.serve);
      assert.equal(h.right.holds, null);
      if (h.left.holds !== null) {
        assert.equal(h.left.holds, id);
        if (held === null) ++grips;
      }
      if (!released && grips) {
        assert.equal(h.left.holds, id);
        assert(moneyOf(w.things, "You").some(t => t.id === id && t.heldBy === "left"));
      }
      if (glassAt) {
        const glass = tablePort.shape(w, "glass.You")!;
        assert.deepEqual(glass.p, glassAt);
        const bundle = tablePort.shape(w, id);
        if (bundle) checkGlass(bundle, glass, w.tick);
        else assert(released && h.left.holds === null);
      }
      const deck = w.things.list.filter(t => t.kind === "card");
      assert.equal(deck.length, 52);
      assert.equal(new Set(deck.map(t => t.data.index)).size, 52);
      if (view) assert.equal(seats.reduce((sum, k) => sum + view.seats[k].dollars, view.potDollars), 800);
      assert.equal(seats.reduce((sum, k) => sum + worthOf(moneyOf(w.things, k)), worthOf(potOf(w.things))), 80);
      moves.push(...h.moves);
      for (const e of w.game.happenings) {
        assert(!["move_refused", "money_spent", "keys_staked", "roll_broken"].includes(e.kind));
        if (e.kind === "ante_paid" && e.seat === "You") payments.push(e.dollars);
      }
      if (!released) { assert.deepEqual(moves, []); assert.deepEqual(payments, []); }
    }
  }
  function point(p: Vec3) {
    const q = mouse.screenOf(p), x0 = x, y0 = y;
    assert(q && q.every(a => Math.abs(a) <= 1));
    for (let j = 1; j <= 28; ++j) {
      x = x0 + (q[0] - x0) * j / 28; y = y0 + (q[1] - y0) * j / 28;
      mouse.push(w.tick, { type: "move", x, y }); run(1);
    }
    run(18);
  }
  for (let j = 0; j < 4800 && w.game.pending?.actor !== "You"; ++j) run(1);
  run(120);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  const { feltY } = tablePort.layout(w);
  glassAt = [...tablePort.shape(w, "glass.You")!.p];
  point(tablePort.shape(w, id)!.p); button("down"); run(90);
  assert.equal(w.hands.left.holds, id);
  point(end === "glass" ? [glassAt[0], feltY, glassAt[2]] : [.115, feltY, .19]);
  assert(pressed() && dist(seated, w.hands.head.p) > .1);
  if (end === "pay") {
    point([-.04, feltY, .09]); released = true; button("up"); run(360);
    assert.deepEqual(moves, [{ do: "push_stacks", stacks: 1 }]);
    assert.deepEqual(payments, [10]);
    assert.equal(w.hands.left.holds, null);
    assert.deepEqual(w.game.pending, { actor: "Sal", what: "deal" });
    assert.deepEqual(w.hands.head.p, seated);
  } else {
    button("cancel"); run(206);
    assert.equal(pressed(), false);
    button("up"); run(150); // The old physical up must not act on the latched stack.
    assert.equal(w.hands.left.holds, id);
    assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  }
  assert.equal(grips, 1); assert.equal(pressed(), false);
  assert.equal(w.game.view!.seats.You.dollars, released ? 190 : 200);
  assert.equal(w.game.view!.potDollars, released ? 40 : 30);
}

it("pays one ante when a continuous drag bends across the betting line", () => drag("pay"));
it("keeps the same ten after cancel at the bend and ignores the stale up", () => drag("cancel"));
it("carries the ten over the glass without moving it or betting on cancel", () => drag("glass"));
