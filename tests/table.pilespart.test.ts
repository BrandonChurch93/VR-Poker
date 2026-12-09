/**
 * A MAN'S TWO PILES ARE PARTED, CORNER BY CORNER (the lead's B4743 (2) and B4760, Dec 9, 2026: "The build keeps
 * T's side and order of a man's two piles and gives up the overlap alone"; "Its row first (pilespart, all four
 * corners, red on the places as they stand), then the change").
 *
 * T is a flat plan: it draws a seat's money as two banded stacks, the second turned and lying over a corner of
 * the first. The night lays a PILE on each of the two places, both from the felt up, so at every height a stack
 * of one pile lies in the stack of the other and the drawn bills pass through one another.
 *
 * What is counted, one row a corner: the pairs of that man's stacks at rest in his piles (in no hand, on no
 * way) whose outlines lie in one another by 0.001 mm or more AND whose heights overlap by more than 0.001 mm.
 * The bar: 0. Where: the three nights a player can sit down to, at their start and after their first tick; and
 * a played night (night.first, seed 2, the player played by the game) at every 30th tick through its first
 * three pots pushed. The pot's stacks are not in this row (the pot is the first builder's print).
 *
 * MEASURED before any place was moved (26d2d379, `NO_COLOR=1 npx vitest run --project unit
 * tests/table.pilespart.test.ts`): 4 of 4 red. At each of the three starts and after the first tick: the
 * player 7 pairs (the deepest 31.02 mm), Sal 6 (14.83 mm), Vince 7 (39.33 mm), Donnie 7 (38.31 mm). The played
 * night's numbers are in the commit's message.
 *
 * Printed beside, with no bar: at every read, how many of the man's piles' stacks at rest stand with air under
 * more than half of their outline, and the most air under one (a grid of 21 by 11 points of the stack's own
 * outline; a point has no air under it when the felt, or the top of a flat thing at rest that covers the
 * point, lies within 1 mm under the stack's underside). A stack laid off its pile's spot by the pile's scatter
 * has a strip of air under it on any places.
 * Headset: UNKNOWN.
 */
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { footprintOf, kindOf } from "../src/scenes/table";
import { hasKind } from "../src/scenes/table/kinds";
import { SEAT_NAMES, TABLE } from "../src/scenes/table/layout";
import { footprintHolds } from "../src/scenes/table/things";

type Flat = readonly [number, number];
/** How far two outlines lie in one another: 0 when some line parts them. */
const inOneAnother = (a: readonly Flat[], b: readonly Flat[]): number => {
  let least = Infinity;
  for (const poly of [a, b]) for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const nx = -(q[1] - p[1]), nz = q[0] - p[0], len = Math.hypot(nx, nz);
    if (len === 0) continue;
    const along = (pts: readonly Flat[]) => pts.map((v) => (v[0] * nx + v[1] * nz) / len);
    const pa = along(a), pb = along(b);
    const over = Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb));
    if (over <= 0) return 0;
    least = Math.min(least, over);
  }
  return least;
};
const tall = kindOf("stack").size[1];
const atRest = (t: Thing): boolean => Boolean(t) && t.where === "table" && t.heldBy === null && t.data?.path !== true;
const inPile = (t: Thing): boolean => t.kind === "stack" && t.data?.spot === "pile";
type Read = { stacks: number; pairs: number; deepest: number; air: number; airMost: number };
/** One man's piles at one read: the pairs in one another, and the stacks with air under more than half. */
const readOf = (list: readonly Thing[], seat: string): Read => {
  const flats = list.filter((t) => atRest(t) && hasKind(t.kind) && kindOf(t.kind).flat);
  const stacks = flats.filter((t) => inPile(t) && t.owner === seat);
  const r: Read = { stacks: stacks.length, pairs: 0, deepest: 0, air: 0, airMost: 0 };
  for (let i = 0; i < stacks.length; i++) for (let j = i + 1; j < stacks.length; j++) {
    const a = stacks[i], b = stacks[j];
    if (tall - Math.abs(a.p[1] - b.p[1]) <= 1e-6) continue;
    const deep = inOneAnother(footprintOf(a) as readonly Flat[], footprintOf(b) as readonly Flat[]);
    if (deep < 1e-6) continue;
    r.pairs++; r.deepest = Math.max(r.deepest, deep);
  }
  for (const s of stacks) {
    const under = s.p[1] - tall / 2;
    if (under <= TABLE.feltY + 0.001) continue;
    const c = footprintOf(s) as readonly Flat[];
    const near = flats.filter((g) => g !== s && Math.abs(g.p[0] - s.p[0]) < 0.3 && Math.abs(g.p[2] - s.p[2]) < 0.3 && (() => { const top = g.p[1] + kindOf(g.kind).size[1] / 2; return top <= under + 1e-6 && top >= under - 0.001; })());
    let air = 0, all = 0;
    for (let i = 0; i <= 20; i++) for (let j = 0; j <= 10; j++) {
      const u = i / 20, v = j / 10;
      const x = c[0][0] + (c[1][0] - c[0][0]) * u + (c[3][0] - c[0][0]) * v;
      const z = c[0][1] + (c[1][1] - c[0][1]) * u + (c[3][1] - c[0][1]) * v;
      all++;
      if (!near.some((g) => footprintHolds(g, x, z))) air++;
    }
    const share = air / all;
    r.airMost = Math.max(r.airMost, share);
    if (share > 0.5) r.air++;
  }
  return r;
};
type Sum = { starts: string[]; startPairs: number; played: string; playedMost: number; pots: number };
let all: Record<string, Sum> | null = null;
/** Every read of the row, made once: the three starts and the played night, man by man. */
const reads = (): Record<string, Sum> => {
  if (all) return all;
  const out: Record<string, Sum> = {};
  for (const seat of SEAT_NAMES) out[seat] = { starts: [], startPairs: 0, played: "", playedMost: 0, pots: 0 };
  for (const night of ["night.first", "night.later", "night.later-after-bust"]) {
    const take = makeWorldTake({ preset: night, ticks: 1 });
    for (const tick of [0, 1]) {
      const list = worldAt(take, tick).things.list as Thing[];
      for (const seat of SEAT_NAMES) {
        const r = readOf(list, seat);
        out[seat].startPairs += r.pairs;
        out[seat].starts.push(`${night} tick ${tick}: ${r.stacks} stacks, ${r.pairs} pairs${r.pairs ? `, the deepest ${(r.deepest * 1000).toFixed(2)} mm` : ""}, air under more than half ${r.air}, the most air under one ${(r.airMost * 100).toFixed(1)} in 100`);
      }
    }
  }
  const n = startNight({ preset: "night.first", seed: 2, autoplay: true });
  let pots = 0, tick = 0, read = 0;
  const most: Record<string, { pairs: number; at: number; deepest: number; sum: number; air: number; airAt: number; airMost: number; stacks: number }> = {};
  for (const seat of SEAT_NAMES) most[seat] = { pairs: 0, at: 0, deepest: 0, sum: 0, air: 0, airAt: 0, airMost: 0, stacks: 0 };
  while (pots < 3 && tick < 30000) {
    n.engine.step(1); tick++;
    for (const e of n.engine.world.game.happenings) if (e.kind === "pot_pushed") pots++;
    if (tick % 30 !== 0) continue;
    read++;
    const list = n.engine.world.things.list as Thing[];
    for (const seat of SEAT_NAMES) {
      const r = readOf(list, seat), m = most[seat];
      m.sum += r.pairs; m.deepest = Math.max(m.deepest, r.deepest); m.airMost = Math.max(m.airMost, r.airMost); m.stacks = Math.max(m.stacks, r.stacks);
      if (r.pairs > m.pairs) { m.pairs = r.pairs; m.at = tick; }
      if (r.air > m.air) { m.air = r.air; m.airAt = tick; }
    }
  }
  for (const seat of SEAT_NAMES) {
    const m = most[seat];
    out[seat].pots = pots;
    out[seat].playedMost = m.pairs;
    out[seat].played = `played night.first seed 2, autoplay ${n.autoplay}: ${tick} ticks, ${pots} pots pushed, ${read} reads; the most stacks at rest in his piles ${m.stacks}; pairs: the most at one read ${m.pairs}${m.pairs ? ` (tick ${m.at}), the deepest ${(m.deepest * 1000).toFixed(2)} mm` : ""}, summed over the reads ${m.sum}; air under more than half: the most at one read ${m.air}${m.air ? ` (tick ${m.airAt})` : ""}, the most air under one ${(m.airMost * 100).toFixed(1)} in 100`;
  }
  all = out;
  return out;
};

describe("a man's two piles are parted, corner by corner (the lead's B4743 (2), B4760)", () => {
  for (const seat of SEAT_NAMES) {
    it(`${seat}: no two stacks of his piles lie in one another at the three starts, after their first tick and over a played night`, () => {
      const s = reads()[seat];
      console.log(`PILESPART ${seat}: ${s.starts.join(" | ")}`);
      console.log(`PILESPART ${seat}: ${s.played}`);
      expect(s.pots, "pots pushed in the played night").toBe(3);
      expect(s.startPairs, `${seat}: pairs at the three starts and after their first tick`).toBe(0);
      expect(s.playedMost, `${seat}: pairs over the played night, the most at one read`).toBe(0);
    }, 120000);
  }
});
