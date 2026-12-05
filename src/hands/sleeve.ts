// THE SLEEVE'S LINE. A clay hand's sleeve is cloth round a forearm the game does not draw: it starts in the cuff at
// the wrist and ends SLEEVE.endM up the arm in a flat cap. Left to run straight on from the hand, that cap comes into
// the player's view whenever he reaches across the table (ruling B417, 2a: "the right sleeve ends in a closed stump
// inside the frame"). Here the sleeve is aimed from the wrist at the place the player's elbow is (by his seat; lifted
// out to the side when he reads his watch: elbowFor), so its end lies outside his view at rest, holding, at the
// farthest knock and with the watch raised (tests/hands.sleeve-end.test.ts).
// No three.js: plain numbers, the hand's own frame (wrist 0, fingers at minus z, the arm at plus z).
import { config, type ShowcaseConfig } from "../core/config";
import type { HandSide, Pose, Quat, Vec3 } from "../core/world";
import { cross, dot, len, norm, qAxis, qConj, rot, sub } from "./math";

export const SLEEVE = {
  /** From the wrist to the sleeve's end cap, metres (pipeline/blender/hands/build_hands.py, SLEEVE_FAR_END_M). */
  endM: 0.52,
  /** The end cap's half width and half depth with its folds, metres (the same file's last ring). */
  endHalfWideM: 0.064,
  endHalfDeepM: 0.05,
  /** The most the wrist is bent to aim the sleeve, radians (75 degrees): past it the sleeve follows the hand. */
  bendMaxRad: (75 * Math.PI) / 180,
  /** The elbow by the seat: out from the middle, above the felt, behind the table's rim, metres. */
  elbowOutM: 0.3,
  elbowAboveFeltM: 0.1,
  elbowBehindRimM: 0.35,
  /** The arm the elbow's circle is reckoned with, metres: shoulder to elbow, elbow to wrist. */
  upperArmM: 0.3,
  forearmM: 0.26,
  /**
   * A living wrist bends 20 to 30 degrees sideways (B440 3). As the bend with the elbow by the seat grows from
   * sideFromRad (25) to sideMaxRad (35) the elbow goes over to the arm's circle, where the bend is sideAimRad (20).
   */
  sideFromRad: (25 * Math.PI) / 180,
  sideMaxRad: (35 * Math.PI) / 180,
  sideAimRad: (20 * Math.PI) / 180,
  /** Over the last of the arm's reach, metres, the elbow comes back to the seat's (a stretched arm has one place for it). */
  reachFadeM: 0.06,
} as const;

/** Where the player's elbow is taken to be, in the room. */
export const elbowOf = (side: HandSide, c: ShowcaseConfig = config): Vec3 => [
  (side === "left" ? -1 : 1) * SLEEVE.elbowOutM,
  c.seat.tableHeightM + SLEEVE.elbowAboveFeltM,
  c.seat.tableDiameterM / 2 + SLEEVE.elbowBehindRimM,
];

/** Where the player's shoulder is taken to be, in the room (the place `poses.ts` reaches from). */
export const shoulderOf = (side: HandSide, c: ShowcaseConfig = config): Vec3 => [(side === "left" ? -1 : 1) * 0.2, c.seat.tableHeightM + 0.3, c.seat.tableDiameterM / 2 + 0.3];

/** The sleeve running straight on from the hand (a studio picture of a hand alone asks for it by name). */
export const SLEEVE_STRAIGHT: Pose = { p: [0, 0, 0], q: [0, 0, 0, 1] };

/** How far a forearm's line, in the hand's own frame, stands out of the plane the wrist bends palm-ward and back in: the wrist's sideways bend, radians, signed. */
export const sidewaysBend = (armInHand: Vec3): number => Math.asin(Math.max(-1, Math.min(1, armInHand[0])));

const smooth = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const turnBetween = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/**
 * THE ELBOW FOR A WRIST. By the seat (elbowOf) for a hand at rest, holding, knocking, reaching: the sleeve then leaves
 * the player's view by its lower edge. A hand turned so that this would bend its wrist sideways past what a living
 * wrist bends (the left wrist raised to read the watch: fingers level across the view, the forearm coming up from
 * below) has its elbow lifted instead, as a person lifts it: to the arm's own circle (every place an elbow can be with
 * the shoulder and the wrist where they are, the upper arm SLEEVE.upperArmM and the forearm SLEEVE.forearmM long), at
 * the place nearest the seat's elbow where the sideways bend is no more than SLEEVE.sideAimRad. Round the circle the
 * bend's sine is one plain wave, so that place is reckoned outright, not searched for. The elbow goes over from the
 * seat to the circle as the bend by the seat grows from sideFromRad to sideMaxRad, and comes back as the wrist goes
 * out of the arm's reach, so the sleeve does not jump as a hand turns. `swivel` is how far round the circle the place
 * is from hanging straight down below the arm's line, radians, out from the body positive (null: by the seat);
 * `lifted` is how far over the elbow is, 0 by the seat to 1 on the circle; `side` the sideways bend it leaves, radians.
 */
export const elbowFor = (side: HandSide, wrist: Pose, c: ShowcaseConfig = config): { elbow: Vec3; swivel: number | null; lifted: number; side: number } => {
  const seat = elbowOf(side, c);
  const handX = rot(wrist.q, [1, 0, 0]);
  const sideOf = (e: Vec3): number => Math.abs(Math.asin(Math.max(-1, Math.min(1, dot(handX, norm(sub(e, wrist.p)))))));
  const seatSide = sideOf(seat);
  const bySeat = { elbow: seat, swivel: null, lifted: 0, side: seatSide };
  const S = shoulderOf(side, c);
  const U = SLEEVE.upperArmM;
  const F = SLEEVE.forearmM;
  const sw = sub(wrist.p, S);
  const d = len(sw);
  const lifted = smooth((seatSide - SLEEVE.sideFromRad) / (SLEEVE.sideMaxRad - SLEEVE.sideFromRad)) * smooth((U + F - d) / SLEEVE.reachFadeM) * smooth((d - Math.abs(U - F)) / SLEEVE.reachFadeM);
  if (!(lifted > 0)) return bySeat;
  const n = norm(sw);
  const a = (U * U - F * F + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, U * U - a * a));
  const C: Vec3 = [S[0] + n[0] * a, S[1] + n[1] * a, S[2] + n[2] * a];
  const downRaw: Vec3 = [n[0] * n[1], n[1] * n[1] - 1, n[2] * n[1]]; // straight down, laid square to the arm's line
  if (len(downRaw) < 1e-6) return bySeat;
  const down = norm(downRaw);
  let out = cross(n, down);
  if (out[0] * (side === "left" ? -1 : 1) < 0) out = [-out[0], -out[1], -out[2]]; // positive swivel lifts the elbow out from the body
  const onCircle = (phi: number): Vec3 => {
    const co = Math.cos(phi) * h;
    const si = Math.sin(phi) * h;
    return [C[0] + down[0] * co + out[0] * si, C[1] + down[1] * co + out[1] * si, C[2] + down[2] * co + out[2] * si];
  };
  // the place on the circle nearest the seat's elbow
  const rel = sub(seat, C);
  const start = Math.atan2(dot(rel, out), dot(rel, down));
  // round the circle the bend's sine is mid + swing * cos(phi - top)
  const mid = dot(handX, sub(C, wrist.p)) / F;
  const dd = (dot(handX, down) * h) / F;
  const dout = (dot(handX, out) * h) / F;
  const swing = Math.hypot(dd, dout);
  const top = Math.atan2(dout, dd);
  const sineAt = (phi: number): number => mid + swing * Math.cos(phi - top);
  const limit = Math.sin(SLEEVE.sideAimRad);
  let phi = start;
  if (Math.abs(sineAt(start)) > limit) {
    let best: number | null = null;
    for (const edge of [limit, -limit]) {
      const co = swing > 1e-9 ? (edge - mid) / swing : 2;
      if (Math.abs(co) > 1) continue;
      for (const cand of [top + Math.acos(co), top - Math.acos(co)]) if (best === null || turnBetween(cand, start) < turnBetween(best, start)) best = cand;
    }
    // nowhere on the circle within the limit: the place where the bend is least
    phi = best ?? (mid > 0 ? top + Math.PI : top);
  }
  phi = Math.atan2(Math.sin(phi), Math.cos(phi));
  const ring = onCircle(phi);
  const elbow: Vec3 = [seat[0] + (ring[0] - seat[0]) * lifted, seat[1] + (ring[1] - seat[1]) * lifted, seat[2] + (ring[2] - seat[2]) * lifted];
  return { elbow, swivel: phi, lifted, side: sideOf(elbow) };
};

/**
 * The forearm in the hand's own frame (what `poseClayHand` takes as `forearm`) that points the sleeve from the wrist at
 * the elbow (elbowFor). The turn is the shortest one from the hand's own line, so the sleeve does not twist about
 * itself, and it is no more than SLEEVE.bendMaxRad.
 */
export const sleeveAim = (side: HandSide, wrist: Pose, c: ShowcaseConfig = config): Pose => {
  if (!wrist.p.every(Number.isFinite) || !wrist.q.every(Number.isFinite)) return SLEEVE_STRAIGHT;
  const toElbow = sub(elbowFor(side, wrist, c).elbow, wrist.p);
  if (!toElbow.every(Number.isFinite) || len(toElbow) < 1e-6) return SLEEVE_STRAIGHT;
  const want = rot(qConj(wrist.q), norm(toElbow));
  if (!want.every(Number.isFinite)) return SLEEVE_STRAIGHT;
  const along: Vec3 = [0, 0, 1];
  const bend = Math.acos(Math.max(-1, Math.min(1, dot(along, want))));
  if (bend < 1e-6) return SLEEVE_STRAIGHT;
  let axis = cross(along, want);
  if (len(axis) < 1e-6) axis = [1, 0, 0]; // the elbow dead ahead of the fingers: any axis square to the arm
  const q: Quat = qAxis(norm(axis), Math.min(bend, SLEEVE.bendMaxRad));
  return { p: [0, 0, 0], q };
};

/** The sleeve's end cap in the room: its middle and `n` points round its rim, for a wrist and the forearm it is posed with. */
export const sleeveEnd = (wrist: Pose, forearm: Pose, n = 24): { middle: Vec3; rim: Vec3[] } => {
  const at = (local: Vec3): Vec3 => {
    const inHand = rot(forearm.q, local);
    const inRoom = rot(wrist.q, [inHand[0] + forearm.p[0], inHand[1] + forearm.p[1], inHand[2] + forearm.p[2]]);
    return [inRoom[0] + wrist.p[0], inRoom[1] + wrist.p[1], inRoom[2] + wrist.p[2]];
  };
  const rim: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    rim.push(at([Math.cos(a) * SLEEVE.endHalfWideM, Math.sin(a) * SLEEVE.endHalfDeepM, SLEEVE.endM]));
  }
  return { middle: at([0, 0, SLEEVE.endM]), rim };
};
