import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Pose } from "../../src/core/world";
import { sayTaken, stepBroken } from "../../src/scenes/table/acts";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing, stepFreeThings } from "../../src/scenes/table/things";
import { createBuyingState, readLooseFromWorld } from "../../src/shop/buying";
import { standingOrders } from "../../src/shop/cap";

const clock = clockNumbers(), id = "bought.1";
const away: Pose = { p: [0, 1.3, .7], q: [0, 0, 0, 1] };
const watching: Pose = { p: away.p, q: [0, 1, 0, 0] };

// Delivered receipt fixture. Real table grip, release, landing and sleep.
function drop(picked = true, kind = "camera") {
  const w = emptyWorld(config, 1987), input = stillInputs(500, config);
  w.game.view = { stage: "none", handNumber: 1 } as never;
  input.head = w.hands.head = away;
  w.shop.bought.push({ uid: id, item: kind, tick: 5 });
  const t = makeThing(w.things, kind, [.4, .6, 1.25], {
    id, owner: "You", where: "air", data: { bought: id, item: kind, orderN: 0, orderOf: 1 },
  });
  if (picked) {
    expect(hold(w.things, id, "right", { p: [...t.p], q: [...t.q] })).toBe(true);
    sayTaken(w.things, id, 10);
    release(w.things, id, [0, 0, 0], [0, 0, 0], undefined, 12);
  } else {
    t.asleep = false;
    sayTaken(w.things, id, 10); // A notification without a grip is not a pickup.
  }
  for (let tick = 12; tick < 500 && !t.asleep; tick++) stepFreeThings(w.things, clock, tick);
  expect([t.where, t.asleep, t.heldBy, t.data.lastLandOn]).toEqual(["floor", true, null, "floor"]);
  expect(t.data.lastLandTick).toBeGreaterThan(12);
  const step = () => stepBroken(w, input.head, 500, clock, 70, input.hands);
  return { w, input, t, step };
}

it("clears just the discarded camera and its loose slot; keeps the receipt and developed photo", () => {
  const { w, t, step } = drop();
  const buying = createBuyingState();
  buying.looseItems.push({ uid: id, itemId: "camera", spawnedAtTick: 5, inView: false,
    onTable: false, confiscatedByVince: false, broken: false, flags: {} });
  const paper = makeThing(w.things, "print", [0, .8, 0], { id: "made.1", data: { from: id } });
  w.shop.flashTick = 11;
  w.shop.prints.push({ id: paper.id, tick: 11, developedAt: 251, subject: null });
  const before = structuredClone({ shop: w.shop, paper, events: w.things.happened });
  expect(standingOrders(w.things.list, away).map(o => o.uid)).toEqual([id]);
  step(); step();
  readLooseFromWorld(buying, w.things.list, away);
  expect({ shop: w.shop, paper, events: w.things.happened }).toEqual(before);
  expect([t.where, buying.looseItems.length, standingOrders(w.things.list, away).length]).toEqual(["away", 0, 0]);
});

it("never clears a missed floor delivery or a dropped boombox", () => {
  for (const row of [drop(false), drop(true, "boombox")]) {
    row.step();
    expect(row.t.where).toBe("floor");
  }
});

const keep: Record<string, (r: ReturnType<typeof drop>) => void> = {
  "in play": ({ w }) => { w.game.view = { stage: "turn", handNumber: 1 } as never; },
  "before first hand": ({ w }) => { w.game.view = { stage: "none", handNumber: 0 } as never; },
  "night over": ({ w }) => { w.game.over = true; },
  "input sees it": ({ input }) => { input.head = watching; },
  "hand view sees it": ({ w }) => { w.hands.head = watching; },
  "missing eye": ({ input }) => { input.head = undefined as never; },
  "no receipt": ({ w }) => { w.shop.bought.length = 0; },
  "wrong purchase": ({ w }) => { w.shop.bought[0].item = "ball"; },
  "late receipt": ({ w }) => { w.shop.bought[0].tick = 11; },
  "in hand": ({ t }) => { t.heldBy = "right"; t.where = "hand"; },
  "regrip after landing": ({ w, t }) => {
    t.heldBy = "left"; t.where = "hand"; sayTaken(w.things, id, 499); t.heldBy = null; t.where = "floor";
  },
  "on felt": ({ t }) => { t.where = "table"; },
  "awake": ({ t }) => { t.asleep = false; },
  "rolling": ({ t }) => { t.w[0] = .1; },
  "queued pickup": ({ input }) => { input.hands.left.pendingPickup = id; },
  "input grip": ({ input }) => { input.hands.right.holds = id; },
  "world grip": ({ w }) => { w.hands.left.holds = id; },
  "script": ({ t }) => { t.data.scripted = true; },
  "on a path": ({ t }) => { t.data.path = true; },
  "Vince": ({ w }) => { w.shop.taken = [id]; },
  "return": ({ w }) => { Object.assign(w.shop, { back: [{ id }] }); },
  "pending print": ({ w }) => { w.shop.made.push({ id: "made.1", kind: "print", count: 1, from: id }); },
  "lens or paper out": ({ w }) => { Object.assign(w.shop, { printOut: [{ from: id, since: 480, outTick: 525 }] }); },
  "recharging": ({ w }) => { w.shop.flashTick = 490; },
  "developing": ({ w }) => { w.shop.prints.push({ id: "made.1", tick: 300, developedAt: 540, subject: null }); },
};
it.each(Object.keys(keep))("leaves a protected camera untouched: %s", reason => {
  const r = drop();
  keep[reason](r);
  const before = structuredClone(r.t);
  r.step();
  expect(r.t).toEqual(before);
});
