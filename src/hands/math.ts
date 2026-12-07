// Small vector and rotation arithmetic on plain arrays, so the hands run in Node with no three.js
// (src/core/CONTRACT.md, section C: init and step load in a test with no browser).
import type { Pose, Quat, Vec3 } from "../core/world";

export const v3 = (x = 0, y = 0, z = 0): Vec3 => [x, y, z];
export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const dist = (a: Vec3, b: Vec3) => len(sub(a, b));
export const norm = (a: Vec3): Vec3 => {
  const l = len(a);
  return Number.isFinite(l) && l > 1e-12 ? scale(a, 1 / l) : [0, 0, 0];
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (v: number, lo: number, hi: number) => (Number.isNaN(v) ? lo : Math.min(hi, Math.max(lo, v)));
export const clamp01 = (v: number) => clamp(v, 0, 1);
/** Slow at both ends, fastest in the middle. */
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export const qNorm = (q: Quat): Quat => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  if (!Number.isFinite(l) || l < 1e-12) return [0, 0, 0, 1];
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
/** Normalizes `q` only when non-finite or off unit length (> 1e-6), preserving bit-exact unit quaternions. */
export const qSafe = (q: Quat): Quat => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  if (!Number.isFinite(l) || l < 1e-12) return [0, 0, 0, 1];
  return Math.abs(l - 1) > 1e-6 ? [q[0] / l, q[1] / l, q[2] / l, q[3] / l] : [q[0], q[1], q[2], q[3]];
};
// KEPT ARRAYS (the lead's B2023, 3). qMul, qAxis, rot and toRoom take a last array to write their answer into and
// then make no array at all; handed none, they make the one array that is their answer. The sums are the ones that
// stood here before, in the same order, so every number is the same bit for bit (tests/hands.makers-alloc). Each
// reads all it needs before it writes, so the kept array may be one of the arrays it reads.
export const qMul = (a: Quat, b: Quat, out?: Quat): Quat => {
  const x = a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1];
  const y = a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0];
  const z = a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3];
  const w = a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2];
  if (!out) return [x, y, z, w];
  out[0] = x;
  out[1] = y;
  out[2] = z;
  out[3] = w;
  return out;
};
export const qConj = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
export const qAxis = (axis: Vec3, angle: number, out?: Quat): Quat => {
  // norm(axis), in numbers: the axis times one over its length, or nothing where it has no length
  const l = Math.hypot(axis[0], axis[1], axis[2]);
  const has = Number.isFinite(l) && l > 1e-12;
  const k = 1 / l;
  const s = Math.sin(angle / 2);
  const x = (has ? axis[0] * k : 0) * s;
  const y = (has ? axis[1] * k : 0) * s;
  const z = (has ? axis[2] * k : 0) * s;
  const w = Math.cos(angle / 2);
  if (!out) return [x, y, z, w];
  out[0] = x;
  out[1] = y;
  out[2] = z;
  out[3] = w;
  return out;
};
export const rot = (q: Quat, v: Vec3, out?: Vec3): Vec3 => {
  const ux = q[0];
  const uy = q[1];
  const uz = q[2];
  const vx = v[0];
  const vy = v[1];
  const vz = v[2];
  // t = scale(cross(u, v), 2)
  const tx = (uy * vz - uz * vy) * 2;
  const ty = (uz * vx - ux * vz) * 2;
  const tz = (ux * vy - uy * vx) * 2;
  // add(add(v, scale(t, q[3])), cross(u, t))
  const x = vx + tx * q[3] + (uy * tz - uz * ty);
  const y = vy + ty * q[3] + (uz * tx - ux * tz);
  const z = vz + tz * q[3] + (ux * ty - uy * tx);
  if (!out) return [x, y, z];
  out[0] = x;
  out[1] = y;
  out[2] = z;
  return out;
};
export const qSlerp = (a: Quat, b: Quat, t: number): Quat => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let bb = b;
  if (d < 0) {
    d = -d;
    bb = [-b[0], -b[1], -b[2], -b[3]];
  }
  if (d > 0.9995) return qNorm([lerp(a[0], bb[0], t), lerp(a[1], bb[1], t), lerp(a[2], bb[2], t), lerp(a[3], bb[3], t)]);
  const th = Math.acos(d);
  const s = Math.sin(th);
  const wa = Math.sin((1 - t) * th) / s;
  const wb = Math.sin(t * th) / s;
  return [a[0] * wa + bb[0] * wb, a[1] * wa + bb[1] * wb, a[2] * wa + bb[2] * wb, a[3] * wa + bb[3] * wb];
};
/** The angle between two rotations, radians. */
export const qAngle = (a: Quat, b: Quat) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
/** A point of a pose's own frame, in room space. */
export const toRoom = (pose: Pose, local: Vec3, out?: Vec3): Vec3 => {
  const px = pose.p[0];
  const py = pose.p[1];
  const pz = pose.p[2];
  const r = rot(pose.q, local, out);
  r[0] = px + r[0];
  r[1] = py + r[1];
  r[2] = pz + r[2];
  return r;
};
export const toLocal = (pose: Pose, room: Vec3): Vec3 => rot(qConj(pose.q), sub(room, pose.p));
export const copyPose = (pose: Pose): Pose => ({ p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] });
/** Numbers rounded to a tenth of a micrometre: keeps the world's JSON short and equal across machines. */
export const tidy = (v: number) => Math.round(v * 1e7) / 1e7;
export const tidy3 = (a: Vec3): Vec3 => [tidy(a[0]), tidy(a[1]), tidy(a[2])];
export const tidyQ = (q: Quat): Quat => [tidy(q[0]), tidy(q[1]), tidy(q[2]), tidy(q[3])];
