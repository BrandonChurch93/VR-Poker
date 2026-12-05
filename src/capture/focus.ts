// B542 (2): Dynamic thin-lens focus for desktop tier=film when the watch or a card is raised to be read.
// Moves focus smoothly to the raised target within 0.2 s and back to config/look.json's base focusM
// within 0.2 s when lowered. Headset rendering (drawHeadset) never uses the lens and is untouched.
import type { Quat, Vec3, World } from "../core/world";
import { helpOnWrist } from "../ui/help";

export interface FocusRamp {
  blend: number;
  nearM: number;
}

export interface LensConfig {
  radiusM: number;
  focusM: number;
}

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

/** Camera-Z depth (metres along the head's forward ray) of a raised watch, help card, or held card, or null if none is raised to be read. */
export const readingFocusDepthM = (world: Readonly<World>): number | null => {
  const eye = world.hands.head.p;
  const rawFwd = turn([0, 0, -1], world.hands.head.q);
  const fl = Math.hypot(rawFwd[0], rawFwd[1], rawFwd[2]);
  if (fl < 1e-6) return null;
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

  for (const t of world.things.list) {
    if (t.where !== "hand") continue;
    if (t.kind !== "ranking_card" && t.kind !== "house_card" && t.kind !== "card") continue;
    consider(depthOf(t.p), 0.7);
  }

  return best;
};

/** Advances the 0.2 s focus ramp one simulation tick and returns the eased { blend, nearM }. */
export const stepReadingFocus = (
  state: FocusRamp,
  targetM: number | null,
  tickHz: number,
): FocusRamp => {
  const rate = 1 / Math.max(1, Math.round(0.2 * tickHz));
  if (targetM !== null) {
    state.nearM = targetM;
    state.blend = Math.min(1, state.blend + rate);
  } else {
    state.blend = Math.max(0, state.blend - rate);
  }
  const s = state.blend;
  return { blend: s * s * (3 - 2 * s), nearM: state.nearM };
};

/** Resolves the thin-lens focus for the player's eyes view on desktop tier=film. */
export const lensForEyes = (world: Readonly<World>, base: LensConfig): LensConfig => {
  const f = (world.ui as { focus?: FocusRamp } | undefined)?.focus;
  if (!f || f.blend <= 0 || !Number.isFinite(f.nearM)) return base;
  const t = Math.max(0, Math.min(1, f.blend));
  return { radiusM: base.radiusM, focusM: base.focusM + (f.nearM - base.focusM) * t };
};
