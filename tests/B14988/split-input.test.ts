// No lost frame or session boundary. The replacement is already closed over
// the line; opening it to re-arm must not discard the old device's card.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type HandSide } from "../../src/core/world";
import { add, scale, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, isPastLineOf } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { await readTheList(); });

it.each(["controller", "tracked"] as const)("replace the closed %s on the single without interrupting the fan", from => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  const to = from === "controller" ? "tracked" : "controller";
  let kind: "controller" | "tracked" = from;
  let fanByJoints = false;
  let offset = 0, open = false;
  const source = headsetSource((tick, world) => {
    const a = structuredClone(hands.at(tick, world));
    const h = a.hands.right;
    if (offset) h.wrist.p = add(h.wrist.p, scale(delta, offset));
    if (open) { h.pinch = 0; h.curl = CURLS.open; }
    const sample = (side: HandSide) => {
      const pose = a.hands[side];
      return (side === "right" ? kind === "tracked" : fanByJoints)
        ? { ...noHeadsetHand(), joints: jointsOf(side, pose.wrist, pose.pinch, pose.curl) }
        : { ...emulatedController(pose), joints: null };
    };
    return { head: lean(a), left: sample("left"), right: sample("right") };
  }, stillInputs(0, config));
  night.setSource(source);
  const mine = () => handOf(w.things, "You");
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const trades: number[] = [], crossed: number[][] = [];
  let guard: (() => void) | undefined;
  const step = () => {
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length && !w.hands.presses.length);
    const deck = cardsOf(w.things);
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(c => c.id)).size, 52);
    assert.equal(new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size, 52);
    for (const m of w.hands.moves) if (m.do === "cards_past_line") crossed.push([...m.cards]);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused" || e.kind === "money_spent" ||
          (e.kind === "move" && e.seat === "You" && e.move === "fold")) assert.fail(JSON.stringify(e));
      if (e.kind === "cards_swapped" && e.seat === "You") trades.push(e.count);
    }
    guard?.();
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 90 * config.clock.tickHz && !done(); i++) step();
    assert(done(), JSON.stringify([w.tick, w.game.pending, trades, crossed, mine().map(c => [c.id, c.heldBy, c.data.spot])]));
  };
  const play = (...steps: ScriptStep[]) => {
    hands.add(steps);
    step();
    until(() => hands.idle());
    assert.deepEqual(hands.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  const lift = () => play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  lift();
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  until(() => prompt("draw"));
  const ids = mine().map(c => c.id), single = mine()[4], trade = mine()[1];
  const seat = () => w.game.view!.seats.You;
  const cash = seat().dollars, pot = w.game.view!.potDollars;
  const match = () => mine().length === 5 && seat().cards.length === 5 && mine().every((c,i) =>
    c.data.slot === i && c.data.rank === seat().cards[i].rank && c.data.suit === seat().cards[i].suit);
  guard = () => {
    assert.equal(crossed.length, 0, JSON.stringify({ tick: w.tick, crossed, trades }));
    assert(prompt("draw") && !trades.length && match() && mine().every((c,i) => c.id === ids[i]));
    assert.equal(seat().dollars, cash);
    assert.equal(w.game.view!.potDollars, pot);
  };
  play({ do: "pull", hand: "right", card: 4 });
  const delta = sub([0, .854, .085], single.p);
  for (let i = 1; i <= 60; i++) {
    const u = Math.min(1, i / 48);
    offset = u * u * (3 - 2 * u);
    step();
  }
  assert.equal(single.heldBy, "right");
  assert(isPastLineOf("You", [single.p[0], single.p[2]]));
  assert.equal(mine().filter(c => c.heldBy === "left").length, 4);
  assert.deepEqual(source.kinds(), { left: "controller", right: from });
  kind = to;
  for (let i = 0; i < 12; i++) {
    step();
    assert.deepEqual(source.kinds(), { left: "controller", right: to });
    assert(engine.lastInputs!.hands.right.pinch > .8);
    assert.equal(w.hands.right.holds, null);
    assert.equal(single.heldBy, null);
    if (i > 0) assert(w.hands.more.right.awaitingOpen);
    assert(w.hands.left.tracked && w.hands.left.holds === FAN_ID);
    assert.equal(mine().filter(c => c.heldBy === "left").length, 4);
  }
  open = true;
  step();
  until(() => single.asleep && !single.data.path && !single.heldBy);
  assert.equal(single.data.spot, "row");
  // Finish the staggered handoff. Opening the new right grip must not
  // touch the four; changing the left grip must not interrupt the right.
  assert.equal(w.hands.left.holds, FAN_ID);
  fanByJoints = true;
  step();
  assert.deepEqual(source.kinds(), { left: "tracked", right: to });
  assert(engine.lastInputs!.hands.left.pinch > .8);
  assert(w.hands.right.tracked && !w.hands.right.holds);
  assert.equal(w.hands.left.holds, null);
  assert(mine().every(c => c.data.spot === "row" && !c.heldBy));
  offset = 0;
  play({ do: "drop", hand: "right" }, { do: "rest", hand: "right" },
    { do: "drop", hand: "left" }, { do: "rest", hand: "left" });
  open = false;
  until(() => mine().every(c => !c.heldBy && !c.data.path && c.asleep));
  lift();
  assert(mine().every(c => c.heldBy === "left"), JSON.stringify(mine().map(c => [c.id, c.data.spot, c.heldBy])));
  play({ do: "pull", hand: "right", card: 1 });
  assert.equal(w.hands.right.holds, trade.id);
  guard = undefined;
  play({ do: "put", hand: "right", at: [-.07, .085] }, { do: "rest", hand: "right" });
  until(() => prompt("turn") && w.game.view!.stage === "after_draw" && match() && mine().every(c => !c.data.path));
  assert.deepEqual(trades, [1]);
  assert.deepEqual(crossed, [[1]]);
  assert.equal(trade.data.spot, "discards");
  assert(mine().every((c,i) => i === 1 ? !ids.includes(c.id) : c.id === ids[i]));
  assert.equal(seat().dollars, cash);
}, 90_000);
