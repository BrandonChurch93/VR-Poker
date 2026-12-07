// What the shop hears of the table and the hands (the lead's B2793 and B2801, Dec 7, 2026).
//
// A press `shop.use:` or `shop.hands:` is made by a script or a gag alone (src/shop/gags.ts). In a night played by
// hands nobody makes one, so until this file nothing the player's hands did to a man reached the shop. The table
// already says what a thrown thing did: one row of world.things.happened, what "hit", `on` the man's name
// (src/core/world.ts, ThingHappening). The hands already say which thing a hand let go last and on which tick
// (world.hands.more[side].lastHeld and letGoAt). This file reads the two together and names the use or the hand
// on a man that a press would have named. The shop writes neither slice.
import type { HandSide, Thing, World } from "../core/world";
import type { ManName } from "../game/events";
import { isManName } from "./catalog";
import type { HandOnManAction, ItemUseAction } from "./items";

/** What a thrown thing that hit a man is to the shop: a use of one of the eighteen, or a hand on a man. */
export type HeardAct = { readonly use: ItemUseAction } | { readonly hand: HandOnManAction };

export interface HeardThrow {
  /** The thing's id in world.things, and the tick the hand let it go: one flight is heard once. */
  readonly thing: string;
  readonly letGoAt: number;
  readonly man: ManName;
  readonly act: HeardAct;
}

/** How long after a hand let a thing go a hit on a man is still that throw's, seconds. */
export const FLIGHT_SECONDS = 3;

/**
 * The act a thrown thing is, by its kind, when it hits a man (kit/13-SHOP.md, sections 5 and 6). Null: not the
 * shop's to answer. Cards and money thrown at a man are the script's own (blocks B8 and B9; section 6).
 */
export const actOfThrownThing = (thing: Pick<Thing, "kind" | "data">, man: ManName): HeardAct | null => {
  switch (thing.kind) {
    case "card":
    case "stack":
    case "roll":
      return null;
    case "die":
      return { use: { item: "dice", kind: "throw_at_man", man } };
    case "dart":
      return { use: { item: "darts", kind: "throw_at_man", man } };
    case "ball":
      return { use: { item: "ball", kind: "throw_at_man", man } };
    case "peanut":
      return { hand: { kind: "throw_peanut", man } };
    case "glass":
      // A glass with drink in it: the drink is in his face. An empty one bounces off him.
      return typeof thing.data?.fill === "number" && thing.data.fill > 0 ? { hand: { kind: "drink_splash", man } } : { hand: { kind: "throw_other", man } };
    default:
      // "Throws a thing that bounces off him" (section 6): any other thing of the room or of the eighteen.
      return { hand: { kind: "throw_other", man } };
  }
};

const SIDES: readonly HandSide[] = ["left", "right"];

/**
 * The throws of this tick: every row of world.things.happened that says a thing hit a man, where the thing is
 * the one a hand of the player let go last, no longer than FLIGHT_SECONDS ago. A thing a man threw, a card Sal
 * dealt and a thing that fell by itself are no throw of the player's. `heard` holds the flights already
 * answered ("<thing>@<tick let go>") and is added to here.
 */
export const throwsHeard = (world: Readonly<World>, tick: number, tickHz: number, heard: Set<string>): HeardThrow[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardThrow[] = [];
  for (const row of rows) {
    if (!row || row.what !== "hit" || !isManName(row.on)) continue;
    const letGoAt = Math.max(
      ...SIDES.map((side) => {
        const more = world.hands?.more?.[side];
        return more && more.lastHeld === row.id && Number.isInteger(more.letGoAt) && more.letGoAt >= 0 ? more.letGoAt : -1;
      }),
    );
    if (letGoAt < 0 || tick - letGoAt > FLIGHT_SECONDS * tickHz) continue;
    const key = `${row.id}@${letGoAt}`;
    if (heard.has(key)) continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    const act = thing ? actOfThrownThing(thing, row.on) : null;
    if (!act) continue;
    heard.add(key);
    out.push({ thing: row.id, letGoAt, man: row.on, act });
  }
  return out;
};
