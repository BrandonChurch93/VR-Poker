// SAL'S RIGHT HAND ON THE MONEY THROWN AT HIM, INSIDE HIS OWN ANSWER (the lead's B8596, Dec 16, 2026: "ensure
// Sal's cash hit gives a specific directed reaction and changes no ownership").
//
// The table makes the thrown stack his on the game's spend and holds it at his hold point until it leaves for his
// pile (table/cashkept.ts). The men's cashplay.ts says where a man's right index pad is for that (cashPoseAt): onto
// the stack's top from the tick it is his, on it while it waits, off it on the tick it leaves. The line play lays
// that pose on a man who is free (men/gesture.ts, gestureFree); in his own answer, "answer" with hands.cash.sal,
// Sal is not, and the performance's own hand passes 77 mm from the stack at the nearest (MEASURED, night.later,
// seed 1987, both tiers). So here the same pose is laid on the same arm while that answer plays: the body's
// flinch and the look are the performance's, the hand is on the real stack.
//
// No memory: every reading is from the world given and the tick (his action, its args and start, the state's
// `before` with its `span`, and the caught stack's own data). It moves no thing, starts no action, sets no
// busy tick. It reads cashplay.ts and the line play's arm; it changes neither.
import type * as THREE from "three";

import type { ThingsSlice } from "../../../core/world";
import { CASH_ARM, cashPoseAt } from "../../men/cashplay";
import { arm, type LinePose } from "../../men/lineplay";

/** The thing done to him that this answers. */
export const CASH_EVENT = "hands.cash.sal";

interface CashWorld {
  readonly men: { readonly Sal: { readonly action: string; readonly args?: readonly (string | number)[]; readonly actionSince: number; readonly before?: { readonly action: string; readonly since: number; readonly span?: number } | null } };
  readonly things?: Readonly<ThingsSlice>;
}

/**
 * Puppet steps for his hand to come onto the stack where the answer cut an action that had not run out. The
 * men's pose comes on in CASH_ARM.inSteps (9), from a hand at rest; where a game action was cut his hand may be
 * far from the stack. MEASURED (night.later, seed 1987, both tiers), his right wrist's longest puppet step inside
 * the answer, the throw that finds him idle / the one that reaches him 68 ticks into his call for the antes:
 * 9 steps 58.3 / 74.0 mm; 11: 58.3 / 65.1; 12: 60.5 / 61.6; 13: 66.2 / 58.8; 14: 71.3 / 57.8. So 9 from rest and
 * 13 after a cut (the state's own `before`: an action, not an idle, whose span had not run out). The stack waits in his hand 87 ticks, 21 steps.
 */
export const CASH_IN_STEPS_AFTER_CUT = 13;
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/** The pose of his right hand for the stack he caught while his answer to it plays, or null. */
export const salCashPoseAt = (world: CashWorld, tick: number, k: number): LinePose | null => {
  const s = world.men.Sal;
  if (s.action !== "answer" || !s.args || s.args[0] !== CASH_EVENT) return null;
  const pose = cashPoseAt(world, "Sal", tick, k);
  // Cut: the action before it had not run its span when the answer began (the state's own `before`).
  const b = s.before;
  if (!pose || !b || b.action === "idle" || typeof b.span !== "number" || !(b.since + b.span > s.actionSince)) return pose;
  // The same pose, its way on laid over more steps: the share the men's pose has, less on the way on only.
  const on = ease((pose.step + 1) / CASH_ARM.inSteps);
  const slow = on > 0 ? Math.min(1, ease((pose.step + 1) / CASH_IN_STEPS_AFTER_CUT) / on) : 0;
  return { ...pose, R: { ...pose.R, share: pose.R.share * slow } };
};

/** Lays that pose on his right arm. True where it did. */
export const makeCashReach = (root: THREE.Object3D, k: number) => {
  const R = arm(root, "R");
  return (world: CashWorld, tick: number): boolean => {
    const pose = salCashPoseAt(world, tick, k);
    if (!pose || !R || !(pose.R.share > 0)) return false;
    R(pose.R);
    return true;
  };
};
