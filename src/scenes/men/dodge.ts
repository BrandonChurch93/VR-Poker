// VINCE BLOCKS A REACH WHILE HE IS DODGING (the lead's B9181, Dec 16, 2026).
//
// kit/13-SHOP.md, section 6: "Vince, when there is nothing to take (a bare hand, or a thing already thrown or
// poured): until the hand is over he dodges or blocks every reach toward him, as the first row of the table has a
// man do with a fast fist. He says nothing."
//
// Before this file the shop kept every such reach off him (no mark, no sound, no event, no line) and his body
// showed nothing at all: MEASURED Dec 16, 2026, 1:58 PM MT, night.first seed 2, five reaches after he began to
// dodge gave no action, no gesture and no event of the game.
//
// What is done here, and nothing else: on the step after the shop says one reach was dodged
// (world.shop.vinceDodged, one row for one attempt; src/shop/engine.ts), his right hand is asked for the open palm
// he already has for a fast fist (the gesture "H1.05", "he stops it with his open palm": its spans are in
// gesture.ts and its place in lineplay.ts). The row is the same one the fist gives (src/scenes/sal/puppet/system.ts)
// so the palm begins only when his hand is free, within the same wait, and is cut by his next move of the game.
//
// One act may give way to it (the lead's B9201, "B": "if it preserves the promised warning within its cue window,
// never interrupts a stroke in motion or loses/superposes any other work"): an answer of his hand to a thing done
// to him (his warning "H2.04" is the one MEASURED) that stands and has NOT begun. It is put back first in the line
// of his waiting answers, whole (its event, its cue, its own last tick), and the palm takes the hand, only when
//   - nothing else waits behind it,
//   - his hand is free on this very step, by the test the system itself makes before it begins a gesture, and
//   - the whole palm, begun on this step, is over one step of his body before that answer's own last tick.
// The palm's clock is started here, on this step, so that its end is known before the answer is put back: the
// system puts the answer in the hand again on the first step the palm is done or cut, before its last tick.
//
// What it never does:
//   - It starts no line, no sound, no look and no action of his body: it writes the field `gesture`, and for the
//     one case above the line of his waiting answers.
//   - It takes nothing else from another act. A stroke in motion, a gesture of a line of his, more than one answer
//     that waits, a thing he is taking, catching or holding, a dip or a way home: each keeps its turn and this
//     attempt shows nothing.
//   - It never begins a second palm while one stands or waits, and it never makes one longer: a hand that comes
//     again during the block is blocked by the same palm.
//   - It reads no flag on every tick: the shop's row stands for one step and is made by an attempt alone.
import type { ManState, World } from "../../core/world";
import { gestureFree, gestureStep } from "./gesture";

/** The gesture of his open palm: the script's own row for a fast fist at Vince. No new number: its spans are gesture.ts's. */
export const DODGE_GESTURE = "H1.05";
/**
 * How long the palm may wait for a free hand, puppet steps: the wait the fist's own row has
 * (src/scenes/sal/puppet/system.ts, `until: T + 28 * k`). Kept here in one place so the two cannot be told apart;
 * config/showcase.json holds no number for it (a gap, named to the lead in the report of B9181).
 */
export const DODGE_WAIT_STEPS = 28;

/** The ticks of the whole palm: its own spans (gesture.ts), read and not copied. */
export const palmTicks = (k: number): number => {
  const p = gestureStep({ id: DODGE_GESTURE, since: 0 }, 0, k);
  return p ? (p.rise + p.hold + p.fall) * k : Infinity;
};

/**
 * Asks Vince's body for the block of one dodged reach. `tick` is the tick his scene steps on, `T` the tick his
 * step shows (tick + 1) and `k` the ticks of one puppet step. True when the palm was asked for.
 */
export function noteDodge(s: ManState, world: Readonly<Pick<World, "shop"> & Partial<Pick<World, "things">>>, tick: number, T: number, k: number): boolean {
  const d = world.shop.vinceDodged;
  // The shop steps after the men: its row of the tick before is this step's. An older row is not an attempt of now.
  if (!d || d.tick !== tick - 1) return false;
  if (s.counter || s.catchMotion || s.dip || s.homing) return false;
  if (world.shop.dartHeld?.some((held) => held.man === "Vince")) return false;
  const g = s.gesture && !s.gesture.done ? s.gesture : null;
  const waits = s.replies?.waiting.length ?? 0;
  if (!g) {
    if (waits) return false;
    s.gesture = { id: DODGE_GESTURE, cue: T, until: T + DODGE_WAIT_STEPS * k };
    return true;
  }
  // An answer of his hand that stands and has not begun gives way, if it loses nothing by it.
  if (!g.event || g.since != null || waits) return false;
  if (!gestureFree(s, T) || world.things?.peanutActs?.some((a) => a.man === "Vince")) return false;
  if (T + palmTicks(k) + k >= g.until) return false;
  // The row as it came from the line: its own fields in their own order, and no clock (it had none).
  const { since: _since, done: _done, ...row } = g;
  (s.replies ??= { seen: {}, waiting: [] }).waiting.unshift({ ...row, event: g.event });
  s.gesture = { id: DODGE_GESTURE, cue: T, until: T + DODGE_WAIT_STEPS * k, since: T };
  return true;
}

// THE WORDLESS RETREAT (the lead's B9221, Dec 16, 2026: "take option 2 ... narrow own stream for the wordless
// retreat, independent of ordinary variants AND rests, no cuts to occupied hands, no overwriting waiting work.
// The two existing in-room sounds are appropriate").
//
// A reach he dodged for which no palm was asked (a stroke of his in motion, answers that wait, the warning too
// near its last tick) is answered by his body: his existing "lean back", begun as an action of his own with the
// argument below. kit/13-SHOP.md, section 6, says he "dodges or blocks every reach"; what he does when his hand
// is taken it does not say (a gap, named to the lead, who ruled B9221).
//   - It begins only in his rest, on the step nothing else of his begins, with nothing ordered, queued or awaited
//     and nothing in either hand but his cards: it cuts no sip, deal, take or catch, and is never kept for later.
//   - It ends before his next business would begin, so that business begins on the tick it would have.
//   - Its variant is drawn from a stream of its own and turns no other pick; the rest after it draws nothing and
//     is the rest he left (src/scenes/sal/puppet/system.ts, `start`).
//   - His next move of the game cuts it, as it cuts any lean back.
/** His body's action for the retreat: his own, existing. */
export const RETREAT_ACTION = "lean back";
/** The argument that names a lean back as the retreat. No reader of a lean back's argument knows the word. */
export const DODGE_ARG = "dodge";
export const isRetreat = (action: string | undefined, args: readonly (string | number)[] | undefined): boolean =>
  action === RETREAT_ACTION && args?.[0] === DODGE_ARG;

/** True on the step after a reach he dodged for which his palm is not the answer: no palm of his stands or waits. */
export function retreatAsked(s: Readonly<ManState>, world: Readonly<Pick<World, "shop">>, tick: number): boolean {
  const d = world.shop.vinceDodged;
  if (!d || d.tick !== tick - 1) return false;
  return !(s.gesture?.id === DODGE_GESTURE && !s.gesture.done);
}

/**
 * True when a retreat of at most `ticksAtMost` may begin on his puppet step `T`: he rests, nothing of his is
 * ordered, queued or awaited, he says nothing, he takes, catches and holds nothing of another act, and it is
 * over before his next business. What his hands hold is asked by the caller, which knows his pose.
 */
export function retreatMayBegin(s: Readonly<ManState>, world: Readonly<Pick<World, "shop">>, T: number, ticksAtMost: number): boolean {
  if (s.action !== "idle" || s.queue.length > 0 || s.awaits.length > 0 || (s.busyUntil != null && s.busyUntil > T)) return false;
  if (s.lineId !== null) return false;
  if (s.counter || s.catchMotion || s.dip || s.homing || (s.carried?.length ?? 0) > 0) return false;
  if (world.shop.dartHeld?.some((held) => held.man === "Vince")) return false;
  return T + ticksAtMost <= s.nextBusinessAt;
}
