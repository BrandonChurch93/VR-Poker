// THE HAND THAT GOES WITH THE CARDS OF A FOLD (A TRIAL, the lead's B5023, Dec 9, 2026; the row it is for:
// tests/men.foldcard.test.ts, row (b)).
//
// What was read before it (MEASURED Dec 9, 2026, rough tier, hand.whole, the list read): where a man folds, the
// table draws his cards away from his left hand from the tick after the fold's stamp, and his left wrist stood:
// Vince, seed 2, 2.1 mm in the five ticks from the cards' first step; Donnie, seed 17, 0.1 mm. A stack of a bet of
// his leaves a hand that goes with it (his right wrist 70.8 mm and 59.9 mm in the five ticks before the let go).
//
// What this lays on the drawn pose, and nothing else:
//   - on his first whole step after the stamp the left wrist stands `goM` further, flat, the way the fold's first
//     card goes (from the wrist toward that card's landing place); the hand keeps its turn in the room;
//   - on the `backSteps` steps after, it comes back by even shares; from then on the pose is the clip's alone.
// It is a pure function of the tick drawn and of the stamp the table wrote on his cards (`mvSeat`, `mvKind`
// "fold", `mvFirst`; src/scenes/table/handsteps.ts): on the stamp's own tick and on every tick before it the share is
// 0, so a drawing of him "as he was when the cards left his hand" (src/scenes/table/draw.ts, `holdLThen`) is the same
// with it and without, and the table's drawn path of the cards does not move. No stamp, no share.
// The steps are the room's (ticks that are a whole multiple of a step's ticks), as his breath's are.
import * as THREE from "three";
import { solveArm, type ThingsOf } from "./reach";

/** TUNING, said before the first draw (the lead's B5023: "the bars' numbers written to a file before the first draw"). */
export const FOLD_HAND = {
  /** How far the wrist goes with the cards on its first step after the stamp, metres, flat. */
  goM: 0.04,
  /** In how many steps after that one it comes back. */
  backSteps: 3,
} as const;

/** The share of `goM` laid on `tick` for a fold stamped on `stamp`; `k` ticks a step. 0 on the stamp's tick and before it. */
export const foldHandShare = (tick: number, stamp: number, k: number): number => {
  if (!Number.isFinite(tick) || !Number.isFinite(stamp) || !(k >= 1)) return 0;
  const n = Math.floor(tick / k) - Math.floor(stamp / k);
  if (n <= 0) return 0;
  return Math.max(0, 1 - (n - 1) / FOLD_HAND.backSteps);
};

/** His fold as the table's stamps have it on `tick`: the stamp's tick and the flat landing place of the fold's first card. Null: none whose stamp is before `tick`. */
export const foldOf = (world: ThingsOf, seat: string, tick: number): { stamp: number; to: readonly [number, number] } | null => {
  let best: { stamp: number; nth: number; to: readonly [number, number] } | null = null;
  for (const t of world.things?.list ?? []) {
    const d = t?.data;
    if (!d || t.kind !== "card" || d.mvSeat !== seat || d.mvKind !== "fold") continue;
    const stamp = Number(d.mvFirst);
    const nth = Number(d.mvNth);
    const to = [Number(d.toX), Number(d.toZ)] as const;
    if (!Number.isFinite(stamp) || !(stamp < tick) || !Number.isFinite(to[0]) || !Number.isFinite(to[1])) continue;
    if (!best || stamp > best.stamp || (stamp === best.stamp && nth < best.nth)) best = { stamp, nth: Number.isFinite(nth) ? nth : 0, to };
  }
  return best ? { stamp: best.stamp, to: best.to } : null;
};

/** What was laid on a drawing: the stamp, the share of `goM`, and how far the wrist was left from the asked place, metres. */
export interface FoldHandLaid {
  stamp: number;
  share: number;
  shortM: number;
}

export interface FoldHand {
  /** Lays the share of `tick` on the pose as it stands. Null: nothing laid (no fold, or its share is 0). */
  apply: (world: ThingsOf, tick: number) => FoldHandLaid | null;
}

/** His left arm's three bones by name; null where the body has not all three. `k`: ticks a step. */
export const makeFoldHand = (man: { root: THREE.Object3D; bones: readonly THREE.Object3D[] }, seat: string, k: number): FoldHand | null => {
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const upper = bone("upper_arm_L");
  const fore = bone("forearm_L");
  const hand = bone("hand_L");
  if (!upper || !fore || !hand) return null;
  const wrist = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  return {
    apply: (world, tick) => {
      const fold = foldOf(world, seat, tick);
      if (!fold) return null;
      const share = foldHandShare(tick, fold.stamp, k);
      if (!(share > 0)) return null;
      man.root.updateMatrixWorld(true);
      hand.getWorldPosition(wrist);
      hand.getWorldQuaternion(turn);
      const dx = fold.to[0] - wrist.x;
      const dz = fold.to[1] - wrist.z;
      const far = Math.hypot(dx, dz);
      if (!(far > 1e-6)) return null;
      const go = Math.min(FOLD_HAND.goM * share, far);
      wrist.x += (dx / far) * go;
      wrist.z += (dz / far) * go;
      const shortM = solveArm(upper, fore, hand, wrist, turn);
      man.root.updateMatrixWorld(true);
      return { stamp: fold.stamp, share, shortM };
    },
  };
};
