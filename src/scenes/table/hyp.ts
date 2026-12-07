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
 *
 * WHAT COMES BACK FOR A SIZE WITHOUT END OR NOT A NUMBER is the size itself that was handed in (after its sign
 * is dropped), not the name `Infinity` or `NaN` read where the function ends. Those two ways out are never
 * taken on the table, and a name read on a way that was never taken left every number these gave in a box of
 * its own on the heap (16 bytes), also on the way that is always taken. MEASURED, Dec 7, 2026, by V8's
 * sampling of the heap, night.first of seed 2, one pass of the warm calls made again after the set-up
 * (tests/table.steady-alloc.test.ts, its fifth row): the frames these numbers come back in made 10.24 to 10.69
 * MB of a pass of 33.29 to 34.34 MB with the names read, and 0.68 to 0.71 MB of 20.93 to 21.83 MB with the
 * sizes handed back. Why the engine boxes them is STATED (it cannot tell what a name it never read will
 * give, so it keeps what comes back in the widest form), not proven; the MB are read. A size without end is
 * the same number whichever way it is named; a NaN is a NaN.
 * Headset: UNKNOWN; the MB are Node's on this machine, on the bundle esbuild makes; the page's build is not read.
 */
const INF = Infinity;

/** Math.hypot(a, b). */
export const hyp2 = (a: number, b: number): number => {
  const x = a < 0 ? -a : a;
  const y = b < 0 ? -b : b;
  if (x === INF) return x;
  if (y === INF) return y;
  if (x !== x) return x;
  if (y !== y) return y;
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
  if (x === INF) return x;
  if (y === INF) return y;
  if (z === INF) return z;
  if (x !== x) return x;
  if (y !== y) return y;
  if (z !== z) return z;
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
  if (x === INF) return x;
  if (y === INF) return y;
  if (z === INF) return z;
  if (w === INF) return w;
  if (x !== x) return x;
  if (y !== y) return y;
  if (z !== z) return z;
  if (w !== w) return w;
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
