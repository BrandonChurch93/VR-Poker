import type { ShopSlice, Thing, World } from "../core/world";

export type Hinge = Pick<ShopSlice, "tapeDoorOpen" | "tapeDoorMovedAtTick" | "tapeDoorOpenAtMove">;
export const seated: Hinge = { tapeDoorOpen: false, tapeDoorMovedAtTick: null, tapeDoorOpenAtMove: 0 };

// A take keeps the same projection as a live draw. Replace, never mutate,
// these rows when a key moves: the preceding frame can still be in use.
export interface Decks {
  focus: string | null;
  doors: readonly (Hinge & { uid: string })[];
}
export type DeckShop = ShopSlice & { decks?: Decks };

export const deliveredDeck = (world: Readonly<World>, t: Thing): boolean =>
  t.kind === "boombox" && t.where !== "away" && !t.data?.broken && t.data?.bought === t.id &&
  world.shop?.bought?.some(b => b?.uid === t.id && b?.item === "boombox") === true;

/** Only anonymous preview models share the old two shapes. A stale receipt is not a preview. */
export const previewDeck = (world: Readonly<World>, t: Thing): boolean =>
  t.data?.bought == null && !world.shop?.bought?.some(b => b?.item === "boombox");

// Older single-deck takes have no focus. Never project their globals on
// several delivered units at once.
const shared = (shop: DeckShop): boolean => {
  let count = 0;
  if (shop?.bought) for (const b of shop.bought) if (b?.item === "boombox" && ++count > 1) return false;
  return true;
};

export const deckPlaying = (shop: DeckShop, uid: string): boolean =>
  shop?.boomboxPlaying === true && (shop.decks ? shop.decks.focus === uid : shared(shop));

export const hingeOf = (shop: DeckShop, uid: string): Hinge =>
  shop?.decks ? shop.decks.doors.find(d => d.uid === uid) ?? seated :
    shared(shop) ? shop ?? seated : seated;
