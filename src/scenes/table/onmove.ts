// WHERE A THING ON A MAN'S MOVE IS DRAWN (the lead's rulings B528 and B572): the reader's use.
//
// The world moves a stack or a card on its own way from the rules' tick (cards.ts, startPath); that does
// not change, and world.things says what it always said. A thing that carries a stamp (handsteps.ts) and
// whose man's scene gives steps for the move is DRAWN elsewhere on the ticks between: it stands where it
// lay until the hand is at it, rides at the hold, and goes on to its landing place. `drawnOnMove` is that
// place and turn for a tick, or null: the thing is drawn where the world has it, as before.
//
// A closed form of the world and the tick: nothing is kept between two drawings but what can be made again.
import { config } from "../../core/config";
import type { Pose, Quat, Thing, Vec3, World } from "../../core/world";
import { pathAt, pathEnd, wayLeftOf, wayShareOf } from "./cards";
import { qLying } from "./kinds";
import type { ManName } from "../../game/events";
import { aloneSteps, handStepsOf, hasGiver, landingTickOf, moveOf, placeOnMove, waitingForHisAction, type HandMove, type HandSteps, type MovePart } from "./handsteps";

const fin = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** The landing place of a stamped thing: its way's end while the world still moves it, where it lies once it has landed. */
const landingOf = (list: readonly Thing[], t: Thing): Vec3 => (t.data.path ? pathAt(list, t, pathEnd(t)).p : [t.p[0], t.p[1], t.p[2]]);

/**
 * A thing on a move, with the steps of the hand: null when it has no stamp, the player holds it, or no steps
 * were given. A move with no steps whose man's action was written late, at a seat with a giver, goes alone
 * (`aloneSteps`): `alone` says so.
 */
export const stepsOnMove = (list: readonly Thing[], t: Thing): { move: HandMove; steps: HandSteps; alone?: true } | null => {
  if (!t.data || typeof t.data.mvSeat !== "string" || t.heldBy !== null) return null;
  const move = moveOf(t, landingOf(list, t));
  if (!move) return null;
  const steps = handStepsOf(move, t.data.mvAlone !== true);
  if (steps) return { move, steps };
  const alone = hasGiver(move.seat) ? aloneSteps(move, Number(t.data.mvKnown)) : null;
  return alone ? { ...alone, alone: true } : null;
};

/** What `drawnOnMove` says: the place and the turn, what the thing is doing, and whether it is drawn at all. */
export interface DrawnOnMove extends Pose {
  part: MovePart;
  /** A stack a man tops up with is not there before his hand brings it up (B567, 2). */
  hidden: boolean;
  /** A card that left a man's hand onto its path: the share of its way from that hand that is on `p` (cards.ts, wayShareOf). */
  way?: number;
}

/**
 * Where a thing on a man's move is drawn on a tick, or null for a thing drawn where the world has it: one
 * with no stamp or no steps, one the player holds, and one that has landed and that the world has laid to
 * rest too.
 */
export const drawnOnMove = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
  const drawn = onMoveOf(world, t, tick);
  // A card put on a path from a man's hand (a fold, a discard, a gather): it is not at the path's start at
  // once. What is left of its way from the hand rides on the place (cards.ts, wayLeftOf).
  const ride = drawn ? wayLeftOf(t) : null;
  if (!drawn || !ride) return drawn;
  const whole = wayShareOf(t);
  // With a hand's steps it has come down to where it lies by the tick that hand is at it: from the tick his
  // action was written the share goes evenly to nothing at the touch, and is never more than the world's.
  // A move that goes alone (no steps of a hand: `aloneSteps`) has no touch: the world's share rides on it to
  // its end, whatever part of the move it is in.
  let way = whole;
  const on = t.heldBy === null && !waitingForHisAction(t) ? stepsOnMove(world.things.list, t) : null;
  if (on && !on.alone && Number.isFinite(on.steps.touch) && on.steps.touch < Number.MAX_SAFE_INTEGER) {
    if (drawn.part !== "stands") way = 0;
    else {
      const known = Number.isFinite(Number(t.data.mvKnown)) ? Math.max(on.move.first, Number(t.data.mvKnown)) : on.move.first;
      const of = whole > 0 ? Number(t.data.fanUp) / whole : 1;
      const atKnown = Math.min(1, whole + Math.max(0, tick - known) / Math.max(1, of));
      way = Math.min(whole, atKnown * Math.max(0, (on.steps.touch - tick) / Math.max(1, on.steps.touch - known)));
    }
  }
  const k = whole > 0 ? way / whole : 0;
  return { ...drawn, p: [drawn.p[0] + ride[0] * k, drawn.p[1] + ride[1] * k, drawn.p[2] + ride[2] * k], way };
};
/**
 * A stack that is not on the table before a hand brings it: one he tops up with (B567, 2), and one he pulls
 * out for a push of his (an ante, a call, a bet, a raise he has too few stacks for: `mvFromHand`). It is made
 * at his hand's place in the air, and is not drawn standing there (B844, 2).
 */
const notOutYet = (t: Readonly<Thing>): boolean => t.data.mvKind === "top_up" || t.data.mvFromHand === true;
const onMoveOf = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
  const list = world.things.list;
  // His action for the move is not written yet (a puppet step at most): at a seat with a giver the thing waits where it lay.
  const waits = t.heldBy === null ? waitingForHisAction(t) : null;
  if (waits) return hasGiver(t.data.mvSeat as ManName) ? { p: waits, q: qLying(fin(t.data.fromYaw, 0), t.kind === "card" ? t.data.mvFace === true : true), part: "stands", hidden: notOutYet(t) } : null;
  const on = stepsOnMove(list, t);
  if (!on) return null;
  const { move, steps } = on;
  const tickHz = config.clock.tickHz;
  const lands = landingTickOf(move, steps, tickHz);
  const worldDone = !t.data.path;
  if (tick >= lands && worldDone) return null;
  const at = placeOnMove(move, steps, tick, tickHz);
  const isCard = t.kind === "card";
  const fromYaw = fin(t.data.fromYaw, 0);
  const toYaw = fin(t.data.toYaw, 0);
  let q: Quat;
  if (at.part === "stands" || at.part === "rides") q = qLying(fromYaw, isCard ? t.data.mvFace === true : true);
  else if (at.part === "landed") q = qLying(toYaw, isCard ? t.data.toFaceUp === true : true);
  else {
    // It turns as it goes, the turns of its way with it, and a card shows the face it lands on.
    const leaves = move.cutAt !== null && move.cutAt <= steps.letGo ? move.cutAt : steps.letGo;
    const u = Math.min(1, Math.max(0, (tick - leaves) / Math.max(1, lands - leaves)));
    const e = 1 - (1 - u) * (1 - u);
    q = qLying(fromYaw + (toYaw + fin(t.data.turns, 0) * Math.PI * 2 - fromYaw) * e, isCard ? t.data.toFaceUp === true : true);
  }
  return { p: at.p, q, part: at.part, hidden: notOutYet(t) && at.part === "stands" };
};
