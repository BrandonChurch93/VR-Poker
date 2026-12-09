// THE POT'S STACKS DO NOT STAND IN ONE ANOTHER (the lead's B4795 (2), Dec 9, 2026: "the row first, seen red
// (stacks of the pot in one another in a played night, owed 0)"). Until now each stack of the pot went to its
// own place of a heap (money.ts, potPlace): two stacks whose outlines cross and of which neither covers the
// other's middle lie at one height, one through the other. MEASURED on 26d2d379, night.first, seed 2, to the
// third pot pushed: 27 such pairs at once (tick 13710).
//
// What is read: a played night (autoplay) to its third pot pushed. At every tick on which a stack of the pot
// came to rest, left or moved: the pot's stacks at rest on the table (in no hand, on no way).
//   in one another: two of them whose outlines cross (more than 0.01 mm2) and whose heights overlap.
//   held: of a stack that does not lie on the felt, the share of its outline over the tops right under it.
//   inside the line: every corner of every such stack no further from the middle than the stitched ring.
//
// A PART OF THE POT TAKEN (the same word: "then the part take from the pile tops down"). The last rows: the
// three men push fifteen stacks on a table as it is set up, and 1 to 14 of them go back to a man (potTo, as
// stacks slid back do). Read on the tick of the take: a stack left in the pot that lies higher than a taken
// stack and over its outline. Owed 0. Before, the take was by the stacks' names: MEASURED on 6a028443, 13 of 14
// takes left a stack over a taken one (the most 10 such stacks, at a take of 5).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { footprintOf, kindOf, potOf, potTo, pushToPot, system } from "../src/scenes/table";
import { LINE, TABLE } from "../src/scenes/table/layout";

type Flat = [number, number];
const SEEDS = [2, 1987, 5, 9] as const;
const POTS = 3;
const TALL = kindOf("stack").size[1];
const AREA = kindOf("stack").size[0] * kindOf("stack").size[2];
/** Outlines that share less than this are not in one another, m2 (0.01 mm2). */
const CROSS_M2 = 1e-8;
const HELD_LEAST = 0.8;

const areaOf = (p: Flat[]): number => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length]!;
    a += p[i]![0] * q[1] - q[0] * p[i]![1];
  }
  return Math.abs(a) / 2;
};
/** The part of a convex outline inside another (Sutherland and Hodgman). */
const clip = (subject: Flat[], clipper: Flat[]): Flat[] => {
  let out = subject;
  const c0 = clipper[0]!, c1 = clipper[1]!, c2 = clipper[2]!;
  const sign = Math.sign((c1[0] - c0[0]) * (c2[1] - c1[1]) - (c1[1] - c0[1]) * (c2[0] - c1[0])) || 1;
  for (let i = 0; i < clipper.length && out.length; i++) {
    const a = clipper[i]!, b = clipper[(i + 1) % clipper.length]!;
    const side = (p: Flat) => sign * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const next: Flat[] = [];
    for (let j = 0; j < out.length; j++) {
      const p = out[j]!, q = out[(j + 1) % out.length]!;
      const sp = side(p), sq = side(q);
      if (sp >= 0) next.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    out = next;
  }
  return out;
};
const shared = (a: Flat[], b: Flat[]): number => {
  const c = clip(a, b);
  return c.length < 3 ? 0 : areaOf(c);
};

interface Read {
  ticks: number;
  layings: number;
  mostStacks: number;
  mostPairs: number;
  mostPairsAt: number;
  under: number;
  leastHeld: number;
  leastHeldAt: string;
  farthest: number;
  farthestAt: string;
  highest: number;
  /** Stacks laid over the cap, the last resort (money.ts, things.made["pot.overcap"]). */
  overCap: number;
  /** Piles at once, the most (stacks with one mark, data.heap). */
  mostPiles: number;
  /** Stacks in the highest pile, the most. */
  mostInPile: number;
  /** Ticks on which a stack of the pot on its way was in a stack of the pot at rest (not a row: a count). */
  throughTicks: number;
}
const reads = new Map<number, Read>();
/** One played night, read once for all its rows. */
const readOf = (seed: number): Read => {
  const had = reads.get(seed);
  if (had) return had;
  const n = startNight({ preset: "night.first", seed, autoplay: true });
  const r: Read = { ticks: 0, layings: 0, mostStacks: 0, mostPairs: 0, mostPairsAt: 0, under: 0, leastHeld: 1, leastHeldAt: "", farthest: 0, farthestAt: "", highest: 0, overCap: 0, mostPiles: 0, mostInPile: 0, throughTicks: 0 };
  let pots = 0;
  let was = new Map<string, string>();
  const underSeen = new Set<string>();
  while (pots < POTS && r.ticks < 30000) {
    n.engine.step(1);
    r.ticks++;
    for (const e of n.engine.world.game.happenings) if (e.kind === "pot_pushed") pots++;
    const lying: Thing[] = [];
    const going: Thing[] = [];
    const now = new Map<string, string>();
    for (const t of n.engine.world.things.list as Thing[]) {
      if (t && t.kind === "stack" && t.data.spot === "pot" && t.data.path === true && t.heldBy === null) going.push(t);
      if (!t || t.kind !== "stack" || t.data.spot !== "pot" || t.data.path === true || t.where !== "table" || t.heldBy !== null) continue;
      lying.push(t);
      now.set(t.id, `${t.p[0]},${t.p[1]},${t.p[2]},${t.q[1]},${t.q[3]}`);
    }
    let changed = now.size !== was.size;
    for (const [id, at] of now) {
      if (was.get(id) === at) continue;
      changed = true;
      if (!was.has(id)) r.layings++;
    }
    was = now;
    r.overCap = Math.max(r.overCap, Number(n.engine.world.things.made["pot.overcap"] ?? 0));
    if (going.length) {
      const rest = lying.map((t) => ({ t, o: (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat) }));
      if (going.some((g) => { const o = (footprintOf(g) as Flat[]).map((c) => [c[0], c[1]] as Flat); return rest.some((b) => Math.abs(g.p[1] - b.t.p[1]) < TALL - 1e-6 && shared(o, b.o) > CROSS_M2); })) r.throughTicks++;
    }
    if (!changed) continue;
    const marks = new Map<number, number>();
    for (const t of lying) if (Number.isInteger(t.data.heap)) marks.set(Number(t.data.heap), (marks.get(Number(t.data.heap)) ?? 0) + 1);
    r.mostPiles = Math.max(r.mostPiles, marks.size);
    r.mostInPile = Math.max(r.mostInPile, ...marks.values(), 0);
    r.mostStacks = Math.max(r.mostStacks, lying.length);
    const outlines = lying.map((t) => (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat));
    let pairs = 0;
    for (let i = 0; i < lying.length; i++) {
      const a = lying[i]!;
      for (const c of outlines[i]!) {
        const far = Math.hypot(c[0], c[1]);
        if (far > r.farthest) {
          r.farthest = far;
          r.farthestAt = `${a.id}, tick ${r.ticks}`;
        }
      }
      const level = Math.round((a.p[1] - TALL / 2 - TABLE.feltY) / TALL);
      r.highest = Math.max(r.highest, level + 1);
      let held = level > 0 ? 0 : 1;
      for (let j = 0; j < lying.length; j++) {
        if (j === i) continue;
        const b = lying[j]!;
        if (j > i && Math.abs(a.p[1] - b.p[1]) < TALL - 1e-6 && shared(outlines[i]!, outlines[j]!) > CROSS_M2) pairs++;
        if (level > 0 && Math.abs(b.p[1] + TALL - a.p[1]) < 1e-6) held += shared(outlines[i]!, outlines[j]!) / AREA;
      }
      held = Math.min(1, held);
      if (held < r.leastHeld) {
        r.leastHeld = held;
        r.leastHeldAt = `${a.id}, tick ${r.ticks}`;
      }
      if (held < HELD_LEAST - 1e-9 && !underSeen.has(a.id + now.get(a.id)!)) {
        underSeen.add(a.id + now.get(a.id)!);
        r.under++;
      }
    }
    if (pairs > r.mostPairs) {
      r.mostPairs = pairs;
      r.mostPairsAt = r.ticks;
    }
  }
  expect(pots, `seed ${seed}: pots pushed in ${r.ticks} ticks`).toBe(POTS);
  console.log(
    `MEASURED night.first, seed ${seed}, autoplay, ${r.ticks} ticks to the third pot pushed: ${r.layings} stacks came to rest in the pot, the most at once ${r.mostStacks}; pairs in one another, the most at once ${r.mostPairs}${r.mostPairs ? ` (tick ${r.mostPairsAt})` : ""}; stacks that came to rest held under ${HELD_LEAST}: ${r.under} (the least held ${r.leastHeld.toFixed(3)}${r.leastHeldAt ? `, ${r.leastHeldAt}` : ""}); the highest stack's top ${(r.highest * TALL * 1000).toFixed(0)} mm (${r.highest} levels); the farthest corner from the middle ${(r.farthest * 1000).toFixed(1)} mm (${r.farthestAt}; the line ${LINE.radius * 1000} mm); piles at once, the most ${r.mostPiles}, the most stacks in one ${r.mostInPile}; laid over the cap (the last resort) ${r.overCap}; ticks with a stack on its way in a stack at rest ${r.throughTicks} (a count, no row)`,
  );
  reads.set(seed, r);
  return r;
};

describe("the pot's stacks in a played night (the lead's B4795 (2))", () => {
  it.each(SEEDS)("night.first, seed %i, to its third pot: no two of the pot's stacks at rest are in one another on any tick", (seed) => {
    const r = readOf(seed);
    expect(r.layings, "stacks came to rest in the pot (else this row reads nothing)").toBeGreaterThan(20);
    expect(r.mostPairs, `pairs of the pot's stacks in one another, the most at once (tick ${r.mostPairsAt})`).toBe(0);
  });

  it.each(SEEDS)(`night.first, seed %i, to its third pot: every stack of the pot that lies on another has ${HELD_LEAST} of its outline or more on the tops right under it`, (seed) => {
    const r = readOf(seed);
    expect(r.under, `stacks that came to rest held under ${HELD_LEAST} (the least ${r.leastHeld.toFixed(3)}, ${r.leastHeldAt})`).toBe(0);
  });

  it.each(SEEDS)("night.first, seed %i, to its third pot: no corner of a stack of the pot at rest lies outside the line", (seed) => {
    const r = readOf(seed);
    expect(r.farthest, `the farthest corner from the middle, metres (${r.farthestAt})`).toBeLessThanOrEqual(LINE.radius + 1e-9);
  });
});

describe("a part of the pot taken (the lead's B4795 (2): from the pile tops down)", () => {
  const clock = clockNumbers();
  /** The three men push five stacks each on a table as it is set up; `take` of them then go to Sal. */
  const takeOf = (take: number): { went: number; over: number; said: string } => {
    const world: World = emptyWorld(config, 7);
    const ctx: Ctx = { config, random: createRandom(7), clock };
    system.init(world, ctx);
    let tick = 0;
    const step = () => {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      tick++;
    };
    for (let i = 0; i < 5; i++) step();
    for (const man of ["Sal", "Vince", "Donnie"] as const) pushToPot(world.things, man, 5, tick, clock);
    for (let i = 0; i < 600 && potOf(world.things).some((t) => t.data.path === true); i++) step();
    for (let i = 0; i < 30; i++) step();
    const pot = potOf(world.things);
    expect(pot.length, "stacks of the pot").toBe(15);
    expect(pot.some((t) => t.data.path === true), "a stack still on its way").toBe(false);
    const outlines = new Map(pot.map((t) => [t.id, (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat)]));
    const height = new Map(pot.map((t) => [t.id, t.p[1]]));
    const went = potTo(world.things, "Sal", take, tick, clock);
    const left = potOf(world.things);
    const taken = pot.filter((t) => !left.includes(t));
    const over = left.filter((b) => taken.some((a) => height.get(b.id)! > height.get(a.id)! + 1e-6 && shared(outlines.get(a.id)!, outlines.get(b.id)!) > CROSS_M2));
    return { went, over: over.length, said: over.map((t) => t.id).join(", ") };
  };

  it("fifteen stacks pushed by the men, then 1 to 14 of them taken back: no stack left in the pot lies over a taken one", () => {
    const rows: string[] = [];
    let bad = 0;
    let most = 0;
    for (let take = 1; take <= 14; take++) {
      const r = takeOf(take);
      expect(r.went, `stacks that went at a take of ${take}`).toBe(take);
      if (r.over > 0) bad++;
      most = Math.max(most, r.over);
      rows.push(`${take}: ${r.over}`);
    }
    console.log(`MEASURED fifteen stacks in the pot, a take of 1 to 14: stacks left over a taken one, by the take: ${rows.join(", ")}; takes with one or more ${bad} of 14, the most ${most}`);
    expect(bad, `takes that left a stack over a taken one (${rows.join(", ")})`).toBe(0);
  });
});
