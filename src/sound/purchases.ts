import type { ShopSlice } from "../core/world";
import { MOMENT, SHOP_EVENTS } from "../talk/data";

type Purchases = Pick<ShopSlice, "orders" | "held" | "bought">;

// The item, not the aim of a hand, is known early enough to help a catch. Include
// every recipient's first answer before sequence followers (including cue files).
const voices = new Map<string, { first: string[]; following: string[] }>();
const buyLeads = new Map<string, string>();
for (const { event, moment } of SHOP_EVENTS) {
  const [kind, item] = event.split(".");
  if (!moment || (kind !== "buy" && kind !== "use")) continue;
  const entries = MOMENT.get(moment)?.entries;
  if (!entries?.length) continue;
  if (kind === "buy") buyLeads.set(item, entries[0].id);
  const lines = voices.get(item) ?? { first: [], following: [] };
  lines.first.push(entries[0].id);
  for (const entry of entries.slice(1)) lines.following.push(entry.id);
  voices.set(item, lines);
}

/** Only the first paid item's own buy line. Neither pending orders, repeated
 * buys nor the use of an item without a buy line can supply a substitute. */
export const paidLead = (shop: Purchases, night: number): string | undefined => {
  if (!Number.isSafeInteger(night) || night <= 1) return;
  const first = shop.bought[0] ?? shop.held[0];
  return first && buyLeads.get(first.item);
};

/** The shop keeps unchanged arrays (keptRows). Rebuild only on a transition:
 *  Buy can wait or fall through; held can overlap orders; a draw can miss both. */
export const purchaseReader = () => {
  let previous: Purchases | null = null;
  return (shop: Purchases | null): string[] | null => {
    if (!shop) {
      previous = null;
      return [];
    }
    const { orders, held, bought } = shop;
    if (previous?.orders === orders && previous.held === held && previous.bought === bought) return null;
    previous = { orders, held, bought };
    const seen = new Set<string>();
    const items = new Set<string>();
    const first = new Set<string>();
    const following = new Set<string>();
    for (const group of [bought, held, orders]) {
      for (const { uid, item } of group) {
        if (seen.has(uid)) continue;
        seen.add(uid);
        const lines = voices.get(items.has(item) ? "again" : item);
        items.add(item);
        if (!lines) continue;
        for (const id of lines.first) first.add(id);
        for (const id of lines.following) following.add(id);
      }
    }
    return [...first, ...following];
  };
};
