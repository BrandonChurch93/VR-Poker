import { add, dot, rot, scale, sub, toLocal } from "./math";
import type { Vec3 } from "../core/world";
import type { ThingShape } from "./port";

type Paper = ThingShape & { flatHalf: [number, number] };

// Separating axes of two flat rectangles. A shared edge alone has no
// supporting area, nor does a gap between otherwise overlapping sheets.
const supports = (a: Paper, b: Paper): boolean => {
  if (b.p[1] <= a.p[1] || Math.abs(b.p[1] - b.halfHeight - (a.p[1] + a.halfHeight)) > 1e-6) return false;
  const x = rot(a.q, [1, 0, 0]), z = rot(a.q, [0, 0, 1]);
  const u = rot(b.q, [1, 0, 0]), v = rot(b.q, [0, 0, 1]);
  const delta = sub(b.p, a.p);
  for (const axis of [x, z, u, v]) {
    const halfA = a.flatHalf[0] * Math.abs(dot(axis, x)) + a.flatHalf[1] * Math.abs(dot(axis, z));
    const halfB = b.flatHalf[0] * Math.abs(dot(axis, u)) + b.flatHalf[1] * Math.abs(dot(axis, v));
    if (Math.abs(dot(delta, axis)) >= halfA + halfB - 1e-9) return false;
  }
  return true;
};

// A photograph covers only the part of the sheet below it that its own
// rectangle obscures. Follow touching sheets, not creation order or ids.
export const exposedPrint = (
  base: ThingShape, shapes: readonly ThingShape[], from: Vec3, ray: Vec3,
  eligible: (s: ThingShape) => boolean,
): ThingShape => {
  if (base.kind !== "print" || ray[1] >= -1e-6) return base;
  const paper = (s: ThingShape): s is Paper => {
    if (s.kind !== "print" || s.where !== "table" || !s.flatHalf || !eligible(s)) return false;
    // Only a sheet laid flat. Yaw and either face are allowed.
    const tilt = s.q[0] ** 2 + s.q[2] ** 2;
    return Math.min(tilt, 1 - tilt) <= 1e-6;
  };
  const covers = (s: Paper) => {
    const t = (s.p[1] + s.halfHeight - from[1]) / ray[1];
    if (t <= 0) return false;
    const p = toLocal(s, add(from, scale(ray, t)));
    return Math.abs(p[0]) <= s.flatHalf[0] && Math.abs(p[2]) <= s.flatHalf[1];
  };
  if (!paper(base) || !covers(base)) return base;
  // A third print can reach back over the first where the second does not.
  // Only walk upward through physical contact; only pick along the ray.
  const connected = [base];
  let hit = base;
  for (const s of shapes.filter(paper).sort((a, b) => a.p[1] - b.p[1])) {
    if (!connected.some(lower => supports(lower, s))) continue;
    connected.push(s);
    if (covers(s)) hit = s;
  }
  return hit;
};
