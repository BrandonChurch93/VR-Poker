// THE HAND THAT GOES WITH THE CARDS OF A FOLD (THE THIRD TRIAL, the lead's B5553 (2), Dec 9, 2026; bars:
// kit/notes/men_fold_hand_bars3.txt, over the second trial's kit/notes/men_fold_hand_bars2.txt; the row it is for:
// tests/men.foldcard.test.ts, row (b); its red test: tests/men.joinread.test.ts as it stands).
//
// What was read before it (MEASURED Dec 9, 2026, rough tier, the list read): where a man folds, the table draws
// his cards away from his left hand from the tick after the fold's stamp. Stamped while he idles, his left wrist
// stood (2.1 mm and 0.1 mm in the takes hand.whole); stamped on the first tick of his fold's own clip, the wrist
// itself goes on the next step (Vince's fold.1: 39.3 mm), and the first trial's 40 mm on top of it made a step of
// 71.9 mm (tests/men.wrists60, closed by name).
//
// What this lays on the drawn pose, and nothing else:
//   - on his first whole step after the stamp the left wrist stands further, flat, the way the fold's first card
//     goes (from the wrist toward that card's landing place), by the most, up to `goM`, for which the wrist's
//     step onto that step is at most `stepMostM`; the hand keeps its turn in the room;
//   - it stands so on `holdSteps` whole steps in all (the fourth trial; the third's was 1), and on the `backSteps`
//     steps after them it comes back by even shares; from then on the pose is the clip's alone.
// The step onto the go's step is not in a pose: it is made from two poses of his CLIP's own steps (`poseClipAt`: the
// step his clip has on the go's step's tick, and on the whole step before it, his slice rewound where that tick lies
// before his action's start, as the table's `holdLThen` rewinds it). Where it cannot be made the go is 0.
// THE THIRD TRIAL'S ONE CHANGE (the lead's B5553 (2)): the second trial made that step from two whole drawings of
// him on those ticks, and a whole drawing asks his face: his body then asked his face for two ticks on a fold's
// first tick and his sum for one (tests/men.joinread, 3 failed of 3 on a merge with the join's top). Here nothing is
// drawn and his face is not asked: the two steps of his clip are laid on his bones, the wrist is read, and the bones
// are laid back as they stood (as `cameAt` of src/scenes/men/reach.ts does). The look's turn of his shoulders and his
// breath are not in those two poses; how far the step made so stands from the step as it is drawn is read on the
// drawn wrist (bar N1). Nothing is kept from one drawing to the next: the go is made from the world and the tick.
// On the stamp's own tick and on every tick before it the share is 0, so a drawing of him "as he was when the
// cards left his hand" (src/scenes/table/draw.ts, `holdLThen`) is the same with it and without, and the table's
// drawn path of the cards does not move. No stamp, no share.
// The steps are the room's (ticks that are a whole multiple of a step's ticks), as his breath's are.
import * as THREE from "three";
import { solveArm, type ThingsOf } from "./reach";

/** TUNING, said before the build (kit/notes/men_fold_hand_bars2.txt, "THE FORM OF THE ONE TRIAL AND ITS ONE NUMBER"). */
export const FOLD_HAND = {
  /** The most the wrist goes with the cards on its first step after the stamp, metres, flat (the first trial's). */
  goM: 0.04,
  /** THE FOURTH TRIAL (the lead's B5827 (2), Dec 10, 2026; kit/notes/men_fold_hand_bars4.txt, form A2): on how many whole steps from the go's step on the whole go stands. Was 1. */
  holdSteps: 3,
  /** In how many steps after the last held one it comes back. Was 3. */
  backSteps: 4,
  /** THE ONE NUMBER: the go is cut so that the wrist's step onto the go's step is at most this, metres (the bar N1 is 55 mm). Was 0.05. */
  stepMostM: 0.052,
} as const;

/** The share of the go laid on `tick` for a fold stamped on `stamp`; `k` ticks a step. 0 on the stamp's tick and before it. */
export const foldHandShare = (tick: number, stamp: number, k: number): number => {
  if (!Number.isFinite(tick) || !Number.isFinite(stamp) || !(k >= 1)) return 0;
  const n = Math.floor(tick / k) - Math.floor(stamp / k);
  if (n <= 0) return 0;
  if (n <= FOLD_HAND.holdSteps) return 1;
  return Math.max(0, 1 - (n - FOLD_HAND.holdSteps) / FOLD_HAND.backSteps);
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

/**
 * The most, up to `most`, the wrist at `at` can go flat along `ux`, `uz` with its step from `from` at most
 * `stepMost` (all metres). 0 where the step is over it already.
 */
export const foldHandGo = (from: THREE.Vector3, at: THREE.Vector3, ux: number, uz: number, most: number, stepMost: number): number => {
  const dx = at.x - from.x;
  const dy = at.y - from.y;
  const dz = at.z - from.z;
  const along = dx * ux + dz * uz;
  const under = along * along - (dx * dx + dy * dy + dz * dz) + stepMost * stepMost;
  if (!(under >= 0) || !(most > 0)) return 0;
  let go = Math.max(0, Math.min(most, -along + Math.sqrt(under)));
  // (at most the number, not near it: stepped down until the step is)
  for (let i = 0; i < 64 && go > 0 && Math.hypot(dx + go * ux, dy, dz + go * uz) > stepMost; i++) go = Math.max(0, go - 1e-9);
  return go;
};

type Start = { action: string; variant: number; since: number };
type Slice = { action: string; variant: number; actionSince: number; actionUntil?: number; before?: Start | null; befores?: Start[] };
/** The world with his slice as it was on `tick`: rewound over the starts it keeps (as src/scenes/table/draw.ts `holdLThen`). Null: `tick` lies before the oldest start it keeps. */
const worldThen = (world: ThingsOf, seat: string, tick: number): ThingsOf | null => {
  const men = (world as { men?: Record<string, unknown> }).men;
  let slice = men?.[seat] as Slice | undefined;
  if (!men || !slice) return null;
  if (!(tick < slice.actionSince)) return world;
  for (let n = 0; n < 12 && tick < slice.actionSince; n++) {
    const before: Start | null | undefined = slice.befores && slice.befores.length > 0 ? slice.befores[0] : slice.before;
    if (!before) return null;
    const rest: Start[] = (slice.befores ?? []).slice(1);
    slice = { ...slice, action: before.action, variant: before.variant, actionSince: before.since, actionUntil: slice.actionSince, before: rest[0] ?? null, befores: rest };
  }
  if (tick < slice.actionSince) return null;
  return { ...world, men: { ...men, [seat]: slice } } as ThingsOf;
};

/** What was laid on a drawing: the stamp, the share, the go of this fold, the step it was cut from, and how far the wrist was left from the asked place, metres. */
export interface FoldHandLaid {
  stamp: number;
  share: number;
  goM: number;
  madeStepM: number;
  shortM: number;
}

export interface FoldHand {
  /** Lays the share of `tick` on the pose as it stands. Null: nothing laid (no fold, or its share or its go is 0). */
  apply: (world: ThingsOf, tick: number) => FoldHandLaid | null;
}

/**
 * His left arm's three bones by name; null where the body has not all three. `k`: ticks a step. `poseClipAt` lays
 * on his bones the step his CLIP has on a tick of a world (the pose alone: no look, no breath, no reach, nothing
 * asked of his face). The bones are laid back as they stood after it is read.
 */
export const makeFoldHand = (man: { root: THREE.Object3D; bones: readonly THREE.Object3D[] }, seat: string, k: number, poseClipAt: (world: ThingsOf, tick: number) => void): FoldHand | null => {
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const upper = bone("upper_arm_L");
  const fore = bone("forearm_L");
  const hand = bone("hand_L");
  if (!upper || !fore || !hand) return null;
  const wrist = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const w0 = new THREE.Vector3();
  const w1 = new THREE.Vector3();
  const keepP = man.bones.map(() => new THREE.Vector3());
  const keepQ = man.bones.map(() => new THREE.Quaternion());
  const keepS = man.bones.map(() => new THREE.Vector3());
  // The go of a fold: from the world and the fold alone (nothing kept from an earlier drawing). His bones stand after it as before it.
  const goOf = (world: ThingsOf, fold: { stamp: number; to: readonly [number, number] }): { goM: number; madeStepM: number } => {
    const t1 = (Math.floor(fold.stamp / k) + 1) * k;
    const t0 = t1 - k;
    let goM = 0;
    let madeStepM = Number.NaN;
    const then1 = worldThen(world, seat, t1);
    const then0 = worldThen(world, seat, t0);
    if (then1 && then0) {
      for (let i = 0; i < man.bones.length; i++) {
        const o = man.bones[i]!;
        keepP[i]!.copy(o.position);
        keepQ[i]!.copy(o.quaternion);
        keepS[i]!.copy(o.scale);
      }
      poseClipAt(then1, t1);
      man.root.updateMatrixWorld(true);
      hand.getWorldPosition(w1);
      poseClipAt(then0, t0);
      man.root.updateMatrixWorld(true);
      hand.getWorldPosition(w0);
      for (let i = 0; i < man.bones.length; i++) {
        const o = man.bones[i]!;
        o.position.copy(keepP[i]!);
        o.quaternion.copy(keepQ[i]!);
        o.scale.copy(keepS[i]!);
      }
      man.root.updateMatrixWorld(true);
      const dx = fold.to[0] - w1.x;
      const dz = fold.to[1] - w1.z;
      const far = Math.hypot(dx, dz);
      madeStepM = w1.distanceTo(w0);
      if (far > 1e-6) goM = foldHandGo(w0, w1, dx / far, dz / far, Math.min(FOLD_HAND.goM, far), FOLD_HAND.stepMostM);
    }
    return { goM, madeStepM };
  };
  return {
    apply: (world, tick) => {
      const fold = foldOf(world, seat, tick);
      if (!fold) return null;
      const share = foldHandShare(tick, fold.stamp, k);
      if (!(share > 0)) return null;
      const { goM, madeStepM } = goOf(world, fold);
      if (!(goM > 0)) return null;
      man.root.updateMatrixWorld(true);
      hand.getWorldPosition(wrist);
      hand.getWorldQuaternion(turn);
      const dx = fold.to[0] - wrist.x;
      const dz = fold.to[1] - wrist.z;
      const far = Math.hypot(dx, dz);
      if (!(far > 1e-6)) return null;
      const go = Math.min(goM * share, far);
      wrist.x += (dx / far) * go;
      wrist.z += (dz / far) * go;
      const shortM = solveArm(upper, fore, hand, wrist, turn);
      man.root.updateMatrixWorld(true);
      return { stamp: fold.stamp, share, goM, madeStepM, shortM };
    },
  };
};
