// The headset session's logic (kit/05-ARCHITECTURE.md, Modes: `live` is a headset session from "Sit down"
// in a headset; kit/08-BUILD-ORDER.md, Phase 2). Plain numbers and plain objects, no three.js and no WebXR
// types: a test runs all of it with no browser (tests/engine.headset.test.ts). The part that touches the
// browser's WebXR and the renderer is src/capture/headset.ts.
//
// Three things live here:
//   1. the check and the session's features;
//   2. the seat: where the room goes in the headset's own floor space, so that the felt is
//      `seat.eyeAboveTableM` below the player's own eyes at the moment they sit down (config, seat.note),
//      whatever their height and their chair;
//   3. the hands' source: each hand is the headset's tracked hand where it gives 25 joints, else the
//      controller in that hand, else lost for that tick, through trackedHand and controllerHand of src/hands.
//
// Nothing here has been run on a headset. It is proven in the WebXR emulator only (the emulator is not a
// headset): what a real Quest 3 does with it is UNKNOWN.
import type { ShowcaseConfig } from "./config";
import type { HandInput, HandSide, Inputs, InputSource, Pose, Quat, Vec3, World } from "./world";
import { controllerHand } from "../hands/sources/controllers";
import { handsTuning } from "../hands/tuning";
import { poseFromXR, jointsFromXR, trackedHand, type XRFrameLike, type XRHandLike } from "../hands/sources/tracked";
import { commonField } from "./eyes";
import { rigid, stereoSample } from "./stereo";

export const HEADSET_MODE = "immersive-vr";
/**
 * What the session is asked for. The kit names no feature by its WebXR string; these are the two its words
 * need: a floor-level space the seat is placed in ("local-floor": the room keeps its place while the head
 * moves) and the tracked hands (kit/03-METHOD.md, The hands), optional so that a headset with controllers
 * only still gets a session.
 */
export const headsetSessionInit = { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] } as const;
export const HEADSET_SPACE = "local-floor";

interface XRSystemLike {
  isSessionSupported(mode: string): Promise<boolean>;
}
/** True when this browser can start the headset session. Never throws: no WebXR, or a refusal, is false. */
export const canHeadset = async (xr: XRSystemLike | null | undefined): Promise<boolean> => {
  if (!xr || typeof xr.isSessionSupported !== "function") return false;
  try {
    return (await xr.isSessionSupported(HEADSET_MODE)) === true;
  } catch {
    return false;
  }
};

// ---- the seat ----
const rot = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const mul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const conj = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

/** Where the seated player's eyes are in room space: over the seat, `seat.eyeAboveTableM` above the felt. */
export const seatEyes = (c: ShowcaseConfig): Vec3 => [0, c.seat.tableHeightM + c.seat.eyeAboveTableM, c.seat.tableDiameterM / 2 + 0.3];

/**
 * The seat: the pose of the ROOM's origin (the floor under the table's centre, the player looking toward -z)
 * in the headset's floor space, from the player's head in that space at the moment they sit down.
 * The room is turned about the upright axis only, so its floor stays level: the way the head faces, flattened,
 * becomes the way from the seat to Sal. Then it is moved so the head is exactly at the seat's eyes: the felt
 * is `seat.eyeAboveTableM` below the player's own eyes, and the room's floor is wherever that puts it.
 * A head looking straight up or down has no flat facing: the room then keeps the space's own -z.
 */
export const seatFromHead = (head: Pose, c: ShowcaseConfig): Pose => {
  const forward = rot(head.q, [0, 0, -1]);
  const flat = Math.hypot(forward[0], forward[2]);
  // The turn about y that takes the room's -z to the head's flat facing.
  const yaw = flat > 1e-6 ? Math.atan2(-forward[0], -forward[2]) : 0;
  const q: Quat = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  const eyes = rot(q, seatEyes(c));
  return { p: [head.p[0] - eyes[0], head.p[1] - eyes[1], head.p[2] - eyes[2]], q };
};
/** A pose of the headset's floor space, in room space, by a seat. */
export const intoRoom = (seat: Pose, pose: Pose): Pose => {
  const back = conj(seat.q);
  return { p: rot(back, [pose.p[0] - seat.p[0], pose.p[1] - seat.p[1], pose.p[2] - seat.p[2]]), q: mul(back, pose.q) };
};
/** A pose of room space, in the headset's floor space, by a seat (the emulator's script places its hands with it). */
export const outOfRoom = (seat: Pose, pose: Pose): Pose => {
  const p = rot(seat.q, pose.p);
  return { p: [p[0] + seat.p[0], p[1] + seat.p[1], p[2] + seat.p[2]], q: mul(seat.q, pose.q) };
};

// ---- the hands' source ----
/** What the headset gave for one hand in one frame, already in room space. */
export interface HeadsetHand {
  /** The 25 joints of a tracked hand (7 numbers each), or null. */
  joints: readonly number[] | null;
  /** A controller's grip pose, or null. */
  grip: Pose | null;
  trigger: number;
  squeeze: number;
}
export interface HeadsetFrame {
  /** The viewer's pose; null when the headset gave none this frame (the last one is kept). */
  head: Pose | null;
  /** A repaired orientation still gives a display pose, not proof of a watch press. */
  viewerUnavailable?: true;
  /** Session-local count of missed viewers, including callbacks between two ticks. */
  viewerGapSerial?: number;
  /** Session-local breaks in usable tracking, independent of viewer loss. */
  handGapSerial?: Readonly<Record<HandSide, number>>;
  headsetField?: Inputs["headsetField"];
  /** Raw room evidence only. The session must also establish the previous draw. */
  stereo?: ReturnType<typeof stereoSample>;
  left: HeadsetHand;
  right: HeadsetHand;
}
export const noHeadsetHand = (): HeadsetHand => ({ joints: null, grip: null, trigger: 0, squeeze: 0 });

/** One hand of a tick: tracked joints first, else the controller, else lost (the last pose is kept, not tracked). */
export const headsetHand = (side: HandSide, given: HeadsetHand, last: HandInput): HandInput =>
  given.joints && given.joints.length >= 25 * 7 ? trackedHand(side, given.joints, last) : controllerHand(side, { grip: given.grip, trigger: given.trigger, squeeze: given.squeeze }, last);

export interface HeadsetSource extends InputSource {
  /** Which kind of hand each side was on the last tick read. */
  kinds(): Record<HandSide, "tracked" | "controller" | "lost">;
}
/**
 * The headset as a source of a tick's inputs. `read` gives the newest frame the headset has; a tick that falls
 * between two frames gets the same frame again (the engine steps whole ticks, the headset draws at its own rate).
 */
export const headsetSource = (read: (tick: number, world: Readonly<World>) => HeadsetFrame | null, first: Inputs): HeadsetSource => {
  let last = first;
  const kinds: Record<HandSide, "tracked" | "controller" | "lost"> = { left: "lost", right: "lost" };
  const kindOf = (h: HeadsetHand) => (h.joints && h.joints.length >= 25 * 7 ? "tracked" : h.grip ? "controller" : "lost");
  const waitForOpen = { left: false, right: false };
  const sample = (side: HandSide, given: HeadsetHand, world: Readonly<World>) => {
    const previous = last.hands[side];
    const hand = headsetHand(side, given, previous);
    const before = kinds[side];
    kinds[side] = kindOf(given);
    // A closed trigger taking over from joints (or vice versa) is not a fresh
    // press on a held thing. Keep a trigger-only grip in the gap between let-go
    // and work until the new source opens. Never interrupt an ongoing press.
    const { releasePinch, grabPinch } = handsTuning;
    if (!hand.tracked || hand.pinch <= releasePinch || !world.hands?.[side]?.holds) waitForOpen[side] = false;
    else if (before !== "lost" && before !== kinds[side] && previous.pinch < grabPinch) waitForOpen[side] = true;
    if (waitForOpen[side]) hand.pinch = Math.min(hand.pinch, (releasePinch + grabPinch) / 2);
    return hand;
  };
  return {
    // The name is the kind the tick's hands were: the contract has no name for a mix, and the tracked hand wins.
    get name() {
      return kinds.left === "controller" && kinds.right !== "tracked" ? ("controllers" as const) : kinds.right === "controller" && kinds.left !== "tracked" ? ("controllers" as const) : ("tracked" as const);
    },
    kinds: () => ({ ...kinds }),
    at(tick, world) {
      const f = read(tick, world) ?? { head: null, left: noHeadsetHand(), right: noHeadsetHand() };
      const field = f.headsetField ?? last.headsetField;
      last = { tick, head: f.head ?? last.head, stereoView: null, hands: { left: sample("left", f.left, world), right: sample("right", f.right, world) }, presses: [] };
      if (!f.head || f.viewerUnavailable) last.xrViewerGap = true;
      if (field) last.headsetField = field;
      return last;
    },
  };
};

// ---- reading a WebXR frame (no WebXR types are needed to compile; the browser's own objects fit these) ----
interface XRPoseLike {
  transform: { position: { x: number; y: number; z: number }; orientation: { x: number; y: number; z: number; w: number } };
}
export interface XRInputSourceLike {
  handedness: string;
  hand?: XRHandLike | null;
  gripSpace?: unknown;
  gamepad?: { buttons: readonly { value: number }[] } | null;
}
export interface XRHeadsetFrameLike extends XRFrameLike {
  getPose?(space: unknown, base: unknown): XRPoseLike | null | undefined;
}
/** Fresh per-read sidecar for the session only. Never put device objects in a tick. */
export type SourceSelection = Record<HandSide, { joints?: XRInputSourceLike; grip?: XRInputSourceLike }>;
/** One frame of the headset in a space: the head, and for each hand its joints or its controller. */
export const readHeadsetFrame = (frame: XRHeadsetFrameLike, sources: Iterable<XRInputSourceLike>, space: unknown, selection?: SourceSelection): HeadsetFrame => {
  const viewer = frame?.getViewerPose?.(space);
  const observed = viewer && rigid(viewer);
  const head = observed ?? poseFromXR(viewer);
  const out: HeadsetFrame = { head, stereo: stereoSample(viewer), left: noHeadsetHand(), right: noHeadsetHand() };
  if (!observed) out.viewerUnavailable = true;
  const field = head && commonField(head, viewer?.views);
  if (field) out.headsetField = field;
  for (const source of sources) {
    if (source.handedness !== "left" && source.handedness !== "right") continue;
    const hand = out[source.handedness];
    if (source.hand) {
      const joints = jointsFromXR(frame, source.hand, space);
      if (joints) {
        hand.joints = joints;
        if (selection) selection[source.handedness].joints = source;
      }
      // A palm grip can outlive a missing fingertip. It is not an open
      // controller: only a separate source may supply the fallback grip.
      continue;
    }
    const pose = source.gripSpace && frame.getPose ? frame.getPose(source.gripSpace, space) : null;
    if (pose) {
      const { position: p, orientation: q } = pose.transform;
      hand.grip = { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
      // A controller with an unbounded position is lost in controllerHand,
      // not a usable bridge. Keep the original raw sample for that reader.
      if (selection) selection[source.handedness].grip = poseFromXR(pose) ? source : undefined;
      // WebXR's standard gamepad: button 0 is the trigger, button 1 the squeeze.
      hand.trigger = source.gamepad?.buttons[0]?.value ?? 0;
      hand.squeeze = source.gamepad?.buttons[1]?.value ?? 0;
    }
  }
  return out;
};
