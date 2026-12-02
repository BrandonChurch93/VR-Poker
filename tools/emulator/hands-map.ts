// How a hand of the script becomes an emulated tracked hand (IWER, Meta Quest 3 profile). Pure:
// no emulator is imported here, so it is tested in node (tests/emulator.hands.test.ts).
//
// The emulator's hand is not driven joint by joint. It has a library of whole-hand poses, a blend of
// one finger toward another pose, a pinch value and a pin that holds the wrist. So a hand of the
// script (a wrist, a pinch, five curls) is mapped to: the wrist pinned at the script's wrist with the
// script's rotation; the pose "open" with each finger blended toward "fist" by its curl; the pinch.
// What comes back out of the emulator is ITS skeleton in that shape, as 25 joints: the tracked-hand
// reader of src/hands then reads the pinch and the curls off those joints as it would off a headset's.
// The emulator is not a headset.
import type { HandInput, Quat, Vec3 } from "../../src/core/world";

export const EMULATED_FINGERS = ["thumb", "index", "middle", "ring", "pinky"] as const;
export type EmulatedFinger = (typeof EMULATED_FINGERS)[number];
export interface EmulatedHand {
  /** The wrist joint's place and rotation, room space (the emulator's GlobalSpace). */
  wrist: Vec3;
  rotation: Quat;
  /** The base pose and the pose each finger is blended toward. */
  pose: "open";
  toward: "fist";
  /** 0 keeps the open finger, 1 the fist's. */
  fingers: Record<EmulatedFinger, number>;
  pinch: number;
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const emulatedHand = (hand: Pick<HandInput, "wrist" | "pinch" | "curl">): EmulatedHand => {
  const pinch = clamp01(hand.pinch);
  const fingers = {} as Record<EmulatedFinger, number>;
  EMULATED_FINGERS.forEach((name, i) => {
    // the pinch itself closes the thumb and the index: their own curl is not added on top of it
    const own = clamp01(hand.curl[i]);
    fingers[name] = (name === "thumb" || name === "index") && pinch > 0 ? own * (1 - pinch) : own;
  });
  return { wrist: [hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]], rotation: [hand.wrist.q[0], hand.wrist.q[1], hand.wrist.q[2], hand.wrist.q[3]], pose: "open", toward: "fist", fingers, pinch };
};
