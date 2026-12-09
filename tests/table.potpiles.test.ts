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
//
// THE PLAYER'S STACK TAKEN WHERE IT LIES ("then a thrown stack onto the nearest pile under the cap or a free
// place 1 mm clear, with the mark for a pile's stacks"). The men have pushed fifteen stacks (two piles); one
// stack of the player's lies at rest past his line and the game takes it where it lies (takeWhereItLies, as
// index.ts calls it for his bet). Three places: clear of the piles on the felt; on the felt 0.5 mm from a
// pile's foot; on a pile's top stack with 0.6 of its outline on it. Owed after the ways end: every stack of
// the pot carries a pile's mark, the clear one has not moved, none is in another, stacks of different piles
// lie 1 mm apart, and a stack on another has 0.8 of its outline on it. Before, the taken stack had no mark and
// stayed where it lay: MEASURED on 711aebdc, 3 of 3 red.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { HAND, REST_CLEAR_M, footprintOf, freePlaceNear, gapBetween, halfOf, isPastTheLine, kindOf, layAt, placeBack, potOf, potTo, pushToPot, qLying, stacksWorth, system, takeWhereItLies, thingById, toPot, yawOf } from "../src/scenes/table";
import { LINE, TABLE } from "../src/scenes/table/layout";
import { POT_PILE_CAP } from "../src/scenes/table/money";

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

describe("the player's stack taken where it lies (the lead's B4795 (2): a thrown stack, with the mark)", () => {
  const clock = clockNumbers();
  type How = "clear" | "beside" | "on";
  const takenAt = (how: How) => {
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
    const pot = potOf(world.things);
    expect(pot.length, "stacks of the pot").toBe(15);
    // The highest pile's top stack and its foot.
    const top = pot.slice().sort((a, b) => b.p[1] - a.p[1])[0]!;
    const foot = pot.filter((t) => t.data.heap === top.data.heap).sort((a, b) => a.p[1] - b.p[1])[0]!;
    const his = (world.things.list as Thing[]).filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table").sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0]!;
    const yaw = yawOf(top.q);
    // Across the top stack's short side, toward the player (+z of the table).
    const ax = Math.sin(yaw);
    const az = Math.cos(yaw);
    const sign = az >= 0 ? 1 : -1;
    const short = kindOf("stack").size[2];
    if (how === "clear") layAt(world.things, his, 0.1, 0.06, qLying(0));
    else if (how === "on") layAt(world.things, his, top.p[0] + sign * ax * 0.4 * short, top.p[2] + sign * az * 0.4 * short, qLying(yaw));
    else {
      const fy = yawOf(foot.q);
      layAt(world.things, his, foot.p[0] + sign * Math.sin(fy) * (short + 0.0005), foot.p[2] + sign * Math.cos(fy) * (short + 0.0005), qLying(fy));
    }
    const lay = [...his.p];
    const level = Math.round((his.p[1] - TALL / 2 - TABLE.feltY) / TALL);
    const went = takeWhereItLies(world.things, "You", stacksWorth(his), tick, clock);
    for (let i = 0; i < 600 && potOf(world.things).some((t) => t.data.path === true); i++) step();
    for (let i = 0; i < 30; i++) step();
    const all = potOf(world.things);
    const outlines = all.map((t) => (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat));
    let pairs = 0;
    let apart = Infinity;
    let leastHeld = 1;
    all.forEach((a, i) => {
      const lv = Math.round((a.p[1] - TALL / 2 - TABLE.feltY) / TALL);
      let held = lv > 0 ? 0 : 1;
      all.forEach((b, j) => {
        if (i === j) return;
        if (j > i && Math.abs(a.p[1] - b.p[1]) < TALL - 1e-6 && shared(outlines[i]!, outlines[j]!) > CROSS_M2) pairs++;
        if (j > i && a.data.heap !== b.data.heap) apart = Math.min(apart, gapBetween(outlines[i]!, outlines[j]!));
        if (lv > 0 && Math.abs(b.p[1] + TALL - a.p[1]) < 1e-6) held += shared(outlines[i]!, outlines[j]!) / AREA;
      });
      leastHeld = Math.min(leastHeld, held);
    });
    const moved = Math.hypot(his.p[0] - lay[0]!, his.p[2] - lay[2]!);
    const r = { went, level, marked: all.filter((t) => Number.isInteger(t.data.heap)).length, count: all.length, pairs, apart, leastHeld, moved, his };
    console.log(`MEASURED the player's ${his.id} laid ${how} (level ${level}) and taken where it lies: ${r.marked} of ${r.count} stacks of the pot carry a pile's mark; it moved ${(moved * 1000).toFixed(2)} mm, its pile ${String(his.data.heap)}, order ${String(his.data.heapN)}; in one another ${pairs}; stacks of different piles ${(apart * 1000).toFixed(2)} mm apart at the least; the least held ${leastHeld.toFixed(3)}`);
    return r;
  };
  const owed = (r: ReturnType<typeof takenAt>) => {
    expect(r.went, "his stack taken where it lies").toBe(1);
    expect(r.count, "stacks of the pot").toBe(16);
    expect(r.marked, "stacks of the pot that carry a pile's mark").toBe(16);
    expect(r.pairs, "pairs in one another").toBe(0);
    expect(r.apart, "stacks of different piles, the least gap by outline, metres").toBeGreaterThanOrEqual(0.001 - 1e-9);
    expect(r.leastHeld, "the least share of a stack's outline on the tops right under it").toBeGreaterThanOrEqual(HELD_LEAST - 1e-9);
  };

  it("clear of the piles on the felt: it stays where it lies and is a pile of its own", () => {
    const r = takenAt("clear");
    expect(r.level, "it lies on the felt").toBe(0);
    owed(r);
    expect(r.moved, "it moved, metres").toBeLessThan(1e-9);
    expect(r.his.data.heapN, "its order in its pile").toBe(0);
  });

  it("on the felt 0.5 mm from a pile's foot: it goes onto a pile or to a place 1 mm clear", () => {
    const r = takenAt("beside");
    expect(r.level, "it lies on the felt").toBe(0);
    owed(r);
    expect(r.moved, "it moved, metres").toBeGreaterThan(1e-4);
  });

  it("on a pile's top stack with 0.6 of its outline on it: it is drawn in onto a pile by 0.8 or goes to a place 1 mm clear", () => {
    const r = takenAt("on");
    expect(r.level, "it lies on a pile").toBeGreaterThan(0);
    owed(r);
    expect(r.moved, "it moved, metres").toBeGreaterThan(1e-4);
  });
});

/**
 * WHAT COMES TO THE POT ANOTHER WAY, OR LEAVES A PILE (the lead's B4827: "a row for each, read red or green ...
 * A stray sent to the middle while a pile stands there must not stand in it."; and the keys, found with them).
 * The men have pushed fifteen stacks (12 and 3). Then one of:
 *  - the keys are staked (index.ts, keys_staked: toPot), and the men push fifteen more;
 *  - the player takes the top stack of a pile up and lets it go at rest over a clear place inside the ring, and
 *    over the other pile's top;
 *  - the top stack of a pile lies on the floor and a man brings it back (queries.ts, placeBack);
 *  - the pot's roll (the player's, taken where it lay) is held over a die and let go with no speed: no fall is
 *    let there, and it is sent home.
 * Owed at rest, of the pot's stacks on the table: none in another; every one inside the ring carries a pile's
 * mark; of ONE pile, as its stacks lie, each lies on the one under it (underside at its top within 0.01 mm, 0.8
 * of its outline on it) and the lowest on the felt; stacks of different piles 1 mm apart. Of the keys and the
 * roll: on the felt, and REST_CLEAR_M from every stack of the pot by outline.
 */
describe("what comes to the pot another way, or leaves a pile (the lead's B4827)", () => {
  const clock = clockNumbers();
  const FELT = TABLE.feltY;
  const setUp = () => {
    const world: World = emptyWorld(config, 7);
    const ctx: Ctx = { config, random: createRandom(7), clock };
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    const things = world.things;
    const stacks = () => potOf(things).filter((t) => t.kind === "stack" && t.where === "table");
    const push = () => {
      for (const man of ["Sal", "Vince", "Donnie"] as const) pushToPot(things, man, 5, tick, clock);
      for (let i = 0; i < 600 && potOf(things).some((t) => t.data.path === true); i++) step();
      step(30);
    };
    const rest = (t: Thing, most = 900) => {
      let n = 0;
      for (; n < most && !(t.where === "table" && t.asleep && t.data.path !== true && !("goN" in t.data) && t.data.letGo !== true && !potOf(things).some((o) => o.data.path === true)); n++) step();
      step(30);
      return n;
    };
    /** The right hand holds `t` still with its middle at `at`, then lets go, holding still, and goes away. */
    const carryAndLetGo = (t: Thing, at: Vec3) => {
      const o = HAND.gripOffset;
      const hand = world.hands.right;
      const set = (grip: Vec3, holds: string | null) => {
        hand.wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
        hand.holds = holds;
      };
      let grip: Vec3 = [at[0], at[1], at[2]];
      for (let i = 0; i < 3; i++) {
        set(grip, t.id);
        step(i === 0 ? 3 : 1);
        grip = [grip[0] + at[0] - t.p[0], grip[1] + at[1] - t.p[1], grip[2] + at[2] - t.p[2]];
      }
      set(grip, t.id);
      step(8);
      expect(t.heldBy, `${t.id} is in his right hand`).toBe("right");
      expect(Math.hypot(t.p[0] - at[0], t.p[1] - at[1], t.p[2] - at[2]), `${t.id}'s middle from where the hand holds it, metres`).toBeLessThan(0.001);
      set(grip, null);
      step();
      set([-0.6, FELT + 0.5, 0.9], null);
    };
    /** The empty right hand: its grip point goes level at height `y` in a line from `from` to `to`, `perTick` metres a tick, then away. */
    const sweep = (from: Flat, to: Flat, y: number, perTick = 0.003) => {
      const o = HAND.gripOffset;
      const hand = world.hands.right;
      const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / perTick);
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        hand.wrist = { p: [from[0] + (to[0] - from[0]) * f - o[0], y - o[1], from[1] + (to[1] - from[1]) * f - o[2]], q: [0, 0, 0, 1] };
        hand.holds = null;
        step();
      }
      hand.wrist = { p: [-0.6 - o[0], FELT + 0.5 - o[1], 0.9 - o[2]], q: [0, 0, 0, 1] };
      return steps + 1;
    };
    /** Every stack of the pot at rest on the table (or `most` ticks gone), then 30 ticks more. */
    const restAll = (most = 900) => {
      let n = 0;
      for (; n < most && potOf(things).some((t) => t.kind === "stack" && (t.where !== "table" || !t.asleep || t.heldBy !== null || t.data.path === true || "goN" in t.data || t.data.letGo === true)); n++) step();
      step(30);
      return n;
    };
    step(5);
    push();
    expect(stacks().length, "stacks of the pot").toBe(15);
    return { world, things, step, tick: () => tick, stacks, push, rest, carryAndLetGo, sweep, restAll };
  };
  /** The pot's stacks at rest, read. `loose`: the keys or the roll, read against them. */
  const read = (what: string, n: ReturnType<typeof setUp>, loose?: Thing) => {
    const all = n.stacks();
    const outlines = all.map((t) => (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat));
    let pairs = 0;
    let apart = Infinity;
    all.forEach((a, i) =>
      all.forEach((b, j) => {
        if (j <= i) return;
        if (Math.abs(a.p[1] - b.p[1]) < TALL - 1e-6 && shared(outlines[i]!, outlines[j]!) > CROSS_M2) pairs++;
        if (Number.isInteger(a.data.heap) && Number.isInteger(b.data.heap) && a.data.heap !== b.data.heap) apart = Math.min(apart, gapBetween(outlines[i]!, outlines[j]!));
      }),
    );
    const noMark = all.filter((t) => !Number.isInteger(t.data.heap) && isPastTheLine([t.p[0], t.p[2]])).map((t) => t.id);
    let foot = 0;
    let stepOff = 0;
    let held = 1;
    const piles = [...new Set(all.filter((t) => Number.isInteger(t.data.heap)).map((t) => Number(t.data.heap)))].sort((a, b) => a - b);
    const counts: number[] = [];
    for (const pile of piles) {
      const of = all.filter((t) => Number(t.data.heap) === pile && Number.isInteger(t.data.heap)).sort((a, b) => a.p[1] - b.p[1]);
      counts.push(of.length);
      foot = Math.max(foot, Math.abs(of[0]!.p[1] - TALL / 2 - FELT));
      for (let i = 1; i < of.length; i++) {
        stepOff = Math.max(stepOff, Math.abs(of[i]!.p[1] - TALL / 2 - (of[i - 1]!.p[1] + TALL / 2)));
        held = Math.min(held, shared((footprintOf(of[i]!) as Flat[]).map((c) => [c[0], c[1]] as Flat), (footprintOf(of[i - 1]!) as Flat[]).map((c) => [c[0], c[1]] as Flat)) / AREA);
      }
    }
    let looseGap = Infinity;
    let looseUp = 0;
    let looseIn = 0;
    if (loose) {
      const o = (footprintOf(loose) as Flat[]).map((c) => [c[0], c[1]] as Flat);
      const half = halfOf(loose);
      looseUp = loose.p[1] - half - FELT;
      all.forEach((t, i) => {
        looseGap = Math.min(looseGap, gapBetween(o, outlines[i]!));
        if (Math.abs(t.p[1] - loose.p[1]) < TALL / 2 + half - 1e-6 && gapBetween(o, outlines[i]!) <= 0) looseIn++;
      });
    }
    const mmOf = (m: number) => (m * 1000).toFixed(2);
    const over = counts.reduce((sum, c) => sum + Math.max(0, c - POT_PILE_CAP), 0);
    const counted = Number(n.things.made["pot.overcap"] ?? 0);
    console.log(`MEASURED ${what}: ${all.length} stacks of the pot at rest on the table; in one another ${pairs}; inside the ring with no pile's mark ${noMark.length}${noMark.length ? ` (${noMark.join(", ")})` : ""}; the piles' stacks ${counts.join(" and ")}; over the cap of ${POT_PILE_CAP}: ${over}, the laying's own count of its last resort ${counted}; a pile's lowest from the felt ${mmOf(foot)} mm at the most; a stack's underside from the top under it in its pile ${mmOf(stepOff)} mm at the most, held ${held.toFixed(3)} at the least; stacks of different piles ${mmOf(apart)} mm apart at the least${loose ? `; ${loose.id} at (${mmOf(loose.p[0])}, ${mmOf(loose.p[2])}) mm, its underside ${mmOf(looseUp)} mm over the felt, ${mmOf(looseGap)} mm from the nearest stack by outline, in ${looseIn} stacks` : ""}`);
    return { count: all.length, pairs, noMark, foot, stepOff, held, apart, looseGap, looseUp, looseIn, over, counted };
  };
  const owed = (r: ReturnType<typeof read>, loose = false) => {
    expect(r.pairs, "pairs of the pot's stacks in one another").toBe(0);
    expect(r.noMark, "stacks of the pot inside the ring with no pile's mark").toEqual([]);
    expect(r.foot, "a pile's lowest stack's underside from the felt, metres").toBeLessThanOrEqual(1e-5);
    expect(r.stepOff, "a stack's underside from the top of the stack under it in its pile, metres").toBeLessThanOrEqual(1e-5);
    expect(r.held, "the share of a stack's outline on the stack under it in its pile").toBeGreaterThanOrEqual(HELD_LEAST - 1e-9);
    expect(r.apart, "stacks of different piles, the least gap by outline, metres").toBeGreaterThanOrEqual(0.001 - 1e-9);
    expect(r.over, "stacks over the cap against those the laying counted as its last resort").toBe(r.counted);
    if (loose) {
      expect(r.looseIn, "stacks it stands in").toBe(0);
      expect(Math.abs(r.looseUp), "its underside from the felt, metres").toBeLessThanOrEqual(0.001);
      expect(r.looseGap, "its outline from the nearest stack of the pot, metres").toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
    }
  };
  const topOf = (n: ReturnType<typeof setUp>, most: boolean): Thing => {
    const all = n.stacks();
    const by = new Map<number, Thing[]>();
    for (const t of all) by.set(Number(t.data.heap), [...(by.get(Number(t.data.heap)) ?? []), t]);
    const piles = [...by.values()].sort((a, b) => (most ? b.length - a.length : a.length - b.length));
    return piles[0]!.sort((a, b) => b.p[1] - a.p[1])[0]!;
  };

  it("the keys staked while two piles stand: they lie on the felt 3 mm from every stack, carry no pile's mark, and the men's next fifteen stacks keep 3 mm from them", () => {
    const n = setUp();
    const keys = thingById(n.things, "keys")!;
    toPot(n.things, keys, n.tick(), clock);
    n.rest(keys);
    const first = read("the keys staked, two piles standing", n, keys);
    n.push();
    const then = read("the keys staked, fifteen more pushed", n, keys);
    expect(Number.isInteger(keys.data.heap), "the keys carry a pile's mark").toBe(false);
    owed(first, true);
    expect(then.count, "stacks of the pot").toBe(30);
    owed(then, true);
  });

  for (const [said, onPile] of [["over a clear place inside the ring", false], ["over the other pile's top", true]] as const)
    it(`a stack of the pot the player takes up from a pile's top and lets go at rest ${said}: every stack of the pot lies in the pile its mark names`, () => {
      const n = setUp();
      const t = topOf(n, false);
      const other = topOf(n, true);
      const at: Vec3 = onPile ? [other.p[0], other.p[1] + TALL + 0.03, other.p[2]] : [0.1, FELT + 0.04, 0.06];
      n.carryAndLetGo(t, at);
      n.rest(t);
      const r = read(`${t.id} of pile ${String(t.data.heap)} taken up and let go at rest ${said}; it lies at (${(t.p[0] * 1000).toFixed(1)}, ${(t.p[2] * 1000).toFixed(1)}) mm, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt, ${t.where}, mark ${String(t.data.heap)}/${String(t.data.heapN)}`, n);
      expect(r.count, "stacks of the pot on the table").toBe(15);
      owed(r);
    });

  it("a stack of the pot that lies on the floor is brought back by a man while two piles stand: it comes to lie in a pile, not in a stack", () => {
    const n = setUp();
    const t = topOf(n, false);
    t.where = "floor";
    t.p = [0.9, TALL / 2, 0.9];
    t.asleep = true;
    expect(placeBack(n.things, t.id, n.tick(), clock), "a man brings it back").toBe(true);
    n.rest(t);
    const r = read(`${t.id} brought back from the floor; it lies at (${(t.p[0] * 1000).toFixed(1)}, ${(t.p[2] * 1000).toFixed(1)}) mm, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt, mark ${String(t.data.heap)}/${String(t.data.heapN)}`, n);
    expect(r.count, "stacks of the pot on the table").toBe(15);
    owed(r);
  });

  it("the pot's roll that lies on the floor is brought back by a man while two piles stand: it does not stand in a stack or on one, and lies on the felt 3 mm from every stack", () => {
    const n = setUp();
    const roll = (n.things.list as Thing[]).find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table")!;
    layAt(n.things, roll, 0.1, 0.06, qLying(0));
    expect(takeWhereItLies(n.things, "You", stacksWorth(roll), n.tick(), clock), "the roll taken where it lies, in stacks").toBe(stacksWorth(roll));
    roll.where = "floor";
    roll.p = [0.9, halfOf(roll), 0.9];
    roll.asleep = true;
    expect(placeBack(n.things, roll.id, n.tick(), clock), "a man brings it back").toBe(true);
    n.rest(roll);
    owed(read("the pot's roll brought back from the floor", n, roll), true);
  });

  it("the pot's roll held over a die and let go with no speed is sent home while two piles stand: it does not stand in a stack, and lies on the felt 3 mm from every stack", () => {
    const n = setUp();
    const roll = (n.things.list as Thing[]).find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table")!;
    layAt(n.things, roll, 0.1, 0.06, qLying(0));
    expect(takeWhereItLies(n.things, "You", stacksWorth(roll), n.tick(), clock), "the roll taken where it lies, in stacks").toBe(stacksWorth(roll));
    const die = (n.things.list as Thing[]).find((t) => t.kind === "die" && t.where === "table")!;
    n.carryAndLetGo(roll, [die.p[0], die.p[1] + 0.06, die.p[2]]);
    const ticks = n.rest(roll);
    const r = read(`the pot's roll let go with no speed over ${die.id} at (${(die.p[0] * 1000).toFixed(1)}, ${(die.p[2] * 1000).toFixed(1)}) mm; the rule: ${String(roll.data.letGoRule)}; at rest after ${ticks} ticks`, n, roll);
    expect(String(roll.data.letGoRule), "why no fall was let").toContain("no fall is let");
    owed(r, true);
  });

  // THE THREE NOT DONE (the lead's B4865 (4), Dec 9, 2026: "one red row each, the one a player's hand reaches
  // most easily first; no mend before its row"). Each is read as the rows above are (read, owed): after the
  // stacks have come to rest, every stack of the pot lies in the pile its mark names (a pile's lowest on the
  // felt, each next on the top of the one under it, 0.8 of its outline on it), no two are in one another, and
  // stacks of different piles lie 1 mm apart.
  //   1. PUSHED: an empty hand that holds nothing goes level through a pile, 3 mm a tick (pushWith, queries.ts).
  //      Two reads: the hand at the height of the fuller pile's top stack alone, and the hand 20 mm over the
  //      felt; each from 90 mm before the pile's middle to 60 mm past it, toward the other pile's middle.
  //   2. FROM UNDER: the player takes up the lowest stack of the fuller pile and lets it go at rest over a
  //      clear place inside the ring.
  //   3. OUTSIDE THE LINE: the player takes up the top stack of the smaller pile and lets it go at rest over
  //      clear felt outside the line. Owed besides, 3 s (shop.returnSeconds) after it has come to rest: no corner
  //      of a stack of the pot at rest on the table lies outside the line (the bar of the played nights' row
  //      above, read here on a made-up let-go).
  describe("the pot's stacks the player's hand moves another way (the lead's B4865 (4))", () => {
    type Night = ReturnType<typeof setUp>;
    const mm = (m: number) => (m * 1000).toFixed(1);
    const where = (t: Thing) => `(${mm(t.p[0])}, ${mm(t.p[2])}) mm, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt, ${t.where}, mark ${String(t.data.heap)}/${String(t.data.heapN)}`;
    const pilesOf = (n: Night) => {
      const by = new Map<number, Thing[]>();
      for (const t of n.stacks()) by.set(Number(t.data.heap), [...(by.get(Number(t.data.heap)) ?? []), t]);
      return [...by.values()].map((p) => p.sort((a, b) => a.p[1] - b.p[1])).sort((a, b) => b.length - a.length);
    };

    it("a pile of the pot an empty hand pushes, at its top stack's height and 20 mm over the felt: every stack of the pot lies in the pile its mark names", () => {
      const reads = (["top", "low"] as const).map((how) => {
        const n = setUp();
        const [full, small] = pilesOf(n);
        const top = full![full!.length - 1]!;
        const from0: Flat = [full![0]!.p[0], full![0]!.p[2]];
        const to0: Flat = [small![0]!.p[0], small![0]!.p[2]];
        const far = Math.hypot(to0[0] - from0[0], to0[1] - from0[1]);
        const u: Flat = [(to0[0] - from0[0]) / far, (to0[1] - from0[1]) / far];
        // At the top stack's height the flat of the hand reaches that stack alone (HAND.palmBelowM under the grip point).
        const y = how === "top" ? top.p[1] + HAND.palmBelowM - 0.001 : FELT + 0.02;
        const before = new Map(n.stacks().map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
        const ticks = n.sweep([from0[0] - u[0] * 0.09, from0[1] - u[1] * 0.09], [from0[0] + u[0] * 0.06, from0[1] + u[1] * 0.06], y);
        const waited = n.restAll();
        const moved = n.stacks().filter((t) => Math.hypot(t.p[0] - before.get(t.id)![0], t.p[1] - before.get(t.id)![1], t.p[2] - before.get(t.id)![2]) > 1e-4);
        const most = moved.reduce((m, t) => Math.max(m, Math.hypot(t.p[0] - before.get(t.id)![0], t.p[2] - before.get(t.id)![2])), 0);
        const r = read(`the pile of ${full!.length} pushed by an empty hand ${how === "top" ? "at its top stack's height" : "20 mm over the felt"} (grip point ${mm(y - FELT)} mm over the felt, ${ticks} ticks, toward the pile of ${small!.length} ${mm(far)} mm off; at rest after ${waited} ticks): ${moved.length} of the pot's stacks moved, the furthest ${mm(most)} mm over the felt's plane; ${top.id} lies at ${where(top)}`, n);
        return { r, moved: moved.length, count: r.count };
      });
      for (const x of reads) expect(x.moved, "stacks of the pot the hand moved (else this row reads nothing)").toBeGreaterThan(0);
      for (const x of reads) {
        expect(x.count, "stacks of the pot on the table").toBe(15);
        owed(x.r);
      }
    });

    it("the lowest stack of a pile of the pot the player takes up from under the others and lets go at rest over a clear place inside the ring: every stack of the pot lies in the pile its mark names, then and after fifteen more are pushed", () => {
      const n = setUp();
      const [full] = pilesOf(n);
      const t = full![0]!;
      const pile = Number(t.data.heap);
      n.carryAndLetGo(t, [0.1, FELT + 0.04, 0.06]);
      n.rest(t);
      n.restAll();
      const left = n.stacks().filter((o) => o !== t && Number(o.data.heap) === pile).sort((a, b) => a.p[1] - b.p[1]);
      const r = read(`${t.id}, the lowest of the pile of ${full!.length} (mark ${pile}), taken up and let go at rest over a clear place inside the ring; it lies at ${where(t)}; the ${left.length} left with the mark ${pile}: the lowest's underside ${left.length ? ((left[0]!.p[1] - TALL / 2 - FELT) * 1000).toFixed(2) : "-"} mm over the felt`, n);
      n.push();
      const then = read(`${t.id} taken from under its pile, then fifteen more pushed by the men`, n);
      expect(r.count, "stacks of the pot on the table").toBe(15);
      owed(r);
      expect(then.count, "stacks of the pot on the table after fifteen more").toBe(30);
      owed(then);
    });

    it("a stack of the pot the player takes up from a pile's top and lets go at rest over clear felt outside the line: every stack of the pot lies in the pile its mark names, and none has a corner outside the line", () => {
      const n = setUp();
      const piles = pilesOf(n);
      const small = piles[piles.length - 1]!;
      const t = small[small.length - 1]!;
      // A clear place outside the line: the first on a ring 0.25 m from the middle, from the player's side round, 20 mm from every thing's outline.
      let at: Flat | null = null;
      const others = (n.things.list as Thing[]).filter((o) => o && o !== t && o.where === "table").map((o) => footprintOf(o) as Flat[]).filter((o) => o.length > 0);
      for (let k = 0; k < 72 && !at; k++) {
        const a = Math.PI / 2 + ((k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI) / 36;
        const c: Flat = [0.25 * Math.cos(a), 0.25 * Math.sin(a)];
        const yaw = yawOf(t.q);
        const [hx, hz] = [kindOf("stack").size[0] / 2, kindOf("stack").size[2] / 2];
        const poly = ([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as Flat[]).map(([x, z]) => [c[0] + x * Math.cos(yaw) + z * Math.sin(yaw), c[1] - x * Math.sin(yaw) + z * Math.cos(yaw)] as Flat);
        if (others.every((o) => gapBetween(poly, o) >= 0.02)) at = c;
      }
      expect(at, "a clear place on the ring 0.25 m from the middle").not.toBeNull();
      n.carryAndLetGo(t, [at![0], FELT + 0.04, at![1]]);
      const ticks = n.rest(t);
      n.step(Math.ceil(config.shop.returnSeconds * clock.tickHz));
      n.restAll();
      const outside = n.stacks().filter((o) => (footprintOf(o) as Flat[]).some((c) => Math.hypot(c[0], c[1]) > LINE.radius + 1e-9));
      const farthest = n.stacks().reduce((m, o) => Math.max(m, ...(footprintOf(o) as Flat[]).map((c) => Math.hypot(c[0], c[1]))), 0);
      const r = read(`${t.id}, the top of the pile of ${small.length}, taken up and let go at rest over clear felt at (${mm(at![0])}, ${mm(at![1])}) mm, outside the line; the rule: ${String(t.data.letGoRule)}; at rest after ${ticks} ticks, read ${config.shop.returnSeconds} s later: it lies at ${where(t)}, spot ${String(t.data.spot)}, owner ${String(t.owner)}; stacks of the pot with a corner outside the line ${outside.length}, the farthest corner ${mm(farthest)} mm from the middle against ${mm(LINE.radius)}`, n);
      expect(r.count, "stacks of the pot on the table").toBe(15);
      expect(outside.map((o) => o.id), "stacks of the pot at rest with a corner outside the line").toEqual([]);
      owed(r);
    });

    // THE THREE STILL NOT DONE (the lead's B4891 (4), Dec 9, 2026: "your three not-done cases each written as a
    // row, red or green, by name"; "for the slide, the greatest step of a stack in one tick printed in mm (no
    // jump) and what it slides through read once").
    //   4. ON ITS WAY TO A PUSHED PILE: the men push fifteen more; while stacks are on their way, the empty hand
    //      goes 20 mm over the felt through the pile at rest that the most of them are marked for (as row 1's
    //      low read: 3 mm a tick, from 90 mm before its middle to 60 mm past it, toward the other pile).
    //   5. A CORNER OUTSIDE: the player takes up the top stack of the smaller pile and lets it go at rest over
    //      clear felt 150 mm from the middle: its middle inside the line (160 mm), a corner outside it. Owed as
    //      row 3: 3 s after it has come to rest no stack of the pot has a corner outside the line.
    //   6. THE SLIDE IN: row 3's let-go, at a place clear for the stack as the hand holds it, read tick by tick from the let-go to the end: the stack's greatest
    //      step in one tick (the world's place, not the drawn one; the bar is B528's of tests/table.loosesteps,
    //      60 mm), and every tick on which its outline lies in the outline of another thing on the table at a
    //      height they share.
    /** A clear place for `t`, turned by `yaw`, on a ring `ring` metres from the middle, from the player's side round, 20 mm from every thing's outline. */
    const clearOnRing = (n: Night, t: Thing, ring: number, yaw = yawOf(t.q)): Flat | null => {
      const others = (n.things.list as Thing[]).filter((o) => o && o !== t && o.where === "table").map((o) => footprintOf(o) as Flat[]).filter((o) => o.length > 0);
      const [hx, hz] = [kindOf("stack").size[0] / 2, kindOf("stack").size[2] / 2];
      for (let k = 0; k < 72; k++) {
        const a = Math.PI / 2 + ((k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI) / 36;
        const c: Flat = [ring * Math.cos(a), ring * Math.sin(a)];
        const poly = ([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as Flat[]).map(([x, z]) => [c[0] + x * Math.cos(yaw) + z * Math.sin(yaw), c[1] - x * Math.sin(yaw) + z * Math.cos(yaw)] as Flat);
        if (others.every((o) => gapBetween(poly, o) >= 0.02)) return c;
      }
      return null;
    };
    const cornersOf = (t: Thing) => (footprintOf(t) as Flat[]).map((c) => Math.hypot(c[0], c[1]));

    it("stacks on their way to a pile of the pot while an empty hand pushes that pile's stacks: every stack of the pot lies in the pile its mark names", () => {
      const n = setUp();
      for (const man of ["Sal", "Vince", "Donnie"] as const) pushToPot(n.things, man, 5, n.tick(), clock);
      const onWay = () => potOf(n.things).filter((t) => t.kind === "stack" && t.data.path === true);
      const lying = () => n.stacks().filter((t) => t.data.path !== true);
      const by = new Map<number, number>();
      for (const t of onWay()) by.set(Number(t.data.heap), (by.get(Number(t.data.heap)) ?? 0) + 1);
      const marks = [...by.entries()].map(([pile, count]) => `${count} for pile ${pile}`).join(", ");
      const piles = new Map<number, Thing[]>();
      for (const t of lying()) piles.set(Number(t.data.heap), [...(piles.get(Number(t.data.heap)) ?? []), t]);
      // The pile at rest that the most stacks on their way are marked for.
      const pile = [...piles.keys()].sort((a, b) => (by.get(b) ?? 0) - (by.get(a) ?? 0) || a - b)[0]!;
      const full = piles.get(pile)!.sort((a, b) => a.p[1] - b.p[1]);
      const other = [...piles.entries()].filter(([k]) => k !== pile).map(([, v]) => v.sort((a, b) => a.p[1] - b.p[1]))[0]!;
      const from0: Flat = [full[0]!.p[0], full[0]!.p[2]];
      const to0: Flat = [other[0]!.p[0], other[0]!.p[2]];
      const far = Math.hypot(to0[0] - from0[0], to0[1] - from0[1]);
      const u: Flat = [(to0[0] - from0[0]) / far, (to0[1] - from0[1]) / far];
      const before = new Map(full.map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
      const o = HAND.gripOffset;
      const hand = n.world.hands.right;
      const y = FELT + 0.02;
      let firstMoved = -1;
      let onWayThen = 0;
      const steps = Math.ceil(0.15 / 0.003);
      for (let i = 0; i <= steps; i++) {
        const along = -0.09 + (0.15 * i) / steps;
        hand.wrist = { p: [from0[0] + u[0] * along - o[0], y - o[1], from0[1] + u[1] * along - o[2]], q: [0, 0, 0, 1] };
        hand.holds = null;
        n.step();
        if (firstMoved < 0 && full.some((t) => Math.hypot(t.p[0] - before.get(t.id)![0], t.p[1] - before.get(t.id)![1], t.p[2] - before.get(t.id)![2]) > 1e-4)) {
          firstMoved = i;
          onWayThen = onWay().filter((t) => Number(t.data.heap) === pile).length;
        }
      }
      hand.wrist = { p: [-0.6 - o[0], FELT + 0.5 - o[1], 0.9 - o[2]], q: [0, 0, 0, 1] };
      const onWayAfter = onWay().length;
      const waited = n.restAll();
      const moved = full.filter((t) => Math.hypot(t.p[0] - before.get(t.id)![0], t.p[1] - before.get(t.id)![1], t.p[2] - before.get(t.id)![2]) > 1e-4).length;
      const r = read(`fifteen more pushed by the men (on their way at the start: ${marks}); the empty hand 20 mm over the felt through pile ${pile} of ${full.length} at rest (${steps + 1} ticks, toward the pile of ${other.length} ${mm(far)} mm off): a stack of the pile first moved on the hand's tick ${firstMoved}, with ${onWayThen} still on their way marked for that pile; ${onWayAfter} of the pot's on their way when the hand left; ${moved} of the pile's ${full.length} moved; at rest after ${waited} ticks`, n);
      expect(moved, "stacks of the pile the hand moved (else this row reads nothing)").toBeGreaterThan(0);
      expect(onWayThen, "stacks on their way marked for the pile when its first stack moved (else this row reads nothing)").toBeGreaterThan(0);
      expect(r.count, "stacks of the pot on the table").toBe(30);
      owed(r);
    });

    it("a stack of the pot the player lets go at rest on clear felt with its middle inside the line and a corner outside it: every stack of the pot lies in the pile its mark names, and none has a corner outside the line", () => {
      const n = setUp();
      const piles = pilesOf(n);
      const small = piles[piles.length - 1]!;
      const t = small[small.length - 1]!;
      const at = clearOnRing(n, t, 0.15);
      expect(at, "a clear place on the ring 0.15 m from the middle").not.toBeNull();
      n.carryAndLetGo(t, [at![0], FELT + 0.04, at![1]]);
      // Read as it is let go, over the place: once at rest it may have gone in.
      const then = { at: [t.p[0], t.p[2]] as Flat, far: Math.max(...cornersOf(t)) };
      const ticks = n.rest(t);
      n.step(Math.ceil(config.shop.returnSeconds * clock.tickHz));
      n.restAll();
      const outside = n.stacks().filter((o) => cornersOf(o).some((c) => c > LINE.radius + 1e-9));
      const farthest = n.stacks().reduce((m, o) => Math.max(m, ...cornersOf(o)), 0);
      const r = read(`${t.id}, the top of the pile of ${small.length}, taken up and let go at rest over clear felt at (${mm(at![0])}, ${mm(at![1])}) mm, its middle ${mm(Math.hypot(at![0], at![1]))} mm from the table's middle (the line ${mm(LINE.radius)}); the rule: ${String(t.data.letGoRule)}; let go at (${mm(then.at[0])}, ${mm(then.at[1])}) mm, its farthest corner ${mm(then.far)} mm from the middle; at rest and on no path after ${ticks} ticks; read ${config.shop.returnSeconds} s later: it lies at ${where(t)}; the farthest corner of a stack of the pot ${mm(farthest)} mm from the middle; with a corner outside the line ${outside.length}${outside.length ? ` (${outside.map((o) => o.id).join(", ")})` : ""}`, n);
      expect(then.far, "its farthest corner from the middle as it is let go, metres (else this row reads nothing)").toBeGreaterThan(LINE.radius);
      expect(r.count, "stacks of the pot on the table").toBe(15);
      expect(outside.map((o) => o.id), "stacks of the pot at rest with a corner outside the line").toEqual([]);
      owed(r);
    });

    it("a stack of the pot that slides in from outside the line: it goes no further than 60 mm in a tick and through no other thing on the table", () => {
      const n = setUp();
      const piles = pilesOf(n);
      const small = piles[piles.length - 1]!;
      const t = small[small.length - 1]!;
      // The place is clear for the stack as the hand holds it (turned 0), not as it lay on its pile: with the
      // pile's turn the place of row 3 has a corner of the stack over dice.1, and it comes to lie in the die.
      const at = clearOnRing(n, t, 0.25, 0);
      expect(at, "a clear place on the ring 0.25 m from the middle").not.toBeNull();
      n.carryAndLetGo(t, [at![0], FELT + 0.04, at![1]]);
      const mine0 = (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat);
      const clear0 = (n.things.list as Thing[]).filter((o) => o && o !== t && o.where === "table").map((o) => footprintOf(o) as Flat[]).filter((o) => o.length > 0).reduce((m, o) => Math.min(m, gapBetween(mine0, o)), Infinity);
      expect(clear0, "its outline from the nearest thing's as it is let go, metres (else it is let go into a thing)").toBeGreaterThanOrEqual(0.019);
      let last: Vec3 = [t.p[0], t.p[1], t.p[2]];
      let most = 0;
      let mostAt = 0;
      let ticks = 0;
      let slid = 0;
      let slidTicks = 0;
      let high = 0;
      const through = new Map<string, { ticks: number; deepest: number }>();
      const tick = () => {
        n.step();
        ticks++;
        const far = Math.hypot(t.p[0] - last[0], t.p[1] - last[1], t.p[2] - last[2]);
        if (far > most) [most, mostAt] = [far, ticks];
        if (t.data.path === true) {
          slid += Math.hypot(t.p[0] - last[0], t.p[2] - last[2]);
          slidTicks++;
          high = Math.max(high, t.p[1] - TALL / 2 - FELT);
        }
        last = [t.p[0], t.p[1], t.p[2]];
        const mine = (footprintOf(t) as Flat[]).map((c) => [c[0], c[1]] as Flat);
        for (const other of n.things.list as Thing[]) {
          if (!other || other === t || other.where !== "table" || other.heldBy !== null) continue;
          if (Math.abs(other.p[1] - t.p[1]) >= halfOf(other) + TALL / 2 - 1e-6) continue;
          const theirs = (footprintOf(other) as Flat[]).map((c) => [c[0], c[1]] as Flat);
          if (theirs.length === 0) continue;
          const area = shared(mine, theirs);
          if (area <= CROSS_M2) continue;
          const was = through.get(other.id) ?? { ticks: 0, deepest: 0 };
          through.set(other.id, { ticks: was.ticks + 1, deepest: Math.max(was.deepest, area) });
        }
      };
      const resting = () => t.where === "table" && t.asleep && t.data.path !== true && !("goN" in t.data) && t.data.letGo !== true;
      for (let i = 0; i < 900 && !resting(); i++) tick();
      const first: Flat = [t.p[0], t.p[2]];
      for (let i = 0; i < Math.ceil(config.shop.returnSeconds * clock.tickHz) + 60; i++) tick();
      for (let i = 0; i < 900 && !resting(); i++) tick();
      const named = [...through.entries()].map(([id, x]) => `${id} on ${x.ticks} ticks, ${(x.deepest * 1e6).toFixed(1)} mm2 of outline shared at the most`);
      const r = read(`${t.id} let go at rest over clear felt at (${mm(at![0])}, ${mm(at![1])}) mm, outside the line, ${mm(clear0)} mm clear of the nearest thing's outline, read on each of ${ticks} ticks from the let-go: it first lay at rest at (${mm(first[0])}, ${mm(first[1])}) mm and lies at ${where(t)}; on a path ${slidTicks} ticks, ${mm(slid)} mm over the felt, its underside ${mm(high)} mm over the felt at the most; its greatest step in one tick ${mm(most)} mm (tick ${mostAt} after the let-go; the world's place); in the outline of another thing on the table at a height they share: ${named.length ? named.join("; ") : "none"}`, n);
      expect(slid, "how far it slid on its path, metres (else this row reads nothing)").toBeGreaterThan(0.05);
      expect(Math.max(...cornersOf(t)), "its farthest corner from the middle at the end, metres").toBeLessThanOrEqual(LINE.radius + 1e-9);
      expect(most, "its greatest step in one tick, metres").toBeLessThanOrEqual(0.06);
      expect(named, "things on the table it slid through").toEqual([]);
      owed(r);
    });
  });

  // FOUND by the row above that lets a stack go outside the line (the place it had was clear for the stack as
  // the pile turns it and not as the hand holds it): the fall of a stack that is in no pot. A stack is not one
  // of letgo.ts's kinds, so the hand's let-go is a bare fall (queries.ts, dropFree). Not the pot's; it stands
  // here because this file has the hand that holds a thing still. No bar of another row is touched.
  describe("a stack the player lets fall onto a die (found beside the lead's B4891 (4))", () => {
    it("the player's own stack, in no pot, let go at rest with 5 mm of its end over a die: at rest it does not lie in the die", () => {
      const n = setUp();
      const mm = (m: number) => (m * 1000).toFixed(1);
      const t = (n.things.list as Thing[]).filter((o) => o && o.kind === "stack" && o.owner === "You" && o.where === "table" && o.data.spot !== "pot").sort((a, b) => b.p[1] - a.p[1])[0]!;
      const dieTall = kindOf("die").size[1];
      const [hx, hz] = [kindOf("stack").size[0] / 2, kindOf("stack").size[2] / 2];
      const lying = (o: Thing) => o && o !== t && o.where === "table" && o.heldBy === null;
      // The hand holds the stack turned 0: its long side along x. Its end 5 mm over a die's side, at the first
      // die and side where the held stack is 10 mm clear of every other thing on the table.
      let die: Thing | null = null;
      let at: Vec3 = [0, 0, 0];
      for (const d of (n.things.list as Thing[]).filter((o) => lying(o) && o.kind === "die").sort((a, b) => (a.id < b.id ? -1 : 1))) {
        const xs = (footprintOf(d) as Flat[]).map((c) => c[0]);
        for (const side of [1, -1]) {
          const x = side > 0 ? Math.max(...xs) - 0.005 + hx : Math.min(...xs) + 0.005 - hx;
          const poly: Flat[] = [[x - hx, d.p[2] - hz], [x + hx, d.p[2] - hz], [x + hx, d.p[2] + hz], [x - hx, d.p[2] + hz]];
          const clear = (n.things.list as Thing[]).filter((o) => lying(o) && o !== d).every((o) => { const fp = footprintOf(o) as Flat[]; return fp.length === 0 || gapBetween(poly, fp) >= 0.01; });
          if (!die && clear) { die = d; at = [x, FELT + dieTall + 0.01 + TALL / 2, d.p[2]]; }
        }
      }
      expect(t, "a stack of the player's on the table").toBeTruthy();
      expect(die, "a die with a place beside it 10 mm clear of every other thing").not.toBeNull();
      if (!die) return;
      // The stack as the hand holds it (turned 0, its middle within 1 mm of `at`: carryAndLetGo reads that), read
      // before the let-go. It was read one tick after the let-go, which with the mend of B4927 (2) is a tick of its
      // way to the free place; the row's bar, at the end, is as it was.
      const heldPoly: Flat[] = [[at[0] - hx, at[2] - hz], [at[0] + hx, at[2] - hz], [at[0] + hx, at[2] + hz], [at[0] - hx, at[2] + hz]];
      n.carryAndLetGo(t, at);
      const shares = () => gapBetween(footprintOf(t) as Flat[], footprintOf(die) as Flat[]) <= 0 && t.p[1] - TALL / 2 < die.p[1] + dieTall / 2 - 1e-6 && t.p[1] + TALL / 2 > die.p[1] - dieTall / 2 + 1e-6;
      const others = (n.things.list as Thing[]).filter((o) => lying(o) && o !== die).map((o) => ({ id: o.id, fp: footprintOf(o) as Flat[] })).filter((o) => o.fp.length > 0);
      const near = others.reduce((m, o) => { const g = gapBetween(heldPoly, o.fp); return g < m.g ? { g, id: o.id } : m; }, { g: Infinity, id: "" });
      const held = `held at (${mm(at[0])}, ${mm(at[2])}) mm with its underside ${mm(at[1] - TALL / 2 - FELT)} mm over the felt; one tick after the let-go its underside ${mm(t.p[1] - TALL / 2 - FELT)} mm over the felt and the die's top ${mm(die.p[1] + dieTall / 2 - FELT)} mm; as held from the die's outline ${mm(gapBetween(heldPoly, footprintOf(die) as Flat[]))} mm, one tick after the let-go ${mm(gapBetween(footprintOf(t) as Flat[], footprintOf(die) as Flat[]))} mm; the nearest other thing, as held, ${near.id} ${mm(near.g)} mm off`;
      expect(gapBetween(heldPoly, footprintOf(die) as Flat[]), "the held stack's outline from the die's, metres").toBe(0);
      expect(near.g, `the held stack from the nearest other thing (${near.id}), metres`).toBeGreaterThanOrEqual(0.01);
      let ticks = 0, inDie = 0;
      // The first tick after the let-go is counted from where the hand held it.
      let most = Math.hypot(t.p[0] - at[0], t.p[1] - at[1], t.p[2] - at[2]);
      let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
      for (; ticks < 600 && !(t.asleep && die.asleep && t.heldBy === null && t.data.path !== true); ticks++) {
        n.step();
        if (shares()) inDie++;
        most = Math.max(most, Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]));
        was = [t.p[0], t.p[1], t.p[2]];
      }
      n.step(60);
      const gap = gapBetween(footprintOf(t) as Flat[], footprintOf(die) as Flat[]);
      const nearNow = others.reduce((m, o) => { const g = gapBetween(footprintOf(t) as Flat[], o.fp); return g < m.g ? { g, id: o.id } : m; }, { g: Infinity, id: "" });
      console.log(`MEASURED the same stack from the let-go to its rest: its greatest step in one tick ${(most * 1000).toFixed(2)} mm; it lies ${(Math.hypot(t.p[0] - at[0], t.p[2] - at[2]) * 1000).toFixed(1)} mm from where it was held, turned ${((yawOf(t.q) * 180) / Math.PI).toFixed(1)} degrees, ${mm(nearNow.g)} mm from the nearest other thing (${nearNow.id})`);
      expect(most, "its greatest step in one tick from the let-go to its rest, metres").toBeLessThanOrEqual(0.06);
      console.log(`MEASURED ${t.id} (the player's, spot ${String(t.data.spot)}) ${held}; let go with no speed; asleep after ${ticks} ticks, on ${inDie} of them sharing the die's outline and height; read 60 ticks later: it lies at (${mm(t.p[0])}, ${mm(t.p[2])}) mm, ${t.where}, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt; ${die.id} at (${mm(die.p[0])}, ${mm(die.p[2])}) mm, underside ${((die.p[1] - dieTall / 2 - FELT) * 1000).toFixed(2)} mm; their outlines ${mm(gap)} mm apart; sharing outline and height: ${String(shares())}`);
      expect(t.asleep && die.asleep, "the stack and the die are at rest").toBe(true);
      expect(shares(), "at rest the stack shares the die's outline at a height both have").toBe(false);
    });

    it("the same stack let go at rest over a free place (the put-down's own answer near the same die, with 5 mm of room more): it is on no way, and lies where it was held", () => {
      const n = setUp();
      const mm = (m: number) => (m * 1000).toFixed(1);
      const t = (n.things.list as Thing[]).filter((o) => o && o.kind === "stack" && o.owner === "You" && o.where === "table" && o.data.spot !== "pot").sort((a, b) => b.p[1] - a.p[1])[0]!;
      const dieTall = kindOf("die").size[1];
      const die = (n.things.list as Thing[]).filter((o) => o && o.kind === "die" && o.where === "table" && o.heldBy === null).sort((a, b) => (a.id < b.id ? -1 : 1))[0]!;
      expect(die, "a die on the table").toBeTruthy();
      const free = freePlaceNear(n.things, t.id, [die.p[0], die.p[2]], 0.005);
      expect(free, "a free place for the stack near the die, with 5 mm of room more").not.toBeNull();
      if (!free) return;
      const at: Vec3 = [free[0], FELT + dieTall + 0.01 + TALL / 2, free[1]];
      n.carryAndLetGo(t, at);
      const onAWay = t.data.path === true;
      let ticks = 0;
      for (; ticks < 600 && !(t.asleep && t.heldBy === null && t.data.path !== true); ticks++) n.step();
      n.step(60);
      const off = Math.hypot(t.p[0] - at[0], t.p[2] - at[2]);
      console.log(`MEASURED ${t.id} held at (${mm(at[0])}, ${mm(at[2])}) mm, a free place with 5 mm of room more, ${(Math.hypot(at[0] - die.p[0], at[2] - die.p[2]) * 1000).toFixed(1)} mm from ${die.id}'s middle, let go with no speed: on a way one tick after the let-go: ${String(onAWay)}; asleep after ${ticks} ticks, ${(off * 1000).toFixed(3)} mm from where it was held, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt`);
      expect(onAWay, "one tick after the let-go it is on a way").toBe(false);
      expect(t.asleep, "the stack is at rest").toBe(true);
      expect(off, "it lies this far from where it was held, metres").toBeLessThan(0.001);
    });
  });
});
