// WHAT A THING'S PAGE SAYS OF ITS ORDER (the lead's ruling B907, 3).
//
// From the press to the serve's end the BUY plate reads ORDERED, with the count when more than one order of the
// thing stands in the queue; presses work as they do. An order the guard dropped (src/shop/cap.ts,
// SHOP_WAIT_LIMIT_SECONDS) shows TABLE'S FULL on that plate for SHOP_FULL_PLATE_SECONDS, then BUY again (or
// ORDERED, if another order of it is still in the queue). A press of the thing after the drop is a new order: its
// plate reads ORDERED from that press. OWNED is the page's badge, as before, and is not a state of the plate.
//
// The shop says the state; how a plate looks is the words' builder's.

export type ShopPlateWord = "BUY" | "ORDERED" | "TABLE'S FULL";

export interface ShopPlate {
  readonly word: ShopPlateWord;
  /** The orders of this thing not yet served: in the queue or under way. Shown with ORDERED when over 1. */
  readonly orders: number;
}

/** The words as a plate shows them: `ORDERED x2` when two of it stand in the queue. */
export const plateText = (plate: ShopPlate): string => (plate.word === "ORDERED" && plate.orders > 1 ? `ORDERED x${plate.orders}` : plate.word);

/**
 * The plate of one thing on one tick. `orders`: how many orders of it are in the queue or under way.
 * `droppedAtTick`: the tick the guard last dropped an order of it with no press of it since, or null.
 */
export const plateOf = (orders: number, droppedAtTick: number | null, tick: number, fullTicks: number): ShopPlate => {
  const n = Number.isFinite(orders) && orders > 0 ? Math.floor(orders) : 0;
  if (droppedAtTick !== null && Number.isFinite(droppedAtTick) && tick >= droppedAtTick && tick - droppedAtTick < fullTicks) return { word: "TABLE'S FULL", orders: n };
  return { word: n > 0 ? "ORDERED" : "BUY", orders: n };
};
