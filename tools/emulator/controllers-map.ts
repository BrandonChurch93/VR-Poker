// How a hand of the script becomes an emulated CONTROLLER (IWER, Meta Quest 3 profile: Touch Plus). Pure:
// no emulator is imported here, so it is tested in node (tests/emulator.controllers.test.ts).
//
// The game reads a controller as a grip pose, a trigger and a squeeze (src/hands/sources/controllers.ts):
// the wrist sits GRIP_TO_WRIST off the grip, the trigger is the pinch, the squeeze curls the last three
// fingers. So a hand of the script (a wrist, a pinch, five curls) is mapped back: the grip that puts the
// wrist where the script has it, the trigger at the pinch, the squeeze that gives the mean curl of the last
// three fingers. What a controller cannot say (an index held out straight beside curled fingers, a thumb of
// its own) is lost here, as it is in a headset with controllers: that loss is what the run measures.
// The emulator is not a headset.
import type { HandInput, Pose } from "../../src/core/world";
import { clamp01, qConj, qMul, qNorm, rot, sub } from "../../src/hands/math";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";

export interface EmulatedController {
  /** The grip pose (WebXR gripSpace), room space. */
  grip: Pose;
  trigger: number;
  squeeze: number;
}
/** The curl the game gives the last three fingers at no squeeze and how much a full squeeze adds (src/hands/sources/controllers.ts). */
export const SQUEEZE_CURL = { rest: 0.3, full: 0.65 } as const;

export const emulatedController = (hand: Pick<HandInput, "wrist" | "pinch" | "curl">): EmulatedController => {
  const q = qNorm([hand.wrist.q[0], hand.wrist.q[1], hand.wrist.q[2], hand.wrist.q[3]]);
  const lastThree = (hand.curl[2] + hand.curl[3] + hand.curl[4]) / 3;
  return { grip: { p: sub(hand.wrist.p, rot(q, GRIP_TO_WRIST)), q }, trigger: clamp01(hand.pinch), squeeze: clamp01((lastThree - SQUEEZE_CURL.rest) / SQUEEZE_CURL.full) };
};

/**
 * The emulator sets a controller by the origin of its pointing ray, not by its grip (tools/emulator/README.md,
 * finding 9). `gripOffset` is the grip as seen from the pose that was set, measured once from one frame.
 */
export const gripOffset = (set: Pose, grip: Pose): Pose => ({ p: rot(qConj(set.q), sub(grip.p, set.p)), q: qNorm(qMul(qConj(set.q), grip.q)) });
/** The pose to set on the device so that its grip lands at `grip`. */
export const setForGrip = (grip: Pose, offset: Pose): Pose => {
  const q = qNorm(qMul(grip.q, qConj(offset.q)));
  return { p: sub(grip.p, rot(q, offset.p)), q };
};
