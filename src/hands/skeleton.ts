// The stand-in hand as numbers: where the knuckles and fingertips are for a wrist, a pinch and five
// curls. The same model makes the 25 joints of a tracked hand (for tests that feed the tracked-hand
// reader) and the points the solid hand keeps out of the table.
// The frame of a hand is the WebXR wrist's: fingers point along -z, the palm faces -y. The thumb is
// on +x for the left hand and on -x for the right.
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../core/world";
import { add, clamp01, cross, dist, dot, len, norm, qAxis, qMul, rot, scale, sub, toRoom } from "./math";

export const THUMB_SIDE = (side: HandSide) => (side === "left" ? 1 : -1);

/** Lengths and places of the stand-in hand, metres. One marked place for them. */
export const HAND = {
  knuckleX: [0.034, 0.009, -0.016, -0.0385],
  knuckleZ: -0.072,
  metacarpalZ: -0.024,
  bones: [
    [0.028, 0.018, 0.016],
    [0.034, 0.021, 0.018],
    [0.028, 0.018, 0.0155],
    [0.019, 0.012, 0.0095],
  ],
  /** Radians of bend at full curl, knuckle then the two finger joints. */
  bend: [1.2, 1.3, 0.6],
  thumbBase: [0.024, -0.012, -0.018] as Vec3,
  thumbStraight: [0.56, -0.18, -0.81] as Vec3,
  thumbClose: [-0.78, -0.62, -0.05] as Vec3,
  thumbBones: [0.035, 0.028, 0.024],
  thumbBend: [0.95, 1.85],
  tipRadius: 0.0095,
  knuckleRadius: 0.0115,
  wristRadius: 0.026,
} as const;
export const FINGER_BEND_TOTAL = HAND.bend[0] + HAND.bend[1] + HAND.bend[2];

const fingerDir = (angle: number): Vec3 => [0, -Math.sin(angle), -Math.cos(angle)];

/** The four points of a finger (index 1 to little 4) in the hand's frame: knuckle, two joints, tip. */
export const fingerChain = (side: HandSide, finger: number, curl: number): Vec3[] => {
  const t = THUMB_SIDE(side);
  const i = finger - 1;
  const b = HAND.bones[i];
  const knuckle: Vec3 = [t * HAND.knuckleX[i], 0, HAND.knuckleZ];
  const a1 = curl * HAND.bend[0];
  const a2 = a1 + curl * HAND.bend[1];
  const a3 = a2 + curl * HAND.bend[2];
  const j1 = add(knuckle, scale(fingerDir(a1), b[0]));
  const j2 = add(j1, scale(fingerDir(a2), b[1]));
  return [knuckle, j1, j2, add(j2, scale(fingerDir(a3), b[2]))];
};

const thumbFrame = (side: HandSide) => {
  const t = THUMB_SIDE(side);
  const d0 = norm([t * HAND.thumbStraight[0], HAND.thumbStraight[1], HAND.thumbStraight[2]]);
  const raw: Vec3 = [t * HAND.thumbClose[0], HAND.thumbClose[1], HAND.thumbClose[2]];
  const d1 = norm(sub(raw, scale(d0, dot(raw, d0))));
  return { d0, d1, base: [t * HAND.thumbBase[0], HAND.thumbBase[1], HAND.thumbBase[2]] as Vec3 };
};
/** The four points of the thumb in the hand's frame: base, two joints, tip. */
export const thumbChain = (side: HandSide, curl: number): Vec3[] => {
  const { d0, d1, base } = thumbFrame(side);
  const dir = (a: number) => add(scale(d0, Math.cos(a)), scale(d1, Math.sin(a)));
  const j1 = add(base, scale(d0, HAND.thumbBones[0]));
  const j2 = add(j1, scale(dir(curl * HAND.thumbBend[0]), HAND.thumbBones[1]));
  return [base, j1, j2, add(j2, scale(dir(curl * HAND.thumbBend[1]), HAND.thumbBones[2]))];
};

/** The curls of thumb and index at which their pads first touch (gap >= 2 * tipRadius, open O-ring behind them). */
const findPinch = () => {
  const target = 2 * HAND.tipRadius;
  let best = { thumb: 1, index: 0.5, gap: Infinity, score: Infinity };
  for (let a = 0; a <= 100; a++)
    for (let b = 0; b <= 100; b++) {
      const gap = dist(thumbChain("right", a / 100)[3], fingerChain("right", 1, b / 100)[3]);
      if (gap >= target && gap <= target + 0.0008) {
        const score = a / 100 + b / 100 + 0.35 * Math.abs(a / 100 - b / 100);
        if (score < best.score) best = { thumb: a / 100, index: b / 100, gap, score };
      }
    }
  if (best.gap < Infinity) return { thumb: best.thumb, index: best.index, gap: best.gap };
  let fallback = { thumb: 1, index: 0.5, gap: Infinity };
  for (let a = 0; a <= 100; a++)
    for (let b = 0; b <= 100; b++) {
      const gap = dist(thumbChain("right", a / 100)[3], fingerChain("right", 1, b / 100)[3]);
      if (Math.abs(gap - target) < Math.abs(fallback.gap - target)) fallback = { thumb: a / 100, index: b / 100, gap };
    }
  return fallback;
};
export const PINCH = findPinch();
/** The gap between thumb tip and index tip of an open hand of this model. */
export const OPEN_GAP = dist(thumbChain("right", 0)[3], fingerChain("right", 1, 0)[3]);

/** The curls the fingers really show: a pinch brings thumb and index together whatever their own curl says. */
export const shownCurls = (pinch: number, curl: FiveFingers): FiveFingers => {
  const p = clamp01(pinch);
  return [
    curl[0] + (PINCH.thumb - curl[0]) * p,
    curl[1] + (PINCH.index - curl[1]) * p,
    clamp01(curl[2]),
    clamp01(curl[3]),
    clamp01(curl[4]),
  ];
};

export interface HandPoints {
  /** Thumb first: the five fingertips, room space. */
  tips: Vec3[];
  /** The four knuckles, index to little. */
  knuckles: Vec3[];
  wrist: Vec3;
  /** The point between thumb tip and index tip of a full pinch, and the middle of the palm. */
  pinchPoint: Vec3;
  palmPoint: Vec3;
}
/** The pinch point and the middle of the palm in the hand's frame. */
export const pinchPointLocal = (side: HandSide): Vec3 => scale(add(thumbChain(side, PINCH.thumb)[3], fingerChain(side, 1, PINCH.index)[3]), 0.5);
export const palmPointLocal = (side: HandSide): Vec3 => [THUMB_SIDE(side) * -0.003, -0.028, -0.056];

export const handPoints = (side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers): HandPoints => {
  const c = shownCurls(pinch, curl);
  const tips = [toRoom(wrist, thumbChain(side, c[0])[3])];
  const knuckles: Vec3[] = [];
  for (let f = 1; f <= 4; f++) {
    const chain = fingerChain(side, f, c[f]);
    tips.push(toRoom(wrist, chain[3]));
    knuckles.push(toRoom(wrist, chain[0]));
  }
  return { tips, knuckles, wrist: wrist.p, pinchPoint: toRoom(wrist, pinchPointLocal(side)), palmPoint: toRoom(wrist, palmPointLocal(side)) };
};

// ---- the 25 joints of a tracked hand ----
export const JOINT_NAMES = [
  "wrist",
  "thumb-metacarpal",
  "thumb-phalanx-proximal",
  "thumb-phalanx-distal",
  "thumb-tip",
  ...["index-finger", "middle-finger", "ring-finger", "pinky-finger"].flatMap((f) => [`${f}-metacarpal`, `${f}-phalanx-proximal`, `${f}-phalanx-intermediate`, `${f}-phalanx-distal`, `${f}-tip`]),
] as const;
export const JOINT = Object.fromEntries(JOINT_NAMES.map((n, i) => [n, i])) as Record<(typeof JOINT_NAMES)[number], number>;
export const TIP_JOINTS = [JOINT["thumb-tip"], JOINT["index-finger-tip"], JOINT["middle-finger-tip"], JOINT["ring-finger-tip"], JOINT["pinky-finger-tip"]];

/** A rotation whose -z looks along `forward` (a bone), with -y near `palmward`. */
const boneTurn = (forward: Vec3, palmward: Vec3): Quat => {
  const z = scale(norm(forward), -1);
  let x = cross(scale(palmward, -1), z);
  if (len(x) < 1e-6) x = [1, 0, 0];
  x = norm(x);
  const y = cross(z, x);
  // rotation matrix columns x, y, z to a quaternion
  const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
  const tr = m00 + m11 + m22;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  }
  if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
};

/** The 25 joints, 7 numbers each (place, then rotation), in room space: what a headset's hand gives. */
export const jointsOf = (side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers): number[] => {
  const c = shownCurls(pinch, curl);
  const out: number[] = [];
  const palm = rot(wrist.q, [0, -1, 0]);
  const put = (local: Vec3, towardLocal: Vec3 | null) => {
    const p = toRoom(wrist, local);
    const q = towardLocal ? qMul(boneTurn(rot(wrist.q, sub(towardLocal, local)), palm), [0, 0, 0, 1]) : wrist.q;
    out.push(p[0], p[1], p[2], q[0], q[1], q[2], q[3]);
  };
  put([0, 0, 0], null);
  const th = thumbChain(side, c[0]);
  put(th[0], th[1]);
  put(th[1], th[2]);
  put(th[2], th[3]);
  put(th[3], add(th[3], sub(th[3], th[2])));
  const t = THUMB_SIDE(side);
  for (let f = 1; f <= 4; f++) {
    const ch = fingerChain(side, f, c[f]);
    const meta: Vec3 = [t * HAND.knuckleX[f - 1] * 0.6, 0, HAND.metacarpalZ];
    put(meta, ch[0]);
    put(ch[0], ch[1]);
    put(ch[1], ch[2]);
    put(ch[2], ch[3]);
    put(ch[3], add(ch[3], sub(ch[3], ch[2])));
  }
  return out;
};
export const jointPlace = (joints: readonly number[], index: number): Vec3 => [joints[index * 7], joints[index * 7 + 1], joints[index * 7 + 2]];
export const jointTurn = (joints: readonly number[], index: number): Quat => [joints[index * 7 + 3], joints[index * 7 + 4], joints[index * 7 + 5], joints[index * 7 + 6]];
/** The angle between two bones, radians. */
export const boneAngle = (a0: Vec3, a1: Vec3, b0: Vec3, b1: Vec3) => {
  const u = norm(sub(a1, a0));
  const v = norm(sub(b1, b0));
  return Math.acos(Math.max(-1, Math.min(1, dot(u, v))));
};
/** The turn of a hand whose fingers point along `fingers` with the palm facing near `palm`, room space. */
export const qFacing = (fingers: Vec3, palm: Vec3): Quat => boneTurn(fingers, palm);
export { qAxis };
