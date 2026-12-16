// A MAN'S ROW WAITS FOR HIS GLASS (the lead's B9312, Dec 16, 2026).
//
// A man's row comes up as a fan when his turn comes (index.ts, `turn_started`; cards.ts, `takeRowUp`). Where he
// is in a sip on that tick, his glass in that hand, the cards went up through the glass. Here the row is left
// lying and each of its cards is given the word `upOwed`; on the first tick his hand is free of the glass
// (`glassInHand`, below), and the cards are still his to hold, the row is taken up as before.
//
// What it does not do: it does not wait on the game (the game's clock, his turn and his move are not read to
// hold anything back), it takes no card up after his fold, his exchange or his show (those lay the fan down, or
// find the row lying, as they do for a row never taken up), and it cannot wait longer than the sip and its way
// home (`glassInHand` is false after them whatever else he does). Vince alone: his is the one night it was seen in
// (seed 1987 with the player's fold 480 to 520 ticks late; tests/table.fanclear.test.ts, row 15).
//
// The only state is the word on the card (`thing.data.upOwed`), in the world. No three.js, no file reads.

import type { ManName, TableView } from "../../game/events";
import type { ThingsSlice } from "../../core/world";
import { cardsAt, cardsOf, spotOf, takeRowUp } from "./cards";
import { mayCarryOn, type GlassHoldWorld } from "./glasshold";

/**
 * Whether his glass may be in his hand on `tick`, for the row's wait: `mayCarryOn`, less the one case it keeps
 * for a cut sip's sake and a whole sip does not need. A sip that ran its given ticks out (the start after it
 * began no sooner than the sip's `since + span`, and cut nothing) has set the glass down and brought the hand
 * home inside its own steps; `mayCarryOn` still says yes for the way home's length after it, having no way to
 * tell (men/holds.ts). A sip that was cut, or one whose span is not written, waits the way home out.
 */
const glassInHand = (world: GlassHoldWorld, man: ManName, tick: number): boolean => {
  if (!mayCarryOn(world, man, tick)) return false;
  const state = world?.men?.[man];
  if (!state || state.action === "sip" || state.cut === true) return true;
  if ((state as { homing?: { action: string } | null }).homing?.action === "sip") return true;
  const sip = state.befores?.[0];
  if (!sip || sip.action !== "sip" || typeof sip.span !== "number" || !(sip.span > 0)) return true;
  return state.actionSince < sip.since + sip.span;
};

/** The men whose row waits for their glass. */
const WAITS: readonly ManName[] = ["Vince"];
const OWED = "upOwed";

/** His row cards that lie still and were asked up while his glass was in his hand. */
export const rowOwedUp = (things: ThingsSlice, man: ManName) => cardsAt(things, "row", man).filter((t) => t.data[OWED] === true);

/** The word is taken off every card of his: nothing of his is owed a way up. */
export const forgetRowOwed = (things: ThingsSlice, man: ManName): void => {
  for (const t of cardsOf(things)) if (t.data.seat === man && t.data[OWED] !== undefined) delete t.data[OWED];
};

/**
 * His turn has come and his row lies: true where the row is left lying for his glass (its cards are owed their
 * way up), false where the caller takes it up now as it always did.
 */
export const rowWaitsForGlass = (things: ThingsSlice, world: GlassHoldWorld, man: ManName, tick: number): boolean => {
  // Inside the sip itself, the one case a night has shown. A turn that comes on a cut sip's way home, or after
  // the sip, is taken up at once as it always was (no night has one in his glass; the lead's B8735 and B9100).
  if (!WAITS.includes(man) || world?.men?.[man]?.action !== "sip" || !glassInHand(world, man, tick)) return false;
  for (const t of cardsAt(things, "row", man)) if (!t.data.path) t.data[OWED] = true;
  return true;
};

/** Whether the cards are still his to hold up: a hand is being played, he is in it and has not folded. */
const stillHis = (view: TableView | null | undefined, man: ManName): boolean => {
  if (!view) return false;
  if (view.stage !== "before_draw" && view.stage !== "draw" && view.stage !== "after_draw") return false;
  const seat = view.seats[man];
  return !!seat && seat.inHand && !seat.folded;
};

/**
 * Once a tick, after the game's happenings are shown: a row owed its way up goes up on the first tick his hand
 * is free of his glass, if the cards are still his to hold; if they are not, the word is dropped and the row
 * lies. Returns the men whose row went up on this tick.
 */
export const stepRowsOwedUp = (things: ThingsSlice, world: GlassHoldWorld, view: TableView | null | undefined, tick: number): ManName[] => {
  const up: ManName[] = [];
  for (const man of WAITS) {
    if (!cardsOf(things).some((t) => t.data.seat === man && t.data[OWED] !== undefined)) continue;
    const owed = rowOwedUp(things, man);
    if (!stillHis(view, man) || owed.length === 0) {
      forgetRowOwed(things, man);
      continue;
    }
    if (glassInHand(world, man, tick)) continue;
    forgetRowOwed(things, man);
    if (cardsAt(things, "row", man).some((t) => !t.data.path && spotOf(t) === "row")) {
      takeRowUp(things, man);
      up.push(man);
    }
  }
  return up;
};
