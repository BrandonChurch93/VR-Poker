// MONEY THE PLAYER THREW THAT REACHES DONNIE: THE HAND THAT HAS IT (the lead's B8605, Dec 16, 2026: "extend the
// real tick 30 stack.You.14 path from Vince to Donnie").
//
// The game makes one money_spent of it, the table makes the stack his and holds it at his seat's hold point until
// it goes to his pile (table/cashkept.ts), and the men's cashplay.ts says where an index pad is for that
// (cashPoseAt). The line play lays that place on his RIGHT arm, and only on a man who is free (men/gesture.ts,
// gestureFree). MEASURED on lead/gameplay 6d1c26d881, night.later, seed 1987, the throw asked at tick 30, film:
// the stack is his +159 and waits at his hold point to +246; his own "ante" begins +166 and its reach has his
// right arm; his right index is 120 to 244 mm from the stack for the whole wait, and his right wrist goes 126 mm
// in the one step +262, where "fix his hair" begins and the line play's place comes back at a share of 0.42.
//
// So the stack is his LEFT hand's: the same place, laid on his left arm, for as long as the men's pose is given
// and his left hand has nothing else (gesture.ts, handFree: no cards held, nothing carried). His right hand keeps
// its ante, its coin and its own moves. A reading of the world and the tick only: nothing is kept between
// drawings, and no state, thing, clock or order of the game is written.
import type * as THREE from "three";

import type { ManState, ThingsSlice } from "../../../core/world";
import { cashPoseAt } from "../../men/cashplay";
import { handFree } from "../../men/gesture";
import { arm, type LinePose } from "../../men/lineplay";

/** The thing done to him that this is for. */
export const CASH_EVENT = "hands.cash.donnie";

interface CashWorld {
  readonly men: { readonly Donnie: Readonly<ManState> };
  readonly things?: Readonly<ThingsSlice>;
}

/** The place of his left index pad for the stack he caught, or null: nothing caught, his hand back, or his left hand has something. */
export const donnieCashPoseAt = (world: CashWorld, tick: number, k: number): LinePose | null => {
  if (!handFree(world.men.Donnie as ManState, "L")) return null;
  const pose = cashPoseAt(world, "Donnie", tick, k);
  return pose && pose.R.share > 0 ? pose : null;
};

/** Lays that place on his left arm. True where it did. */
export const makeCashHold = (root: THREE.Object3D, k: number) => {
  const L = arm(root, "L");
  return (world: CashWorld, tick: number): boolean => {
    const pose = donnieCashPoseAt(world, tick, k);
    if (!pose || !L) return false;
    L(pose.R);
    return true;
  };
};
