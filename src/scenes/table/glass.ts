// GLASSES AND BOTTLES (kit/03-METHOD.md, Liquids): in this phase the level and the tilt only. A glass holds
// `data.fill` (0 empty to 1 full). Its liquid's top stays level with the room whatever way the glass is
// turned; a glass tilted further than its fill allows loses the rest by rule (and a glass knocked onto its
// side empties: things.ts). The drawn liquid, the pour and the wet felt are later phases.
import type { Thing, ThingsSlice, Vec3 } from "../../core/world";
import { hasKind, kindOf, qTurn, qUnit } from "./kinds";

const sanitizeFill = (raw: unknown): number => {
  const n = Number(raw);
  if (Number.isNaN(n)) return 0;
  if (!Number.isFinite(n)) return n > 0 ? 1 : 0;
  return Math.max(0, Math.min(1, n));
};

export const holdsLiquid = (t: Thing): boolean => Boolean(t && hasKind(t.kind) && t.data && typeof t.data.fill === "number");
/** How far the glass leans from upright, radians. */
export const tiltOf = (t: Thing): number => {
  const q = qUnit(t.q);
  const y = qTurn(q, [0, 1, 0])[1];
  return Number.isFinite(y) ? Math.acos(Math.max(-1, Math.min(1, y))) : 0;
};
/** The most a glass of this shape can hold when it leans this far: the liquid's level top reaches the lower rim. */
export const mostFillAt = (t: Thing, tilt: number): number => {
  const kind = kindOf(t.kind);
  const radius = kind.size[0] / 2;
  const tall = kind.size[1];
  const safeTilt = Number.isFinite(tilt) ? Math.max(0, tilt) : 0;
  if (safeTilt >= Math.PI / 2) return 0;
  const drop = Math.tan(safeTilt) * radius; // how far the level top's lower edge sits below its middle
  if (drop <= tall / 2) return Math.max(0, 1 - drop / tall);
  // Leant so far that the level top meets the bottom: a wedge is left.
  return Math.max(0, tall / (4 * drop));
};
/** The liquid of one glass: how full, how far the glass leans, and the height of its level top in the room. */
export const liquidOf = (t: Thing): { fill: number; tilt: number; topY: number; up: Vec3 } => {
  const fill = sanitizeFill(t.data?.fill ?? 0);
  const tall = kindOf(t.kind).size[1];
  const q = qUnit(t.q);
  const axis = qTurn(q, [0, 1, 0]);
  const py = Array.isArray(t.p) && Number.isFinite(t.p[1]) ? t.p[1] : 0;
  // The middle of the liquid's top lies on the glass's own axis, `fill` of the way up it.
  return { fill, tilt: tiltOf(t), topY: py + axis[1] * tall * (fill - 0.5), up: [0, 1, 0] };
};
/** Every glass and bottle: what it leans past, it loses. Says "spill" with how much went. */
export const stepLiquids = (things: ThingsSlice): void => {
  for (const t of things.list) {
    if (!holdsLiquid(t) || t.where === "away") continue;
    const raw = Number(t.data.fill);
    const fill = sanitizeFill(raw);
    if (fill !== raw || Number.isNaN(raw)) t.data.fill = fill;
    if (fill <= 0) continue;
    const most = mostFillAt(t, tiltOf(t));
    if (most < fill - 1e-9) {
      const px = Array.isArray(t.p) && Number.isFinite(t.p[0]) ? t.p[0] : 0;
      const py = Array.isArray(t.p) && Number.isFinite(t.p[1]) ? t.p[1] : 0;
      const pz = Array.isArray(t.p) && Number.isFinite(t.p[2]) ? t.p[2] : 0;
      things.happened.push({ what: "spill", id: t.id, at: [px, py, pz], speed: fill - most, on: String(t.data.on ?? "felt") });
      t.data.fill = most;
    }
  }
};
