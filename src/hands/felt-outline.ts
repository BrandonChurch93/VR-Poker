import type { Quat, Vec3 } from "../core/world";
import { rot } from "./math";
import { heldGlassPush, type GlassArms } from "./glass-arms";
import type { ThingShape } from "./port";

type Axis = [number, number];
/** The two level axes and half-spans of an object on the felt. A round
 * object without a more specific footprint gets a square around its disc. */
export type Outline = { c: Axis; half: Axis; x: Axis; z: Axis; far: number };
export const outlineOf = (p: Vec3, q: Quat, shape: Pick<ThingShape, "radius" | "flatHalf" | "rollHalf">): Outline => {
  const a = rot(q, [1, 0, 0]);
  const n = Math.hypot(a[0], a[2]);
  const size = shape.flatHalf ?? shape.rollHalf;
  const x: Axis = size && n > 1e-6 ? [a[0] / n, a[2] / n] : [1, 0];
  const half: Axis = size ?? [shape.radius, shape.radius];
  return { c: [p[0], p[2]], half, x, z: [-x[1], x[0]], far: Math.hypot(half[0], half[1]) };
};
const span = (o: Outline, l: Axis) =>
  o.half[0] * Math.abs(o.x[0] * l[0] + o.x[1] * l[1]) + o.half[1] * Math.abs(o.z[0] * l[0] + o.z[1] * l[1]);
/** Whether two outlines overlap or come within beside metres along all separating axes. */
export const outlinesMeet = (a: Outline, b: Outline, beside: number): boolean => {
  const dx = b.c[0] - a.c[0], dz = b.c[1] - a.c[1];
  for (const l of [a.x, a.z, b.x, b.z]) {
    if (Math.abs(dx * l[0] + dz * l[1]) > span(a, l) + span(b, l) + beside) return false;
  }
  return true;
};
/** Shortest translation of a out of b, with a small gap. Do not move
 * something that is already clear. Never rotate it or move its neighbour. */
export const offOutline = (a: Outline, b: Outline, gap: number): Vec3 | null => {
  const dx = a.c[0] - b.c[0], dz = a.c[1] - b.c[1];
  let least = Infinity;
  let out: Vec3 | null = null;
  for (const l of [a.x, a.z, b.x, b.z]) {
    const d = dx * l[0] + dz * l[1];
    const depth = span(a, l) + span(b, l) - Math.abs(d);
    if (depth <= 0) return null;
    if (depth < least) {
      least = depth;
      const by = (d < 0 ? -1 : 1) * (depth + gap);
      out = [l[0] * by, 0, l[1] * by];
    }
  }
  return out;
};

/** Shortest level distance from a disc to the turned rectangle, not its bounding circle. */
const discMeets = (band: Outline, dx: number, dz: number, r: number): boolean => {
  const x = Math.max(0, Math.abs(dx * band.x[0] + dz * band.x[1]) - band.half[0]);
  const z = Math.max(0, Math.abs(dx * band.z[0] + dz * band.z[1]) - band.half[1]);
  return x * x + z * z < r * r;
};

/** Same horizontal test for planning a carry and keeping the solid wrist clear. */
export const supportsStack = (band: Outline, t: ThingShape, beside = 0): boolean => {
  const dx = t.p[0] - band.c[0], dz = t.p[2] - band.c[1];
  if (t.kind === "roll" && !t.rollHalf) return discMeets(band, dx, dz, t.radius + beside);
  const half = t.flatHalf ?? t.rollHalf;
  const reach = band.far + (half ? Math.hypot(half[0], half[1]) : Math.SQRT2 * t.radius) + Math.SQRT2 * beside;
  return dx * dx + dz * dz <= reach * reach && outlinesMeet(band, outlineOf(t.p, t.q, t), beside);
};

/** A stack is supported by its turned outline, including the ends of a
 * sideways bill roll. A port without the roll dimensions supplies a disc. */
export type StackClearance = { turn: Quat; shape: ThingShape; supports: readonly ThingShape[] };
export const stackLift = (centre: Vec3, { turn, shape, supports }: StackClearance): number => {
  let floor = centre[1] - shape.halfHeight;
  let band: Outline | undefined;
  for (const t of supports) {
    const top = t.p[1] + t.halfHeight;
    if (top <= floor) continue;
    band ??= outlineOf(centre, turn, shape);
    if (!supportsStack(band, t)) continue;
    floor = top;
  }
  return floor - (centre[1] - shape.halfHeight);
};

/** Keep a held glass above the cash and beside a glass it reached from the side. */
export type GlassClearance = Pick<StackClearance, "shape" | "supports"> & { arms?: GlassArms };
export const glassPush = (centre: Vec3, { shape, supports, arms }: GlassClearance): Vec3 | null => {
  const bottom = centre[1] - shape.halfHeight;
  let floor = bottom;
  let aside = arms ? heldGlassPush(arms, shape.p, centre, shape.radius, shape.halfHeight) : null;
  let deepest = aside ? Math.hypot(...aside) : 0;
  for (const t of supports) {
    const top = t.p[1] + t.halfHeight;
    const dx = centre[0] - t.p[0], dz = centre[2] - t.p[2];
    if (t.kind === "glass") {
      // The table encloses a round base with a circumscribed 16-gon. Keep
      // the previous side on lateral entry; only land on a rim from above.
      const span = (shape.radius + t.radius) / Math.cos(Math.PI / 16) + 1e-6;
      if (dx * dx + dz * dz >= span * span) continue;
      // Hold that side through the last upward step too: the interpolated
      // base must clear the rim before the wrist can cross it.
      const x = shape.p[0] - t.p[0], z = shape.p[2] - t.p[2];
      const r = Math.hypot(x, z);
      if (shape.p[1] - shape.halfHeight < top - 1e-6 && r > 1e-6) {
        const depth = span - (x * dx + z * dz) / r;
        if (depth > deepest) {
          deepest = depth;
          aside = [x * depth / r, 0, z * depth / r];
        }
      } else floor = Math.max(floor, top);
      continue;
    }
    if (top <= floor) continue;
    const meets = t.flatHalf || t.rollHalf
      ? discMeets(outlineOf(t.p, t.q, t), dx, dz, shape.radius)
      : dx * dx + dz * dz < (shape.radius + t.radius) ** 2;
    if (meets) floor = top;
  }
  return floor - bottom > deepest ? [0, floor - bottom, 0] : aside;
};
