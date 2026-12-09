/**
 * NO STACK LIES IN ANOTHER STACK'S BODY (the lead's B4674 and B4695, Dec 8, 2026: "T1 as written, any owners,
 * the pot inside the bar"; "a stack at rest stands level on the highest top that lies under ANY part of its
 * outline, not under its middle alone").
 *
 * What is counted: every pair of stacks at rest on the table (in no hand, on no way; any owners) whose outlines
 * lie in one another by 0.001 mm or more AND whose heights overlap by more than 0.001 mm. The bar: 0.
 * Where: the three nights at their start and after their first tick; and a played night (night.first, seed 2,
 * the player played by the game) at every 30th tick through its first three pots pushed.
 * The pairs are printed by name in two lots: THE PILES' (both stacks lie in a man's piles) and THE POT'S (one
 * of the two, or both, lies in the pot), and each lot has its own bar.
 *
 * Why it was red (MEASURED on 26d2d379 by this row as a probe, `NO_COLOR=1 npx vitest run --project unit
 * tests/zz_pilesbody.test.ts`): the rule of rest held a flat thing up only by what lay under its MIDDLE
 * (things.ts, pileUnderAt and footprintHolds), so a stack that covered a part of another, its middle off it,
 * rested on the felt in the other's body. 27 pairs at each start (a man's two piles in one another: the player
 * 7, Sal 6, Vince 7, Donnie 7), and on the played night never 0: the most 38 at tick 13,710, of them 27 in
 * the pot, the deepest 63.00 mm (a stack's whole width).
 *
 * BESIDE THE BARS, WITH NO BAR YET (the lead's B4695 (2)): at every read, how many stacks at rest stand with
 * air under more than half of their outline. Read on a grid of 21 by 11 points of the stack's own outline: a
 * point has no air under it when the felt, or the top of a flat thing at rest that covers the point, lies
 * within 1 mm under the stack's underside. Printed, not barred.
 * Headset: UNKNOWN.
 */
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { footprintOf, kindOf } from "../src/scenes/table";
import { hasKind } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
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
const inPile = (t: Thing): boolean => t.data?.spot === "pile";
const nameOf = (t: Thing): string => (inPile(t) ? `${String(t.owner)} pile ${String(t.data?.pile)}` : "the pot");
type Lot = { pairs: number; say: string };
const sayOf = (by: Record<string, { pairs: number; deepest: number }>): string =>
  Object.keys(by).sort().map((k) => `${k}: ${by[k].pairs} pairs, deepest ${(by[k].deepest * 1000).toFixed(2)} mm`).join("; ") || "no pair";
/** The pairs of stacks at rest that lie in one another's body, the piles' and the pot's apart. */
const count = (list: readonly Thing[]): { stacks: number; piles: Lot; pot: Lot } => {
  const stacks = list.filter((t) => atRest(t) && t.kind === "stack");
  const by: [Record<string, { pairs: number; deepest: number }>, Record<string, { pairs: number; deepest: number }>] = [{}, {}];
  const n = [0, 0];
  for (let i = 0; i < stacks.length; i++) for (let j = i + 1; j < stacks.length; j++) {
    const a = stacks[i], b = stacks[j];
    if (tall - Math.abs(a.p[1] - b.p[1]) <= 1e-6) continue;
    if (Math.abs(a.p[0] - b.p[0]) > 0.2 || Math.abs(a.p[2] - b.p[2]) > 0.2) continue;
    const deep = inOneAnother(footprintOf(a) as readonly Flat[], footprintOf(b) as readonly Flat[]);
    if (deep < 1e-6) continue;
    const lot = inPile(a) && inPile(b) ? 0 : 1;
    const key = [nameOf(a), nameOf(b)].sort().join(" + ");
    const row = (by[lot][key] ??= { pairs: 0, deepest: 0 });
    row.pairs++; row.deepest = Math.max(row.deepest, deep); n[lot]++;
  }
  return { stacks: stacks.length, piles: { pairs: n[0], say: sayOf(by[0]) }, pot: { pairs: n[1], say: sayOf(by[1]) } };
};
/** How many stacks at rest stand with air under more than half of their outline, and the most air under one (0 to 1). */
const overAir = (list: readonly Thing[]): { stacks: number; most: number } => {
  const flats = list.filter((t) => atRest(t) && hasKind(t.kind) && kindOf(t.kind).flat);
  let stacks = 0, most = 0;
  for (const s of flats) {
    if (s.kind !== "stack") continue;
    const under = s.p[1] - tall / 2;
    const c = footprintOf(s) as readonly Flat[];
    const near = flats.filter((g) => g !== s && Math.abs(g.p[0] - s.p[0]) < 0.3 && Math.abs(g.p[2] - s.p[2]) < 0.3 && (() => { const top = g.p[1] + kindOf(g.kind).size[1] / 2; return top <= under + 1e-6 && top >= under - 0.001; })());
    const onFelt = under <= TABLE.feltY + 0.001;
    let air = 0, all = 0;
    for (let i = 0; i <= 20; i++) for (let j = 0; j <= 10; j++) {
      const u = i / 20, v = j / 10;
      const x = c[0][0] + (c[1][0] - c[0][0]) * u + (c[3][0] - c[0][0]) * v;
      const z = c[0][1] + (c[1][1] - c[0][1]) * u + (c[3][1] - c[0][1]) * v;
      all++;
      if (!onFelt && !near.some((g) => footprintHolds(g, x, z))) air++;
    }
    const share = air / all;
    most = Math.max(most, share);
    if (share > 0.5) stacks++;
  }
  return { stacks, most };
};

describe("no stack lies in another stack's body (the lead's B4674, B4695)", () => {
  for (const night of ["night.first", "night.later", "night.later-after-bust"]) {
    it(`${night}: at its start and after its first tick`, () => {
      const take = makeWorldTake({ preset: night, ticks: 1 });
      const rows = [0, 1].map((tick) => { const list = worldAt(take, tick).things.list as Thing[]; return { tick, ...count(list), air: overAir(list) }; });
      console.log(`PILESBODY ${night}: ${rows.map((r) => `tick ${r.tick}: ${r.stacks} stacks at rest; THE PILES' ${r.piles.pairs} pairs (${r.piles.say}); THE POT'S ${r.pot.pairs} pairs (${r.pot.say}); with air under more than half: ${r.air.stacks} stacks, the most air under one ${(r.air.most * 100).toFixed(1)} in 100`).join(" | ")}`);
      expect(rows.reduce((s, r) => s + r.piles.pairs, 0), "the piles' pairs").toBe(0);
      expect(rows.reduce((s, r) => s + r.pot.pairs, 0), "the pot's pairs").toBe(0);
    });
  }
  it("a played night (night.first, seed 2) at every 30th tick through its first three pots pushed", () => {
    const n = startNight({ preset: "night.first", seed: 2, autoplay: true });
    let pots = 0, tick = 0, read = 0, changes = 0, last = "";
    const most = { piles: 0, pilesAt: 0, pot: 0, potAt: 0, air: 0, airAt: 0, airShare: 0 };
    const sum = { piles: 0, pot: 0, air: 0 };
    const said: string[] = [];
    while (pots < 3 && tick < 30000) {
      n.engine.step(1); tick++;
      for (const e of n.engine.world.game.happenings) if (e.kind === "pot_pushed") { pots++; said.push(`pot pushed at tick ${tick}`); }
      if (tick % 30 !== 0) continue;
      const list = n.engine.world.things.list as Thing[];
      const c = count(list), a = overAir(list);
      read++; sum.piles += c.piles.pairs; sum.pot += c.pot.pairs; sum.air += a.stacks;
      if (c.piles.pairs > most.piles) { most.piles = c.piles.pairs; most.pilesAt = tick; }
      if (c.pot.pairs > most.pot) { most.pot = c.pot.pairs; most.potAt = tick; }
      if (a.stacks > most.air) { most.air = a.stacks; most.airAt = tick; }
      most.airShare = Math.max(most.airShare, a.most);
      const say = `${c.stacks} stacks at rest; THE PILES' ${c.piles.pairs} pairs (${c.piles.say}); THE POT'S ${c.pot.pairs} pairs (${c.pot.say}); with air under more than half: ${a.stacks} stacks`;
      if (say !== last) { last = say; changes++; if (said.length < 80) said.push(`tick ${tick}: ${say}`); }
    }
    console.log(`PILESBODY played night.first seed 2, autoplay ${n.autoplay}: ${tick} ticks, ${pots} pots pushed, read at ${read} ticks. THE PILES' pairs: the most at one read ${most.piles} (tick ${most.pilesAt}), summed over the reads ${sum.piles}. THE POT'S pairs: the most ${most.pot} (tick ${most.potAt}), summed ${sum.pot}. Stacks with air under more than half of their outline: the most at one read ${most.air} (tick ${most.airAt}), summed ${sum.air}; the most air under one stack ${(most.airShare * 100).toFixed(1)} in 100. The print changed at ${changes} reads (the first 80 follow).`);
    for (const row of said) console.log(`PILESBODY   ${row}`);
    expect(pots, "pots pushed").toBe(3);
    expect(most.piles, "the piles' pairs, the most at one read").toBe(0);
    expect(most.pot, "the pot's pairs, the most at one read").toBe(0);
  }, 120000);
});
