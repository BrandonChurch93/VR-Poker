// THE POT IS A LOOSE HEAP (the lead's B8037 item 4, Dec 15, 2026): "more than four places at uneven distances
// from the middle, each stack its own turn, a stack may rest ON another and never IN it ... the staked keys
// get a place of their own in the heap". The rule is the world's (things.ts, `stacksMeet`: a pot stack rests
// on the highest pot stack its OUTLINE lies over); the places are a made row (pot-heap.json, potheap-make.ts);
// the rules a row keeps are potheap.ts's. Rows here: the file is the maker's; the row keeps its rules; in the
// world the men's stacks go to the row's places and lie ON one another; stacks laid anywhere in the pot, in
// any order, lie in none; the keys have their place; one test night read tick by tick. The two test nights'
// own bar (0 in one another, 0 in the air, 0 half in the air) is tests/table.pilesapart's and is not repeated.
// Asserted by ticks and counts; seconds are printed as measures. Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom, valueAt } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { LINE, REST_CLEAR_M, SEAT_NAMES, TABLE, footprintOf, gapBetween, kindOf, layAt, potOf, potPlace, pushToPot, qLying, stacksMeet, system, toPot, yawOf } from "../src/scenes/table";
import { HEAP, HEAP_PLACES, KEYS_PLACE, areaOf, heapPieces, inHeapRoom, keysPlaceOutline, rankingCardOutline, restsOn, sharedArea, stackOutline } from "../src/scenes/table/potheap";
import { HEAP_MAKE, heapFileText, makeHeapPlaces } from "../src/scenes/table/potheap-make";
import { readTheList } from "../src/sound/testing/listread";

type Flat = [number, number];
const clock = clockNumbers();
const MEN = (SEAT_NAMES as readonly SeatName[]).filter((s) => s !== "You");
const STACK = kindOf("stack").size;
/** As tests/table.pilesapart reads a pair in one another and a stack in the air or half in the air. */
const HEIGHT_SHARED_M = 0.0005;
const AREA_SHARED_M2 = 4e-6;
const AIR_M = 0.0005;
const CARRIED_SHARE = 0.5;
const mm = (m: number) => (m * 1000).toFixed(1);

const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, step, tick: () => tick };
};
const atRest = (t: Thing): boolean => t.where === "table" && t.heldBy === null && t.data.path !== true;
const isPotStack = (t: Thing): boolean => t.kind === "stack" && t.data.spot === "pot";
const isFlatKind = (t: Thing): boolean => {
  try {
    return kindOf(t.kind).flat === true;
  } catch {
    return false;
  }
};
const outlineOf = (t: Thing): Flat[] => footprintOf(t).map((c) => [c[0], c[1]] as Flat);

/** The pot's stacks at rest read as pilesapart reads them: pairs in one another, stacks in the air, stacks under half carried, and the least share carried. */
const readPot = (list: readonly Thing[]) => {
  const stacks = list.filter((t) => t && isPotStack(t) && atRest(t));
  const outlines = stacks.map(outlineOf);
  // what may carry a stack: every flat thing at rest (the other stacks, a card under it)
  const flats = list.filter((t) => t && atRest(t) && isFlatKind(t));
  const out = { stacks: stacks.length, inPairs: [] as string[], inAir: [] as string[], halfAir: [] as string[], leastCarried: 1, levels: 0 };
  for (let a = 0; a < stacks.length; a++) {
    const s = stacks[a]!;
    for (let b = a + 1; b < stacks.length; b++) {
      const o = stacks[b]!;
      if (Math.abs(s.p[1] - o.p[1]) > STACK[1] - HEIGHT_SHARED_M) continue;
      const area = sharedArea(outlines[a]!, outlines[b]!);
      if (area > AREA_SHARED_M2) out.inPairs.push(`${s.id} in ${o.id} ${(area * 1e6).toFixed(0)} mm2`);
    }
    const under = s.p[1] - STACK[1] / 2;
    out.levels = Math.max(out.levels, Math.round((under - TABLE.feltY) / STACK[1]) + 1);
    let top = TABLE.feltY;
    let carried = 0;
    for (const g of flats) {
      if (g === s || Math.hypot(s.p[0] - g.p[0], s.p[2] - g.p[2]) > 0.25) continue;
      const gTop = g.p[1] + kindOf(g.kind).size[1] / 2;
      if (gTop <= TABLE.feltY || gTop > under + HEIGHT_SHARED_M) continue;
      const area = sharedArea(outlines[a]!, outlineOf(g));
      if (area > AREA_SHARED_M2 && gTop > top) top = gTop;
      if (Math.abs(gTop - under) <= AIR_M) carried += area;
    }
    const share = under - TABLE.feltY <= AIR_M ? 1 : Math.min(1, carried / (STACK[0] * STACK[2]));
    out.leastCarried = Math.min(out.leastCarried, share);
    if (share < CARRIED_SHARE) out.halfAir.push(`${s.id} ${share.toFixed(2)}`);
    if (under - top > AIR_M) out.inAir.push(`${s.id} ${mm(under - top)} mm`);
  }
  return out;
};

describe("the heap's row (pot-heap.json) is the maker's and keeps the heap's rules (B8037 item 4)", () => {
  it("the file is, to the letter, what the maker makes now", () => {
    const t0 = Date.now();
    const text = heapFileText(makeHeapPlaces());
    const file = readFileSync(fileURLToPath(new URL("../src/scenes/table/pot-heap.json", import.meta.url)), "utf8");
    console.log(`[potheap] the maker: ${HEAP_MAKE.count} places, ${((Date.now() - t0) / 1000).toFixed(1)} s (a measure)`);
    expect(file).toBe(text);
  }, 600_000);

  it(`${HEAP_PLACES.length} places, more than four; each rests well on those before it, in the heap's room, clear of the ranking card (and of the keys' place where one is kept); the floor's three lie on the felt at uneven distances, a quarter turn on each, the fourth quarter the keys' own; each piece of a layer over them has a turn of its own`, () => {
    expect(HEAP_PLACES.length).toBe(HEAP_MAKE.count);
    expect(HEAP_PLACES.length).toBeGreaterThan(4);
    const card = rankingCardOutline();
    const keys = keysPlaceOutline();
    const row = heapPieces(HEAP_PLACES);
    const bad: string[] = [];
    let leastCarried = 1;
    let leastCard = Infinity;
    let leastKeys = Infinity;
    let farthest = 0;
    for (let n = 0; n < row.length; n++) {
      const p = row[n]!;
      const rests = restsOn(p.poly, p.at, row.slice(0, n));
      if (!rests.ok) bad.push(`place ${n} does not rest well: carried ${rests.carried.toFixed(2)}`);
      if (rests.bottom > 0) leastCarried = Math.min(leastCarried, rests.carried);
      if (!inHeapRoom(p.poly, p.at, card, keys)) bad.push(`place ${n} is out of the heap's room`);
      leastCard = Math.min(leastCard, gapBetween(p.poly, card));
      leastKeys = Math.min(leastKeys, gapBetween(p.poly, keys));
      for (const c of p.poly) farthest = Math.max(farthest, Math.hypot(c[0], c[1]));
      expect(Math.hypot(p.at[0], p.at[1]), `place ${n}'s middle from the table's middle`).toBeLessThanOrEqual(LINE.potDiscRadius);
    }
    // layers: the pieces of one level
    const levels = row.map((p) => Math.round(p.bottom / STACK[1]));
    const layers = new Map<number, number[]>();
    levels.forEach((l, n) => layers.set(l, [...(layers.get(l) ?? []), n]));
    // a row goes up layer by layer: no place lies lower than one before it
    for (let n = 1; n < levels.length; n++) if (levels[n]! < levels[n - 1]!) bad.push(`place ${n} lies lower (level ${levels[n]}) than place ${n - 1} (level ${levels[n - 1]})`);
    const turnsApart = (a: number, b: number): number => {
      const d = Math.abs(a - b) % Math.PI;
      return Math.min(d, Math.PI - d);
    };
    let leastTurn = Infinity;
    let leastGap = Infinity;
    for (const [level, at] of layers) {
      for (let i = 0; i < at.length; i++) {
        for (let j = i + 1; j < at.length; j++) {
          const a = row[at[i]!]!;
          const b = row[at[j]!]!;
          // the floor's three lie a quarter turn on each (opposite ones lie alike but for their own small turn)
          if (level > 0) leastTurn = Math.min(leastTurn, turnsApart(a.yaw, b.yaw));
          const gap = gapBetween(a.poly, b.poly);
          leastGap = Math.min(leastGap, gap);
          if (gap < HEAP.gapM - 1e-9) bad.push(`places ${at[i]} and ${at[j]} of level ${level} are ${mm(gap)} mm apart`);
        }
      }
    }
    // the felt's pieces: more than two, at uneven distances from the heap's middle and from the table's
    const felt = layers.get(0) ?? [];
    const fromMid = felt.map((n) => Math.hypot(row[n]!.at[0], row[n]!.at[1])).sort((a, b) => a - b);
    let leastStep = Infinity;
    for (let i = 1; i < fromMid.length; i++) leastStep = Math.min(leastStep, fromMid[i]! - fromMid[i - 1]!);
    const turns = new Set(HEAP_PLACES.map((p) => p.yaw.toFixed(5)));
    console.log(
      `[potheap] the row: ${row.length} places on ${layers.size} levels (${[...layers.values()].map((v) => v.length).join(" ")}); the felt's ${felt.length} pieces ${fromMid.map(mm).join(", ")} mm from the table's middle, the least step ${mm(leastStep)} mm; ` +
        `turns: ${turns.size} different of ${row.length}, of one layer the least apart ${((leastTurn * 180) / Math.PI).toFixed(1)} degrees; of one layer the least gap ${mm(leastGap)} mm; off the felt the least share carried ${leastCarried.toFixed(2)}; ` +
        `the farthest corner ${mm(farthest)} mm from the table's middle (the line ${mm(LINE.radius)}); from the ranking card ${mm(leastCard)} mm, from the keys' place ${mm(leastKeys)} mm at the least`,
    );
    expect(bad).toEqual([]);
    expect(felt).toEqual([0, 1, 2]);
    expect(HEAP_MAKE.floor.stacks).toBe(3);
    expect(leastStep).toBeGreaterThanOrEqual(HEAP_MAKE.floor.stepM - 1e-9);
    // the floor: each about its own quarter in the order laid, opposite quarters first; the fourth quarter is the
    // keys' own place, on the player's left, and its round is clear of the three (so of a stack's width of felt
    // there for the player's bet after the men's antes: tests/hands.betpile-men reads that)
    const quarterAt = (at: Flat): number => Math.round((Math.atan2(-(at[1] - HEAP.mid[1]), at[0] - HEAP.mid[0]) + Math.PI * 2) / (Math.PI / 2)) % 4;
    const quarterOf = (n: number): number => quarterAt(row[n]!.at);
    console.log(`[potheap] the floor's quarters in the order laid: ${felt.map(quarterOf).join(" ")}; the keys' quarter ${quarterAt(KEYS_PLACE.at)}, its round from the three: ${felt.map((n) => mm(gapBetween(keys, row[n]!.poly))).join(", ")} mm`);
    expect(new Set(felt.map(quarterOf)).size).toBe(3);
    expect(Math.abs(quarterOf(0) - quarterOf(1))).toBe(2);
    expect(felt.map(quarterOf)).not.toContain(quarterAt(KEYS_PLACE.at));
    expect(KEYS_PLACE.at[0], "the keys' place lies on the player's left").toBeLessThan(0);
    expect(KEYS_PLACE.kept).toBe(true);
    for (const n of felt) expect(gapBetween(keys, row[n]!.poly)).toBeGreaterThanOrEqual(HEAP.cardGapM - 1e-9);
    for (const c of keys) expect(Math.hypot(c[0], c[1]), "the keys' round inside the line").toBeLessThan(LINE.radius);
    expect(turns.size).toBe(row.length);
    expect(leastTurn).toBeGreaterThanOrEqual(HEAP_MAKE.turnApart - 1e-9);
    expect(leastCarried).toBeGreaterThanOrEqual(HEAP.carried);
    expect(farthest).toBeLessThanOrEqual(HEAP.reachM + 1e-9);
    expect(farthest).toBeLessThan(LINE.radius);
    expect(leastCard).toBeGreaterThanOrEqual(HEAP.cardGapM - 1e-9);
    expect(leastKeys).toBeGreaterThanOrEqual(HEAP.cardGapM - 1e-9);
  });

  it("the world's question is the rule's: `stacksMeet` says of 20,000 pairs of places and turns what the outlines' shared area says", () => {
    let meet = 0;
    const wrong: string[] = [];
    for (let i = 0; i < 20000; i++) {
      const a: Flat = [(valueAt(8037, i, 1) - 0.5) * 0.2, (valueAt(8037, i, 2) - 0.5) * 0.2];
      const b: Flat = [(valueAt(8037, i, 3) - 0.5) * 0.2, (valueAt(8037, i, 4) - 0.5) * 0.2];
      const ya = (valueAt(8037, i, 5) - 0.5) * 8;
      const yb = (valueAt(8037, i, 6) - 0.5) * 8;
      const says = stacksMeet(a[0], a[1], ya, b[0], b[1], yb);
      const area = sharedArea(stackOutline(a, ya), stackOutline(b, yb));
      if (says) meet++;
      // a pair that only touches is told either way: an area under 0.01 mm2 is not read
      if (area > 1e-8 && !says) wrong.push(`pair ${i}: ${(area * 1e6).toFixed(2)} mm2 shared, said apart`);
      if (area === 0 && says && gapBetween(stackOutline(a, ya), stackOutline(b, yb)) > 1e-7) wrong.push(`pair ${i}: nothing shared, said to meet`);
    }
    console.log(`[potheap] stacksMeet: ${meet} of 20000 pairs meet; told otherwise than the outlines: ${wrong.length}`);
    expect(wrong).toEqual([]);
    expect(meet).toBeGreaterThan(2000);
    expect(areaOf(stackOutline([0, 0], 0.3))).toBeCloseTo(STACK[0] * STACK[2], 9);
  });
});

describe("in the world a pot stack rests ON the pot stacks its outline lies over and IN none (B8037 item 4)", () => {
  it("the men push 45 stacks, three bets of five each: each goes to the row's next place, and after every bet 0 pairs lie in one another, 0 stacks in the air, 0 under half carried", () => {
    const n = setUp(2);
    const before = potOf(n.things).length;
    const lines: string[] = [];
    let sentAt = before;
    const offRow: string[] = [];
    for (let bet = 0; bet < 3; bet++) {
      for (const man of MEN) {
        const sent = pushToPot(n.things, man, 5, n.tick(), clock);
        for (const t of sent) {
          const place = potPlace(sentAt);
          if (Math.hypot(Number(t.data.toX) - place.at[0], Number(t.data.toZ) - place.at[1]) > 1e-9) offRow.push(`${t.id} (piece ${sentAt})`);
          sentAt++;
        }
        for (let i = 0; i < 900 && sent.some((t) => t.data.path === true); i++) n.step();
        expect(sent.some((t) => t.data.path === true), "a piece still on its way after 900 ticks").toBe(false);
        n.step(30);
        const r = readPot(n.things.list);
        lines.push(`${r.stacks}: ${r.levels} levels, least carried ${r.leastCarried.toFixed(2)}`);
        expect(r.inPairs, `in one another after ${man}'s bet ${bet}`).toEqual([]);
        expect(r.inAir, `in the air after ${man}'s bet ${bet}`).toEqual([]);
        expect(r.halfAir, `under half carried after ${man}'s bet ${bet}`).toEqual([]);
      }
    }
    console.log(`[potheap] the men's 45 stacks on the ${before} that lay there: off the row's own place ${offRow.length}; stacks in the pot, levels, least share carried after each bet: ${lines.join("; ")}`);
    expect(offRow).toEqual([]);
    // the heap is where the row lays it: each stack at rest at a place of the row, turned as the row turns it
    for (const t of n.things.list.filter((x) => isPotStack(x) && atRest(x))) {
      const k = HEAP_PLACES.findIndex((p) => Math.hypot(p.at[0] - t.p[0], p.at[1] - t.p[2]) < 1e-9);
      expect(k, `${t.id} lies at a place of the row`).toBeGreaterThanOrEqual(0);
      expect(Math.abs(Math.sin(yawOf(t.q) - HEAP_PLACES[k]!.yaw)), `${t.id}'s turn`).toBeLessThan(1e-6);
    }
  });

  it("stacks laid anywhere in the pot's middle at any turn, clear of the ranking card, 40 heaps of 14 in the order they come: the world lays each on what its outline lies over; 0 pairs in one another", () => {
    let pairs = 0;
    let air = 0;
    let most = 0;
    let onCorner = 0;
    for (let heap = 0; heap < 40; heap++) {
      const n = setUp(2);
      for (const t of potOf(n.things)) {
        t.data.spot = "gone";
        t.where = "away";
      }
      const stacks = n.things.list.filter((t) => t.kind === "stack" && t.where === "table" && t.data.spot === "pile").slice(0, 14);
      expect(stacks.length).toBe(14);
      stacks.forEach((t, k) => {
        // within 58 mm of (14, -30) mm: no corner reaches the ranking card, whose lift of what lies over it is not this row's
        const far = 0.058 * Math.sqrt(valueAt(8037, heap, k, 1));
        const about = valueAt(8037, heap, k, 2) * Math.PI * 2;
        t.data.spot = "pot";
        t.data.pile = -1;
        t.owner = null;
        layAt(n.things, t, 0.014 + far * Math.cos(about), -0.03 + far * Math.sin(about), qLying(valueAt(8037, heap, k, 3) * Math.PI));
      });
      n.step(60);
      const r = readPot(n.things.list);
      expect(r.stacks).toBe(14);
      pairs += r.inPairs.length;
      air += r.inAir.length;
      onCorner += r.halfAir.length;
      most = Math.max(most, r.levels);
      expect(r.inPairs, `heap ${heap}`).toEqual([]);
    }
    console.log(`[potheap] 40 heaps of 14 stacks laid anywhere: in one another ${pairs} pairs; the most levels ${most}; PRINTED, NO BAR (laid anywhere a stack may rest on a corner or on a hair of another: that is what the row is made for): under half carried ${onCorner} of 560, over a piece it shares under 4 mm2 with ${air}`);
  });

  // THE KEYS' OWN PLACE (B8037 item 4; B8042 (4)): the floor's fourth quarter (`KEYS_PLACE`). MEASURED before it,
  // the keys taking a heap place: the men's 45 stacks after them stood on 23 levels, 15 without the keys, and went
  // to other places than without them.
  it("the keys staked and the men's 45 stacks after them: 0 pairs in one another, 0 stacks in the air, each stack clear of the keys; the keys lie at their own place on the felt and the stacks go to the same places, on as many levels, as without them", () => {
    const run = (withKeys: boolean) => {
      const n = setUp(2);
      const keys = n.things.list.find((t) => t.kind === "keys")!;
      expect(keys, "the keys are on the table").toBeDefined();
      if (withKeys) {
        toPot(n.things, keys, n.tick(), clock);
        expect([Number(keys.data.toX), Number(keys.data.toZ)]).toEqual([KEYS_PLACE.at[0], KEYS_PLACE.at[1]]);
        for (let i = 0; i < 900 && keys.data.path === true; i++) n.step();
        n.step(30);
        expect(Math.hypot(keys.p[0] - KEYS_PLACE.at[0], keys.p[2] - KEYS_PLACE.at[1]), "the keys lie at their place").toBeLessThan(1e-6);
        expect(Math.hypot(keys.p[0], keys.p[2]) + kindOf("keys").size[0] / 2, "the keys lie inside the line").toBeLessThan(LINE.radius);
      }
      const to: Flat[] = [];
      for (let bet = 0; bet < 3; bet++) {
        for (const man of MEN) {
          const sent = pushToPot(n.things, man, 5, n.tick(), clock);
          for (const t of sent) to.push([Number(t.data.toX), Number(t.data.toZ)]);
          for (let i = 0; i < 900 && sent.some((t) => t.data.path === true); i++) n.step();
          n.step(30);
        }
      }
      const r = readPot(n.things.list);
      let least = Infinity;
      if (withKeys) for (const t of n.things.list.filter((x) => isPotStack(x) && atRest(x))) least = Math.min(least, gapBetween(outlineOf(t), outlineOf(keys)));
      return { to, r, least, keysY: keys.p[1], keysAt: [keys.p[0], keys.p[2]] as Flat };
    };
    const without = run(false);
    const withThem = run(true);
    console.log(`[potheap] the keys at (${mm(KEYS_PLACE.at[0])}, ${mm(KEYS_PLACE.at[1])}) mm: the men's 45 stacks go to the same 45 places with the keys there as without: ${JSON.stringify(withThem.to) === JSON.stringify(without.to)}; the nearest stack ${mm(withThem.least)} mm from the keys; in one another ${withThem.r.inPairs.length}, in the air ${withThem.r.inAir.length}, under half carried ${withThem.r.halfAir.length}`);
    console.log(`[potheap] the keys lie at (${mm(withThem.keysAt[0])}, ${mm(withThem.keysAt[1])}) mm, a place of their own kept: ${KEYS_PLACE.kept}; with them the 45 stacks lie on ${withThem.r.levels} levels (without: ${without.r.levels}), under half carried ${withThem.r.halfAir.length}`);
    expect(withThem.to).toEqual(without.to);
    expect(withThem.r.levels).toBe(without.r.levels);
    expect(withThem.least).toBeGreaterThanOrEqual(REST_CLEAR_M);
    expect(withThem.r.inPairs).toEqual([]);
    expect(withThem.r.inAir).toEqual([]);
    expect(withThem.r.halfAir).toEqual([]);
    // the keys lie on the felt, on no stack
    expect(withThem.keysY - kindOf("keys").size[1] / 2 - TABLE.feltY).toBeLessThan(0.001);
  });

  it("a stack of the player's lies in the keys' round when they are staked: the keys take a place of the heap as before, in no stack", () => {
    const n = setUp(2);
    const keys = n.things.list.find((t) => t.kind === "keys")!;
    const his = n.things.list.find((t) => t.kind === "stack" && t.owner === "You")!;
    his.data.spot = "pot";
    layAt(n.things, his, KEYS_PLACE.at[0] + 0.01, KEYS_PLACE.at[1] - 0.008, qLying(0.35));
    n.step(30);
    expect(gapBetween(outlineOf(his), keysPlaceOutline()), "his stack lies in the keys' round").toBeLessThanOrEqual(0);
    toPot(n.things, keys, n.tick(), clock);
    const to: Flat = [Number(keys.data.toX), Number(keys.data.toZ)];
    expect(Math.hypot(to[0] - KEYS_PLACE.at[0], to[1] - KEYS_PLACE.at[1]), "the keys are not sent to their place").toBeGreaterThan(0.01);
    for (let i = 0; i < 900 && keys.data.path === true; i++) n.step();
    n.step(30);
    const high = kindOf("keys").size[1];
    const inStacks: string[] = [];
    for (const t of n.things.list.filter((x) => x.kind === "stack" && atRest(x))) {
      const shared = Math.min(t.p[1] + STACK[1] / 2, keys.p[1] + high / 2) - Math.max(t.p[1] - STACK[1] / 2, keys.p[1] - high / 2);
      if (shared > HEIGHT_SHARED_M && gapBetween(outlineOf(t), outlineOf(keys)) <= 0) inStacks.push(`${t.id} ${mm(shared)} mm`);
    }
    console.log(`[potheap] his stack at (${mm(his.p[0])}, ${mm(his.p[2])}) in the keys' round: the keys sent to (${mm(to[0])}, ${mm(to[1])}), lie at (${mm(keys.p[0])}, ${mm(keys.p[2])}), ${mm(keys.p[1] - high / 2 - TABLE.feltY)} mm over the felt; in a stack: ${inStacks.length}`);
    expect(inStacks).toEqual([]);
    expect(Math.hypot(keys.p[0], keys.p[2]) + kindOf("keys").size[0] / 2, "the keys lie inside the line").toBeLessThan(LINE.radius);
  });
});

describe("a test night with the heap, the world alone, every tick (measures beside tests/table.pilesapart's bar)", () => {
  it("night.first, seed 2: 0 pot stacks at rest in one another; printed: the most stacks and levels of the pot, the least share carried, the pieces sent off their own place, the ticks a pot stack on its way is in one at rest", async () => {
    await readTheList();
    const t0 = Date.now();
    const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    let ticks = 0;
    let most = 0;
    let levels = 0;
    let least = 1;
    const inPairs = new Set<string>();
    const halfAir = new Set<string>();
    const places = new Map<string, number>();
    let offPlace = 0;
    let wayIn = 0;
    const wayInPairs = new Set<string>();
    let potTicks = 0;
    let lastSign = NaN;
    for (let i = 0; i < 400000 && !world.game.over; i++) {
      n.engine.step(1);
      ticks++;
      const pot = world.things.list.filter((t) => t && isPotStack(t));
      if (pot.length === 0) continue;
      potTicks++;
      const resting = pot.filter(atRest);
      // a pot stack on its way that is in one at rest (heights and outlines shared as a pair at rest is read)
      for (const t of pot) {
        if (t.data.path !== true || t.where === "man" || t.heldBy !== null) continue;
        if (!places.has(t.id)) {
          places.set(t.id, 1);
          if (!HEAP_PLACES.some((p) => Math.hypot(p.at[0] - Number(t.data.toX), p.at[1] - Number(t.data.toZ)) < 1e-9)) offPlace++;
        }
        for (const o of resting) {
          if (Math.abs(t.p[1] - o.p[1]) > STACK[1] - HEIGHT_SHARED_M) continue;
          if (Math.hypot(t.p[0] - o.p[0], t.p[2] - o.p[2]) > 0.16) continue;
          if (sharedArea(outlineOf(t), outlineOf(o)) <= AREA_SHARED_M2) continue;
          wayIn++;
          wayInPairs.add(`${t.id} ${o.id}`);
        }
      }
      // the heap at rest is read anew only when it changed (the stacks at rest and where they lie)
      let sign = resting.length;
      for (const t of resting) sign += t.p[0] * 1.1 + t.p[1] * 1.3 + t.p[2] * 1.7;
      if (sign === lastSign) continue;
      lastSign = sign;
      const r = readPot(world.things.list);
      most = Math.max(most, r.stacks);
      levels = Math.max(levels, r.levels);
      least = Math.min(least, r.leastCarried);
      for (const p of r.inPairs) inPairs.add(`${p} @${world.tick}`);
      for (const p of r.halfAir) halfAir.add(p.split(" ")[0]!);
    }
    console.log(
      `[potheap] night.first, seed 2: ${ticks} ticks, ${((Date.now() - t0) / 1000).toFixed(1)} s (a measure); ticks with a stack in the pot ${potTicks}; the most pot stacks at rest ${most}, on ${levels} levels; the least share carried ${least.toFixed(2)}; ` +
        `pot stacks at rest in one another ${inPairs.size}; under half carried ${halfAir.size}; pieces sent to the pot ${places.size}, off the row's places ${offPlace}; a pot stack on its way in one at rest: ${wayIn} pair-ticks, ${wayInPairs.size} pairs`,
    );
    expect(world.game.over).toBe(true);
    expect([...inPairs].slice(0, 8)).toEqual([]);
  }, 900_000);
});
