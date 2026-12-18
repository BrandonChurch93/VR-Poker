// Focused lifecycle controls. Collision rows here are fixtures; the controller
// test separately requires actual collisions for every member of a throw.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, stillInputs, type Thing, type Pose } from "../src/core/world";
import { handsTuning } from "../src/hands/tuning";
import { hold, release } from "../src/scenes/table/queries";
import { carryQuarters, quartersNear, releaseQuarters, stepQuarters, takeQuarters } from "../src/scenes/table/quarters";
import { throwsHeard, FLIGHT_SECONDS } from "../src/shop/hears";

const fixture = () => {
  const world = emptyWorld(config, 1987);
  const { things, hands } = world;
  const grip: Pose = { p: [0, 1, 0.3], q: [0, 0, 0, 1] };
  const input = stillInputs(0, config).hands.right;
  input.tracked = true;
  input.curl = [1, 1, 1, 1, 1];
  delete input.holds;
  const add = (id: string, x = 0, props: Partial<Thing> = {}) => {
    const t: Thing = { id, kind: "quarter", owner: "You", where: "table", asleep: true, heldBy: null,
      p: [x, 1, 0.3], q: [...grip.q], v: [0, 0, 0], w: [0, 0, 0], data: { made: "made.1", from: "bought.1" }, ...props };
    things.list.push(t);
    return t;
  };
  const first = add("a"), second = add("b", 0.025);
  const nearby = () => quartersNear(world, "right", first.id, input, grip);
  const lift = (t: Thing, others: Thing[]) => {
    hands.right.holds = t.id;
    expect(hold(things, t.id, "right", grip)).toBe(true);
    takeQuarters(things, t.id, "right", grip, others);
    carryQuarters(things, t.id, "right");
  };
  const toss = (tick: number) => {
    releaseQuarters(things, first.id, "right", null, [2, 0, 0], [0, 0, 1], [], tick);
    release(things, first.id, [2, 0, 0], [0, 0, 1], [], tick);
    hands.right.holds = null;
    hands.more.right.lastHeld = first.id;
    hands.more.right.letGoAt = tick;
  };
  const heard = new Set<string>();
  const hit = (t: Thing, on: string, tick: number) => {
    things.happened = [{ what: "hit", id: t.id, on, speed: 2, at: [...t.p] }];
    return throwsHeard(world, tick, config.clock.tickHz, heard).map(x => [x.thing, x.man, x.letGoAt]);
  };
  return { world, hands, first, second, add, input, nearby, lift, toss, hit };
};

it("one close, no chain across a gap, no money/cards/keys, no other hand or occupied piece", () => {
  const { add, nearby, input, hands, second } = fixture();
  const edge = add("edge", handsTuning.grabReachM);
  add("gap", handsTuning.grabReachM + 0.001);
  for (const kind of ["keys", "stack", "bill", "roll", "card", "die", "glass", "quarters"]) add(kind, 0, { kind });
  add("other", 0, { heldBy: "left", where: "hand" });
  add("on floor", 0, { where: "floor" });
  add("air", 0, { where: "air" });
  add("moving", 0, { asleep: false });
  add("claimed", 0, { data: { made: "made.1", takeSince: 0 } });
  add("path", 0, { data: { made: "made.1", path: true } });
  add("man", 0, { owner: "Donnie" });
  add("not from a roll", 0, { data: {} });
  expect(nearby()).toEqual([second, edge]);
  hands.left.holds = second.id;
  expect(nearby()).toEqual([edge]);
  input.holds = "a";
  expect(nearby()).toEqual([]);
  delete input.holds;
  input.curl = [0.3, 0.3, 0.9, 0.9, 0.9];
  input.pinch = 1;
  expect(nearby()).toEqual([]);
});

it("a mate alone hits first, repeats across ticks, distinct men, a miss and a new release", () => {
  const { world, first, second, lift, toss, hit, nearby } = fixture();
  lift(first, [second]);
  expect(second.p).not.toEqual(first.p);
  toss(20);
  expect(second.v).toEqual(first.v);
  expect(second.w).toEqual(first.w);
  expect(hit(first, "rail", 21)).toEqual([]);
  expect(hit(second, "Sal", 22)).toEqual([["b", "Sal", 20]]);
  expect(hit(first, "Sal", 23)).toEqual([]);
  expect(hit(second, "Sal", 24)).toEqual([]);
  expect(hit(first, "Vince", 25)).toEqual([["a", "Vince", 20]]);
  expect(hit(second, "Vince", 26)).toEqual([]);
  expect(nearby()).toEqual([]);
  for (const t of [first, second]) {
    t.where = "table";
    t.asleep = true;
    t.v = t.w = [0, 0, 0];
  }
  stepQuarters(world);
  lift(first, nearby());
  toss(30);
  expect(hit(second, "Sal", 31)).toEqual([["b", "Sal", 30]]);
  expect(hit(second, "Donnie", 31 + FLIGHT_SECONDS * config.clock.tickHz)).toEqual([]);
});

it("a regrip or rest cancels provenance despite the hand's stale lastHeld", () => {
  const { world, first, second, lift, toss, hit } = fixture();
  lift(first, [second]);
  toss(10);
  lift(first, []);
  expect(hit(first, "Sal", 11)).toEqual([]);
  second.asleep = true;
  second.where = "table";
  stepQuarters(world);
  second.asleep = false;
  expect(hit(second, "Donnie", 12)).toEqual([]);
});

it("if the primary vanishes no secondary stays held or inherits a throw", () => {
  const { world, first, second, lift, hit } = fixture();
  lift(first, [second]);
  world.things.list = [second];
  stepQuarters(world);
  expect(second.heldBy).toBeNull();
  expect(second.data.quarterWith).toBeUndefined();
  expect(second.v).toEqual([0, 0, 0]);
  expect(hit(second, "Sal", 11)).toEqual([]);
});

it.each(["sleep", "regrip"] as const)("early %s of the primary cannot replay its hit or silence a still-flying mate", mode => {
  const { world, first, second, lift, toss, hit } = fixture();
  lift(first, [second]);
  toss(10);
  expect(hit(first, "Sal", 11)).toEqual([["a", "Sal", 10]]);
  if (mode === "sleep") {
    first.where = "table";
    first.asleep = true;
    first.v = [0, 0, 0];
    first.w = [0, 0, 0];
  } else lift(first, []);
  stepQuarters(world);
  expect(first.data.quarterThrow).toBeUndefined();
  expect(first.data.quarterAt).toBe(-1);
  expect(second.where).toBe("air");
  expect(second.data.quarterThrow).toBe(first.id);
  expect(hit(first, "Vince", 12)).toEqual([]);
  expect(hit(second, "Sal", 13)).toEqual([]);
  expect(hit(second, "Vince", 14)).toEqual([["b", "Vince", 10]]);
});

it("passive hits after lost tracking cannot use even a same-tick lastHeld", () => {
  const { world, hands, first, second, lift, hit } = fixture();
  lift(first, [second]);
  releaseQuarters(world.things, first.id, "right", null, [0, 0, 0], [0, 0, 0], []);
  release(world.things, first.id, [0, 0, 0]);
  hands.right.holds = null;
  hands.right.tracked = false;
  hands.more.right.lastHeld = first.id;
  hands.more.right.letGoAt = 20;
  stepQuarters(world);
  for (const t of [first, second]) {
    expect(t.data.quarterWith).toBeUndefined();
    expect(t.data.quarterThrow).toBeUndefined();
    expect(hit(t, "Vince", 20)).toEqual([]);
    expect(hit(t, "Donnie", 24)).toEqual([]);
  }
});
