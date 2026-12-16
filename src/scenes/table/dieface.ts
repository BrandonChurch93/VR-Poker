// WHICH FACE OF A DIE LOOKS UP (the lead's B8051, Dec 15, 2026: "if no upward dice faces are available, build
// functional dice settling/face read with real dice"). Before this a die at rest was laid by `qLying(yaw, true)`
// (things.ts, settleTurn): its own +y up, the six, after every throw.
//
// THE FACES, STATED from the mesh's maker (pipeline/blender/table/build_props.py, build_dice, the cells of its
// one texture by the face's normal, in the game's axes): +y 6, -y 1, +x 5, -x 2, +z 3, -z 4. Opposite faces
// add to 7. Not read from a drawn frame here: UNKNOWN whether the drawn pips agree.
//
// Nothing here reads the world: three small sums on a rotation.
import type { Quat, Vec3 } from "../../core/world";
import { hyp2 } from "./hyp";
import { qFromAxes, qLying, qTurn, yawOf } from "./kinds";

const AXES: readonly Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** The face on the die's own +x, +y, +z and on -x, -y, -z. */
const FACE_PLUS = [5, 6, 3] as const;
const FACE_MINUS = [2, 1, 4] as const;

/** Which of the die's own axes points most nearly up, and whether it is its + or its - end. The first of equals. */
const upAxisOf = (q: Quat): { i: number; plus: boolean } => {
  let i = 1;
  let most = -1;
  let plus = true;
  // The die's own +y is read first, so a die lying as it was made (+y up) reads 6 with no sum's last bit in it.
  for (const a of [1, 0, 2]) {
    const y = qTurn(q, AXES[a]!)[1];
    if (Math.abs(y) > most + 1e-12) {
      most = Math.abs(y);
      i = a;
      plus = y >= 0;
    }
  }
  return { i, plus };
};

/** The face that looks up, 1 to 6: the one whose normal is nearest straight up. */
export const dieFaceOf = (q: Quat): number => {
  const { i, plus } = upAxisOf(q);
  return plus ? FACE_PLUS[i]! : FACE_MINUS[i]!;
};

/**
 * The die laid flat on the face nearest down: the turn nearest `q` whose up face looks straight up. Turned
 * about the upright as it was. A die with its own +y up is laid exactly as before (`qLying(yawOf(q), true)`).
 */
export const dieSnap = (q: Quat): Quat => {
  const { i, plus } = upAxisOf(q);
  if (i === 1 && plus) return qLying(yawOf(q), true);
  const j = (i + 1) % 3;
  const k = (i + 2) % 3;
  const axes: Vec3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  axes[i] = [0, plus ? 1 : -1, 0];
  const side = qTurn(q, AXES[j]!);
  let n = hyp2(side[0], side[2]);
  if (!(n > 1e-9)) {
    // (Cannot be: the axis beside the most upright one is never upright itself. Kept so that no sum divides by 0.)
    side[0] = 1;
    side[2] = 0;
    n = 1;
  }
  axes[j] = [side[0] / n, 0, side[2] / n];
  const a = axes[i]!;
  const b = axes[j]!;
  axes[k] = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return qFromAxes(axes[0]!, axes[1]!, axes[2]!);
};
