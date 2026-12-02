// Controllers: a grip pose, a trigger and a squeeze, read into the Inputs of a tick.
// The trigger is the pinch (thumb and index); the squeeze curls the other three fingers. `holds` is
// left out: the hands system decides what is held from the fingers, as for tracked hands.
import { standIn } from "../../core/parts";
import type { FiveFingers, HandInput, HandSide, Inputs, InputSource, Pose, World } from "../../core/world";
import { clamp01, toRoom } from "../math";

/** From a controller's grip to the wrist of the hand that holds it, in the grip's frame, metres. A stand-in number. */
export const GRIP_TO_WRIST: [number, number, number] = [0, 0.02, 0.07];

export interface ControllerState {
  /** The grip pose (WebXR gripSpace), room space; null when the controller is not tracked. */
  grip: Pose | null;
  trigger: number;
  squeeze: number;
}
export const controllerHand = (_side: HandSide, state: ControllerState, last: HandInput): HandInput => {
  if (!state.grip) return { ...last, tracked: false, joints: null };
  const trigger = clamp01(state.trigger);
  const squeeze = clamp01(state.squeeze);
  const curl: FiveFingers = [0.3 + 0.3 * Math.max(trigger, squeeze), 0.25 + 0.5 * squeeze, 0.3 + 0.65 * squeeze, 0.3 + 0.65 * squeeze, 0.3 + 0.65 * squeeze];
  return { tracked: true, wrist: { p: toRoom(state.grip, GRIP_TO_WRIST), q: state.grip.q }, pinch: trigger, curl, joints: null };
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
      const f = read(tick, world);
      last = { tick, head: f.head, hands: { left: controllerHand("left", f.left, last.hands.left), right: controllerHand("right", f.right, last.hands.right) }, presses: [] };
      return last;
    },
  };
};
