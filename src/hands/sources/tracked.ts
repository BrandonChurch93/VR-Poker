// Tracked hands: the 25 joints of a headset's hand, read into the Inputs of a tick.
// The wrist is joint 0; the pinch is read from the gap between thumb tip and index tip; each curl
// from how far the last bone of the finger has turned from the first. `holds` is left out: the
// hands system decides what is held from the fingers.
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, World } from "../../core/world";
import { clamp01, dist, qSafe } from "../math";
import { bodied } from "../reach";
import { FINGER_BEND_TOTAL, HAND, JOINT, boneAngle, jointPlace, jointTurn } from "../skeleton";

/**
 * The gaps between thumb tip and index tip, metres, that read as no pinch and as a full pinch.
 * Typed literal (not derived from OPEN_GAP) so later clay-hand edits cannot shift a headset
 * player's grab/release thresholds. `open` was lowered from 0.095 m to 0.066 m because the tests
 * and WebXR emulator feed the sculpted model's own joints through this reader, and an open
 * sculpted model hand is ~65.9 mm from thumb tip to forefinger tip (Pass 5: 73.2 mm).
 * On a real headset this moves grab (grabPinch 0.7) from 42.5 mm to 33.8 mm and release
 * (releasePinch 0.4) from 65.0 mm to 47.6 mm; real-headset feel is UNKNOWN (recorded in README.md).
 */
export const PINCH_GAP = { open: 0.066, closed: 0.02 } as const;
const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;

const MAX_VALID_TICK = 1e9;
const finiteBounded3 = (v: readonly [number, number, number] | undefined): v is readonly [number, number, number] =>
  Array.isArray(v) &&
  Number.isFinite(v[0]) &&
  Number.isFinite(v[1]) &&
  Number.isFinite(v[2]) &&
  Math.abs(v[0]) <= 1e6 &&
  Math.abs(v[1]) <= 1e6 &&
  Math.abs(v[2]) <= 1e6;
const lostHand = (last: HandInput): HandInput => bodied({ tracked: false, wrist: last.wrist, pinch: last.pinch, curl: last.curl, joints: null });

/** One hand from its 25 joints (7 numbers each: place, then rotation, room space). Null joints: the hand is not tracked this tick. */
export const trackedHand = (side: HandSide, joints: readonly number[] | null, last: HandInput): HandInput => {
  if (!joints || joints.length < 25 * 7) return lostHand(last);
  for (let i = 0; i < 25 * 7; i++) if (!Number.isFinite(joints[i])) return lostHand(last);
  for (let j = 0; j < 25; j++) {
    const o = j * 7;
    if (Math.abs(joints[o]) > 1e6 || Math.abs(joints[o + 1]) > 1e6 || Math.abs(joints[o + 2]) > 1e6) return lostHand(last);
  }
  const at = (name: keyof typeof JOINT) => jointPlace(joints, JOINT[name]);
  const wrist: Pose = { p: at("wrist"), q: qSafe(jointTurn(joints, JOINT.wrist)) };
  const pinch = clamp01((PINCH_GAP.open - dist(at("thumb-tip"), at("index-finger-tip"))) / (PINCH_GAP.open - PINCH_GAP.closed));
  const thumb = clamp01(boneAngle(at("thumb-metacarpal"), at("thumb-phalanx-proximal"), at("thumb-phalanx-distal"), at("thumb-tip")) / HAND.thumbBend[1]);
  const curl = [thumb, ...FINGERS.map((f) => clamp01(boneAngle(at(`${f}-metacarpal`), at(`${f}-phalanx-proximal`), at(`${f}-phalanx-distal`), at(`${f}-tip`)) / FINGER_BEND_TOTAL))] as FiveFingers;
  return bodied({ tracked: true, wrist, pinch, curl, joints: [...joints] });
};

/** What a page (or the emulator harness) hands over each tick: the eyes and each hand's joints. */
export interface TrackedFrame {
  head: Pose;
  left: readonly number[] | null;
  right: readonly number[] | null;
}
/** Tracked hands as a source of Inputs. `read` gives the newest poses the device has for this tick. */
export const trackedHands = (read: (tick: number, world: Readonly<World>) => TrackedFrame, first: Inputs): InputSource => {
  let last = first;
  return {
    name: "tracked",
    at(tick, world) {
      const safeTick = Number.isFinite(tick) && tick >= 0 && tick <= MAX_VALID_TICK ? tick : last.tick;
      const f = read(safeTick, world);
      const head: Pose = f?.head && finiteBounded3(f.head.p) ? { p: [f.head.p[0], f.head.p[1], f.head.p[2]], q: qSafe(f.head.q) } : last.head;
      last = { tick: safeTick, head, hands: { left: trackedHand("left", f?.left ?? null, last.hands.left), right: trackedHand("right", f?.right ?? null, last.hands.right) }, presses: [] };
      return last;
    },
  };
};

// ---- reading a WebXR frame (the page and tools/emulator use this; no WebXR types are needed to compile) ----
interface XRPoseLike {
  transform: { position: { x: number; y: number; z: number }; orientation: { x: number; y: number; z: number; w: number } };
}
export interface XRViewerLike extends XRPoseLike {
  views?: readonly (XRPoseLike & { projectionMatrix: ArrayLike<number> })[];
}
export interface XRFrameLike {
  getJointPose?(joint: unknown, base: unknown): XRPoseLike | null | undefined;
  getViewerPose(base: unknown): XRViewerLike | null | undefined;
}
export interface XRHandLike {
  get(name: string): unknown;
}
/** The 25 joints of one hand from an XRFrame, or null when any joint has no pose this frame. Joint names are WebXR's own. */
export const jointsFromXR = (frame: XRFrameLike, hand: XRHandLike | null | undefined, base: unknown): number[] | null => {
  if (!frame || !hand || !frame.getJointPose) return null;
  const out: number[] = [];
  for (const name of Object.keys(JOINT)) {
    const space = hand.get(name);
    const pose = space ? frame.getJointPose(space, base) : null;
    if (!pose?.transform?.position || !pose.transform.orientation) return null;
    const { position: p, orientation: q } = pose.transform;
    if (
      !Number.isFinite(p.x) ||
      !Number.isFinite(p.y) ||
      !Number.isFinite(p.z) ||
      Math.abs(p.x) > 1e6 ||
      Math.abs(p.y) > 1e6 ||
      Math.abs(p.z) > 1e6 ||
      !Number.isFinite(q.x) ||
      !Number.isFinite(q.y) ||
      !Number.isFinite(q.z) ||
      !Number.isFinite(q.w)
    )
      return null;
    out.push(p.x, p.y, p.z, q.x, q.y, q.z, q.w);
  }
  return out;
};
/** Read either the viewer or an individual eye, without asking for the frame again. */
export const poseFromXR = (pose: XRPoseLike | null | undefined): Pose | null => {
  if (!pose?.transform?.position || !pose.transform.orientation) return null;
  const { position: p, orientation: q } = pose.transform;
  if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z) || Math.abs(p.x) > 1e6 || Math.abs(p.y) > 1e6 || Math.abs(p.z) > 1e6) return null;
  return { p: [p.x, p.y, p.z], q: qSafe([q.x, q.y, q.z, q.w]) };
};
export const headFromXR = (frame: XRFrameLike, base: unknown): Pose | null =>
  poseFromXR(frame?.getViewerPose?.(base));
