// Controlled reader observations only. live.test.ts covers real inventory,
// hands, collisions, the shop and the return without writing world state.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type HandSide, type ThingHappening, type Vec3 } from "../../src/core/world";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { FLIGHT_SECONDS, throwsHeard, trackCrackerFlights } from "../../src/shop/hears";

function fixture() {
  const w = emptyWorld(config, 1987), hz = config.clock.tickHz;
  const flights = new Map<string, number>(), heard = new Set<string>();
  const uid = "bought.1";
  w.shop.bought.push({ uid, item: "peanuts", tick: 2 });
  const bowl = makeThing(w.things, "peanut_bowl", [.2,.77,.1], { id: uid, data: { bought: uid } });
  const nut = makeThing(w.things, "peanut", [.2,1,.3], { owner: "You", data: { from: uid, madeAt: 4 } });
  const row = (on = "Donnie", what: "hit" | "landed" = "hit"): ThingHappening =>
    ({ what, id: nut.id, on, speed: 2, at: [...nut.p] });
  function step(tick: number, ...rows: ThingHappening[]) {
    w.tick = tick;
    w.things.happened = rows;
    trackCrackerFlights(w, tick, hz, flights);
    return throwsHeard(w, tick, hz, heard, flights);
  }
  function take(tick: number, side: HandSide = "left") {
    expect(hold(w.things, nut.id, side, { p: [...nut.p], q: [0,0,0,1] })).toBe(true);
    w.hands[side].tracked = true;
    w.hands[side].holds = nut.id;
    w.hands.more[side].grabbedAt = tick;
    expect(step(tick)).toEqual([]);
  }
  function toss(tick: number, side: HandSide = "left", v: Vec3 = [1,2,-1]) {
    release(w.things, nut.id, v, [0,0,0], [], tick);
    w.hands[side].holds = null;
    Object.assign(w.hands.more[side], { letGoAt: tick, lastHeld: nut.id, v });
    w.things.handWas[side].moved = [v,v,v,v];
    expect(step(tick)).toEqual([]);
  }
  return { w, flights, bowl, nut, row, step, take, toss };
}

it.each(["missing sale", "wrong sale", "late sale", "wrong bowl", "wrong uid", "missing source", "later withdrawal",
  "missing grip", "tracking lost", "wrong side", "wrong grip", "still", "landed", "expired", "reset", "returned"])(
  "no throw from a stale or unproved paid release: %s", mode => {
    const { w, bowl, nut, row, step, take, toss, flights } = fixture();
    if (mode === "missing sale") w.shop.bought.length = 0;
    if (mode === "wrong sale") w.shop.bought[0].item = "beer";
    if (mode === "late sale") w.shop.bought[0].tick = 5;
    if (mode === "wrong bowl") bowl.kind = "glass";
    if (mode === "wrong uid") bowl.data.bought = "bought.2";
    if (mode === "missing source") nut.data.from = "bought.2";
    if (mode === "later withdrawal") nut.data.madeAt = 10;
    take(8);
    if (mode === "missing grip") flights.clear();
    if (mode === "tracking lost") w.hands.left.tracked = false;
    if (mode === "wrong grip") w.hands.more.left.grabbedAt = 9;
    if (mode === "wrong side") {
      w.hands.left.holds = null;
      w.hands.right.tracked = true;
      w.hands.more.right.grabbedAt = 8;
    }
    toss(9, mode === "wrong side" ? "right" : "left", mode === "still" ? [0,0,0] : undefined);
    if (mode === "landed") expect(step(10, row("felt", "landed"))).toEqual([]);
    if (mode === "returned") {
      nut.owner = "Donnie"; nut.where = "man"; step(10);
      nut.owner = null; nut.where = "air";
    }
    if (mode === "reset") flights.clear();
    const end = 9 + FLIGHT_SECONDS * config.clock.tickHz + 1;
    expect(step(mode === "expired" ? end : 11, row())).toEqual([]);
    expect(step(end, row())).toEqual([]);
    expect(flights.size).toBe(0);
  });

it("a regrip cancels the first flight; only a new moving release can count, once", () => {
  const { w, nut, row, step, take, toss } = fixture();
  take(8); toss(9);
  take(10, "right");
  expect(step(11, row())).toEqual([]);
  toss(12, "right", [0,0,0]);
  expect(step(13, row())).toEqual([]);
  take(14); toss(15);
  Object.assign(w.hands.more.left, { lastHeld: "lighter", letGoAt: 16 });
  expect(step(17, row(), row("Sal"))).toEqual([{ thing: nut.id, letGoAt: 15, man: "Donnie",
    act: { hand: { kind: "throw_peanut", man: "Donnie", atHit: true } } }]);
  expect(step(18, row("Vince"))).toEqual([]);
  nut.owner = null;
  expect(step(19, row())).toEqual([]);
  take(20); toss(21);
  expect(step(22, row())).toMatchObject([{ thing: nut.id, letGoAt: 21 }]);
});
