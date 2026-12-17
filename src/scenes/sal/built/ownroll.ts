// SAL'S OWN ROLL, BROKEN FOR A CALL OF HIS, IS HIS HAND'S MOVE (the lead's B9582 and B9589, Dec 16, 2026: "own Sal's
// call of six at 61363 ... implement the missing Sal own roll path"; "Small isolated hook in handsteps.ts").
//
// MEASURED before this (tests/table.awardride, night.first, seed 1987, no flags): roll.Sal.0 out of his money on
// tick 61363 for a call of six (his roll's five and the one stack that lay, in his second pile 119.6 mm flat from
// the roll); no own break of his was registered (table/handsteps.ts, registerOwnBreak), so the roll went to his
// hold point alone and the five were made there, 222.0 mm flat from where the roll lay. His right hold on the three
// call performances comes no nearer the roll than 46.4 mm (call.2, a knock of his knuckles), 80.1 (call.1) and
// 96.4 (call.3): no clip of his takes it.
//
// THE WAY, on his pay arm (./pay.ts: the ends of his fingers drawn on the place his giver says, by the steps of the
// stack that lay; that file is not changed): his fingers come down on the stack that lies, as in any payment of
// his, and take it up; they carry it over to the roll where it lies; the roll is his hand's for one step of his
// body and is away; the five are in his hand there from the next step; the six go from there to where his call
// lets go. One hand, one thing after the other, no thing shown twice (table/onmove.ts hides the five while the
// roll is seen).
//   the stack that lies   touch `liesStep`, let go at the end
//   the roll              touch after the carry to it, let go a tick before the five are out
//   the five              touch one step of his body after the roll's, let go at the end
// The carries are paced by PAY.carryPerTickM (./pay.ts), whole steps of his body. Where the end would be past his
// action's last tick the giver says nothing and the table takes the break back (rollways.ts,
// revertOwnBreaksWithNoHand): the roll goes alone, as before.
// THE LET GO IS LATER than his performance's own (call.1: its call_set is 44 ticks into the action): a design choice
// of this file, there being three places for his hand where the clip has one.
import type { Vec3 } from "../../../core/world";
import { registerOwnBreak, type HandMove, type HandSteps, type OwnBreakShape } from "../../table/handsteps";
import { kindOf } from "../../table/kinds";
import { PAY } from "./pay";

/** TUNING. */
export const SAL_OWN_ROLL = {
  /** The step of his body, from his action's first, on which his fingers are on the stack that lies (his call clips' own grab is step 5). */
  liesStep: 5,
  /**
   * The steps of his body his hand has from the stack that lies to the roll. The roll and the five do not know where
   * that stack lies, so it is one number: his first pile is 165 mm from over his roll (MEASURED, the made world of
   * tests/table.salownroll), four steps at PAY.carryPerTickM; his second 128 mm. A stack further than four steps'
   * carry: the giver says nothing.
   */
  toRollSteps: 4,
  /** How far over the roll's top the place his giver says stands, metres (the table's touch is 30 mm from the roll's middle; its top is 27). */
  overRollM: 0.001,
} as const;

const ROLL_HALF_HIGH = kindOf("roll").size[1] / 2;
const finite = (p: readonly number[] | undefined): p is Vec3 => !!p && p.length === 3 && p.every((v) => Number.isFinite(v));
const far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lerp = (a: Readonly<Vec3>, b: Readonly<Vec3>, u: number): Vec3 => {
  const v = Math.min(1, Math.max(0, u));
  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v];
};

/** The shapes of his push this file has a way for: a call of his roll's stacks and the one stack of his that lies, no other of his on a way. */
export const salOwnRollTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth >= 1 && shape.stacks === shape.worth + 1 && shape.lying === 1 && shape.loose === 1 && shape.lyingAt.length === 1 && finite(shape.rollAt) && finite(shape.lyingAt[0]);

/** Registers his own break with the table (the scene registers it with his giver, ./handsteps.ts). Returns the function that takes it off. */
export const registerSalOwnRoll = (): (() => void) => registerOwnBreak("Sal", "call", salOwnRollTakes);

/** Whether a move is a piece of an own break of his that this file gives the steps of. */
export const isSalOwnRollMove = (move: Readonly<HandMove>): boolean =>
  move.seat === "Sal" && move.action === "call" && typeof move.ownBreak === "number" && move.ownBreak === move.first && move.ownLying === 1 && finite(move.ownRoll);

/**
 * The steps of his hand for a piece of his own break, or null: `base` is his performance's own steps for a payment
 * (its grab and its let go, ./handsteps.ts), `k` the ticks of a step of his body.
 *
 * The roll and the five know the roll's place and not the place of the stack that lies; the stack that lies knows
 * both. So the ticks of the roll and the five are counted from the END, which every piece knows (the place his
 * call lets go at, from the roll), and the stack that lies fits its carry to the roll in before them.
 */
export const salOwnRollStepsOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number): HandSteps | null => {
  if (!base || !isSalOwnRollMove(move) || !(k >= 1)) return null;
  const a = move.actionSince;
  const until = typeof move.actionUntil === "number" ? move.actionUntil : null;
  if (until === null) return null;
  const roll = move.ownRoll as Vec3;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  const perStep = PAY.carryPerTickM * k;
  const stepsFor = (m: number): number => Math.max(1, Math.ceil(m / perStep - 1e-9));
  // Toward where his call lets go: his performance's own let go, carried as far from its grab as the roll's top is from it. Every piece says the same place.
  const grab = base.holdAt(base.touch), set = base.holdAt(base.letGo);
  if (!finite(grab) || !finite(set)) return null;
  const out: Vec3 = [overRoll[0] + set[0] - grab[0], overRoll[1] + set[1] - grab[1], overRoll[2] + set[2] - grab[2]];
  const way = far(overRoll, out);
  // Whole steps of his body, counted from his action's first, the same for every piece: his fingers on the stack
  // that lies; `toRollSteps` later on the roll; a step later the five are in his hand; the let go on the last
  // whole step of his action, wherever his hand is then on its way out (the six go on from there as from any let go).
  const liesTouch = a + SAL_OWN_ROLL.liesStep * k;
  const rollTouch = liesTouch + SAL_OWN_ROLL.toRollSteps * k;
  const five = rollTouch + k;
  const last = a + Math.floor((until - 1 - a) / k) * k;
  if (last - five < k) return null;
  const carried = (tick: number): Vec3 => (tick <= five || !(way > 1e-9) ? overRoll : lerp(overRoll, out, Math.min(1, (perStep * (tick - five)) / k / way)));
  if (move.thingKind === "roll") {
    if (move.kind !== "roll_in" || move.fromHand === true || move.nth !== 0 || move.of !== 1) return null;
    return { touch: rollTouch, letGo: five - 1, holdAt: carried };
  }
  if (move.thingKind !== "stack" || move.kind !== "call") return null;
  if (move.fromHand === true) {
    return { touch: five, letGo: last, holdAt: carried };
  }
  // The stack that lies: his fingers on it at `liesStep`, then over to the roll by the roll's touch.
  const from = move.from as Vec3;
  if (!finite(from)) return null;
  const overLies: Vec3 = [from[0], from[1] + PAY.cupM, from[2]];
  if (rollTouch - liesTouch < stepsFor(far(overLies, overRoll)) * k) return null;
  return {
    touch: liesTouch,
    letGo: last,
    holdAt: (tick: number): Vec3 => (tick >= rollTouch ? carried(tick) : lerp(overLies, overRoll, (tick - liesTouch) / (rollTouch - liesTouch))),
  };
};
