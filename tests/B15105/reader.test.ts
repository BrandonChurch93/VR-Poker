// Isolated reader fixtures adapted from paid-flights-b14865. The live
// purchase, throw, intervening release and spill are in drink.test.ts.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type HandSide, type Thing, type ThingHappening, type Vec3 } from "../../src/core/world";
import { sayTaken } from "../../src/scenes/table/acts";
import { HAND, hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { FLIGHT_SECONDS, throwsHeard, trackCrackerFlights } from "../../src/shop/hears";

const hz = config.clock.tickHz;
const hit = (t: Thing, on = "Sal", what: "landed" | "hit" = "hit"): ThingHappening =>
  ({ what, id: t.id, on, speed: 2, at: [...t.p] });

function setup() {
  const w = emptyWorld(config, config.seed);
  const flights = new Map<string, number>(), heard = new Set<string>();
  const piece = (id: string, kind = "glass") => makeThing(w.things, kind, [0, 1, .3], {
    id, owner: "You", data: { bought: id, fill: 0 },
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



it("a dry bank shot credits the first man only, without wetting him", () => {
  const { a, step, toss, w } = setup();
  step(8); toss(a, 9); step(9);
  w.hands.more.left.lastHeld = "other";
  expect(step(10, hit(a,"rail","landed"), hit(a), hit(a, "Vince"))).toEqual([
    { thing: a.id, letGoAt: 9, man: "Sal", act: { hand: { kind: "throw_other", man: "Sal" } } }
  ]);
  expect(step(11, hit(a,"Donnie"))).toEqual([]);
});

it("a second grip invalidates the release even with stale lastHeld", () => {
  const { a, take, step, toss } = setup();
  step(8); toss(a,9); step(9);
  take(a,10,"right");
  expect(step(10,hit(a))).toEqual([]);
  toss(a,11,"right"); step(11);
  expect(step(12,hit(a))).toMatchObject([{letGoAt:11}]);
});

it("never resurrects an expired flight from lastHeld", () => {
  const { a, step, toss } = setup();
  step(8); toss(a,9); step(9);
  expect(step(10 + FLIGHT_SECONDS * hz, hit(a))).toEqual([]);
});
