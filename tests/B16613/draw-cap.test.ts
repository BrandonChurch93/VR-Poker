import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Thing } from "../../src/core/world";
import { serveOrder, stepBought } from "../../src/scenes/table/bought";
import { makeThing } from "../../src/scenes/table/things";
import { standingOrders } from "../../src/shop/cap";
import { createShopEngine } from "../../src/shop/engine";
import { headSees } from "../../src/shop/loose";
import { placeRocketInList, rocketPoseAt, type ShopRocket } from "../../src/shop/rocket";
import { drawnThings, MAX_DRAWN_THINGS } from "../../src/shop/things";

const ids = (list: Thing[]) => list.map(t => t.id);

// Real purchase ledger, named pulls, table creation and serve paths. Supply the
// resting positions and the two grips; no simulation of hand tracking or gravity.
const crowded = () => {
  const e = createShopEngine();
  const w = emptyWorld(config, 1987);
  const clock = clockNumbers(config);
  const head = w.hands.head;
  head.p = [0, 1.1, .9];
  head.q = [0, 0, 0, 1];
  for (let i = 0; i < 4; i++) {
    e.buyDirect("firecrackers");
    e.advanceTicks(10 * clock.tickHz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  expect(w.shop.bought).toHaveLength(4);
  const parents = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "firecrackers",
    [(i - 1.5) * .15, .76, .28], { id: uid, where: "table", data: { bought: uid } }));
  e.readWorld(w);
  for (const t of parents) {
    for (let i = 0; i < 11; i++) {
      e.useItem({ item: "firecrackers", kind: "pull_single" }, { uid: t.id, kind: "firecrackers" });
      e.advanceTicks(1);
      w.tick = e.tick;
      e.syncWorld(w);
      stepBought(w, w.tick, clock);
    }
  }
  const all = w.things.list;
  const singles = all.filter(t => t.kind === "firecracker");
  expect(singles).toHaveLength(44);
  singles.forEach((t, i) => {
    t.where = "table";
    t.asleep = true;
    t.p = [(i % 11 - 10) * .04, .76, .04 + Math.floor(i / 11) * .05];
    expect(headSees(head, t.p) && e.hasLooseCracker(t.id)).toBe(true);
  });
  e.readWorld(w);
  e.advanceTicks(1);
  w.tick = e.tick;
  e.readWorld(w);
  expect(MAX_DRAWN_THINGS).toBe(48);
  expect(ids(drawnThings(all))).toEqual(ids([...parents, ...singles]));
  const served = (item: "lighter" | "ball") => {
    e.buyDirect(item);
    e.advanceTicks(10 * clock.tickHz);
    const order = e.buying.purchaseHistory.at(-1)!;
    expect(order.itemId).toBe(item);
    return serveOrder(w.things, order.uid, item, e.tick, e.tick, clock)[0]!;
  };
  const a = served("lighter");
  expect(a.data.path).toBe(true);
  a.data.path = false;
  a.where = "table";
  a.asleep = true;
  a.p = [.35, .76, .22];
  const b = served("ball");
  expect(e.buying.purchaseHistory.map(h => h.priceDollars)).toEqual([20, 20, 20, 20, 10, 10]);
  expect(standingOrders(all, head)).toHaveLength(6);
  return { all, parents, singles, a, b };
};

it("keeps a paid lighter and a new slide after 44 visible singles, then resumes ordinary table order", () => {
  const { all, parents, singles, a, b } = crowded();
  expect([a.where, b.data.path]).toEqual(["table", true]);
  const before = JSON.stringify(all);
  const list = drawnThings(all);
  console.log("paid paths", a.id, b.id, "selected", ids(list));
  expect(ids(list)).toEqual(ids([...parents, ...singles.slice(0, 42), a, b]));
  expect(new Set(ids(list)).size).toBe(48);
  expect(JSON.stringify(all)).toBe(before);
  singles[0]!.where = singles[1]!.where = "away";
  expect(ids(drawnThings(all))).toEqual(ids([...parents, ...singles.slice(2), a, b]));
});

it.each(["left", "right"] as const)("keeps both grips with the first purchase in the %s hand", side => {
  const { all, a, b } = crowded();
  a.heldBy = side;
  b.heldBy = side === "left" ? "right" : "left";
  a.where = b.where = "hand";
  a.data.path = b.data.path = false;
  const list = drawnThings(all);
  expect(ids(list).slice(-2)).toEqual([a.id, b.id]);
  expect(new Set(ids(list)).size).toBe(48);
});

it("a photo, a flight and a gripped coin outrank loose change even after slot 48", () => {
  const w = emptyWorld(config, 1987);
  const made = (id: string, kind: string) => makeThing(w.things, kind, [0, .76, .12],
    { id, where: "table", data: { made: id } });
  const coins = Array.from({ length: 48 }, (_, i) => made("made." + (i + 1), "quarter"));
  const print = made("made.49", "print");
  const flying = made("made.50", "firecracker");
  flying.where = "air";
  flying.asleep = false;
  const held = made("made.51", "quarter");
  held.heldBy = "right";
  held.where = "hand";
  expect(ids(drawnThings(w.things.list))).toEqual(ids([...coins.slice(0, 45), print, flying, held]));
});

it("an away rocket takes a loose slot rather than the last grip, with its correct pose exactly once", () => {
  const { all, a, b } = crowded();
  a.heldBy = "left";
  b.heldBy = "right";
  a.where = b.where = "hand";
  a.data.path = b.data.path = false;
  const rocket: ShopRocket = { thing: "bought.7", since: 100, until: 280,
    from: { p: [.2, .9, .14], q: [0, 0, 0, 1] } };
  const row: Thing = { ...b, id: rocket.thing, kind: "bottle_rocket", where: "away", heldBy: null,
    data: { bought: rocket.thing } };
  const room = [...all.slice(2), row];
  const list = drawnThings(room);
  expect(list.at(-1)).toBe(b);
  expect(placeRocketInList(list, rocket, 130, room)).toBe(true);
  expect(list.filter(t => t.id === row.id).map(t => t.p)).toEqual([rocketPoseAt(rocket, 130).p]);
  expect(new Set(ids(list)).size).toBe(48);
  expect(list).toContain(a);
  expect(list).toContain(b);
  expect(row.where).toBe("away");
});
