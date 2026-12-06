// Small vector helpers for the stand-in puppets. Plain arrays, no three.js: this loads in Node.
export type V3 = [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3, fallback: V3 = [0, 0, 1]): V3 => {
  const l = len(a);
  return l < 1e-9 ? fallback : [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const clamp = (v: number, lo: number, hi: number): number => (Number.isNaN(v) ? lo : v < lo ? lo : v > hi ? hi : v);
/** Turns v about the unit axis by the angle (right-hand rule). */
export const turn = (v: V3, axis: V3, angle: number): V3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return add(add(mul(v, c), mul(cross(axis, v), s)), mul(axis, dot(axis, v) * (1 - c)));
};
/** Rounds to a tenth of a millimetre, so a pose written down is the same text on every machine. */
export const tidy = (v: number): number => Math.round(v * 10000) / 10000;
export const tidy3 = (a: V3): V3 => [tidy(a[0]), tidy(a[1]), tidy(a[2])];
export const UP: V3 = [0, 1, 0];
