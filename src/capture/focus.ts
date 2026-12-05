// B542 (2) & B550 (3): Dynamic thin-lens focus for desktop tier=film when the watch, help card,
// or a player-held card is raised and looked at to be read.
// Moves focus smoothly to the target within 0.2 s and back to config/look.json's base focusM
// within 0.2 s when lowered or looked away from. Headset rendering (drawHeadset) never uses the lens.
import type { Quat, Vec3, World } from "../core/world";
import { helpOnWrist } from "../ui/help";

export interface FocusRamp {
  blend: number;
  nearM: number;
  heldEngaged?: boolean;
}

export interface LensConfig {
  radiusM: number;
  focusM: number;
}

export interface FocusTarget {
  depthM: number | null;
  heldEngaged: boolean;
}

const COS_IN_15 = Math.cos((15 * Math.PI) / 180);
const COS_OUT_20 = Math.cos((20 * Math.PI) / 180);
const COS_FACE_60 = Math.cos((60 * Math.PI) / 180);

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
  if (fl < 1e-6) return { depthM: null, heldEngaged: false };
  const fx = rawFwd[0] / fl;
  const fy = rawFwd[1] / fl;
  const fz = rawFwd[2] / fl;
  const depthOf = (p: Vec3): number => (p[0] - eye[0]) * fx + (p[1] - eye[1]) * fy + (p[2] - eye[2]) * fz;

  let best: number | null = null;
  const consider = (d: number, maxM: number) => {
    if (d >= 0.15 && d <= maxM && (best === null || d < best)) best = d;
  };

  const u = world.ui;
  if (u && (u.helpOpen || u.watchUp)) {
    const wrist = world.hands.left.wrist;
    let local: Vec3;
    if (u.helpOpen) {
      const on = helpOnWrist();
      local = [
        on.foot[0] + on.up[0] * (on.heightM / 2),
        on.foot[1] + on.up[1] * (on.heightM / 2),
        on.foot[2] + on.up[2] * (on.heightM / 2),
      ];
    } else {
      local = [-0.02, 0.025, 0.008];
    }
    const off = turn(local, wrist.q);
    consider(depthOf([wrist.p[0] + off[0], wrist.p[1] + off[1], wrist.p[2] + off[2]]), 0.85);
  }

  const cosGazeLimit = prevHeldEngaged ? COS_OUT_20 : COS_IN_15;
  let heldHit = false;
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
    if (d / dist < cosGazeLimit) continue;
    const rawNormal = turn([0, 1, 0], t.q);
    const nl = Math.hypot(rawNormal[0], rawNormal[1], rawNormal[2]);
    if (nl < 1e-6) continue;
    const cosFace = (rawNormal[0] * -dx + rawNormal[1] * -dy + rawNormal[2] * -dz) / (nl * dist);
    if (cosFace < COS_FACE_60) continue;
    heldHit = true;
    consider(d, 0.7);
  }

  return { depthM: best, heldEngaged: heldHit };
};

export const readingFocusDepthM = (world: Readonly<World>, prevHeldEngaged = false): number | null =>
  readingFocusTarget(world, prevHeldEngaged).depthM;

/** Advances the 0.2 s focus ramp one simulation tick and returns the eased { blend, nearM, heldEngaged }. */
export const stepReadingFocus = (
  state: FocusRamp,
  targetM: number | null,
  tickHz: number,
  heldEngaged = false,
): FocusRamp => {
  const rate = 1 / Math.max(1, Math.round(0.2 * tickHz));
  state.heldEngaged = heldEngaged;
  if (targetM !== null) {
    state.nearM = targetM;
    state.blend = Math.min(1, state.blend + rate);
  } else {
    state.blend = Math.max(0, state.blend - rate);
  }
  const s = state.blend;
  return { blend: s * s * (3 - 2 * s), nearM: state.nearM, heldEngaged };
};

/** Resolves the thin-lens focus for the player's eyes view on desktop tier=film. */
export const lensForEyes = (world: Readonly<World>, base: LensConfig): LensConfig => {
  const f = (world.ui as { focus?: FocusRamp } | undefined)?.focus;
  if (!f || f.blend <= 0 || !Number.isFinite(f.nearM)) return base;
  const t = Math.max(0, Math.min(1, f.blend));
  // B690 (2)(a)/(c): Near-reflex pupil constriction while reading keeps both the tilted help card
  // and the watch dial sharp across their full depth on film tier without smearing numerals or text.
  return {
    radiusM: base.radiusM * (1 - 0.85 * t),
    focusM: base.focusM + (f.nearM - base.focusM) * t,
  };
};
