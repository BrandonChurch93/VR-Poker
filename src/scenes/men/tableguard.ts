// A MAN'S HAND IS KEPT OUT OF THE TABLE ON THE STEPS OF A CLIP WHOSE FILE HAS IT IN IT
// (the lead's B8024 (4)(i), Dec 15, 2026: "the hands under the table top at a top up").
//
// Vince's and Donnie's top-up clips, as their files hold them, take the right hand through the table: MEASURED
// on the rough bodies at 07307998, as drawn (src/scenes/men/topuphands.tool.ts): Vince's hand to 41.1 mm under
// the top on 17 of 26 steps; Donnie's to 199.4 mm on 15 of 21, every point of it on two (he goes down to his
// pocket through the rail and comes up through the felt). The bodies' making is not here to make them again, so
// the hand's WAY is moved where it is drawn, as the reach moves it for a push (src/scenes/men/reach.ts):
//
//   - `tableguard.rows.ts` holds, for each such clip and each of its steps, how far the wrist is moved, in the
//     man's own frame (metres). It is made by `npx tsx src/scenes/men/tableguard.tool.ts --write` from the body
//     files: the least moves, going evenly from step to step, with which no point of the hand's skin is under the
//     table's top inside its edge on any step, on either tier, and no step of the wrist is longer than the bar's.
//     The first and the last step of a clip are never moved: a clip is come into and left as it always was.
//   - `makeGuard(...).mark(drawn)` is called by the man's `drawAt` before the shoulders' turn and the breath are
//     laid on the chest, `apply(drawn)` after them: two bones are turned (`upper_arm_R`, `forearm_R`: reach.ts,
//     `solveArm`) so the wrist stands that much off where the POSE ALONE has it (on a moved step the hand does
//     not ride the breath or the look: it is where the rows were measured), and the hand keeps its turn.
//
// A going-over out of such a clip (he is cut in his top up) keeps what is left of the move with the gap it
// fades (src/scenes/men/drawn.ts, `Drawn.from` and `mix`), so the hand does not jump back at the cut.
// Nothing is kept from one drawing to the next: a still at any tick shows what the running page shows.
import * as THREE from "three";
import type { Drawn } from "./drawn";
import { solveArm } from "./reach";
import { TABLE_GUARD_ROWS } from "./tableguard.rows";

export type GuardSide = "L" | "R";
/** By clip: the side whose arm is moved and the wrist's move on each step, in the man's own frame, metres. */
export type GuardRows = Readonly<Record<string, { readonly side: GuardSide; readonly steps: readonly (readonly [number, number, number])[] }>>;

export interface Guard {
  /** The clips it has rows for. */
  readonly clips: readonly string[];
  /** The wrist's move for what is drawn, in the man's own frame, metres; null: none. */
  moveOf(d: Readonly<Drawn>): { side: GuardSide; by: THREE.Vector3 } | null;
  /**
   * Reads where the wrist stands in the pose alone, before the look's turn of the shoulders and the breath are laid
   * on the chest. Called with the bones as `d` poses them; `apply` then sets the wrist from this place, so that on
   * a moved step the hand is where the rows were measured whatever the breath and the look are doing.
   */
  mark(d: Readonly<Drawn>): void;
  /** Lays the move on the bones as they stand. True: an arm was solved. */
  apply(d: Readonly<Drawn>): boolean;
}

export interface GuardBody {
  root: THREE.Object3D;
  bones: readonly THREE.Object3D[];
}

const _at = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _turn = new THREE.Quaternion();

/** A man's guard, or null where the rows name none of his clips or he has no such bones. */
export const makeGuard = (man: GuardBody, clips: ReadonlySet<string> | ReadonlyMap<string, unknown>, rows: GuardRows = TABLE_GUARD_ROWS): Guard | null => {
  const mine = Object.keys(rows).filter((n) => clips.has(n)).sort();
  if (mine.length === 0) return null;
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const arms = {} as Record<GuardSide, { upper: THREE.Object3D; fore: THREE.Object3D; hand: THREE.Object3D } | null>;
  for (const side of ["L", "R"] as const) {
    const upper = bone(`upper_arm_${side}`), fore = bone(`forearm_${side}`), hand = bone(`hand_${side}`);
    arms[side] = upper && fore && hand ? { upper, fore, hand } : null;
  }
  const by = new THREE.Vector3();
  // How much of what is drawn is a moved step (0 to 1): that much of the wrist is set from the marked place.
  let held = 0;
  const sum = (d: Readonly<Drawn>, share: number, side: GuardSide | null): GuardSide | null => {
    const row = rows[d.name];
    if (row && clips.has(d.name) && (side === null || side === row.side)) {
      const v = row.steps[Math.max(0, Math.min(row.steps.length - 1, d.step))];
      if (v) {
        by.x += v[0] * share; by.y += v[1] * share; by.z += v[2] * share; side = row.side;
        if (v[0] !== 0 || v[1] !== 0 || v[2] !== 0) held += share;
      }
    }
    // The gap of a going-over fades by `1 - mix`: what the pose he was in had of a move fades with it.
    if (d.from && d.mix !== undefined && d.mix < 1) side = sum(d.from, share * (1 - d.mix), side);
    return side;
  };
  const moveOf = (d: Readonly<Drawn>): { side: GuardSide; by: THREE.Vector3 } | null => {
    by.set(0, 0, 0);
    held = 0;
    const side = sum(d, 1, null);
    return side !== null && by.lengthSq() > 1e-12 ? { side, by } : null;
  };
  const marked = new THREE.Vector3();
  let has = false;
  const mark = (d: Readonly<Drawn>): void => {
    const move = moveOf(d);
    const arm = move ? arms[move.side] : null;
    has = false;
    if (!move || !arm) return;
    man.root.updateMatrixWorld(true);
    arm.hand.getWorldPosition(marked);
    has = true;
  };
  const apply = (d: Readonly<Drawn>): boolean => {
    const move = moveOf(d);
    const arm = move ? arms[move.side] : null;
    const from = has;
    has = false;
    if (!move || !arm) return false;
    man.root.updateMatrixWorld(true);
    arm.hand.getWorldPosition(_at);
    if (from) _at.lerp(marked, Math.max(0, Math.min(1, held)));
    _at.add(move.by.applyQuaternion(man.root.getWorldQuaternion(_q)));
    arm.hand.getWorldQuaternion(_turn);
    solveArm(arm.upper, arm.fore, arm.hand, _at, _turn);
    return true;
  };
  return { clips: mine, moveOf, mark, apply };
};
