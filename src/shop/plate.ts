// WHAT A THING'S PAGE SAYS OF ITS ORDER (the lead's ruling B907, 3).
//
// From the press to the serve's end the BUY plate reads ORDERED, with the count when more than one order of the
// thing stands in the queue; presses work as they do. An order the guard dropped (src/shop/cap.ts,
// SHOP_WAIT_LIMIT_SECONDS) shows TABLE'S FULL on that plate for SHOP_FULL_PLATE_SECONDS, then BUY again (or
// ORDERED, if another order of it is still in the queue). A press of the thing after the drop is a new order: its
// plate reads ORDERED from that press. OWNED is the page's badge, as before, and is not a state of the plate.
//
// NO MONEY (the lead's ruling B1537, 3). An order that leaves the queue because the dollars are not there when Sal
// comes to it (the event `buy.short` of the serve: pressed with the price, the dollars lost at cards while it
// stood in line) shows NO MONEY on that plate for the same SHOP_FULL_PLATE_SECONDS, then BUY again (or ORDERED).
// The guard's word stays TABLE'S FULL. If both stand for one thing, the later says; on one tick, TABLE'S FULL.
// A press that makes a new order of the thing ends either word.
//
// The shop says the state; how a plate looks is the words' builder's.

import type { ShopSlice } from "../core/world";

export type ShopPlateWord = "BUY" | "ORDERED" | "TABLE'S FULL" | "NO MONEY";

export interface ShopPlate {
  readonly word: ShopPlateWord;
  /** The orders of this thing not yet served: in the queue or under way. Shown with ORDERED when over 1. */
  readonly orders: number;
}

/** The words as a plate shows them: `ORDERED x2` when two of it stand in the queue. */
export const plateText = (plate: ShopPlate): string => (plate.word === "ORDERED" && plate.orders > 1 ? `ORDERED x${plate.orders}` : plate.word);

/**
 * The plate of one thing on one tick. `orders`: how many orders of it are in the queue or under way.
 * `droppedAtTick`: the tick the guard last dropped an order of it with no order of it made since, or null.
 * `shortAtTick`: the tick an order of it last left the queue for want of dollars with no order of it made since, or null.
 */
export const plateOf = (orders: number, droppedAtTick: number | null, tick: number, fullTicks: number, shortAtTick: number | null = null): ShopPlate => {
  const n = Number.isFinite(orders) && orders > 0 ? Math.floor(orders) : 0;
  const stands = (at: number | null): at is number => at !== null && Number.isFinite(at) && tick >= at && tick - at < fullTicks;
  const full = stands(droppedAtTick);
  const short = stands(shortAtTick);
  if (short && (!full || (shortAtTick as number) > (droppedAtTick as number))) return { word: "NO MONEY", orders: n };
  if (full) return { word: "TABLE'S FULL", orders: n };
  return { word: n > 0 ? "ORDERED" : "BUY", orders: n };
};

/**
 * The plate of one thing read from the world alone (B930, 3), for a drawing: the orders of it that wait
 * (`world.shop.orders`) and the one under way (`world.shop.serve`), and TABLE'S FULL while the shop keeps a
 * dropped order of it in `world.shop.full`, NO MONEY while it keeps one that left for want of dollars in
 * `world.shop.short`. The same plate as the engine's on every tick (tests/shop.guard.test.ts, tests/shop.nomoney.test.ts).
 */
export const plateFromWorld = (shop: Pick<ShopSlice, "orders" | "serve" | "full"> & Partial<Pick<ShopSlice, "short">>, item: string): ShopPlate => {
  // A world from an old take or a broken one may lack a list: then nothing of it is ordered or full.
  const waiting = Array.isArray(shop.orders) ? shop.orders : [];
  const full = Array.isArray(shop.full) ? shop.full : [];
  const orders = waiting.reduce((n, o) => n + (o && o.item === item ? 1 : 0), 0) + (shop.serve && shop.serve.item === item ? 1 : 0);
  const short = Array.isArray(shop.short) ? shop.short : [];
  const fullAt = full.find((f) => f && f.item === item)?.tick ?? null;
  const shortAt = short.find((f) => f && f.item === item)?.tick ?? null;
  if (shortAt !== null && (fullAt === null || shortAt > fullAt)) return { word: "NO MONEY", orders };
  return { word: fullAt !== null ? "TABLE'S FULL" : orders > 0 ? "ORDERED" : "BUY", orders };
};
