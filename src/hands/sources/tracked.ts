// Tracked hands: the 25 joints of a headset's hand, read into the Inputs of a tick.
// The wrist is joint 0; the pinch is read from the gap between thumb tip and index tip; each curl
// from how far the last bone of the finger has turned from the first. `holds` is left out: the
// hands system decides what is held from the fingers.
import { standIn } from "../../core/parts";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, World } from "../../core/world";
import { clamp01, dist } from "../math";
import { FINGER_BEND_TOTAL, HAND, JOINT, OPEN_GAP, boneAngle, jointPlace, jointTurn } from "../skeleton";

/** The gaps between thumb tip and index tip, metres, that read as no pinch and as a full pinch. */
export const PINCH_GAP = { open: Math.min(0.095, Number((OPEN_GAP * 0.9).toFixed(3))), closed: 0.02 } as const;
const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;

/** One hand from its 25 joints (7 numbers each: place, then rotation, room space). Null joints: the hand is not tracked this tick. */
export const trackedHand = (side: HandSide, joints: readonly number[] | null, last: HandInput): HandInput => {
  if (!joints || joints.length < 25 * 7) return { ...last, tracked: false, joints: null };
  const at = (name: keyof typeof JOINT) => jointPlace(joints, JOINT[name]);
  const wrist: Pose = { p: at("wrist"), q: jointTurn(joints, JOINT.wrist) };
  const pinch = clamp01((PINCH_GAP.open - dist(at("thumb-tip"), at("index-finger-tip"))) / (PINCH_GAP.open - PINCH_GAP.closed));
  const thumb = clamp01(boneAngle(at("thumb-metacarpal"), at("thumb-phalanx-proximal"), at("thumb-phalanx-distal"), at("thumb-tip")) / HAND.thumbBend[1]);
  const curl = [thumb, ...FINGERS.map((f) => clamp01(boneAngle(at(`${f}-metacarpal`), at(`${f}-phalanx-proximal`), at(`${f}-phalanx-distal`), at(`${f}-tip`)) / FINGER_BEND_TOTAL))] as FiveFingers;
  return { tracked: true, wrist, pinch, curl, joints: [...joints] };
};

/** What a page (or the emulator harness) hands over each tick: the eyes and each hand's joints. */
export interface TrackedFrame {
  head: Pose;
  left: readonly number[] | null;
  right: readonly number[] | null;
}
/** Tracked hands as a source of Inputs. `read` gives the newest poses the device has for this tick. */
export const trackedHands = (read: (tick: number, world: Readonly<World>) => TrackedFrame, first: Inputs): InputSource => {
  standIn("hands.tracked-hands");
  let last = first;
  return {
    name: "tracked",
    at(tick, world) {
      const f = read(tick, world);
      last = { tick, head: f.head, hands: { left: trackedHand("left", f.left, last.hands.left), right: trackedHand("right", f.right, last.hands.right) }, presses: [] };
      return last;
    },
  };
};

// ---- reading a WebXR frame (the page and tools/emulator use this; no WebXR types are needed to compile) ----
interface XRPoseLike {
  transform: { position: { x: number; y: number; z: number }; orientation: { x: number; y: number; z: number; w: number } };
}
export interface XRFrameLike {
  getJointPose?(joint: unknown, base: unknown): XRPoseLike | null | undefined;
  getViewerPose(base: unknown): XRPoseLike | null | undefined;
}
export interface XRHandLike {
  get(name: string): unknown;
}
/** The 25 joints of one hand from an XRFrame, or null when any joint has no pose this frame. Joint names are WebXR's own. */
export const jointsFromXR = (frame: XRFrameLike, hand: XRHandLike | null | undefined, base: unknown): number[] | null => {
  if (!hand || !frame.getJointPose) return null;
  const out: number[] = [];
  for (const name of Object.keys(JOINT)) {
    const space = hand.get(name);
    const pose = space ? frame.getJointPose(space, base) : null;
    if (!pose) return null;
    const { position: p, orientation: q } = pose.transform;
    out.push(p.x, p.y, p.z, q.x, q.y, q.z, q.w);
  }
  return out;
};
export const headFromXR = (frame: XRFrameLike, base: unknown): Pose | null => {
  const pose = frame.getViewerPose(base);
  if (!pose) return null;
  const { position: p, orientation: q } = pose.transform;
  return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
};
