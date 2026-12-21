import { expect } from "vitest";
import { guardClockTicks } from "../../src/shop/buying";
import { plateText, plateFromWorld } from "../../src/shop/plate";
import { playNight, PLATE_TICKS, type Tally } from "../shop.nomoney-nights";

type Order = { item: import("../../src/shop/catalog").ShopItemId; pressed: number; left: number; price: number; by?: "guard" | "short" };
// Measured service clocks, never the observed refusal as its own oracle.
// Compare pin.log / join.log; for 41 see B16931. Keep the old delay from
// the preceding delivery. For a full table count eligible ticks only.
const camera = { item: "camera", pressed: 1231, served: 5697 };
const lighter = { item: "lighter", pressed: 1231, served: 5785 };
const quarters = { item: "quarters", pressed: 14431, served: 19150 };
const ball = { item: "ball", pressed: 24931, served: 31003 };
const guards = {
  52: { input: 7830, behind: 9126, oldBehind: 9102 },
  122: { input: 25530, behind: 8899, oldBehind: 8807 },
};
const eligible = 1800;

export function schedule<T extends Order>(seed: number, orders: T[]): T[] {
  if (seed !== 41 && seed !== 52 && seed !== 122) return orders;
  return orders.map(o => {
    if (seed === 41) return { ...o, left: camera.served + (o.left - 5693) };
    if (seed === 122 && o.by !== "guard") {
      const shift = o.pressed <= 2431 ? lighter.served - 5765
        : o.pressed === 14731 ? quarters.served - 19130 : ball.served - 30911;
      return { ...o, left: o.left + shift };
    }
    // Both shorts behind the darts in 52 must still leave on the guard tick.
    const g = guards[seed];
    if (o.left !== g.input + g.oldBehind + eligible) throw Error("guard baseline changed");
    return { ...o, left: g.input + g.behind + eligible };
  });
}

export function readWindow(seed: number, sweep: boolean, orders: Order[]) {
  const last = orders[orders.length - 1];
  const end = last.left + PLATE_TICKS + 2;
  if (seed !== 41 && seed !== 52 && seed !== 122) return playNight(seed, sweep, end);
  const bill: NonNullable<Tally["bill"]> = { offers: [], debits: [], antes: [], deliveries: [] };
  const edges: string[][] = orders.map(() => []);
  const tally: Tally = { bill, served: [], byTheGuard: -1, lastTick: -1, over: false };
  const cues = {
    after(tick: number, w: Readonly<import("../../src/core/world").World>, shop: Readonly<import("../../src/shop/engine").ShopEngine>) {
      for (const [i, o] of orders.entries()) {
        const age = tick - o.left;
        if (age !== -1 && age !== 0 && age !== 179 && age !== 180) continue;
        const world = plateText(plateFromWorld(w.shop, o.item));
        expect(plateText(shop.plate(o.item)), o.item + "@" + tick).toBe(world);
        edges[i].push(world);
        if (age === -1) {
          const pending = shop.buying.queue.find(q => q.itemId === o.item && q.orderedAtTick === shop.tick - tick + o.pressed - 1);
          expect(pending?.paid, o.item + " unpaid before departure").toBe(false);
          if (o.by === "guard" && seed !== 41) {
            expect(pending!.behindTicks).toBe(guards[seed].behind);
            expect(guardClockTicks(pending!, shop.tick)).toBe(eligible - 1);
          }
        }
      }
    },
  };
  const got = playNight(seed, sweep, end, undefined, PLATE_TICKS, tally, undefined, cues);
  console.log("B16935", JSON.stringify({ seed, end, edges, got, served: tally.served, debits: bill.debits }));
  expect(PLATE_TICKS).toBe(180);
  expect(tally.lastTick).toBe(end);
  const checkpoints = seed === 41 ? [camera] : seed === 122 ? [lighter, quarters, ball]
    : [{ item: "glass", pressed: 6631, served: 12057 }, { item: "peanuts", pressed: 7531, served: 14892 }];
  for (const checkpoint of checkpoints) expect(tally.served).toContainEqual(checkpoint);
  for (const [i, o] of orders.entries()) {
    const word = o.by === "guard" ? "TABLE'S FULL" : "NO MONEY";
    expect(edges[i]).toEqual(["ORDERED", word, word, "BUY"]);
    const shorts = orders.filter(a => a.left === o.left && a.by !== "guard").length;
    expect(got[i].shortsListed).toBe(shorts);
    expect(got[i].events).toEqual(Array(shorts).fill("buy.short"));
    expect(tally.served.some(s => s.pressed === o.pressed)).toBe(false);
    // A previous sale of the same item can be collected after this press.
    // Match each such debit to its own delivered order, never to the short.
    const sales = tally.served.filter(s => s.item === o.item);
    const charges = bill.debits.filter(d => d.item === o.item);
    expect(charges).toHaveLength(sales.length);
    sales.forEach((s, j) => {
      expect(charges[j].dollars).toBe(o.price);
      expect(charges[j].tick).toBeGreaterThanOrEqual(s.pressed);
      expect(charges[j].tick).toBeLessThanOrEqual(s.served);
    });
  }
  return got;
}
