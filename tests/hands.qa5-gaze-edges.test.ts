// QA5: inputs only. Never assign a hold, a game state, an activity or a line.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import type { TablePort } from "../src/hands/port";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { deckCards } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const up = { do: "gaze", yawDegrees: 0, pitchDegrees: 30, seconds: 6 } as const;
const back = { do: "recline", seconds: 2 } as const;
const seatZ = config.seat.tableDiameterM / 2 + 0.3;

function ante(port: TablePort = tablePort) {
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const h = scriptedHands(config, port, engine.ctx.random);
  night.setSource(h);
  engine.step(268);
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  const poker = () => {
    const { handNumber, stage, turn, seats, potStacks } = w.game.view!;
    return structuredClone({ handNumber, stage, seats, turn, potStacks, pending: w.game.pending,
      step: w.game.stepNumber, deck: deckCards(w.things).map(t => [t.id, t.data.index, t.data.slot]) });
  };
  const events: string[] = [], replies: string[] = [];
  const tick = () => {
    const t = w.tick;
    engine.step(1);
    assert(!engine.lastInputs!.presses.length && !w.hands.autoplay);
    for (const m of w.hands.moves) assert.equal(m.do, "thing");
    for (const e of w.game.happenings) if (e.kind === "thing_done") {
      assert.equal(e.happenedTick, t);
      events.push([t, e.name, e.man].filter(Boolean).join(" "));
    }
    for (const l of w.talk.started) if (/^C1[12]\./.test(l.lineId)) {
      assert.equal(l.startTick, t);
      assert(w.sound.events.some(s => s.kind === "line" && s.action === "play" && !s.silent && s.tick === t && s.id === l.lineId));
      replies.push([l.setOffTick, t, l.speaker, l.lineId].join(" "));
    }
  };
  return { night, engine, w, h, poker, events, replies, tick };
}

it("bad numbers skip, never poison the pose or consume the following valid command", () => {
  const { h, tick, w, poker, events } = ante();
  const invalid: ScriptStep[] = [];
  for (const n of [NaN, Infinity, -Infinity]) invalid.push({ ...up, yawDegrees: n }, { ...up, pitchDegrees: n });
  for (const step of [up, back]) {
    for (const n of [NaN, Infinity, -Infinity, -0.1, Number.MAX_VALUE]) invalid.push({ ...step, seconds: n });
    for (const n of [NaN, Infinity, -Infinity, -0.1]) invalid.push({ ...step, backM: n });
  }
  const before = poker(), home = structuredClone(w.hands.head);
  h.add([...invalid, { ...up, yawDegrees: -100, pitchDegrees: -100, seconds: 1 }]);
  tick();
  assert.equal(h.skipped.length, invalid.length);
  assert(h.skipped.every(s => s.startsWith("268: ")));
  for (let i = 0; i < 65; i++) tick();
  const [x, y, z] = rot(w.hands.head.q, [0, 0, -1]);
  const base = Math.atan2(config.seat.tableHeightM - home.p[1], seatZ - 0.12);
  assert(Math.abs(Math.atan2(x, -z) * 180 / Math.PI + 60) < 0.001);
  assert(Math.abs((Math.asin(y) - base) * 180 / Math.PI + 30) < 0.001);
  for (let i = 0; i < 150; i++) tick();
  assert(h.idle());
  assert.deepEqual(w.hands.head, home);
  assert.deepEqual(events, []);
  assert.deepEqual(poker(), before);
});

it("partial recline: hold 25 cm for two seconds below the reaction distance, then sit up", () => {
  const { w, h, poker, tick, events, replies } = ante();
  const before = poker(), home = structuredClone(w.hands.head);
  h.add([{ ...back, backM: 0.25 }]);
  let plateau = 0;
  for (let i = 0; i < 360; i++) {
    tick();
    const z = w.hands.head.p[2] - seatZ;
    assert(z >= 0 && z <= 0.250001);
    if (Math.abs(z - 0.25) < 1e-6) plateau++;
  }
  assert(plateau >= 120 && plateau <= 122);
  assert(h.idle() && !h.skipped.length);
  assert.deepEqual(w.hands.head, home);
  assert.deepEqual([events, replies], [[], []]);
  assert.deepEqual(poker(), before);
});

// Port-only clearance fixtures. Both endpoints clear the obstacle; only the
// interior of the travel intersects it. Nothing is inserted in the night.
for (const kind of ["solid", "thing"]) it("head path blocked by a " + kind + " rejects the entire step", () => {
  const p: Vec3 = [0, config.seat.eyeHeightM, seatZ + 0.225];
  const port: TablePort = kind === "solid"
    ? { ...tablePort, solids: w => [...tablePort.solids(w), { kind: "ball", name: "fixture", c: p, r: 0.02 }] }
    : { ...tablePort, all: w => [...tablePort.all(w), { ...tablePort.shape(w, "ranking_card")!, p, radius: 0.02, halfHeight: 0.02, halfLength: 0.02 }] };
  const { w, h, tick, events } = ante(port);
  const home = structuredClone(w.hands.head);
  h.add([back, { ...up, backM: 0.45 }]);
  tick();
  assert.equal(h.skipped.length, 2);
  assert(h.idle());
  assert.deepEqual(w.hands.head, home);
  assert.deepEqual(events, []);
});

for (const watch of [true, false]) it((watch ? "watch raised" : "ranking card held at rest") + ": no backward travel", () => {
  const { w, h, engine, poker, tick, events, replies } = ante();
  const before = poker(), wrist = structuredClone(w.hands.right.wrist.p), seatedZ = w.hands.head.p[2];
  h.add(watch ? [{ do: "watch", up: true }] :
    [{ do: "take", hand: "right", thing: "ranking_card" }, { do: "rest", hand: "right" }]);
  engine.step(162);
  assert(h.idle() && !h.skipped.length);
  assert.equal(w.ui.watchUp, watch);
  assert.deepEqual(w.hands.right.wrist.p, wrist);
  h.add([back, { ...up, backM: 0.2 }]);
  for (let i = 0; i < 310; i++) {
    tick();
    assert.equal(w.hands.head.p[2], seatedZ);
    assert.equal(w.ui.watchUp, watch);
    assert.equal(w.hands.right.holds, watch ? null : "ranking_card");
  }
  assert.equal(h.skipped.length, 2);
  assert.deepEqual([events, replies], [[], []]);
  assert.deepEqual(poker(), before);
});

it("FILMING's consecutive gaze and recline travel home between steps", () => {
  const { w, h, poker, tick, events, replies } = ante();
  const before = poker(), home = structuredClone(w.hands.head);
  h.add([up, back]);
  let between = false;
  for (let i = 0; i < 820; i++) {
    tick();
    if (!h.idle() && !h.doing()) {
      between = true;
      assert.deepEqual(w.hands.head, home);
    }
  }
  assert(between && h.idle() && !h.skipped.length);
  assert.deepEqual(events, ["278 stare.start Sal", "650 stare.end Sal", "769 lean.back"]);
  assert.deepEqual(replies, ["578 578 Sal C11.01", "769 808 Sal C12.01"]);
  assert.deepEqual(w.hands.head, home);
  assert.deepEqual(poker(), before);
});

it("deal, lift and read the real fan, restore mid-turn toward Sal, return to the very same five", () => {
  const { night, engine, w, h, tick, poker, events, replies } = ante();
  const payment = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false);
  assert(payment?.length);
  h.add(payment);
  while (w.tick < 4000 && !(h.idle() && w.game.pending?.what === "turn" && w.game.pending.actor === "You")) engine.step(1);
  assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
  h.add([{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }]);
  while (!h.idle() && w.tick < 4300) engine.step(1);
  assert(h.idle() && !h.skipped.length);
  engine.step(60);
  const before = poker(), home = structuredClone(w.hands.head);
  const cards = () => tablePort.playerCards(w).filter(c => c.inFan && c.heldBy === "right").map(c => c.id);
  const five = cards();
  assert.equal(five.length, 5);
  assert.equal(before.deck.length, 32);
  h.add([back, up]);
  for (let i = 0; i < 15; i++) tick();
  assert.equal(h.skipped.length, 1);
  assert.equal(h.doing()?.do, "gaze");
  assert(dist(rot(home.q, [0, 0, -1]), rot(w.hands.head.q, [0, 0, -1])) > 0.1);
  const restored = scriptedHands(config, tablePort, createRandom(1987));
  restored.load(JSON.parse(JSON.stringify(h.save())));
  assert.equal(restored.holding("right"), "fan.You");
  night.setSource(restored);
  for (let i = 0; i < 500; i++) {
    const expected = h.at(w.tick, w);
    tick();
    // Compare the actual JSON record exactly: JSON carries no signed zero
    // (the quaternion's yaw at the centre of the table can be -0).
    assert.equal(JSON.stringify(engine.lastInputs), JSON.stringify(expected));
    assert.equal(w.hands.right.holds, "fan.You");
    assert.equal(w.hands.head.p[2], home.p[2]);
    assert.deepEqual(cards(), five);
  }
  assert(restored.idle() && !restored.skipped.length);
  assert.deepEqual(restored.save(), h.save());
  assert.deepEqual(events, ["1492 stare.start Sal", "1871 stare.end Sal"]);
  assert.deepEqual(replies, ["1792 1854 Sal C11.01"]);
  assert.deepEqual(w.hands.head, home);
  assert.deepEqual(poker(), before);
  console.log("held fan", five, events, replies, "500 restored JSON inputs equal");
});
