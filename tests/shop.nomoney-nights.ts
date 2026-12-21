// THE NIGHTS OF tests/shop.nomoney.test.ts, PLAYED: the file's own player of a whole autoplayed night with the menu
// pressed round, taken out of the test file on Dec 7, 2026 (the lead's B2863, 3) so that the tool that finds the
// file's pins again (tests/shop.nomoney.pins.tool.ts) plays the very nights the rows read. Nothing of the player
// is changed but this: the two lines that read the engine's own lists on the tick an order leaves were vitest's
// expect and are a thrown Error with the same words, so that the tool needs no test runner; a row fails on it as
// it did.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { plateFromWorld, plateText } from "../src/shop/plate";
import { readStands } from "./shop.stand-helper";
import type { World } from "../src/core/world";
import type { ShopEngine } from "../src/shop/engine";

export const PLATE_TICKS = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
export const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
/** The head of the ten nights (tests/shop.takeoff-table.test.ts): 600 ticks on the table, round to 170 degrees at 8 a tick, 60 ticks there, back. */
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};

export interface Left {
  item: ShopItemId;
  /** The tick it was first in the queue, from the night's start. */
  pressed: number;
  /** The tick it left the queue with no thing handed over. */
  left: number;
  /** The player's dollars on that tick, by the game. */
  dollars: number;
  price: number;
  /** "short": by the serve's buy.short; "guard": taken off by the guard. */
  by: "short" | "guard";
  /** The plate's words, from the world alone, on the tick it left, and on how many of the next ticks they stayed so. */
  word: string;
  ticksSaid: number;
  /** The plate's words on the first tick they changed. */
  after: string;
  /** Ticks on which the engine's plate and the world's differed. */
  apart: number;
  /** The events the shop raised on the tick it left. */
  events: string[];
  /** The events the shop raised on the tick before it. */
  eventsBefore: string[];
  /** The tick the last G1.02 began before the tick it left, from the night's start; null when none had. */
  lastG102: number | null;
  /** Each line of the moment G1.m02 that began from the tick it left to 180 ticks on, as `id@tick`. */
  earLines: string[];
  /** On how many of those ticks world.talk.coming held a line of that moment. */
  earComing: number;
  /** How many buy.short the shop had raised in the night before the tick it left. */
  shortsBefore: number;
  /** How many orders the engine's list of those that left for want of dollars names on the tick it left. */
  shortsListed: number;
}

/** The talk's lockout in ticks: a line said less than this long ago is not said again (src/talk/engine.ts). */
export const LOCKOUT_TICKS = secondsToTicks(config.talk.lockoutSeconds, config);
export const EAR_LINE = "G1.02";
export const EAR_MOMENT = "G1.m02";

/** B10263. This order of six valid presses spends the entire starting wallet. On the
 * current table seed 18 runs short on the tonic, not the lighter. Keep seed 18 in
 * the ordinary rotating-menu suite; seed 4 keeps this separate, first-refusal case. */
export const MADE_SEED = 4;
export const MADE_EAR_TICKS = 1200;
export const MADE = [
  { tick: 30, item: "boombox" }, { tick: 60, item: "camera" },
  { tick: 90, item: "extinguisher" }, { tick: 120, item: "bottle_rocket" },
  { tick: 150, item: "tonic" }, { tick: 180, item: "lighter" },
] as const satisfies readonly { tick: number; item: ShopItemId }[];

interface Bill {
  wagers?: {tick: number; move: string; dollars: number}[];
  offers: string[];
  debits: { item: string; dollars: number; tick: number }[];
  antes: { dollars: number; tick: number }[];
  deliveries: { item: string; dollars: number }[];
}

/**
 * An autoplay night with the whole menu pressed round, one press every 300 ticks from tick 30, played to `upTo`:
 * every order that left unserved. With `only`, those presses of Buy and no other. `earTicks`: for how many ticks
 * from the tick an order left the lines of G1.m02 that begin are kept.
 */
/** What else a night gave, for a row that asks: the orders served, the guard's orders, the last tick, whether it was over. */
export interface Tally {
  /** Optional cross-check of the queue against the prices, the game and the delivery history. */
  bill?: Bill;
  /** A reply may belong to a previous rejected tap. Keep the cause as well as the first word.
   * observed is the step after the engine ran; raised and began are on the script's clock. */
  replies?: { speaker: string; line: string; moment: string | null; raised: number | null; began: number; observed: number }[];
  /** Engine clock of every buy.short, including taps that never became orders. */
  shortTicks?: number[];
  /** Asked for by giving an empty list: each voice of the lost-keys farewell (B12.m04), in the order it began, on
   * the night's clock. `cut` is the tick it was cut on, null when it ran whole; `heard` the last step it was speaking on. */
  farewell?: { line: string; speaker: string; began: number; end: number; cut: number | null; heard: number }[];
  /** Read with `farewell`: the first step the game says the night is over, the first step the game is over, and the reason. */
  ending?: { nightOver: number; gameOver: number; reason: string };
  served: { item: ShopItemId; pressed: number; served: number }[];
  byTheGuard: number;
  lastTick: number;
  over: boolean;
  /** Asked for by giving an empty list: each press of Buy that made no order, with the shop's events on its tick and the tick before, the player's dollars, the orders standing, and what the shop counts free to spend (his dollars off the pot less the prices of the unpaid orders that wait) against the thing's price. */
  noOrder?: { item: string; pressed: number; events: string[]; dollars: number; standing: number; free: number; price: number; nightOver: boolean }[];
}
export interface NightCues {
  buy?: (now: number, rotating: ShopItemId | undefined) => ShopItemId | undefined;
  after?: (tick: number, world: Readonly<World>, shop: Readonly<ShopEngine>) => void;
}
export const playNight = (seed: number, sweep: boolean, upTo: number, only?: readonly { tick: number; item: ShopItemId }[], earTicks = PLATE_TICKS, tally?: Tally, from = "tests/shop.nomoney.test.ts", cues?: NightCues): Left[] => {
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      if (sweep) {
        const yaw = sweepYaw(now);
        inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      }
      const n = (now - 30) / 300;
      if (only) {
        for (const press of only) if (now === press.tick) {
          tally?.bill?.offers.push(plateText(plateFromWorld(w.shop, press.item)));
          inputs.presses.push(`shop.buy:${press.item}`);
        }
      } else if (cues?.buy) {
        const item = cues.buy(now, n >= 0 && Number.isInteger(n) ? items[(n + seed) % items.length] : undefined);
        if (item) inputs.presses.push(`shop.buy:${item}`);
      } else if (n >= 0 && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
      return inputs;
    },
  });
  const seen = new Map<string, { item: ShopItemId; pressed: number; phase: string }>();
  const out: Left[] = [];
  const open: Left[] = [];
  const g102: number[] = [];
  const stands = readStands(shop);
  while (w.tick - night.startTick < upTo && !w.game.over) {
    night.engine.step(1);
    const tick = w.tick - night.startTick;
    if (tally?.bill) for (const ev of w.game.happenings) {
      if (ev.kind === "move" && ev.seat === "You") tally.bill.wagers?.push({tick, move:ev.move, dollars:ev.dollars});
      if (ev.kind === "money_spent" && ev.to === "house") tally.bill.debits.push({ item: ev.what, dollars: ev.dollars, tick });
      if (ev.kind === "ante_paid" && ev.seat === "You") tally.bill.antes.push({ dollars: ev.dollars, tick });
    }
    stands.after(tick);
    cues?.after?.(tick, w, shop);
    if (tally?.farewell) {
      for (const v of w.talk.speaking) {
        if (v.momentId !== "B12.m04") continue;
        const began = v.startTick - night.startTick;
        const row = tally.farewell.find((f) => f.began === began && f.line === v.lineId);
        const cut = v.cutTick === null ? null : v.cutTick - night.startTick;
        if (row) Object.assign(row, { cut: cut ?? row.cut, heard: tick });
        else tally.farewell.push({ line: v.lineId, speaker: v.speaker, began, end: v.endTick - night.startTick, cut, heard: tick });
      }
      tally.ending ??= { nightOver: -1, gameOver: -1, reason: "" };
      if (w.game.view?.nightOver && tally.ending.nightOver < 0) { tally.ending.nightOver = tick; tally.ending.reason = String(w.game.view.nightEndReason ?? ""); }
      if (w.game.over && tally.ending.gameOver < 0) tally.ending.gameOver = tick;
    }
    const begun = w.talk.started.filter((s) => s.lineId === EAR_LINE || s.momentId === EAR_MOMENT);
    if (tally?.replies) for (const s of begun) tally.replies.push({
      speaker: s.speaker, line: s.lineId, moment: s.momentId, observed: tick,
      raised: s.setOffTick === undefined ? null : s.setOffTick - night.startTick,
      began: s.startTick - night.startTick,
    });
    const standing = seen.size;
    for (const o of shop.buying.queue) {
      const row = seen.get(o.orderId) ?? { item: o.itemId, pressed: tick, phase: o.phase };
      row.phase = o.phase;
      seen.set(o.orderId, row);
    }
    if (tally?.noOrder) {
      for (const press of w.hands.presses) {
        if (!press.startsWith("shop.buy:")) continue;
        const item = press.slice("shop.buy:".length);
        if ([...seen.values()].some((row) => row.item === item && row.pressed === tick)) continue;
        tally.noOrder.push({ item, pressed: tick, events: shop.raisedEvents.filter((e) => e.tick === w.tick || e.tick === w.tick - 1).map((e) => e.event), dollars: w.game.view?.seats.You.dollars ?? -1, standing, free: shop.availableDollars, price: SHOP_ITEMS.find((i) => i.id === item)?.price ?? -1, nightOver: w.game.over || w.game.view?.nightOver === true });
      }
    }
    const inQueue = new Set(shop.buying.queue.map((o) => o.orderId));
    for (const [orderId, row] of seen) {
      if (inQueue.has(orderId)) continue;
      seen.delete(orderId);
      if (row.phase === "sliding") tally?.served.push({ item: row.item, pressed: row.pressed, served: tick });
      if (row.phase === "sliding" || w.game.over || w.game.view?.nightOver === true) continue;
      const left: Left = {
        item: row.item,
        pressed: row.pressed,
        left: tick,
        dollars: w.game.view?.seats.You.dollars ?? -1,
        price: SHOP_ITEMS.find((i) => i.id === row.item)!.price,
        by: shop.fullOrders.some((d) => d.orderId === orderId) ? "guard" : "short",
        word: plateText(plateFromWorld(w.shop, row.item)),
        ticksSaid: 0,
        after: "",
        apart: 0,
        events: shop.raisedEvents.filter((e) => e.tick === w.tick).map((e) => e.event),
        eventsBefore: shop.raisedEvents.filter((e) => e.tick === w.tick - 1).map((e) => e.event),
        lastG102: g102.filter((t) => t < tick).pop() ?? null,
        earLines: [],
        earComing: 0,
        shortsBefore: shop.raisedEvents.filter((e) => e.event === "buy.short" && e.tick < w.tick).length,
        shortsListed: shop.shortOrders.filter((d) => d.tick === w.tick).length,
      };
      // the engine's own lists name it once, on this tick
      const list = left.by === "guard" ? shop.fullOrders : shop.shortOrders;
      const named = list.filter((d) => d.orderId === orderId).map((d) => d.tick - night.startTick);
      if (named.length !== 1 || named[0] !== tick) throw new Error(`${row.item} (${orderId}) in the engine's list of orders that left ${left.by === "guard" ? "by the guard" : "for want of dollars"}: on ticks [${named.join(", ")}], and it left the queue on ${tick}`);
      if ((left.by === "guard" ? shop.shortOrders : shop.fullOrders).some((d) => d.orderId === orderId)) throw new Error(`${row.item} (${orderId}) is in the other list of the engine's too`);
      out.push(left);
      open.push(left);
    }
    for (const row of out) {
      if (tick - row.left > earTicks) continue;
      for (const s of begun) row.earLines.push(`${s.lineId}@${s.startTick - night.startTick}`);
      if (w.talk.coming.some((s) => s.lineId === EAR_LINE || s.momentId === EAR_MOMENT)) row.earComing += 1;
    }
    for (const s of begun) if (s.lineId === EAR_LINE) g102.push(s.startTick - night.startTick);
    for (const row of open) {
      if (row.after !== "") continue;
      const now = plateText(plateFromWorld(w.shop, row.item));
      if (JSON.stringify(shop.plate(row.item)) !== JSON.stringify(plateFromWorld(w.shop, row.item))) row.apart += 1;
      if (now === row.word) row.ticksSaid += 1;
      else row.after = now;
    }
  }
  if (tally) {
    if (tally.shortTicks) tally.shortTicks = shop.raisedEvents.filter(e => e.event === "buy.short").map(e => e.tick - night.startTick);
    if (tally.bill) tally.bill.deliveries = shop.buying.purchaseHistory.map(o => ({ item: o.itemId, dollars: o.priceDollars }));
    tally.byTheGuard = shop.fullOrders.length;
    tally.lastTick = w.tick - night.startTick;
    tally.over = Boolean(w.game.over);
  }
  console.log(stands.say(`seed ${seed}'s night to tick ${w.tick - night.startTick}, ${sweep ? "the head looking round" : "the head still"}${only ? ", the presses made up" : ""} (${from})`));
  return out;
};

/** Same preconditions in the pin finder and the test. The queue losing a sliding
 * row does not by itself prove that Sal delivered it, or that it was paid for. */
export const playMadeNight = (upTo: number, from?: string) => {
  const bill: Bill = { offers: [], debits: [], antes: [], deliveries: [] };
  const tally: Tally = { served: [], byTheGuard: -1, lastTick: -1, over: false, noOrder: [], bill };
  const got = playNight(MADE_SEED, false, upTo, MADE, MADE_EAR_TICKS, tally, from);
  const left = got[0]?.left;
  const firstFive = MADE.slice(0, -1);
  const problem =
    left === undefined || tally.lastTick < left + MADE_EAR_TICKS ? "did not observe the entire first-refusal window" :
    bill.offers.length !== MADE.length || bill.offers.some(p => p !== "BUY") || tally.noOrder!.length ? "not all six presses made orders from BUY" :
    tally.byTheGuard !== 0 || tally.served.length !== firstFive.length || bill.debits.length !== firstFive.length ||
      bill.deliveries.length !== firstFive.length ? "not exactly five charges, deliveries and serves with no guard drop" :
    firstFive.some(({ item, tick }, i) => {
      const s = tally.served[i], d = bill.debits[i], h = bill.deliveries[i];
      const price = SHOP_ITEMS.find(row => row.id === item)!.price;
      return s.item !== item || s.pressed !== tick + 1 || s.served >= left || d.item !== item ||
        d.tick < s.pressed || d.tick > s.served || d.dollars !== price || h.item !== item || h.dollars !== price;
    }) ? "the first five presses, charges and deliveries do not agree before the refusal" :
    !bill.antes.some(a => a.tick > MADE[5].tick + 1 && a.tick < left && a.dollars === 10) ? "no $10 ante while the lighter waited" :
    null;
  return { got, tally, bill, problem };
};
