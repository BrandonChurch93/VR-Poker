// THE BET AND THE CLEARING OF THE TABLE, IN WHOLE LIVE NIGHTS (the lead's B9954, Dec 17, 2026). Test file only: it
// reads the lead's candidate 72d73ad5f8 (B9940: an unpaid order names no thing while the player's bets of the
// round could leave him under its price; a real bet that leaves the first waiting order short is answered
// buy.short at Sal's next gap) under the night's own play. No line of src is changed here.
//
// THE INPUT (live): night.later with its own autoplay, the table's own `mayTakeOff` and step, the head still at
// the table, the menu pressed round from an offset, one press every 300 ticks from tick 30. This file sets no
// field of the engine or the game and writes no row of `world.things`. No tick of a night is written below: a
// case is found by what happens (a move of the player's, a naming, a payment), and a row that does not find its
// case fails rather than passes empty.
//
// THE FOUR LINES, held on every order and every tick of every night read here:
//   L1 the bet is honored and nothing else takes his money: on a tick his dollars fall, they fall by exactly his
//      own moves in the game on that tick and the prices the house took on that tick;
//   L2 no thing gone for nothing: no bought thing leaves the room by a take-off for an order that then leaves the
//      line unserved;
//   L3 nothing handed over unpaid, nothing charged twice: a served order was seen paid for and has exactly one
//      `money_spent` to the house, of its price; an order that leaves unserved has none;
//   L4 no order leaves unsaid: unserved, it leaves with `buy.short` on that tick, by the guard, or at the night's
//      end.
//
// THE CASES (each row names the ones its night must hold, B9954): 
//   LATCH     a move of the player's own takes his dollars under the price of the order first in line, waiting
//             and not paid for; that order then leaves with buy.short, charged nothing, and no thing was named
//             for it from that move on;
//   BEHIND    the same for an order that is not first in line;
//   CROSSING  a take-off for an order not yet paid for, a move of the player's own between its naming and its
//             end, the thing away, the order paid for and served;
//   ROUND-END a take-off for an order not yet paid for is named in a betting round and done after that round's
//             end, in the same hand, and the order is served;
//   PAID      a take-off for an order already paid for; it is served.
//
// This file stands alone because the list once read cannot be unread in the same process.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import * as tableScene from "../src/scenes/table";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

const EVERY = 300;
const FIRST = 30;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
/** The head still at the table: no turn, 35 degrees down (tests/shop.takeoff-late-bet.test.ts). */
const STILL_HEAD: [number, number, number, number] = [Math.sin((-35 * Math.PI) / 360), 0, 0, Math.cos((-35 * Math.PI) / 360)];
/** No night read here is this long. */
const NIGHT_BOUND = 60_000;
const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;

type Case = "LATCH" | "BEHIND" | "CROSSING" | "ROUND-END" | "PAID";
interface Order { id: string; uid: string; item: string; price: number; from: number; phase: string; paid: number | null; left: number | null; served: boolean; said: "" | "served" | "buy.short" | "guard" | "night over" | "NOTHING"; spends: number[]; shortFirst: number | null; shortBehind: number | null }
interface Off { order: string; thing: string; named: number; namedPaid: boolean; namedRound: string; namedHand: number; end: string; endTick: number; endRound: string; endHand: number; away: number | null; moves: string[] }

/** One night, read only: every order, every take-off, the player's money tick by tick. */
const play = (seed: number, presses: number, offset: number) => {
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  const asked = shop.mayTakeOff;
  const lastPress = FIRST + (presses - 1) * EVERY;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      inputs.head = { p: EYE, q: STILL_HEAD } as typeof inputs.head;
      const k = (now - FIRST) / EVERY;
      if (now >= FIRST && Number.isInteger(k) && k < presses) inputs.presses.push(`shop.buy:${items[(k + offset) % items.length]}`);
      return inputs;
    },
  });
  const dollarsNow = (): number => world.game.view?.seats.You.dollars ?? -1;
  const orders = new Map<string, Order>();
  const offs: Off[] = [];
  const open = new Map<string, Off>();
  const l1: string[] = [];
  const stray: string[] = [];
  let read = 0;
  let tick = 0;
  let before = dollarsNow();
  while (tick < NIGHT_BOUND && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    const after = dollarsNow();
    const view = world.game.view;
    const round = String(view?.round ?? "none");
    const hand = view?.handNumber ?? -1;
    let moved = 0;
    let spent = 0;
    const moves: string[] = [];
    for (const h of world.game.happenings) {
      if ((h.kind === "move" || h.kind === "ante_paid") && h.seat === "You" && h.dollars > 0) {
        moved += h.dollars;
        moves.push(`${tick} ${h.kind === "move" ? h.move : "ante"} $${h.dollars} (${before} to ${after})`);
      }
      if (h.kind === "money_spent" && h.to === "house") {
        spent += h.dollars;
        const all = [...orders.values()];
        const o = all.find((x) => x.item === h.what && x.left === null && x.spends.length === 0) ?? all.reverse().find((x) => x.item === h.what);
        if (o) o.spends.push(h.dollars);
        else stray.push(`tick ${tick}: money_spent ${h.what} $${h.dollars} with no order of it`);
      }
    }
    if (after < before && before - after !== moved + spent) l1.push(`tick ${tick}: his dollars ${before} to ${after}, his moves $${moved}, the house's prices $${spent}`);
    const first = shop.buying.queue.find((o) => o.phase !== "delivered");
    for (const o of shop.buying.queue) {
      let row = orders.get(o.orderId);
      if (!row) {
        row = { id: o.orderId, uid: o.uid, item: o.itemId, price: o.paidDollars, from: tick, phase: o.phase, paid: null, left: null, served: false, said: "", spends: [], shortFirst: null, shortBehind: null };
        orders.set(o.orderId, row);
      }
      row.phase = o.phase;
      if (o.paid && row.paid === null) row.paid = tick;
      if (moved > 0 && !o.paid && before >= o.paidDollars && after < o.paidDollars) {
        if (o === first && o.phase === "waiting" && row.shortFirst === null) row.shortFirst = tick;
        if (o !== first && row.shortBehind === null) row.shortBehind = tick;
      }
    }
    for (const m of moves) for (const f of open.values()) f.moves.push(m);
    const inLine = new Set(shop.buying.queue.map((o) => o.orderId));
    const shortNow = shop.raisedEvents.some((e) => e.tick === world.tick && e.event === "buy.short");
    for (const row of orders.values()) {
      if (row.left !== null || inLine.has(row.id)) continue;
      row.left = tick;
      row.served = shop.buying.purchaseHistory.some((p) => p.uid === row.uid && p.itemId === row.item);
      row.said = row.served ? "served" : shop.fullOrders.some((f) => f.orderId === row.id) ? "guard" : world.game.over || view?.nightOver === true ? "night over" : shortNow ? "buy.short" : "NOTHING";
    }
    for (; read < shop.takeOffLog.length; read++) {
      const l = shop.takeOffLog[read]!;
      const key = `${l.orderId}|${l.thing}`;
      if (l.did === "named") {
        const o = shop.buying.queue.find((q) => q.orderId === l.orderId);
        const f: Off = { order: String(l.orderId), thing: String(l.thing), named: tick, namedPaid: o?.paid === true, namedRound: round, namedHand: hand, end: "", endTick: -1, endRound: "", endHand: -1, away: null, moves: [] };
        offs.push(f);
        open.set(key, f);
      } else {
        const f = open.get(key);
        if (f) {
          f.end = l.did;
          f.endTick = tick;
          f.endRound = round;
          f.endHand = hand;
          open.delete(key);
        } else stray.push(`tick ${tick}: ${l.did} ${l.thing} with no naming open`);
      }
    }
    for (const f of offs) {
      if (f.away !== null) continue;
      const t = world.things.list.find((x) => x && x.id === f.thing);
      if (t && String(t.where) === "away") f.away = tick;
    }
    before = after;
    if (tick > lastPress + 1 && shop.buying.queue.length === 0 && open.size === 0) break;
  }
  return { tick, over: world.game.over || world.game.view?.nightOver === true, asked, orders: [...orders.values()], offs, l1, stray, end: dollarsNow() };
};
type Night = ReturnType<typeof play>;

/** The four lines over a whole night. */
const linesHold = (r: Night, name: string): void => {
  expect(r.stray, `${name}: readings with no order or naming to stand under`).toEqual([]);
  // L1
  expect(r.l1, `${name}: ticks his dollars fell by other than his own moves and the house's prices`).toEqual([]);
  // L2
  const gone: string[] = [];
  for (const f of r.offs) {
    const o = r.orders.find((x) => x.id === f.order);
    if (f.away !== null && o && o.left !== null && !o.served) gone.push(`${f.thing} named on ${f.named} for ${o.item} ($${o.price}, ${o.id}), away on ${f.away}, his moves meanwhile [${f.moves.join("; ")}]; the order left on ${o.left} (${o.said}), paid for ${o.paid === null ? "never" : `on ${o.paid}`}`);
  }
  expect(gone, `${name}: bought things that left the room by a take-off for an order that then left the line unserved`).toEqual([]);
  // L3, L4
  for (const o of r.orders) {
    if (o.left === null) {
      expect(r.over, `${name}: ${o.item} (${o.id}) still in the line (${o.phase}) on the last tick read, ${r.tick}: the night over`).toBe(true);
      continue;
    }
    if (o.served) {
      expect(o.paid, `${name}: ${o.item} (${o.id}) served, left the line on ${o.left}: the tick it was seen paid for`).not.toBeNull();
      expect(o.paid!, `${name}: ${o.item} (${o.id}): paid for before it left the line on ${o.left}`).toBeLessThanOrEqual(o.left);
      expect(o.spends, `${name}: ${o.item} (${o.id}) served: its money_spent to the house`).toEqual([o.price]);
    } else {
      if (o.said !== "night over") expect(o.spends, `${name}: ${o.item} (${o.id}) left unserved on ${o.left} (${o.said}): its money_spent to the house`).toEqual([]);
      expect(o.said, `${name}: ${o.item} (${o.id}) left unserved on ${o.left} from ${o.phase}: what was said`).not.toBe("NOTHING");
    }
  }
};

/** The orders and take-offs of a night that hold a case. */
const found = (r: Night, c: Case): string[] => {
  const order = (id: string): Order | undefined => r.orders.find((x) => x.id === id);
  if (c === "LATCH") return r.orders.filter((o) => o.shortFirst !== null && o.said === "buy.short" && o.paid === null && o.spends.length === 0 && !r.offs.some((f) => f.order === o.id && f.named >= o.shortFirst!)).map((o) => `${o.item} $${o.price}: his move on ${o.shortFirst}, buy.short on ${o.left}`);
  if (c === "BEHIND") return r.orders.filter((o) => o.shortBehind !== null && o.left !== null).map((o) => `${o.item} $${o.price}: his move on ${o.shortBehind}, ${o.said} on ${o.left}`);
  if (c === "CROSSING") return r.offs.filter((f) => !f.namedPaid && f.end === "done" && f.away !== null && f.moves.length > 0 && order(f.order)?.served === true && order(f.order)!.paid !== null).map((f) => `${f.thing} for ${order(f.order)!.item} $${order(f.order)!.price}: named ${f.named}, his moves [${f.moves.join("; ")}], done ${f.endTick}, paid for ${order(f.order)!.paid}, served ${order(f.order)!.left}`);
  if (c === "ROUND-END") return r.offs.filter((f) => !f.namedPaid && f.end === "done" && f.namedRound !== "none" && f.endRound !== f.namedRound && f.endHand === f.namedHand && order(f.order)?.served === true).map((f) => `${f.thing} for ${order(f.order)!.item}: named ${f.named} in ${f.namedRound}, done ${f.endTick} in ${f.endRound}, hand ${f.namedHand}, served ${order(f.order)!.left}`);
  return r.offs.filter((f) => f.namedPaid && f.end === "done" && order(f.order)?.served === true).map((f) => `${f.thing} for ${order(f.order)!.item}: named ${f.named}, done ${f.endTick}, paid for ${order(f.order)!.paid}, served ${order(f.order)!.left}`);
};

/** The nights: found by a sweep of 150 (seeds 1 to 10; 6, 9 and 22 presses; offsets 0, 5, 8, 11, 14) on 72d73ad5f8. */
const NIGHTS: readonly { seed: number; presses: number; offset: number; cases: readonly Case[] }[] = [
  { seed: 7, presses: 6, offset: 8, cases: ["LATCH"] },
  { seed: 8, presses: 6, offset: 11, cases: ["CROSSING", "ROUND-END", "LATCH"] },
  { seed: 7, presses: 9, offset: 11, cases: ["LATCH", "BEHIND"] },
  { seed: 2, presses: 9, offset: 5, cases: ["PAID"] },
  { seed: 4, presses: 9, offset: 0, cases: ["ROUND-END"] },
];

describe("the bet and the clearing of the table in whole live nights, the head still, the table's own mayTakeOff (B9954)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const n of NIGHTS) {
    it(`seed ${n.seed}, ${n.presses} buys from the menu's place ${n.offset}: the four lines hold on every order and tick (the bet honored, no thing gone for nothing, nothing unpaid or paid twice, no order unsaid), and the night holds ${n.cases.join(", ")}`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      expect(typeof own, "src/scenes/table exports mayTakeOff").toBe("function");
      const r = play(n.seed, n.presses, n.offset);
      expect(r.asked === own, "the engine asks the table's own mayTakeOff").toBe(true);
      const name = `seed ${n.seed}, ${n.presses} buys, place ${n.offset}`;
      const cases = n.cases.map((c) => ({ c, got: found(r, c) }));
      console.log(`MEASURED ${name}, ${r.tick} ticks played: ${r.orders.length} orders (${r.orders.map((o) => `${o.item} $${o.price} ${o.left === null ? "in line" : `${o.said} ${o.left}`}`).join(", ")}); take-offs ${r.offs.map((f) => `${f.thing} ${f.named} ${f.end || "open"} ${f.endTick}`).join(", ") || "none"}; his dollars at the end ${r.end}. ${cases.map((x) => `${x.c}: ${x.got.join(" | ") || "NONE"}`).join(". ")}`);
      linesHold(r, name);
      for (const x of cases) expect(x.got.length, `${name}: ${x.c} found in the night`).toBeGreaterThan(0);
    }, 120_000);
  }
});
