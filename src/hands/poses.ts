// The poses the scripted hands and the mouse hands aim for: where the wrist must be so that the
// grip of a thing closes on it, the pose that holds the fan up to look, the one that turns it to
// the men, the knock, the watch. All of it is a stand-in for the authored poses of the real rig.
import type { ShowcaseConfig } from "../core/config";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../core/world";
import { gripFor, type Grip } from "./grips";
import { add, cross, norm, rot, sub } from "./math";
import type { ThingShape } from "./port";
import { HAND, handPoints, qFacing } from "./skeleton";
import { watchSpots, type WatchItem } from "./watch";
import { handsTuning as T } from "./tuning";

export interface HandPose {
  p: Vec3;
  q: Quat;
  pinch: number;
  curl: FiveFingers;
}
export const CURLS = {
  rest: [0.25, 0.3, 0.32, 0.34, 0.36] as FiveFingers,
  open: [0.05, 0.08, 0.1, 0.1, 0.1] as FiveFingers,
  pinchRest: [0.3, 0.3, 0.9, 0.9, 0.9] as FiveFingers,
  fist: [0.6, 0.9, 0.9, 0.9, 0.9] as FiveFingers,
  knock: [0.5, 0.85, 0.85, 0.85, 0.85] as FiveFingers,
  point: [0.6, 0, 0.85, 0.85, 0.85] as FiveFingers,
  loose: [0.5, 0.7, 0.7, 0.7, 0.7] as FiveFingers,
};
const sideX = (side: HandSide) => (side === "left" ? -1 : 1);
const shoulder = (side: HandSide, c: ShowcaseConfig): Vec3 => [sideX(side) * 0.2, c.seat.tableHeightM + 0.3, c.seat.tableDiameterM / 2 + 0.3];

/** Palm down (or up), fingers from the shoulder toward a point on the table, tipped up by `pitch` radians. */
export const reachTurn = (side: HandSide, c: ShowcaseConfig, target: Vec3, palm: "down" | "up" = "down", pitch = 0.15): Quat => {
  const s = shoulder(side, c);
  const h = norm([target[0] - s[0], 0, target[2] - s[2]]);
  return qFacing([h[0] * Math.cos(pitch), Math.sin(pitch), h[2] * Math.cos(pitch)], [0, palm === "down" ? -1 : 1, 0]);
};
/**
 * The palm to a thing's side and the thumb up (grip.reach "side"): fingers level, from the shoulder toward a point on
 * the table, so a thing that stands lies across the palm and keeps standing in the hand.
 */
export const sideTurn = (side: HandSide, c: ShowcaseConfig, target: Vec3): Quat => {
  const s = shoulder(side, c);
  const h = norm([target[0] - s[0], 0, target[2] - s[2]]);
  // the palm faces across the body: up x fingers for the right hand, fingers x up for the left
  const palm: Vec3 = side === "right" ? [h[2], 0, -h[0]] : [-h[2], 0, h[0]];
  return qFacing(h, palm);
};
/** The turn a grip reaches and carries with. */
const turnFor = (grip: Grip, side: HandSide, c: ShowcaseConfig, target: Vec3, palm: "down" | "up" = "down"): Quat =>
  grip.reach === "side" ? sideTurn(side, c, target) : reachTurn(side, c, target, palm);
/** The wrist place that puts a point of the hand's frame on a point of the room. */
export const wristFor = (q: Quat, local: Vec3, room: Vec3): Vec3 => sub(room, rot(q, local));

/** Hands at rest on the player's side, a little above the felt. */
export const restPose = (side: HandSide, c: ShowcaseConfig): HandPose => ({
  p: [sideX(side) * 0.14, c.seat.tableHeightM + 0.085, 0.52],
  q: reachTurn(side, c, [sideX(side) * 0.12, 0, 0], "down", 0.1),
  pinch: 0,
  curl: CURLS.rest,
});
/** The closed fingers a grip is taken with (what a tracked hand would really do). */
export const closedFor = (grip: Grip): { pinch: number; curl: FiveFingers } => (grip.name === "pinch" ? { pinch: 1, curl: CURLS.pinchRest } : { pinch: 0, curl: CURLS.fist });

/** The wrist that takes a thing where it is. */
export const graspPose = (side: HandSide, c: ShowcaseConfig, shape: ThingShape, q?: Quat): HandPose => {
  const grip = gripFor(side, shape);
  const turn = q ?? turnFor(grip, side, c, shape.p);
  return { p: wristFor(turn, grip.thingInHand.p, shape.p), q: turn, pinch: 0, curl: CURLS.open };
};
/** The wrist that has a held thing's centre at `at`, the palm down or up. */
export const carryPose = (side: HandSide, c: ShowcaseConfig, shape: ThingShape, at: Vec3, palm: "down" | "up" = "down"): HandPose => {
  const grip = gripFor(side, shape);
  const q = turnFor(grip, side, c, at, palm);
  return { p: wristFor(q, grip.thingInHand.p, at), q, ...closedFor(grip) };
};
/** The fan (or ranking card) held up to look: fingers up, the palm (and the faces) to the player's eyes. */
export const lookPose = (side: HandSide, c: ShowcaseConfig, grip: Grip, eyes: Vec3, kind?: string): HandPose => {
  if (kind === "ranking_card") {
    // B397 (a): Held lower under the overhead lamp cone and tilted 47 deg upward so the card face
    // catches the overhead lamp directly (~10 deg off square to the eye, 0 self-light).
    const p: Vec3 = [sideX(side) * 0.06, c.seat.tableHeightM + 0.1, 0.39];
    const tilt = (47 * Math.PI) / 180;
    const toEyeHoriz = norm([eyes[0] - p[0], 0, eyes[2] - p[2]]);
    const palm: Vec3 = norm([toEyeHoriz[0] * Math.cos(tilt), Math.sin(tilt), toEyeHoriz[2] * Math.cos(tilt)]);
    const fingers: Vec3 = norm([-toEyeHoriz[0] * Math.sin(tilt), Math.cos(tilt), -toEyeHoriz[2] * Math.sin(tilt)]);
    return { p, q: qFacing(fingers, palm), ...closedFor(grip) };
  }
  const p: Vec3 = [sideX(side) * 0.1, c.seat.tableHeightM + 0.17, 0.44];
  return { p, q: qFacing([0, 1, 0], norm([eyes[0] - p[0], 0.25 * (eyes[1] - p[1]), eyes[2] - p[2]])), ...closedFor(grip) };
};
/** The fan turned to face the men. */
export const showPose = (side: HandSide, c: ShowcaseConfig, grip: Grip): HandPose => {
  const p: Vec3 = [sideX(side) * 0.1, c.seat.tableHeightM + 0.19, 0.4];
  return { p, q: qFacing([0, 1, 0], [0, 0, -1]), ...closedFor(grip) };
};
/** How far below the wrist the lowest knuckle or fingertip of a pose is, with the skin. */
export const lowestBelowWrist = (side: HandSide, q: Quat, pinch: number, curl: FiveFingers): number => {
  const pts = handPoints(side, { p: [0, 0, 0], q }, pinch, curl);
  return -Math.min(...pts.tips.slice(1).map((p) => p[1]), ...pts.knuckles.map((p) => p[1])) + HAND.tipRadius;
};
/** A fist over a spot of the felt, its knuckles `above` metres over it (negative: struck into it). */
export const knockPose = (side: HandSide, c: ShowcaseConfig, at: Vec3, above: number): HandPose => {
  const q = reachTurn(side, c, at, "down", 0);
  const drop = lowestBelowWrist(side, q, 0, CURLS.knock);
  const pts = handPoints(side, { p: [0, 0, 0], q }, 0, CURLS.knock);
  const k = pts.knuckles[1];
  return { p: [at[0] - k[0], c.seat.tableHeightM + above + drop, at[2] - k[2]], q, pinch: 0, curl: CURLS.knock };
};
/** The left wrist raised to the reading pose (~28–30 cm from the eyes, inside the lamp cone), tilted 12 deg toward the overhead lamp (within 15 deg of square to the eye; B436 3), level with the room, clear of every man's head and the player's head. */
export const watchPose = (_c: ShowcaseConfig, eyes: Vec3): HandPose => {
  const p: Vec3 = [eyes[0] - 0.08, eyes[1] - 0.165, eyes[2] - 0.34];
  const toEyes = norm(sub(eyes, p));
  const upPerp = norm([0 - toEyes[0] * toEyes[1], 1 - toEyes[1] * toEyes[1], 0 - toEyes[2] * toEyes[1]]);
  const tilt = (12 * Math.PI) / 180;
  const cTilt = Math.cos(tilt);
  const sTilt = Math.sin(tilt);
  const faceNormal = norm([
    toEyes[0] * cTilt + upPerp[0] * sTilt,
    toEyes[1] * cTilt + upPerp[1] * sTilt,
    toEyes[2] * cTilt + upPerp[2] * sTilt,
  ]);
  const rawRight = cross([0, 1, 0], faceNormal);
  const right = Math.hypot(rawRight[0], rawRight[1], rawRight[2]) > 1e-6 ? norm(rawRight) : ([1, 0, 0] as Vec3);
  return { p, q: qFacing(right, [-faceNormal[0], -faceNormal[1], -faceNormal[2]]), pinch: 0, curl: CURLS.loose };
};
/** The right hand pointing, its index tip `off` metres above a spot of the watch (in the left wrist's frame). `ready`: drawn back to the player's side first. */
export const pressPose = (c: ShowcaseConfig, leftWrist: Pose, item: WatchItem, off: number, ready = false): HandPose => {
  const spot = watchSpots(c)[item].at;
  const target = add(leftWrist.p, rot(leftWrist.q, [spot[0], spot[1] + 0.01 + off, spot[2]]));
  const back = rot(leftWrist.q, [0, 1, 0]);
  const along = rot(leftWrist.q, [0, 0, -1]);
  // The finger comes onto the back of the wrist from the side of the eyes; the curled fingers hang on the
  // player's side of the watch, clear of the left hand's own fingers.
  const fingers = norm(add([-0.15, 0, 0], [-back[0], -back[1], -back[2]]));
  const hang = cross(along, back);
  const q = qFacing(fingers, hang[1] < 0 ? hang : [-hang[0], -hang[1], -hang[2]]);
  const tip = handPoints("right", { p: [0, 0, 0], q }, 0, CURLS.point).tips[1];
  const p = sub(target, tip);
  return { p: ready ? add(p, [0.22, -0.05, -0.1]) : p, q, pinch: 0, curl: CURLS.point };
};
