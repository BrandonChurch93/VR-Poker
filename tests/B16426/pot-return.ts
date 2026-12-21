// node --import tsx tests/B16426/pot-return.ts
import assert from "node:assert/strict";
import test from "node:test";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { sayTaken } from "../../src/scenes/table/acts";
import { startPath } from "../../src/scenes/table/cards";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, potTo, worthOf } from "../../src/scenes/table/money";
import { bringBackStrays, hold, homeOf } from "../../src/scenes/table/queries";
import { isFree, makeThing } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

test("a taken pot ten is home within three seconds of first exit, without a move", async () => {
  await readTheList();
  const { engine, setSource } = startNight({ preset: "night.later", seed: 16426, mode: "live", byHands: true, autoplay: false });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  setSource(hands);
  function wait(ready: () => boolean) {
    const end = w.tick + 6000;
    while (!ready() && w.tick < end) engine.step(1);
    assert(ready(), `stalled at ${w.tick}`);
  }
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
    potOf(w.things).some(t => t.kind === "stack") && potOf(w.things).every(t => t.asleep && isFree(t) && t.where === "table"));
  const stack = potOf(w.things).filter(t => t.kind === "stack").sort((a,b) => b.p[1] - a.p[1])[0]!;
  const { id } = stack, home = homeOf(w.things, stack)!.at;
  const seats = ["You", "Donnie", "Sal", "Vince"] as const;
  const state = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view!.stage, w.game.view!.potDollars,
    worthOf(potOf(w.things)), seats.map(s => [w.game.view!.seats[s].dollars, worthOf(moneyOf(w.things, s))])]);
  const before = state();
  const limit = Math.round(engine.ctx.clock.tickHz * config.shop.returnSeconds);
  assert.equal(limit, 180);
  assert.equal(config.game.stackValue, 10);
  hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [-1.4, 1.1] }, { do: "rest", hand: "left" }]);
  let take = -1, exit = -1, release = -1, floor = -1, pickup = -1, settled = -1;
  const trace: unknown[] = [];
  for (let i = 0; i < 900; i++) {
    const tick = w.tick;
    engine.step(1);
    assert.equal(state(), before);
    assert(!w.hands.moves.length && !w.hands.reading.length);
    assert(stack.owner === null && stack.data.spot === "pot" && worthOf([stack]) === 1);
    assert(w.things.list.filter(t => t.id === id).length === 1 && potOf(w.things).includes(stack));
    const [x,,z] = stack.p;
    const mark = (event: string) => trace.push([event, tick, stack.where, [...stack.p]]);
    for (const e of w.things.happened) {
      if (e.id !== id) continue;
      if (e.what === "activity" && e.cue === "pot.take") {
        assert(take < 0 && stack.heldBy === "left" && w.hands.left.holds === id);
        take = tick;
        mark("take");
      }
      if (e.what === "came_back") {
        assert(pickup < 0);
        pickup = tick;
        trace.push(["pickup", tick, e.on, e.at, stack.data.pathT0]);
      }
    }
    if (take < 0) continue;
    if (exit < 0 && (Math.hypot(x,z) > TABLE.radius || !insideReach([x,z]))) { exit = tick; mark("exit"); }
    if (release < 0 && !stack.heldBy) { release = tick; mark("release"); }
    if (floor < 0 && stack.where === "floor") { floor = tick; mark("floor"); }
    if (pickup < 0) continue;
    if (stack.where !== "table" || !isFree(stack) || !stack.asleep || Math.hypot(x-home[0], z-home[1]) > .005) settled = -1;
    else if (settled < 0) { settled = tick; mark("home"); }
    else if (tick - settled >= 30) break;
  }
  console.log(JSON.stringify({ id, seed: w.seed, home, before: JSON.parse(before), trace, elapsed: settled-exit, limit }));
  assert(take >= 0 && exit >= take && release > take && floor >= release && floor > exit && pickup >= floor && settled > pickup);
  assert(w.tick - 1 - settled >= 30);
  assert(settled - exit <= limit, `home ${settled} exceeds exit ${exit} + ${limit}`);
});

test("a table piece stays put; a fresh grip, another path or a claim supersedes the exit", () => {
  const clock = clockNumbers();
  for (const action of ["table", "grip", "path", "potWait", "potThen", "award"]) {
    const { things } = emptyWorld(config, 16426);
    const t = makeThing(things, "stack", [0, TABLE.feltY + .003, 0], { data: { spot: "pot" } });
    const sweep = (tick: number) => bringBackStrays(things, tick, clock);
    assert.deepEqual(sweep(0), []);
    assert.equal(t.data.potExit, undefined);
    if (action === "table") { assert(isFree(t) && t.where === "table"); continue; }
    assert(hold(things, t.id, "left", { p: [-1.1, 1, .7], q: [0,0,0,1] }));
    sayTaken(things, t.id, 1);
    sweep(1);
    assert.equal(t.data.potExit, 1);
    if (action === "award") {
      potTo(things, "Vince", 1, 2, clock);
      assert.equal(t.owner, "Vince");
      assert.equal(t.heldBy, "left");
    } else {
      t.heldBy = null;
      t.where = "air";
      if (action === "grip") assert(hold(things, t.id, "right", { p: [0, 1, .45], q: [0,0,0,1] }));
      else if (action === "path") startPath(t, [0,0], t.q, 2, clock);
      else { t.where = "floor"; t.asleep = true; t.data[action] = "Vince"; }
    }
    assert.deepEqual(sweep(2), []);
    assert.equal(t.data.potExit, undefined, action);
    assert.equal(things.happened.some(e => e.what === "came_back"), false);
  }
});
