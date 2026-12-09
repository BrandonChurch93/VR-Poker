/**
 * Math.hypot's own numbers, to the last bit, without what Math.hypot makes.
 *
 * The engine's Math.hypot takes any count of numbers, so it makes a row for them on every call (V8: a row of
 * doubles, 32 bytes for two). MEASURED here, Dec 6, 2026, by V8's sampling of the heap (one sample every
 * 4,096 bytes, the collected counted), night.first of seed 2: of the 264.07 MB the table's set-up made, 68.50
 * MB were those rows (the lead's B2100, 3: the MB while the night is made, cause first). Headset: UNKNOWN;
 * the MB are Node's on this machine.
 *
 * These are V8's steps for two, three and four numbers written out (its builtin: the greatest of the sizes;
 * each size over it, squared; the squares summed Kahan's way; the root times the greatest), so a place, a gap
 * or a way that was read with Math.hypot is the same number read with these. tests/table.hyp.test.ts holds
 * them against Math.hypot bit for bit.
 */
const INF = Infinity;

/** Math.hypot(a, b). */
export const hyp2 = (a: number, b: number): number => {
  const x = a < 0 ? -a : a;
  const y = b < 0 ? -b : b;
  if (x === INF || y === INF) return INF;
  if (x !== x || y !== y) return NaN;
  const max = x > y ? x : y;
  if (max === 0) return 0;
  const n0 = x / max;
  const n1 = y / max;
  return Math.sqrt(n0 * n0 + n1 * n1) * max;
};

/** Math.hypot(a, b, c). */
export const hyp3 = (a: number, b: number, c: number): number => {
  const x = a < 0 ? -a : a;
  const y = b < 0 ? -b : b;
  const z = c < 0 ? -c : c;
  if (x === INF || y === INF || z === INF) return INF;
  if (x !== x || y !== y || z !== z) return NaN;
  let max = x > y ? x : y;
  if (z > max) max = z;
  if (max === 0) return 0;
  const n0 = x / max;
  const n1 = y / max;
  const n2 = z / max;
  const s0 = n0 * n0;
  const m1 = n1 * n1;
  const s1 = s0 + m1;
  const m2 = n2 * n2 - (s1 - s0 - m1);
  return Math.sqrt(s1 + m2) * max;
};

/** Math.hypot(a, b, c, d). */
export const hyp4 = (a: number, b: number, c: number, d: number): number => {
  const x = a < 0 ? -a : a;
  const y = b < 0 ? -b : b;
  const z = c < 0 ? -c : c;
  const w = d < 0 ? -d : d;
  if (x === INF || y === INF || z === INF || w === INF) return INF;
  if (x !== x || y !== y || z !== z || w !== w) return NaN;
  let max = x > y ? x : y;
  if (z > max) max = z;
  if (w > max) max = w;
  if (max === 0) return 0;
  const n0 = x / max;
  const n1 = y / max;
  const n2 = z / max;
  const n3 = w / max;
  const s0 = n0 * n0;
  const m1 = n1 * n1;
  const s1 = s0 + m1;
  const m2 = n2 * n2 - (s1 - s0 - m1);
  const s2 = s1 + m2;
  const m3 = n3 * n3 - (s2 - s1 - m2);
  return Math.sqrt(s2 + m3) * max;
};
