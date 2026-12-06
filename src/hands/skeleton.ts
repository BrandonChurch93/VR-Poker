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
  /** Zero-sum index flex redistribution across MCP/PIP/DIP in the mid-curl O-pinch range (0 for open <= 0.15 and fist >= 0.85). */
  indexPinchBendDelta: [0.03, -0.35, 0.32],
  /** Natural MCP adduction (rad around wrist [0, t, 0]) as fingers close into a fist (index..pinky). */
  fistAdduct: [0.105, 0.032, -0.072, -0.145],
  thumbBase: [0.026, -0.012, -0.014] as Vec3,
  thumbStraight: [0.60, -0.18, -0.78] as Vec3,
  thumbClose: [-0.78, -0.62, -0.05] as Vec3,
  thumbBones: [0.030, 0.024, 0.0255],
  thumbBend: [0.95, 1.85],
  /** Smooth thumb CMC/MCP/IP opposition (curl 0..0.45, O-pinch) and medial fist wrap (curl 0.45..0.60, across fore & middle). */
  thumbOpp: { cmcX: 0.24, cmcY: 0.45, mcpX: 0.0, mcpY: 0.06, ipX: -0.60, ipY: 0.25 },
  thumbWrap: { cmcX: 0.64, cmcY: 0.12, mcpX: -0.18, mcpY: 0.44, ipX: -0.10, ipY: 0.48 },
  /** Smooth C1 thumb clearance arc (rad) active only for curl in (0.48, 0.60) — identically 0 for open/rest/grips/pinch (<= 0.48) and fist (>= 0.60) — preventing mid-transition thumb/index snap. */
  thumbTransitionArc: { cmcX: -0.22, cmcY: 0.34, mcpX: 0, mcpY: 0.18, ipX: 0, ipY: 0 },
  /**
   * The thumb round a thing that lies across the palm (the whole-hand core grips, src/hands/grips.ts). Its base stands
   * out of the palm on the wrist's side of the thing (`cmcX`, turned `cmcY` toward the fingers) and stays there: the
   * clay's web between thumb and forefinger rides on that bone, and a wider swing drags it through the hand (MEASURED,
   * pass 25: at 1.9 rad the web was 12 mm inside a held glass). The middle bone goes from laid back (`mcpOpen`) to
   * `mcpClosed` and the end bone hooks under the thing (`ipX` at full curl) as the thumb's curl goes 0 to 1.
   * Used only where a caller gives `around` > 0.
   */
  thumbAround: { cmcX: 1.1, cmcY: 0.9, mcpOpen: 0.3, mcpClosed: -0.2, ipX: -1.5 },
  tipRadius: 0.0095,
  knuckleRadius: 0.0115,
  wristRadius: 0.026,
  /** Central palm solid offset (wrist frame) and radius, keeping palm surface clear of felt & rail. */
  palmCollider: [0, -0.012, -0.05] as Vec3,
  palmRadius: 0.012,
  /** Left-wrist dorsal watch colliders (stand-in band + sculpted watch case top), wrist frame. */
  watchColliders: [
    { at: [0, 0.018, 0.035] as Vec3, r: 0.006 },
    { at: [0, 0.016, 0.0125] as Vec3, r: 0.008 },
  ],
} as const;
export const FINGER_BEND_TOTAL = HAND.bend[0] + HAND.bend[1] + HAND.bend[2];

const smoothstep01 = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** Smooth MCP adduction angle (rad around wrist [0, t, 0]) for finger 1..4 at `curl`. Zero for open/rest (curl <= 0.35). */
export const fingerAdductAngle = (finger: number, curl: number): number =>
  smoothstep01((curl - 0.35) / 0.55) * HAND.fistAdduct[finger - 1];

/**
 * Thumb CMC, MCP and IP wrist-space rotation angles (rad) for `curl` in [0, 1].
 * `around` (0 to 1, left out: 0) carries the thumb over into the hold round a thing across the palm (HAND.thumbAround).
 */
export const thumbJointAngles = (curl: number, around = 0) => {
  const free = thumbFreeAngles(curl);
  const a = clamp01(around);
  if (a === 0) return free;
  const c = clamp01(curl);
  const A = HAND.thumbAround;
  const mix = (x: number, y: number) => x + (y - x) * a;
  return {
    cmcX: mix(free.cmcX, A.cmcX),
    cmcY: mix(free.cmcY, A.cmcY),
    mcpX: mix(free.mcpX, A.mcpOpen + (A.mcpClosed - A.mcpOpen) * c),
    mcpY: mix(free.mcpY, 0),
    ipX: mix(free.ipX, A.ipX * c),
    ipY: mix(free.ipY, 0),
  };
};
const thumbFreeAngles = (curl: number) => {
  const c = clamp01(curl);
  const opp = Math.min(c / 0.45, 1);
  const wrap = smoothstep01((c - 0.45) / 0.15);
  const arcU = clamp01((c - 0.48) / 0.12);
  const arc = Math.sin(Math.PI * arcU) ** 2;
  return {
    cmcX: opp * HAND.thumbOpp.cmcX + wrap * HAND.thumbWrap.cmcX + arc * HAND.thumbTransitionArc.cmcX,
    cmcY: opp * HAND.thumbOpp.cmcY + wrap * HAND.thumbWrap.cmcY + arc * HAND.thumbTransitionArc.cmcY,
    mcpX: opp * HAND.thumbOpp.mcpX + wrap * HAND.thumbWrap.mcpX + arc * HAND.thumbTransitionArc.mcpX,
    mcpY: opp * HAND.thumbOpp.mcpY + wrap * HAND.thumbWrap.mcpY + arc * HAND.thumbTransitionArc.mcpY,
    ipX: opp * HAND.thumbOpp.ipX + wrap * HAND.thumbWrap.ipX + arc * HAND.thumbTransitionArc.ipX,
    ipY: opp * HAND.thumbOpp.ipY + wrap * HAND.thumbWrap.ipY + arc * HAND.thumbTransitionArc.ipY,
  };
};

/** Per-joint flex angles (rad) [MCP, PIP, DIP] for finger 1..4 at `curl`. Zero-sum for index in mid-curl so total bend, open hand, and fist are unchanged. */
export const fingerJointAngles = (finger: number, curl: number): [number, number, number] => {
  if (finger !== 1) return [curl * HAND.bend[0], curl * HAND.bend[1], curl * HAND.bend[2]];
  const w = smoothstep01((curl - 0.15) / 0.3) * (1 - smoothstep01((curl - 0.75) / 0.1));
  return [
    curl * (HAND.bend[0] + w * HAND.indexPinchBendDelta[0]),
    curl * (HAND.bend[1] + w * HAND.indexPinchBendDelta[1]),
    curl * (HAND.bend[2] + w * HAND.indexPinchBendDelta[2]),
  ];
};

/** The four points of a finger (index 1 to little 4) in the hand's frame: knuckle, two joints, tip. */
export const fingerChain = (side: HandSide, finger: number, curl: number): Vec3[] => {
  const t = THUMB_SIDE(side);
  const i = finger - 1;
  const b = HAND.bones[i];
  const knuckle: Vec3 = [t * HAND.knuckleX[i], 0, HAND.knuckleZ];
  const qAdd = qAxis([0, t, 0], fingerAdductAngle(finger, curl));
  const seg = (a: number, length: number): Vec3 => rot(qAxis([-1, 0, 0], a), rot(qAdd, [0, 0, -length]));
  const [j1a, j2a, j3a] = fingerJointAngles(finger, curl);
  const a1 = j1a;
  const a2 = a1 + j2a;
  const a3 = a2 + j3a;
  const j1 = add(knuckle, seg(a1, b[0]));
  const j2 = add(j1, seg(a2, b[1]));
  return [knuckle, j1, j2, add(j2, seg(a3, b[2]))];
};

const thumbFrame = (side: HandSide) => {
  const t = THUMB_SIDE(side);
  const d0 = norm([t * HAND.thumbStraight[0], HAND.thumbStraight[1], HAND.thumbStraight[2]]);
  const raw: Vec3 = [t * HAND.thumbClose[0], HAND.thumbClose[1], HAND.thumbClose[2]];
  const d1 = norm(sub(raw, scale(d0, dot(raw, d0))));
  return { d0, d1, base: [t * HAND.thumbBase[0], HAND.thumbBase[1], HAND.thumbBase[2]] as Vec3 };
};
/** The four points of the thumb in the hand's frame: base, two joints, tip. */
export const thumbChain = (side: HandSide, curl: number, around = 0): Vec3[] => {
  const t = THUMB_SIDE(side);
  const { d0, base } = thumbFrame(side);
  const a = thumbJointAngles(curl, around);
  const q1 = qMul(qAxis([-1, 0, 0], a.cmcX), qAxis([0, t, 0], a.cmcY));
  const q2 = qMul(qMul(qAxis([-1, 0, 0], a.mcpX), qAxis([0, t, 0], a.mcpY)), q1);
  const q3 = qMul(qMul(qAxis([-1, 0, 0], a.ipX), qAxis([0, t, 0], a.ipY)), q2);
  const j1 = add(base, scale(rot(q1, d0), HAND.thumbBones[0]));
  const j2 = add(j1, scale(rot(q2, d0), HAND.thumbBones[1]));
  return [base, j1, j2, add(j2, scale(rot(q3, d0), HAND.thumbBones[2]))];
};

/** The curls of thumb and index at which their pads meet at one spot (gap >= 2 * tipRadius) with an open O-ring behind them. */
const findPinch = () => {
  const target = 2 * HAND.tipRadius;
  let best = { thumb: 0.48, index: 0.81, gap: Infinity, score: -Infinity };
  for (let a = 0; a <= 100; a++)
    for (let b = 0; b <= 72; b++) {
      const th = thumbChain("right", a / 100);
      const ix = fingerChain("right", 1, b / 100);
      const gap = dist(th[3], ix[3]);
      if (gap < target || gap > target + 0.0012) continue;
      const thDir = norm(sub(th[3], th[2]));
      const ixDir = norm(sub(ix[3], ix[2]));
      const angDeg = Math.acos(Math.max(-1, Math.min(1, dot(thDir, ixDir)))) * (180 / Math.PI);
      const dxMm = Math.abs(th[3][0] - ix[3][0]) * 1000;
      if (angDeg < 110 || dxMm > 4) continue;
      const score = angDeg - dxMm * 5 - Math.abs(gap - target) * 5000;
      if (score > best.score) best = { thumb: a / 100, index: b / 100, gap, score };
    }
  if (best.gap < Infinity) return { thumb: best.thumb, index: best.index, gap: best.gap };
  let fallback = { thumb: 0.48, index: 0.81, gap: Infinity };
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

/** The curls the fingers really show: a pinch brings thumb and index together whatever their own curl says, and thumb/index tips never pass into each other (< 2 * tipRadius). */
export const shownCurls = (pinch: number, curl: FiveFingers): FiveFingers => {
  const p = clamp01(pinch);
  const c0 = clamp01(curl?.[0] ?? 0);
  const c1 = clamp01(curl?.[1] ?? 0);
  let tc = clamp01(c0 + (PINCH.thumb - c0) * p);
  let ic = clamp01(c1 + (PINCH.index - c1) * p);
  const minGap = 2 * HAND.tipRadius;
  const clear = (x: number) => dist(thumbChain("right", tc)[3], fingerChain("right", 1, x)[3]) >= minGap;
  if (!clear(ic)) {
    // The index goes to the nearest curl at which the two pads stand clear (>= 2 * tipRadius), tucked further or opened
    // again, whichever is the smaller move: a hand that closes from a pinch into a fist tucks its index ahead of the
    // thumb, and the finger a player shows moves the least. (Opening it always, as before the thumb's end bone grew
    // (B541 3), threw the index 0.13 of its curl in one step where the wrapping thumb comes on it from above.)
    const edge = (way: 1 | -1): number => {
      const step = 0.01;
      for (let x = ic + way * step; way > 0 ? x <= 1 + 1e-9 : x >= -1e-9; x += way * step) {
        const at = clamp01(x);
        if (!clear(at)) continue;
        let out = at;
        let inn = clamp01(at - way * step);
        for (let k = 0; k < 16; k++) {
          const mid = (out + inn) * 0.5;
          if (clear(mid)) out = mid;
          else inn = mid;
        }
        return out;
      }
      return -1;
    };
    const up = edge(1);
    const down = edge(-1);
    if (up >= 0 && (down < 0 || up - ic <= ic - down)) ic = up;
    else if (down >= 0) ic = down;
  }
  return [tc, ic, clamp01(curl?.[2] ?? 0), clamp01(curl?.[3] ?? 0), clamp01(curl?.[4] ?? 0)];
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

export const handPoints = (side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers, around = 0): HandPoints => {
  const c = shownCurls(pinch, curl);
  const tips = [toRoom(wrist, thumbChain(side, c[0], around)[3])];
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
  const f = norm(forward);
  if (len(f) < 1e-9) return [0, 0, 0, 1];
  const z = scale(f, -1);
  let x = cross(scale(palmward, -1), z);
  if (len(x) < 1e-6) {
    const ref: Vec3 = Math.abs(z[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    x = cross(ref, z);
  }
  x = norm(x);
  const y = cross(z, x);
  // rotation matrix columns x, y, z to a quaternion
  const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
  const tr = m00 + m11 + m22;
  if (tr > 0) {
    const s = Math.sqrt(Math.max(1e-12, tr + 1)) * 2;
    return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  }
  if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(Math.max(1e-12, 1 + m00 - m11 - m22)) * 2;
    return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = Math.sqrt(Math.max(1e-12, 1 + m11 - m00 - m22)) * 2;
    return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = Math.sqrt(Math.max(1e-12, 1 + m22 - m00 - m11)) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
};

/** The 25 joints, 7 numbers each (place, then rotation), in room space: what a headset's hand gives. */
export const jointsOf = (side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers, around = 0): number[] => {
  const c = shownCurls(pinch, curl);
  const out: number[] = [];
  const palm = rot(wrist.q, [0, -1, 0]);
  const put = (local: Vec3, towardLocal: Vec3 | null) => {
    const p = toRoom(wrist, local);
    const q = towardLocal ? qMul(boneTurn(rot(wrist.q, sub(towardLocal, local)), palm), [0, 0, 0, 1]) : wrist.q;
    out.push(p[0], p[1], p[2], q[0], q[1], q[2], q[3]);
  };
  put([0, 0, 0], null);
  const th = thumbChain(side, c[0], around);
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
