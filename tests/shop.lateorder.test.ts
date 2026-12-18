// A LATE ORDER PAID FOR, AND THE NIGHT'S END (the lead's B11368 and B11371; rulings B813, B907 2a, B1345 2, B1650 4).
//
// No rule is added and none is changed: these rows read the shop's own queue (src/shop/buying.ts) and say what it
// does with an order that is paid for and not yet the player's.
//
//   1. THE GUARD AND A PAID ORDER (B11368). A made-up night on the queue's own step, the gate given tick by tick
//      (as tests/shop.guard-salfree.test.ts): the reach begins on the first tick the order's FREE ticks reach the
//      limit and on no tick before; a night that ends one tick before, on, or one tick after that tick gives the
//      price back once.
//   2. TWO ORDERS. The queue asks one price at a time: with two orders pressed, on no tick are two paid for and
//      not handed over. A FORCED queue (the second marked paid by this file's own hand, which no step of the shop
//      does) is then ended, to read the cleanup: each price back once, the thing in its slide named to go.
//   3. THE JOINED ENGINE. Seed 1's live night (as tests/shop.heldback.test.ts): the player's whole pile spent on
//      boomboxes, one more than lie by the floor, and one more pressed behind them. The last paid order ends in
//      one way, once: held by the head to the night's end and given back; in the reach at the night's end and
//      given back; or handed over before it.
//
// NO TICK IS WRITTEN HERE BUT THE PRESSES' OWN: the limit, the reach, the slide, the keys' hold and the prices are
// read from the config, and the ticks of a night are read from the night itself, by state.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { guardClockTicks, stepServeQueue, type ServeGate } from "../src/shop/buying";
import { SHOP_CAP, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { priceInStacks, secondsToTicks } from "../src/shop/catalog";
import { createShopEngine, type ShopEngine } from "../src/shop/engine";
import { gameNumbers } from "../src/game/numbers";

const n = gameNumbers();
const ITEM = "boombox";
const PRICE_STACKS = priceInStacks(ITEM);
const PRICE = PRICE_STACKS * n.stackValue;
const LIMIT = secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config);
const REACH = secondsToTicks(config.shop.reachUnderSeconds, config);
const SLIDE = secondsToTicks(config.shop.slideAcrossSeconds, config);
const KEYS_HOLD = Math.round(n.keysHoldSeconds * config.clock.tickHz);

// ---------------------------------------------------------------------------------------------------------------
// 1 and 2: the queue's own step, the gate given here.
// ---------------------------------------------------------------------------------------------------------------
const PRESS = 10;
const OLD = "bought.old";
/** Sal is kept from the order on these ticks, each stretch by one reason of the gate's own (B1650, 4; B8470). */
const KEPT: readonly (readonly [from: number, ticks: number, why: Partial<ServeGate>])[] = [
  [PRESS + Math.floor(LIMIT / 5), Math.floor(LIMIT / 4), { level1TalkActive: true }],
  [PRESS + Math.floor((3 * LIMIT) / 5), Math.floor(LIMIT / 12), { salDealing: true }],
  [PRESS + Math.floor((4 * LIMIT) / 5), Math.floor(LIMIT / 25), { salTakesMoney: true }],
  [PRESS + Math.floor((9 * LIMIT) / 10), Math.floor(LIMIT / 60), { tableWaitsOnSal: true }],
];
const keptOn = (tick: number) => KEPT.find(([from, ticks]) => tick >= from && tick < from + ticks) ?? null;
const KEPT_TICKS = KEPT.reduce((sum, [, ticks]) => sum + ticks, 0);
/** The tick the reach is due, counted here and not taken from the shop: the first on which the free ticks after the press number the limit. */
const DUE = (() => {
  let free = 0;
  for (let tick = PRESS + 1; ; tick++) {
    if (!keptOn(tick)) free++;
    if (free >= LIMIT) return tick;
  }
})();

interface QueueNight {
  phaseAt: Map<number, string>;
  clockAt: Map<number, number>;
  spends: number[];
  named: string[];
  under: number[];
  delivered: number[];
  givenBack: string[];
  pastAsked: number[];
  full: number;
  mostPaidOpen: number;
  left: number | null;
}

/** One order pressed on PRESS, paid for while it waits for room; the head holds the room all night. The night is over from `overFrom`. */
const guardNight = (overFrom: number | null, upTo: number): QueueNight => {
  const shop = createShopEngine({ wallet: { looseStacks: 4 * PRICE_STACKS, rolls: 0, potDollars: 0 } });
  const q: QueueNight = { phaseAt: new Map(), clockAt: new Map(), spends: [], named: [], under: [], delivered: [], givenBack: [], pastAsked: [], full: 0, mostPaidOpen: 0, left: null };
  let orderId = "";
  let uid = "";
  for (let tick = 1; tick <= upTo; tick++) {
    if (tick === PRESS) {
      shop.tick = tick;
      const order = shop.buyDirect(ITEM).order!;
      orderId = order.orderId;
      uid = order.uid;
    }
    // The cap has room only when it is asked with the head holding nothing back: the guard's paid order (B907, 2a).
    const cap = (_item: string, headHoldsNothing = false) => {
      if (!headHoldsNothing) return { go: [], waits: true };
      q.pastAsked.push(tick);
      return { go: [OLD], waits: false };
    };
    const gate: ServeGate = {
      level1TalkActive: false,
      salDealing: false,
      ...(keptOn(tick)?.[2] ?? {}),
      ...(orderId ? { priceBeforeRoomFor: orderId } : {}),
      ...(overFrom !== null && tick >= overFrom ? { nightOver: true } : {}),
    };
    const out = stepServeQueue(shop.buying, tick, gate, config, shop.wallet, cap);
    for (const _ of out.spends) q.spends.push(tick);
    for (const gone of out.evictedUids) q.named.push(`${tick} ${gone}`);
    for (const d of out.delivered) {
      q.delivered.push(tick);
      for (const gone of d.evictedUids) q.named.push(`${tick} ${gone}`);
    }
    for (const g of out.givenBack ?? []) q.givenBack.push(`${tick} ${g.uid} ${g.dollars} ${g.stacks} ${g.phase}`);
    for (const s of out.sounds) if (s.id === "shop.under") q.under.push(tick);
    q.full += (out.full ?? []).length;
    q.mostPaidOpen = Math.max(q.mostPaidOpen, shop.buying.queue.filter((o) => o.paid && o.phase !== "delivered").length);
    const order = shop.buying.queue.find((o) => o.uid === uid);
    if (order) {
      q.phaseAt.set(tick, order.phase);
      q.clockAt.set(tick, guardClockTicks(order, tick));
    } else if (uid && q.left === null) q.left = tick;
  }
  return q;
};

describe("the guard and an order paid for (B907, 2a; B1650, 4): the reach on the tick its free ticks reach the limit", () => {
  it("the stretches Sal is kept lie before the due tick, and the due tick is the press, the limit and the kept ticks", () => {
    expect(LIMIT).toBeGreaterThan(0);
    expect(KEPT.every(([, ticks]) => ticks > 0)).toBe(true);
    for (let i = 1; i < KEPT.length; i++) expect(KEPT[i][0]).toBeGreaterThan(KEPT[i - 1][0] + KEPT[i - 1][1]);
    expect(KEPT[KEPT.length - 1][0] + KEPT[KEPT.length - 1][1]).toBeLessThan(DUE);
    expect(DUE).toBe(PRESS + LIMIT + KEPT_TICKS);
  });

  it("the night goes on: paid once while it waits, waiting on every tick before the due tick, the reach on the due tick, handed over once, nothing given back", () => {
    const a = guardNight(null, DUE + 2 * (REACH + SLIDE));
    expect(a.spends).toEqual([PRESS]);
    for (let tick = PRESS; tick < DUE; tick++) expect(`${tick} ${a.phaseAt.get(tick)}`).toBe(`${tick} waiting`);
    // the clock: one short of the limit on the tick before, and it stood through each stretch Sal was kept
    expect(a.clockAt.get(DUE - 1)).toBe(LIMIT - 1);
    for (const [from, ticks] of KEPT) expect(a.clockAt.get(from + ticks - 1)).toBe(a.clockAt.get(from - 1));
    // the first tick either side of the boundary
    expect(a.phaseAt.get(DUE - 1)).toBe("waiting");
    expect(a.phaseAt.get(DUE)).toBe("reaching_under");
    expect(a.pastAsked[0]).toBe(DUE);
    expect(a.named).toEqual([`${DUE} ${OLD}`]);
    expect(a.under).toEqual([DUE]);
    // handed over once, after a reach and a slide of the config's lengths at the least; no second price; nothing back
    expect(a.delivered.length).toBe(1);
    expect(a.delivered[0]).toBeGreaterThanOrEqual(DUE + REACH + SLIDE - 2);
    expect(a.spends).toEqual([PRESS]);
    expect(a.givenBack).toEqual([]);
    expect(a.full).toBe(0);
    expect(a.mostPaidOpen).toBe(1);
  });

  for (const row of [
    { name: "one tick before the due tick", over: DUE - 1, phase: "waiting", named: [] as string[] },
    { name: "on the due tick", over: DUE, phase: "waiting", named: [] as string[] },
    { name: "one tick after the due tick", over: DUE + 1, phase: "reaching_under", named: [`${DUE} ${OLD}`] },
  ]) {
    it(`the night ends ${row.name}: the price given back once, from "${row.phase}", one price asked, never handed over, no reach after`, () => {
      const b = guardNight(row.over, row.over + 2 * (REACH + SLIDE));
      expect(b.givenBack).toEqual([`${row.over} bought.1 ${PRICE} ${PRICE_STACKS} ${row.phase}`]);
      expect(b.named).toEqual(row.named);
      expect(b.spends).toEqual([PRESS]);
      expect(b.delivered).toEqual([]);
      expect(b.left).toBe(row.over);
      expect(b.under.every((tick) => tick < row.over)).toBe(true);
      expect(b.full).toBe(0);
    });
  }
});

describe("two orders in the queue: one price at a time, and the night's end", () => {
  /** Two boomboxes pressed on PRESS; `room` says whether the cap has room. Stepped to `upTo`; `each` may end the night or force the queue. */
  const twoOrders = (room: boolean, upTo: number, each: (at: { tick: number; shop: ShopEngine }) => { over?: boolean } | void) => {
    const shop = createShopEngine({ wallet: { looseStacks: 4 * PRICE_STACKS, rolls: 0, potDollars: 0 } });
    const seen: string[] = [];
    let mostPaidOpen = 0;
    let first = "";
    let over = false;
    for (let tick = 1; tick <= upTo; tick++) {
      if (tick === PRESS) {
        shop.tick = tick;
        first = shop.buyDirect(ITEM).order!.orderId;
        shop.buyDirect(ITEM);
      }
      if (each({ tick, shop })?.over) over = true;
      const gate: ServeGate = { level1TalkActive: false, salDealing: false, ...(first && !room ? { priceBeforeRoomFor: first } : {}), ...(over ? { nightOver: true } : {}) };
      const out = stepServeQueue(shop.buying, tick, gate, config, shop.wallet, () => (room ? { go: [], waits: false } : { go: [], waits: true }));
      for (const s of out.spends) seen.push(`${tick} price ${s.what}`);
      for (const d of out.delivered) seen.push(`${tick} handed over ${d.orderId}`);
      for (const g of out.givenBack ?? []) seen.push(`${tick} given back ${g.uid} ${g.dollars} ${g.phase}`);
      for (const gone of out.evictedUids) seen.push(`${tick} named ${gone}`);
      mostPaidOpen = Math.max(mostPaidOpen, shop.buying.queue.filter((o) => o.paid && o.phase !== "delivered").length);
    }
    return { shop, seen, mostPaidOpen, first };
  };
  const tickOf = (seen: string[], what: RegExp): number => Number((seen.find((s) => what.test(s)) ?? "NaN").split(" ")[0]);

  it("room for both: the second price is asked only after the first thing is handed over; on no tick are two paid for and not handed over", () => {
    const t = twoOrders(true, PRESS + 4 * (REACH + SLIDE), () => undefined);
    const prices = t.seen.filter((s) => / price /.test(s)).map((s) => Number(s.split(" ")[0]));
    const handed = t.seen.filter((s) => / handed over /.test(s)).map((s) => Number(s.split(" ")[0]));
    expect(prices.length).toBe(2);
    expect(handed.length).toBe(2);
    expect(prices[1]).toBeGreaterThanOrEqual(handed[0]);
    expect(t.mostPaidOpen).toBe(1);
    expect(t.seen.filter((s) => / given back /.test(s))).toEqual([]);
  });

  it("the first paid for and held for room: the second is never asked its price behind it; the night's end gives the first back once and drops the second", () => {
    const over = PRESS + Math.floor(LIMIT / 2);
    const t = twoOrders(false, over + REACH + SLIDE, ({ tick }) => ({ over: tick >= over }));
    expect(t.seen).toEqual([`${PRESS} price ${ITEM}`, `${over} given back bought.1 ${PRICE} waiting`]);
    expect(t.mostPaidOpen).toBe(1);
    expect(t.shop.buying.queue).toEqual([]);
    expect(t.shop.wallet.looseStacks).toBe(3 * PRICE_STACKS);
  });

  it("A FORCED QUEUE, not a night: the first in its slide and the second marked paid by this file's hand; the night's end gives each back once and names the thing in its slide", () => {
    let forcedOn = -1;
    const t = twoOrders(true, PRESS + 3 * (REACH + SLIDE), ({ tick, shop }) => {
      const [one, two] = shop.buying.queue;
      if (forcedOn < 0 && one?.phase === "sliding" && two && !two.paid) {
        // FORCED: no step of the shop marks a second order paid while one is in hand (the row above).
        two.paid = true;
        forcedOn = tick;
      }
      return { over: forcedOn >= 0 && tick > forcedOn };
    });
    expect(forcedOn).toBeGreaterThan(PRESS);
    expect(t.seen).toEqual([
      `${PRESS} price ${ITEM}`,
      `${forcedOn + 1} given back bought.1 ${PRICE} sliding`,
      `${forcedOn + 1} given back bought.2 ${PRICE} queued`,
      `${forcedOn + 1} named bought.1`,
    ]);
    expect(tickOf(t.seen, / handed over /)).toBeNaN();
    expect(t.mostPaidOpen).toBe(2);
    expect(t.shop.buying.queue).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 3: the joined engine.
// ---------------------------------------------------------------------------------------------------------------
interface Held {
  uid: string;
  item: string;
  stacks: number;
}
const heldOf = (w: World): Held[] => ((w.shop as unknown as { held?: Held[] }).held ?? []).map((h) => ({ ...h }));

/** A head turned `yaw` about the upright axis and then `pitch` up (as tests/shop.heldback.test.ts). */
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const HEAD_DEGREES_A_TICK = 8;
const headAt = (yaw: number) => ({ p: EYE, q: headQ(yaw, -35 * (1 - Math.min(1, Math.abs(yaw) / 170))) });
const AT_THE_TABLE = 0;
const AWAY = -170;
type HeadWants = (at: { w: World; shop: ShopEngine; offered: number | null }) => number;

/** The boomboxes his whole pile pays for, and one more behind them, pressed on consecutive ticks. */
const BOUGHT = n.startTotalStacks / PRICE_STACKS;
const FIRST_PRESS = 200;
const LAST = `bought.${BOUGHT}`;
const BEHIND = `bought.${BOUGHT + 1}`;

/** Seed 1's live night, a still player; the head given on every tick. Stepped until the night is said to have ended. */
const play = (head: HeadWants, upTo: number) => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w: World = night.engine.world;
  const shop = night.set.shop.engine();
  const game = night.set.game.night()!.game;
  const waiting: string[] = [];
  let yaw = 0;
  let offered: number | null = null;
  const source: InputSource = {
    name: "keys",
    at: (tick) => {
      const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
      const to = head({ w, shop, offered });
      yaw += Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, to - yaw));
      inputs.head = headAt(yaw) as typeof inputs.head;
      return inputs;
    },
  };
  night.setSource(source);
  const seen: string[] = [];
  const lastPhase: string[] = [];
  const paidOpen = new Set<string>();
  const unconserved: string[] = [];
  let mostPaidOpen = 0;
  let endTick: number | null = null;
  let ended = false;
  let queueBeforeEnd: string[] = [];
  let queueWas: string[] = [];
  while (w.tick < upTo && !ended) {
    if (w.tick >= FIRST_PRESS && w.tick <= FIRST_PRESS + BOUGHT) waiting.push(`shop.buy:${ITEM}`);
    night.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") seen.push(`${w.tick} money_spent ${h.what} ${h.dollars}${endTick !== null ? " AFTER THE END" : ""}`);
      else if (h.kind === "keys_offered") {
        seen.push(`${w.tick} keys_offered`);
        offered = w.tick;
      } else if (h.kind === "keys_kept" || h.kind === "out_of_money") seen.push(`${w.tick} ${h.kind}`);
      else if (h.kind === "night_ended") {
        seen.push(`${w.tick} night_ended ${h.reason} playerDollars ${h.playerDollars} givenBack ${(h as { givenBack?: number }).givenBack}`);
        ended = true;
      }
    }
    const open = shop.buying.queue.filter((o) => o.paid && o.phase !== "delivered");
    mostPaidOpen = Math.max(mostPaidOpen, open.length);
    for (const o of open) paidOpen.add(o.uid);
    const last = shop.buying.queue.find((o) => o.uid === LAST);
    if (last && lastPhase[lastPhase.length - 1] !== last.phase) lastPhase.push(last.phase);
    if (endTick === null && w.game.view!.nightOver) {
      endTick = w.tick;
      queueBeforeEnd = queueWas;
    }
    queueWas = shop.buying.queue.map((o) => `${o.uid} ${o.phase} ${o.paid ? "paid" : "unpaid"}`);
    if (game.totalStacks() !== game.expectedTotalStacks()) unconserved.push(`tick ${w.tick}: the game counts ${game.totalStacks()} stacks, ${game.expectedTotalStacks()} expected`);
  }
  const inRoom = new Set((w.things.list as unknown as { where: string; data?: { bought?: string } }[]).filter((t) => t.where !== "away" && typeof t.data?.bought === "string").map((t) => t.data!.bought!));
  return { w, shop, seen, lastPhase, paidOpen, mostPaidOpen, unconserved, queueBeforeEnd, ended, end: () => endTick, inRoom: [...inRoom].sort() };
};
const said = (seen: string[]): string[] => seen.map((s) => s.replace(/^\d+ /, ""));
const CEILING = FIRST_PRESS + BOUGHT * (LIMIT + REACH + SLIDE) + 4 * KEYS_HOLD;

describe("the joined engine: his last paid order at the night's end ends in one way, once (B1345, 2; B1379)", () => {
  it("the pile pays for one boombox more than lie by the floor", () => {
    expect(Number.isInteger(BOUGHT)).toBe(true);
    expect(BOUGHT).toBe(SHOP_CAP.floorOrders + 1);
  });

  for (const row of [
    { name: "held by the head to the night's end", phase: "waiting", back: PRICE, handed: BOUGHT - 1, inRoom: BOUGHT - 1 },
    { name: "in the reach at the night's end", phase: "reaching_under", back: PRICE, handed: BOUGHT - 1, inRoom: BOUGHT - 2 },
    { name: "handed over before the night's end", phase: "delivered", back: 0, handed: BOUGHT, inRoom: BOUGHT - 1 },
  ] as const) {
    it(`the last boombox ${row.name}: every price asked once and before the end, on no tick two paid for and not handed over, ${row.back} given back once, ${row.handed} handed over, the one pressed behind never paid for, the money whole on every tick`, () => {
      // The head, read by state: away until the last price is counted (its price is asked while an order may go);
      // then at the table (the boxes by the floor in view: no order may go) for as long as the row asks.
      const head: HeadWants = ({ w, shop, offered }) => {
        const last = shop.buying.queue.find((o) => o.uid === LAST);
        if (row.phase === "delivered" || !last?.paid) return AWAY;
        if (row.phase === "waiting") return AT_THE_TABLE;
        // in the reach: away again once the keys' hold has less left than a reach takes, so that the night ends on it
        return offered !== null && offered + KEYS_HOLD - w.tick <= Math.floor(REACH / 2) ? AWAY : AT_THE_TABLE;
      };
      const k = play(head, CEILING);
      const end = k.end()!;
      console.log(`MEASURED the last boombox ${row.name}: ${k.seen.join("; ")}; ${LAST}: ${k.lastPhase.join(" > ")}; the queue on the tick before the end: ${JSON.stringify(k.queueBeforeEnd)}; the end on ${end}; given back ${JSON.stringify(k.shop.givenBack)}; in the room ${k.inRoom.join(" ")}`);
      expect(k.ended).toBe(true);
      // the night: his last stack spent, the keys offered and kept; every price said once, none after the end
      expect(said(k.seen)).toEqual([
        ...Array.from({ length: BOUGHT }, () => `money_spent ${ITEM} ${PRICE}`),
        "out_of_money",
        "keys_offered",
        "keys_kept",
        `night_ended kept_keys playerDollars ${row.back} givenBack ${row.back > 0 ? row.back : undefined}`,
      ]);
      // one price at a time: on no tick two orders paid for and not handed over; the one behind never paid for
      expect(k.mostPaidOpen).toBe(1);
      expect(k.paidOpen.has(BEHIND)).toBe(false);
      expect([...k.paidOpen].sort()).toEqual(Array.from({ length: BOUGHT }, (_, i) => `bought.${i + 1}`));
      // the last order: where it stood on the tick before the end, and its one end
      // (an order handed over leaves the queue on that same step: its slide is the last of it seen there)
      expect(k.lastPhase[k.lastPhase.length - 1]).toBe(row.phase === "delivered" ? "sliding" : row.phase);
      expect(k.queueBeforeEnd.filter((s) => s.startsWith(`${LAST} `))).toEqual(row.back > 0 ? [`${LAST} ${row.phase} paid`] : []);
      expect(k.shop.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.tick} ${g.phase}`)).toEqual(row.back > 0 ? [`${LAST} ${ITEM} ${PRICE_STACKS} ${PRICE} ${end} ${row.phase}`] : []);
      expect(k.w.shop.bought.map((b) => b.uid)).toEqual(Array.from({ length: row.handed }, (_, i) => `bought.${i + 1}`));
      expect(k.w.shop.bought.some((b) => b.uid === LAST)).toBe(row.back === 0);
      // after the end: no order, no serve, nothing held, the card and the game one number
      expect(k.shop.buying.queue).toEqual([]);
      expect(k.w.shop.serve).toBeNull();
      expect(heldOf(k.w)).toEqual([]);
      expect(k.w.shop.card.dollars).toBe(row.back);
      expect(k.w.game.view!.seats.You.dollars).toBe(row.back);
      // the room: an order named to make room stays gone (the reach had begun); none goes for an order held to the end
      expect(k.inRoom.length).toBe(row.inRoom);
      // the money of the night, on every tick
      expect(k.unconserved).toEqual([]);
    });
  }
});
