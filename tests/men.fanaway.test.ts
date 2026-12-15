// THE FAN IN A MAN'S LEFT HOLD NEVER SHOWS ITS FACES TO THE SEAT'S BOX (the table's builder's read of Dec 15,
// 2026, 1:56 PM MT; B723 and B772): `fanHoldOf` turns the frame away about the cards' upright by the least angle
// where the fixed step and turn on the hold would show them, and changes no frame that keeps the angle.
import { describe, expect, it } from "vitest";
import type { Pose, Quat, Vec3 } from "../src/core/world";
import { FAN, fanCardPose } from "../src/scenes/table/cards";
import { qAxis, qMul, qTurn, qUnit } from "../src/scenes/table/kinds";
import { FACE_BACK_DEGREES, FAN_KEPT_BACK_DEGREES, FAN_PIVOT_BELOW_MIDDLE_M, FAN_STEP_RAD, SEAT_HEAD_PLACES, faceToSeat, fanFaceToSeat, fanHoldOf, fanTurnedAway } from "../src/scenes/men/holds";

/** A fan's frame at Vince's side of the table whose faces look `yaw` radians round the upright from the seat's eye place. */
const AT: Vec3 = [0.62, 0.98, -0.2];
const frameAt = (yaw: number, tilt = 0): Pose => {
  const eye = SEAT_HEAD_PLACES[0];
  const toSeat = Math.atan2(eye[0] - AT[0], eye[2] - AT[2]);
  return { p: AT, q: qUnit(qMul(qAxis([0, 1, 0], toSeat + yaw), qAxis([1, 0, 0], tilt))) };
};
const degreesBetween = (a: Quat, b: Quat): number => {
  const dot = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]);
  return (2 * Math.acos(Math.min(1, dot)) * 180) / Math.PI;
};
/** The least angle of the faces of every card of fans of one to five in `fan`, by the table's own `fanCardPose`. */
const cardsLeast = (fan: Pose): number => {
  let least = 180;
  for (let n = 1; n <= 5; n += 1)
    for (let i = 0; i < n; i += 1) {
      const card = fanCardPose(fan, i, n);
      least = Math.min(least, faceToSeat(card.p, qTurn(fan.q, [0, 0, 1])).degrees);
    }
  return least;
};

describe("the fan in a man's hold is turned away from the seat", () => {
  it("counts the table's fan: its step and its pivot", () => {
    expect(FAN_STEP_RAD).toBe(FAN.step);
    expect(FAN_PIVOT_BELOW_MIDDLE_M).toBe(FAN.pivotM);
    expect(FAN_KEPT_BACK_DEGREES).toBeGreaterThan(FACE_BACK_DEGREES);
  });

  it("changes no frame that keeps the angle", () => {
    let read = 0;
    for (let yaw = Math.PI * 0.6; yaw <= Math.PI * 1.4; yaw += 0.05) {
      const fan = frameAt(yaw, 0.1);
      if (fanFaceToSeat(fan) < FAN_KEPT_BACK_DEGREES) continue;
      read += 1;
      const out = fanTurnedAway(fan);
      expect(out.p).toEqual(fan.p);
      expect(out.q).toEqual(fan.q);
    }
    expect(read).toBeGreaterThan(20);
  });

  it("turns a fan that shows its faces by the least angle about its upright, its pivot where it was", () => {
    let read = 0;
    let most = 0;
    for (const tilt of [-0.2, 0, 0.25])
      for (let yaw = -1.4; yaw <= 1.4; yaw += 0.07) {
        const fan = frameAt(yaw, tilt);
        const before = fanFaceToSeat(fan);
        if (before >= FAN_KEPT_BACK_DEGREES) continue;
        read += 1;
        const out = fanTurnedAway(fan);
        expect(out.p).toEqual(fan.p);
        // The upright stays: the turn is about it.
        const up0 = qTurn(fan.q, [0, 1, 0]), up1 = qTurn(out.q, [0, 1, 0]);
        expect(Math.hypot(up1[0] - up0[0], up1[1] - up0[1], up1[2] - up0[2])).toBeLessThan(1e-9);
        // It keeps the angle, and by no more than the search's last halving.
        const after = fanFaceToSeat(out);
        expect(after).toBeGreaterThanOrEqual(FAN_KEPT_BACK_DEGREES);
        expect(after).toBeLessThan(FAN_KEPT_BACK_DEGREES + 0.01);
        // And every card of every fan the table lays in it stands over the tests' bar.
        expect(cardsLeast(out)).toBeGreaterThan(FACE_BACK_DEGREES + 1);
        most = Math.max(most, degreesBetween(fan.q, out.q));
      }
    expect(read).toBeGreaterThan(60);
    console.info(`MEASURED ${read} frames that showed their faces: each turned to ${FAN_KEPT_BACK_DEGREES} degrees; the most turned ${most.toFixed(1)} degrees (a fan set straight at the seat)`);
  });

  it("goes with the hand: a small turn of the frame is a small turn of the fan", () => {
    // Faces from 1.2 rad to 0.25 rad off the line to the seat's eye (all showing), in steps of 0.01 rad.
    let last: Pose | null = null;
    let most = 0;
    for (let yaw = 1.2; yaw >= 0.25; yaw -= 0.01) {
      const out = fanTurnedAway(frameAt(yaw, 0.1));
      if (last) most = Math.max(most, degreesBetween(last.q, out.q));
      last = out;
    }
    expect(most).toBeLessThan(0.2);
    console.info(`MEASURED a frame turned 0.57 degrees a step through 54 degrees of showing: the turned fan's step at the most ${most.toFixed(3)} degrees`);
  });

  it("is in `fanHoldOf`: a hold that would show Vince's or Donnie's fan gives a frame that does not", () => {
    for (const man of ["Vince", "Donnie"] as const) {
      let shown = 0;
      for (let yaw = 0; yaw < Math.PI * 2; yaw += 0.1) {
        const hold = frameAt(yaw, 0.05);
        const fan = fanHoldOf(man, hold);
        expect(fanFaceToSeat(fan)).toBeGreaterThanOrEqual(FAN_KEPT_BACK_DEGREES);
        expect(cardsLeast(fan)).toBeGreaterThan(FACE_BACK_DEGREES + 1);
        expect(fanHoldOf(man, hold)).toEqual(fan);
        shown += 1;
      }
      expect(shown).toBe(63);
    }
  });
});
