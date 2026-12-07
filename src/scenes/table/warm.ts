/**
 * PAID ONCE AT THE TABLE'S SET-UP, OUTSIDE ANY TICK (the lead's B1768, 2, Dec 6, 2026: "pay what is left once
 * at the table's set-up, outside any tick; row: the first call inside a tick costs no more than twice the
 * median").
 *
 * The first call of freePlaceNear in a process cost 12 to 30 ms against a median of 1.2 to 1.9 ms (MEASURED,
 * Node alone; Headset: UNKNOWN). What was left after the outlines made anew in each call were cut is the
 * engine reading the call's code for the first time, and reading it again the first time the call meets what
 * a table at its set-up does not have: a thing in a hand, cards dealt to the rows, stacks pushed to the pot.
 * So the set-up makes the call and throws the answers away, on a table of its own: set as this one is
 * (setTable), then brought to the middle of a hand by the table's own code (dealHands, pushToPot, stepPaths
 * until all of it lies), each asked thing taken in turn by the table's own hold and carry and put back as it
 * lay (one thing in a hand at a time: with the house card in one hand and the ranking card in the other a call
 * cost 1,254 to 2,588 ms, MEASURED Dec 6, 2026, which is not this file's to pay). The calls are made in
 * WARM_PASSES passes over the same things and places: the first meets every form, the others give the engine
 * the time to finish what the first began.
 *
 * Nothing of the table that is being set up is read, moved or remembered by this: the calls are made on the
 * table of its own, which is dropped. `warmed` says only that this process has paid, so that a second table
 * set up in it does not pay again.
 */
import type { ClockNumbers } from "../../core/tick";
import type { Thing, ThingsSlice } from "../../core/world";
import { HAND_SIDES } from "../../core/world";
import type { Card, SeatName } from "../../game/events";
import { SEAT_NAMES, TABLE } from "./layout";
import { cardOfThing, dealHands, deckCards, pathEnd, stepPaths } from "./cards";
import { pushToPot } from "./money";
import { carry, freePlaceNear, hold } from "./queries";
import { setTable } from "./setup";

const WARM_PASSES = 2;
const WARM_IDS = ["keys", "roll.You.0", "glass.You", "house_card", "ranking_card", "stack.You.0"] as const;
const WARM_AT: readonly (readonly [number, number])[] = [[0.44, 0], [-0.09, 0.34], [0.3, 0.2], [0, 0.17]];
const WARM_ROOMS = [0, 0.01] as const;
const POT_STACKS_A_MAN = 3;
let warmed = false;

/** A table of its own, set as `things` was and brought to the middle of a hand by the table's own code. */
const tableInAHand = (things: ThingsSlice, clock: ClockNumbers): ThingsSlice => {
  const own: ThingsSlice = {
    ...things,
    list: [],
    made: {},
    happened: [],
    waitingDeal: null,
    handWas: Object.fromEntries(HAND_SIDES.map((side) => [side, { ...things.handWas[side] }])) as ThingsSlice["handWas"],
  };
  setTable(own);
  const deck = deckCards(own).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s]!)])) as Record<SeatName, Card[]>;
  let last = dealHands(own, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz);
  for (const seat of SEAT_NAMES) {
    if (seat === "You") continue;
    for (const t of pushToPot(own, seat, POT_STACKS_A_MAN, 0, clock)) last = Math.max(last, pathEnd(t));
  }
  for (let tick = 0; tick <= last + 2 || own.list.some((t: Thing) => t.data.path === true && tick < last + 600); tick++) stepPaths(own, tick);
  return own;
};

/** One pass of the calls over the things and places on `own`; gives how many calls were made. */
const warmPass = (own: ThingsSlice): number => {
  let calls = 0;
  WARM_IDS.forEach((id, i) => {
    const t = own.list.find((g) => g.id === id);
    if (!t) return;
    // One thing in a hand at a time, as a hand at the table holds it; it is put back as it lay before the next is taken.
    const lay = { p: [...t.p], q: [...t.q], v: [...t.v], w: [...t.w], asleep: t.asleep, heldBy: t.heldBy, where: t.where, owner: t.owner, data: { ...t.data } };
    const side = HAND_SIDES[i % HAND_SIDES.length]!;
    const grip = { p: [0.1, TABLE.feltY + 0.2, 0.25] as [number, number, number], q: [...t.q] as Thing["q"] };
    hold(own, id, side, grip);
    carry(own, id, side, grip);
    for (const at of WARM_AT) for (const room of WARM_ROOMS) {
      freePlaceNear(own, id, at, room);
      calls++;
    }
    Object.assign(t, lay);
  });
  return calls;
};

export const warmFreePlace = (things: ThingsSlice, clock: ClockNumbers): void => {
  if (warmed) return;
  warmed = true;
  const own = tableInAHand(things, clock);
  for (let pass = 0; pass < WARM_PASSES; pass++) warmPass(own);
};

/**
 * The same calls made again, for the row that reads what they make once the set-up has paid
 * (tests/table.steady-alloc.test.ts; the lead's B2278, 5: "the warm pass, freeBesideStanding first ... row
 * first"): a table of its own as the set-up's, and the way to make one pass of the calls on it, which gives how
 * many calls it made. Nothing of `things` is read, moved or remembered. The game does not call this.
 */
export const warmCallsAgain = (things: ThingsSlice, clock: ClockNumbers): (() => number) => {
  const own = tableInAHand(things, clock);
  return () => warmPass(own);
};
