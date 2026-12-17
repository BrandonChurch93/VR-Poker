// A PRICE THE DEALER HAS COLLECTED AND THE GAME HAS GIVEN BACK COMES BACK ONTO THE PLAYER'S PILE (the lead's
// B9266, B9271 and B9280, Dec 16, 2026: "returning the collected cash in the correct form if player leaves during
// an already-paid but undelivered order; include the keys/night-end case ... check ledger and felt"; "take direct
// ownership of the refund path for the already collected stack and physical piece count").
//
// BEFORE. The game gives the price of a thing not yet handed over back to the player's seat inside the leave and
// inside every other end of the night (game.ts, giveBackHeld; B1379). owed.ts (settlePrices, B9001) then drops
// what the dealer has NOT yet taken of it. A stack he HAS taken for it is out of the game (data.spot "gone",
// where "away") and stayed out: with the price collected before the thing is handed over (the shop's pay-first
// order) the felt showed the player that many stacks fewer than the game counts, for the rest of the night's end.
//
// NOW, each tick with the night over, after owed.ts and before the tick's stamps (index.ts):
//   HOW MANY   by the ledger, as settlePrices reads it: the price stacks that are out of the game (kind stack,
//              data.owedKind "purchase", data.spot "gone") less the stacks the house keeps (the game's total less
//              the seats and the pot). Nothing over: nothing moves. The game's count owns the amount (B8259).
//   WHICH      the newest spend first (data.owedSpent, then data.owedTick, then the higher name): what the shop
//              still holds is the newest of what was paid.
//   HOW        the same things, stacks as stacks, none made and none taken away: a stack that is away is the
//              player's again (owner "You", data.spot "pile"), stands in the dealer's hand at his hold point
//              (where "man") and goes to the top of the player's pile, stamped as the dealer's move "refund" to
//              "You" (a kind of its own, agreed with the men's builder, 3:42 PM MT: the pot's "take_back" is
//              answered seated and at the pot, back.ts). While one of them is still on its way to his hold none
//              goes: they come back together on the first tick all of them are away.
//   SAID ONCE  world.things.owedBack: the tick, the hand, the names of the stacks; one saying for one end of the
//              night. data.owedBack on each stack (the tick); what it paid (owedRow, owedKind, owedSpent,
//              owedTick) stays written on it.
// WHAT IT DOES NOT DO. It gives the dealer no gesture and no steps: his hand for "refund" is his scene's (the
// men's builder's, to come). Until then the stamp is written with what he is doing, no giver answers it, and the
// stacks go ALONE from his hold point to the pile: counted right, with no hand. A price not yet delivered and a
// delivered price not yet collected, both there when the night ends, are set off against one another: no stack
// goes either way and settlePrices drops the row; the count is the game's.
// With no price collected before its thing is handed over (lead/gameplay 638c02e656ca) there is never more out
// of the game than the house keeps, and this file moves nothing.
import type { ClockNumbers } from "../../core/tick";
import type { Thing, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { config } from "../../core/config";
import { holdPointOf, startPath } from "./cards";
import { stampTop } from "./handsteps";
import { qLying } from "./kinds";
import { nextPilePlace } from "./money";

/** A stack the dealer took for a house price that is out of the game. */
const isCollectedPrice = (t: Readonly<Thing>): boolean => t.kind === "stack" && t.data.owedKind === "purchase" && t.data.spot === "gone";

/**
 * The collected price stacks the game has given back and the felt has not yet: the newest spend first. Empty
 * while the night is not over, and whenever no more is out of the game than the house keeps.
 */
export const owedBackOf = (world: Readonly<World>): Thing[] => {
  const view = world.game.view;
  if (!view?.nightOver) return [];
  const gone = world.things.list.filter(isCollectedPrice);
  if (gone.length === 0) return [];
  const seats = Object.values(view.seats).reduce((sum, seat) => sum + seat.dollars, 0);
  const house = (view.totalDollars - seats - view.potDollars) / config.game.stackValue;
  if (!Number.isSafeInteger(house) || house < 0) return [];
  const over = gone.length - house;
  if (over <= 0) return [];
  const n = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : -1);
  return gone
    .sort((a, b) => n(b.data.owedSpent) - n(a.data.owedSpent) || n(b.data.owedTick) - n(a.data.owedTick) || (a.id < b.id ? 1 : -1))
    .slice(0, over);
};

/** One tick of the way back: see the head of this file. Called after stepOwed, before the tick's stamps (stampMen). */
export const stepOwedBack = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  const back = owedBackOf(world);
  // While one of them is still on its way to his hold, none goes: one way back, said once.
  if (back.length === 0 || back.some((t) => t.where !== "away" || t.data.path === true)) return;
  const hand = config.game.dealer as ManName;
  const hold = holdPointOf(hand);
  // No way of theirs begins before the table knows whether his gesture for them is to come (handsteps.ts, stampMen:
  // one step of his from the stamp; NAMED.refund, the lead's B9457): until then every one is in his hand.
  // MEASURED before, with his gesture waited for (tests/table.owedbooks BOOKS=hand, seed 1987): the first stack was
  // 2 ticks on its way with no hand before the wait was known and it was put back.
  const step = Math.round(clock.tickHz / clock.puppetStepHz);
  // The oldest of them first: it was the lowest of the column he took.
  back.reverse();
  back.forEach((t, k) => {
    const place = nextPilePlace(things, "You", k);
    t.owner = "You";
    t.heldBy = null;
    t.p = [hold[0], hold[1], hold[2]];
    t.v = [0, 0, 0];
    t.data.spot = "pile";
    t.data.pile = place.pile;
    t.data.owedBack = tick;
    t.where = "man";
    startPath(t, place.at, qLying(place.yaw), tick, clock, { delayTicks: 1 + step + k * 4, waitsWith: "man", by: { seat: hand, kind: "refund", to: "You", nth: k, of: back.length } });
  });
  stampTop(back);
  things.owedBack = { tick, hand, to: "You", things: back.map((t) => t.id), stacks: back.length };
};
