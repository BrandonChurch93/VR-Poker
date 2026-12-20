// WHERE THE THING VINCE TOOK IS, TICK BY TICK (the lead's B8211 and B8215, Dec 15, 2026: "expose a deterministic
// in-hand position for your existing renderer and my solver, moving the item from source via a reachable catch
// (-0.45, 1.00, 0.26) at since+48 to p at since+116 ... Leave p the final resting point; export a pure helper
// keptAt(row, tick) in src/shop/kept.ts for us to share").
//
// The take itself is on one tick as before (src/shop/vincekeeps.ts: the thing leaves the player's hand and is away
// in the table on the next step). What is HERE is where it is DRAWN while he has it: the shop's drawer puts it at
// keptAt(row, the tick drawn) and the men's solver aims his hand at the same point. From `source` (where it was on
// the tick he took it) it goes straight to KEPT.catchAt, where his hand meets it KEPT.catchTicks on; from there
// straight to `p`, where it lies from KEPT.restTicks on until it is given back. Each leg eased in and out (the
// speed 0 at both ends). Nothing here pushes anything: a drawn place only. Pure: no world, no clock, no chance.
import type { Thing, Vec3 } from "../core/world";

export const KEPT = {
  /** Where his hand has it, room metres (the lead's, B8215). */
  catchAt: [-0.45, 1.0, 0.26] as Vec3,
  /** Ticks from the take to the catch, and from the take to its rest at `p` (the lead's, B8215). */
  catchTicks: 48,
  restTicks: 116,
  /**
   * WHERE IT RESTS: on the rail at his far side. Round the table's middle from his seat (at -x) toward Sal's (at -z)
   * by `roundDeg`, `radiusM` out (the rail is 0.517 to 0.6 m), `upM` over the felt; each further thing he has
   * `stepDeg` on toward Sal. The first: (-0.459, felt + 0.05, -0.321), 1.3 m from the player's seat: out of his
   * reach. STATED numbers, this builder's (Dec 15, 2026), the lead's to move.
   */
  roundDeg: 35,
  stepDeg: 8,
  radiusM: 0.56,
  upM: 0.05,
} as const;

/** What keptAt reads of a row of world.shop.kept. */
export interface KeptPlaces {
  source: Vec3;
  p: Vec3;
  since: number;
}

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const ease = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const mix = (a: Readonly<Vec3>, b: Readonly<Vec3>, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/** The n-th place of rest on the rail (n from 0), the felt's top at `feltY`. */
export const keptRestOf = (n: number, feltY: number): Vec3 => {
  const a = ((KEPT.roundDeg + Math.max(0, Math.floor(n)) * KEPT.stepDeg) * Math.PI) / 180;
  return [-KEPT.radiusM * Math.cos(a), feltY + KEPT.upM, -KEPT.radiusM * Math.sin(a)];
};

/**
 * Where the kept thing is on `tick`: `source` to the tick `since`, KEPT.catchAt on since + catchTicks, `p` from
 * since + restTicks on. A row without three finite numbers in `source` is at `p`; a tick that is no number is its rest.
 */
export const keptAt = (row: Readonly<KeptPlaces>, tick: number): Vec3 => {
  const p: Vec3 = [row.p[0], row.p[1], row.p[2]];
  if (!finite3(row.source) || !Number.isFinite(tick) || !Number.isFinite(row.since)) return p;
  const k = tick - row.since;
  if (k >= KEPT.restTicks) return p;
  if (k <= 0) return [row.source[0], row.source[1], row.source[2]];
  if (k < KEPT.catchTicks) return mix(row.source, KEPT.catchAt, ease(k / KEPT.catchTicks));
  if (k === KEPT.catchTicks) return [KEPT.catchAt[0], KEPT.catchAt[1], KEPT.catchAt[2]];
  return mix(KEPT.catchAt, row.p, ease((k - KEPT.catchTicks) / (KEPT.restTicks - KEPT.catchTicks)));
};

/**
 * Puts the things he has into the drawer's list of things, each at keptAt of the tick drawn (as a ball a man caught
 * is put there, src/shop/ballback.ts): a thing is shown only while its row in world.things is `away`. `list` is the
 * list of this draw (it is written into; the thing in world.things is not); `all` is world.things.list. Returns how
 * many were put in. `most`: the most things the drawer shows.
 */
export const placeKeptInList = (list: Thing[], kept: readonly (KeptPlaces & { id: string })[], all: readonly Thing[] | null | undefined, tick: number, most: number): number => {
  if (kept.length === 0 || !Array.isArray(all)) return 0;
  let put = 0;
  for (const row of kept) {
    if (!row || !finite3(row.p) || list.length >= most || list.some((t) => t.id === row.id)) continue;
    const t = all.find((x) => x && x.id === row.id);
    // The stock cutter has only a table mesh, even during the catch.
    if (!t || t.where !== "away" || t.kind === "cigar_cutter") continue;
    list.push({ ...t, p: keptAt(row, tick), v: [0, 0, 0], w: [0, 0, 0], heldBy: null, asleep: true, where: "floor" } as Thing);
    put += 1;
  }
  return put;
};
