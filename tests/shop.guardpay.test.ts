// THE TAKE OF A PRICE IS NO TICK OF THE GUARD'S CLOCK (the lead's B9432 and B9445, Dec 16, 2026).
//
// src/shop/cap.ts: "no order waits FIRST IN LINE, WITH SAL FREE TO SERVE IT, over" 30 s; an order paid for and
// then held "comes 30 s on that clock with the head where it is: then, and only then, the oldest order goes though
// the head may see it" (B907, 2a). Since the price is taken by Sal's hand before he reaches (B9264, B9353) a paid
// order stands in "taking_payment" while he breaks a roll, takes the stacks and does what the game asks of him.
//
// BEFORE (MEASURED on lead/b9426-cash-wrist 4b9e17d140, tests/shop.pricebeforeroom, live seed 1, ten orders, the
// room full, the head on the table): the tenth, a boombox, paid on tick 10249; its price 1,235 ticks in the
// taking; on 11484 the order came back past the limit and bought.5, in the head's view, went on that tick with
// no take-off: nothing was named after 9056. The ticks of the take had run on the guard's clock.
// NOW (src/shop/buying.ts, stepServeQueue): a tick an order stands paid in "taking_payment" is not counted, as a
// tick behind an earlier order or under a deal is not. 1800 free ticks, unchanged. The take-off runs.
//
// What these rows hold, by ticks only (seconds are never asked):
//   - the queue alone: the free ticks at which the cap is first asked with the head holding nothing back are the
//     same whether the price was 5 ticks, 1,300 or 5,000 in the taking, and are the limit; the price asked once
//   - the live night: every thing of the full room stands until the take-off names its order; nothing goes
//     unnamed; one price, one thing; a leave while his hand is at the price gives it back once and nothing goes
// What is NOT here: the drawn take-off; a headset (UNKNOWN: nothing here is called MET).
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandInput, type InputSource, type World } from "../src/core/world";
import { palmPointLocal } from "../src/hands/skeleton";
import { SHOP_ITEMS } from "../src/shop";
import { createBuyingState, guardClockTicks, orderUidOfThing, placePurchaseOrder, stepServeQueue, type BuyingState, type PlayerWallet, type ServeCap, type ServeGate } from "../src/shop/buying";
import { SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";

vi.setConfig({ testTimeout: 300_000 });

const LIMIT = Math.round(SHOP_WAIT_LIMIT_SECONDS * config.clock.tickHz);
const priceOf = (id: string): number => SHOP_ITEMS.find((i) => i.id === id)!.price;

describe("shop.guardpay: the queue alone (src/shop/buying.ts), the gate and the cap given by hand", () => {
  const gate = (g: Partial<ServeGate> = {}): ServeGate => ({ level1TalkActive: false, salDealing: false, deferSpendToGame: true, anteOwedDollars: 0, ...g });
  const hand = (over: Partial<NonNullable<ServeGate["handTakes"]>> = {}): NonNullable<ServeGate["handTakes"]> => ({ owed: false, room: false, busy: false, rollBroken: false, ...over });

  /**
   * A camera at 40 dollars, the room full. It waits unpaid 600 ticks, its price is asked before its room (the
   * take-off's word), the game takes it, and Sal's hand is `taking` ticks at the price. Then the room stays full:
   * read is the tick the cap is first asked with the head holding nothing back, and the ticks the order had then
   * stood first in line, "queued" or "waiting", with nothing of the gate holding Sal.
   */
  const run = (taking: number) => {
    const buying: BuyingState = createBuyingState();
    const wallet: PlayerWallet = { looseStacks: 4, rolls: 0, potDollars: 0 };
    const made = placePurchaseOrder(buying, wallet, "camera", 10);
    expect(made.order).not.toBeNull();
    const o = made.order!;
    const spends: string[] = [];
    let forcedAt: number | null = null;
    let free = 0;
    let freeAtForced = -1;
    let clockAtForced = -1;
    let came = -1;
    const cap: ServeCap = (_item, headHoldsNothing = false) => {
      if (headHoldsNothing && forcedAt === null) forcedAt = now;
      return { go: [], waits: true };
    };
    let now = 0;
    const step = (tick: number, g: Partial<ServeGate> = {}): void => {
      now = tick;
      const stood = buying.queue[0]?.phase;
      if (stood === "queued" || stood === "waiting") free += 1;
      const out = stepServeQueue(buying, tick, gate(g), config, wallet, cap);
      spends.push(...out.spends.map((s) => s.what));
      expect(out.sounds, `tick ${tick}: no reach, the room is full`).toEqual([]);
      if (forcedAt === tick && freeAtForced < 0) { freeAtForced = free; clockAtForced = guardClockTicks(o, tick); }
    };
    let t = 11;
    for (; t < 611; t++) step(t, { handTakes: hand() });
    expect(buying.queue.map((q) => `${q.phase}:${q.paid}`)).toEqual(["waiting:false"]);
    step(t++, { handTakes: hand(), priceBeforeRoomFor: o.orderId });
    expect(buying.queue[0]!.phase).toBe("taking_payment");
    step(t++, { handTakes: hand(), gameMoneySpent: [{ to: "house", stacks: 4, what: "camera" }] });
    expect(buying.queue.map((q) => `${q.phase}:${q.paid}`)).toEqual(["taking_payment:true"]);
    // his hand at the price: a stack of it not yet his
    for (let i = 0; i < taking; i++) step(t++, { handTakes: hand({ priceOwed: true }) });
    expect(buying.queue.map((q) => `${q.phase}:${q.paid}`), "held in the taking while a stack is not his").toEqual(["taking_payment:true"]);
    expect(forcedAt, "the cap is not asked in the taking").toBeNull();
    // the price is his; the room is still full
    for (let i = 0; i < LIMIT + 50 && forcedAt === null; i++) {
      step(t++, { handTakes: hand() });
      if (came < 0 && buying.queue[0]!.phase === "waiting") came = t - 1;
    }
    expect(buying.queue.map((q) => `${q.phase}:${q.paid}`)).toEqual(["waiting:true"]);
    return { spends, forcedAt, freeAtForced, clockAtForced, came };
  };

  it("the cap is first asked with the head holding nothing back after the same free ticks, the limit, whether the price was 5, 1,300 or 5,000 ticks in the taking; never on the tick the paid order comes back; the price asked once", () => {
    const rows = [5, 1300, 5000].map((taking) => ({ taking, ...run(taking) }));
    console.log(`MEASURED the queue alone, limit ${LIMIT}: ${rows.map((r) => `${r.taking} ticks in the taking: back waiting on ${r.came}, the head first set aside on ${r.forcedAt} after ${r.freeAtForced} free ticks (the guard's clock ${r.clockAtForced})`).join("; ")}`);
    for (const r of rows) {
      expect(r.spends, `${r.taking}`).toEqual(["camera"]);
      expect(r.forcedAt, `${r.taking}`).not.toBeNull();
      expect(r.forcedAt!, `${r.taking}: not on the tick it comes back from the taking`).toBeGreaterThan(r.came);
      expect(r.clockAtForced, `${r.taking}: the guard's clock at the limit`).toBe(LIMIT);
      expect(r.freeAtForced, `${r.taking}: the same free ticks`).toBe(rows[0]!.freeAtForced);
      // the free ticks are the limit, to the two ticks of the price's asking and its debit
      expect(Math.abs(r.freeAtForced - LIMIT), `${r.taking}`).toBeLessThanOrEqual(2);
    }
  });
});

describe("shop.guardpay: the live night of tests/shop.pricebeforeroom (seed 1, ten orders, the room full, the head on the table, a dart of the first order in the left hand)", () => {
  const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const down = (-35 * Math.PI) / 360;
  const head = { p: EYE, q: [Math.sin(down), 0, 0, Math.cos(down)] };
  const order = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray", "tonic", "bottle_rocket", "boombox"];
  const LEAVE = 'move:{"do":"leave"}';

  /** The night. `leaveAfter`: ticks after the boombox's price at which "leave" is pressed, his hand still at the price; null: never. */
  const play = (leaveAfter: number | null) => {
    const night = startNight({ mode: "live", seed: 1, byHands: true });
    const w: World = night.engine.world;
    const shop = night.set.shop.engine();
    const presses: Record<number, string> = Object.fromEntries(order.map((item, i) => [30 + i, `shop.buy:${item}`]));
    const waiting: string[] = [];
    let has: string | null = null;
    const source: InputSource = {
      name: "keys",
      at: (tick) => {
        const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
        inputs.head = head as typeof inputs.head;
        const rows = w.things.list as unknown as { id: string; p: number[]; where: string; data?: { bought?: string } }[];
        const first = rows.find((t) => t.data?.bought === "bought.1" && t.where !== "away");
        if (has === null && first && shop.buying.queue.every((o) => o.uid !== "bought.1" || o.phase === "delivered")) has = first.id;
        if (has) {
          const t = rows.find((x) => x.id === has);
          const palm = palmPointLocal("left");
          const closed = { pinch: 1, curl: [1, 1, 1, 1, 1], holds: has };
          const left = (t && w.hands.left.holds !== has ? { ...closed, wrist: { p: [t.p[0]! - palm[0], t.p[1]! - palm[1], t.p[2]! - palm[2]], q: [0, 0, 0, 1] } } : closed) as Partial<HandInput>;
          inputs.hands.left = { ...inputs.hands.left, ...left };
        }
        const pending = w.game.pending as { actor?: string; what?: string } | null;
        if (pending?.actor === "You" && pending.what === "stake_keys") inputs.presses.push('move:{"do":"stake_keys"}');
        return inputs;
      },
    };
    night.setSource(source);
    const standing = (): string[] => (w.things.list as unknown as { id: string; where: string; data?: { bought?: string } }[]).filter((t) => t.where !== "away" && typeof t.data?.bought === "string").map((t) => t.id);
    const tenth = () => shop.buying.queue.find((o) => o.uid === "bought.10");
    let paid = -1;
    let boomboxSpends = 0;
    let stoodAtPrice: string[] = [];
    let was: string[] = [];
    let taking = 0;
    let pressed = -1;
    let ended = -1;
    let handed = -1;
    const left: { id: string; tick: number }[] = [];
    const goneSaid: { uid: string; tick: number }[] = [];
    const after: number[] = [];
    while (w.tick < 16_000 && handed < 0 && (ended < 0 || w.tick < ended + 300)) {
      if (presses[w.tick]) waiting.push(presses[w.tick]!);
      if (leaveAfter !== null && pressed < 0 && paid >= 0 && w.tick >= paid + leaveAfter && tenth()?.phase === "taking_payment" && tenth()?.paid) { waiting.push(LEAVE); pressed = w.tick; }
      const given = shop.givenBack.length;
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) {
        if (h.kind === "money_spent" && h.to === "house" && h.what === "boombox") { boomboxSpends += 1; if (paid < 0) { paid = w.tick; stoodAtPrice = was; } }
        if (h.kind === "night_ended" && ended < 0) ended = w.tick;
      }
      const now = standing();
      if (paid >= 0) {
        for (const id of was) if (!now.includes(id)) left.push({ id, tick: w.tick });
        for (const uid of w.shop.gone) goneSaid.push({ uid, tick: w.tick });
        const o = tenth();
        if (o?.phase === "taking_payment" && o.paid) taking += 1;
      }
      if (ended >= 0 && w.tick > ended && shop.givenBack.length !== given) after.push(w.tick);
      was = now;
      if (w.shop.bought.length === order.length) handed = w.tick;
    }
    const named = shop.takeOffLog.filter((l) => l.did === "named" && l.tick >= paid).map((l) => ({ tick: l.tick, order: orderUidOfThing(String(l.thing)) ?? String(l.thing) }));
    return { w, shop, paid, boomboxSpends, stoodAtPrice, taking, pressed, ended, handed, left, goneSaid, named, after, standingNow: standing() };
  };

  it("no leave: all eight stand from the boombox's price until the take-off names an order; only a named order's things go, after they are named; the price counted once; the boombox is handed over", () => {
    const n = play(null);
    console.log(`MEASURED live seed 1: boombox paid on ${n.paid} with ${n.stoodAtPrice.length} standing; ${n.taking} ticks in the taking; named ${n.named.map((x) => `${x.order} on ${x.tick}`).join(", ") || "nothing"}; left the room ${n.left.map((x) => `${x.id} on ${x.tick}`).join(", ") || "nothing"}; handed over on ${n.handed}`);
    expect(n.paid).toBeGreaterThan(0);
    expect(n.stoodAtPrice.length, "the room is full on the tick of the price").toBe(8);
    expect(n.boomboxSpends, "the price counted once").toBe(1);
    // the overflow stays in the room until the take-off names it: one order named, after the price
    expect(n.named.length, "the take-off names an order for it").toBe(1);
    expect(n.named[0]!.tick).toBeGreaterThan(n.paid);
    expect(n.left.length, "a thing goes").toBeGreaterThanOrEqual(1);
    for (const x of n.left) {
      expect(orderUidOfThing(x.id), `${x.id} was named`).toBe(n.named[0]!.order);
      expect(x.tick, `${x.id} goes after it is named`).toBeGreaterThan(n.named[0]!.tick);
    }
    for (const g of n.goneSaid) {
      expect(g.uid, `tick ${g.tick}: only the named order is sent away`).toBe(n.named[0]!.order);
      expect(g.tick, `tick ${g.tick}`).toBeGreaterThan(n.named[0]!.tick);
    }
    expect(n.shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done"), "take-offs that ended any way but done").toEqual([]);
    expect(n.handed, "the boombox is handed over").toBeGreaterThan(n.named[0]!.tick);
    expect(n.w.shop.bought.map((b) => b.item)).toEqual(order);
    expect(n.shop.givenBack, "given back").toEqual([]);
    expect(n.shop.fullOrders, "dropped by the guard").toEqual([]);
    expect(n.shop.shortOrders, "left for want of dollars").toEqual([]);
    expect(n.w.game.view?.seats?.You?.dollars).toBe(0);
  });

  it("a leave 500 ticks into the take of the boombox's price: the price is given back once, as the leave is taken, and never again to 300 ticks past night_ended; nothing was named for it, nothing went, all eight stand", () => {
    const n = play(500);
    console.log(`MEASURED live seed 1, leave: boombox paid on ${n.paid}; leave pressed on ${n.pressed}; the night ended on ${n.ended}; given back ${n.shop.givenBack.map((g) => `${g.item} ${g.stacks} stacks ${g.dollars} dollars "${g.phase}" on ${g.tick}`).join(", ") || "nothing"}; standing ${n.standingNow.length}`);
    expect(n.pressed, "the leave was pressed in the taking").toBeGreaterThan(n.paid);
    expect(n.ended, "the night ended").toBeGreaterThanOrEqual(n.pressed);
    expect(n.boomboxSpends, "the price counted once").toBe(1);
    expect(n.shop.givenBack.map((g) => `${g.item} ${g.dollars} ${g.phase}`), "given back once").toEqual([`boombox ${priceOf("boombox")} taking_payment`]);
    expect(n.after, "nothing given back on a later tick").toEqual([]);
    expect(n.named, "nothing named for an order not served").toEqual([]);
    expect(n.left, "nothing left the room").toEqual([]);
    expect(n.goneSaid).toEqual([]);
    expect(n.standingNow.slice().sort()).toEqual(n.stoodAtPrice.slice().sort());
    expect(n.handed, "no boombox").toBe(-1);
    expect(n.shop.buying.queue, "no order left").toEqual([]);
  });
});
