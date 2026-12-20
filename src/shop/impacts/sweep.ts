import type { Quat, Thing, Vec3 } from "../../core/world";
import { KINDS, qTurn } from "../../scenes/table/kinds";
import { sameHeldFlight, type HeldImpact } from "../../scenes/table/mounted/target";
import { rocketPoseAt, type RocketPose, type ShopRocket } from "../rocket";

const axes = (q: Quat) => [qTurn(q, [1, 0, 0]), qTurn(q, [0, 1, 0]), qTurn(q, [0, 0, 1])];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 =>
  [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const extent = (axis: Vec3, basis: Vec3[], size: Vec3) =>
  basis.reduce((sum, v, i) => sum + Math.abs(dot(axis, v)) * size[i], 0) / 2;
const rod = KINDS.bottle_rocket.size;

/** Lower bound on separation. Positive means NO contact. A circumsphere alone
 * can reject, never accept. Check all 15 separating axes for box against box. */
function separation(pose: RocketPose, t: Thing, basis: Vec3[]): number {
  const d: Vec3 = [t.p[0] - pose.p[0], t.p[1] - pose.p[1], t.p[2] - pose.p[2]];
  const size = KINDS[t.kind].size, a = axes(pose.q);
  if (t.kind === "ball") {
    const delta = a.map((v, i) => Math.max(0, Math.abs(dot(v, d)) - rod[i] / 2));
    return Math.hypot(...delta) - size[0] / 2;
  }
  let gap = -Infinity;
  for (const n of [...a, ...basis, ...a.flatMap(v => basis.map(b => cross(v, b)))]) {
    const len = Math.hypot(...n);
    if (len < 1e-10) continue;
    gap = Math.max(gap, (Math.abs(dot(n, d)) - extent(n, a, rod) - extent(n, basis, size)) / len);
  }
  return gap;
}

/** Search the actual curved, rotating path, not an expanded chord or just the
 * two frames. Bisect close intervals to 1/1024 tick; never turn uncertainty
 * into a kick. Only an intersecting flight pose is a witness. In particular
 * the final horizontal, spent pose isn't swept sideways through the room. */
export function sweptContact(r: ShopRocket, tick: number, t: Thing): boolean {
  if (!r.mounted || tick <= r.since || tick > r.until) return false;
  return intersects(r, tick, t);
}

export function heldContact(event: HeldImpact, r: ShopRocket, tick: number, t: Thing): boolean {
  return t.where === "floor" && sameHeldFlight(event, r) && tick > r.since && tick <= r.until && intersects(r, tick, t);
}

function intersects(r: ShopRocket, tick: number, t: Thing): boolean {
  const basis = axes(t.q), reach = (Math.hypot(...rod) + Math.hypot(...KINDS[t.kind].size)) / 2;
  // Generous travel budget for pruning: 32 m per normalized flight (1.9 m
  // horizontal run, quadratic rise/fall and the 14 cm half-stick turning).
  const travel = 32 / (r.until - r.since);
  function search(mid: number, half: number): boolean {
    const pose = rocketPoseAt(r, mid);
    if (pose.phase !== "flight" ||
        Math.hypot(pose.p[0] - t.p[0], pose.p[1] - t.p[1], pose.p[2] - t.p[2]) > reach + travel * half) return false;
    const gap = separation(pose, t, basis);
    if (gap <= 0) return true;
    if (gap > travel * half || half <= 1 / 2048) return false;
    return search(mid - half / 2, half / 2) || search(mid + half / 2, half / 2);
  }
  return (tick < r.until && separation(rocketPoseAt(r, tick), t, basis) <= 0) || search(tick - 0.5, 0.5);
}
