// SAL'S OWN EXCHANGE ON THE TABLE (the lead's B8546, B8682, B8698, Dec 16, 2026; src/scenes/sal/swap.ts).
//
// Before: on the game's `cards_swapped` for him the table laid his whole fan down and put what he gave up on
// its way to the pile at once (index.ts, `matchHand`): drawn, those cards went down to his row with the others,
// by no hand, and from the row to the pile by no hand.
// Now: on that event the cards he KEEPS are laid down as they were and his fresh cards are dealt on the ticks
// they were (nothing of the deal is changed). The cards he gives up stay in his fan, in his left hand, marked
// (`holdSalSwap`); they are drawn in that hand as it moves (draw.ts, `carryFan`). Each tick (`stepSalSwap`):
// on the tick his hand lets a card go (swap.ts, `swapLetGoTick`) the card is put on its way
// to the pile from his hand, under his name, and goes there alone: the release.
//
// NOTHING OF THE GAME IS READ BUT WHAT IT SAID (which cards he holds). He does not begin "dealer draws" within
// a puppet step of the event, his action is cut, or a card is no longer in his fan: what is left is let go at
// once, so no card waits on a hand that does not come. All of it is the marks on the cards and the tick: a
// night stepped from any tick reads the same.
import type { ClockNumbers } from "../../core/tick";
import type { ManState, Thing, ThingsSlice } from "../../core/world";
import { SAL_SWAP, SWAP_ACTION, swapLetGoTick } from "../sal/swap";
import { FAN_WAY_TICKS, cardsAt, discard, spotOf } from "./cards";
import { qLying } from "./kinds";

/** A card of his that waits in his left hand to be given up. */
export const salGivesUp = (t: Readonly<Thing> | undefined | null): boolean => !!t && t.kind === "card" && typeof t.data?.swapFrom === "number";

const unmark = (t: Thing): void => {
  delete t.data.swapFrom;
  delete t.data.swapNth;
  delete t.data.swapOf;
};

/**
 * `cards_swapped` for Sal, before his fan is laid down: the cards he gives up are marked and stay in his fan.
 * `wanted`: the ids of the cards the game says he holds now. Nothing is marked with the switch off, with no fan
 * in his hand (his cards lie in his row: no hand has them), with a card of his on a path or in the player's
 * hand, or when he gives up none or more than three: the table then does it all as before.
 * Every card of his fan keeps which card of how many it is there, for the drawer (`keepSalSwapFan`).
 */
export const holdSalSwap = (things: ThingsSlice, wanted: ReadonlySet<string>, tick: number): boolean => {
  if (!SAL_SWAP.on) return false;
  const fan = cardsAt(things, "fan", "Sal").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  if (fan.length === 0 || fan.some((t) => t.heldBy !== null || t.data.path)) return false;
  const gives = fan.filter((t) => !wanted.has(t.id));
  if (gives.length === 0 || swapLetGoTick(0, gives.length) < 0) return false;
  fan.forEach((t, i) => {
    t.data.swapI = i;
    t.data.swapN = fan.length;
  });
  for (const t of gives) {
    t.data.swapFrom = tick;
    t.data.swapNth = -1;
    t.data.swapOf = gives.length;
    t.data.fanI = Number(t.data.swapI);
    t.data.fanN = fan.length;
    delete t.data.fanAt;
  }
  return true;
};

/** After his fan was laid down: a card on its way down is the card of the whole fan it was, not of the cards laid. */
export const keepSalSwapFan = (things: ThingsSlice): void => {
  for (const t of things.list) {
    if (!t || t.kind !== "card" || typeof t.data?.swapI !== "number") continue;
    if (!salGivesUp(t) && typeof t.data.fanI === "number") {
      t.data.fanI = t.data.swapI;
      t.data.fanN = t.data.swapN;
    }
    delete t.data.swapI;
    delete t.data.swapN;
  }
};

/** Lets one go: from his fan onto its way to the pile, under his name, alone from this tick (no giver is asked). */
const letGo = (things: ThingsSlice, t: Thing, sal: Readonly<ManState> | null | undefined, tick: number, clock: ClockNumbers): void => {
  const nth = Math.max(0, Number(t.data.swapNth));
  const of = Math.max(1, Number(t.data.swapOf));
  unmark(t);
  if (spotOf(t) !== "fan" || t.data.path || t.heldBy !== null) return;
  // Its way from his hand rides on its path (cards.ts, `rideOn`): it is drawn from his hand as it is on this tick.
  t.data.fanUp = FAN_WAY_TICKS;
  t.data.fanDx = 0;
  t.data.fanDy = 0;
  t.data.fanDz = 0;
  t.data.fanSeat = "Sal";
  // The world's card lies as it will on the pile from the start, so its path has no turn of its own beside the
  // way's turn from his hand (cards.ts, `rideWayPose`: 3/4 of WAY_TURN_DEGREES a tick at the most).
  t.q = qLying(0, false);
  discard(things, t, tick, clock, 0, { seat: "Sal", kind: "discard", nth, of });
  // His hand has let it go: the stamp is whole at once and says so (handsteps.ts, `stampMen`).
  if (sal) {
    t.data.mvAction = sal.action;
    t.data.mvVariant = sal.variant;
    t.data.mvSince = sal.actionSince;
    if (typeof sal.actionUntil === "number") t.data.mvUntil = sal.actionUntil;
    if (Array.isArray(sal.args)) t.data.mvArgs = JSON.stringify(sal.args);
    t.data.mvKnown = tick;
    t.data.mvCut = null;
    t.data.mvAlone = true;
  }
};

/** One tick of the wait. `ticksPerStep`: ticks a puppet step. */
export const stepSalSwap = (things: ThingsSlice, sal: Readonly<ManState> | null | undefined, tick: number, clock: ClockNumbers, ticksPerStep: number): void => {
  const marked = things.list.filter((t) => salGivesUp(t));
  if (marked.length === 0) return;
  const from = Number(marked[0]!.data.swapFrom);
  const his = !!sal && sal.action === SWAP_ACTION && sal.actionSince >= from - ticksPerStep && tick < (sal.actionUntil ?? Infinity);
  if (!his) {
    // He has not begun it yet: one puppet step is waited for him. After that, or cut, or over: all at once.
    if (tick - from > ticksPerStep || (!!sal && sal.actionSince > from)) for (const t of marked) letGo(things, t, sal, tick, clock);
    return;
  }
  for (const t of marked) {
    const nth = Number(t.data.swapNth);
    const at = swapLetGoTick(nth, Number(t.data.swapOf));
    // Not in his fan any more (gathered, taken by the player), or no tick for it: it does not wait.
    if (spotOf(t) !== "fan" || t.data.path || t.heldBy !== null || at < 0) { letGo(things, t, sal, tick, clock); continue; }
    if (tick >= sal!.actionSince + at) letGo(things, t, sal, tick, clock);
  }
};
