// Controllers: a grip pose, a trigger and a squeeze, read into the Inputs of a tick.
// The trigger is the pinch (thumb and index); the squeeze curls the other three fingers. `holds` is
// left out: the hands system decides what is held from the fingers, as for tracked hands.
import { standIn } from "../../core/parts";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, Vec3, World } from "../../core/world";
import { clamp01, qSafe, toRoom } from "../math";

const MAX_VALID_TICK = 1e9;
const finiteBounded3 = (v: Vec3 | undefined): v is Vec3 =>
  Array.isArray(v) &&
  Number.isFinite(v[0]) &&
  Number.isFinite(v[1]) &&
  Number.isFinite(v[2]) &&
  Math.abs(v[0]) <= 1e6 &&
  Math.abs(v[1]) <= 1e6 &&
  Math.abs(v[2]) <= 1e6;

/** From a controller's grip to the wrist of the hand that holds it, in the grip's frame, metres. A stand-in number. */
export const GRIP_TO_WRIST: [number, number, number] = [0, 0.02, 0.07];

export interface ControllerState {
  /** The grip pose (WebXR gripSpace), room space; null when the controller is not tracked. */
  grip: Pose | null;
  trigger: number;
  squeeze: number;
}
export const controllerHand = (_side: HandSide, state: ControllerState, last: HandInput): HandInput => {
  if (!state?.grip || !finiteBounded3(state.grip.p)) return { tracked: false, wrist: last.wrist, pinch: last.pinch, curl: last.curl, joints: null };
  const q = qSafe(state.grip.q);
  const trigger = clamp01(state.trigger);
  const squeeze = clamp01(state.squeeze);
  const curl: FiveFingers = [0.3 + 0.3 * Math.max(trigger, squeeze), 0.25 + 0.5 * squeeze, 0.3 + 0.65 * squeeze, 0.3 + 0.65 * squeeze, 0.3 + 0.65 * squeeze];
  return { tracked: true, wrist: { p: toRoom({ p: state.grip.p, q }, GRIP_TO_WRIST), q }, pinch: trigger, curl, joints: null };
};
export interface ControllersFrame {
  head: Pose;
  left: ControllerState;
  right: ControllerState;
}
export const controllerHands = (read: (tick: number, world: Readonly<World>) => ControllersFrame, first: Inputs): InputSource => {
  standIn("hands.controllers");
  let last = first;
  return {
    name: "controllers",
    at(tick, world) {
      const safeTick = Number.isFinite(tick) && tick >= 0 && tick <= MAX_VALID_TICK ? tick : last.tick;
      const f = read(safeTick, world);
      const head: Pose = f?.head && finiteBounded3(f.head.p) ? { p: [f.head.p[0], f.head.p[1], f.head.p[2]], q: qSafe(f.head.q) } : last.head;
      last = { tick: safeTick, head, hands: { left: controllerHand("left", f.left, last.hands.left), right: controllerHand("right", f.right, last.hands.right) }, presses: [] };
      return last;
    },
  };
};
