// THE HAND THAT GOES WITH THE CARDS OF A FOLD (THE SECOND TRIAL, the lead's B5180 (1), Dec 9, 2026; bars and
// forecast: kit/notes/men_fold_hand_bars2.txt; the row it is for: tests/men.foldcard.test.ts, row (b)).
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
//   - on the `backSteps` steps after, it comes back by even shares; from then on the pose is the clip's alone.
// The step onto the go's step is not in a pose: it is made from two poses of his own without the share (`poseAt`:
// the go's step's tick, and the whole step before it, his slice rewound where that tick lies before his action's
// start, as the table's `holdLThen` rewinds it), once a fold, kept by its stamp. Where it cannot be made the go is 0.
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
  /** In how many steps after that one it comes back. */
  backSteps: 3,
  /** THE ONE NUMBER: the go is cut so that the wrist's step onto the go's step is at most this, metres (the bar N1 is 55 mm). */
  stepMostM: 0.05,
} as const;

/** The share of the go laid on `tick` for a fold stamped on `stamp`; `k` ticks a step. 0 on the stamp's tick and before it. */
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
 * His left arm's three bones by name; null where the body has not all three. `k`: ticks a step. `poseAt` poses him
 * as he is drawn on a tick of a world WITHOUT this share (his own drawing, this hand left out).
 */
export const makeFoldHand = (man: { root: THREE.Object3D; bones: readonly THREE.Object3D[] }, seat: string, k: number, poseAt: (world: ThingsOf, tick: number) => void): FoldHand | null => {
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const upper = bone("upper_arm_L");
  const fore = bone("forearm_L");
  const hand = bone("hand_L");
  if (!upper || !fore || !hand) return null;
  const wrist = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const w0 = new THREE.Vector3();
  const w1 = new THREE.Vector3();
  // The go of the last fold read: by its stamp and landing place; made again where a tick before its making is drawn (another night).
  let kept: { key: string; madeAt: number; goM: number; madeStepM: number } | null = null;
  const goOf = (world: ThingsOf, tick: number, fold: { stamp: number; to: readonly [number, number] }): { goM: number; madeStepM: number } => {
    const key = `${fold.stamp}|${fold.to[0]}|${fold.to[1]}`;
    if (kept && kept.key === key && tick >= kept.madeAt) return kept;
    const t1 = (Math.floor(fold.stamp / k) + 1) * k;
    const t0 = t1 - k;
    let goM = 0;
    let madeStepM = Number.NaN;
    const then1 = worldThen(world, seat, t1);
    const then0 = worldThen(world, seat, t0);
    if (then1 && then0) {
      poseAt(then1, t1);
      man.root.updateMatrixWorld(true);
      hand.getWorldPosition(w1);
      poseAt(then0, t0);
      man.root.updateMatrixWorld(true);
      hand.getWorldPosition(w0);
      const dx = fold.to[0] - w1.x;
      const dz = fold.to[1] - w1.z;
      const far = Math.hypot(dx, dz);
      madeStepM = w1.distanceTo(w0);
      if (far > 1e-6) goM = foldHandGo(w0, w1, dx / far, dz / far, Math.min(FOLD_HAND.goM, far), FOLD_HAND.stepMostM);
    }
    // He is posed again as he is on this tick, this hand left out.
    poseAt(world, tick);
    kept = { key, madeAt: tick, goM, madeStepM };
    return kept;
  };
  return {
    apply: (world, tick) => {
      const fold = foldOf(world, seat, tick);
      if (!fold) return null;
      const share = foldHandShare(tick, fold.stamp, k);
      if (!(share > 0)) return null;
      const { goM, madeStepM } = goOf(world, tick, fold);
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
