// Controlled reader tests, not 14 live claims. B15113/camera.test.ts alone
// is the end-to-end controller pair. Same grip/release helpers as B14865.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type HandSide, type ThingHappening, type Vec3 } from "../../src/core/world";
import { sayTaken } from "../../src/scenes/table/acts";
import { HAND, hold, release } from "../../src/scenes/table/queries";
import { BOUGHT } from "../../src/scenes/table/kinds";
import { makeThing } from "../../src/scenes/table/things";
import { FLIGHT_SECONDS, throwsHeard, trackCrackerFlights } from "../../src/shop/hears";

const hz = config.clock.tickHz;
const items = ["lighter","whiskey_bottle","beer","peanuts","quarters","camera","boombox",
  "hairspray","flare","firecrackers","bottle_rocket","extinguisher","clippers","tonic"];

function setup(item: string, paid = true) {
  const w = emptyWorld(config, config.seed);
  const flights = new Map<string, number>(), heard = new Set<string>();
  const id = paid ? "bought.1" : "house";
  const t = makeThing(w.things, BOUGHT[item].kind, [0, 1, .3], {
    id, owner: "You", data: paid ? { bought:id, item, orderN:0, orderOf:1 } : {},
  });
  if (paid) w.shop.bought.push({ uid:id, item, tick:2 });
  const hit = (on = "Sal", what: "landed" | "hit" = "hit"): ThingHappening =>
    ({ what, id, on, speed:2, at:[...t.p] });
  function take(tick: number, side: HandSide = "left") {
    w.hands[side].tracked = true;
    w.hands[side].holds = id;
    w.hands.more[side].grabbedAt = tick;
    expect(hold(w.things,id,side,{ p:[...t.p], q:[0,0,0,1] })).toBe(true);
    sayTaken(w.things,id,tick);
  }
  function toss(tick: number, side: HandSide = "left", v: Vec3 = [0,-1,-4]) {
    release(w.things,id,v,[0,0,0],[],tick);
    w.hands[side].holds = null;
    Object.assign(w.hands.more[side], { letGoAt:tick, lastHeld:id, v });
    w.things.handWas[side].moved = Array.from({ length:HAND.throwTicks }, () => v);
    expect(t.where).toBe("air");
  }
  function step(tick:number, ...rows:ThingHappening[]) {
    w.tick = tick;
    w.things.happened = rows;
    trackCrackerFlights(w,tick,hz,flights);
    return throwsHeard(w,tick,hz,heard,flights);
  }
  take(8);
  return { w, t, flights, take, toss, step, hit };
}

it.each(items)("%s: bank, later release and first man only; no item use", item => {
  const { w,t,step,toss,hit } = setup(item);
  step(8); toss(9); step(9);
  Object.assign(w.hands.more.left, { lastHeld:"other", letGoAt:10 });
  t.where = "table";
  expect(step(10,hit("rail","landed"))).toEqual([]);
  t.where = "air";
  expect(step(11,hit(),hit("Vince"),hit())).toEqual([
    { thing:t.id, letGoAt:9, man:"Sal", act:{ hand:{ kind:"throw_other", man:"Sal" } } }
  ]);
  expect(step(12,hit("Donnie"))).toEqual([]);
});

it.each(items)("%s: regrip cancels, new launch then expires even with stale lastHeld", item => {
  const { take,step,toss,hit } = setup(item);
  step(8); toss(9); step(9);
  take(10,"right"); expect(step(10,hit())).toEqual([]);
  toss(11,"right"); step(11);
  expect(step(12+FLIGHT_SECONDS*hz,hit())).toEqual([]);
  take(200); step(200); toss(201);
  expect(step(201,hit())).toMatchObject([{letGoAt:201}]);
});

it.each(items)("%s: no receipt for untracked release, zero-speed drop or mismatched sale", item => {
  for (const why of ["lost","drop","wrong order"]) {
    const { w, step, toss, hit } = setup(item);
    if (why === "wrong order") w.shop.bought[0].uid = "bought.2";
    step(8); toss(9,"left",why === "drop" ? [0,0,0] : [0,1,-4]);
    if (why === "lost") w.hands.left.tracked = false;
    step(9);
    expect(step(10,hit()),why).toEqual([]);
  }
});

it.each(["lighter","whiskey_bottle","peanuts"])("%s: room props retain the single-release lookup", item => {
  const { flights, step, toss, hit } = setup(item,false);
  step(8); toss(9); step(9);
  expect(flights.size).toBe(0);
  expect(step(10,hit())).toMatchObject([{letGoAt:9}]);
});
