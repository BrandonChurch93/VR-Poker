// A real spend can reach a man before his ante. Use the free left hand
// throughout the catch, not just from the instant the ante takes the right.
// Reading the same world at any step must give the same arm and the same pose.
import type { Object3D } from "three";
import type { ManState, ThingsSlice } from "../../core/world";
import { cashPoseAt } from "./cashplay";
import { handFree } from "./gesture";
import { arm, type LinePose } from "./lineplay";

type Receiver = "Vince" | "Donnie";
type CashWorld<M extends Receiver> = {
  readonly men: Record<M, Readonly<ManState>>;
  readonly things?: Readonly<ThingsSlice>;
};

export function leftCashPoseAt<M extends Receiver>(
  world: CashWorld<M>, man: M, tick: number, k: number,
): LinePose | null {
  if (!handFree(world.men[man], "L")) return null;
  const pose = cashPoseAt(world, man, tick, k);
  // cashplay supplies one index target in R. This layer owns the arm choice.
  return pose && pose.R.share > 0 ? pose : null;
}

export function makeLeftCashHold<M extends Receiver>(root: Object3D, man: M, k: number) {
  const L = arm(root, "L");
  return (world: CashWorld<M>, tick: number): boolean => {
    const pose = leftCashPoseAt(world, man, tick, k);
    if (!pose || !L) return false;
    L(pose.R);
    return true;
  };
}
