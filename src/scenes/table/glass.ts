// GLASSES AND BOTTLES (kit/03-METHOD.md, Liquids): in this phase the level and the tilt only. A glass holds
// `data.fill` (0 empty to 1 full). Its liquid's top stays level with the room whatever way the glass is
// turned; a glass tilted further than its fill allows loses the rest by rule (and a glass knocked onto its
// side empties: things.ts). The drawn liquid, the pour and the wet felt are later phases.
import type { Pose, Quat, Thing, ThingsSlice, Vec3 } from "../../core/world";
import { kindOf, qMul, qTurn, qUnit } from "./kinds";

export const holdsLiquid = (t: Thing): boolean => typeof t.data.fill === "number";
/** How far the glass leans from upright, radians. */
export const tiltOf = (t: Thing): number => Math.acos(Math.max(-1, Math.min(1, qTurn(t.q, [0, 1, 0])[1])));
/** The most a glass of this shape can hold when it leans this far: the liquid's level top reaches the lower rim. */
export const mostFillAt = (t: Thing, tilt: number): number => {
  const kind = kindOf(t.kind);
  const radius = kind.size[0] / 2;
  const tall = kind.size[1];
  if (tilt >= Math.PI / 2) return 0;
  const drop = Math.tan(tilt) * radius; // how far the level top's lower edge sits below its middle
  if (drop <= tall / 2) return Math.max(0, 1 - drop / tall);
  // Leant so far that the level top meets the bottom: a wedge is left.
  return Math.max(0, tall / (4 * drop));
};
/** The liquid of one glass: how full, how far the glass leans, and the height of its level top in the room. */
export const liquidOf = (t: Thing): { fill: number; tilt: number; topY: number; up: Vec3 } => {
  const fill = Number(t.data.fill ?? 0);
  const tall = kindOf(t.kind).size[1];
  const axis = qTurn(t.q, [0, 1, 0]);
  // The middle of the liquid's top lies on the glass's own axis, `fill` of the way up it.
  return { fill, tilt: tiltOf(t), topY: t.p[1] + axis[1] * tall * (fill - 0.5), up: [0, 1, 0] };
};
/** Every glass and bottle: what it leans past, it loses. Says "spill" with how much went. */
export const stepLiquids = (things: ThingsSlice): void => {
  for (const t of things.list) {
    if (!holdsLiquid(t) || t.where === "away") continue;
    const fill = Number(t.data.fill);
    if (fill <= 0) continue;
    const most = mostFillAt(t, tiltOf(t));
    if (most < fill - 1e-9) {
      things.happened.push({ what: "spill", id: t.id, at: [t.p[0], t.p[1], t.p[2]], speed: fill - most, on: String(t.data.on) });
      t.data.fill = most;
    }
  }
};

export interface SalSipGlassRow {
  /** Last step of the opening `glass_grab` hold on the table (glass lifts off on `grab + 1`). */
  grab: number;
  /** First step of the closing `glass_grab` hold back on the table (0.00 mm return to rest). */
  back: number;
  /** Expected total puppet steps in the clip; leaves glass on table if the clip length differs. */
  steps: number;
}

/**
 * Step windows during which built Sal lifts and carries `glass.Sal` in his left hand (`holds.L`),
 * aligned to the `glass_grab` beats of `pipeline/blender/sal/actions.json` for `sal.action.sip.1..3`.
 * At `step <= grab` and `step >= back`, `holds.L` is either away from the glass or parked at the exact
 * `glass_grab` pose, so the glass sits at its exact table rest pose with 0.00 mm handoff/return jump.
 */
export const SAL_SIP_GLASS_STEPS: Readonly<Record<string, SalSipGlassRow>> = {
  "sal.action.sip.1": { grab: 12, back: 42, steps: 60 },
  "sal.action.sip.2": { grab: 11, back: 54, steps: 72 },
  "sal.action.sip.3": { grab: 10, back: 25, steps: 42 },
};

/** Returns the sip-glass step window when `now` is playing one of Sal's sip performances of matching length. */
export const salSipGlassRow = (
  now: Readonly<{ name: string; step: number; as: string }>,
  clipSteps?: number,
): SalSipGlassRow | null => {
  if (now.as !== "PLAYS") return null;
  const row = SAL_SIP_GLASS_STEPS[now.name];
  if (!row) return null;
  if (clipSteps !== undefined && clipSteps !== row.steps) return null;
  return row;
};

/** True when built Sal is actively carrying `glass.Sal` off the felt in his left hand (`holds.L`). */
export const salHoldsGlassAt = (
  now: Readonly<{ name: string; step: number; as: string }>,
  clipSteps?: number,
): boolean => {
  const row = salSipGlassRow(now, clipSteps);
  return row !== null && now.step > row.grab && now.step < row.back;
};

/**
 * Pose of Sal's whiskey glass rigidly carried in `holds.L` from its table rest pose `rest`.
 * `holdLAtGrab` is the pose of `holds.L` (in room space) at the performance's `grab` step;
 * `holdLNow` is its pose at the current step. When `holdLNow === holdLAtGrab`, returns `rest`
 * to 0.000 mm. If `feltY` is given, clamps the glass's lowest rim/base point to `>= feltY`
 * so settle overshoot near return never dips into the felt.
 */
export const salSipGlassPose = (
  holdLNow: Readonly<Pose>,
  holdLAtGrab: Readonly<Pose>,
  rest: Readonly<Pose>,
  feltY?: number,
): Pose => {
  const q0 = holdLAtGrab.q;
  const q0Inv: Quat = [-q0[0], -q0[1], -q0[2], q0[3]];
  const dq = qUnit(qMul(holdLNow.q, q0Inv));
  const q = qUnit(qMul(dq, rest.q));
  const d0: Vec3 = [rest.p[0] - holdLAtGrab.p[0], rest.p[1] - holdLAtGrab.p[1], rest.p[2] - holdLAtGrab.p[2]];
  const d1 = qTurn(dq, d0);
  const p: Vec3 = [holdLNow.p[0] + d1[0], holdLNow.p[1] + d1[1], holdLNow.p[2] + d1[2]];
  if (feltY !== undefined) {
    const kind = kindOf("glass");
    const axis = qTurn(q, [0, 1, 0]);
    const sinTilt = Math.sqrt(Math.max(0, 1 - axis[1] * axis[1]));
    const lowestY = p[1] - (kind.size[1] / 2) * Math.abs(axis[1]) - (kind.size[0] / 2) * sinTilt;
    if (lowestY < feltY) p[1] += feltY - lowestY;
  }
  return { p, q };
};

