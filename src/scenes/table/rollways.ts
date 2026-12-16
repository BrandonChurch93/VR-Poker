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
import type { ClockNumbers } from "../../core/tick";
import type { SeatName } from "../../game/events";
import { holdPointOf, pathEnd, startPath } from "./cards";
import { config } from "../../core/config";
import { handStepsOf, landingTickOf, moveOf, unstampMove } from "./handsteps";
import { qLying } from "./kinds";
import { changeLandsAt, stepsOnMove } from "./onmove";
import type { World } from "../../core/world";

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
    endAtLetGo(t, tick, on.steps.letGo, long);
  }
};

/** Sets a roll's way that has not begun so that it ends in the step of his let go's tick (above). */
const endAtLetGo = (t: Thing, tick: number, letGo: number, long: number): void => {
  const d = t.data;
  const start = Math.max(tick + 1, letGo - long);
  d.pathT0 = start;
  // Too long a way to end by then (his let go is sooner than a way of that length from the next tick): its
  // flight is made as short as it must be. Nobody sees that way: the roll is drawn by his hand until it is away.
  const room = Math.max(1, letGo - start);
  if (long > room) {
    const slide = Math.min(Math.max(0, Number(d.pathSlide)), room - 1);
    d.pathSlide = slide;
    d.pathFly = room - slide;
  }
};

/**
 * TUNING. How far from where the dealer's hand comes for it (the stamp's place, `move.from`) a roll in the
 * player's hand may be on that hand's touch tick and still be handed over, in metres: the hold bar's 30 mm. It is
 * also the most the roll is drawn to move on that tick, from the player's hand to the dealer's.
 */
export const HAND_OFF_M = 0.03;

/**
 * A ROLL THE GAME BREAKS WHILE THE PLAYER HOLDS IT IS HANDED TO THE DEALER'S HAND, OR GOES ONCE THE PLAYER HAS LET IT
 * GO (the lead's B8953 and B8958, Dec 16, 2026: "genuine handoff to Sal or require release before he takes it; keep
 * orders and money", "no detaching cash from someone still holding it").
 *
 * MEASURED before (tests/table.awardride HOLDROLL=1, mouse, seed 1987, with the men's c2f418f0fe: the roll held from
 * tick 5500, broken on 6144): the table took the hold on the break's tick and the roll went from his hand to the
 * dealer's hold alone, away at +41, no bone of the dealer within 60 mm of it on its way, 5 of the 6 pieces stamped.
 *
 * THE RULE, each tick, for a roll that money.ts (breakRoll) left in his hand (`handOff`):
 *   - He holds it and the dealer's action for it is not written yet: the stamp's place follows his hand.
 *   - He holds it on the dealer's hand's touch tick, within `HAND_OFF_M` of where that hand comes for it: his hold
 *     ends on that tick and the roll's way to the dealer's hold begins, ending in the step of that hand's let go as
 *     any broken roll's does: it is drawn riding the dealer's hand from the touch and is away after the let go.
 *   - He holds it on that tick somewhere else: no handoff (`handOffMissed`, the tick), the stamp is taken off, it
 *     stays in his hand. So too where no hand comes for it (no man built, written alone, his giver has no steps).
 *   - He has let it go himself (his own release, index.ts): it goes to the dealer's hold alone from where it is
 *     on the next tick, with no stamp, and is away at the end, as a roll broken in his hand went before.
 * No amount, owner, order or tick of the game is touched: the roll is no money of his from the break's tick
 * (its spot is "gone"), its change is the dealer's move as ever, and no hand can take the roll anew.
 */
export const handOffHeldRolls = (list: readonly Thing[], tick: number, clock: ClockNumbers): void => {
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "roll" || typeof d.handOff !== "number" || t.where === "away") continue;
    const hold = holdPointOf((typeof d.mvSeat === "string" ? d.mvSeat : config.game.dealer) as SeatName);
    if (t.heldBy === null) {
      delete d.handOff;
      d.handOffLetGo = tick;
      startPath(t, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away" });
      continue;
    }
    if (typeof d.mvSeat !== "string" || typeof d.handOffMissed === "number") continue;
    if (typeof d.mvSince !== "number") {
      d.mvFx = t.p[0];
      d.mvFy = t.p[1];
      d.mvFz = t.p[2];
      continue;
    }
    if (d.mvAlone === true) continue;
    const move = moveOf(t, hold);
    const steps = move ? handStepsOf(move) : null;
    if (!move || !steps || tick < steps.touch) continue;
    const far = Math.hypot(t.p[0] - move.from[0], t.p[1] - move.from[1], t.p[2] - move.from[2]);
    if (far > HAND_OFF_M || !(steps.letGo < Number.MAX_SAFE_INTEGER) || tick >= steps.letGo) {
      d.handOffMissed = tick;
      d.handOffMissedM = far;
      unstampMove(t);
      continue;
    }
    const stamp = Object.fromEntries(Object.entries(d).filter(([key]) => key.startsWith("mv")));
    startPath(t, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away", delayTicks: 1 });
    Object.assign(t.data, stamp);
    delete t.data.handOff;
    t.data.handOffAt = tick;
    const on = stepsOnMove(list, t);
    endAtLetGo(t, tick, on && on.alone !== true ? on.steps.letGo : steps.letGo, pathEnd(t) - Number(t.data.pathT0));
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
 * landingTickOf): until then it is in his hand (`where` "man"), as it is before any way of it begins. Since B8908
 * (below) that begin is put sooner as well as later, wherever his hand is sooner than the world's own begin, so
 * that the world and the drawing have ONE landing tick. One whose way began before the stamp was written (the first leaves a tick after the
 * break) is put back in his hand on the stamp's tick. With no steps, or alone, nothing is touched.
 */
export const endChangeWaysWithHand = (list: readonly Thing[], tick: number, world?: Readonly<World>): void => {
  // ONE LANDING FOR THE WORLD AND THE DRAWING (the lead's B8908, Dec 16, 2026: "one deterministic landing plan for
  // world and drawing"). Where a stack lands depends on which of its mates lie there first, and that on when each
  // way ends, which this rule sets: BEFORE, a way's begin was only ever put later, one stack after another in the
  // list's order, so a stack timed while a mate was not yet timed kept that tick when the mate's turn changed what
  // lies under it. MEASURED on the join with the men's b2a4028e8b: tests/table.rollsplit, the men's own hand, 5 of
  // the pot, stack.You.15: the world laid it 2 ticks after the drawing had it lying; the made-up hand, stack.You.17,
  // 1 tick. And a way never began sooner than the world's own begin for it (1, 4, 7 ... ticks after the break, the
  // top stack first): the men's hand lets all the pot's stacks go on one tick, so the lowest was drawn lying
  // before the world's own way for it could end, and the world laid it ON a mate the drawing had it under until
  // then (the same case: stack.You.15 and stack.You.18, 12 mm apart, 6 mm the other way round on +43).
  // NOW, until a way begins, it begins on the tick from which it ends on the drawn landing: sooner or later than
  // it stood the tick before, and sooner than the world's own begin where his hand is sooner (never before the
  // next tick). The stacks are read again within the tick until none changes (`PLAN_PASSES` at the most). No
  // amount, owner or spot is touched: only the tick the world lays what the game has already counted.
  for (let pass = 0; pass < PLAN_PASSES; pass++) {
    let changed = false;
    for (const t of list) {
      const d = t?.data;
      if (!d || t.kind !== "stack" || d.mvKind !== "change_out" || d.mvFromHand !== true || d.path !== true) continue;
      if (typeof d.mvSince !== "number" || d.mvAlone === true) continue;
      const begun = !(Number(d.pathT0) > tick);
      if (begun && d.mvKnown !== tick) continue;
      // A pot's stack the pillar in his hand is still over when its way across ends lies when the drawing has it
      // down (the lead's B9076; onmove.ts, `changeLandsAt`): read on the stamp's tick, kept from then.
      if (world && d.mvKnown === tick && d.spot !== "pile") {
        const later = changeLandsAt(world, t);
        if (later === null) delete d.mvLandsAt;
        else d.mvLandsAt = later;
      }
      const on = stepsOnMove(list, t);
      if (!on || on.alone === true || !(on.steps.letGo < Number.MAX_SAFE_INTEGER)) continue;
      const long = pathEnd(t) - Number(d.pathT0);
      const start = landingTickOf(on.move, on.steps, config.clock.tickHz) - long;
      if (!(start > tick) || start === Number(d.pathT0)) continue;
      if (begun) {
        t.p = [Number(d.fromX), Number(d.fromY), Number(d.fromZ)];
        t.v = [0, 0, 0];
        t.where = "man";
      }
      d.pathT0 = start;
      changed = true;
    }
    if (!changed) break;
  }
};
/** How many times at the most the stacks of a change are read again within one tick until their ways' begins agree. */
const PLAN_PASSES = 6;
