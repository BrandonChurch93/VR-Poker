// A ROLL THE DEALER BREAKS LIES WHERE IT LAY UNTIL HIS HAND HAS IT, AND IS OUT OF THE GAME WHEN THAT HAND LETS IT GO
// (the lead's B8694, Dec 16, 2026: "own the new actual roll-break failure and its timing stamps on the table side
// ... no change to accounts or betting"; the shape agreed with the men's builder, 8:00 AM MT: "it rides and at the
// let go it is in his hand: hidden from the next tick, no flight").
//
// MEASURED before this (tests/table.awardride, BYHANDS=1 SEED=5, d558d5e7bf): the game breaks the player's roll on
// tick 21476; the roll's way to the dealer's hold point began on that tick, with no stamp: in the air on the next
// tick while he was idle, his nearest bone 486 mm from it, 127 mm at the least on its whole way; his "break a
// roll" began 4 ticks later.
//
// THE RULE. The roll is stamped as his move (money.ts, breakRoll: "roll_in") and its world's way waits
// `rollInWaitTicks` before it begins, so it has not begun when the stamp gets his action (handsteps.ts, stampMen).
// On the tick the stamp is written with a hand's steps for it, the way's start is set so that it ENDS the tick
// after his let go: until then the roll is in the world and is drawn where it lay and then in his hold
// (onmove.ts); from that tick it is away, as its way always ended. The way's length and shape are not touched; a
// way that has begun is not touched; with no steps (no man built, he does not begin the action, his giver has
// none) nothing is touched and the roll goes alone as it did, that wait later. No count reads the roll after the
// game's tick (its spot is "gone" from then), so no count and no owner changes by this.
import type { Thing } from "../../core/world";
import { pathEnd } from "./cards";
import { stepsOnMove } from "./onmove";

export const endRollWaysWithHand = (list: readonly Thing[], tick: number): void => {
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "roll" || d.mvKind !== "roll_in" || d.path !== true || d.mvKnown !== tick) continue;
    if (d.mvAlone === true || d.mvCut !== null || !(Number(d.pathT0) > tick)) continue;
    const on = stepsOnMove(list, t);
    if (!on || on.alone === true || !(on.steps.letGo < Number.MAX_SAFE_INTEGER)) continue;
    const long = pathEnd(t) - Number(d.pathT0);
    d.pathT0 = Math.max(tick + 1, on.steps.letGo + 1 - long);
  }
};
