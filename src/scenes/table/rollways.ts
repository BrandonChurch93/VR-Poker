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
import type { ManName, SeatName } from "../../game/events";
import { holdPointOf, pathEnd, startPath } from "./cards";
import { config } from "../../core/config";
import { hyp3 } from "./hyp";
import { ROLL_WAIT_MOST_SECONDS, handStepsOf, keepStampThrough, landingTickOf, moveOf, rollReachOf, stampTop, unstampMove } from "./handsteps";
import { forgetLetGo, sendBrokenRollBack } from "./letgo";
import { rollInWaitTicks } from "./money";
import { qLying } from "./kinds";
import { changeLandsAt, hasHandSteps, stepsOnMove } from "./onmove";
import type { ThingsSlice, World } from "../../core/world";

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
 *   - He has let it go himself (his own release, index.ts), before that touch or after a miss: it falls and comes
 *     to lie as anything he lets go does (the let-go and the strays rules; no hand can take it anew). See below.
 * No amount, owner, order or tick of the game is touched: the roll is no money of his from the break's tick
 * (its spot is "gone"), its change is the dealer's move as ever, and no hand can take the roll anew.
 *
 * AFTER A MISS THE ROLL IS NEVER SENT ALONE: HE MUST LET IT GO, IT COMES TO LIE, AND IT IS STAMPED ANEW FOR A FRESH
 * REACH OF THE DEALER'S (the lead's B8982, Dec 16, 2026: "a real handoff still allowed on contact, never force the
 * roll out of a moving grip. After a miss require release, settle, re-stamp for a fresh reach, no lone flight ...
 * keep the payout tied to that break, never delay the game itself, debit twice, or let a spent roll be read as
 * value. Keep the 600 bound").
 * MEASURED before (tests/table.awardride EVADE=150 HOLDROLL=1, mouse, seed 1987, break on tick 6144): he carried
 * the roll 140.5 mm off between +30 and +50; no handoff on +122; the change lay in his piles from +333 while he
 * still held the roll it was the change of; he let go on +448 and the roll went to the dealer's hold alone.
 * NOW:
 *   - A MISS is the dealer's touch tick with the roll elsewhere, or his own let go before any handoff
 *     (`handOffMissed`, the tick). The roll's stamp is taken off. If no stack of that break's change is in the
 *     dealer's hand's grip or on its way yet, the change is HELD BACK in his hand, not out (`mvHold`, the break's
 *     tick; handsteps.ts, stampMen): what was written of his action on those stacks is taken off, as on a piece
 *     that waits in his queue. If one is, none is held and the change comes with that action as it does.
 *   - Once the roll lies at rest on the table, nobody holding it (`handOffAgain`, the tick): it is stamped
 *     "roll_in" anew from where it lies and waits there for a fresh "break a roll" of his, as a roll broken where
 *     it lay does; the held change is stamped from the same tick, so one action of his takes the roll and brings
 *     the one change. They wait for it whether or not it stands in his queue yet (`mvAgain`).
 *   - THE LIMITS: the held change no later than `ROLL_WAIT_MOST_SECONDS` from the BREAK (`mvBound`) where its
 *     roll is no longer the one left in the player's hand; while it is (in his hand, or let go and not lying
 *     yet) the change stays held past that limit and never goes on its own (the lead's B9302; handsteps.ts,
 *     stampMen); the roll that lies, and from then its change with it
 *     (B9197), no later than that from the new stamp; past them the piece is written
 *     alone and goes with no hand, as the queue rule's limit has it (`mvWaitOut`). A player who never lets the roll
 *     go keeps it in his hand: a roll that is no money and that no count reads.
 *
 * LET GO OUT OF THE DEALER'S REACH, THE ROLL GOES BACK TO THE PLAYER'S ROLL PLACE FIRST (the lead's B9355, Dec 16,
 * 2026: "W stops a roll going alone but unreached (x +400 z +200 mm) blocks change until a human does something.
 * Own a return path for the single exact locked roll after release outside dealer reach: ordinary player roll home
 * or nearest legitimately free collectable place visible to player, then actual collection and change. No warping
 * in grip, no teleport or forced release, no duplicate change or gift/bet").
 *   - With `things` given and a reading of his reach registered by the dealer's scene (handsteps.ts,
 *     `registerRollReach`), the roll that has come to lie is asked of it BEFORE it is stamped anew. Reached: as
 *     above. Not reached: no stamp; it stays the roll left after the miss (`handOff` kept, so its change stays held
 *     in his hand and never goes on its own, and no hand can take the roll: money.ts, isBrokenRoll), and it is
 *     marked ONCE (`handOffBack`, the tick) for the let-go things' own way home (letgo.ts, `sendBrokenRollBack`):
 *     after LET_GO.restTicks a slide on the felt to the roll place of its owner, or to the free place nearest it.
 *     Come to lie there it is asked again on each tick, and stamped anew on the first where his hand reaches.
 *   - It is sent once. Where it still lies out of his reach after that (the roll place and all near it taken, or
 *     a reading that reaches no place there), it lies locked and its change stays in his hand: nothing goes alone.
 *   - With no reading registered, or no `things`: as before this rule.
 */
export const handOffHeldRolls = (list: readonly Thing[], tick: number, clock: ClockNumbers, things?: ThingsSlice): void => {
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "roll" || typeof d.handOff !== "number" || t.where === "away") continue;
    const by = typeof d.handOffBy === "string" ? (d.handOffBy as ManName) : null;
    const hold = holdPointOf((by ?? config.game.dealer) as SeatName);
    // B14664: booking a purchase is not permission to open the player's fist.
    // Hold this break's change from the start, just as for a missed reach. Once
    // released, the roll and all its change get one fresh reach together below.
    if (t.heldBy !== null && d.handOff === tick && things?.owed?.some(row => row.kind === "purchase" && row.since === tick)) {
      missed(list, t, tick, clock);
      continue;
    }
    if (t.heldBy === null) {
      if (typeof d.handOffLetGo !== "number") {
        d.handOffLetGo = tick;
        if (typeof d.handOffMissed !== "number") missed(list, t, tick, clock);
      }
      // It lies: at rest on the table, on no way (what he let go may fall, be sent home, come back from the floor).
      if (t.where !== "table" || d.path === true || t.asleep !== true) continue;
      if (by && things && rollReachOf(by, things, t.p) === false) {
        if (typeof d.handOffBack !== "number" && sendBrokenRollBack(t)) d.handOffBack = tick;
        continue;
      }
      // His hand reaches it (or no reading is registered): it is no let-go thing on its way home from here.
      if (d.letGoBack === true) forgetLetGo(t);
      const broke = d.handOff;
      delete d.handOff;
      d.handOffAgain = tick;
      if (!by) {
        // No dealer's hand it could be for (a seat that breaks its own): it goes as a roll with no stamp does.
        startPath(t, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away" });
        continue;
      }
      const wait = rollInWaitTicks(clock);
      startPath(t, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away", delayTicks: wait, by: { seat: by, kind: "roll_in", nth: 0, of: 1 } });
      t.data.mvAgain = true;
      t.data.brokeAt = broke;
      for (const c of list) {
        if (!c?.data || c.kind !== "stack" || c.data.mvHold !== broke || c.data.mvSeat !== by) continue;
        delete c.data.mvHold;
        // ONE LIMIT FOR THE ROLL AND ITS CHANGE FROM HERE (the lead's B9197, Dec 16, 2026: "other-hand busy must not let
        // the unpaid change depart alone before the fresh grip"). The break's own limit (`mvBound`) is taken off: the
        // change now waits as the roll does, `ROLL_WAIT_MOST_SECONDS` from this stamp. Before, it kept the break's
        // limit and was written alone there while the roll still waited for his hand (MEASURED by the men's builder,
        // EVADE=150, seed 1987: break 6144, stamped anew 6600, the change alone on 6745, the dealer in "take the
        // money" to 6848; tests/table.rollbreak 5g, made: alone +600, the roll's fresh touch +720). A re-stamp comes
        // only before the break's limit, so nothing waits 1200 ticks from the break. A roll he never lets go: as before.
        delete c.data.mvBound;
        c.data.mvFirst = tick;
        c.data.mvAgain = true;
        c.data.pathT0 = tick + wait + Number(c.data.mvNth) * CHANGE_APART_TICKS;
      }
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
    const far = hyp3(t.p[0] - move.from[0], t.p[1] - move.from[1], t.p[2] - move.from[2]);
    if (far > HAND_OFF_M || !(steps.letGo < Number.MAX_SAFE_INTEGER) || tick >= steps.letGo) {
      d.handOffMissedM = far;
      missed(list, t, tick, clock);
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
 * READ ONLY, FOR THE NIGHT'S END (the whole-game joiner's ask, 4:27 PM MT Dec 16, 2026; the lead's B9326: the night's
 * exit is his): every break whose change is still in the dealer's hand because the roll was not handed over.
 * Nothing is written by it.
 *   "held"  the roll is still the one the table left in the player's hand after a miss (`handOff`, `handOffMissed`:
 *           in his hand, or let go and not lying yet); its stacks are held back (`mvHold`).
 *   "again" the roll lies, stamped anew (`mvAgain`), and no action of the dealer's is written on it yet; its stacks
 *           wait with it (`mvAgain`, none written).
 *   "pending" the roll was in the player's hand when the game broke it and the dealer's hand has not been at it yet
 *           (`handOff`, no `handOffMissed`: his touch is still to come, or no hand of his comes at all). ITS STACKS MAY
 *           BE IN HIS HAND'S MOVE: every stack of that break still in his hand is listed, written on or not. (The
 *           wrist guide's builder's run, 4:59 PM MT Dec 16, 2026: a leave taken with the spent roll gripped and no
 *           dealer's touch before the night's end; this reading listed nothing.)
 * `stacks`: the ids of the stacks of that break's change that are in his hand in that state (none where the change
 * was out before the miss). A break whose pieces his action is written on is in his hand's move and is not listed,
 * but as "pending".
 * ONLY WHERE THE CALLER ASKS FOR IT (`{ written: true }`; the lead's B9401, 5:17 PM MT Dec 16, 2026: "close at FIRST
 * dark regardless. The page stops immediately ... without changing the normal reading"): the breaks that are in the
 * dealer's hand's move are listed too, AFTER the others, as
 *   "written" the dealer's action is written on the roll or on its change and is not done: the roll is on his way
 *           (stamped "roll_in", lying or going, not away yet), or it is away and stacks of its change are still in
 *           his hand. Its stacks: every stack of that break and that owner still in his hand.
 * On a lit table that move is his hand's and ends by itself (MEASURED, seed 1987, a leave with the spent roll
 * gripped: stamped anew 8 ticks after the night's end, his action written 3 ticks later, the lamp at 0 after 35
 * ticks, his five stacks in his hand until his hand had brought them 520 ticks into the dark); a page that stops at
 * the first dark tick never steps it. Without the option nothing of this is listed and every reading is as before.
 * A man's own break for a push (`mvOwn`; money.ts) is listed by neither reading.
 */
export type HeldChange = { roll: string; owner: SeatName; brokeAt: number; state: "held" | "again" | "pending" | "written"; rollHeldBy: string | null; stacks: string[] };
/** What `heldChangeOf` and `closeHeldChange` are asked for beyond the normal reading (above). */
export type HeldChangeAsk = { readonly written?: boolean };
export const heldChangeOf = (world: { readonly things: { readonly list: readonly Thing[] } }, ask?: HeldChangeAsk): HeldChange[] => {
  const out: HeldChange[] = [];
  const list = world.things.list;
  const written: HeldChange[] = [];
  for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "roll") continue;
    const held = t.where !== "away" && typeof d.handOff === "number" && typeof d.handOffMissed === "number";
    const pending = t.where !== "away" && typeof d.handOff === "number" && !held;
    const again = t.where !== "away" && !held && !pending && d.mvAgain === true && typeof d.brokeAt === "number" && d.mvKind === "roll_in" && typeof d.mvSince !== "number";
    if (!held && !again && !pending) {
      // In his hand's move (asked for only): the roll on his way, or away with its change still in his hand.
      if (ask?.written !== true || typeof d.brokeAt !== "number" || typeof d.mvOwn === "number") continue;
      const broke = d.brokeAt;
      const inHand = list.filter((c) => !!c?.data && c.kind === "stack" && c.where === "man" && c.owner === t.owner && c.data.mvKind === "change_out" && c.data.brokeAt === broke).map((c) => c.id);
      const onWay = t.where !== "away" && d.mvKind === "roll_in";
      if (onWay || inHand.length > 0) written.push({ roll: t.id, owner: t.owner as SeatName, brokeAt: broke, state: "written", rollHeldBy: t.heldBy ?? null, stacks: inHand });
      continue;
    }
    const brokeAt = Number(held || pending ? d.handOff : d.brokeAt);
    const stacks = list
      .filter((c) => !!c?.data && c.kind === "stack" && c.where === "man" && c.data.mvKind === "change_out" && (held ? c.data.mvHold === brokeAt : pending ? c.data.brokeAt === brokeAt : c.data.brokeAt === brokeAt && c.data.mvAgain === true && typeof c.data.mvHold !== "number" && typeof c.data.mvSince !== "number"))
      .map((c) => c.id);
    out.push({ roll: t.id, owner: t.owner as SeatName, brokeAt, state: held ? "held" : pending ? "pending" : "again", rollHeldBy: t.heldBy ?? null, stacks });
  }
  return ask?.written === true ? [...out, ...written] : out;
};

/** What the table keeps on a roll that is still to be handed over, and on the pieces of its break (above). */
const HELD_KEYS = ["handOff", "handOffBy", "handOffMissed", "handOffMissedM", "handOffLetGo", "handOffAt", "handOffAgain", "handOffBack", "brokeAt", "mvHold", "mvBound", "mvAgain"] as const;

/**
 * FOR THE NIGHT'S END, CALLED BY ITS OWNER AFTER HE HAS SETTLED A BREAK (the whole-game joiner's yes, 4:31 PM MT
 * Dec 16, 2026; nothing of the table calls it): the breaks of that tick that `heldChangeOf` lists are closed. The
 * table's stamps and its ways are taken off the roll and off the listed stacks, so that no rule of the table (the
 * hold, the stamp anew, stampMen, the hands' ways) and no later `heldChangeOf` sees them again.
 * IT MOVES NOTHING and changes no owner, count, spot or place: a stack is left where and as the caller put it (one
 * he left in the dealer's hand stays there, on no way), the roll stays where it is, spent as before (`spot` "gone":
 * no money, no hand's to take; money.ts, isBrokenRoll). Returns the ids it closed, the roll first; [] where no
 * such break is listed, so a second call does nothing. With `{ written: true }` the breaks that reading lists are
 * closed as well (the lead's B9401): his action's stamp and way are off the roll and the stacks from then, so no
 * later step of the table, of the hands' ways or of the world's ways moves them.
 */
export const closeHeldChange = (world: { readonly things: { readonly list: readonly Thing[] } }, brokeAt: number, ask?: HeldChangeAsk): string[] => {
  const closed: string[] = [];
  for (const entry of heldChangeOf(world, ask)) {
    if (entry.brokeAt !== brokeAt) continue;
    for (const id of [entry.roll, ...entry.stacks]) {
      const t = world.things.list.find((x) => x?.id === id);
      if (!t) continue;
      unstampMove(t);
      for (const key of HELD_KEYS) delete t.data[key];
      if (t.data.path === true) t.data.path = false;
      closed.push(id);
    }
  }
  return closed;
};

/** How many ticks apart the world's ways of a change's stacks begin (money.ts, bringStacks: 1 + n * 4). */
const CHANGE_APART_TICKS = 4;
/** What stampMen writes of his action on a piece: taken off a stack that is held back, so that it waits anew. */
const WRITTEN_KEYS = ["mvAction", "mvVariant", "mvSince", "mvUntil", "mvArgs", "mvKnown", "mvCut", "mvAlone", "mvWaitOut"] as const;

/** A miss (above): the roll's stamp is taken off, and its change is held back in the dealer's hand if none of it is out yet. */
const missed = (list: readonly Thing[], roll: Thing, tick: number, clock: ClockNumbers): void => {
  const d = roll.data;
  const broke = Number(d.handOff);
  const seat = d.mvSeat;
  d.handOffMissed = tick;
  unstampMove(roll);
  if (typeof seat !== "string") return;
  const change = list.filter((c) => c?.data && c.kind === "stack" && c.data.mvKind === "change_out" && c.data.mvSeat === seat && c.data.brokeAt === broke);
  const notOut = (c: Thing): boolean => {
    if (c.where !== "man" || c.data.path !== true || !(Number(c.data.pathT0) > tick)) return false;
    if (typeof c.data.mvSince !== "number") return true;
    if (c.data.mvAlone === true) return false;
    const on = stepsOnMove(list, c);
    return !!on && on.alone !== true && on.steps.touch > tick;
  };
  if (change.length === 0 || !change.every(notOut)) return;
  const bound = broke + Math.round(ROLL_WAIT_MOST_SECONDS * clock.tickHz);
  for (const c of change) {
    for (const key of WRITTEN_KEYS) delete c.data[key];
    c.data.mvHold = broke;
    c.data.mvBound = bound;
    c.data.pathT0 = tick + 2 + Number(c.data.mvNth) * CHANGE_APART_TICKS;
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
    // A given-back price that waits for his gesture (handsteps.ts, NAMED.refund; the lead's B9457) is held as a
    // change's stack is: in his hand, its way not begun; one that began before the wait was known is put back.
    if (!d || d.path !== true || d.mvQueued !== tick || (d.mvKind !== "roll_in" && d.mvKind !== "change_out" && d.mvKind !== "refund")) continue;
    if (Number(d.pathT0) > tick) {
      d.pathT0 = Number(d.pathT0) + 1;
      continue;
    }
    if ((d.mvKind !== "change_out" && d.mvKind !== "refund") || d.mvFromHand !== true) continue;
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
  // A STACK OF A PUSH OUT OF HIS OWN BREAK THAT A LOWER MATE STILL GOES ON UNDER WHEN ITS WAY ENDS (the lead's B10978,
  // Dec 17, 2026; onmove.ts, `ownPushStack`): the tick it is drawn lying, read once on the stamp's tick and kept,
  // as for a pot's stack of a change below. Its world's way, its let go and its way across are not touched.
  // READ AGAIN FROM HIS HAND'S LET GO UNTIL ITS OWN WAY ENDS: the world lays an own push's stacks on its own ways, before
  // his hand lets them go, and a stack laid ON a mate has its landing place higher than it stood on the stamp's
  // tick. MEASURED (tests/men.ownpush-landing, let go at (-260, -40) mm): read on the stamp's tick alone,
  // stack.Vince.18 had its place at 743.0 mm and its way's end 14 ticks after the let go; laid on stack.Vince.17
  // it has 749.0 mm and 13, and lay a tick before 17 was under it.
  if (world) for (const t of list) {
    const d = t?.data;
    if (!d || t.kind !== "stack" || typeof d.mvOwn !== "number" || d.mvKind === "change_out" || d.mvKind === "roll_in") continue;
    if (typeof d.mvSince !== "number" || d.mvAlone === true || d.spot === "pile" || tick > Number(d.mvUntil)) continue;
    if (d.mvKnown !== tick) {
      const on = stepsOnMove(list, t);
      if (!on || on.alone === true || !(on.steps.letGo < Number.MAX_SAFE_INTEGER) || tick < on.steps.letGo) continue;
      const { landsAt: _kept, ...own } = on.move;
      if (tick >= landingTickOf(own, on.steps, config.clock.tickHz)) continue;
    }
    const later = changeLandsAt(world, t);
    if (later === null) delete d.mvLandsAt;
    else d.mvLandsAt = later;
  }
  for (let pass = 0; pass < PLAN_PASSES; pass++) {
    let changed = false;
    for (const t of list) {
      const d = t?.data;
      // A given-back price in his hand ("refund", B9457) is timed to his hand's landing by the same rule.
      if (!d || t.kind !== "stack" || (d.mvKind !== "change_out" && d.mvKind !== "refund") || d.mvFromHand !== true || d.path !== true) continue;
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

/**
 * A MAN'S OWN BREAK NO HAND HAS STEPS FOR GOES AS IT DID BEFORE THE BREAK WAS HIS HAND'S MOVE (the lead's B9069,
 * Dec 16, 2026: "do the variant fallback at the stamp"; the wrist's builder, 12:22 PM MT: "Given only break shape
 * data I cannot know the variant at that point"). money.ts (breakRoll) writes a registered own break as his hand's
 * move on the break's tick, when his action and its variant are not known yet. MEASURED before this rule
 * (tests/table.ownbreak, a giver with no steps): the roll went alone from where it lay and its five stacks came alone
 * from there while it was still seen, 31 ticks.
 * NOW, on the tick his action is written on the roll (handsteps.ts, stampMen; the same tick for every piece of the
 * push): the giver is asked for the roll's move, not counted. With steps nothing is touched. With none, every piece
 * is put as an unregistered break has it (money.ts, breakRoll and pushToPot, the branch for a man with nothing
 * registered):
 *   - the roll: no stamp, alone to his hold point and away, from this tick (before: from the break's tick, so up to
 *     a puppet step later here);
 *   - the stacks out of his hand: at his hold point, in his hand; the ones that stay go alone to his piles, begun
 *     1, 5, 9 ... ticks after the break as before; the push's keep the push's stamp, whole, from the hold point,
 *     their ways' begins as they stood;
 *   - the stacks that lay: their stamp as it is, no longer of an own break.
 * No amount, owner, spot, id or pile is touched: only where the pieces come from and whose hand is asked.
 */
export const revertOwnBreaksWithNoHand = (list: readonly Thing[], tick: number, clock: ClockNumbers): void => {
  for (const roll of list) {
    const d = roll?.data;
    if (!d || roll.kind !== "roll" || typeof d.mvOwn !== "number" || d.mvKind !== "roll_in" || d.mvKnown !== tick || typeof d.mvSeat !== "string") continue;
    if (d.mvAlone !== true && hasHandSteps(list, roll)) continue;
    const seat = d.mvSeat as ManName;
    const own = d.mvOwn;
    const hold = holdPointOf(seat);
    const idOf = (t: Thing): number => Number(t.id.slice(t.id.lastIndexOf(".") + 1)) || 0;
    const group = list.filter((t) => t && t.kind === "stack" && t.data.mvOwn === own && (t.data.mvSeat === seat || t.data.brokeAt === own));
    const five = group.filter((t) => t.data.mvFromHand === true && t.data.path === true).sort((a, b) => idOf(a) - idOf(b));
    const begun = !(Number(d.pathT0) > tick);
    if (!begun) startPath(roll, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away" });
    else unstampMove(roll);
    delete roll.data.brokeAt;
    five.forEach((t, n) => {
      const to: [number, number] = [Number(t.data.toX), Number(t.data.toZ)];
      const toQ = qLying(Number(t.data.toYaw));
      const was = Number(t.data.pathT0);
      const stays = t.data.mvKind === "change_out";
      t.p = [hold[0], hold[1], hold[2]];
      t.v = [0, 0, 0];
      t.where = "man";
      if (stays) startPath(t, to, toQ, tick, clock, { delayTicks: Math.max(1, own + 1 + n * 4 - tick), waitsWith: "man" });
      else keepStampThrough(t, () => startPath(t, to, toQ, tick, clock, { slideOnly: true, delayTicks: Math.max(1, was - tick), waitsWith: "man" }));
      delete t.data.brokeAt;
    });
    for (const t of group) for (const key of ["mvOwn", "mvOwnX", "mvOwnY", "mvOwnZ", "mvOwnLying", "mvOwnLieX", "mvOwnLieY", "mvOwnLieZ"]) delete t.data[key];
    stampTop(group.filter((t) => typeof t.data.mvSeat === "string").sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth)));
  }
};
