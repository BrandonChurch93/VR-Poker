// A controller disappearing with the ball still in the hand is a drop.
// Losing the EMPTY hand after a throw cannot change the ball's flight.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, type ThingHappening, type Vec3 } from "../../src/core/world";
import { add, lerp3, scale, smooth, sub } from "../../src/hands/math";
import { controllerHand } from "../../src/hands/sources/controllers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { looseBallContact, sweptBall } from "../../src/scenes/men/looseball";
import { makeThing } from "../../src/scenes/table/things";
import { ownPlacesOf } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// Same wrist paths as the pick and cigar flight tests. The table, not the
// test, launches the bought ball and determines what (if anything) it hits.
function throwBall(man: "Vince" | "Sal", missing: boolean) {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const side = man === "Vince" ? "left" : "right", prop = man === "Vince" ? "toothpick" : "cigar";
  const aim: Vec3 = man === "Vince" ? [-0.2, 1.12, 0.5] : [0.19, 1.12, 0.57];
  const v: Vec3 = man === "Vince" ? [-1.835, 1.55, -1.57] : [-0.097, 2.29, -2.49];
  const hz = config.clock.tickHz, release = 1594, gap = release + 5;
  let id = "", start = 0, from: Vec3 = [0, 0, 0], to = from;
  night.setSource({ name: "scripted", at(tick, world) {
    const x = hands.at(tick, world);
    if (tick === 30) x.presses.push("shop.buy:ball");
    if (!start) return x;
    const h = x.hands[side], j = tick - release;
    h.wrist.p = j < -6 ? lerp3(from, add(to, scale(v, -5 / hz)), smooth((tick - start) / 36))
      : add(to, scale(v, Math.min(2, j + 1) / hz));
    h.joints = null;
    if (j >= 0) { h.holds = null; h.curl = [0, 0, 0, 0, 0]; h.pinch = 0; }
    if (missing && tick === gap) x.hands[side] = controllerHand(side, { grip: null, trigger: 0, squeeze: 0 }, h);
    return x;
  } });
  const positions: Vec3[] = [], guardChanges: number[] = [];
  let hit = -1, lost = -1, lift = -1, seated = -1, done = -1, guarded = true;
  for (let tick = 0; tick < release + 340; tick++) {
    night.engine.step();
    const b = w.things.list.find(x => x.kind === "ball");
    if (!id && b?.asleep) {
      id = b.id;
      hands.add([{ do: "take", hand: side, thing: id }]);
    }
    if (!start && id && b?.heldBy === side && hands.idle()) {
      start = tick + 1;
      from = [...w.hands[side].wrist.p];
      to = add(from, sub(aim, b.p));
    }
    if (tick < release - 1) continue;
    if (tick === release - 1) { assert.equal(b?.heldBy, side); assert.deepEqual(b.p, aim); continue; }
    if (hit < 0) {
      assert(b && b.id === id && b.where === "air" && b.heldBy === null);
      assert.equal(w.hands[side].holds, null);
      assert.equal(w.hands[side].tracked, !(missing && tick === gap));
      assert.equal(w.hands.more[side].letGoAt, release);
      positions.push([...b.p]);
      if (w.things.happened.some(e => e.id === id && e.what === "hit" && e.on === man)) hit = tick;
    }
    const row = man === "Vince" ? w.men.Vince.replacingPick : w.men.Sal.replacingCigar;
    if (row) {
      lost = row.lost;
      if (lift < 0 && row.since != null) lift = row.since;
      if (seated < 0 && row.seated) seated = w.tick;
    } else if (lost >= 0 && done < 0) done = w.tick;
    const count = ownPlacesOf(w).filter(o => o.man === man && o.thing === prop).length;
    assert(count <= 1);
    if (guarded !== (count === 1)) { guarded = !guarded; guardChanges.push(w.tick); }
  }
  const events = night.set.shop.dispatchedEvents().filter(e => e.event.startsWith("use.ball.")).map(e => e.event);
  assert.deepEqual(events, [man === "Vince" ? "use.ball.hit.vince" : "use.ball.head.sal"]);
  assert(hit > gap);
  return { positions, hit, lost, lift, seated, done, guardChanges };
}

for (const man of ["Vince", "Sal"] as const) it(`${man}: one lost sample after release preserves the knock and return`, () => {
  const control = throwBall(man, false), gap = throwBall(man, true);
  assert.equal(control.lost, control.hit);
  assert(control.lift > control.lost && control.seated > control.lift && control.done > control.seated);
  assert.deepEqual(control.guardChanges, [control.hit + 1, control.seated]);
  assert.deepEqual(gap.positions, control.positions);
  assert.equal(gap.hit, control.hit);
  assert.equal(gap.lost, control.hit, "the same uncaught impact must knock the prop away");
  assert.deepEqual(gap, control);
}, 60000);

// Isolate the observer's boundary conditions independently of the live throws.
function flight(trackedAtRelease = true) {
  const w = emptyWorld(config, 1987), m = w.hands.more.left, observer = looseBallContact();
  const ball = makeThing(w.things, "ball", [0, 1, 0.05], { where: "air", data: { bought: "order.1" } });
  ball.asleep = false;
  ball.v = [0, 0, -3];
  m.lastHeld = ball.id;
  m.letGoAt = 10;
  const at: Vec3 = [0, 1, -0.05];
  const hit: ThingHappening = { what: "hit", on: "Vince", at, speed: 3, id: ball.id };
  const step = (tick: number, tracked: boolean, event?: ThingHappening) => {
    w.hands.left.tracked = tracked;
    w.things.happened = event ? [event] : [];
    ball.p = [0, 1, (11 - tick) * 0.05];
    return observer.before(w, tick, "Vince", (a, b) => sweptBall(a, b, [0, 1, 0], [0.02, 1, 0], 0.008));
  };
  assert.equal(step(10, trackedAtRelease), null);
  assert.equal(step(11, true), null);
  return { w, m, ball, observer, step, hit };
}

it("tracking lost at release cannot seed a throw, even if tracking returns before the crossing", () => {
  const { step, hit } = flight(false);
  assert.equal(step(12, true, hit), null);
});

it("the throwing hand can be lost on impact; Vince's own catch still wins", () => {
  const { w, step, hit, observer } = flight();
  const contact = step(12, false, hit);
  assert.deepEqual(contact, hit.at);
  assert.equal(observer.uncaught(w, "Vince", contact), true);
  w.men.Vince.handR = hit.at;
  assert.equal(observer.uncaught(w, "Vince", contact), false);
  assert.equal(step(13, true, hit), null);
});

it("a landing or other first impact ends the flight, including on a lost sample", () => {
  for (const tracked of [true, false]) for (const what of ["landed", "hit"] as const) {
    const { step, hit } = flight();
    assert.equal(step(12, tracked, { ...hit, what, on: "felt" }), null);
    assert.equal(step(13, true, hit), null);
  }
});

it("an impact on a different ball or a different release cannot complete this crossing", () => {
  const other = flight();
  assert.equal(other.step(12, true, { ...other.hit, id: "other" }), null);
  for (const change of ["ball", "release"] as const) {
    const { w, m, step, hit, ball } = flight();
    if (change === "ball") {
      w.things.list.push({ ...ball, id: "other" });
      m.lastHeld = "other";
    } else m.letGoAt = 11;
    assert.equal(step(12, true, { ...hit, id: m.lastHeld! }), null);
  }
});
