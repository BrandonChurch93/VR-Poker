import { add, scale, toLocal } from "./math";
import type { Vec3 } from "../core/world";
import type { ThingShape } from "./port";

// A photograph covers only the part of the sheet below it that its own
// rectangle obscures. Follow touching sheets, not creation order or ids.
export const exposedPrint = (
  base: ThingShape, shapes: readonly ThingShape[], from: Vec3, ray: Vec3,
  eligible: (s: ThingShape) => boolean,
): ThingShape => {
  if (base.kind !== "print" || ray[1] >= -1e-6) return base;
  const covers = (s: ThingShape) => {
    if (s.kind !== "print" || s.where !== "table" || !s.flatHalf || !eligible(s)) return false;
    // Only a sheet laid flat. Yaw and either face are allowed.
    const tilt = s.q[0] ** 2 + s.q[2] ** 2;
    if (Math.min(tilt, 1 - tilt) > 1e-6) return false;
    const t = (s.p[1] + s.halfHeight - from[1]) / ray[1];
    if (t <= 0) return false;
    const p = toLocal(s, add(from, scale(ray, t)));
    return Math.abs(p[0]) <= s.flatHalf[0] && Math.abs(p[2]) <= s.flatHalf[1];
  };
  if (!covers(base)) return base;
  let top = base;
  for (;;) {
    const next = shapes.find(s => s.p[1] > top.p[1] &&
      Math.abs(s.p[1] - s.halfHeight - (top.p[1] + top.halfHeight)) <= 1e-6 && covers(s));
    if (!next) return top;
    top = next;
  }
};
