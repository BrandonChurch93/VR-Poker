// Unlike interrupted-card, the hand holding the other four goes away
// during the OUTGOING flight. Rejoin closed, then trade a different card.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs } from "../../src/core/world";
import { add, dist } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { await readTheList(); });

it.each(["fan", "both", "fan with early release"] as const)("lose %s in flight; recover five and exchange only slot one", loss => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, hz = config.clock.tickHz;
  const poses = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  let flick = -1, missing = false, closed = false, abortLift = false;
  const source = headsetSource((tick, world) => {
    const a = poses.at(tick, world);
    // Same measured wrist flick as interrupted-card. Only gripSpace,
    // trigger and squeeze go to the game, never a named pickup or play.
    if (flick >= 0) {
      const i = flick++;
      const lift = Math.max(0, Math.min(1, i / 22, (78 - i) / 22));
      const out = Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24));
      a.hands.right.wrist.p = add(a.hands.right.wrist.p, [0, 0.115 * lift, -0.15 * out]);
    }
    const hand = (side: "left" | "right") => {
      const c = emulatedController(a.hands[side]);
      if (side === "left" || loss === "both") {
        if (missing) return noHeadsetHand();
        if (closed) c.trigger = c.squeeze = 1;
        if (abortLift && side === "left") c.trigger = c.squeeze = 0;
      }
      return { ...c, joints: null };
    };
    return { head: lean(a), left: hand("left"), right: hand("right") };
  }, stillInputs(0, config));
  night.setSource(source);
  const mine = () => handOf(w.things, "You");
  const view = () => w.game.view!;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const marks: Record<string, number> = {}, crossed: number[][] = [];
  let swaps = 0, guard: (() => void) | undefined;
  const report = () => JSON.stringify({ loss, tick: w.tick, marks, pending: w.game.pending, swaps, crossed,
    cards: mine().map(c => [c.id, c.data.slot, c.data.spot, c.heldBy, c.data.path]),
    hands: [w.hands.left.holds, w.hands.right.holds], skipped: poses.skipped });
  const step = () => {
    night.engine.step(1);
    assert(!w.hands.autoplay && !night.engine.lastInputs!.presses.length && !w.hands.presses.length);
    const deck = cardsOf(w.things);
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(c => c.id)).size, 52);
    assert.equal(new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size, 52);
    for (const m of w.hands.moves) if (m.do === "cards_past_line") crossed.push([...m.cards]);
    for (const event of w.game.happenings) {
      if (event.kind === "money_spent" || event.kind === "move_refused" ||
          (event.kind === "move" && event.seat === "You" && event.move === "fold"))
        assert.fail(JSON.stringify(event) + report());
      if (event.kind === "cards_swapped" && event.seat === "You") {
        assert.equal(event.count, 1);
        swaps++;
      }
    }
    guard?.();
  };
  const until = (done: () => boolean, limit = 90 * hz) => {
    for (let i = 0; i < limit && !done(); i++) step();
    if (!done()) assert.fail(report());
  };
  const play = (...steps: ScriptStep[]) => {
    poses.add(steps);
    step();
    until(() => poses.idle());
    assert.deepEqual(poses.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  const liftFan = () => play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  liftFan();
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  until(() => prompt("draw"));
  marks.draw = w.tick;
  const five = mine().map(c => c.id), fifth = mine()[4], trade = mine()[1];
  const cash = view().seats.You.dollars, faces = JSON.stringify(view().seats.You.cards), pot = view().potDollars;
  const match = () => mine().length === 5 && view().seats.You.cards.length === 5 && mine().every((c, i) =>
    c.owner === "You" && c.data.slot === i && c.data.rank === view().seats.You.cards[i].rank &&
    c.data.suit === view().seats.You.cards[i].suit);
  guard = () => {
    if (!prompt("draw") || !match() || mine().some((c,i) => c.id !== five[i]) ||
        JSON.stringify(view().seats.You.cards) !== faces || view().potDollars !== pot ||
        view().seats.You.dollars !== cash || swaps || crossed.length || w.hands.moves.some(m => m.do !== "thing"))
      assert.fail(report());
    if (missing || closed) {
      assert.equal(w.hands.left.holds, null);
      assert.equal(w.hands.right.holds, null);
      assert(mine().every(c => !c.heldBy), report());
      assert.equal(w.hands.left.tracked, !missing);
      assert.equal(w.hands.right.tracked, loss !== "both" || !missing);
      if (closed) {
        assert(w.hands.more.left.awaitingOpen && night.engine.lastInputs!.hands.left.pinch === 1);
        if (loss === "both") assert(w.hands.more.right.awaitingOpen && night.engine.lastInputs!.hands.right.pinch === 1);
      }
    }
  };
  play({ do: "pull", hand: "right", card: 4 });
  assert.equal(w.hands.right.holds, fifth.id);
  flick = 0;
  poses.add([{ do: "toss", hand: "right", toward: [0.18, 0.02] }, { do: "rest", hand: "right" }]);
  const outbound = () => !!w.things.cardThrows?.some(c => c.id === fifth.id);
  until(outbound);
  marks.flight = w.tick;
  assert(fifth.where === "air" && !fifth.heldBy && w.hands.left.holds === FAN_ID);
  assert.equal(mine().filter(c => c.heldBy === "left").length, 4);
  missing = true;
  step();
  assert(outbound() && source.kinds().left === "lost", report());
  marks.fanLost = w.tick;
  const limit = config.shop.returnSeconds * hz;
  const returning = () => fifth.data.spot === "row" && !!fifth.data.path;
  const early = loss === "fan with early release";
  if (!early) until(returning, limit);
  if (!early) marks.return = w.tick;
  const home = rowCardPose("You", 4, false).p;
  missing = false;
  closed = true;
  step();
  assert((early ? outbound() : returning()) && source.kinds().left === "controller");
  marks.rejoin = w.tick;
  if (early) {
    until(returning, limit);
    marks.return = w.tick;
  }
  const away = dist(fifth.p, home);
  assert(away > 0.1);
  until(() => fifth.asleep && !fifth.data.path, limit);
  marks.home = w.tick;
  const errorMm = 1000 * dist(fifth.p, home);
  assert(errorMm <= config.hands.checks.returnToleranceMm && marks.home - marks.flight <= limit, report());
  until(() => poses.idle() && mine().every(c => !c.data.path && c.asleep) &&
    !w.hands.more.left.recovering && !w.hands.more.right.recovering);
  console.log(report());
  flick = -1;
  closed = false;
  play({ do: "drop", hand: "left" }, { do: "rest", hand: "left" });
  assert(!w.hands.more.left.awaitingOpen && !w.hands.more.right.awaitingOpen && !w.hands.left.holds && !w.hands.right.holds);
  if (early) {
    poses.add([{ do: "take", hand: "left", thing: FAN_ID }]);
    until(() => w.hands.left.holds === FAN_ID);
    marks.firstClose = w.tick;
    assert(w.hands.left.gripBlend < 1 && mine().every(c => c.heldBy === "left"), report());
    abortLift = true;
    until(() => !w.hands.left.holds);
    marks.released = w.tick;
    assert(w.hands.left.tracked && !night.engine.lastInputs!.hands.left.pinch);
    until(() => poses.idle() && mine().every(c => !c.heldBy && c.asleep && !c.data.path));
    play({ do: "drop", hand: "left" }, { do: "rest", hand: "left" });
    abortLift = false;
  }
  liftFan();
  marks.fresh = w.tick;
  assert(w.hands.left.holds === FAN_ID && mine().every(c => c.heldBy === "left"), report());
  play({ do: "pull", hand: "right", card: 1 });
  assert.equal(w.hands.right.holds, trade.id);
  guard = undefined;
  play({ do: "put", hand: "right", at: [-0.07, 0.085] }, { do: "rest", hand: "right" });
  until(() => swaps === 1 && prompt("turn") && view().stage === "after_draw" && match() && mine().every(c => !c.data.path));
  marks.turn = w.tick;
  assert.deepEqual(crossed, [[1]]);
  assert.equal(trade.data.spot, "discards");
  assert(mine().every((c,i) => i === 1 ? !five.includes(c.id) : c.id === five[i]));
  assert.equal(view().seats.You.dollars, cash);
  console.log(JSON.stringify({ five, cash, pot, away, errorMm, ...JSON.parse(report()) }));
}, 90_000);
