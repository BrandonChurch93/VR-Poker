// Collision rows here are controlled. The unchanged dice-twin night supplies real hits.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type HandSide, type Thing } from "../../src/core/world";
import { dieLetGo, dieMateNear, mateToLetGo, stepDice, takeMateAlong } from "../../src/scenes/table/dice";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { FLIGHT_SECONDS, throwsHeard } from "../../src/shop/hears";

function setup(split = false) {
  const world = emptyWorld(config, 1987);
  const { things, hands } = world;
  const a = makeThing(things, "die", [0, 1, .3], { id: "amber", data: { pair: "order" } });
  const b = makeThing(things, "die", [split ? .2 : .03, 1, .3], { id: "blue", data: { pair: "order" } });
  const heard = new Set<string>(), flights = new Map<string, number>();
  function lift(t: Thing, side: HandSide) {
    const mate = dieMateNear(things, t.id);
    hands[side].tracked = true;
    hands[side].holds = t.id;
    expect(hold(things, t.id, side, { p: [...t.p], q: [0, 0, 0, 1] })).toBe(true);
    takeMateAlong(things, t.id, mate, side);
    return mate;
  }
  function toss(t: Thing, side: HandSide, tick: number, speed = 2) {
    const mate = mateToLetGo(things, t.id, side);
    release(things, t.id, [speed, 0, 0], [0, 0, 0], [], tick);
    dieLetGo(things, t.id, mate, null, [speed, 0, 0], [0, 0, 0], tick);
    hands[side].holds = null;
    hands.more[side].lastHeld = t.id;
    hands.more[side].letGoAt = tick;
  }
  for (const d of [a,b]) { d.where = "table"; d.asleep = true; }
  expect(lift(a, "left")).toBe(split ? null : b);
  if (split) expect(lift(b, "right")).toBeNull();
  else expect(b.data.with).toBe(a.id);
  toss(a, "left", 20);
  if (split) toss(b, "right", 20);
  for (const d of [a,b]) {
    expect(d.data.with).toBeUndefined();
    expect([d.data.thrown, d.data.throwTick]).toEqual([true, 20]);
  }
  const hit = (d: Thing, on = "Donnie", tick = 23) => {
    things.happened = [{ what: "hit", id: d.id, on, speed: 2, at: [...d.p] }];
    return throwsHeard(world, tick, config.clock.tickHz, heard, flights).map(h => [h.thing, h.man, h.letGoAt]);
  };
  const observe = (tick = 20) => {
    things.happened = [];
    expect(throwsHeard(world, tick, config.clock.tickHz, heard, flights)).toEqual([]);
  };
  return { a, b, things, hands, hit, lift, toss, observe };
}

it("records the striker, once per man per grip, in either order", () => {
  const { a, b, hit } = setup();
  expect(hit(b, "rail", 20)).toEqual([]);
  expect(hit(b, "Donnie", 20)).toEqual([["blue", "Donnie", 20]]);
  expect(hit(a, "Donnie", 21)).toEqual([]);
  expect(hit(a, "Vince", 21)).toEqual([["amber", "Vince", 20]]);
  expect(hit(b, "Vince", 21)).toEqual([]);
  expect(hit(b, "Sal", 22)).toEqual([["blue", "Sal", 20]]);
  expect(hit(b, "Donnie")).toEqual([]);
});

it("separate grips of the same pair released on the same tick count independently", () => {
  const { a, b, hit, observe } = setup(true);
  observe();
  expect(hit(b)).toEqual([["blue", "Donnie", 20]]);
  expect(hit(a)).toEqual([["amber", "Donnie", 20]]);
});

it("a retained throwTick is not a throw after rest, regrip or a slow put-down", () => {
  const { a, b, things, hit, lift, toss, observe } = setup();
  observe();
  for (const d of [a,b]) { d.where = "table"; d.asleep = true; }
  stepDice(things, 21);
  expect(b.data.throwTick).toBe(20);
  expect(b.data.restTick).toBe(21);
  expect(hit(a)).toEqual([]);
  expect(hit(b)).toEqual([]);
  expect(lift(b, "right")).toBe(a);
  expect(hit(a)).toEqual([]);
  expect(hit(b)).toEqual([]);
  toss(b, "right", 24, 0);
  observe(24);
  expect(hit(b, "Vince", 25)).toEqual([]);
  expect(hit(a, "Vince", 25)).toEqual([]);
});

it("a later real grip, even reversed, can be heard again", () => {
  const { a, b, hit, lift, toss, observe } = setup();
  observe();
  expect(hit(b)).toEqual([["blue", "Donnie", 20]]);
  for (const d of [a,b]) { d.where = "table"; d.asleep = true; }
  expect(lift(b, "right")).toBe(a);
  toss(b, "right", 25);
  observe(25);
  expect(hit(a, "Donnie", 26)).toEqual([["amber", "Donnie", 25]]);
  expect(hit(b, "Donnie", 27)).toEqual([]);
});

it("a launched mate survives the primary's rest and a later unrelated release", () => {
  const { a, b, hands, hit, things, observe } = setup();
  observe();
  a.where = "table";
  a.asleep = true;
  stepDice(things, 21);
  expect(a.data.restTick).toBe(21);
  expect(hit(a, "Donnie", 21)).toEqual([]);
  expect(hit(b, "Donnie", 21)).toEqual([["blue", "Donnie", 20]]);
  hands.more.left.lastHeld = "different";
  hands.more.left.letGoAt = 22;
  observe(22);
  expect(hit(b, "Sal", 23)).toEqual([["blue", "Sal", 20]]);
  expect(hit(b, "Donnie", 24)).toEqual([]);
});

it("regripping the striker cancels it but not the other die in flight", () => {
  const { a, b, hit, lift, observe } = setup();
  observe();
  expect(lift(b, "right")).toBeNull();
  observe(21);
  expect(hit(b)).toEqual([]);
  expect(hit(a)).toEqual([["amber", "Donnie", 20]]);
});

it.each(["unheld", "loss", "other order", "missing pair", "wrong tick", "primary stopped",
  "mate stopped", "away", "path", "reheld", "stale", "future", "expired"])("rejects %s", why => {
  const { a, b, hands, hit, observe } = setup();
  let tick = 23;
  switch (why) {
    case "unheld": hands.more.left.lastHeld = null; break;
    case "loss": hands.left.tracked = false; break;
    case "other order": b.data.pair = "another"; break;
    case "missing pair": delete a.data.pair; delete b.data.pair; break;
    case "wrong tick": b.data.throwTick = 19; break;
    case "primary stopped": delete a.data.thrown; break;
    case "mate stopped": delete b.data.thrown; break;
    case "away": b.where = "away"; break;
    case "path": b.data.path = true; break;
    case "reheld": a.heldBy = "right"; a.where = "hand"; break;
    case "stale": hands.more.left.letGoAt = 19; break;
    case "future": tick = 19; break;
    case "expired": tick = 21 + FLIGHT_SECONDS * config.clock.tickHz; break;
  }
  if (tick >= 20) observe();
  expect(hit(b, "Sal", tick)).toEqual([]);
  if (["unheld", "loss", "primary stopped", "reheld", "stale", "future", "expired"].includes(why))
    expect(hit(a, "Vince", tick)).toEqual([]);
});
