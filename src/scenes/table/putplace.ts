// THE STACK LET GO WITH ITS OUTLINE IN A STACK THAT LIES BESIDE IT (the lead's B10419, Dec 17, 2026: "Separate
// proposal for the rotated put-back: destination at actual yaw, nearest whole free outline compatible with
// support, other pieces never nudged"; B10525: "Prioritize the real put-back intersection fix; don't freeze
// everything to keep it from moving").
//
// WHAT IT ANSWERS. A stack let go over the felt is laid by what lies under its MIDDLE (queries.ts layOnWhatLies,
// things.ts pileAt and holdsUnder); its outline, turned as the hand turned it, is asked of pot stacks only. So a
// stack a controller's hand put back on its own pile turned 20 degrees further than it had lain came to rest at
// its pile's height with a corner in the top stack of the pile beside it, which lies at the same height
// (MEASURED, tests/table.award-early-pickup, YC0: Donnie.12 at rest turned -142.9 deg where it had lain turned
// -162.9, its outline in Sal.12, 86.8 mm off; YE130: laid on the felt with its end in nine stacks of his pile).
//
// `wholeFreeNear` reads the list and writes nothing: the place nearest the asked one where the stack, AT THE YAW
// IT HAS, lies with its whole outline clear of every lying stack that reaches higher than its underside there
// (the table's own pileAt says what it lies on there; never on a higher thing than at the asked place). The ways
// tried are the exact carries that part two turned rectangles along their own sides (no clearance is added: the
// outlines end up touching), one after another to three deep, nearest first, no farther than the stack is long.
// No other thing is moved. Null where
// there is no such place, where the asked place is past the player's line (a wager's place is not changed), or
// where the place found would be past it, off the felt, or at a thing that stands: the caller does what it did.
import type { Thing } from "../../core/world";
import { hyp2 } from "./hyp";
import { KINDS, yawOf } from "./kinds";
import { TABLE } from "./layout";
import { footprintOf, gapBetween, shapeAt } from "./landing";
import { groundYAt, halfOf, isFlat, pileAt, stacksMeet } from "./things";
import { isPastLineOf } from "./money";

type Flat = [number, number];

/** As things.ts turns a box: its long side lies along (c, -s), its short side along (s, c). */
const sides = (yaw: number): [Flat, Flat] => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [[c, -s], [s, c]];
};

/**
 * Two stacks' outlines as they are turned: `depth`, the least distance one must be carried for the outlines to
 * part (0 where they do not meet); `push`, that carry for the first of the two; `area`, what the outlines share.
 */
export const outlineOverlap = (ax: number, az: number, ayaw: number, bx: number, bz: number, byaw: number): { depth: number; push: Flat; area: number; pushes: Flat[] } => {
  const hx = KINDS.stack!.size[0] / 2, hz = KINDS.stack!.size[2] / 2;
  const [al, as] = sides(ayaw), [bl, bs] = sides(byaw);
  const dx = ax - bx, dz = az - bz;
  let depth = Infinity;
  let push: Flat = [0, 0];
  const pushes: Flat[] = [];
  for (const n of [al, as, bl, bs]) {
    const reach = hx * (Math.abs(n[0] * al[0] + n[1] * al[1]) + Math.abs(n[0] * bl[0] + n[1] * bl[1])) + hz * (Math.abs(n[0] * as[0] + n[1] * as[1]) + Math.abs(n[0] * bs[0] + n[1] * bs[1]));
    const along = dx * n[0] + dz * n[1];
    const gap = reach - Math.abs(along);
    if (gap <= 0) return { depth: 0, push: [0, 0], area: 0, pushes: [] };
    // either way along this side parts them: the short way, and the long way round
    const near = along >= 0 ? 1 : -1;
    pushes.push([n[0] * near * gap, n[1] * near * gap], [-n[0] * near * (reach + Math.abs(along)), -n[1] * near * (reach + Math.abs(along))]);
    if (gap < depth) { depth = gap; push = [n[0] * near * gap, n[1] * near * gap]; }
  }
  // what they share: the first's corners cut by the second's four sides
  let poly: Flat[] = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [ax + al[0] * hx * u! + as[0] * hz * v!, az + al[1] * hx * u! + as[1] * hz * v!]);
  for (const [n, h] of [[bl, hx], [[-bl[0], -bl[1]] as Flat, hx], [bs, hz], [[-bs[0], -bs[1]] as Flat, hz]] as [Flat, number][]) {
    const inside = (p: Flat) => (p[0] - bx) * n[0] + (p[1] - bz) * n[1] <= h;
    const out: Flat[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!, q = poly[(i + 1) % poly.length]!;
      const pin = inside(p), qin = inside(q);
      if (pin) out.push(p);
      if (pin !== qin) {
        const dp = (p[0] - bx) * n[0] + (p[1] - bz) * n[1] - h, dq = (q[0] - bx) * n[0] + (q[1] - bz) * n[1] - h;
        const t = dp / (dp - dq);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    poly = out;
    if (poly.length < 3) break;
  }
  let area = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i]!, q = poly[(i + 1) % poly.length]!; area += p[0] * q[1] - q[0] * p[1]; }
  return { depth, push, area: Math.abs(area) / 2, pushes };
};

const lyingStack = (g: Thing, self: Thing): boolean =>
  g !== undefined && g.id !== self.id && g.kind === "stack" && g.where === "table" && g.heldBy === null && g.data.path !== true;

/**
 * The most places one call reads (B10568: "Bound time/search under a crowded scene"; B10576). A place read costs
 * one pass over the list; a call is made once, at a let-go. Past it there is no answer and the caller does what
 * it did. A count of work, not a distance, a clearance or a delay.
 */
export const MOST_PLACES_READ = 64;
/** What a call did, for a caller that asks: the places it read, and the carries left out as the same as one it had (a way or a place, to the last bit). */
export type Work = { read: number; same: number };

/**
 * The carries that take the stack at `at`, turned `yaw`, clear of ALL of `hits` at once: along each side of its
 * own and of each of them, both ways, the least way at which it has parted from every one of them (two turned
 * rectangles part when they are apart along a side of either; no clearance is added, they end up touching).
 * One carry a direction, whatever the number of stacks: a tower of ten at one place gives the carries of one.
 */
const carriesClearOf = (at: Flat, yaw: number, hits: readonly Thing[], work?: Work): Flat[] => {
  const hx = KINDS.stack!.size[0] / 2, hz = KINDS.stack!.size[2] / 2;
  const [al, as] = sides(yaw);
  const pairs = hits.map((g) => {
    const [bl, bs] = sides(yawOf(g.q));
    const dx = at[0] - g.p[0], dz = at[1] - g.p[2];
    const axes = [al, as, bl, bs].map((m) => ({
      m,
      reach: hx * (Math.abs(m[0] * al[0] + m[1] * al[1]) + Math.abs(m[0] * bl[0] + m[1] * bl[1])) + hz * (Math.abs(m[0] * as[0] + m[1] * as[1]) + Math.abs(m[0] * bs[0] + m[1] * bs[1])),
      along: dx * m[0] + dz * m[1],
    }));
    return { bl, bs, axes };
  });
  const ways: Flat[] = [];
  const seen = new Set<string>();
  const way = (n: Flat): void => {
    const key = `${n[0]},${n[1]}`;
    if (seen.has(key)) { if (work) work.same++; return; }
    seen.add(key);
    ways.push(n);
  };
  for (const n of [al, as]) { way(n); way([-n[0], -n[1]]); }
  for (const q of pairs) for (const n of [q.bl, q.bs]) { way(n); way([-n[0], -n[1]]); }
  const out: Flat[] = [];
  for (const n of ways) {
    let most = 0;
    for (const q of pairs) {
      let least = Infinity;
      for (const a of q.axes) {
        const c = n[0] * a.m[0] + n[1] * a.m[1];
        if (c > 1e-12) least = Math.min(least, (a.reach - a.along) / c);
        else if (c < -1e-12) least = Math.min(least, (a.reach + a.along) / -c);
      }
      most = Math.max(most, least);
    }
    // (a hair past touching, one part in a thousand million of the carry, so that the sum's last bits do not read as meeting)
    if (Number.isFinite(most) && most > 0) out.push([at[0] + n[0] * most * (1 + 1e-9), at[1] + n[1] * most * (1 + 1e-9)]);
  }
  return out;
};

/**
 * The lying stacks that reach higher than the underside `self` would have at (x, z), turned `yaw`, and whose
 * outlines meet its own: those it would lie in, and those of the same heap that would hang over it (a hand from
 * above lays nothing under one).
 */
export const inItsLayer = (list: readonly Thing[], self: Thing, x: number, z: number, yaw: number): Thing[] => {
  const under = groundYAt(x, z) + pileAt(list, self, x, z);
  return list.filter((g) => lyingStack(g, self) && g.p[1] + halfOf(g) > under + 1e-6 && stacksMeet(x, z, yaw, g.p[0], g.p[2], yawOf(g.q)));
};

/** How far from the table's middle the stack's farthest corner is at `at`, turned `yaw`. */
const reachesOut = (at: Flat, yaw: number): number => {
  let most = 0;
  for (const c of shapeAt(KINDS.stack!, at[0], at[1], yaw)) most = Math.max(most, hyp2(c[0], c[1]));
  return most;
};
/**
 * May the stack lie at `at` at all: on his side of his line, no farther out than `edge` (the felt's edge, or
 * as far out as it reaches at the asked place where that is past it: a stack up on his pile), and its outline in the outline
 * of no thing that is not flat (a glass, the keys, a roll, a die; the table's own outlines: landing.ts, shapeAt,
 * footprintOf, gapBetween) and that reaches higher than its underside there.
 */
const mayLie = (list: readonly Thing[], self: Thing, at: Flat, yaw: number, under: number, edge: number): boolean => {
  if (isPastLineOf("You", at) || reachesOut(at, yaw) > edge) return false;
  const mine = shapeAt(KINDS.stack!, at[0], at[1], yaw);
  for (const g of list) {
    if (!g || g.id === self.id || g.where !== "table" || g.heldBy !== null || isFlat(g) || !(g.p[1] + halfOf(g) > under + 1e-6)) continue;
    if (gapBetween(mine, footprintOf(g)) <= 0) return false;
  }
  return true;
};

/**
 * A controller can open on the raised rail with the far end of the stack over
 * the award (YE130). The centre is not over the pile. A straight fall there
 * cuts through it. Only for that conflict, try nearby places along the rail,
 * alternating directions, nearest first. Keep at least the short half-width
 * supported on either side of the centre, and never increase the overhang.
 * This is not a request to send money to an arbitrary point on the rail.
 */
export const railFreeNear = (
  list: readonly Thing[], self: Thing, yaw: number, clearAbove: (at: Flat) => boolean, work?: Work,
): Flat | null => {
  const [x, , z] = self.p;
  const r = hyp2(x, z);
  if (self.kind !== "stack" || self.owner !== "You" || self.heldBy === null ||
      !(r > TABLE.feltRadius && r <= TABLE.radius) || !Number.isFinite(yaw) || isPastLineOf("You", [x, z])) return null;
  if (work) work.read = 1;
  if (inItsLayer(list, self, x, z, yaw).length === 0) return null;
  const [length, , width] = KINDS.stack!.size;
  const hx = length / 2, hz = width / 2;
  const inner = TABLE.feltRadius + hz;
  const lane = Math.max(inner, Math.min(r, TABLE.radius - hz));
  const edge = Math.max(TABLE.radius, reachesOut([x, z], yaw));
  const base = TABLE.feltY + TABLE.railRise;
  const under = base + pileAt(list, self, x, z);
  const start = Math.atan2(z, x);
  const increment = length / (Math.ceil(MOST_PLACES_READ / 2) * lane);
  for (let i = 1; i < MOST_PLACES_READ; i++) {
    // If the centre needs bringing onto the lane, first try that move alone.
    const k = lane === r ? i : i - 1;
    const angle = start + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * increment;
    // At a different angle a corner can hang farther out even at the same
    // radius. Its squared distance is d² + 2dh + hx² + hz², where h is
    // its radial projection. Slide inward just enough to keep it in bounds.
    const h = hx * Math.abs(Math.cos(angle + yaw)) + hz * Math.abs(Math.sin(angle + yaw));
    const limit = Math.sqrt(edge * edge - hx * hx - hz * hz + h * h) - h;
    const d = Math.min(lane, limit - 1e-9);
    if (d < inner) continue;
    const at: Flat = [d * Math.cos(angle), d * Math.sin(angle)];
    if (hyp2(at[0] - x, at[1] - z) > length) continue;
    if (work) work.read = i + 1;
    const top = base + pileAt(list, self, at[0], at[1]);
    if (top > under + 1e-6 || !mayLie(list, self, at, yaw, top, edge)) continue;
    if (!inItsLayer(list, self, at[0], at[1], yaw).length && clearAbove(at)) return at;
  }
  return null;
};

/**
 * Nearest first: the places are read in the order of their distance from the asked one, and the first clear one
 * read is the answer. A place is followed further (the carries that part it from each stack it meets, the short
 * way along each side of the two) to three carries deep, and no farther from the asked place than the stack is
 * long: farther than that it is not put back there, and the caller does what it did.
 */
export const wholeFreeNear = (list: readonly Thing[], self: Thing, x: number, z: number, yaw: number, out?: Work): { at: Flat; moved: number; under: number; tried: number } | null => {
  if (self.kind !== "stack" || !Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(yaw) || isPastLineOf("You", [x, z])) return null;
  const under = TABLE.feltY + pileAt(list, self, x, z);
  const far = KINDS.stack!.size[0];
  const edge = Math.max(TABLE.feltRadius, reachesOut([x, z], yaw));
  const open: { at: Flat; d: number; deep: number }[] = [{ at: [x, z], d: 0, deep: 0 }];
  // (a place is read once: stacks lying at one place, turned alike, give the same carries to the last bit, and
  // a tower of ten of them would otherwise put each carry in the list ten times at every depth; B10576)
  const seen = new Set<string>([`${x},${z}`]);
  let tried = 0;
  while (open.length > 0) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (open[i]!.d < open[k]!.d) k = i;
    const c = open[k]!;
    open[k] = open[open.length - 1]!;
    open.pop();
    if (tried === MOST_PLACES_READ) return null;
    tried++;
    if (out) out.read = tried;
    const at = c.at;
    // never onto a higher thing than at the asked place
    const top = TABLE.feltY + pileAt(list, self, at[0], at[1]);
    if (top > under + 1e-6) continue;
    const hit = inItsLayer(list, self, at[0], at[1], yaw);
    if (hit.length === 0) {
      // (the asked place itself, clear: the answer, whatever else stands there, as before)
      if (c.deep === 0) return { at, moved: 0, under, tried };
      if (mayLie(list, self, at, yaw, top, edge)) return { at, moved: c.d, under: top, tried };
      continue;
    }
    if (c.deep === 3) continue;
    for (const n of carriesClearOf(at, yaw, hit, out)) {
      const d = hyp2(n[0] - x, n[1] - z);
      if (d > far) continue;
      const key = `${n[0]},${n[1]}`;
      if (seen.has(key)) { if (out) out.same++; continue; }
      seen.add(key);
      open.push({ at: n, d, deep: c.deep + 1 });
    }
  }
  return null;
};
