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
 * a meeting pass (below) and then WARM_PASSES passes over the same things and places: the first meets every
 * form, the others give the engine the time to finish what the first began.
 *
 * Nothing of the table that is being set up is read, moved or remembered by these calls: they are made on
 * the table of its own, which is dropped. `warmed` says only that this process has paid, so that a second
 * table set up in it does not pay again. Of the table that is being set up only the outlines of its things
 * are kept (keepOutlines, below), at every set-up.
 */
import type { ClockNumbers } from "../../core/tick";
import type { Thing, ThingsSlice } from "../../core/world";
import { HAND_SIDES } from "../../core/world";
import type { Card, SeatName } from "../../game/events";
import { SEAT_NAMES, TABLE } from "./layout";
import { cardOfThing, dealHands, deckCards, pathEnd, stepPaths } from "./cards";
import { pushToPot } from "./money";
import { hasKind } from "./kinds";
import { keptOutlineOf } from "./landing";
import { carry, freePlaceNear, hold } from "./queries";
import { setTable } from "./setup";

const WARM_PASSES = 2;
const WARM_IDS = ["keys", "roll.You.0", "glass.You", "house_card", "ranking_card", "stack.You.0"] as const;
const WARM_AT: readonly (readonly [number, number])[] = [[0.44, 0], [-0.09, 0.34], [0.3, 0.2], [0, 0.17]];
const WARM_ROOMS = [0, 0.01] as const;
/**
 * THE MEETING PASS, before the others: one call for each asked thing, at the first place with no room. The
 * passes ask one thing eight times before the next, so the engine made standingFor fast on the keys alone and
 * threw that fast code away at the first flat thing, whose call gives a rule where the keys' gives yes or no
 * ("Insufficient type feedback for call", once or twice a run in 4 of 4 traced runs; asked in the other order,
 * a flat thing first, it threw at the keys instead, "wrong map", 3 of 3). With every form met in six calls
 * first: standingFor made fast once and thrown away 0 times, 4 of 4 traced runs and the twenty-first row of
 * tests/table.steady-alloc (MEASURED Dec 7, 2026, Node; Headset: UNKNOWN). The set-up's time is not told
 * apart: 329.6 to 396.6 ms without, 314.9 to 431.1 ms with, ten starts of a night each. Not mended by it: the
 * engine still throws away freeBesideStanding (3 times) and footprintOf (2 times) inside the set-up.
 * BY A CARD TOO (Dec 15, 2026, after the piles were laid apart, the lead's B8025 item 4 (i)): the first place
 * alone no longer led a thing by a low card before the engine was done, since the roll finds a free place by Donnie's
 * money at once. `lack` then met only things lying ON a card (a gap of 0) before the engine made it fast, and
 * its fast code was thrown away at the first thing lying BY one ("not a Smi", once in 4 of 4 traced runs;
 * tests/table.steady-alloc, the twentieth row). A second meeting pass now asks the last place, which is on the
 * ranking card: every thing asked there is led over the card's edge, on it and by it. Six calls more, after
 * the first six as they were, and with the passes' other room (10 mm): asked with no room as the first six
 * are, standingFor met no room but 0 in twelve calls and was thrown away at the first other ("not a Smi", 3
 * of 16 traced runs; with the other room 0 of 16; the row before the mend 0 of 10 on 07307998).
 * AND BY THE FELT'S EDGE: with that room the roll asked the first place is led out over the felt's edge by
 * Donnie's money, which no warm call met before the piles moved; it met it first in its 22nd call, and the
 * place's rule (the function letGoShortAt gives back) was thrown away there ("Insufficient type feedback for
 * call", 4 of 6 traced runs; the eighteenth row's MB read 0.37 to 1.24 where its bar is 0.14, 3 of 5 reads).
 * So the second meeting pass asks the first place too, with that room: 12 calls.
 */
const WARM_MEET_AT = WARM_AT.slice(0, 1);
const WARM_MEET_BY_CARD = [WARM_AT[0]!, WARM_AT[WARM_AT.length - 1]!];
const WARM_MEET_ROOMS = WARM_ROOMS.slice(0, 1);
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
const warmPass = (own: ThingsSlice, places: readonly (readonly [number, number])[] = WARM_AT, rooms: readonly number[] = WARM_ROOMS): number => {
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
    for (const at of places) for (const room of rooms) {
      freePlaceNear(own, id, at, room);
      calls++;
    }
    Object.assign(t, lay);
  });
  return calls;
};

/**
 * THE OUTLINES OF THE TABLE THAT IS BEING SET UP, kept here, outside any tick (landing.ts, keptOutlineOf: the
 * outline of a thing as it lies, kept on the thing while it lies so). The calls above are made on a table of
 * their own, so the things of this table had no kept outline, and the first call inside a tick made one for
 * each of them: 136 outlines in the first call after the hand is dealt, 0 in the calls after it, and that
 * first call 1.76 to 1.89 ms against a median of 0.90 to 0.93 ms (MEASURED Dec 7, 2026, Node, 89a9aaf8;
 * Headset: UNKNOWN). Every table set up pays this, not the first in a process alone: the outlines are of its
 * own things. A thing that has moved since is made anew at its next reading, as before. Nothing of the table
 * is moved, and nothing is written on its list: tests/table.firstcall holds both (the tables the same thing
 * for thing; no outline made anew in the first call for a thing that lies as the set-up laid it).
 */
const keepOutlines = (things: ThingsSlice): void => {
  for (let i = 0; i < things.list.length; i++) {
    const t = things.list[i];
    if (t && hasKind(t.kind)) keptOutlineOf(t);
  }
};

export const warmFreePlace = (things: ThingsSlice, clock: ClockNumbers): void => {
  keepOutlines(things);
  if (warmed) return;
  warmed = true;
  const own = tableInAHand(things, clock);
  warmPass(own, WARM_MEET_AT, WARM_MEET_ROOMS);
  warmPass(own, WARM_MEET_BY_CARD, WARM_ROOMS.slice(1));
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
