// THE EARLIEST TICK A MAN'S NEXT ACTION THAT IS ALREADY KNOWN CAN BEGIN.
// The lead's ruling B520 (2), Dec 5, 2026: "Business begins only if it can end before his next action that is
// already known; a sip that cannot reach his mouth is not begun." No number of the game's waits is written
// here: every wait is read from src/game/gaps.ts (`paceSeconds`), and where it is a range its lower end is
// taken, so the tick given is never later than the tick the action really begins on.
//
// WHAT COUNTS AS KNOWN (this builder's reading; the lead rules):
//   - an action that waits in his queue, or for his cards: now;
//   - the game's pending step is his own (his ante, his turn, his draw, his show, his match of the keys);
//   - the pending step is another seat's ante, draw or show and his own of the same kind is still to come:
//     that seat's wait, then his own;
//   - the pending step is another seat's turn and he is still in: that seat's wait, then the lowest wait of
//     every man still in between that seat and him, then his own (the player's wait counts nothing);
//   - Sal's steps that order him: the call for the ante (then his ante), the shuffle and the deal (then the
//     look at his cards), the opening of a round of betting (then his turn, for he may be the first asked),
//     the opening of the draw (then his draw), the call for the cards (then his show), the naming and the
//     push of the pot to him, the end of the hand (then the next call for the ante and his ante);
//   - for the business a line of his own cuts (the sip, the peanut): a line of his the talk has answered with
//     that starts on a later tick.
// NOT known, and so not waited for: what another man's move will make of the hand, a reaction (a laugh, a
// lean back), a line the talk has not yet answered with.
import type { Ctx, ManState, World } from "../../core/world";
import type { ManName, SeatName } from "../../game/events";
import type { StepKind } from "../../game/game";
import { paceSeconds } from "../../game/gaps";

const lowest = (v: number | readonly [number, number]): number => (typeof v === "number" ? v : v[0]);
/** The lowest seconds the table waits before a step (src/game/night.ts, `waitBefore`). */
export const lowestWaitSeconds = (what: StepKind): number => {
  switch (what) {
    case "start_hand":
      return lowest(paceSeconds.beforeAnteCall);
    case "ante":
      return lowest(paceSeconds.manAnte);
    case "match_keys":
      return lowest(paceSeconds.manMatchesKeys);
    case "shuffle":
      return lowest(paceSeconds.beforeShuffle);
    case "deal":
      return lowest(paceSeconds.shuffle);
    case "open_round":
      return lowest(paceSeconds.beforeBetting);
    case "turn":
      return lowest(paceSeconds.manMove);
    case "open_draw":
      return lowest(paceSeconds.beforeDraw);
    case "draw":
      return lowest(paceSeconds.manDraw);
    case "call_for_cards":
      return lowest(paceSeconds.beforeShowdown);
    case "show":
      return lowest(paceSeconds.manShows);
    case "name_pot":
      return lowest(paceSeconds.readingTheHands);
    case "push_pot":
      return lowest(paceSeconds.potPush);
    case "end_hand":
      return lowest(paceSeconds.gatherCards);
    default:
      return 0;
  }
};

/** The kind of step that is a seat's own action, in turn. */
const OWN: ReadonlySet<StepKind> = new Set<StepKind>(["ante", "turn", "draw", "show", "match_keys"]);

/**
 * The earliest tick his next known action can begin, seen on puppet step T; Infinity where none is known.
 * `cutByLine`: the business asked about is one a line of his own cuts.
 * A requested movement can use the clock of the already scheduled move.
 * Leave optional idle business on its old lower bound: extending those
 * gaps would change what he does and what his random stream draws.
 */
export const knownNextTick = (world: Readonly<World>, me: ManName, s: Readonly<ManState>, T: number, tickHz: number, cutByLine = false, scheduled = false): number => {
  if (s.queue.length > 0 || s.awaits.length > 0) return T;
  const ticks = (seconds: number): number => Math.round(seconds * tickHz);
  let known = Infinity;
  if (cutByLine) for (const l of world.talk.coming) if (l.speaker === me && l.cutTick === null) known = Math.min(known, Math.max(T, l.startTick));
  const view = world.game.view;
  const step = world.game.pending;
  if (!view || !step || world.game.over) return known;
  const since = world.game.waitingSince;
  // The tick the pending step can come at the earliest. The player's own step has no wait of the table's: now.
  const clock = scheduled ? world.game.nextStepTick : null;
  const due = step.actor === "You" ? T : Math.max(T, clock ?? (since + ticks(lowestWaitSeconds(step.what))));
  const mine = view.seats[me];
  const stillIn = view.stillIn as readonly SeatName[];
  if (OWN.has(step.what) && step.actor === me) return Math.min(known, due);
  switch (step.what) {
    case "start_hand":
      // Sal calls for the ante; every seat with money antes after it.
      if (mine.stacks > 0) known = Math.min(known, due + ticks(lowestWaitSeconds("ante")));
      break;
    case "ante":
      if (mine.putInThisHandStacks === 0 && mine.stacks > 0) known = Math.min(known, due + ticks(lowestWaitSeconds("ante")));
      break;
    case "shuffle":
      if (mine.putInThisHandStacks > 0) known = Math.min(known, due + ticks(lowestWaitSeconds("deal")));
      break;
    case "deal":
      if (mine.putInThisHandStacks > 0) known = Math.min(known, due);
      break;
    case "finish_deal":
    case "open_round":
      // The round opens and a seat is asked; which one is not read here: he may be the first.
      if (stillIn.includes(me)) known = Math.min(known, due + ticks(lowestWaitSeconds("turn")));
      break;
    case "open_draw":
      if (stillIn.includes(me)) known = Math.min(known, due + ticks(lowestWaitSeconds("draw")));
      break;
    case "name_pot":
      if (view.showdown?.winners.includes(me)) known = Math.min(known, due + ticks(lowestWaitSeconds("push_pot")));
      break;
    case "end_hand":
      // The next hand's call for the ante, then his ante.
      if (mine.stacks > 0) known = Math.min(known, due + ticks(lowestWaitSeconds("start_hand")) + ticks(lowestWaitSeconds("ante")));
      break;
    case "turn": {
      // Another seat is asked. Every man still in from that seat round to him takes his own lowest wait before
      // he moves, and he himself his; the player's wait is not the table's and counts nothing. If the round
      // closes before it reaches him, what he does next (his draw, his show) waits longer than this.
      if (!stillIn.includes(me)) break;
      const order = view.order as readonly SeatName[];
      const from = order.indexOf(step.actor);
      let waits = 0;
      for (let i = 1; i <= order.length; i++) {
        const seat = order[(from + i) % order.length]!;
        if (!stillIn.includes(seat)) continue;
        if (seat !== "You") waits += 1;
        if (seat === me) break;
      }
      known = Math.min(known, due + waits * ticks(lowestWaitSeconds("turn")));
      break;
    }
    case "draw":
      if (stillIn.includes(me) && mine.swapped === null) known = Math.min(known, due + ticks(lowestWaitSeconds("draw")));
      break;
    case "call_for_cards":
      if (stillIn.includes(me)) known = Math.min(known, due + ticks(lowestWaitSeconds("show")));
      break;
    case "show":
      if (stillIn.includes(me) && s.cards !== "shown") known = Math.min(known, due + ticks(lowestWaitSeconds("show")));
      break;
    case "push_pot":
      if (view.showdown?.winners.includes(me)) known = Math.min(known, due);
      break;
    default:
      break;
  }
  return known;
};

/**
 * The puppet's `businessMayBegin` for a built man: a business he picked himself begins only if the longest
 * performance drawn for it ends on or before the earliest tick his next known action can begin. A business
 * nothing is drawn for is let through as before.
 */
export const businessGate =
  (me: ManName, longestSteps: (action: string) => number | null, cutByHisOwnLine: (action: string, variant: number) => boolean) =>
  (action: string, s: Readonly<ManState>, T: number, world: Readonly<World>, ctx: Ctx): boolean => {
    const steps = longestSteps(action);
    if (steps === null) return true;
    const k = ctx.clock.tickHz / ctx.clock.puppetStepHz;
    return T + steps * k <= knownNextTick(world, me, s, T, ctx.clock.tickHz, cutByHisOwnLine(action, 0));
  };
