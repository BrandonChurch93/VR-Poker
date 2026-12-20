import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Pose, type Thing } from "../../src/core/world";
import { sayTaken, stepBroken } from "../../src/scenes/table/acts";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { createBuyingState, readLooseFromWorld } from "../../src/shop/buying";
import { standingOrders } from "../../src/shop/cap";

const clock = clockNumbers();
const away: Pose = { p: [0, 1.2, .9], q: [0, 1, 0, 0] };
const visible: Pose = { p: away.p, q: [-.5, 0, 0, Math.sqrt(.75)] };
const invalid: Pose = { p: away.p, q: [0, 0, 0, 0] };

function room() {
  const w = emptyWorld(config, 1987), input = stillInputs(100, config);
  w.game.view = { stage: "none", handNumber: 1 } as never;
  w.hands.head = away;
  input.head = away;
  const buying = createBuyingState();
  function add(id: string, picked = true, kind = "lighter") {
    const bought = id.startsWith("bought.");
    const t = makeThing(w.things, kind, [0, .035, .18], {
      id, owner: "You", where: "floor", data: bought ? { bought: id, item: kind } : {},
    });
    if (bought) {
      w.shop.bought.push({ uid: id, item: kind, tick: 5 });
      buying.looseItems.push({ uid: id, itemId: "lighter", spawnedAtTick: 5,
        inView: false, onTable: false, confiscatedByVince: false, broken: false, flags: {} });
    }
    if (picked) {
      t.where = "hand"; t.heldBy = "left";
      sayTaken(w.things, id, 20);
      t.heldBy = null; t.where = "floor";
    }
    return t;
  }
  const step = () => stepBroken(w, input.head, 100, clock, 70, input.hands);
  return { w, input, buying, add, step };
}

it("retires just the picked-up paid lighter, releasing its capacity without changing other orders", () => {
  const { w, buying, add, step } = room();
  const stock = add("lighter"), fallen = add("bought.1"), delivery = add("bought.2", false);
  const held = add("bought.3"), spare = add("bought.4");
  stock.where = spare.where = "table";
  held.where = "hand"; held.heldBy = "right"; w.hands.right.holds = held.id;
  const history = structuredClone(w.shop.bought);
  expect([stock, fallen, delivery, held, spare].some(alwaysComesBack)).toBe(false);
  step();
  expect([stock.where, fallen.where, delivery.where, held.where, spare.where]).toEqual(["table", "away", "floor", "hand", "table"]);
  expect(w.hands.right.holds).toBe(held.id);
  readLooseFromWorld(buying, w.things.list, w.hands.head);
  const remaining = [delivery.id, held.id, spare.id];
  expect(buying.looseItems.map(l => l.uid)).toEqual(remaining);
  expect(standingOrders(w.things.list, w.hands.head).map(o => o.uid)).toEqual(remaining);
  expect(w.shop.bought).toEqual(history);
  expect(w.things.happened).toEqual([]);
});

it("requires a real gap and two valid views missing the whole lighter", () => {
  const { w, input, add, step } = room();
  const t = add("lighter");
  for (const view of [{ stage: "none", handNumber: 0 }, { stage: "ante", handNumber: 2 }]) {
    w.game.view = view as never; step(); expect(t.where).toBe("floor");
  }
  w.game.view = { stage: "none", handNumber: 1 } as never;
  stepBroken(w, undefined, 100, clock, 70);
  expect(t.where).toBe("floor");
  for (const eye of [visible, invalid, { p: [0, 1, NaN], q: away.q } as Pose]) {
    input.head = eye; w.hands.head = away; step(); expect(t.where).toBe("floor");
    input.head = away; w.hands.head = eye; step(); expect(t.where).toBe("floor");
  }
  // The centre is behind the head plane by 70 mm, but not the whole body plus margin.
  w.hands.head = input.head = { p: [0, 1, .25], q: away.q };
  stepBroken(w, input.head, 100, clock);
  expect(t.where).toBe("floor");
  w.hands.head = input.head = away; step(); expect(t.where).toBe("away");
});

it("leaves claims, moving things, active flames and other loose props alone", () => {
  const checks: Record<string, (r: ReturnType<typeof room>, t: Thing) => void> = {
    moving: (_, t) => { t.asleep = false; },
    held: (_, t) => { t.heldBy = "right"; },
    grip: ({ w }, t) => { w.hands.left.holds = t.id; },
    reach: ({ input }, t) => { input.hands.right.pendingPickup = t.id; },
    contact: ({ input }, t) => { input.hands.left.holds = t.id; },
    path: (_, t) => { t.data.path = true; },
    actor: (_, t) => { t.data.takeSince = 90; },
    claimed: ({ w }, t) => { w.shop.takeOff = { thing: t.id, since: 90 }; },
    lid: (_, t) => { t.data.open = true; },
    flame: ({ w }, t) => { w.shop.lighterLit = true; w.shop.lighterThing = t.id; },
    anonymous: ({ w }) => { w.shop.lighterLit = true; },
    jolt: (_, t) => { t.data.jolt = 98; },
    scripted: (_, t) => { t.data.scripted = true; },
    wrongOrder: (_, t) => { t.data.bought = "bought.2"; },
  };
  for (const [name, set] of Object.entries(checks)) {
    const r = room(), t = r.add("bought.1");
    set(r, t); r.step(); expect(t.where, name).toBe("floor");
  }
  const { add, step, w } = room();
  const protectedItems = ["die", "keys", "beer_bottle", "whiskey_bottle", "glass", "camera"].map(k => add(k, true, k));
  const lit = add("lighter"), old = add("bought.1");
  lit.where = "hand"; lit.heldBy = "left"; w.hands.left.holds = lit.id;
  w.shop.lighterThing = lit.id; w.shop.lighterLit = true;
  step();
  expect(old.where).toBe("away");
  expect(lit.where).toBe("hand");
  for (const t of protectedItems) expect(t.where, t.id).toBe("floor");
});
