// NO MONEY ON THE PLATE (the lead's ruling B1537, 3, Dec 6, 2026).
//
// An order that leaves the queue because the dollars are not there when Sal comes to it (the serve's `buy.short`:
// pressed with the price, the dollars lost at cards while the order stood in line) shows NO MONEY on its thing's
// plate for 180 ticks, as an order the guard takes off shows TABLE'S FULL. The plate is read from the world alone
// (`plateFromWorld`), as a drawing reads it, and from the engine (`shop.plate`); the two are one plate.
//
// The rows: the ten orders that left so in the ten nights (the head looking round) and in three of the thirteen
// (the head still), each by its seed, the plate read on the tick the order leaves, on each tick of the 180, and
// 180 ticks on; and the lighter of seed 93, which the guard takes off: its word stays TABLE'S FULL.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type ShopSlice } from "../src/core/world";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { plateFromWorld, plateOf, plateText } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";

const PLATE_TICKS = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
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

interface Left {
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
}

/** An autoplay night with the whole menu pressed round, one press every 300 ticks from tick 30, played to `upTo`: every order that left unserved. */
const playNight = (seed: number, sweep: boolean, upTo: number): Left[] => {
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
      if (n >= 0 && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
      return inputs;
    },
  });
  const seen = new Map<string, { item: ShopItemId; pressed: number; phase: string }>();
  const out: Left[] = [];
  const open: Left[] = [];
  while (w.tick - night.startTick < upTo && !w.game.over) {
    night.engine.step(1);
    const tick = w.tick - night.startTick;
    for (const o of shop.buying.queue) {
      const row = seen.get(o.orderId) ?? { item: o.itemId, pressed: tick, phase: o.phase };
      row.phase = o.phase;
      seen.set(o.orderId, row);
    }
    const inQueue = new Set(shop.buying.queue.map((o) => o.orderId));
    for (const [orderId, row] of seen) {
      if (inQueue.has(orderId)) continue;
      seen.delete(orderId);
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
      };
      // the engine's own lists name it once, on this tick
      const list = left.by === "guard" ? shop.fullOrders : shop.shortOrders;
      expect(list.filter((d) => d.orderId === orderId).map((d) => d.tick - night.startTick), `${row.item} (${orderId}) in the engine's list of orders that left ${left.by === "guard" ? "by the guard" : "for want of dollars"}`).toEqual([tick]);
      expect((left.by === "guard" ? shop.shortOrders : shop.fullOrders).some((d) => d.orderId === orderId), `${row.item} (${orderId}) in the other list`).toBe(false);
      out.push(left);
      open.push(left);
    }
    for (const row of open) {
      if (row.after !== "") continue;
      const now = plateText(plateFromWorld(w.shop, row.item));
      if (JSON.stringify(shop.plate(row.item)) !== JSON.stringify(plateFromWorld(w.shop, row.item))) row.apart += 1;
      if (now === row.word) row.ticksSaid += 1;
      else row.after = now;
    }
  }
  return out;
};

describe("the plate's word by number (B1537, 3)", () => {
  it(`NO MONEY for ${PLATE_TICKS} ticks from the tick the order left for want of dollars, then BUY, or ORDERED with another in the queue; TABLE'S FULL as before; of the two, the later says, and on one tick TABLE'S FULL`, () => {
    expect(PLATE_TICKS).toBe(180);
    const say = (orders: number, full: number | null, tick: number, short: number | null): string => plateText(plateOf(orders, full, tick, PLATE_TICKS, short));
    expect([say(0, null, 999, 1000), say(0, null, 1000, 1000), say(0, null, 1179, 1000), say(0, null, 1180, 1000)]).toEqual(["BUY", "NO MONEY", "NO MONEY", "BUY"]);
    expect([say(1, null, 1000, 1000), say(2, null, 1179, 1000), say(1, null, 1180, 1000), say(2, null, 1180, 1000)]).toEqual(["NO MONEY", "NO MONEY", "ORDERED", "ORDERED x2"]);
    // the guard's word as before, with and without the fifth number
    expect([say(0, 1000, 1000, null), say(0, 1000, 1179, null), say(0, 1000, 1180, null)]).toEqual(["TABLE'S FULL", "TABLE'S FULL", "BUY"]);
    expect([0, 179, 180].map((d) => plateText(plateOf(0, 1000, 1000 + d, PLATE_TICKS)))).toEqual(["TABLE'S FULL", "TABLE'S FULL", "BUY"]);
    // both stand: the later says; when the later ends the earlier is past too or says on
    expect([say(0, 1000, 1050, 1050), say(0, 1000, 1179, 1050), say(0, 1000, 1180, 1050), say(0, 1000, 1229, 1050), say(0, 1000, 1230, 1050)]).toEqual(["NO MONEY", "NO MONEY", "NO MONEY", "NO MONEY", "BUY"]);
    expect([say(0, 1050, 1049, 1000), say(0, 1050, 1050, 1000), say(0, 1050, 1229, 1000), say(0, 1050, 1230, 1000)]).toEqual(["NO MONEY", "TABLE'S FULL", "TABLE'S FULL", "BUY"]);
    expect(say(0, 1000, 1000, 1000), "both on one tick").toBe("TABLE'S FULL");
    // a number that is no tick says nothing
    expect([say(0, null, 1000, Number.NaN), say(0, null, 1000, 1001)]).toEqual(["BUY", "BUY"]);
  });

  it("the plate from the world alone: NO MONEY while world.shop.short holds the thing; a world with no such list (an old take) reads as before", () => {
    const shop = (more: Partial<Pick<ShopSlice, "orders" | "serve" | "full" | "short">>) => ({ orders: [], serve: null, full: [], short: [], ...more }) as Pick<ShopSlice, "orders" | "serve" | "full" | "short">;
    expect(plateFromWorld(shop({ short: [{ item: "ball", tick: 7 }] }), "ball")).toEqual({ word: "NO MONEY", orders: 0 });
    expect(plateFromWorld(shop({ short: [{ item: "ball", tick: 7 }] }), "glass")).toEqual({ word: "BUY", orders: 0 });
    expect(plateFromWorld(shop({ short: [{ item: "ball", tick: 7 }], orders: [{ uid: "bought.3", item: "ball", tick: 2 }] }), "ball")).toEqual({ word: "NO MONEY", orders: 1 });
    expect(plateFromWorld(shop({ short: [{ item: "ball", tick: 7 }], full: [{ item: "ball", tick: 9 }] }), "ball").word).toBe("TABLE'S FULL");
    expect(plateFromWorld(shop({ short: [{ item: "ball", tick: 9 }], full: [{ item: "ball", tick: 7 }] }), "ball").word).toBe("NO MONEY");
    expect(plateFromWorld(shop({ short: [{ item: "ball", tick: 9 }], full: [{ item: "ball", tick: 9 }] }), "ball").word).toBe("TABLE'S FULL");
    const old = { orders: [{ uid: "bought.3", item: "ball", tick: 2 }], serve: null, full: [] } as Pick<ShopSlice, "orders" | "serve" | "full">;
    expect(plateFromWorld(old, "ball")).toEqual({ word: "ORDERED", orders: 1 });
    expect(plateFromWorld({ ...old, short: undefined as unknown as ShopSlice["short"] }, "ball")).toEqual({ word: "ORDERED", orders: 1 });
  });
});

/** The orders of the lead's list (B1521, 2; B1537, 3), as they were MEASURED on 9811a734: the night, then each order that leaves unserved in it up to the last of them. */
const NIGHTS: { set: "ten" | "thirteen"; seed: number; left: { item: ShopItemId; pressed: number; left: number; dollars: number; price: number }[] }[] = [
  { set: "thirteen", seed: 18, left: [{ item: "hairspray", pressed: 8731, left: 9164, dollars: 10, price: 20 }] },
  { set: "thirteen", seed: 141, left: [{ item: "ball", pressed: 3031, left: 3939, dollars: 0, price: 10 }] },
  { set: "thirteen", seed: 166, left: [{ item: "ball", pressed: 17131, left: 18386, dollars: 0, price: 10 }] },
  { set: "ten", seed: 1, left: [{ item: "hairspray", pressed: 13831, left: 16093, dollars: 10, price: 20 }, { item: "glass", pressed: 16531, left: 16845, dollars: 0, price: 10 }] },
  { set: "ten", seed: 2, left: [{ item: "hairspray", pressed: 13531, left: 17501, dollars: 10, price: 20 }] },
  { set: "ten", seed: 6, left: [{ item: "firecrackers", pressed: 2131, left: 2722, dollars: 10, price: 20 }] },
  { set: "ten", seed: 7, left: [{ item: "bottle_rocket", pressed: 2131, left: 4888, dollars: 0, price: 30 }] },
  { set: "ten", seed: 9, left: [{ item: "darts", pressed: 15331, left: 16096, dollars: 10, price: 20 }, { item: "peanuts", pressed: 20431, left: 22428, dollars: 0, price: 10 }] },
];

describe("the ten orders that left for want of dollars, by their seeds: the plate says NO MONEY (B1537, 3), the list read", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const night of NIGHTS) {
    const last = night.left[night.left.length - 1];
    it(`seed ${night.seed} of the ${night.set} nights: ${night.left.map((o) => `the ${o.item} pressed on ${o.pressed} leaves on ${o.left} with ${o.dollars} dollars against ${o.price}`).join("; ")}: the plate says NO MONEY on that tick and for ${PLATE_TICKS} ticks, then BUY`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const got = playNight(night.seed, night.set === "ten", last.left + PLATE_TICKS + 2);
      console.log(`MEASURED seed ${night.seed} of the ${night.set} nights, the orders that left unserved: ${got.map((o) => `${o.item} pressed ${o.pressed}, left ${o.left} by ${o.by} with ${o.dollars} dollars against ${o.price}, events ${o.events.join(",") || "none"}; the plate ${o.word} for ${o.ticksSaid} ticks, then ${o.after}; the engine's plate apart on ${o.apart} ticks`).join(" | ")}`);
      expect(got.map(({ item, pressed, left, dollars, price }) => ({ item, pressed, left, dollars, price }))).toEqual(night.left);
      for (const o of got) {
        expect(o.by, `${o.item}: how it left`).toBe("short");
        expect(o.events, `${o.item}: the shop's events on the tick it left`).toContain("buy.short");
        expect(o.dollars, `${o.item}: his dollars under the price`).toBeLessThan(o.price);
        expect([o.word, o.ticksSaid, o.after], `${o.item}: the plate from the tick it left`).toEqual(["NO MONEY", PLATE_TICKS, "BUY"]);
        expect(o.apart, `${o.item}: ticks the engine's plate and the world's differ`).toBe(0);
      }
    }, 60_000);
  }

  // Until the lead's ruling B1650 (4) the guard took it off on tick 30,347, 1,275 ticks sooner: an order's clock no
  // longer runs on the ticks of a level-1 line or a deal, for it or for the orders before it.
  it(`seed 93 of the thirteen nights: the lighter pressed on 26,131 is taken off by the guard on 31,622: the plate says TABLE'S FULL on that tick and for ${PLATE_TICKS} ticks, then BUY, and never NO MONEY`, () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    const got = playNight(93, false, 31622 + PLATE_TICKS + 2);
    console.log(`MEASURED seed 93 of the thirteen nights, the orders that left unserved: ${got.map((o) => `${o.item} pressed ${o.pressed}, left ${o.left} by ${o.by} with ${o.dollars} dollars against ${o.price}, events ${o.events.join(",") || "none"}; the plate ${o.word} for ${o.ticksSaid} ticks, then ${o.after}; the engine's plate apart on ${o.apart} ticks`).join(" | ")}`);
    expect(got.map(({ item, pressed, left, dollars, price, by }) => ({ item, pressed, left, dollars, price, by }))).toEqual([{ item: "lighter", pressed: 26131, left: 31622, dollars: 0, price: 10, by: "guard" }]);
    expect(got[0].events, "no event of the shop's on that tick").toEqual([]);
    expect([got[0].word, got[0].ticksSaid, got[0].after]).toEqual(["TABLE'S FULL", PLATE_TICKS, "BUY"]);
    expect(got[0].apart).toBe(0);
  }, 60_000);
});
