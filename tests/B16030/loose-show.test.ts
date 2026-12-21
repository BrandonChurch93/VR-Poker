// B16030 / kit 02, Show down: a player turning four cards while the other
// one is still flying has not shown the five cards Sal is about to score.
import assert from "node:assert/strict";
import { it } from "vitest";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { handsBench } from "../../src/hands/bench";
import { add, lerp3, sub } from "../../src/hands/math";
import { playerHands } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { handOf } from "../../src/scenes/table/cards";
import { TABLE } from "../../src/scenes/table/layout";

const hz = config.clock.tickHz;
const commit = Math.round(hz * config.game.commitSeconds);

// Play through the ordinary deal and draw on the real table. No fake cards,
// timer overrides, forced game state, shortcuts or injected moves.
function atShow() {
  const b = handsBench({ seed: 2, real: true, game: true });
  const w = b.world;
  const plan = playerHands(config, b.table.port, b.engine.ctx.random);
  b.engine.setSource(plan);
  const pending = () => w.game.pending?.actor === "You" && w.game.pending.what === "show";
  for (let i = 0; i < 12000 && !pending(); i++) b.tick();
  assert(pending() && w.game.view?.stage === "showdown");
  const mine = handOf(w.things, "You");
  assert(mine.length === 5 && mine.every(c => c.heldBy === "right"));
  assert.equal(w.hands.right.holds, "fan.You");
  assert.equal(w.hands.left.holds, null);
  const moves: number[] = [], shown: number[] = [];
  const step = () => {
    const t = w.tick;
    b.tick();
    assert(!b.engine.lastInputs!.presses.length);
    for (const m of w.hands.moves) if (m.do === "show") moves.push(t);
    for (const e of w.game.happenings) if (e.kind === "hand_shown" && e.seat === "You") shown.push(t);
  };
  return { b, w, plan, mine, step, pending, moves, shown };
}

it("accepts the full turned fan after the ordinary commit interval", () => {
  const { plan, w, step, moves, shown } = atShow();
  plan.add([{ do: "show", hand: "right", seconds: 2 }]);
  let first = -1;
  for (let i = 0; i < 300 && !shown.length; i++) {
    step();
    if (first < 0) first = w.hands.more.reader.showSince;
  }
  assert(first >= 0);
  assert.deepEqual(moves, [first + commit]);
  assert.deepEqual(shown, moves);
}, 60_000);

it("does not declare all five shown while a single tossed card is still in flight", () => {
  const { b, w, plan, mine, step, pending, moves, shown } = atShow();
  const fifth = mine[2]!;
  const peers = mine.filter(c => c !== fifth);
  const faces = JSON.stringify(w.game.view!.seats.You.cards);
  const before = w.game.stepNumber;
  // The pinch, fan turn and toss use finger and wrist samples only. The left
  // hand reads the one card privately while the right turns its remaining four.
  plan.add([{ do: "pull", hand: "left", card: 2 }, { do: "look", hand: "left" },
    { do: "show", hand: "right", seconds: 5 }]);
  let wrist: Vec3 | undefined, wind: Vec3 | undefined;
  let i = -1;
  b.engine.setSource({ name: "scripted", at(t, world) {
    const a = plan.at(t, world);
    const left = a.hands.left;
    delete left.holds;
    delete a.hands.right.holds;
    assert(!left.sentTo && !a.hands.right.sentTo);
    if (i >= 0 && wrist && wind) {
      // A short, upward flick out to the player's left. The release velocity
      // comes from the table's four-sample average, not a write to the card.
      const k = Math.min(4, Math.max(0, i - 60));
      const start = lerp3(wrist, wind, Math.min(1, i / 30));
      left.wrist.p = add(start, [-k / hz, k * 5.35 / hz, 0]);
      if (k === 4) { left.pinch = 0; left.curl = [0, 0, 0, 0, 0]; }
      left.joints = jointsOf("left", left.wrist, left.pinch, left.curl);
    }
    return a;
  } });
  for (let n = 0; n < 360 && plan.doing()?.do !== "show"; n++) step();
  assert.equal(plan.doing()?.do, "show");
  assert.equal(w.hands.left.holds, fifth.id);
  assert(peers.every(c => c.heldBy === "right"));
  wrist = [...b.engine.lastInputs!.hands.left.wrist.p];
  wind = add(wrist, sub([-.25, .90, .55], fifth.p));
  for (i = 0; i < 64; i++) step();
  assert(pending() && fifth.heldBy === "left" && !moves.length);
  const release = w.tick;
  const origin = [...fifth.p];
  step();
  assert(w.things.cardThrows?.some(f => f.id === fifth.id && f.held === fifth.id && f.tick === release),
    JSON.stringify({ release, origin, v: fifth.v, spot: fifth.data.spot, throws: w.things.cardThrows }));
  const velocity = [...fifth.v];
  let loose = 0, peak = 0, beyond = 0, first = -1;
  while (loose <= hz * config.shop.returnSeconds && fifth.where === "air" && fifth.data.spot === "loose") {
    assert.equal(fifth.heldBy, null);
    assert(peers.every(c => c.heldBy === "right"));
    if (first < 0) first = w.hands.more.reader.showSince;
    peak = Math.max(peak, fifth.p[1]);
    if (Math.hypot(fifth.p[0], fifth.p[2]) > TABLE.radius) beyond++;
    loose++;
    step();
  }
  const report = { release, id: fifth.id, origin, velocity, peak, loose, beyond, first, commit, moves, shown };
  console.log(JSON.stringify(report));
  assert(commit === 72 && loose > commit && beyond > 0, JSON.stringify(report));
  assert.equal(JSON.stringify(w.game.view!.seats.You.cards), faces);
  assert.deepEqual(moves, [], "a loose fifth must not count as a turned card");
  assert.deepEqual(shown, []);
  assert(pending() && w.game.stepNumber === before);
}, 60_000);
