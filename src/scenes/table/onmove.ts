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
import { pathAt, pathEnd } from "./cards";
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
  const steps = handStepsOf(move);
  if (steps) return { move, steps };
  const alone = hasGiver(move.seat) ? aloneSteps(move, Number(t.data.mvKnown)) : null;
  return alone ? { ...alone, alone: true } : null;
};

/** What `drawnOnMove` says: the place and the turn, what the thing is doing, and whether it is drawn at all. */
export interface DrawnOnMove extends Pose {
  part: MovePart;
  /** A stack a man tops up with is not there before his hand brings it up (B567, 2). */
  hidden: boolean;
}

/**
 * Where a thing on a man's move is drawn on a tick, or null for a thing drawn where the world has it: one
 * with no stamp or no steps, one the player holds, and one that has landed and that the world has laid to
 * rest too.
 */
export const drawnOnMove = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
  const list = world.things.list;
  // His action for the move is not written yet (a puppet step at most): at a seat with a giver the thing waits where it lay.
  const waits = t.heldBy === null ? waitingForHisAction(t) : null;
  if (waits) return hasGiver(t.data.mvSeat as ManName) ? { p: waits, q: qLying(fin(t.data.fromYaw, 0), t.kind === "card" ? t.data.mvFace === true : true), part: "stands", hidden: t.data.mvKind === "top_up" } : null;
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
  return { p: at.p, q, part: at.part, hidden: move.kind === "top_up" && at.part === "stands" };
};
