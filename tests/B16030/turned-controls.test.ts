// B16030: keep the physically valid ways of showing a hand. All start
// at the human's own prompt, after normal play on the real table.
import assert from "node:assert/strict";
import { it } from "vitest";
import { config } from "../../src/core/config";
import { handsBench } from "../../src/hands/bench";
import { cross, dot, norm, qAxis, qMul, qSlerp, sub } from "../../src/hands/math";
import { playerHands } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { faceOf, handOf } from "../../src/scenes/table/cards";

const commit = Math.round(config.clock.tickHz * config.game.commitSeconds);

function deal() {
  const b = handsBench({ real: true, game: true, seed: 2 });
  const w = b.world, port = b.table.port;
  const plan = playerHands(config, port, b.engine.ctx.random);
  b.engine.setSource(plan);
  const prompt = () => w.game.pending?.actor === "You" && w.game.pending.what === "show";
  for (let i = 0; i < 12000 && !prompt(); i++) b.tick();
  const mine = handOf(w.things, "You");
  assert(prompt() && w.game.view?.stage === "showdown");
  assert(mine.length === 5 && mine.every(c => c.heldBy === "right"));
  const starts: number[] = [], moves: number[] = [], shown: number[] = [];
  const step = () => {
    const t = w.tick;
    b.tick();
    assert(!b.engine.lastInputs!.presses.length);
    const since = w.hands.more.reader.showSince;
    if (since === t) starts.push(t);
    for (const m of w.hands.moves) if (m.do === "show") moves.push(t);
    for (const e of w.game.happenings) if (e.kind === "hand_shown" && e.seat === "You") shown.push(t);
  };
  const finish = (count = 1) => {
    for (let i = 0; i < 650 && !shown.length; i++) step();
    const evidence = { starts, moves, shown, skipped: plan.skipped, cards: port.playerCards(w) };
    assert.equal(starts.length, count, JSON.stringify(evidence));
    assert.deepEqual(moves, [starts[count - 1]! + commit]);
    assert.deepEqual(shown, moves);
    assert.deepEqual(plan.skipped, []);
    return port.playerCards(w);
  };
  return { b, w, port, plan, mine, step, finish, starts, moves };
}

it("counts all five held across two grips when both sets of faces turn to Sal", () => {
  const { b, w, port, plan, mine, step, finish, starts } = deal();
  plan.add([{ do: "pull", hand: "left", card: 2 }, { do: "look", hand: "left" },
    { do: "show", hand: "right", seconds: 6 }]);
  for (let i = 0; i < 300 && plan.doing()?.do !== "show"; i++) step();
  for (let i = 0; i < 65; i++) step();
  const single = mine[2]!;
  assert(single.heldBy === "left" && mine.filter(c => c.heldBy === "right").length === 4);
  assert.equal(starts.length, 0);
  // Turn the single card by rotating the wrist, not by changing the thing.
  const from = faceOf(single), to = norm(sub(port.layout(w).menEyes.Sal, single.p));
  const turn = qAxis(norm(cross(from, to)), Math.acos(Math.max(-1, Math.min(1, dot(from, to)))));
  const base = b.engine.lastInputs!.hands.left.wrist.q;
  const target = qMul(turn, base);
  let n = 0;
  b.engine.setSource({ name: "scripted", at(t, world) {
    const a = plan.at(t, world), l = a.hands.left;
    delete l.holds;
    delete a.hands.right.holds;
    l.wrist.q = qSlerp(base, target, Math.min(1, ++n / 36));
    l.joints = jointsOf("left", l.wrist, l.pinch, l.curl);
    return a;
  } });
  const cards = finish();
  assert.equal(cards.filter(c => c.heldBy === "left").length, 1);
  assert.equal(cards.filter(c => c.heldBy === "right").length, 4);
}, 60_000);

it("keeps a settled loose card on the player's side eligible while turning the other four", () => {
  const { plan, finish } = deal();
  plan.add([{ do: "pull", hand: "left", card: 2 },
    { do: "put", hand: "left", at: [-.10, .33] }, { do: "rest", hand: "left" },
    { do: "show", hand: "right", seconds: 3 }]);
  const cards = finish();
  const loose = cards.find(c => c.place === 2)!;
  assert(!loose.inFan && loose.heldBy === null && loose.onFelt && loose.atRest && !loose.pastLine, JSON.stringify(loose));
  assert.equal(cards.filter(c => c.heldBy === "right").length, 4);
}, 60_000);

it("accepts laying all five face up on the felt", () => {
  const { plan, finish } = deal();
  plan.add([{ do: "put", hand: "right", face: "up", at: [0, .35] }, { do: "rest", hand: "right" }]);
  const cards = finish();
  assert(cards.length === 5 && cards.every(c => c.faceUp && c.atRest && c.onFelt && c.heldBy === null));
}, 60_000);

it("withdrawal discards elapsed time; the next turn must wait the full interval", () => {
  const { plan, finish, starts } = deal();
  plan.add([{ do: "show", hand: "right", seconds: .25 }, { do: "look", hand: "right" },
    { do: "wait", seconds: .3 }, { do: "show", hand: "right", seconds: 3 }]);
  finish(2);
  assert(starts[1]! > starts[0]! + commit);
}, 60_000);
