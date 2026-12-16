// The mapping from a hand of the script to an emulated controller (tools/emulator/controllers-map.ts), for
// "a scripted hand plays a whole hand with tracked-hand input and again with controllers" (kit/09-QA-GAUNTLET.md,
// row 14). The run itself needs a browser: node tools/emulator/hands-play.mjs --input controller.
// The emulator is not a headset.
import { describe, expect, it } from "vitest";
import { emulatedController, gripOffset, setForGrip, SQUEEZE_CURL } from "../tools/emulator/controllers-map";
import { controllerHand } from "../src/hands/sources/controllers";
import { qMul, rot, add, dist, qAngle } from "../src/hands/math";
import type { HandInput, Pose } from "../src/core/world";

const hand = (pinch: number, curl: HandInput["curl"], q: Pose["q"] = [0.3535534, -0.3535534, 0.1464466, 0.8535534]): Pick<HandInput, "wrist" | "pinch" | "curl"> => ({ wrist: { p: [0.14, 0.9, 0.42], q }, pinch, curl });
// An angle between two rotations is read through an arc cosine: near no turn it holds about 5e-4 rad of rounding.
const TURN = 2e-3;
const last: HandInput = { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null };

describe("a hand of the script as an emulated controller", () => {
  it("holds the grip so that the game's own controller reader puts the wrist where the script has it", () => {
    for (const q of [[0, 0, 0, 1], [0, 0.6, 0, 0.8], [0.3535534, -0.3535534, 0.1464466, 0.8535534]] as Pose["q"][]) {
      const asked = hand(0.4, [0.3, 0.3, 0.6, 0.6, 0.6], q);
      const c = emulatedController(asked);
      const read = controllerHand("right", c, last);
      expect(read.tracked).toBe(true);
      expect(dist(read.wrist.p, asked.wrist.p)).toBeLessThan(1e-9);
      expect(qAngle(read.wrist.q, asked.wrist.q)).toBeLessThan(TURN);
      expect(read.pinch).toBe(0.4);
    }
  });
  it("squeezes by the mean curl of the last three fingers, inside 0 to 1", () => {
    expect(emulatedController(hand(0, [0, 0, 0.3, 0.3, 0.3])).squeeze).toBe(0);
    expect(emulatedController(hand(0, [0, 0, 0.95, 0.95, 0.95])).squeeze).toBeCloseTo(1, 9);
    expect(emulatedController(hand(0, [0, 0, 0.3, 0.625, 0.95])).squeeze).toBeCloseTo(0.5, 9);
    expect(emulatedController(hand(1.4, [0, 0, 2, 2, 2])).squeeze).toBe(1);
    expect(emulatedController(hand(1.4, [0, 0, 2, 2, 2])).trigger).toBe(1);
    expect(emulatedController(hand(-1, [0, 0, -1, -1, -1])).squeeze).toBe(0);
    expect(emulatedController(hand(-1, [0, 0, -1, -1, -1])).trigger).toBe(0);
    // the squeeze gives the last three fingers their curl back through the game's reader
    const back = controllerHand("right", emulatedController(hand(0, [0.2, 0.2, 0.7, 0.7, 0.7])), last);
    expect(back.curl[2]).toBeCloseTo(0.7, 9);
    expect(SQUEEZE_CURL).toEqual({ rest: 0.3, full: 0.65 });
  });
  it("cannot say an index held out beside curled fingers: a controller's index follows its squeeze", () => {
    const point = hand(0, [0.6, 0, 0.85, 0.85, 0.85]);
    const read = controllerHand("right", emulatedController(point), last);
    expect(read.curl[1]).toBeGreaterThan(0.6); // asked 0: the loss the run measures
  });
  it("finds the pose to set so that the device's grip lands where it is asked", () => {
    const offset: Pose = { p: [0.004, -0.016, 0.05], q: [-0.3420201, 0, 0, 0.9396926] };
    const deviceGrip = (set: Pose): Pose => ({ p: add(set.p, rot(set.q, offset.p)), q: qMul(set.q, offset.q) });
    const measured = gripOffset({ p: [0.25, 1, -0.35], q: [0, 0, 0, 1] }, deviceGrip({ p: [0.25, 1, -0.35], q: [0, 0, 0, 1] }));
    expect(dist(measured.p, offset.p)).toBeLessThan(1e-9);
    expect(qAngle(measured.q, offset.q)).toBeLessThan(TURN);
    const grip: Pose = { p: [0.14, 0.9, 0.42], q: [0.3535534, -0.3535534, 0.1464466, 0.8535534] };
    const landed = deviceGrip(setForGrip(grip, measured));
    expect(dist(landed.p, grip.p)).toBeLessThan(1e-9);
    expect(qAngle(landed.q, grip.q)).toBeLessThan(TURN);
  });
});
