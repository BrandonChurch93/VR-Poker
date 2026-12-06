// THE WATCH'S OWN BUTTON STANDS ON THE WATCH (ruling B575, 3).
//
// What a fingertip presses to open the help is the middle of the watch's top at the watch's one named place
// (src/hands/watch-seat.ts), following the seat's pose as the wrist bends. Until Dec 5, 2026 it was a number of its own
// in the wrist's frame, [0, 0.022, 0.035]: 22.5 mm up the arm from the watch, under the cuff.
//   - the button is within 3 mm of the middle of the watch's face at the seat, at every wrist pose;
//   - the pressing hand's pose puts the fingertip's pad on the watch's top, and no ball of the pressing hand is inside
//     any ball of the left hand (the hands' own hand-against-hand measure, src/hands/bench.ts clearances, with the
//     palm's ball beside it): 0.0 mm;
//   - the game hears that fingertip as the watch's button, and hears nothing at the old place.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Pose, Vec3 } from "../src/core/world";
import { add, dist, qMul, qAxis, rot, sub } from "../src/hands/math";
import { CURLS, pressPose, restPose, watchPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { handsTuning as T } from "../src/hands/tuning";
import { touchedSpot, watchSpots } from "../src/hands/watch";
import { WATCH_SEAT, watchButton, watchSeat } from "../src/hands/watch-seat";

const mm = (m: number): number => m * 1000;
const toRoom = (wrist: Pose, local: Vec3): Vec3 => add(wrist.p, rot(wrist.q, local));
const toLocal = (wrist: Pose, p: Vec3): Vec3 => rot([-wrist.q[0], -wrist.q[1], -wrist.q[2], wrist.q[3]], sub(p, wrist.p));
/** The middle of the watch's face in the room: the seat, and the face's height off it along the seat's own way out. */
const faceMiddle = (wrist: Pose): Vec3 => {
  const seat = watchSeat(wrist);
  return add(seat.p, rot(seat.q, [0, WATCH_SEAT.dialAboveSeatMm / 1000, 0]));
};

const eyesAt = (h: number): Vec3 => [0, h, config.seat.tableDiameterM / 2 + 0.3];
/** Left wrists the watch is read at (the game's own raised pose for three eye heights) and others the arm can stand at. */
const RAISED: Record<string, Pose> = {
  "the watch raised, eyes at 1.10 m": watchPose(config, eyesAt(1.1)),
  "the watch raised, eyes at 1.20 m": watchPose(config, eyesAt(1.2)),
  "the watch raised, eyes at 1.32 m": watchPose(config, eyesAt(1.32)),
};
const OTHERS: Record<string, Pose> = { "at rest": restPose("left", config) };
{
  // a fixed spread of wrists about the seat: turned about each axis in steps, at three places
  const base = watchPose(config, eyesAt(1.2));
  let n = 0;
  for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]) {
    for (const turn of [-0.9, -0.45, 0.45, 0.9]) {
      const p: Vec3 = [base.p[0] + 0.05 * ((n % 3) - 1), base.p[1] - 0.04 * (n % 4), base.p[2] - 0.03 * (n % 2)];
      OTHERS[`turned ${turn} rad about ${axis.join("")} (${n})`] = { p, q: qMul(qAxis(axis, turn), base.q) };
      n++;
    }
  }
}
const ALL = { ...RAISED, ...OTHERS };

describe("the watch's button stands on the watch's face", () => {
  it("at every wrist pose it is within 3 mm of the middle of the face at the seat", () => {
    let worst = 0;
    for (const [name, wrist] of Object.entries(ALL)) {
      const button = toRoom(wrist, watchSpots(config, wrist).watch.at);
      const far = mm(dist(button, faceMiddle(wrist)));
      worst = Math.max(worst, far);
      expect(far, `${name}: the button from the face's middle, mm`).toBeLessThanOrEqual(3);
    }
    expect(worst, "it is the glass over the face, not the face itself").toBeGreaterThan(0.5);
  });

  it("it follows the seat: the same place on the sleeve's bone, whatever the bend", () => {
    for (const [name, wrist] of Object.entries(ALL)) {
      const seat = watchSeat(wrist);
      const button = toRoom(wrist, watchButton(wrist).at);
      const onSeat = rot([-seat.q[0], -seat.q[1], -seat.q[2], seat.q[3]], sub(button, seat.p));
      expect(mm(Math.hypot(onSeat[0], onSeat[2])), `${name}: off the seat's middle line, mm`).toBeLessThan(0.01);
      expect(mm(onSeat[1]), `${name}: above the seat, mm`).toBeCloseTo(WATCH_SEAT.topAboveSeatMm, 2);
      const out = rot(wrist.q, watchButton(wrist).out);
      const seatOut = rot(seat.q, [0, 1, 0]);
      expect(dist(out, seatOut), `${name}: the way out of the face`).toBeLessThan(1e-6);
    }
  });

  it("the tuning holds no number of its own: it is the seat's with the sleeve straight", () => {
    expect(T.watchButton).toEqual([WATCH_SEAT.atM[0], WATCH_SEAT.atM[1] + WATCH_SEAT.topAboveSeatMm / 1000, WATCH_SEAT.atM[2]]);
    expect(watchSpots(config).watch.at).toEqual([...T.watchButton]);
  });
});

describe("the finger that presses the button", () => {
  const leftBalls = (wrist: Pose): { c: Vec3; r: number; what: string }[] => {
    const pts = handPoints("left", wrist, 0, CURLS.loose);
    return [
      { c: pts.wrist, r: HAND.wristRadius, what: "wrist" },
      { c: toRoom(wrist, HAND.palmCollider), r: HAND.palmRadius, what: "palm" },
      ...pts.tips.map((c, i) => ({ c, r: HAND.tipRadius, what: `tip ${i}` })),
      ...pts.knuckles.map((c, i) => ({ c, r: HAND.knuckleRadius, what: `knuckle ${i}` })),
    ];
  };
  const rightBalls = (pose: { p: Vec3; q: Pose["q"]; pinch: number; curl: typeof CURLS.point }): { c: Vec3; r: number; what: string }[] => {
    const pts = handPoints("right", { p: pose.p, q: pose.q }, pose.pinch, pose.curl);
    return [
      { c: pts.wrist, r: HAND.wristRadius, what: "wrist" },
      ...pts.tips.map((c, i) => ({ c, r: HAND.tipRadius, what: `tip ${i}` })),
      ...pts.knuckles.map((c, i) => ({ c, r: HAND.knuckleRadius, what: `knuckle ${i}` })),
    ];
  };

  for (const [name, wrist] of Object.entries(RAISED)) {
    it(`${name}: its pad lies on the watch's top, 0 to 1 mm off, square over the button`, () => {
      const press = pressPose(config, wrist, "watch", 0);
      const tip = handPoints("right", { p: press.p, q: press.q }, press.pinch, press.curl).tips[1]!;
      const button = toRoom(wrist, watchButton(wrist).at);
      const gap = mm(dist(tip, button) - HAND.tipRadius);
      expect(gap, "the pad off the watch's top, mm").toBeGreaterThanOrEqual(0);
      expect(gap, "the pad off the watch's top, mm").toBeLessThanOrEqual(1);
      const out = rot(wrist.q, watchButton(wrist).out);
      const up = sub(tip, button);
      const side = Math.hypot(...sub(up, [out[0] * (up[0] * out[0] + up[1] * out[1] + up[2] * out[2]), out[1] * (up[0] * out[0] + up[1] * out[1] + up[2] * out[2]), out[2] * (up[0] * out[0] + up[1] * out[1] + up[2] * out[2])]));
      expect(mm(side), "the fingertip to the side of the button's own way out, mm").toBeLessThan(0.01);
    });

    it(`${name}: no ball of the pressing hand is inside a ball of the left hand (0.0 mm)`, () => {
      const press = pressPose(config, wrist, "watch", 0);
      let least = Infinity;
      let where = "";
      for (const a of leftBalls(wrist)) {
        for (const b of rightBalls(press)) {
          const gap = dist(a.c, b.c) - a.r - b.r;
          if (gap < least) {
            least = gap;
            where = `left ${a.what} against right ${b.what}`;
          }
        }
      }
      expect(mm(least), `the least gap, mm (${where})`).toBeGreaterThanOrEqual(0);
    });

    it(`${name}: the game hears it as the watch's button, with the help open or shut`, () => {
      const press = pressPose(config, wrist, "watch", 0);
      const tip = handPoints("right", { p: press.p, q: press.q }, press.pinch, press.curl).tips[1]!;
      expect(touchedSpot(config, toLocal(wrist, tip), false, wrist)).toBe("watch");
      expect(touchedSpot(config, toLocal(wrist, tip), true, wrist)).toBe("watch");
    });

    it(`${name}: a fingertip on the old place, 22.5 mm up the arm under the cuff, presses nothing`, () => {
      const old: Vec3 = [0, 0.022 + 0.01, 0.035];
      expect(mm(dist(toRoom(wrist, old), toRoom(wrist, watchButton(wrist).at)))).toBeGreaterThan(mm(T.watchTouchM));
      expect(touchedSpot(config, old, false, wrist)).toBeNull();
    });
  }
});
