import type { Quat, Vec3 } from "../core/world";
import { rot } from "./math";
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
