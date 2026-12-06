// A LOOK'S POINT BEHIND A MAN IS HELD AT HIS BOUND (the lead's B1546 (2), B1564 (4), Dec 6, 2026).
//
// "A look's point more than 90 degrees round from a man's front is held on the side it came to, the head at
// its bound and the shoulders at their bound on that side, and no step of the shoulders' yaw is over 3
// degrees."
//
// WHAT FLIPPED. The faces read the turn to the look's point as atan2(x, z) in the frame the body's draw hands
// them (src/faces/live.ts, `turnTo`, and `shouldersOf` with its Math.sign(yaw)); that frame is the head's
// mount as the action left it. A point nearly straight behind him stands at about 180 degrees: a turn of the
// mount by a few degrees inside an action carries it from -179 to +179, and the shoulders from their bound on
// one side (-20 degrees) to their bound on the other (+20) in one drawn step. MEASURED by the holds' builder's
// reader (src/scenes/men/sipyaw.tool.ts on his branch): Vince, a point 96 degrees round to his right, the first
// step of a sip.
//
// THE MEND, where the puppet hands the point over (`lookPointOf`, src/scenes/sal/puppet/system.ts): the round
// is read against his front AT REST (his seat's frame, which no action turns), and a point more than 90
// degrees round is put at 90 degrees, at its own distance and height, on its own side; or, where the look he
// holds now stands at the bound already, on that look's side ("the side it came to": a player who walks
// round behind him from his left is looked at over the left shoulder until he comes out in front again).
// At 90 degrees the shoulders stand at their bound (they reach it at 30 + 20 / 0.35 = 87.1 degrees,
// config.faces.live) and the head at its own. A point 90 degrees or less round is handed over as it is: no
// night with the player in the seat changes by this.
import type { Vec3 } from "../../core/world";

type V = readonly [number, number, number];
/** B1546 (2): degrees round from his front past which a look's point is held. */
export const LOOK_BOUND_DEGREES = 90;
const DEG = 180 / Math.PI;

/** Degrees round from his front at rest to a point, about the room's upright: to his left over 0 (as the faces' `turnTo`). */
export const roundOf = (eyes: V, front: V, point: V): number => {
  const n = Math.hypot(front[0], front[2]) || 1;
  const fx = front[0] / n, fz = front[2] / n;
  const vx = point[0] - eyes[0], vz = point[2] - eyes[2];
  // His left is up x front = (fz, 0, -fx).
  return Math.atan2(vx * fz - vz * fx, vx * fx + vz * fz) * DEG;
};

/**
 * The point the puppet hands over for a look at `point`: the same where it is 90 degrees or less round;
 * else the point at 90 degrees, same distance and height, on its side, or on the side of `cameFrom` (the
 * look's point he holds now) where that stands at the bound.
 */
export const heldLookPoint = (point: V, eyes: V, front: V, cameFrom: V | null | undefined): Vec3 => {
  const round = roundOf(eyes, front, point);
  if (!(Math.abs(round) > LOOK_BOUND_DEGREES)) return [point[0], point[1], point[2]];
  let side = round >= 0 ? 1 : -1;
  if (cameFrom && Number.isFinite(cameFrom[0]) && Number.isFinite(cameFrom[2])) {
    const was = roundOf(eyes, front, cameFrom);
    // 0.01 degrees of room: the point handed over is rounded to a tenth of a millimetre.
    if (Math.abs(was) >= LOOK_BOUND_DEGREES - 0.01) side = was >= 0 ? 1 : -1;
  }
  const n = Math.hypot(front[0], front[2]) || 1;
  const fx = front[0] / n, fz = front[2] / n;
  const far = Math.hypot(point[0] - eyes[0], point[2] - eyes[2]);
  return [eyes[0] + fz * side * far, point[1], eyes[2] - fx * side * far];
};
