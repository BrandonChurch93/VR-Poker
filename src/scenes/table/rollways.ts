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
// On the tick the stamp is written with a hand's steps for it, the way's start is set so that it ENDS in the step
// of his let go's tick (the frame drawn after that step is the first without it): until then the roll is in the world and is drawn where it lay and then in his hold
// (onmove.ts); from that tick it is away, as its way always ended. The way's length is not touched where it can
// end by then, and is made shorter where it cannot (MEASURED, tests/table.rollbreak 2: a way of 33 ticks, 29 to
// the let go: the roll was in the world 4 ticks after it); a way that has begun is not touched; with no steps (no man built, he does not begin the action, his giver has
// none) nothing is touched and the roll goes alone as it did, that wait later. No count reads the roll after the
// game's tick (its spot is "gone" from then), so no count and no owner changes by this.
import type { Thing } from "../../core/world";
import { pathEnd } from "./cards";
import { config } from "../../core/config";
import { landingTickOf } from "./handsteps";
import { stepsOnMove } from "./onmove";

export const endRollWaysWithHand = (list: readonly Thing[], tick: number): void => {
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "roll" || d.mvKind !== "roll_in" || d.path !== true || d.mvKnown !== tick) continue;
    if (d.mvAlone === true || d.mvCut !== null || !(Number(d.pathT0) > tick)) continue;
    const on = stepsOnMove(list, t);
    if (!on || on.alone === true || !(on.steps.letGo < Number.MAX_SAFE_INTEGER)) continue;
    const long = pathEnd(t) - Number(d.pathT0);
    // THE DRAWN TICK IS THE WORLD'S AFTER THE STEP (src/core/engine.ts: a step of tick T leaves world.tick T + 1, and
    // the frame is drawn at that). The roll is last drawn, in his hold, on the let go's tick: so its way ends, and it
    // is away, in the step of the tick before that frame's, `letGo`. MEASURED before, with the men's 889fdf2a9f
    // joined (tests/table.awardride, BYHANDS=1 SEED=5, break on tick 21476, his let go +32): the way ended a tick
    // later and the roll was drawn going on alone for 1 tick, 47.5 mm from the tick before.
    const start = Math.max(tick + 1, on.steps.letGo - long);
    d.pathT0 = start;
    // Too long a way to end by then (his let go is sooner than a way of that length from the next tick): its
    // flight is made as short as it must be. Nobody sees that way: the roll is drawn by his hand until it is away.
    const room = Math.max(1, on.steps.letGo - start);
    if (long > room) {
      const slide = Math.min(Math.max(0, Number(d.pathSlide)), room - 1);
      d.pathSlide = slide;
      d.pathFly = room - slide;
    }
  }
};

/**
 * WHILE A BROKEN ROLL WAITS FOR HIS "break a roll" (handsteps.ts, stampMen: `mvQueued`, this tick; the lead's B8788)
 * the world's ways of its pieces do not begin: the roll lies where it lay, the stacks of its change are in his hand.
 * A way that has not begun begins a tick later, so the pieces keep the ticks they leave apart. One that began in the
 * ticks before the wait was known (the first stack of the change leaves a tick after the break; `waitTicks` is 4)
 * is put back where it came from, in his hand, to begin again: MEASURED nowhere drawn, it is not out until his
 * hand brings it (onmove.ts, `notOutYet`). On the tick the stamp is written no way is held: the roll's is then set
 * by his hand (above), the others begin as they would have.
 */
export const holdRollWaysWhileQueued = (list: readonly Thing[], tick: number): void => {
  for (const t of list) {
    const d = t?.data;
    if (!d || d.path !== true || d.mvQueued !== tick || (d.mvKind !== "roll_in" && d.mvKind !== "change_out")) continue;
    if (Number(d.pathT0) > tick) {
      d.pathT0 = Number(d.pathT0) + 1;
      continue;
    }
    if (d.mvKind !== "change_out" || d.mvFromHand !== true) continue;
    t.p = [Number(d.fromX), Number(d.fromY), Number(d.fromZ)];
    t.v = [0, 0, 0];
    t.where = "man";
    d.pathT0 = tick + 2;
  }
};

/**
 * THE CHANGE OF A BROKEN ROLL IS IN HIS HAND IN THE WORLD UNTIL HIS HAND BRINGS IT (the lead's B8788; the men's
 * builder's stood break at the player's place, 9:47 AM MT Dec 16, 2026: an action of 400 ticks, the roll's touch
 * +123, its let go +223, the change after it).
 * BEFORE: the world's ways of the change began 1, 5, 9 ... ticks after the break and lay in his piles 45 to 62
 * ticks after it, whatever his hand did; they are drawn by his hand (onmove.ts), hidden until its touch. With his
 * seated 52 ticks the world lay up to 15 ticks before the drawing did. With 400 the stacks would lie in the
 * player's piles, in the world and not drawn, for some 170 ticks: money that can be taken and is not seen.
 * NOW: each tick, a stack of the change that is written with his action (not alone) and has a hand's steps does not
 * begin its world's way before the tick from which that way ends on the drawn landing (handsteps.ts,
 * landingTickOf): until then it is in his hand (`where` "man"), as it is before any way of it begins. Never sooner
 * than its way was to begin. One whose way began before the stamp was written (the first leaves a tick after the
 * break) is put back in his hand on the stamp's tick. With no steps, or alone, nothing is touched.
 */
export const endChangeWaysWithHand = (list: readonly Thing[], tick: number): void => {
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "stack" || d.mvKind !== "change_out" || d.mvFromHand !== true || d.path !== true) continue;
    if (typeof d.mvSince !== "number" || d.mvAlone === true) continue;
    const begun = !(Number(d.pathT0) > tick);
    if (begun && d.mvKnown !== tick) continue;
    const on = stepsOnMove(list, t);
    if (!on || on.alone === true || !(on.steps.letGo < Number.MAX_SAFE_INTEGER)) continue;
    const long = pathEnd(t) - Number(d.pathT0);
    const start = landingTickOf(on.move, on.steps, config.clock.tickHz) - long;
    if (!(start > Number(d.pathT0)) || !(start > tick)) continue;
    if (begun) {
      t.p = [Number(d.fromX), Number(d.fromY), Number(d.fromZ)];
      t.v = [0, 0, 0];
      t.where = "man";
    }
    d.pathT0 = start;
  }
};
