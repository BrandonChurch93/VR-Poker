// Grip and release use the table's own functions. Only the bank shot below
// steps collisions; the other cases isolate the reader with controlled rows.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type HandSide, type Thing, type ThingHappening, type Vec3 } from "../../src/core/world";
import { sayTaken } from "../../src/scenes/table/acts";
import { stepBought } from "../../src/scenes/table/bought";
import { HAND, hold, release } from "../../src/scenes/table/queries";
import { makeThing, stepFreeThings } from "../../src/scenes/table/things";
import { FLIGHT_SECONDS, throwsHeard, trackCrackerFlights } from "../../src/shop/hears";

const clock = clockNumbers(), hz = clock.tickHz;
const hit = (t: Thing, on = "Sal", what: "landed" | "hit" = "hit"): ThingHappening =>
  ({ what, id: t.id, on, speed: 2, at: [...t.p] });

function setup() {
  const w = emptyWorld(config, config.seed);
  const flights = new Map<string, number>(), heard = new Set<string>();
  const piece = (id: string, kind = "ball") => makeThing(w.things, kind, [0, 1, .3], {
    id, owner: "You", data: { bought: id },
  });
  function take(t: Thing, tick: number, side: HandSide = "left") {
    w.hands[side].tracked = true;
    w.hands[side].holds = t.id;
    w.hands.more[side].grabbedAt = tick;
    expect(hold(w.things, t.id, side, { p: [...t.p], q: [0,0,0,1] })).toBe(true);
    sayTaken(w.things, t.id, tick);
    expect(t.data.takenTick).toBe(t.kind === "dart" ? tick : undefined);
  }
  function toss(t: Thing, tick: number, side: HandSide = "left", v: Vec3 = [0,-1,-4]) {
    release(w.things, t.id, v, [0,0,0], [], tick);
    w.hands[side].holds = null;
    const m = w.hands.more[side];
    m.letGoAt = tick;
    m.lastHeld = t.id;
    m.v = v;
    w.things.handWas[side].moved = Array.from({ length: HAND.throwTicks }, () => v);
    expect(t.where).toBe("air");
  }
  function step(tick: number, ...rows: ThingHappening[]) {
    w.tick = tick;
    w.things.happened = rows;
    trackCrackerFlights(w, tick, hz, flights);
    return throwsHeard(w, tick, hz, heard, flights);
  }
  const a = piece("bought.1");
  take(a, 8);
  return { w, flights, heard, piece, a, take, toss, step };
}

it.each(["ball", "dart"])("a later %s and a banked ball can each hit once on the same tick", kind => {
  const { a, piece, take, toss, step, flights } = setup(), b = piece("bought.2", kind);
  step(8); toss(a, 9); step(9);
  take(b, 10); a.where = "table";
  expect(step(10, hit(a, "felt", "landed"))).toEqual([]);
  a.where = "air"; toss(b, 11);
  expect(step(11, hit(a, "wall"), hit(b, "Vince"), hit(a), hit(a, "Donnie"))).toEqual([
    { thing: b.id, letGoAt: 11, man: "Vince", act: { use: { item: kind === "dart" ? "darts" : "ball", kind: "throw_at_man", man: "Vince" } } },
    { thing: a.id, letGoAt: 9, man: "Sal", act: { use: { item: "ball", kind: "throw_at_man", man: "Sal" } } },
  ]);
  expect(step(11, hit(b), hit(a))).toEqual([]);
  expect(step(12, hit(a), hit(b))).toEqual([]);
  expect(flights.size).toBe(0);
});

it("a real table bounce before Sal does not spend the throw", () => {
  const { w, a, toss, step } = setup();
  step(8); toss(a, 9);
  const contacts: string[] = [], answers: unknown[] = [];
  for (let tick = 9; tick < 40; tick++) {
    w.things.happened = [];
    stepFreeThings(w.things, clock, tick);
    contacts.push(...w.things.happened.map(r => r.on));
    answers.push(...step(tick, ...w.things.happened));
  }
  expect(contacts).toContain("felt");
  expect(contacts.indexOf("Sal")).toBeGreaterThan(contacts.indexOf("felt"));
  expect(answers).toEqual([{ thing: a.id, letGoAt: 9, man: "Sal", act: { use: { item: "ball", kind: "throw_at_man", man: "Sal" } } }]);
});

it("simultaneous left and right grips, independent replies and exact expiry", () => {
  const { a, piece, take, toss, step } = setup(), b = piece("bought.2");
  take(b, 8, "right"); step(8);
  toss(a, 9); toss(b, 9, "right"); step(9);
  expect(step(10, hit(b, "Donnie"))).toMatchObject([{ thing: b.id, letGoAt: 9, man: "Donnie" }]);
  expect(step(9 + FLIGHT_SECONDS * hz, hit(a))).toMatchObject([{ thing: a.id, letGoAt: 9, man: "Sal" }]);
});

it("a tracked still drop under gravity is not a throw, even if nudged into a man", () => {
  const { w, a, toss, step } = setup();
  step(8); toss(a, 9, "left", [0,0,0]);
  stepFreeThings(w.things, clock, 9);
  expect(a.v[1]).toBeLessThan(0);
  step(9);
  expect(step(12, hit(a))).toEqual([]);
});

it("a soft physical release remains a throw even with a still final sample", () => {
  const { w, a, toss, step } = setup();
  step(8); toss(a, 9, "left", [0,0,-.2]);
  w.hands.more.left.v = [0,0,0];
  w.things.handWas.left.moved = [[0,0,-.8], [0,0,0], [0,0,0], [0,0,0]];
  step(9);
  expect(step(12, hit(a))).toMatchObject([{ thing: a.id, letGoAt: 9, man: "Sal" }]);
});

it("a returned ball is not a second player throw, even though the table assigns it back to You", () => {
  const { w, a, toss, step } = setup();
  step(8); toss(a, 9); step(9);
  expect(step(11, hit(a, "Vince"))).toMatchObject([{ thing: a.id, letGoAt: 9, man: "Vince" }]);
  w.shop.usedUp = [a.id];
  stepBought(w, 12, clock); step(12);
  expect(a.where).toBe("away");
  delete w.shop.usedUp;
  Object.assign(w.shop, { back: [{ id: a.id, p: [-.4,1,0], v: [1,1,0] }] });
  stepBought(w, 40, clock);
  expect([a.owner, a.where, w.hands.more.left.lastHeld]).toEqual(["You", "air", a.id]);
  expect(step(40, hit(a, "Donnie"), hit(a, "Sal"))).toEqual([]);
});

it.each(["missing grip", "wrong side", "pickup changed", "uid changed", "untracked", "tracking jump",
  "recovery", "correction", "sent", "no release", "held elsewhere", "stale release"])
("rejects an unproven launch: %s", fault => {
  const { w, a, toss, step } = setup(), m = w.hands.more.left;
  if (fault !== "missing grip") step(8);
  if (fault !== "no release") toss(a, 9);
  switch (fault) {
    case "wrong side":
      m.lastHeld = null;
      w.hands.right.tracked = true;
      Object.assign(w.hands.more.right, { grabbedAt: 8, letGoAt: 9, lastHeld: a.id });
      break;
    case "pickup changed": m.grabbedAt--; break;
    case "uid changed": a.data.bought = "replacement"; break;
    case "untracked": w.hands.left.tracked = false; break;
    case "tracking jump": delete w.things.handWas.left.moved; m.v = [HAND.jumpSpeed + 1,0,0]; break;
    case "recovery": m.recovering = true; break;
    case "correction": m.recoveryStep = true; break;
    case "sent": m.sentTo = { id: a.id, tick: 9, at: [0,0] }; break;
    case "held elsewhere": w.hands.right.holds = a.id; break;
    case "stale release": m.letGoAt--; break;
  }
  expect(step(9, hit(a))).toEqual([]);
  expect(step(10, hit(a))).toEqual([]);
});

it.each(["away", "path", "rest", "asleep", "owner", "reset", "expired"])
("a cancelled flight cannot restart from lastHeld: %s", fault => {
  const { a, toss, step, flights } = setup();
  step(8); toss(a, 9); step(9);
  switch (fault) {
    case "away": a.where = "away"; break;
    case "path": a.data.path = true; break;
    case "rest": a.where = "table"; a.data.rest = 1; break;
    case "asleep": a.asleep = true; break;
    case "owner": a.owner = "Sal"; break;
    case "reset": flights.clear(); break;
  }
  step(10);
  a.where = "air"; a.owner = "You"; a.data.path = false; a.asleep = false; a.data.rest = 0;
  expect(step(fault === "expired" ? 10 + FLIGHT_SECONDS * hz : 11, hit(a))).toEqual([]);
  expect(flights.size).toBe(0);
});

it("regripping with the other hand cancels the first launch; only the new release counts", () => {
  const { a, take, toss, step } = setup();
  step(8); toss(a, 9); step(9);
  take(a, 10, "right");
  expect(step(10, hit(a))).toEqual([]);
  toss(a, 11, "right");
  expect(step(11, hit(a))).toMatchObject([{ thing: a.id, letGoAt: 11, man: "Sal" }]);
});

it("does not give ordinary room items a paid flight", () => {
  const { w, a, take, toss, step, piece, flights } = setup(), other = piece("room", "glass");
  delete other.data.bought;
  toss(a, 9); step(9);
  take(other, 10); step(10); toss(other, 11); step(11);
  expect(flights.size).toBe(0);
  w.hands.more.left.lastHeld = a.id;
  expect(step(12, hit(other))).toEqual([]);
});
