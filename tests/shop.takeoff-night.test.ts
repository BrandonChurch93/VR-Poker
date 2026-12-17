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
// THE NIGHT IS FOUND, NOT WRITTEN (Dec 17, 2026, the lead's order of 7:08 MT after B10266). A HISTORICAL NOTE, not
// a promise that it is still so: MEASURED on bd89d6abae and on 5e0e4eadbe, seed 7's whole night, 14,016 ticks and
// 8 orders, has NO take-off (its firecrackers wait for room from tick 6,064 and room comes by itself on 6,237, 173
// ticks, before any naming is due), so the row was red on its own bar as seed 2's was. Of the ten, seeds 1, 2, 4
// and 9 hold a take-off by hand there. The row no longer writes a seed or a tick: it plays the ten nights in their
// order, each until a thing has been taken off by hand, every order a thing was taken off for has left the line,
// and an order has left the line unserved with its plate's 180 ticks over, or to the night's end, and reads (a)
// and (b) on the first night that came to that. The bars are the same: things named > 0, (a), things taken off by
// hand > 0, (b), and the night ran past the order's end; and each order a thing was taken off for is asked to have
// left the line, so (b) is read on its end. The ten nights are played whole below as before.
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
// This file stands alone because the list once read cannot be unread in the same process.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { TAKE_OFF, takeOffChoices, takeOffSet } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";
import { readStands } from "./shop.stand-helper";

/** The ten nights, in the order the row tries them. */
const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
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

/** The plate of an order that left unserved stands this many ticks more (seed 7's was read to 4,891 + 180; seed 2's night to 17,700). */
const PLATE_TICKS = 180;
/** No night of the ten is this long (the longest measured: 33,124 ticks). */
const NIGHT_BOUND = 60_000;

interface Row { orderId: string; item: string; price: number; from: number; lastPhase: string; left: number | null; served: boolean; how: "" | "served" | "event" | "guard" | "night over" | "NO EVENT" }
interface Naming { tick: number; thing: string; order: string; item: string; paid: boolean; dollars: number; price: number }
interface FirstNaming { order: string; item: string; tick: number; rule: string[]; oldestFirst: number; fewest: number; asks: number }

/** One of the ten nights, the head looking round, a stand-in for the table's part of a take-off. */
const playNight = (seed: number, to: number, cameTo?: (tick: number, orders: ReadonlyMap<string, Row>, takenFor: readonly string[]) => boolean) => {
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
  let named = "";
  let logRead = 0;
  let tick = 0;
  const stands = readStands(shop);
  let came = false;
  while (tick < to && !world.game.over && !came) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    stands.after(tick);
    for (const o of shop.buying.queue) {
      let row = orders.get(o.orderId);
      if (!row) { row = { orderId: o.orderId, item: o.itemId, price: o.paidDollars, from: tick, lastPhase: o.phase, left: null, served: false, how: "" }; orders.set(o.orderId, row); }
      row.lastPhase = o.phase;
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
    if (cameTo) came = cameTo(tick, orders, shop.takeOffLog.filter((l) => l.did === "done").map((l) => String(l.orderId)));
  }
  return { came, tick, over: world.game.over, orders, namings, firsts, done: shop.takeOffLog.filter((l) => l.did === "done"), startTick: night.startTick, stand: stands.say(`seed ${seed}'s night to tick ${to}, the head looking round, a stand-in table (tests/shop.takeoff-night.test.ts)`) };
};
type TakeOffRow = Parameters<typeof takeOffChoices>[0] extends readonly (infer T)[] | null | undefined ? T : never;

const tenNights: { seed: number; orders: number; unserved: Record<string, number>; taken: number; rule: number; oldestFirst: number; fewest: number }[] = [];

describe("the take-off and the price on the first of the ten nights that holds a take-off by hand, the head looking round (B1077, 1)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it("over that night to the end of the plate of an order that left it unserved: on every tick a thing is newly named to go, the order it is named for is paid or the player's dollars cover its price; and no thing taken off by hand was taken off for an order that then left the line unserved", () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    // the stage, by the room: a thing taken off by hand; every order a thing was taken off for gone from the line
    // (so (b) is read on its end, not on an order still waiting); and an order that left unserved, its plate's ticks over
    const bothHalves = (at: number, line: ReadonlyMap<string, Row>, takenFor: readonly string[]): boolean =>
      takenFor.length > 0 &&
      takenFor.every((id) => { const o = line.get(id); return o !== undefined && o.left !== null; }) &&
      [...line.values()].some((o) => o.left !== null && !o.served && at >= o.left + PLATE_TICKS);
    let night = playNight(TEN[0], NIGHT_BOUND, bothHalves);
    let SEED: number = TEN[0];
    const tried: string[] = [`seed ${SEED} ${night.came ? "came to it on" : "did not, ended on"} tick ${night.tick}`];
    for (const seed of TEN.slice(1)) {
      if (night.came) break;
      night = playNight(seed, NIGHT_BOUND, bothHalves);
      SEED = seed;
      tried.push(`seed ${seed} ${night.came ? "came to it on" : "did not, ended on"} tick ${night.tick}`);
    }
    const { tick, orders, namings, done, startTick } = night;
    const TO = tick;
    expect(night.came, `the night runs past the order's end (${tried.join("; ")})`).toBe(true);
    expect(namings.length, "things named to go on this night up to here").toBeGreaterThan(0);
    // (a) nothing is named for an order whose price the player's dollars do not cover on that tick
    for (const n of namings) expect(n.paid || n.dollars >= n.price, `tick ${n.tick}: ${n.thing} named for ${n.order} (${n.item}, $${n.price}, paid ${n.paid}) with the player's dollars at ${n.dollars}`).toBe(true);
    // (b) no thing taken off by hand was taken off for an order that then left the line unserved
    expect(done.length, "things taken off by hand on this night up to here").toBeGreaterThan(0);
    for (const l of done) {
      const o = orders.get(String(l.orderId));
      expect(o?.left ?? null, `${l.thing} was taken off for ${l.orderId} (${o?.item}): that order has left the line by tick ${tick}, so its end is read`).not.toBeNull();
      expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item}), which left the line on tick ${o?.left} served ${o?.served}`).toBe(true);
    }
    const unserved = [...orders.values()].filter((o) => o.left !== null && !o.served);
    console.log(`MEASURED seed ${SEED}'s night to tick ${TO}, the head looking round, a stand-in table: ${orders.size} orders in the line; things named to go ${namings.length} (${namings.map((n) => `tick ${n.tick} ${n.thing} for ${n.item} at $${n.dollars} against $${n.price}`).join("; ")}); taken off by hand ${done.length}; orders that left unserved ${unserved.length} (${unserved.map((o) => `${o.item} in line from ${o.from}, left on ${o.left} from ${o.lastPhase}`).join("; ") || "none"})`);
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
