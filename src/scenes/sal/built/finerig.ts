// THE TAKE ON HIS BONES (./fine.ts has the move's numbers; the lead's B8265). Two calls of the drawer, ./man.ts:
//   `body`  after the action's pose and before his face is asked: the pelvis up and to the rail, the spine's
//           bend, the chest's turn, the collar, and both legs solved so his feet stand where the pose has them;
//   `arm`   after everything else of his body: the right arm, at its own length, with the hold where the step
//           says, and the left arm with its wrist where the pose had it (he leans on the hand that rests).
// No bone is made longer: the legs and arms are two bones turned (src/scenes/men/reach.ts, `solveArm`), which
// stops short of the place rather than stretch; what is left is returned and held by tests/men.salfine.
import * as THREE from "three";
import type { Vec3 } from "../../../core/world";
import { solveArm } from "../../men/reach";
import { CASH_IN_STEPS_AFTER_CUT } from "./cashreach";
import { FINE, TAKE_ACTION, fineAnglesOf, fineStepsOf, type FineStep } from "./fine";

/**
 * B12342. His actions that end with a hand out over the felt and not at its rest. MEASURED (rough, nights 1987,
 * 26, 7, 9, a take begun on the very tick each ended, one step of his right wrist without the seam): "ante"
 * 145.5 mm, "call" 136.8, "raise" 170.8, "gather the cards" 110.0. No other action is here: "call for the cards"
 * ends at rest (48.3 mm).
 */
export const FINISHED_OUT: ReadonlySet<string> = new Set(["ante", "call", "raise", "gather the cards"]);

/**
 * B9591. THE TAKE BEGUN ON AN ACTION CUT SHORT. The take's arm is whole on its second step (./fine.ts, `arm`),
 * and from its first step the rig lays his left wrist where the pose had it before his face, body and shoulders
 * were laid. Out of an idle that is a short way. Where the take cut an action his hands were far from both.
 * MEASURED (night.later, seed 1987, a ball bought on tick 150: the take cuts his call of the antes 72 ticks in),
 * rough, in one step: his right wrist 233.8 and then 151.3 mm, his left 78.7 mm.
 *
 * So there both arms come to the take's places over the take's first steps: the share of that way on step `j`,
 * or nothing where the take's places are whole. The rule of a cut is the one ./cashreach.ts reads (the state's
 * own `before`: an action, not an idle, whose span had not run out when the take began). His own ante, call or
 * raise leaves his hand over the pot if it ends on the very tick the take begins. There is no idle pose between
 * those two actions. Use the same steps (CASH_IN_STEPS_AFTER_CUT), never more than the take has before the step
 * that lays his hold on the stack (the step before its touch), so a take of fewer ticks is eased in its own
 * share. No memory: his state and the step alone. The roll ("break a roll") is not read here.
 */
export const fineSeamOf = (
  s: { readonly action: string; readonly actionSince: number; readonly before?: { readonly action: string; readonly since: number; readonly span?: number } | null },
  j: number,
  ticks: number,
  k: number,
): number | undefined => {
  if (s.action !== TAKE_ACTION || !(j > 0)) return undefined;
  const b = s.before;
  if (!b || b.action === "idle" || typeof b.span !== "number") return undefined;
  const end = b.since + b.span;
  const stillOverPot = end === s.actionSince && FINISHED_OUT.has(b.action);
  if (!(end > s.actionSince || stillOverPot)) return undefined;
  const steps = Math.min(CASH_IN_STEPS_AFTER_CUT, fineStepsOf(ticks, k).touch - 1);
  return steps > 2 && j < steps ? j / steps : undefined;
};

export interface FineRig {
  /** The body's part. Returns how far an ankle is left from its place, metres. */
  body(step: Readonly<FineStep>): number;
  /** The arms' part. Returns how far the right hold is left from the step's, metres. */
  arm(step: Readonly<FineStep>): number;
  /** Notes where the pose has his wrists and feet: called before `body`, on the pose as the action left it. */
  note(): void;
}

const _q = new THREE.Quaternion();
const _p = new THREE.Quaternion();
const _w = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _seamP = [new THREE.Vector3(), new THREE.Vector3()];
const _seamQ = [new THREE.Quaternion(), new THREE.Quaternion()];

/** Turns a bone by `d`, a turn in the room. */
const turn = (bone: THREE.Object3D, d: THREE.Quaternion): void => {
  bone.getWorldQuaternion(_w).premultiply(d);
  if (bone.parent) bone.quaternion.copy(bone.parent.getWorldQuaternion(_p).invert()).multiply(_w);
  else bone.quaternion.copy(_w);
  bone.updateMatrixWorld(true);
};

export const makeFineRig = (root: THREE.Object3D, holdR: THREE.Object3D): FineRig | null => {
  const bone = (name: string): THREE.Object3D | null => root.getObjectByName(name) ?? null;
  const hips = bone("hips");
  const spine1 = bone("spine_1");
  const spine2 = bone("spine_2");
  const chest = bone("chest");
  const neck = bone("neck");
  const head = bone("head");
  const collarR = bone("shoulder_R");
  const arms = (["L", "R"] as const).map((s) => ({ upper: bone(`upper_arm_${s}`), fore: bone(`forearm_${s}`), hand: bone(`hand_${s}`) }));
  const legs = (["L", "R"] as const).map((s) => ({ thigh: bone(`thigh_${s}`), shin: bone(`shin_${s}`), foot: bone(`foot_${s}`) }));
  if (!hips || !spine1 || !spine2 || !chest || !neck || !head || !collarR) return null;
  if (arms.some((a) => !a.upper || !a.fore || !a.hand) || legs.some((l) => !l.thigh || !l.shin || !l.foot)) return null;

  const ankle = [new THREE.Vector3(), new THREE.Vector3()];
  const footTurn = [new THREE.Quaternion(), new THREE.Quaternion()];
  const wrist = [new THREE.Vector3(), new THREE.Vector3()];
  const handTurn = [new THREE.Quaternion(), new THREE.Quaternion()];
  const holdFromWrist = new THREE.Vector3();
  const X = new THREE.Vector3();
  const Y = new THREE.Vector3();
  const Z = new THREE.Vector3();

  const note = (): void => {
    root.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      legs[i]!.foot!.getWorldPosition(ankle[i]!);
      legs[i]!.foot!.getWorldQuaternion(footTurn[i]!);
      arms[i]!.hand!.getWorldPosition(wrist[i]!);
      arms[i]!.hand!.getWorldQuaternion(handTurn[i]!);
    }
    holdR.getWorldPosition(holdFromWrist).sub(wrist[1]!);
    // His own axes in the room.
    root.matrixWorld.extractBasis(X, Y, Z);
    X.normalize();
    Y.normalize();
    Z.normalize();
  };

  const body = (step: Readonly<FineStep>): number => {
    const bend = step.bend;
    if (step.up <= 0 && step.forward <= 0 && bend <= 0) return 0;
    // The pelvis leads.
    _v.copy(Y).multiplyScalar(FINE.upM * step.up).addScaledVector(Z, FINE.forwardM * step.forward);
    if (hips.parent) {
      _m.copy(hips.parent.matrixWorld).invert();
      // A way in the room as the pelvis's parent has it (its turn and its size, not its place).
      _a.set(0, 0, 0).applyMatrix4(_m);
      _v.applyMatrix4(_m).sub(_a);
    }
    hips.position.add(_v);
    hips.updateMatrixWorld(true);
    const a = fineAnglesOf(bend, step.rail);
    turn(hips, _q.setFromAxisAngle(X, a.hip));
    turn(spine1, _q.setFromAxisAngle(X, a.spine1));
    turn(spine2, _q.setFromAxisAngle(X, a.spine2));
    neck.getWorldPosition(_a);
    chest.getWorldPosition(_b);
    turn(chest, _q.setFromAxisAngle(_a.sub(_b).normalize(), a.yaw));
    turn(neck, _q.setFromAxisAngle(X, a.neck));
    turn(head, _q.setFromAxisAngle(X, a.head));
    turn(collarR, _q.setFromAxisAngle(Y, a.collar));
    if (a.waist) turn(spine1, _q.setFromAxisAngle(Y, a.waist));
    // His feet stand where they stood.
    let left = 0;
    for (let i = 0; i < 2; i++) left = Math.max(left, solveArm(legs[i]!.thigh!, legs[i]!.shin!, legs[i]!.foot!, ankle[i]!, footTurn[i]!));
    root.updateMatrixWorld(true);
    return left;
  };

  const arm = (step: Readonly<FineStep>): number => {
    if (step.arm <= 0 && step.up <= 0 && step.forward <= 0 && step.bend <= 0) return 0;
    const seam = step.seam === undefined ? 1 : step.seam <= 0 ? 0 : step.seam >= 1 ? 1 : step.seam;
    if (seam < 1) {
      // B9591, a take begun on an action cut short (`fineSeamOf`): each wrist and each hand's turn from where
      // it is drawn on this tick, with everything laid since the note, to the take's by the share, straight.
      // The share is the one blend here: the two steps of `step.arm` below are for a take from rest.
      root.updateMatrixWorld(true);
      for (let i = 0; i < 2; i++) {
        arms[i]!.hand!.getWorldPosition(_seamP[i]!);
        arms[i]!.hand!.getWorldQuaternion(_seamQ[i]!);
      }
      solveArm(arms[0]!.upper!, arms[0]!.fore!, arms[0]!.hand!, _seamP[0]!.lerp(wrist[0]!, seam), _seamQ[0]!.slerp(handTurn[0]!, seam));
      _v.set(step.hold[0], step.hold[1], step.hold[2]).sub(holdFromWrist);
      solveArm(arms[1]!.upper!, arms[1]!.fore!, arms[1]!.hand!, _seamP[1]!.lerp(_v, seam), _seamQ[1]!.slerp(handTurn[1]!, seam));
      root.updateMatrixWorld(true);
      return 0;
    }
    // The left wrist where the pose had it.
    solveArm(arms[0]!.upper!, arms[0]!.fore!, arms[0]!.hand!, wrist[0]!, handTurn[0]!);
    // The right: the hold on the step's place, the hand turned as it rests; by the arm's share from the pose's own.
    _v.set(step.hold[0], step.hold[1], step.hold[2]).sub(holdFromWrist);
    if (step.arm < 1) _v.lerp(wrist[1]!, 1 - step.arm);
    solveArm(arms[1]!.upper!, arms[1]!.fore!, arms[1]!.hand!, _v, handTurn[1]!);
    root.updateMatrixWorld(true);
    holdR.getWorldPosition(_a);
    return step.arm >= 1 ? _a.distanceTo(_b.set(step.hold[0], step.hold[1], step.hold[2])) : 0;
  };

  return { body, arm, note };
};

/** A point of the room as a plain three. */
export const p3 = (v: THREE.Vector3): Vec3 => [v.x, v.y, v.z];
