// B542 (2) & B550 (3): Dynamic thin-lens focus for desktop tier=film when the watch, help card,
// or a player-held card is raised and looked at to be read.
// Moves focus smoothly to the target within 0.2 s and back to config/look.json's base focusM
// within 0.2 s when lowered or looked away from. Headset rendering (drawHeadset) never uses the lens.
import type { Quat, Vec3, World } from "../core/world";
import { WATCH_SEAT, watchSeat, watchWrist } from "../hands/watch-seat";
import { kindOf } from "../scenes/table/kinds";
import { helpOnWrist } from "../ui/help";

export interface FocusRamp {
  blend: number;
  nearM: number;
  heldEngaged?: boolean;
  /** Max |1/z_corner - 1/focusM| (1/m) across the four corners of the active read face. */
  maxInvDelta?: number;
}

export interface LensConfig {
  radiusM: number;
  focusM: number;
}

export interface FocusTarget {
  depthM: number | null;
  heldEngaged: boolean;
  /** Max |1/z_corner - 1/focusM| (1/m) across the four corners of the winning read face. */
  maxInvDelta: number;
}

const COS_IN_15 = Math.cos((15 * Math.PI) / 180);
const COS_OUT_20 = Math.cos((20 * Math.PI) / 180);
const COS_CLOSE_30 = Math.cos((30 * Math.PI) / 180);
const COS_FAN_35 = Math.cos((35 * Math.PI) / 180);
const COS_FACE_60 = Math.cos((60 * Math.PI) / 180);
const FOCUS_COC_PX = 1;
const FOCUS_REF_HEIGHT_PX = 1530;
const FOCUS_TAN_HALF_FOV = Math.tan(((70 * Math.PI) / 180) / 2);
const FOCUS_MIN_RADIUS_SHARE = 0.15;

/**
 * B725 (1): Largest lens radius share in [0.15, 1] at which every corner of the read face
 * has a thin-lens blur circle diameter of 1 px or less at 2720x1530 (70 deg vertical FOV).
 */
export const readingRadiusShare = (maxInvDelta: number, baseRadiusM: number): number => {
  if (!Number.isFinite(maxInvDelta) || maxInvDelta <= 1e-6 || !Number.isFinite(baseRadiusM) || baseRadiusM <= 0) {
    return 1;
  }
  const maxRadiusM = (FOCUS_COC_PX * FOCUS_TAN_HALF_FOV) / (FOCUS_REF_HEIGHT_PX * maxInvDelta);
  return Math.max(FOCUS_MIN_RADIUS_SHARE, Math.min(1, maxRadiusM / baseRadiusM));
};

const turn = (v: Vec3, q: Quat): Vec3 => {
  const [qx, qy, qz, qw] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
};

/**
 * Resolves the camera-Z depth (metres along the head's forward ray) of a raised watch, help card,
 * or player-held card being read.
 *
 * B550 (3): A held card/ranking_card/house_card pulls focus ONLY when:
 *   1. It is held by the player's own hand (`where === "hand"` and `heldBy === "left" | "right"`).
 *   2. Its centre lies within 15 deg of the head's forward ray to engage, or 20 deg while engaged.
 *   3. Its printed face normal (+Y in local card frame) is turned toward the eye within 60 deg.
 */
export const readingFocusTarget = (world: Readonly<World>, prevHeldEngaged = false): FocusTarget => {
  const eye = world.hands.head.p;
  const rawFwd = turn([0, 0, -1], world.hands.head.q);
  const fl = Math.hypot(rawFwd[0], rawFwd[1], rawFwd[2]);
  if (fl < 1e-6) return { depthM: null, heldEngaged: false, maxInvDelta: 0 };
  const fx = rawFwd[0] / fl;
  const fy = rawFwd[1] / fl;
  const fz = rawFwd[2] / fl;
  const depthOf = (p: Vec3): number => (p[0] - eye[0]) * fx + (p[1] - eye[1]) * fy + (p[2] - eye[2]) * fz;
  const maxInvDeltaOf = (focusM: number, corners: Vec3[]): number => {
    const invF = 1 / Math.max(0.05, focusM);
    let m = 0;
    for (const c of corners) {
      const invZ = 1 / Math.max(0.05, depthOf(c));
      const d = Math.abs(invZ - invF);
      if (d > m) m = d;
    }
    return m;
  };
  const worldPt = (p: Vec3, q: Quat, local: Vec3): Vec3 => {
    const o = turn(local, q);
    return [p[0] + o[0], p[1] + o[1], p[2] + o[2]];
  };

  let best: number | null = null;
  let bestInvDelta = 0;
  const consider = (d: number, maxM: number, corners: Vec3[]) => {
    if (d >= 0.15 && d <= maxM && (best === null || d < best)) {
      best = d;
      bestInvDelta = maxInvDeltaOf(d, corners);
    }
  };

  const u = world.ui;
  if (u && (u.helpOpen || u.watchUp)) {
    const wrist = world.hands.left.wrist;
    if (u.helpOpen) {
      const on = helpOnWrist();
      const centerLocal: Vec3 = [
        on.foot[0] + on.up[0] * (on.heightM / 2),
        on.foot[1] + on.up[1] * (on.heightM / 2),
        on.foot[2] + on.up[2] * (on.heightM / 2),
      ];
      const hw = on.widthM / 2;
      const corners: Vec3[] = [];
      for (const sx of [-1, 1]) {
        for (const sy of [0, 1]) {
          corners.push(
            worldPt(wrist.p, wrist.q, [
              on.foot[0] + on.right[0] * (sx * hw) + on.up[0] * (sy * on.heightM),
              on.foot[1] + on.right[1] * (sx * hw) + on.up[1] * (sy * on.heightM),
              on.foot[2] + on.right[2] * (sx * hw) + on.up[2] * (sy * on.heightM),
            ]),
          );
        }
      }
      if (u.watchUp) {
        const seat = watchSeat(watchWrist(world));
        const dialY = WATCH_SEAT.dialAboveSeatMm / 1000;
        const r = WATCH_SEAT.dialDiameterMm / 2000;
        corners.push(
          worldPt(seat.p, seat.q, [-r, dialY, -r]),
          worldPt(seat.p, seat.q, [r, dialY, -r]),
          worldPt(seat.p, seat.q, [-r, dialY, r]),
          worldPt(seat.p, seat.q, [r, dialY, r]),
        );
      }
      const centerWorld = worldPt(wrist.p, wrist.q, centerLocal);
      const hdx = centerWorld[0] - eye[0];
      const hdy = centerWorld[1] - eye[1];
      const hdz = centerWorld[2] - eye[2];
      const hDist = Math.hypot(hdx, hdy, hdz);
      const hDepth = hdx * fx + hdy * fy + hdz * fz;
      if (hDist > 1e-6 && hDepth / hDist >= COS_CLOSE_30) {
        consider(hDepth, 0.85, corners);
      }
    } else {
      const seat = watchSeat(watchWrist(world));
      const dialY = WATCH_SEAT.dialAboveSeatMm / 1000;
      const r = WATCH_SEAT.dialDiameterMm / 2000;
      const center = worldPt(seat.p, seat.q, [0, dialY, 0]);
      const corners: Vec3[] = [
        worldPt(seat.p, seat.q, [-r, dialY, -r]),
        worldPt(seat.p, seat.q, [r, dialY, -r]),
        worldPt(seat.p, seat.q, [-r, dialY, r]),
        worldPt(seat.p, seat.q, [r, dialY, r]),
      ];
      consider(depthOf(center), 0.85, corners);
    }
  }

  const cosGazeLimit = prevHeldEngaged ? COS_OUT_20 : COS_IN_15;
  let heldHit = false;
  // B1324 (3): Track player-held card fans (>= 2 cards in one hand facing the eye within 35 deg of gaze)
  // so a raised fan read off-centre (~25-32 deg) is brought inside film's thin-lens focus.
  const fanByHand: Record<"left" | "right", { depths: number[]; corners: Vec3[] }> = {
    left: { depths: [], corners: [] },
    right: { depths: [], corners: [] },
  };
  for (const t of world.things.list) {
    if (t.where !== "hand") continue;
    if (t.heldBy !== "left" && t.heldBy !== "right") continue;
    if (t.owner !== null && t.owner !== "You") continue;
    if (t.kind !== "ranking_card" && t.kind !== "house_card" && t.kind !== "card") continue;
    const dx = t.p[0] - eye[0];
    const dy = t.p[1] - eye[1];
    const dz = t.p[2] - eye[2];
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1e-6) continue;
    const d = dx * fx + dy * fy + dz * fz;
    if (d < 0.15 || d > 0.7) continue;
    const rawNormal = turn([0, 1, 0], t.q);
    const nl = Math.hypot(rawNormal[0], rawNormal[1], rawNormal[2]);
    if (nl < 1e-6) continue;
    const cosFace = (rawNormal[0] * -dx + rawNormal[1] * -dy + rawNormal[2] * -dz) / (nl * dist);
    if (cosFace < COS_FACE_60) continue;
    const [w, thick, h] = kindOf(t.kind).size;
    const hw = w / 2;
    const hh = h / 2;
    const hy = thick / 2;
    const corners: Vec3[] = [
      worldPt(t.p, t.q, [-hw, hy, -hh]),
      worldPt(t.p, t.q, [hw, hy, -hh]),
      worldPt(t.p, t.q, [-hw, hy, hh]),
      worldPt(t.p, t.q, [hw, hy, hh]),
    ];
    if (t.kind === "card" && d / dist >= COS_FAN_35) {
      const bucket = fanByHand[t.heldBy];
      bucket.depths.push(d);
      bucket.corners.push(...corners);
    }
    const isCloseReadCard = (t.kind === "ranking_card" || t.kind === "house_card") && d <= 0.35;
    if (d / dist < (isCloseReadCard ? COS_CLOSE_30 : cosGazeLimit)) continue;
    heldHit = true;
    consider(d, 0.7, corners);
  }
  for (const side of ["left", "right"] as const) {
    const bucket = fanByHand[side];
    if (bucket.depths.length >= 2) {
      const meanD = bucket.depths.reduce((a, b) => a + b, 0) / bucket.depths.length;
      heldHit = true;
      consider(meanD, 0.7, bucket.corners);
    }
  }

  return { depthM: best, heldEngaged: heldHit, maxInvDelta: bestInvDelta };
};

export const readingFocusDepthM = (world: Readonly<World>, prevHeldEngaged = false): number | null =>
  readingFocusTarget(world, prevHeldEngaged).depthM;

/** Advances the 0.2 s focus ramp one simulation tick and returns the eased { blend, nearM, heldEngaged, maxInvDelta }. */
export const stepReadingFocus = (
  state: FocusRamp,
  targetM: number | null,
  tickHz: number,
  heldEngaged = false,
  maxInvDelta = 0,
): FocusRamp => {
  const rate = 1 / Math.max(1, Math.round(0.2 * tickHz));
  state.heldEngaged = heldEngaged;
  if (targetM !== null) {
    state.nearM = targetM;
    state.maxInvDelta = maxInvDelta;
    state.blend = Math.min(1, state.blend + rate);
  } else {
    state.blend = Math.max(0, state.blend - rate);
  }
  const s = state.blend;
  return { blend: s * s * (3 - 2 * s), nearM: state.nearM, heldEngaged, maxInvDelta: state.maxInvDelta ?? 0 };
};

/**
 * Resolves the thin-lens focus for the player's eyes view on desktop tier=film.
 * B2442 (5) (m37): neither blind reader parted the far-only lens from no-lens at 1x or 2x,
 * so the thin lens is off (radiusM = 0) on the seat's view and engages only while reading
 * (watch, help card within 30 deg, or held cards). Note vs V1's copy: V1's near edges measure
 * 1.3-2.2 px wide vs 1.0-1.2 px with no lens; cce21c89f's seat focus-follows-look row is withdrawn.
 */
export const lensForEyes = (world: Readonly<World>, base: LensConfig): LensConfig => {
  const f = (world.ui as { focus?: FocusRamp } | undefined)?.focus;
  if (!f || f.blend <= 0 || !Number.isFinite(f.nearM)) {
    return { radiusM: 0, focusM: base.focusM };
  }
  const t = Math.max(0, Math.min(1, f.blend));
  const share = readingRadiusShare(f.maxInvDelta ?? 0, base.radiusM);
  return {
    radiusM: base.radiusM * share * t,
    focusM: base.focusM + (f.nearM - base.focusM) * t,
  };
};
