// THE WATCH'S SEAT: the one named place of the watch on the left arm (ruling B561, 3).
//
// One watch only. The watch the player reads is the page's (src/ui: watch3d.ts on the film tier, the lit batch of
// words3d.ts on the rough tier). The hands' file keeps the strap, and its own case and face are not drawn while the
// page's watch is (built.ts, clay-pose.ts showClayWatch). Whoever draws a watch on the wrist reads its place HERE, by
// name, and holds no number of its own:
//
//   const seat = watchSeat(watchWrist(world));   // a pose in the room
//   // seat.p: the middle of the strap's outer face on the back of the arm, under the watch's middle
//   // seat.q: the sleeve's frame there: +y out of the back of the arm, -z toward the fingers, +z up the arm
//
// The seat rides the SLEEVE'S bone (the forearm of clay-pose.ts), not the hand's: the strap, the cuff and its button
// stand at the wrist's bend to the hand (sleeve.ts, sleeveAim), so a place given in the wrist's own frame is off the
// strap by that bend (5.3 mm at the dial with the watch raised, measured Dec 5, 2026). tests/hands.one-watch.test.ts
// holds WATCH_SEAT to the built files of both tiers, and watchSeat() to where the posed file's own face stands.
import { config, type ShowcaseConfig } from "../core/config";
import type { Pose, Vec3, World } from "../core/world";
import { add, qMul, rot } from "./math";
import { CUFF, sleeveAim, shoulderOf, xrArmPose, type ArmPose } from "./sleeve";

export const WATCH_SEAT = {
  /** The bone the seat rides (clay-pose.ts): the sleeve's, which stands where the wrist is and turns by the wrist's bend. */
  rides: "forearm",
  /**
   * The seat in that bone's frame, metres: the middle of the strap's outer face on the back of the arm. A case's back
   * lies here. +y out of the back of the arm, +z up the arm (12.5 mm behind the wrist, under the cuff's rim at rest).
   */
  atM: [0, 0.0205, 0.0125] as Vec3,
  /** The hands' own watch, as its file is built (pipeline/blender/hands/build_hands.py, build_wristwatch), mm. */
  caseDiameterMm: 31.6,
  /** Across the four lugs, along the strap. */
  acrossLugsMm: 41.6,
  /** The face's diameter, and how far its face stands off the seat. */
  dialDiameterMm: 27.2,
  dialAboveSeatMm: 2.1,
  /** The bezel's top off the seat: nothing of the hands' case stands higher. */
  topAboveSeatMm: 3.0,
  /** The strap: its width along the arm and its thickness. Its middle line runs through the seat. */
  strapWidthMm: 17.5,
  strapThickMm: 3.0,
} as const;

/** The strap follows the presented XR forearm, including a wrist still catching up. */
export const watchWrist = (world: Readonly<World>, c: ShowcaseConfig = config): ArmPose => {
  const { left, more } = world.hands;
  return xrArmPose(world, more?.bodyWithHead && more.left?.shown ? more.left.shown : left.wrist, c);
};

/** The seat's pose in the room for the left wrist's pose: where the strap's back is and how it is turned, on this frame. */
export const watchSeat = (wrist: Pose, c: ShowcaseConfig = config): Pose => {
  const arm = sleeveAim("left", wrist, c);
  const inHand = add(arm.p, rot(arm.q, WATCH_SEAT.atM));
  return { p: add(wrist.p, rot(wrist.q, inHand)), q: qMul(wrist.q, arm.q) };
};

/**
 * How far the cuff's band has ridden back up the left forearm for this wrist's pose, metres (sleeve.ts, CUFF): 0
 * unless the watch's face is turned to the viewer and brought near them, CUFF.rideM with it full to them (the
 * reading pose). It is read off the pose alone, so a still is the same picture however its tick was reached.
 * `forearm`: the sleeve's line when the caller has it already.
 */
export const cuffRide = (wrist: ArmPose, c: ShowcaseConfig = config, forearm?: Pose): number => {
  const arm = forearm ?? sleeveAim("left", wrist, c);
  const at = add(wrist.p, rot(wrist.q, add(arm.p, rot(arm.q, WATCH_SEAT.atM))));
  const out = rot(wrist.q, rot(arm.q, [0, 1, 0]));
  // The presented arm already carries headLean relative to the seated eyes.
  // Use the same viewer for the cuff; desktop and unmarked poses stay seated.
  const seated: Vec3 = [0, c.seat.eyeHeightM, shoulderOf("left", c)[2]];
  const lean = wrist.lean;
  const eyes = wrist.withHead === true && lean?.length === 3 && lean.every(Number.isFinite) ? add(seated, lean) : seated;
  const to: Vec3 = [eyes[0] - at[0], eyes[1] - at[1], eyes[2] - at[2]];
  const far = Math.hypot(to[0], to[1], to[2]);
  if (!(far > 1e-6)) return 0;
  const facing = (out[0] * to[0] + out[1] * to[1] + out[2] * to[2]) / far;
  const step = (k: number): number => {
    const x = Math.max(0, Math.min(1, k));
    return x * x * (3 - 2 * x);
  };
  return CUFF.rideM * step((facing - CUFF.facing[0]) / (CUFF.facing[1] - CUFF.facing[0])) * step((CUFF.nearM[0] - far) / (CUFF.nearM[0] - CUFF.nearM[1]));
};

/**
 * The watch's own button, which a fingertip presses: the middle of the watch's top (the glass over the face,
 * WATCH_SEAT.topAboveSeatMm off the seat, 0.9 mm over the face's middle), in the LEFT WRIST'S OWN frame for that
 * wrist's pose, and the way out of the face there. It follows the seat: with no wrist given the sleeve is taken as
 * straight. (Ruling B575, 3. It stood at [0, 0.022, 0.035] of the wrist's frame, 22.5 mm up the arm from the watch.)
 */
export const watchButton = (wrist?: Pose, c: ShowcaseConfig = config): { at: Vec3; out: Vec3 } => {
  const top: Vec3 = [WATCH_SEAT.atM[0], WATCH_SEAT.atM[1] + WATCH_SEAT.topAboveSeatMm / 1000, WATCH_SEAT.atM[2]];
  if (!wrist) return { at: top, out: [0, 1, 0] };
  const arm = sleeveAim("left", wrist, c);
  return { at: add(arm.p, rot(arm.q, top)), out: rot(arm.q, [0, 1, 0]) };
};

/**
 * Is the page's watch drawn on this frame? While the watch is up or the help is open (src/ui/watch3d.ts,
 * src/ui/words3d.ts; the words' builder, Dec 5, 2026: "drawn ONLY while world.ui.watchUp || world.ui.helpOpen, and
 * will stay gated on that"). The hands' own case and face are drawn exactly when this is false.
 */
export const pageWatchDrawn = (world: Readonly<World>): boolean => !!(world.ui?.watchUp || world.ui?.helpOpen);
