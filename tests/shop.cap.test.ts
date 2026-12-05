// THE CAP ON BOUGHT THINGS (the lead's ruling B813; src/shop/cap.ts).
// At most 8 bought things in the room and at most 3 orders by the floor. Before a new order comes the oldest order
// the head does not see goes; never one the head sees; if none may go the new order waits under the table.
//
// The night here is the shop's own engine and the table's own serve (`stepBought`, `stepPaths`: the real places, the
// real ways), 3,000 orders one after another, with a head that looks at the table and turns away now and then.
// Held on every tick: never more than 8 bought things, never more than 3 orders by the floor, never a thing named
// to go while the head's view holds it, and no order's way over the boards crosses a thing, the chair or the side
// table. The boxes of what stands on the floor are this file's own, measured on the built room from above.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { BOUGHT, comesOutAt, footprintOf, gapBetween, hullOf, orderKind, setPictureT, shapeAt, type Flat } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { solids } from "../src/scenes/room/solids";
import { SHOP_CAP, SHOP_CAP_VIEW_DEGREES, capCall, standingOrders, type StandingOrder } from "../src/shop/cap";
import { SHOP_ITEMS, secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";
import { servePlanAt } from "../src/scenes/sal/built/serve";

const rect = (x0: number, x1: number, z0: number, z1: number): Flat[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const round = (r: number): Flat[] => Array.from({ length: 32 }, (_, i): Flat => [(r / Math.cos(Math.PI / 32)) * Math.cos((i / 32) * Math.PI * 2), (r / Math.cos(Math.PI / 32)) * Math.sin((i / 32) * Math.PI * 2)]);
/** What stands on the floor, as measured (rough tier, every shape lower than 0.5 m, on a 1 cm grid, Dec 5, 2026). */
const STANDS: Record<string, Flat[]> = {
  "the player's chair": rect(-0.22, 0.22, 0.68, 1.11),
  "the side table": rect(0.48, 0.91, 0.6, 1.02),
  "the crate": rect(-0.97, -0.43, 0.61, 1.02),
  "Donnie's legs and chair": rect(0.29, 1.07, -0.26, 0.26),
  "Vince's legs and chair": rect(-1.07, -0.26, -0.26, 0.26),
  "Sal's legs and chair": rect(-0.4, 0.4, -1.07, -0.26),
  "the table's leg": round(0.42),
  "the left wall": rect(-3, -1.27, -3, 3),
  "the wall behind the player": rect(-3, 3, 1.9, 3),
};
for (const s of solids) if ((s.kind === "big" || s.kind === "wall") && s.min[1] < 0.5) STANDS[`the room's ${s.id}`] = rect(s.min[0], s.max[0], s.min[2], s.max[2]);

const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";
/** The angle, in degrees, between straight ahead of the head and a point: this file's own reckoning, by the turn's matrix. */
const degreesOff = (head: { p: readonly number[]; q: readonly number[] }, at: readonly number[]): number => {
  const [x, y, z, w] = head.q;
  // the third column of the turn's matrix is where +z goes; straight ahead is -z
  const ahead = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const cos = (ahead[0] * d[0] + ahead[1] * d[1] + ahead[2] * d[2]) / (Math.hypot(...ahead) * Math.hypot(...d));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};
/** A head turned `yaw` about the upright axis (positive to the player's left) and then `pitch` up. */
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  // q = qYaw * qPitch
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};

const ORDERS = 3000;
/** The wait the lead asked to be shown (B851, 1). */
const WAIT = 600;
/** The stand-in head turns no faster than this in one tick (480 degrees a second at 60 ticks). */
const HEAD_DEGREES_A_TICK = 8;

/** A night of eight single things in a seeing head's view, for the tests of a wait (B851, 1; B870, 2). */
const nightOfEight = () => {
  const shop = createShopEngine({ wallet: { looseStacks: 4_000, rolls: 0, potDollars: 0 } });
  const w: World = emptyWorld(config, config.seed);
  setPictureT(w.things);
  const clock = clockNumbers();
  // A head from whose place every bought thing is in view: high behind the seat, looking down at the table and the boards.
  const seeing = { p: [0.1, 2.6, 2.4], q: headQ(0, -47.7) };
  // The same head turned right round: it sees none of them.
  const turned = { p: [0.1, 2.6, 2.4], q: headQ(180, 0) };
  const reachTicks = secondsToTicks(config.shop.reachUnderSeconds, config);
  const slideTicks = secondsToTicks(config.shop.slideAcrossSeconds, config);
  // Sal's shoulders for his own plan: any place does, the plan is asked only whether there is one.
  const salPlan = (tick: number): unknown => servePlanAt(w.shop.serve, w.things.list, tick, config, { L: [0.2, 1.1, -0.9], R: [-0.2, 1.1, -0.9] }, 0.1);
  let tick = 0;
  let heard = 0;
  let waits = false;
  const step = (head: { p: number[]; q: number[] }): void => {
    tick += 1;
    w.sound.events.length = 0;
    w.things.happened.length = 0;
    stepBought(w, tick, clock);
    stepPaths(w.things, tick);
    w.hands.head = head as World["hands"]["head"];
    shop.readWorld(w);
    waits = shop.step().serve.waits === true;
    heard = shop.syncWorld(w, heard);
    expect(w.things.list.filter(isBought).length, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
  };
  const idle = (): boolean => w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0;

  // Eight single things, one after another, the head seeing all of them: none waits, none goes.
  const eight: ShopItemId[] = ["lighter", "glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
  for (const item of eight) {
    expect(shop.buyDirect(item).order, item).not.toBeNull();
    let ran = 0;
    do { step(seeing); ran += 1; expect(waits, `${item} waits`).toBe(false); } while (!idle() && ran < 4000);
    expect(idle(), `${item} is served`).toBe(true);
  }
  for (let i = 0; i < 400; i++) step(seeing);
  const standing = w.things.list.filter(isBought);
  expect(standing).toHaveLength(8);
  for (const t of standing) expect(degreesOff(seeing, t.p), `${t.id} from straight ahead`).toBeLessThan(SHOP_CAP_VIEW_DEGREES - 10);
  for (const t of standing) expect(degreesOff(turned, t.p), `${t.id} from straight ahead of the head turned round`).toBeGreaterThan(SHOP_CAP_VIEW_DEGREES + 10);

  return { shop, w, seeing, turned, reachTicks, slideTicks, salPlan, step, standing, get tick() { return tick; }, get waits() { return waits; } };
};

describe("the cap on bought things (B813)", () => {
  it("the rule on its own list: the oldest that may go goes, never one that may not, and with none the order waits", () => {
    const o = (n: number, things: number, byFloor: boolean, mayGo: boolean): StandingOrder => ({ uid: `bought.${n}`, n, things, byFloor, mayGo });
    expect(SHOP_CAP).toEqual({ things: 8, floorOrders: 3 });
    // room for it: nothing goes
    expect(capCall([o(1, 3, false, true), o(2, 2, true, true)], 3, () => true)).toEqual({ go: [], waits: false });
    // a ninth thing: the oldest that may go
    expect(capCall([o(1, 3, false, false), o(2, 2, true, true), o(3, 3, true, true)], 1, () => false)).toEqual({ go: ["bought.2"], waits: false });
    // three darts onto seven singles: as many as make room, oldest first
    const seven = [1, 2, 3, 4, 5, 6, 7].map((n) => o(n, 1, false, n !== 1));
    expect(capCall(seven, 3, () => false)).toEqual({ go: ["bought.2", "bought.3"], waits: false });
    // all eight seen: it waits, and nothing goes
    expect(capCall([1, 2, 3, 4, 5, 6, 7, 8].map((n) => o(n, 1, n < 4, false)), 1, () => true)).toEqual({ go: [], waits: true });
    // a fourth by the floor: the oldest by the floor goes, not the oldest of all
    expect(capCall([o(1, 1, false, true), o(2, 1, true, true), o(3, 1, true, true), o(4, 1, true, true)], 1, () => true)).toEqual({ go: ["bought.2"], waits: false });
    // the same order going to the felt: nothing goes
    expect(capCall([o(1, 1, false, true), o(2, 1, true, true), o(3, 1, true, true), o(4, 1, true, true)], 1, () => false)).toEqual({ go: [], waits: false });
    // three by the floor, all seen, a fourth for the floor: it waits though there is room in the count
    expect(capCall([o(1, 1, true, false), o(2, 1, true, false), o(3, 1, true, false)], 1, () => true)).toEqual({ go: [], waits: true });
    // what the table would choose is asked first with nothing gone, and again with the names that go for the count
    const asks: string[][] = [];
    capCall(seven.map((s) => ({ ...s, byFloor: true })), 3, (gone) => { asks.push([...gone]); return false; });
    expect(asks).toEqual([[], ["bought.2", "bought.3"]]);
    // and is not asked at all while one more by the floor is not too many
    let asked: readonly string[] | null = null;
    capCall(seven, 3, (gone) => { asked = [...gone]; return true; });
    expect(asked).toBeNull();
  });

  it("the fewest go (B870, 3): when the floor is full and the new order comes by the floor, the oldest unseen order by the floor goes and counts for the whole cap; another goes only if the count is still over", () => {
    const o = (n: number, things: number, byFloor: boolean, mayGo: boolean): StandingOrder => ({ uid: `bought.${n}`, n, things, byFloor, mayGo });
    // eight singles, three by the floor (3, 4, 8), none seen; one more for the floor: the oldest by the floor alone, the oldest of all stays
    const eight = (seen: readonly number[]): StandingOrder[] => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => o(n, 1, n === 3 || n === 4 || n === 8, !seen.includes(n)));
    expect(capCall(eight([]), 1, () => true)).toEqual({ go: ["bought.3"], waits: false });
    // the strip's case: the oldest by the floor is seen, so the next oldest by the floor goes, alone
    expect(capCall(eight([3]), 1, () => true)).toEqual({ go: ["bought.4"], waits: false });
    // the same eight, the new one for the felt: the oldest of all, alone
    expect(capCall(eight([]), 1, () => false)).toEqual({ go: ["bought.1"], waits: false });
    // three darts for the floor: the oldest by the floor counts as one of the three that must go, then the two oldest
    expect(capCall(eight([]), 3, () => true)).toEqual({ go: ["bought.3", "bought.1", "bought.2"], waits: false });
    // every order by the floor is seen: it waits, though the count could be made from the felt
    expect(capCall(eight([3, 4, 8]), 1, () => true)).toEqual({ go: [], waits: true });
    // the floor is full and the count is not: one by the floor goes and no other
    expect(capCall([o(1, 1, false, true), o(2, 1, true, true), o(3, 1, true, true), o(4, 1, true, true)], 1, () => true)).toEqual({ go: ["bought.2"], waits: false });
  });

  it("an order is read from the table's things: counted by its things, by the floor if one lies there, and it may go only unseen, unheld and at rest", () => {
    const head = { p: [0, 1.2, 0.9], q: headQ(0, 0) };
    const t = (id: string, bought: string, p: number[], where: string, more: Partial<Thing> = {}, data: Record<string, unknown> = {}): Thing => ({ id, kind: "ball", p, where, heldBy: null, data: { bought, ...data }, ...more }) as unknown as Thing;
    const behind = [0.4, 0.05, 2.5];
    const ahead = [0, 0.8, 0];
    expect(degreesOff(head, ahead)).toBeLessThan(SHOP_CAP_VIEW_DEGREES);
    expect(degreesOff(head, behind)).toBeGreaterThan(SHOP_CAP_VIEW_DEGREES);
    const list = [
      t("bought.3", "bought.3", behind, "floor"),
      t("bought.1", "bought.1", ahead, "table"),
      t("bought.2", "bought.2", behind, "floor"), t("bought.2.2", "bought.2", ahead, "table"), t("bought.2.3", "bought.2", behind, "away"),
      t("bought.4", "bought.4", behind, "hand", { heldBy: "right" } as Partial<Thing>),
      t("bought.5", "bought.5", behind, "away", {}, { path: true }),
      t("bought.6", "bought.6", behind, "air", {}, { path: true }),
      t("card.1", "", ahead, "table"),
    ];
    expect(standingOrders(list, head)).toEqual([
      { uid: "bought.1", n: 1, things: 1, byFloor: false, mayGo: false },
      { uid: "bought.2", n: 2, things: 2, byFloor: true, mayGo: false },
      { uid: "bought.3", n: 3, things: 1, byFloor: true, mayGo: true },
      { uid: "bought.4", n: 4, things: 1, byFloor: false, mayGo: false },
      { uid: "bought.6", n: 6, things: 1, byFloor: false, mayGo: false },
    ]);
    expect(standingOrders(null, head)).toEqual([]);
  });

  it(`${ORDERS} orders through the shop's engine and the table's serve: never more than 8 things, never more than 3 orders by the floor, never one named while the head's view holds it, 0 unclear ways`, () => {
    let seed = 20261205;
    const rnd = (): number => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const shop = createShopEngine({ wallet: { looseStacks: 4_000_000, rolls: 0, potDollars: 0 } });
    const w: World = emptyWorld(config, config.seed);
    setPictureT(w.things);
    const clock = clockNumbers();
    const items = SHOP_ITEMS.map((i) => i.id).filter((id) => BOUGHT[id]);
    expect(items).toHaveLength(18);

    // The head: at the seat, looking at the table; now and then it turns to a side, down to the boards or behind.
    let yaw = 0; let pitch = -25; let toYaw = 0; let toPitch = -25; let holdUntil = 0;
    const turnHead = (tick: number): void => {
      if (tick >= holdUntil && Math.abs(yaw - toYaw) < 1e-9 && Math.abs(pitch - toPitch) < 1e-9) {
        const r = rnd();
        if (r < 0.55) { toYaw = (rnd() - 0.5) * 30; toPitch = -35 + rnd() * 25; }
        else if (r < 0.8) { toYaw = (rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 80); toPitch = -60 + rnd() * 50; }
        else { toYaw = (rnd() - 0.5) * 60; toPitch = 10 + rnd() * 40; }
        holdUntil = tick + 30 + Math.floor(rnd() * 240);
      }
      const step = (from: number, to: number): number => from + Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, to - from));
      yaw = step(yaw, toYaw); pitch = step(pitch, toPitch);
      w.hands.head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: headQ(yaw, pitch) };
    };

    let bought = 0; let mostThings = 0; let mostFloor = 0; let named = 0; let namedThings = 0; let byFloor = 0; let unclear = 0; let waitNow = 0; let longestWait = 0; let waited = 0;
    let namedInView = 0; let takenInView = 0; let nearestNamed = 180;
    const unclearSome: string[] = [];
    const seenMade = new Set<string>();
    let namedLast: string[] = [];
    let tick = 0;
    let heard = 0;
    const LIMIT = ORDERS * 2400;
    while (bought < ORDERS && tick < LIMIT) {
      tick += 1;
      // what was heard and what landed a tick ago is not kept, nor a thing gone for good (its order served long since)
      w.sound.events.length = 0;
      w.things.happened.length = 0;
      if (tick % 600 === 0) w.things.list = w.things.list.filter((t) => !(t && t.where === "away" && typeof t.data?.bought === "string" && t.data.bought !== w.shop.serve?.uid && !t.data.path));
      // the table, reading what the shop wrote a tick ago
      const lyingBefore = w.things.list.filter((t) => isBought(t) && t.where === "floor" && !namedLast.includes(t.data.bought as string));
      // the tick the table takes a named thing off: where the head is by then
      for (const uid of namedLast) for (const t of w.things.list) if (isBought(t) && t.data.bought === uid && degreesOff(w.hands.head, t.p) < SHOP_CAP_VIEW_DEGREES - HEAD_DEGREES_A_TICK) takenInView += 1;
      stepBought(w, tick, clock);
      stepPaths(w.things, tick);
      // an order made on this tick that goes by the floor: its way from under the table's edge to its place
      for (const t of w.things.list) {
        if (!t || typeof t.data?.bought !== "string" || seenMade.has(t.id)) continue;
        seenMade.add(t.id);
        if (t.data.on !== "floor" || Number(t.data.orderN ?? 0) !== 0) continue;
        byFloor += 1;
        const group = orderKind(t.data.item as string)!;
        const at: Flat = [Number(t.data.toX) - Number(t.data.stepX ?? 0), Number(t.data.toZ) - Number(t.data.stepZ ?? 0)];
        const turn = Number(t.data.toYaw);
        const out = comesOutAt(group, at);
        const way = hullOf([...shapeAt(group, out[0], out[1], turn), ...shapeAt(group, at[0], at[1], turn)]);
        const meets = [...lyingBefore.filter((l) => gapBetween(way, footprintOf(l)) <= 0).map((l) => `${l.data.item} (${l.id})`), ...Object.entries(STANDS).filter(([, p]) => gapBetween(way, p) <= 0).map(([n]) => n)];
        if (meets.length > 0) { unclear += 1; if (unclearSome.length < 8) unclearSome.push(`tick ${tick} ${t.data.item} to ${at.map((v) => v.toFixed(2)).join(", ")}: ${meets.join("; ")}`); }
      }
      // the player buys when nothing waits
      if (w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0) shop.buyDirect(items[Math.floor(rnd() * items.length)]);
      turnHead(tick);
      shop.readWorld(w);
      const stepped = shop.step();
      heard = shop.syncWorld(w, heard);
      if (shop.tick !== tick) throw new Error(`the shop's tick ${shop.tick} is not the night's ${tick}`);
      if (stepped.serve.waits) { waitNow += 1; waited += 1; longestWait = Math.max(longestWait, waitNow); } else waitNow = 0;
      bought = w.shop.bought.length;

      // held on every tick
      const standing = w.things.list.filter(isBought);
      const floorOrders = new Set(standing.filter((t) => t.where === "floor").map((t) => t.data.bought)).size;
      mostThings = Math.max(mostThings, standing.length);
      mostFloor = Math.max(mostFloor, floorOrders);
      if (standing.length > SHOP_CAP.things) throw new Error(`tick ${tick}: ${standing.length} bought things in the room: ${standing.map((t) => t.id).join(" ")}`);
      if (floorOrders > SHOP_CAP.floorOrders) throw new Error(`tick ${tick}: ${floorOrders} orders by the floor`);
      // what the shop names on this tick: the head's view holds none of it
      namedLast = [...w.shop.gone];
      for (const uid of namedLast) {
        named += 1;
        for (const t of standing) {
          if (t.data.bought !== uid) continue;
          namedThings += 1;
          const off = degreesOff(w.hands.head, t.p);
          nearestNamed = Math.min(nearestNamed, off);
          if (off < SHOP_CAP_VIEW_DEGREES) namedInView += 1;
          expect(t.heldBy, `${t.id} named while held`).toBeNull();
        }
      }
    }
    console.log(`MEASURED the cap: ${bought} orders in ${tick} ticks; most bought things at once ${mostThings}; most orders by the floor ${mostFloor}; orders by the floor ${byFloor}, unclear ways ${unclear}; orders named to go ${named} (${namedThings} things), named in view ${namedInView}, in view a tick later ${takenInView}, the nearest a named thing was to straight ahead ${nearestNamed.toFixed(1)} degrees; ticks an order waited ${waited}, the longest wait ${longestWait} ticks (${(longestWait / config.clock.tickHz).toFixed(2)} s)`);
    expect(bought).toBe(ORDERS);
    expect(mostThings).toBeLessThanOrEqual(8);
    expect(mostThings).toBe(8);
    expect(mostFloor).toBeLessThanOrEqual(3);
    expect(named).toBeGreaterThan(ORDERS / 4);
    expect(namedInView).toBe(0);
    expect(takenInView).toBe(0);
    expect(unclearSome).toEqual([]);
    expect(unclear).toBe(0);
  }, 240_000);

  it(`an order that must wait is "waiting" before Sal's reach (B851, 1): through a wait of ${WAIT} ticks it is unpaid and no serve, so Sal's serve has nothing to play on any tick of it; the reach begins on the tick room is made and runs its own length`, () => {
    const night = nightOfEight();
    const { shop, w, seeing, turned, reachTicks, slideTicks, salPlan, step, standing } = night;
    // The ninth: it waits.
    const stacksBefore = shop.wallet.looseStacks;
    const dollarsBefore = shop.availableDollars;
    const underBefore = shop.sounds.filter((x) => x.id === "shop.under").length;
    const order = shop.buyDirect("camera").order;
    expect(order).not.toBeNull();
    const uid = order!.uid;
    const waitFrom = night.tick + 1;
    let reachOnAWaitTick = 0;
    let serveOnAWaitTick = 0;
    for (let i = 0; i < WAIT; i++) {
      step(seeing);
      const mine = shop.buying.queue.find((o) => o.uid === uid)!;
      if (w.shop.serve !== null) serveOnAWaitTick += 1;
      if (w.shop.serve?.phase === "reaching_under" || mine.phase === "reaching_under" || salPlan(night.tick) !== null) reachOnAWaitTick += 1;
      expect(w.shop.serve, `tick ${night.tick} of the wait: no serve for Sal to play`).toBeNull();
      expect(salPlan(night.tick), `tick ${night.tick} of the wait: Sal's own serve plan`).toBeNull();
      expect(night.waits, `tick ${night.tick}: it waits`).toBe(true);
      expect(mine.phase, `tick ${night.tick}: the order's phase`).toBe("waiting");
      expect(mine.phaseSinceTick, `tick ${night.tick}: waiting since`).toBe(waitFrom);
      expect(mine.paid, `tick ${night.tick}: unpaid`).toBe(false);
      expect(w.shop.orders.map((o) => o.uid), `tick ${night.tick}: among the orders not yet served`).toEqual([uid]);
      expect(w.shop.gone, `tick ${night.tick}: nothing named to go`).toEqual([]);
    }
    expect(reachOnAWaitTick).toBe(0);
    expect(serveOnAWaitTick).toBe(0);
    // The player's pile through the wait: untouched. The card's dollars: less the order's price, as for any order not yet served.
    expect(shop.wallet.looseStacks).toBe(stacksBefore);
    expect(shop.pendingSpends.filter((sp) => sp.what === "camera")).toEqual([]);
    expect(shop.sounds.filter((x) => x.id === "shop.under").length).toBe(underBefore);
    expect(dollarsBefore - shop.availableDollars).toBe(order!.paidDollars);
    expect(w.things.list.filter(isBought)).toHaveLength(8);

    // Room is made: the head turns round. On that tick the oldest order is named, the order is paid and the reach begins.
    step(turned);
    const roomAt = night.tick;
    expect(night.waits).toBe(false);
    // The camera goes by the floor, where three orders lie: the oldest by the floor goes (the whiskey bottle), and
    // that makes room in the whole count too, so the oldest of all (the lighter, on the felt) stays (B870, 3).
    expect(standing.filter((t) => t.where === "floor").map((t) => t.data.bought)).toEqual(["bought.3", "bought.4", "bought.8"]);
    expect(w.shop.gone).toEqual(["bought.3"]);
    expect(w.shop.serve).toEqual({ uid, item: "camera", phase: "reaching_under", since: roomAt });
    expect(shop.buying.queue.find((o) => o.uid === uid)!.paid).toBe(true);
    expect(shop.wallet.looseStacks).toBeLessThan(stacksBefore);
    expect(shop.sounds.filter((x) => x.id === "shop.under").length).toBe(underBefore + 1);
    expect(salPlan(night.tick)).not.toBeNull();
    // The reach and the slide run their own lengths, the head seeing everything again: nothing holds them.
    let reach = 1; let slide = 0; let servedAt = 0;
    while (servedAt === 0 && night.tick < roomAt + 2000) {
      step(seeing);
      if (w.shop.serve?.phase === "reaching_under") reach += 1;
      else if (w.shop.serve?.phase === "sliding") slide += 1;
      else servedAt = night.tick;
      expect(night.waits, `tick ${night.tick}: nothing waits once the reach has begun`).toBe(false);
    }
    expect(reach).toBe(reachTicks);
    expect(slide).toBe(slideTicks);
    expect(servedAt).toBe(roomAt + reachTicks + slideTicks);
    expect(w.shop.bought.map((b) => b.uid)).toContain(uid);
    for (let i = 0; i < 400; i++) step(seeing);
    expect(w.things.list.filter(isBought).map((t) => t.data.bought)).toEqual(["bought.1", "bought.2", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8", uid]);
    console.log(`MEASURED a wait: the ninth order "waiting" from tick ${waitFrom} for ${WAIT} ticks, unpaid, world.shop.serve absent on ${WAIT - serveOnAWaitTick} of ${WAIT}; ticks of it with the reach ${reachOnAWaitTick}; room made and the reach begun on tick ${roomAt}, ${w.shop.bought.length} bought; reach ${reach} ticks (${reachTicks}), slide ${slide} ticks (${slideTicks}), served on tick ${servedAt}`);
  }, 60_000);

  it("dollars short when the wait ends (B870, 2): the order is dropped as one he cannot pay for is, `buy.short` and no other word; nothing is named to go, the eight stand, and Sal has no serve", () => {
    const night = nightOfEight();
    const { shop, w, seeing, turned, salPlan, step } = night;
    const order = shop.buyDirect("camera").order;
    expect(order).not.toBeNull();
    for (let i = 0; i < WAIT; i++) step(seeing);
    expect(shop.buying.queue.map((o) => [o.uid, o.phase, o.paid])).toEqual([[order!.uid, "waiting", false]]);
    // The dollars go elsewhere during the wait (a hand lost): fewer are left than the camera costs.
    shop.wallet.looseStacks = 0;
    shop.wallet.rolls = 0;
    const eventsBefore = shop.raisedEvents.map((e) => e.event);
    const soundsBefore = shop.sounds.length;
    const madeBefore = w.shop.bought.length;
    // The wait ends: the head turns round.
    step(turned);
    expect(night.waits).toBe(false);
    expect(shop.buying.queue).toEqual([]);
    expect(w.shop.orders).toEqual([]);
    expect(w.shop.serve).toBeNull();
    expect(salPlan(night.tick)).toBeNull();
    expect(w.shop.gone).toEqual([]);
    expect(shop.raisedEvents.map((e) => e.event).slice(eventsBefore.length)).toEqual(["buy.short"]);
    expect(shop.sounds.slice(soundsBefore).map((x) => x.id)).not.toContain("shop.under");
    for (let i = 0; i < 400; i++) {
      step(i < 200 ? turned : seeing);
      expect(w.shop.gone, `tick ${night.tick}: nothing named to go`).toEqual([]);
      expect(w.shop.serve, `tick ${night.tick}: no serve`).toBeNull();
    }
    expect(w.shop.bought.length).toBe(madeBefore);
    expect(w.things.list.filter(isBought).map((t) => t.data.bought)).toEqual(["bought.1", "bought.2", "bought.3", "bought.4", "bought.5", "bought.6", "bought.7", "bought.8"]);
    expect(shop.raisedEvents.map((e) => e.event).slice(eventsBefore.length)).toEqual(["buy.short"]);
  }, 60_000);
});
