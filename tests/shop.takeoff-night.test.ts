// THE TAKE-OFF AND THE PRICE ON A WHOLE NIGHT (the lead's B1077, 1; src/shop/takeoff.ts).
//
// Seed 2 of the ten nights as pipeline/look/bench/shop_tools/capnights.ts makes them (`--menu all --to end --head
// sweep --takeoff standin`): the made-up player plays, a buy is pressed every 300 ticks from tick 30 through the
// whole menu, the head looks round every 704 ticks, and a stand-in for the table takes the named thing out of the
// room 196 ticks after its naming. The sound's list is read first (the lead's B813), so it is the page's night.
//
// What the test holds, on whatever night seed 2 is on the tree it runs on (the night's ticks move with other
// units' commits, so no tick of the night is written here):
//   (a) on every tick a thing is newly named to go, the order it is named for is paid or the player's dollars are
//       at or over its price on that tick;
//   (b) no thing taken off by hand was taken off for an order that then left the line unserved.
//
// MEASURED on agent/shop-unit alone at 9b6be548 (the tool's rows): a lighter pressed on tick 15,631 was first in
// line from 16,347; it had waited 600 ticks for room on tick 16,948 with the player's dollars 0 against its $10, a
// thing (bought.13) was named for it there and was away by tick 17,176, and the order left unserved. On that tree
// this test fails on 9b6be548's src/shop at (a) and passes from the naming line on. MEASURED on the scratch merge
// with origin/agent/whole-game at 2b9aa60e: the same lighter waits 474 ticks and leaves on tick 17,501 before any
// naming is due, so there (a) and (b) hold with 9b6be548's src/shop as well; the case itself is held on every tree
// by the two "the price" tests of tests/shop.takeoff.test.ts.
//
// SEED 7 IN SEED 2'S PLACE (Dec 15, 2026, the lead's B8108 and B8145). MEASURED on the joiner's stage 5e8e190f512e
// (the table's pile rest 28c2e216c4, the room's street): seed 2's whole night, 21,895 ticks, 20 orders, has NO
// take-off (20 served; on the shop's dc6483f9 it had 2), and this test's row was red on its own bar ("things named to
// go: expected 0 > 0"). Of the ten, seeds 4, 7 and 9 hold a take-off there. Seed 7's holds both halves: two things
// (bought.1, bought.5) are named on tick 2,431 for the firecrackers and taken off by hand, and the bottle rocket
// pressed on 2,131 leaves unserved on 4,891 (buy.short). (a) and (b) are read on it, the same bars; no bar is moved.
//
// THE TEN NIGHTS (the lead's B1094, 2 and 3), each night one test, played to its end the same way (seeds 1 to 10):
//   (c) every order that leaves the line unserved raises one event on that tick (`buy.short`), unless the guard
//       dropped it (then the shop's `fullOrders` names it and its plate says TABLE'S FULL) or the night is over
//       on that tick (then unpaid orders leave unsaid, as before). Up to ddab8c53 seed 2's lighter left with no
//       event on this branch: a press on a struck Buy had raised `buy.short` 72 ticks before, and a second one
//       inside 90 ticks was not raised.
//   (d) the things taken off for an order: on the tick the first thing is named for it, the rule's set
//       (`takeOffSet`: oldest first until there is room, then each put back, the newest first, if there is still
//       room without it) is no larger than oldest first's run and no smaller than the fewest found by trying
//       every set of the things that may go. The three counts are printed for each night and summed in the last
//       test.
// Which tree the numbers are of is said where they are reported: the nights of this branch alone are not the
// nights of the merge with the join's branch.
//
// SEED 7'S WAIT FOR ROOM, AND SEED 8'S TAKE-OFF BESIDE IT (Dec 17, 2026, the lead's B9922 and B9932). The row above
// "over the night to tick 5,200" is left as it is, red on its own bar ("things named to go: expected 0 > 0"): no
// bar of it is moved and no tick of it is retimed. MEASURED on 9b89d85f7d, b01ad6db4b and d17e0facf7, the same
// seed and input: seed 7's whole night (14,016 ticks, 8 orders) has no take-off. Its room first fills for the
// firecrackers, first in line waiting from tick 6,064, after 5,200; the head begins to turn on 6,237, the cap
// then has room, the order begins and is paid for on the next tick, and one thing goes unseen. The wait is 172
// ticks on the engine's clock, under TAKE_OFF.waitTicks (600), so nothing is due to be named. Two rows are added,
// each its own evidence:
//   (e) seed 7, the same seed and input, to the night's end: an order does stand first in line waiting for room
//       (the take-off's premise is there); every thing named is named for an order that has waited
//       TAKE_OFF.waitTicks on that tick; an order whose whole wait is shorter has no entry in the take-off's log.
//       Waiting that long is needed for a naming and is not enough for one (the gate, the price, a free hand and
//       the table's `mayTakeOff` stand before it too): the row does not hold the other way round.
//   (f) seed 8, the same input: a take-off as it is now. MEASURED: the firecrackers wait from 4,440; bought.1 is
//       named on 5,310, called off on 5,347 (the head turns, the cap has room, Sal has not touched it), named
//       again on 5,445, away on 5,641, done on 5,673; the order is paid for on 5,870 and served. The row holds
//       that order of happenings, the price covered at each naming and at the removal, the call-off before the
//       touch with the thing still on the table, the removal inside the take-off's own ticks, the payment after
//       it and the order served. No tick of the night is written in either row.
//
// This file stands alone because the list once read cannot be unread in the same process.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { TAKE_OFF, takeOffChoices, takeOffSet } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";
import { readStands } from "./shop.stand-helper";

const SEED = 7;
const EVERY = 300;
const FIRST = 30;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
/** The made-up look round of the tool: 600 ticks at the table, 22 ticks turning, 60 away, 22 back. */
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};

/** The night is played to here: past seed 7's take-off (tick 2,431) and the order that leaves it unserved (4,891, its plate 180 ticks more). Seed 2's was 17,700. */
const TO = 5_200;
/** No night of the ten is this long (the longest measured: 33,124 ticks). */
const NIGHT_BOUND = 60_000;

interface Row { orderId: string; item: string; price: number; from: number; lastPhase: string; left: number | null; served: boolean; how: "" | "served" | "event" | "guard" | "night over" | "NO EVENT" }
interface Naming { tick: number; thing: string; order: string; item: string; paid: boolean; dollars: number; price: number }
/** An order's wait for room, first in line in "waiting": `most` is the engine's own clock of it (its tick less the order's `phaseSinceTick`), `then` what came after. */
interface Wait { order: string; item: string; price: number; from: number; last: number; most: number; then: string }
/** One entry of the take-off's log as the night stood after that tick. */
interface Step { tick: number; did: string; thing: string; order: string; waited: number; paid: boolean; dollars: number; price: number; where: string }
/** The tick an order is first seen paid for, and the player's dollars after the tick before and after that tick. */
interface Paid { tick: number; before: number; after: number }
interface FirstNaming { order: string; item: string; tick: number; rule: string[]; oldestFirst: number; fewest: number; asks: number }

/** One of the ten nights, the head looking round, a stand-in for the table's part of a take-off. */
const playNight = (seed: number, to: number) => {
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  shop.mayTakeOff = () => true;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      const yaw = sweepYaw(now);
      inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      const n = (now - FIRST) / EVERY;
      if (now >= FIRST && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
      return inputs;
    },
  });
  // the engine's own room and cap, read only: what the take-off was asked with on the tick
  const inside = shop as unknown as { roomThings: readonly TakeOffRow[] | null; capOn(list: readonly TakeOffRow[] | null, itemId: string): { waits: boolean; floor?: boolean } };
  const orders = new Map<string, Row>();
  const namings: Naming[] = [];
  const firsts: FirstNaming[] = [];
  const waits = new Map<string, Wait>();
  const steps: Step[] = [];
  const paidOn = new Map<string, Paid>();
  let stepRead = 0;
  let dollarsBefore = world.game.view?.seats.You.dollars ?? -1;
  let named = "";
  let logRead = 0;
  let tick = 0;
  const stands = readStands(shop);
  while (tick < to && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    stands.after(tick);
    for (const o of shop.buying.queue) {
      let row = orders.get(o.orderId);
      if (!row) { row = { orderId: o.orderId, item: o.itemId, price: o.paidDollars, from: tick, lastPhase: o.phase, left: null, served: false, how: "" }; orders.set(o.orderId, row); }
      row.lastPhase = o.phase;
      // read only (B9922): the wait for room, and the tick the order is first seen paid for
      const wait = waits.get(o.orderId);
      if (o.phase === "waiting") {
        const w = wait ?? { order: o.orderId, item: o.itemId, price: o.paidDollars, from: tick, last: tick, most: 0, then: "" };
        w.last = tick;
        w.most = Math.max(w.most, shop.tick - o.phaseSinceTick);
        waits.set(o.orderId, w);
      } else if (wait && wait.then === "") wait.then = o.phase;
      if (o.paid && !paidOn.has(o.orderId)) paidOn.set(o.orderId, { tick, before: dollarsBefore, after: world.game.view?.seats.You.dollars ?? -1 });
    }
    const inLine = new Set(shop.buying.queue.map((o) => o.orderId));
    const leftNow = [...orders.values()].filter((row) => row.left === null && !inLine.has(row.orderId));
    const shortsNow = shop.raisedEvents.filter((e) => e.tick === world.tick && e.event === "buy.short").length;
    let unsaid = 0;
    for (const row of leftNow) {
      row.left = tick;
      row.served = row.lastPhase === "sliding";
      if (row.served) row.how = "served";
      else if (shop.fullOrders.some((f) => f.orderId === row.orderId)) row.how = "guard";
      else if (world.game.over) row.how = "night over";
      else { unsaid += 1; row.how = unsaid <= shortsNow ? "event" : "NO EVENT"; }
      const wait = waits.get(row.orderId);
      if (wait && wait.then === "") wait.then = `left the line (${row.how})`;
    }
    // the stand-in for the table's part of a take-off, as the tool has it
    const off = world.shop.takeOff;
    if (off && shop.tick >= off.since + TAKE_OFF.awayTicks) {
      const t = world.things.list.find((x) => x && x.id === off.thing);
      if (t && t.where !== "away") { t.where = "away"; t.heldBy = null; t.v = [0, 0, 0]; t.w = [0, 0, 0]; }
    }
    // a naming: the field holds a thing it did not hold on the tick before; it is for the first order in line
    const now = world.shop.takeOff ? `${world.shop.takeOff.thing}@${world.shop.takeOff.since}` : "";
    if (now && now !== named) {
      const first = shop.buying.queue[0];
      namings.push({ tick, thing: world.shop.takeOff!.thing, order: first?.orderId ?? "none", item: first?.itemId ?? "none", paid: first?.paid ?? false, dollars: world.game.view?.seats.You.dollars ?? -1, price: first?.paidDollars ?? -1 });
    }
    named = now;
    // every entry of the take-off's log, with the night as it stands after this tick (read only; B9922)
    for (; stepRead < shop.takeOffLog.length; stepRead++) {
      const l = shop.takeOffLog[stepRead];
      const o = shop.buying.queue.find((q) => q.orderId === l.orderId);
      const t = world.things.list.find((x) => x && x.id === l.thing);
      steps.push({ tick: l.tick - night.startTick, did: l.did, thing: String(l.thing), order: String(l.orderId), waited: o && o.phase === "waiting" ? shop.tick - o.phaseSinceTick : -1, paid: o?.paid ?? false, dollars: world.game.view?.seats.You.dollars ?? -1, price: o?.paidDollars ?? -1, where: t ? String(t.where) : "none" });
    }
    // the first thing named for an order: the rule's set, oldest first's run, and the fewest by trying every set
    for (; logRead < shop.takeOffLog.length; logRead++) {
      const l = shop.takeOffLog[logRead];
      if (l.did !== "named" || firsts.some((f) => f.order === l.orderId)) continue;
      const order = shop.buying.queue.find((o) => o.orderId === l.orderId);
      const list = inside.roomThings;
      if (!order || !list) continue;
      const things = takeOffChoices(list, () => true);
      let asks = 0;
      const without = (gone: readonly TakeOffRow[]) => { asks += 1; return inside.capOn(list.filter((t) => !gone.includes(t)), order.itemId); };
      const rule = takeOffSet(things, { waits: true }, without).map((t) => t.id);
      const ruleAsks = asks;
      let oldestFirst = 0;
      for (let n = 1; n <= things.length && oldestFirst === 0; n++) if (!without(things.slice(0, n)).waits) oldestFirst = n;
      let fewest = 0;
      for (let size = 1; size <= things.length && fewest === 0; size++) {
        for (let mask = 1; mask < 1 << things.length && fewest === 0; mask++) {
          const set = things.filter((_, i) => (mask >> i) & 1);
          if (set.length === size && !without(set).waits) fewest = size;
        }
      }
      firsts.push({ order: String(l.orderId), item: order.itemId, tick, rule, oldestFirst, fewest, asks: ruleAsks });
      expect(rule[0], `tick ${tick}: the thing named for ${l.orderId} is the oldest of the rule's set as this test reads the room`).toBe(l.thing);
      expect(ruleAsks, `tick ${tick}: asks of the cap for ${things.length} things that may go`).toBeLessThan(2 * Math.max(1, things.length));
    }
    dollarsBefore = world.game.view?.seats.You.dollars ?? -1;
  }
  return { tick, over: world.game.over, orders, namings, firsts, waits: [...waits.values()], steps, paidOn, done: shop.takeOffLog.filter((l) => l.did === "done"), startTick: night.startTick, stand: stands.say(`seed ${seed}'s night to tick ${to}, the head looking round, a stand-in table (tests/shop.takeoff-night.test.ts)`) };
};
type TakeOffRow = Parameters<typeof takeOffChoices>[0] extends readonly (infer T)[] | null | undefined ? T : never;

const tenNights: { seed: number; orders: number; unserved: Record<string, number>; taken: number; rule: number; oldestFirst: number; fewest: number }[] = [];

describe(`the take-off and the price on seed ${SEED}'s night, the head looking round (B1077, 1)`, () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it(`over the night to tick ${TO}: on every tick a thing is newly named to go, the order it is named for is paid or the player's dollars cover its price; and no thing taken off by hand was taken off for an order that then left the line unserved`, () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    const { tick, orders, namings, done, startTick } = playNight(SEED, TO);
    expect(tick, "the night runs past the order's end").toBe(TO);
    expect(namings.length, "things named to go on this night up to here").toBeGreaterThan(0);
    // (a) nothing is named for an order whose price the player's dollars do not cover on that tick
    for (const n of namings) expect(n.paid || n.dollars >= n.price, `tick ${n.tick}: ${n.thing} named for ${n.order} (${n.item}, $${n.price}, paid ${n.paid}) with the player's dollars at ${n.dollars}`).toBe(true);
    // (b) no thing taken off by hand was taken off for an order that then left the line unserved
    expect(done.length, "things taken off by hand on this night up to here").toBeGreaterThan(0);
    for (const l of done) {
      const o = orders.get(String(l.orderId));
      expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item}), which left the line on tick ${o?.left} served ${o?.served}`).toBe(true);
    }
    const unserved = [...orders.values()].filter((o) => o.left !== null && !o.served);
    console.log(`MEASURED seed ${SEED}'s night to tick ${TO}, the head looking round, a stand-in table: ${orders.size} orders in the line; things named to go ${namings.length} (${namings.map((n) => `tick ${n.tick} ${n.thing} for ${n.item} at $${n.dollars} against $${n.price}`).join("; ")}); taken off by hand ${done.length}; orders that left unserved ${unserved.length} (${unserved.map((o) => `${o.item} in line from ${o.from}, left on ${o.left} from ${o.lastPhase}`).join("; ") || "none"})`);
  }, 60_000);
});

/** The night of row (f): of the ten, one on which a thing is named, called off, named again and taken off (MEASURED Dec 17, 2026). */
const CONTROL_SEED = 8;
const covered = (s: { paid: boolean; dollars: number; price: number }): boolean => s.paid || s.dollars >= s.price;

describe(`seed ${SEED}'s night, the same seed and input, to its end: the wait for room on which nothing is named (B9922, B9932)`, () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it(`(e) an order stands first in line waiting for room; every thing named is named for an order that has waited TAKE_OFF.waitTicks (${TAKE_OFF.waitTicks}) on that tick; an order whose whole wait is shorter has no entry in the take-off's log; (a) and (b) hold`, () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    const { tick, over, orders, namings, waits, steps, paidOn, done, startTick } = playNight(SEED, NIGHT_BOUND);
    expect(over, `the night ends before tick ${NIGHT_BOUND} (it stood at ${tick})`).toBe(true);
    // the take-off's premise is on this night: an order first in line, the cap answering that it waits for room
    expect(waits.length, "orders that stood first in line waiting for room on this night").toBeGreaterThan(0);
    for (const w of waits) expect(w.most, `${w.item} (${w.order}) waiting from tick ${w.from}: the engine's clock of its wait`).toBeGreaterThan(0);
    // needed for a naming (not enough for one): the order has waited TAKE_OFF.waitTicks on the tick of the naming
    const named = steps.filter((s) => s.did === "named");
    expect(named.length, "the log's namings against the field's").toBe(namings.length);
    for (const s of named) expect(s.waited, `tick ${s.tick}: ${s.thing} named for ${s.order}, which had waited`).toBeGreaterThanOrEqual(TAKE_OFF.waitTicks);
    // so an order whose whole wait for room is shorter has nothing named for it, nor any other entry of the log
    const short = waits.filter((w) => w.most < TAKE_OFF.waitTicks);
    for (const w of short) expect(steps.filter((s) => s.order === w.order), `${w.item} (${w.order}) waited ${w.most} ticks in all, under ${TAKE_OFF.waitTicks}: the take-off's log for it`).toEqual([]);
    if (short.length === waits.length) expect(namings.length, "things named on a night with no wait of TAKE_OFF.waitTicks").toBe(0);
    // (a) and (b), the bars of the row above, on the whole night
    for (const n of namings) expect(n.paid || n.dollars >= n.price, `tick ${n.tick}: ${n.thing} named for ${n.order} (${n.item}, $${n.price}, paid ${n.paid}) with the player's dollars at ${n.dollars}`).toBe(true);
    for (const l of done) {
      const o = orders.get(String(l.orderId));
      expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item}), which left the line on tick ${o?.left} served ${o?.served}`).toBe(true);
    }
    console.log(`MEASURED seed ${SEED}'s night to its end, ${tick} ticks, the same seed and input: ${orders.size} orders in the line; waits for room ${waits.length} (${waits.map((w) => `${w.item} $${w.price} first in line waiting from tick ${w.from} to ${w.last}, ${w.most} ticks on the engine's clock against ${TAKE_OFF.waitTicks}, then ${w.then || "still waiting at the night's end"}, paid for on tick ${paidOn.get(w.order)?.tick ?? "none"} (dollars ${paidOn.get(w.order)?.before ?? "-"} to ${paidOn.get(w.order)?.after ?? "-"}), left the line on ${orders.get(w.order)?.left} served ${orders.get(w.order)?.served}`).join("; ")}); things named to go ${namings.length}; entries of the take-off's log ${steps.length}; taken off by hand ${done.length}`);
  }, 60_000);
});

describe(`seed ${CONTROL_SEED}'s night, the same input, to its end: a thing named, called off, named again and taken off for an order then paid for and served (B9932)`, () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it("(f) for one order the take-off's log reads named, called off, named, done; the price is covered at each naming and at the removal; the call-off comes before Sal's touch with the thing on the table; the thing is away inside the take-off's ticks; the order is paid for after it and served", () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    const { tick, over, orders, namings, waits, steps, paidOn, done, startTick } = playNight(CONTROL_SEED, NIGHT_BOUND);
    expect(over, `the night ends before tick ${NIGHT_BOUND} (it stood at ${tick})`).toBe(true);
    // the orders whose log reads: named, called off, named again, done
    const controls = [...new Set(steps.map((s) => s.order))].filter((id) => /(^| )named called_off( named called_off)* named done( |$)/.test(steps.filter((s) => s.order === id).map((s) => s.did).join(" ")));
    expect(controls.length, `orders with a take-off called off and then done (the log: ${steps.map((s) => `${s.tick} ${s.did} ${s.thing} for ${s.order}`).join("; ") || "empty"})`).toBeGreaterThan(0);
    const told: string[] = [];
    for (const id of controls) {
      const mine = steps.filter((s) => s.order === id);
      const o = orders.get(id);
      const wait = waits.find((w) => w.order === id);
      const paid = paidOn.get(id);
      expect(o, `${id} was seen in the line`).toBeDefined();
      expect(wait, `${id} stood first in line waiting for room`).toBeDefined();
      for (let i = 0; i < mine.length; i++) {
        const s = mine[i];
        const before = i > 0 ? mine[i - 1] : null;
        if (s.did === "named") {
          // the premise: it has waited TAKE_OFF.waitTicks; (a): the price is covered on the tick of the naming
          expect(s.waited, `tick ${s.tick}: ${s.thing} named for ${id}, which had waited`).toBeGreaterThanOrEqual(TAKE_OFF.waitTicks);
          expect(covered(s), `tick ${s.tick}: ${s.thing} named for ${id} ($${s.price}, paid ${s.paid}) with the player's dollars at ${s.dollars}`).toBe(true);
          expect(s.where, `tick ${s.tick}: ${s.thing} as it is named`).toBe("table");
        }
        if (s.did === "called_off") {
          // before Sal's touch, the thing where it stood: nothing left the felt for nothing
          expect(before?.did, `tick ${s.tick}: the entry before the call-off`).toBe("named");
          expect(s.thing, `tick ${s.tick}: the thing called off`).toBe(before?.thing);
          expect(s.tick - (before?.tick ?? s.tick), `tick ${s.tick}: ${s.thing} called off this long after its naming`).toBeLessThan(TAKE_OFF.touchTicks);
          expect(s.where, `tick ${s.tick}: ${s.thing} as it is called off`).toBe("table");
        }
        if (s.did === "done") {
          // the removal: the thing named last is out of the room, inside the take-off's own ticks, the price covered
          expect(before?.did, `tick ${s.tick}: the entry before the removal`).toBe("named");
          expect(s.thing, `tick ${s.tick}: the thing taken off`).toBe(before?.thing);
          expect(s.where, `tick ${s.tick}: ${s.thing} as the take-off is done`).toBe("away");
          expect(s.tick - (before?.tick ?? s.tick), `tick ${s.tick}: ${s.thing} done this long after its naming`).toBeGreaterThanOrEqual(TAKE_OFF.restTicks);
          expect(s.tick - (before?.tick ?? s.tick), `tick ${s.tick}: ${s.thing} done this long after its naming`).toBeLessThan(TAKE_OFF.giveUpTicks);
          expect(covered(s), `tick ${s.tick}: ${s.thing} taken off for ${id} ($${s.price}, paid ${s.paid}) with the player's dollars at ${s.dollars}`).toBe(true);
        }
      }
      // the order: paid for after the removal, the player's dollars down by its price or more on that tick, and served
      const last = mine[mine.length - 1];
      expect(paid, `${id} was paid for`).toBeDefined();
      expect(paid!.tick, `${id} paid for on this tick, the removal done on ${last.tick}`).toBeGreaterThanOrEqual(last.tick);
      expect(paid!.before - paid!.after, `${id} ($${o!.price}): the player's dollars ${paid!.before} to ${paid!.after} on the tick it is paid for`).toBeGreaterThanOrEqual(o!.price);
      expect(o!.left !== null && o!.served, `${id} (${o!.item}) left the line on tick ${o!.left} served ${o!.served}`).toBe(true);
      told.push(`${o!.item} $${o!.price} (${id}) in line from tick ${o!.from}, first in line waiting from ${wait!.from} to ${wait!.last} (${wait!.most} ticks on the engine's clock), then ${wait!.then}: ${mine.map((s) => `${s.tick} ${s.did} ${s.thing} (waited ${s.waited}, dollars ${s.dollars}, paid ${s.paid}, the thing ${s.where})`).join("; ")}; paid for on ${paid!.tick} (dollars ${paid!.before} to ${paid!.after}); left the line on ${o!.left} served ${o!.served}`);
    }
    // (a) and (b), the bars of the first row, on the whole night
    expect(namings.length, "things named to go on this night").toBeGreaterThan(0);
    for (const n of namings) expect(n.paid || n.dollars >= n.price, `tick ${n.tick}: ${n.thing} named for ${n.order} (${n.item}, $${n.price}, paid ${n.paid}) with the player's dollars at ${n.dollars}`).toBe(true);
    expect(done.length, "things taken off by hand on this night").toBeGreaterThan(0);
    for (const l of done) {
      const o = orders.get(String(l.orderId));
      expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item}), which left the line on tick ${o?.left} served ${o?.served}`).toBe(true);
    }
    const others = waits.filter((w) => !controls.includes(w.order));
    console.log(`MEASURED seed ${CONTROL_SEED}'s night to its end, ${tick} ticks: ${orders.size} orders in the line; take-offs called off and then done ${controls.length}: ${told.join(" | ")}. Other waits for room ${others.length} (${others.map((w) => `${w.item} $${w.price} waiting from ${w.from} to ${w.last}, ${w.most} ticks, then ${w.then || "still waiting at the night's end"}; the log for it: ${steps.filter((s) => s.order === w.order).map((s) => `${s.tick} ${s.did}`).join(", ") || "none"}`).join("; ") || "none"}); things named ${namings.length}; taken off by hand ${done.length}`);
  }, 60_000);
});

describe("the ten nights, the head looking round, a stand-in table (B1094, 2 and 3)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    it(`seed ${seed}'s night to its end: every order that leaves the line unserved raises buy.short on that tick, or was dropped by the guard, or left as the night ended; for every order with a take-off the rule's set is no larger than oldest first's run and no smaller than the fewest by trying every set; no thing is named for an order the dollars do not cover, and none is taken off for an order then unserved`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const { tick, over, orders, namings, firsts, done, startTick, stand } = playNight(seed, NIGHT_BOUND);
      console.log(stand);
      expect(over, `the night ends before tick ${NIGHT_BOUND} (it stood at ${tick})`).toBe(true);
      const unserved = [...orders.values()].filter((o) => o.left !== null && !o.served);
      // (c)
      for (const o of unserved) expect(o.how, `${o.item} (${o.orderId}) in line from tick ${o.from}, left unserved on tick ${o.left} from ${o.lastPhase}`).not.toBe("NO EVENT");
      // (a) and (b), on every night
      for (const n of namings) expect(n.paid || n.dollars >= n.price, `tick ${n.tick}: ${n.thing} named for ${n.order} (${n.item}, $${n.price}) with the player's dollars at ${n.dollars}`).toBe(true);
      for (const l of done) {
        const o = orders.get(String(l.orderId));
        expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item})`).toBe(true);
      }
      // (d)
      for (const f of firsts) {
        expect(f.fewest, `tick ${f.tick} ${f.item}: some set makes room`).toBeGreaterThan(0);
        expect(f.rule.length, `tick ${f.tick} ${f.item}: the rule's set ${f.rule.join("+")} against oldest first's ${f.oldestFirst}`).toBeLessThanOrEqual(f.oldestFirst);
        expect(f.rule.length, `tick ${f.tick} ${f.item}: the rule's set ${f.rule.join("+")} against the fewest ${f.fewest}`).toBeGreaterThanOrEqual(f.fewest);
      }
      const how = (h: string): number => unserved.filter((o) => o.how === h).length;
      const sum = (pick: (f: FirstNaming) => number): number => firsts.reduce((a, f) => a + pick(f), 0);
      const row = { seed, orders: orders.size, unserved: { event: how("event"), guard: how("guard"), "night over": how("night over"), "NO EVENT": how("NO EVENT") }, taken: done.length, rule: sum((f) => f.rule.length), oldestFirst: sum((f) => f.oldestFirst), fewest: sum((f) => f.fewest) };
      tenNights.push(row);
      console.log(`MEASURED seed ${seed}, ${tick} ticks: ${orders.size} orders; left unserved ${unserved.length} (with buy.short ${row.unserved.event}, by the guard ${row.unserved.guard}, as the night ended ${row.unserved["night over"]}, with no event ${row.unserved["NO EVENT"]}): ${unserved.map((o) => `${o.item} from ${o.from} left ${o.left} ${o.lastPhase} ${o.how}`).join("; ") || "none"}. Orders with a take-off ${firsts.length}: ${firsts.map((f) => `${f.item} on tick ${f.tick}: the rule ${f.rule.length} (${f.rule.join("+")}), oldest first ${f.oldestFirst}, the fewest ${f.fewest}, ${f.asks} asks`).join("; ") || "none"}. Things taken off by hand ${done.length}.`);
    }, 60_000);
  }

  it("over the nights played above: the things the rule takes are no more than oldest first would take, and no order left with no event", () => {
    expect(tenNights.length, "nights played in this run of the file").toBeGreaterThan(0);
    const sum = (pick: (r: (typeof tenNights)[number]) => number): number => tenNights.reduce((a, r) => a + pick(r), 0);
    expect(sum((r) => r.rule)).toBeLessThanOrEqual(sum((r) => r.oldestFirst));
    expect(sum((r) => r.rule)).toBeGreaterThanOrEqual(sum((r) => r.fewest));
    expect(sum((r) => r.unserved["NO EVENT"])).toBe(0);
    console.log(`MEASURED over ${tenNights.length} nights (seeds ${tenNights.map((r) => r.seed).join(", ")}): orders ${sum((r) => r.orders)}; left unserved with buy.short ${sum((r) => r.unserved.event)}, by the guard ${sum((r) => r.unserved.guard)}, as the night ended ${sum((r) => r.unserved["night over"])}, with no event ${sum((r) => r.unserved["NO EVENT"])}; things taken off by hand ${sum((r) => r.taken)}; at the first naming of each order: the rule's sets ${sum((r) => r.rule)} things, oldest first ${sum((r) => r.oldestFirst)}, the fewest by trying every set ${sum((r) => r.fewest)}`);
  });
});
