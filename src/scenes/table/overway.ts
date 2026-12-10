// THE HEIGHT OF A CARD THAT GOES ON FROM A MAN'S HAND, OVER WHAT STANDS UNDER ITS WAY (the lead's B5764 (2),
// Dec 10, 2026; bars D2 to D7 of stills/table_builder_twenty/dealdrawn.bar.words.txt, the form's words in
// dealdrawn.form.words.txt).
//
// The reader (handsteps.ts, placeOnMove) draws such a card on a straight line in space from where the hand let
// it go to its landing place, whatever stands under that line: a dealt card went through the player's ashtray
// and roll and through the dealer's own roll, glass and stacks. Here the height alone is read again. The place
// along the table and the turn on every tick stay the reader's.
//
// The height is a string pulled tight from the let go to the landing over what stands under the way: on every
// tick of the way where one of the card's nine points (its middle, its four corners, its four edge middles) is
// over a standing thing's outline, the card's underside is at that thing's top or higher; between such ticks
// the height goes evenly with the way along the table, and it is never under the straight line's. A way with
// nothing under it is the straight line, to the last bit.
//
// No step of the way is longer than `STEPS.stepMostM`: if going over the things under a way would make one,
// the tallest of them is not gone over, and so on until no step is. A pile is left out whole (the lead's
// B5824 (2)): a thing that lies on another under the way (its middle, seen from above, inside the other's
// outline and its underside at the other's top or higher) is of that other's pile, and so on down; when the
// tallest thing is not gone over, no thing of its pile is. A card is never drawn inside a pile's upper things
// with the lower ones gone over. The reach is the caller's: onmove.ts reads this height on the deal alone.
//
// A closed form of the world and the tick: nothing is kept between two drawings.
import type { Thing, Vec3 } from "../../core/world";
import { STEPS } from "./handsteps";
import { hyp2, hyp3 } from "./hyp";
import { kindOf } from "./kinds";
import { footprintOf } from "./landing";
import { halfOf } from "./things";

/** A thing lies on another when its underside is no further under that other's top than this, metres. */
const PILE_GAP_M = 0.001;

/** Where a way has the card on one of its ticks: the reader's place and the turn about the upright axis. */
export interface WayAt {
  p: Vec3;
  yaw: number;
}

const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};

/** The pulled string over the points (s, y), s never falling: its height at every point. */
const stringOver = (s: readonly number[], y: readonly number[]): number[] => {
  const hull: number[] = [];
  for (let k = 0; k < s.length; k++) {
    while (hull.length >= 2) {
      const a = hull[hull.length - 2]!;
      const b = hull[hull.length - 1]!;
      // b is under the line from a to k, or on it: it is not a point the string bends at.
      if ((y[b]! - y[a]!) * (s[k]! - s[a]!) <= (y[k]! - y[a]!) * (s[b]! - s[a]!)) hull.pop();
      else break;
    }
    hull.push(k);
  }
  const out: number[] = new Array<number>(s.length);
  let h = 0;
  for (let k = 0; k < s.length; k++) {
    while (h + 1 < hull.length - 1 && hull[h + 1]! <= k) h += 1;
    const a = hull[h]!;
    const b = hull[Math.min(h + 1, hull.length - 1)]!;
    const span = s[b]! - s[a]!;
    out[k] = span > 0 ? y[a]! + ((y[b]! - y[a]!) * (s[k]! - s[a]!)) / span : Math.max(y[a]!, y[b]!);
  }
  return out;
};

/**
 * The height the card is drawn at on tick `leaves + n` of a way of `ticks` ticks (`at(k)` is the reader's
 * place and turn `k` ticks after the let go: `at(0)` where the hand let it go, `at(ticks)` its landing place),
 * over the things of `list` that `stands` says stand on the table. The reader's own height when nothing
 * stands under the way.
 */
export const heightOverWay = (list: readonly Thing[], stands: (t: Thing) => boolean, ticks: number, at: (k: number) => WayAt, n: number): number => {
  const own = at(n).p[1];
  if (!(ticks >= 2) || n <= 0 || n >= ticks) return own;
  const first = at(0).p;
  const last = at(ticks).p;
  const along = hyp2(last[0] - first[0], last[2] - first[2]);
  if (!(along > 1e-6)) return own;
  const size = kindOf("card").size;
  const reach = hyp2(size[0], size[2]) / 2;
  // The things near the way: no further from its line along the table than their own size and the card's.
  const ux = (last[0] - first[0]) / along;
  const uz = (last[2] - first[2]) / along;
  const near: { t: Thing; top: number; under: number; round: number; poly: readonly (readonly [number, number])[] | null; on: number[]; pile: number }[] = [];
  for (const t of list) {
    if (!t || t.kind === "card") continue;
    const k = kindOf(t.kind);
    const round = hyp3(k.size[0], k.size[1], k.size[2]) / 2;
    const dx = t.p[0] - first[0];
    const dz = t.p[2] - first[2];
    const a = dx * ux + dz * uz;
    if (a < -round - reach || a > along + round + reach) continue;
    const off = dx * uz - dz * ux;
    if (off > round + reach || -off > round + reach) continue;
    if (!stands(t)) continue;
    near.push({ t, top: t.p[1] + halfOf(t), under: t.p[1] - halfOf(t), round, poly: null, on: [], pile: near.length });
  }
  if (near.length === 0) return own;
  // The way, tick by tick: how far along the table, the reader's height, and the things a point is over.
  const s: number[] = new Array<number>(ticks + 1);
  const line: number[] = new Array<number>(ticks + 1);
  let any = false;
  for (let k = 0; k <= ticks; k++) {
    const w = at(k);
    s[k] = k === 0 ? 0 : Math.max(s[k - 1]!, hyp2(w.p[0] - first[0], w.p[2] - first[2]));
    line[k] = w.p[1];
    if (k === 0 || k === ticks) continue;
    const c = Math.cos(w.yaw);
    const sn = Math.sin(w.yaw);
    for (const m of near) {
      if (hyp2(m.t.p[0] - w.p[0], m.t.p[2] - w.p[2]) > m.round + reach) continue;
      // The card's underside is already at its top: nothing to go over. A thing that lies on another (a stack
      // on a stack) is gone over too: no card goes under a thing on the table.
      if (!(w.p[1] - size[1] / 2 < m.top)) continue;
      m.poly ??= footprintOf(m.t);
      let over = false;
      for (let i = -1; i <= 1 && !over; i++) {
        for (let j = -1; j <= 1 && !over; j++) {
          const x = (i * size[0]) / 2;
          const z = (j * size[2]) / 2;
          over = inside(m.poly, w.p[0] + x * c + z * sn, w.p[2] - x * sn + z * c);
        }
      }
      if (over) {
        m.on.push(k);
        any = true;
      }
    }
  }
  if (!any) return own;
  let over = near.filter((m) => m.on.length > 0).sort((a, b) => a.top - b.top);
  // The piles: a thing that lies on another is of that other's pile, and so on down.
  for (let again = true; again; ) {
    again = false;
    for (const a of over) {
      for (const b of over) {
        if (a.pile === b.pile || !(a.under >= b.top - PILE_GAP_M) || !inside(b.poly!, a.t.p[0], a.t.p[2])) continue;
        const from = a.pile;
        for (const m of over) if (m.pile === from) m.pile = b.pile;
        again = true;
      }
    }
  }
  const y: number[] = new Array<number>(ticks + 1);
  while (over.length > 0) {
    for (let k = 0; k <= ticks; k++) y[k] = line[k]!;
    for (const m of over) for (const k of m.on) y[k] = Math.max(y[k]!, m.top + size[1] / 2);
    const h = stringOver(s, y);
    let most = 0;
    for (let k = 1; k <= ticks; k++) most = Math.max(most, hyp2(s[k]! - s[k - 1]!, h[k]! - h[k - 1]!));
    if (most <= STEPS.stepMostM) return Math.max(own, h[n]!);
    // A step would be too long: the tallest thing is not gone over, and no thing of its pile.
    const out = over[over.length - 1]!.pile;
    over = over.filter((m) => m.pile !== out);
  }
  return own;
};
