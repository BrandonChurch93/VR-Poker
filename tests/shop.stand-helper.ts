// THE LONGEST TOTAL STAND OF AN ORDER (the lead's ruling B1650, 4): read, not ruled.
//
// A test's reader of how long an order stood from its press to the tick its serve began (Sal reaches for the money),
// whatever kept it: an order before it, a level-1 line, a deal, a full table. The guard's clock (src/shop/buying.ts,
// `guardClockTicks`) counts fewer ticks than this; this is the whole wait as the player has it. No number is set on
// it: a test prints it with its night and tick.
//
// Call `after(tick)` once after each step of the night with the test's own tick; `say(night)` gives the line.
import type { ShopEngine } from "../src/shop/engine";

interface StandRow {
  item: string;
  /** The first tick the order was in the queue. */
  pressed: number;
  /** The tick its serve began, or null. */
  began: number | null;
  /** The tick it was out of the queue without a serve begun, or null. */
  left: number | null;
}

export interface StandRead {
  after(tick: number): void;
  /** The longest stand of an order whose serve began, and of one that left with no serve; null when there was none. */
  longest(): { served: (StandRow & { orderId: string; ticks: number }) | null; unserved: (StandRow & { orderId: string; ticks: number; how: string }) | null; open: number };
  say(night: string): string;
}

export const readStands = (shop: ShopEngine): StandRead => {
  const rows = new Map<string, StandRow>();
  const read: StandRead = {
    after(tick) {
      const seen = new Set<string>();
      for (const o of shop.buying.queue) {
        seen.add(o.orderId);
        let row = rows.get(o.orderId);
        if (!row) { row = { item: o.itemId, pressed: tick, began: null, left: null }; rows.set(o.orderId, row); }
        if (o.phase !== "queued" && o.phase !== "waiting" && row.began === null) row.began = tick;
      }
      for (const [orderId, row] of rows) if (!seen.has(orderId) && row.began === null && row.left === null) row.left = tick;
    },
    longest() {
      let served: ReturnType<StandRead["longest"]>["served"] = null;
      let unserved: ReturnType<StandRead["longest"]>["unserved"] = null;
      let open = 0;
      for (const [orderId, row] of rows) {
        if (row.began !== null) {
          const ticks = row.began - row.pressed;
          if (!served || ticks > served.ticks) served = { ...row, orderId, ticks };
        } else if (row.left !== null) {
          const ticks = row.left - row.pressed;
          const how = shop.fullOrders.some((d) => d.orderId === orderId) ? "taken off by the guard" : shop.shortOrders.some((d) => d.orderId === orderId) ? "left for want of dollars" : "left the queue otherwise (the night's end)";
          if (!unserved || ticks > unserved.ticks) unserved = { ...row, orderId, ticks, how };
        } else open += 1;
      }
      return { served, unserved, open };
    },
    say(night) {
      const { served, unserved, open } = read.longest();
      const a = served ? `${served.ticks} ticks (${(served.ticks / 60).toFixed(2)} s), ${served.item} (${served.orderId}), pressed on tick ${served.pressed}, its serve begun on tick ${served.began}` : "no order's serve began";
      const b = unserved ? `${unserved.ticks} ticks (${(unserved.ticks / 60).toFixed(2)} s), ${unserved.item} (${unserved.orderId}), pressed on tick ${unserved.pressed}, ${unserved.how} on tick ${unserved.left}` : "none";
      return `MEASURED the longest total stand, ${night}: of ${rows.size} orders, from the press to the serve ${a}; of an order that left with no serve ${b}; ${open} still in the queue at the last tick read.`;
    },
  };
  return read;
};
