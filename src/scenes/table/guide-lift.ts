import type { Thing, Vec3 } from "../../core/world";
import { STEPS } from "./handsteps";
import { hyp2 } from "./hyp";
import { kindOf } from "./kinds";
import type { Flat } from "./layout";
import { MEN_SOLIDS } from "./things";

const distance = (a: Flat, b: Flat) => hyp2(b[0] - a[0], b[1] - a[1]);

// As for the floor ten, take the short arc between tangents. At most
// 0.15 rad per leg and another 60 mm between ticks: the 8 mm margin
// covers both chords. A guide already beside the post can be closer
// than its corner radius; start radially out, never snap it sideways.
function aroundPosts(kind: string, at: Vec3, hand: Vec3) {
  const [width, , depth] = kindOf(kind).size;
  const reach = hyp2(width, depth) / 2;
  const points: Flat[] = [[at[0], at[2]], [hand[0], hand[2]]];
  for (const m of MEN_SOLIDS) {
    const r = m.r + reach + 0.008;
    for (let i = points.length - 1; i > 0; i--) {
      const a = points[i - 1], b = points[i];
      const ax = a[0] - m.x, az = a[1] - m.z, bx = b[0] - m.x, bz = b[1] - m.z;
      // The nearest point is an endpoint: no approach through the post.
      if (ax * (bx - ax) + az * (bz - az) >= 0 || bx * (ax - bx) + bz * (az - bz) >= 0) continue;
      const turn = Math.atan2(ax * bz - az * bx, ax * bx + az * bz);
      const tangent = Math.acos(Math.min(1, r / hyp2(ax, az)));
      const arc = Math.abs(turn) - tangent - Math.acos(Math.min(1, r / hyp2(bx, bz)));
      if (arc <= 0) continue;
      const count = Math.ceil(arc / 0.15);
      const start = Math.atan2(az, ax) + Math.sign(turn) * tangent;
      for (let j = count; j >= 0; j--) {
        const u = start + Math.sign(turn) * arc * j / count;
        points.splice(i, 0, [m.x + r * Math.cos(u), m.z + r * Math.sin(u)]);
      }
    }
  }
  return points;
}

// Cache only the immutable geometry of one pickup per guide. A replay
// can seek directly to any tick, with or without a previous sample.
type Lift = { kind: string; at: Vec3; hand: Vec3; points: Flat[]; length: number; ticks: number };
const lifts = new WeakMap<Thing, Lift>();
const same = (a: Vec3, b: Vec3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
export function guideLift(t: Thing, at: Vec3, hand: Vec3, ticks: number): Lift {
  const old = lifts.get(t);
  if (old && old.kind === t.kind && same(old.at, at) && same(old.hand, hand)) return old;
  const points = aroundPosts(t.kind, at, hand);
  let length = Math.abs(hand[1] - at[1]);
  for (let i = 1; i < points.length; i++) length += distance(points[i - 1], points[i]);
  // Keep the original pickup clock unless even uniform motion would
  // exceed the step bound. The throw itself is never shortened.
  const lift: Lift = { kind: t.kind, at: [...at], hand: [...hand], points, length,
    ticks: Math.max(ticks, Math.ceil(length / (STEPS.stepMostM - 1e-9))) };
  lifts.set(t, lift);
  return lift;
}

export function detourAt({ at, hand, points, length, ticks }: Lift, n: number): Vec3 {
  if (n >= 0) return [...hand];
  if (n <= -ticks) return [...at];
  // Keep the sixth-length ramps where possible; shorten just the ramps
  // on a tight clock. Peak distance per tick is length / (ticks - ramp).
  const ramp = Math.max(0, Math.min(ticks / 6, ticks - length / (STEPS.stepMostM - 1e-9)));
  const t = ticks + n;
  const travel = t < ramp ? t * t / (2 * ramp) :
    -n < ramp ? ticks - ramp - n * n / (2 * ramp) : t - ramp / 2;
  let d = length * travel / (ticks - ramp);
  const rise = Math.abs(hand[1] - at[1]);
  if (d < rise) return [at[0], at[1] + Math.sign(hand[1] - at[1]) * d, at[2]];
  d -= rise;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], leg = distance(a, b);
    if (d < leg) return [a[0] + (b[0] - a[0]) * d / leg, hand[1], a[1] + (b[1] - a[1]) * d / leg];
    d -= leg;
  }
  return [...hand];
}
