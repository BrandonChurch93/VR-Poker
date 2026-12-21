// B15003: both tens over the line, neither released. Adapt the B14997 live-night setup.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs } from "../../src/core/world";
import type { MoveMade } from "../../src/game/events";
import { scriptFor } from "../../src/hands/player-script";
import { CURLS } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { isPastLineOf } from "../../src/scenes/table";
import { isMoney, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

beforeAll(async () => { await readTheList(); });


it.each(["switch", "loss"])("two closed uncounted tens: %s", interruption => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const motion = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  let reader: "controller" | "tracked" | "lost" = "controller";
  const closed = new Set<"left" | "right">();
  const source = headsetSource((tick, world) => {
    const a = motion.at(tick, world);
    const sample = (side: "left" | "right") => {
      if (reader === "lost") return noHeadsetHand();
      const h = a.hands[side];
      const pinch = closed.has(side) ? 1 : h.pinch;
      const curl = closed.has(side) ? CURLS.pinchRest : h.curl;
      return reader === "tracked" ? { ...noHeadsetHand(), joints: jointsOf(side, h.wrist, pinch, curl) }
        : { ...emulatedController({ wrist: h.wrist, pinch, curl }), joints: null };
    };
    return { head: lean(a), left: sample("left"), right: sample("right") };
  }, stillInputs(0, config));
  night.setSource(source);
  const view = () => w.game.view!;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const calls: MoveMade[] = [], pushes: number[] = [], marks: Record<string, number> = {};
  const stats = () => ({ interruption, marks, tick: w.tick, pushes, calls: calls.map(e => [e.move, e.dollars]),
    due: view()?.toCallDollars, past: view()?.player.stacksPastTheLine, cash: view()?.seats.You.dollars,
    pot: view()?.potDollars, grip: [w.hands.left.holds, w.hands.right.holds], reader: source.kinds().left });
  let betting = false, short = 0;
  let guard: (() => void) | undefined;
  const step = () => {
    engine.step(1);
    assert(!w.hands.autoplay && !engine.lastInputs!.presses.length && !w.hands.presses.length);
    if (!betting) return;
    const money = w.things.list.filter(t => isMoney(t) && t.data.spot !== "gone");
    assert.equal(new Set(money.map(t => t.id)).size, money.length);
    assert.equal(worthOf(money) * config.game.stackValue, view().totalDollars);
    assert.equal(view().totalDollars, 800);
    for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(m.stacks);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") {
        assert.equal(e.reason, "too_few");
        short++;
      }
      if (e.kind === "move" && e.seat === "You") calls.push(e);
      assert.notEqual(e.kind, "money_spent");
    }
    guard?.();
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 90 * config.clock.tickHz && !done(); i++) step();
    assert(done(), JSON.stringify(stats()));
  };
  const play = (...steps: ScriptStep[]) => {
    motion.add(steps);
    step();
    until(() => motion.idle());
    assert.deepEqual(motion.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  const knock = () => play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  knock();
  until(() => prompt("draw"));
  knock();
  until(() => prompt("turn"));
  assert.equal(view().toCallDollars, 20, JSON.stringify(stats()));
  const cash = view().seats.You.dollars, pot = view().potDollars;
  betting = true;
  marks.turn = w.tick;
  // Leave the cards on the felt. Only use the final two stack carries and rest.
  const plan = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 2 }, false, [])!.slice(-5);
  const [takeA, placeA, takeB, placeB] = plan;
  assert(takeA.do === "take" && takeB.do === "take" && placeA.do === "put" && placeB.do === "put");
  const first = w.things.list.find(t => t.id === takeA.thing)!;
  const second = w.things.list.find(t => t.id === takeB.thing)!;
  assert(first !== second && first.kind === "stack" && second.kind === "stack");
  const past = (t: typeof first) => isPastLineOf("You", [t.p[0], t.p[2]]);
  const pair = [first.id, second.id];
  guard = () => {
    assert(!calls.length && !pushes.length && !short && prompt("turn"), JSON.stringify(stats()));
    assert.equal(view().seats.You.dollars, cash);
    assert.equal(view().potDollars, pot);
    assert.equal(view().player.stacksPastTheLine, 0);
    assert.equal(worthOf(moneyOf(w.things, "You")) * config.game.stackValue, cash);
    assert(pair.every(id => moneyOf(w.things, "You").some(t => t.id === id)));
  };
  play(takeA);
  assert.equal(first.heldBy, "left", JSON.stringify(stats()));
  closed.add("left");
  play({ do: "put", hand: "left", at: [-.15, .12] });
  play({ ...takeB, hand: "right" });
  assert.equal(second.heldBy, "right", JSON.stringify(stats()));
  closed.add("right");
  play({ do: "put", hand: "right", at: [.15, .12] });
  const window = Math.ceil(config.game.commitSeconds * config.clock.tickHz);
  const through = (tick: number) => until(() => w.tick >= tick);
  through(w.tick + window + 1);
  marks.over = w.tick;
  console.log("closed", pair, first.p, second.p, stats());
  assert(first.heldBy === "left" && second.heldBy === "right" && past(first) && past(second));
  reader = interruption === "switch" ? "tracked" : "lost";
  step();
  marks.drop = w.tick;
  assert.deepEqual(source.kinds(), { left: reader, right: reader });
  const empty = () => {
    for (const side of ["left", "right"] as const) assert.equal(w.hands[side].holds, null, JSON.stringify(stats()));
    assert(!first.heldBy && !second.heldBy);
  };
  empty();
  reader = "controller";
  for (let i = 0; i < 12; i++) {
    step();
    empty();
    for (const side of ["left", "right"] as const) assert(engine.lastInputs!.hands[side].pinch > .8);
  }
  closed.clear();
  play({ do: "rest", hand: "right" }, { do: "rest", hand: "left" });
  until(() => [first, second].every(t => t.asleep && !t.data.path && !t.heldBy));
  through(w.tick + window + 1);
  empty();
  assert(!past(first) && !past(second) && !w.hands.more.left.awaitingOpen && !w.hands.more.right.awaitingOpen);
  marks.safe = w.tick;
  console.log("returned", pair, first.p, second.p, stats());
  play(takeA);
  assert.equal(w.hands.left.holds, first.id);
  guard = undefined;
  play(placeA, takeB, placeB, { do: "rest", hand: "left" });
  until(() => calls.length > 0);
  assert.deepEqual(pushes, [2]);
  assert.deepEqual(calls.map(c => [c.move, c.stacks, c.dollars, c.stacksSlidBack]), [["call", 2, 20, 0]]);
  assert.equal(short, 0);
  assert.equal(view().seats.You.dollars, cash - 20);
  assert.equal(view().potDollars, pot + 20);
  assert.equal(view().player.stacksPastTheLine, 0);
  assert(pair.every(id => potOf(w.things).some(t => t.id === id)));
  assert.equal(worthOf(moneyOf(w.things, "You")) * config.game.stackValue, cash - 20);
  console.log("deliberate call", pair, stats());
}, 90_000);
