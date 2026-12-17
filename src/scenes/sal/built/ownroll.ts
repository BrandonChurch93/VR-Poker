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
// THE WAY, on his pay arm (./pay.ts: the ends of his fingers drawn on the place asked), in the order the men's
// givers have for their own rolls (men/reach.ts, `fromBreak`): THE ROLL FIRST.
//   the roll              his fingers on its top for one step of his body; it lies still and is away
//   the five              from the next step where the roll lay, one over another from one stack's height over the
//                         felt (tests/table.awardride, PLACE: inside the roll's own height), then carried over to
//                         the stack that lies (standing still over a step the pose turns his hand on)
//   the stack that lies   lies, drawn, until the five are over it: his hand's from that step
//   all six               carried from there toward where his call lets go, let go on his action's last whole step
// Each piece says its OWN place (the stack that lies the lowest, nth 0; the five over it by their nth, as the
// table lays them after the let go: table/onmove.ts, `ownPushMatesUnder`). Where the stack that lies is, the roll
// and the five read off the table's mark (HandMove `ownLieAt`). No state is kept here: every piece's steps are
// counted from its own move.
// The carries are paced by PAY.carryPerTickM (./pay.ts), whole steps of his body. Where the end would be past his
// action's last tick the giver says nothing and the table takes the break back (rollways.ts,
// revertOwnBreaksWithNoHand): the roll goes alone, as before.
// THE LET GO IS LATER than his performance's own (call.1: its call_set is 44 ticks into the action): a design choice
// of this file, there being three places for his hand where the clip has one.
// (./pay.ts reads `salOwnRollHand` of this file and this file reads PAY of that: each inside a function, none as the
// file is first read.)
import type { Vec3 } from "../../../core/world";
import { registerOwnBreak, type HandMove, type HandSteps, type OwnBreakShape } from "../../table/handsteps";
import { kindOf } from "../../table/kinds";
import { PAY } from "./pay";

/** TUNING. */
export const SAL_OWN_ROLL = {
  /** The step of his body, from his action's first, on which his fingers are on the roll (his call clips' own grab is step 5). */
  rollStep: 5,
  /** How far over the roll's top the place his fingers are asked to stands, metres (the table's touch is 30 mm from the roll's middle; its top is 27). */
  overRollM: 0.001,
  /**
   * How far under PAY.cupM over the middle of the highest of the six the ends of his fingers are asked to be,
   * metres: a stack and a half down the side of what he carries, his fingers round it.
   * MEASURED with 0 (his fingers' ends on its top; tests/table.awardride and tests/men.salpay to tick 61480, seed
   * 1987): the nearest bone of his hand 61.3 mm from the lowest of the five at its touch and 62.6 on its ride, 65.8
   * from the stack that lies at its touch (the bar of both tests 60).
   */
  gripDownM: 0.009,
  /**
   * THE PERFORMANCES OF HIS THIS WAY IS MEASURED ON, by name, each with the steps of his body (from his action's
   * first) on which the pose turns his hand: what he carries stands still over such a step, so the turn and the
   * carry are not one step of his wrist. On every other performance the giver says nothing (the roll goes alone,
   * as before).
   * MEASURED before this (tests/men.salpay to tick 61480, night.first, seed 1987, his call.1 since 61364, with no
   * step still): his wrist 79.7 mm in the tick to +36 (step 9; the bar 60), of them 44 the carry. call.2 and call.3
   * are not in that night: not measured there, not listed here.
   */
  clips: { "sal.action.call.1": { still: [9] } } as Readonly<Record<string, { still: readonly number[] }>>,
} as const;

const ROLL_HALF_HIGH = kindOf("roll").size[1] / 2;
const finite = (p: readonly number[] | undefined): p is Vec3 => !!p && p.length === 3 && p.every((v) => Number.isFinite(v));
const far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lerp = (a: Readonly<Vec3>, b: Readonly<Vec3>, u: number): Vec3 => {
  const v = Math.min(1, Math.max(0, u));
  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v];
};

const STACK_HIGH = kindOf("stack").size[1];

/** The shapes of his push this file has a way for: a call of his roll's stacks and the one stack of his that lies, no other of his on a way. */
export const salOwnRollTakes = (shape: Readonly<OwnBreakShape>): boolean =>
  shape.worth >= 1 && shape.stacks === shape.worth + 1 && shape.lying === 1 && shape.loose === 1 && shape.lyingAt.length === 1 && finite(shape.rollAt) && finite(shape.lyingAt[0]);

/** Registers his own break with the table (the scene registers it with his giver, ./handsteps.ts). Returns the function that takes it off. */
export const registerSalOwnRoll = (): (() => void) => registerOwnBreak("Sal", "call", salOwnRollTakes);

/** Whether a move is a piece of an own break of his that this file gives the steps of. */
export const isSalOwnRollMove = (move: Readonly<HandMove>): boolean =>
  move.seat === "Sal" && move.action === "call" && typeof move.ownBreak === "number" && move.ownBreak === move.first && move.ownLying === 1 && finite(move.ownRoll) && finite(move.ownLieAt);

/** The ticks and the places of the exchange, the same from every piece of it. `out`: how far, and which way, his call's let go is from its grab. */
interface Plan {
  rollTouch: number;
  five: number;
  liesTouch: number;
  last: number;
  overRoll: Vec3;
  /** Where the lowest of the six is (the stack that lies; before its touch, the place under the five). */
  lowest(tick: number): Vec3;
}

const planOf = (move: Readonly<HandMove>, out: Readonly<Vec3>, k: number, clip: string): Plan | null => {
  const measured = Object.prototype.hasOwnProperty.call(SAL_OWN_ROLL.clips, clip) ? SAL_OWN_ROLL.clips[clip] : undefined;
  if (!measured || !isSalOwnRollMove(move) || !Number.isInteger(k) || !(k >= 1) || !finite(out)) return null;
  const a = move.actionSince;
  const until = typeof move.actionUntil === "number" ? move.actionUntil : null;
  if (until === null) return null;
  const roll = move.ownRoll as Vec3, lies = move.ownLieAt as Vec3;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  // Under the five where the roll lay: the place of a stack lying on the felt there (the five stand over it, the lowest a stack's height up).
  const atRoll: Vec3 = [roll[0], roll[1] - ROLL_HALF_HIGH + STACK_HIGH / 2, roll[2]];
  const perStep = PAY.carryPerTickM * k;
  const rollTouch = a + SAL_OWN_ROLL.rollStep * k;
  const five = rollTouch + k;
  const last = a + Math.floor((until - 1 - a) / k) * k;
  // The ticks of (from, to] on which what he carries goes on: all but those of a step his hand is turned on.
  const still = (tick: number): boolean => measured.still.includes(Math.ceil((tick - a) / k));
  const going = (from: number, to: number): number => {
    let n = 0;
    for (let t = from + 1; t <= to; t++) if (!still(t)) n++;
    return n;
  };
  const need = Math.max(1, Math.ceil(far(atRoll, lies) / perStep - 1e-9)) * k;
  let liesTouch = five, gone = 0;
  while (gone < need && liesTouch < last) {
    liesTouch++;
    if (!still(liesTouch)) gone++;
  }
  if (gone < need || liesTouch % k !== a % k || last - liesTouch < k) return null;
  const end: Vec3 = [lies[0] + out[0], lies[1] + out[1], lies[2] + out[2]];
  const way = far(lies, end);
  const lowest = (tick: number): Vec3 => {
    if (tick <= five) return atRoll;
    if (tick <= liesTouch) return lerp(atRoll, lies, going(five, tick) / need);
    return way > 1e-9 ? lerp(lies, end, Math.min(1, (PAY.carryPerTickM * going(liesTouch, Math.min(tick, last))) / way)) : lies;
  };
  return { rollTouch, five, liesTouch, last, overRoll, lowest };
};

/** How far, and which way, his performance's own let go is from its grab (`base`: its steps for a payment, ./handsteps.ts). */
const outOf = (base: Readonly<HandSteps>): Vec3 | null => {
  const grab = base.holdAt(base.touch), set = base.holdAt(base.letGo);
  return finite(grab) && finite(set) ? [set[0] - grab[0], set[1] - grab[1], set[2] - grab[2]] : null;
};

/**
 * The steps of his hand for a piece of his own break, or null: `base` is his performance's own steps for a payment
 * (its grab and its let go, ./handsteps.ts), `k` the ticks of a step of his body, `clip` the name of the
 * performance his body plays (SAL_OWN_ROLL.clips). The hold said is the piece's own
 * place (the roll's: the place over its top, where it does not move from).
 */
export const salOwnRollStepsOf = (move: Readonly<HandMove>, base: Readonly<HandSteps> | null, k: number, clip: string): HandSteps | null => {
  const out = base ? outOf(base) : null;
  const plan = out ? planOf(move, out, k, clip) : null;
  if (!plan) return null;
  if (move.thingKind === "roll") {
    if (move.kind !== "roll_in" || move.fromHand === true || move.nth !== 0 || move.of !== 1) return null;
    return { touch: plan.rollTouch, letGo: plan.five - 1, holdAt: (): Vec3 => plan.overRoll };
  }
  if (move.thingKind !== "stack" || move.kind !== "call" || !Number.isInteger(move.nth)) return null;
  if (move.fromHand === true) {
    if (move.nth < 1 || move.nth >= move.of) return null;
    const up = STACK_HIGH * move.nth;
    return {
      touch: plan.five,
      letGo: plan.last,
      holdAt: (tick: number): Vec3 => {
        const p = plan.lowest(tick);
        return [p[0], p[1] + up, p[2]];
      },
    };
  }
  // The stack that lies: where the table's mark says it lay, and the lowest of the six.
  if (move.nth !== 0 || far(move.from, move.ownLieAt as Vec3) > 1e-6) return null;
  return { touch: plan.liesTouch, letGo: plan.last, holdAt: plan.lowest };
};

/**
 * THE DRAWER'S HALF (./pay.ts, `payHoldAt`): where the ends of his fingers are asked to be through an own break of
 * his, from the steps his giver gave for its stack that lies (`steps`), or null for every other move. `since`: the
 * tick his fingers are on the roll.
 */
export const salOwnRollHand = (move: Readonly<HandMove>, steps: Readonly<HandSteps>, k: number): { since: number; at(tick: number): Vec3 } | null => {
  if (!isSalOwnRollMove(move) || move.thingKind !== "stack" || move.fromHand === true || !(k >= 1)) return null;
  const roll = move.ownRoll as Vec3;
  const since = move.actionSince + SAL_OWN_ROLL.rollStep * k;
  const five = since + k;
  if (!(steps.touch > five)) return null;
  const overRoll: Vec3 = [roll[0], roll[1] + ROLL_HALF_HIGH + SAL_OWN_ROLL.overRollM, roll[2]];
  const up = STACK_HIGH * (move.of - 1) + PAY.cupM - SAL_OWN_ROLL.gripDownM;
  return {
    since,
    at: (tick: number): Vec3 => {
      if (tick < five) return overRoll;
      const p = steps.holdAt(tick);
      return [p[0], p[1] + up, p[2]];
    },
  };
};
