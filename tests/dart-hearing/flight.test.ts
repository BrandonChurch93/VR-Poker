// Real hold, pickup stamp and release; controlled contact rows. The fixed
// controller receipts cover the complete table flight and answer schedule.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Thing, type ThingHappening } from "../../src/core/world";
import { sayTaken } from "../../src/scenes/table/acts";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { FLIGHT_SECONDS, throwsHeard, trackCrackerFlights } from "../../src/shop/hears";

const hz = config.clock.tickHz;
function setup() {
  const w = emptyWorld(config, 1987), h = w.hands.left, m = w.hands.more.left;
  const piece = (id: string) => makeThing(w.things, "dart", [0, 1, .3], {
    id, owner: "You", data: { bought: "order" },
  });
  const a = piece("first"), b = piece("second");
  const flights = new Map<string, number>(), heard = new Set<string>();
  function take(t: Thing, tick: number) {
    h.tracked = true;
    h.holds = t.id;
    m.grabbedAt = tick;
    expect(hold(w.things, t.id, "left", { p: [...t.p], q: [0,0,0,1] })).toBe(true);
    sayTaken(w.things, t.id, tick);
    expect(t.data.takenTick).toBe(tick);
  }
  function toss(t: Thing, tick: number) {
    release(w.things, t.id, [1, 1, -2], [0,0,0], [], tick);
    h.holds = null;
    m.lastHeld = t.id;
    m.letGoAt = tick;
    expect(t.where).toBe("air");
  }
  const hit = (t: Thing, on = "Sal", what: "hit" | "landed" = "hit"): ThingHappening =>
    ({ what, id: t.id, on, speed: 2, at: [...t.p] });
  function step(tick: number, ...rows: ThingHappening[]) {
    w.tick = tick;
    w.things.happened = rows;
    trackCrackerFlights(w, tick, hz, flights);
    return throwsHeard(w, tick, hz, heard, flights).map(r => [r.thing, r.letGoAt, r.man]);
  }
  take(a, 8);
  return { w, h, m, a, b, flights, take, toss, hit, step };
}

it("hears an immediate impact only once, even with repeated reads", () => {
  const { a, toss, hit, step } = setup();
  step(9); toss(a, 10);
  expect(step(10, hit(a), hit(a))).toEqual([[a.id, 10, "Sal"]]);
  expect(step(10, hit(a))).toEqual([]);
  expect(step(11, hit(a, "Donnie"))).toEqual([]);
});

it("a second grip need not be empty at first impact; each dart retains its own launch", () => {
  const { a, b, take, toss, hit, step } = setup();
  step(9); toss(a, 10); step(10);
  take(b, 11);
  expect(step(11, hit(a))).toEqual([[a.id, 10, "Sal"]]);
  toss(b, 12);
  expect(step(12, hit(b, "Vince"))).toEqual([[b.id, 12, "Vince"]]);
});

it.each(["no prior grip", "wrong pickup", "loss", "recovering", "correction", "sent", "handoff",
  "replacement", "stale", "untracked grip", "no release"])("does not launch: %s", reason => {
  const { w, a, b, h, m, toss, hit, step } = setup();
  if (reason === "untracked grip") h.tracked = false;
  if (reason !== "no prior grip") step(9);
  h.tracked = true;
  if (reason !== "no release") toss(a, 10);
  switch (reason) {
    case "wrong pickup": m.grabbedAt--; break;
    case "loss": h.tracked = false; break;
    case "recovering": m.recovering = true; break;
    case "correction": m.recoveryStep = true; break;
    case "sent": m.sentTo = { id: a.id, at: [0,0], tick: 10 }; break;
    case "handoff": w.hands.right.holds = a.id; break;
    case "replacement": h.holds = b.id; break;
    case "stale": m.letGoAt--; break;
  }
  expect(step(10, hit(a))).toEqual([]);
  expect(step(11, hit(a))).toEqual([]);
});

it.each(["regrip", "rest", "floor", "away", "path", "wall", "land", "reset", "expired"])
("cancels the old flight: %s", reason => {
  const { a, take, toss, hit, step, flights } = setup();
  step(9); toss(a, 10); step(10);
  switch (reason) {
    case "regrip": take(a, 11); break;
    case "rest": a.asleep = true; break;
    case "floor": a.where = "floor"; break;
    case "away": a.where = "away"; break;
    case "path": a.data.path = true; break;
    case "reset": flights.clear(); break;
  }
  expect(step(11, ...reason === "wall" ? [hit(a, "wall")] :
    reason === "land" ? [hit(a, "felt", "landed")] : [])).toEqual([]);
  a.asleep = false;
  a.data.path = false;
  if (reason !== "regrip") a.where = "air";
  expect(step(reason === "expired" ? 11 + FLIGHT_SECONDS * hz : 12, hit(a))).toEqual([]);
});

it("a new release after regrip starts a different flight, including the exact expiry boundary", () => {
  const { a, take, toss, hit, step } = setup();
  step(9); toss(a, 10); step(10); take(a, 11); step(11); toss(a, 12); step(12);
  expect(step(12 + FLIGHT_SECONDS * hz, hit(a))).toEqual([[a.id, 12, "Sal"]]);
});
