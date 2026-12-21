// node --import tsx tests/B16426/pot-return.ts
import assert from "node:assert/strict";
import test from "node:test";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { sayTaken } from "../../src/scenes/table/acts";
import { startPath, stepPaths } from "../../src/scenes/table/cards";
import { stepLetGoRest } from "../../src/scenes/table/letgo";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, potTo, worthOf } from "../../src/scenes/table/money";
import { bringBackStrays, carry, hold, homeOf, release } from "../../src/scenes/table/queries";
import { halfOf, headsOf, isFree, makeThing, pileUnder, stepFreeThings } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

test("a taken pot ten is home within three seconds of first exit, without a move", async () => {
  await readTheList();
  const { engine, setSource } = startNight({ preset: "night.later", seed: 16426, mode: "live", byHands: true, autoplay: false });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let approach = false;
  setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    const h = input.hands.left;
    // Arch the empty wrist above the five on approach. Neither the authored
    // grip nor the throw changes. No table pose or move is injected.
    if (h.holds) approach = false;
    if (approach) {
      const u = Math.max(0, Math.min(1, (.52 - h.wrist.p[2]) / .31));
      const p = h.wrist.p;
      h.wrist = { ...h.wrist, p: [p[0], p[1] + .105 * Math.sin(Math.PI * u) ** 2, p[2]] };
      h.joints = jointsOf("left", h.wrist, h.pinch, h.curl);
    }
    return input;
  } });
  function wait(ready: () => boolean) {
    const end = w.tick + 6000;
    while (!ready() && w.tick < end) engine.step(1);
    assert(ready(), `stalled at ${w.tick}`);
  }
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  let since = -1;
  wait(() => {
    const cards = tablePort.playerCards(w);
    const quiet = hands.idle() && !w.hands.left.holds && !w.hands.right.holds && !w.hands.moves.length && !w.hands.reading.length &&
      w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cards.length === 5 && cards.every(c => c.atRest && !c.heldBy && !c.pastLine) &&
      potOf(w.things).some(t => t.kind === "stack") && potOf(w.things).every(t => t.asleep && isFree(t) && t.where === "table");
    if (!quiet) since = -1;
    else if (since < 0) since = w.tick;
    return since >= 0 && w.tick - since >= 30;
  });
  // A pot place can itself be beyond reach. Start inside to measure an actual crossing.
  const stack = potOf(w.things).filter(t => t.kind === "stack" && insideReach([t.p[0],t.p[2]])).sort((a,b) => b.p[1] - a.p[1])[0]!;
  const { id } = stack, home = homeOf(w.things, stack)!.at;
  const seats = ["You", "Donnie", "Sal", "Vince"] as const;
  const state = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view!.stage, w.game.view!.potDollars,
    worthOf(potOf(w.things)), seats.map(s => [w.game.view!.seats[s].dollars, worthOf(moneyOf(w.things, s))])]);
  const before = state();
  const limit = Math.round(engine.ctx.clock.tickHz * config.shop.returnSeconds);
  assert.equal(limit, 180);
  assert.equal(config.game.stackValue, 10);
  approach = true;
  hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [-1.4, 1.1] }, { do: "rest", hand: "left" }]);
  let take = -1, exit = -1, release = -1, floor = -1, pickup = -1, settled = -1;
  const trace: unknown[] = [];
  let peak = 0;
  for (let i = 0; i < 900; i++) {
    const tick = w.tick;
    const [px,py,pz] = stack.p;
    engine.step(1);
    const delta = Math.hypot(stack.p[0]-px, stack.p[1]-py, stack.p[2]-pz);
    if (pickup >= 0 || stack.where === "man") peak = Math.max(peak, delta);
    if (i === 0 || w.hands.moves.length || w.hands.reading.length || state() !== before ||
        w.things.happened.some(e => e.id === id && (e.what === "activity" || e.what === "came_back"))) {
      console.log(JSON.stringify({ tick, id, moves: w.hands.moves, reading: w.hands.reading,
        holds: [w.hands.left.holds, w.hands.right.holds], p: stack.p, where: stack.where,
        events: w.things.happened, game: w.game.happenings, trace }));
    }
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
    if (exit < 0 && (Math.hypot(x,z) > TABLE.radius || !insideReach([x,z]))) {
      exit = tick;
      mark("exit");
      console.log(JSON.stringify({ tick, id, stamp: stack.data.potExit, trace }));
      assert.equal(stack.data.potExit, tick);
    }
    if (release < 0 && !stack.heldBy) { release = tick; mark("release"); }
    if (floor < 0 && stack.where === "floor") { floor = tick; mark("floor"); }
    if (pickup < 0) continue;
    if (stack.where !== "table" || !isFree(stack) || !stack.asleep || Math.hypot(x-home[0], z-home[1]) > .005) settled = -1;
    else if (settled < 0) { settled = tick; mark("home"); }
    else if (tick - settled >= 30) break;
  }
  const height = TABLE.feltY + halfOf(stack) + pileUnder(w.things.list, stack);
  console.log(JSON.stringify({ id, seed: w.seed, home, height, peak, before: JSON.parse(before), trace, elapsed: settled-exit, limit }));
  assert(take >= 0 && exit >= take && release > take && floor >= release && floor > exit && pickup >= floor && settled > pickup);
  assert(w.tick - 1 - settled >= 30);
  assert(settled - exit <= limit, `home ${settled} exceeds exit ${exit} + ${limit}`);
  assert(Math.abs(stack.p[1] - height) < .001 && peak > 0 && peak < .1);
});

test("isolated physical throw: continuous lift off the floor, return onto a supported heap", () => {
  const w = emptyWorld(config, 16426), clock = clockNumbers(), things = w.things;
  const stack = makeThing(things, "stack", [0, TABLE.feltY + .003, 0], { data: { spot: "pot" } });
  const home = homeOf(things, stack)!;
  const base = makeThing(things, "stack", [home.at[0], TABLE.feltY + halfOf(stack), home.at[1]],
    { data: { spot: "pot" }, q: home.q });
  const heads = headsOf(w.men);
  assert(hold(things, stack.id, "left", { p: [0, 1, .1], q: [0,0,0,1] }));
  sayTaken(things, stack.id, 0);
  assert(things.happened.some(e => e.cue === "pot.take" && e.id === stack.id));
  let exit = -1, floor = -1, pickup = -1, homeTick = -1, peak = 0;
  for (let tick = 0; tick < 300; tick++) {
    const [x,y,z] = stack.p;
    things.happened.length = 0;
    if (tick < 30) carry(things, stack.id, "left", { p: [-.03*tick, 1, .1 + .01*tick], q: [0,0,0,1] });
    if (tick === 30) release(things, stack.id, [-.7,0,0]);
    stepPaths(things, tick);
    stepFreeThings(things, clock, tick, heads);
    stepLetGoRest(things, homeOf, heads, tick);
    const at = stack.p;
    if (exit < 0 && (Math.hypot(at[0],at[2]) > TABLE.radius || !insideReach([at[0],at[2]]))) exit = tick;
    if (floor < 0 && stack.where === "floor") floor = tick;
    const back = bringBackStrays(things, tick, clock, "floor");
    if (back.includes(stack.id)) {
      assert(pickup < 0 && stack.asleep === false);
      pickup = tick;
    }
    if (exit >= 0 && pickup < 0) assert.equal(stack.data.potExit, exit);
    if (pickup >= 0) peak = Math.max(peak, Math.hypot(stack.p[0]-x, stack.p[1]-y, stack.p[2]-z));
    assert(stack.owner === null && worthOf(potOf(things)) === 2);
    if (pickup >= 0 && stack.where === "table" && isFree(stack) && stack.asleep) { homeTick = tick; break; }
  }
  console.log(JSON.stringify({ exit, floor, pickup, homeTick, peak, at: stack.p, base: base.p }));
  assert(exit >= 0 && exit < 30 && floor >= 30 && pickup >= floor && homeTick > pickup && homeTick <= exit + 180);
  assert(peak > 0 && peak < .1);
  assert(Math.hypot(stack.p[0]-home.at[0], stack.p[2]-home.at[1]) <= .005);
  assert(Math.abs(stack.p[1] - base.p[1] - halfOf(base) - halfOf(stack)) < .001);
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
