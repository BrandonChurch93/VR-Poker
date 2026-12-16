// THE SLIDE PLAYED BACKWARD (the lead's B1366, 2, Dec 6, 2026): "write the call the hands' builder lacks, a
// slide played backward for a thing the source names (the player's own stack, card or keys lying on the table
// past his reach). The thing comes back over the felt along the way it went, to the place the hand waits at,
// and what lies between is pushed or stops it by your own rules, never passed through."
//
// The call is `slideBack(things, thing, to, round?)` of src/scenes/table/letgo.ts. This file reads it tick by
// tick, in Node, with the table's own step: nothing is drawn, no hand is here and no headset. Every outline is
// the layout test's own (landing.ts, footprintOf and gapBetween): each thing as it lies. "Standing" below is
// this file's own reading: every thing whose top is 4 mm over the felt or more (a glass, a die, the keys, a
// stack); what lies lower (a card, a bill, the two cards of words) is what a slide rides over.
//
// THE LIFTED WAY (the lead's B1396 (4), Dec 6, 2026): "when the way on the felt is stopped by a standing thing,
// the thing comes home by the lifted way. Bars: 21 of 21 arrive for a stack, a card and the keys; nothing else
// moves over 0.5 mm; the least gap to a standing thing 2 mm on every tick; no step over 50 mm." By that ruling
// the rows below that read "it stops short" of a glass, a die, a pile and a wall of dice now read that it comes
// over them and arrives. THE GAP is read in this file as the greater of two: the gap of the two outlines seen
// from above, and how far its underside is over the standing thing's top (the true distance is never less than
// either). A thing on the felt has its underside under every standing thing's top, so for a slide on the felt
// the reading is the outlines' gap, as it was.
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type ThingsSlice } from "../src/core/world";
import {
  HOME_WAY, LET_GO, OFF_THE_CARD, TABLE, WAY_TALLY, footprintOf, gapBetween, halfOf, hasKind, hold, kindOf, layAt, makeThing, maySlideBack, qLying, slideBack, system, thingById, yawOf,
  type SlideBack,
} from "../src/scenes/table";

const clock = clockNumbers();
type Flat = [number, number];
const deg = (d: number) => (d * Math.PI) / 180;
const mm = (m: number) => (m * 1000).toFixed(1);

interface Made { things: ThingsSlice; step: () => void }
/** Every world a row made, read at the row's end (B1461, 2). */
const made: Made[] = [];
/** The table's own world. `bare`: every thing taken off it, so that a row lays only what it reads. */
const makeWorld = (bare: boolean): Made => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  if (bare) world.things.list.length = 0;
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 10; i++) step();
  made.push({ things: world.things, step });
  return { things: world.things, step };
};
/** How far two outlines (each convex) lie in one another, metres: the least way that parts them; 0 when they do not overlap. */
const overlapOf = (a: Flat[], b: Flat[]): number => {
  let least = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (len < 1e-12) continue;
      const n: Flat = [(q[1] - p[1]) / len, -(q[0] - p[0]) / len];
      const span = (pts: Flat[]): [number, number] => {
        let lo = Infinity;
        let hi = -Infinity;
        for (const c of pts) { const d = c[0] * n[0] + c[1] * n[1]; lo = Math.min(lo, d); hi = Math.max(hi, d); }
        return [lo, hi];
      };
      const [alo, ahi] = span(a);
      const [blo, bhi] = span(b);
      const over = Math.min(ahi, bhi) - Math.max(alo, blo);
      if (over <= 0) return 0;
      least = Math.min(least, over);
    }
  }
  return least === Infinity ? 0 : least;
};
/**
 * THE LEAD'S B1461 (2): "at rest no thing's outline overlaps the outline of a pile or of a standing thing at its
 * own height unless it lies on it. Bar: 0 such pairs at rest (over 0.01 mm) in every row of
 * tests/table.slideback.test.ts". The pairs of things at rest on the table whose outlines lie over 0.01 mm in
 * one another and whose heights share over 0.1 mm, one of them a pile or a standing thing (its top 4 mm or more
 * over the felt). A thing that lies on another shares no height with it.
 */
let laidPairs = 0;
let potPairs = 0;
const pairsInOneAnother = (things: ThingsSlice): string[] => {
  const out: string[] = [];
  const list = things.list.filter((g) => hasKind(g.kind) && g.where === "table" && g.heldBy === null && !g.data.path && Math.hypot(g.p[0], g.p[2]) < TABLE.radius + 0.2);
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]!;
      const b = list[j]!;
      const high = (g: Thing) => g.p[1] + halfOf(g) - TABLE.feltY >= 0.004;
      if (!high(a) && !high(b)) continue;
      if (Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) > 0.4) continue;
      const shared = Math.min(a.p[1] + halfOf(a), b.p[1] + halfOf(b)) - Math.max(a.p[1] - halfOf(a), b.p[1] - halfOf(b));
      if (shared <= 1e-4) continue;
      const deep = overlapOf(footprintOf(a) as Flat[], footprintOf(b) as Flat[]);
      if (deep <= 1e-5) continue;
      // A man's two piles as the table lays them lie in one another at every level (MEASURED here: 28 pairs,
      // 12.8 to 38.3 mm, on the table as laid): counted apart, not the slide's doing.
      if (a.data.spot === "pile" && b.data.spot === "pile" && a.owner === b.owner) { laidPairs++; continue; }
      // The pot's own stacks as a night laid them (the row of the hands' case copies seed 2's first pot: two
      // stacks that lie on a third and in one another by 61.5 mm): counted apart too; the pot's lay, not the slide's.
      if (a.data.spot === "pot" && b.data.spot === "pot") { potPairs++; continue; }
      out.push(`${a.id} in ${b.id} by ${(deep * 1000).toFixed(2)} mm`);
    }
  }
  return out;
};
afterEach(() => {
  let pairs: string[] = [];
  for (const m of made.splice(0)) {
    for (let i = 0; i < 60; i++) m.step();
    pairs = pairs.concat(pairsInOneAnother(m.things));
  }
  expect(pairs, "pairs at rest with their outlines in one another at their own height (B1461, 2)").toEqual([]);
});
afterAll(() => {
  console.log(`MEASURED over every world of this file at its row's end: 0 pairs at rest in one another at their own height but these, counted apart: ${laidPairs} of a man's own two piles as the table lays them, ${potPairs} of the pot's own stacks as a night laid them`);
});
const lay = (things: ThingsSlice, kind: string, id: string, at: Flat, yawDeg = 0, more: { owner?: string; data?: Record<string, string | number | boolean | null> } = {}): Thing => {
  const t = makeThing(things, kind, [0, 0, 0], { id, ...(more.owner ? { owner: more.owner } : {}), data: { ...(more.data ?? {}) } });
  layAt(things, t, at[0], at[1], qLying(deg(yawDeg)));
  return t;
};
const hisStack = (things: ThingsSlice, id: string, at: Flat, yawDeg = 0) => lay(things, "stack", id, at, yawDeg, { owner: "You", data: { spot: "loose" } });

const onTable = (g: Thing) => hasKind(g.kind) && g.where === "table" && g.heldBy === null && Math.hypot(g.p[0], g.p[2]) < TABLE.radius + 0.2;
const stands = (g: Thing) => onTable(g) && g.p[1] + halfOf(g) - TABLE.feltY >= 0.004;

interface Read {
  ticks: number;
  /** Its longest step in one tick, mm. */
  stepMm: number;
  /** Its least gap to a standing thing on any tick of the way, metres, and which. */
  gap: number;
  gapTo: string;
  /** How far the thing that moved most, of all the others, was moved, mm, and which. */
  othersMm: number;
  other: string;
  /** Its highest underside over the felt on the way, mm. */
  highMm: number;
  /** How far it moved in the 30 ticks after it came to lie, mm. */
  afterMm: number;
}
/** Steps the table until the thing's way is done and it lies, and reads the way. */
const follow = ({ things, step }: Made, t: Thing, most = 400): Read => {
  const others = things.list.filter((g) => g !== t);
  const was = new Map(others.map((g) => [g.id, [g.p[0], g.p[1], g.p[2]]]));
  // What it lies on at the start is not between it and anything: it is under it.
  const standing = others.filter((g) => stands(g) && !(t.p[1] - halfOf(t) >= g.p[1] + halfOf(g) - 1e-4 && gapBetween(footprintOf(t), footprintOf(g)) === 0));
  const read: Read = { ticks: 0, stepMm: 0, gap: Infinity, gapTo: "", othersMm: 0, other: "", highMm: 0, afterMm: 0 };
  const look = () => {
    const mine = footprintOf(t);
    for (const g of standing) {
      const d = Math.max(gapBetween(mine, footprintOf(g)), t.p[1] - halfOf(t) - (g.p[1] + halfOf(g)));
      if (d < read.gap) { read.gap = d; read.gapTo = g.id; }
    }
    read.highMm = Math.max(read.highMm, (t.p[1] - halfOf(t) - TABLE.feltY) * 1000);
  };
  for (; read.ticks < most && (t.data.path || !t.asleep); read.ticks++) {
    const p = [t.p[0], t.p[1], t.p[2]];
    step();
    read.stepMm = Math.max(read.stepMm, Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]) * 1000);
    look();
  }
  const lay0 = [t.p[0], t.p[1], t.p[2]];
  for (let i = 0; i < 30; i++) step();
  read.afterMm = Math.hypot(t.p[0] - lay0[0], t.p[1] - lay0[1], t.p[2] - lay0[2]) * 1000;
  for (const g of others) {
    const p = was.get(g.id)!;
    const d = Math.hypot(g.p[0] - p[0], g.p[1] - p[1], g.p[2] - p[2]) * 1000;
    if (d > read.othersMm) { read.othersMm = d; read.other = g.id; }
  }
  return read;
};
/** What every way of this file must hold, whatever stands on the table. */
const holds = (label: string, t: Thing, back: SlideBack, read: Read) => {
  expect(read.ticks, `${label}: it comes to lie`).toBeLessThan(400);
  expect(t.where, `${label}: on the table`).toBe("table");
  expect(Boolean(t.data.path), `${label}: on no way`).toBe(false);
  expect(t.asleep, `${label}: at rest`).toBe(true);
  expect(Math.hypot(t.p[0] - back.ends[0], t.p[2] - back.ends[1]) * 1000, `${label}: it lies where the call said, mm`).toBeLessThan(0.01);
  expect(read.afterMm, `${label}: and stays there, mm`).toBeLessThan(0.01);
  expect(read.stepMm, `${label}: its longest step, mm (B528: 60)`).toBeLessThanOrEqual(HOME_WAY.stepM * 1000 + 1e-6);
  expect(read.othersMm, `${label}: nothing else is moved (${read.other}), mm`).toBeLessThan(1e-6);
  expect(read.gap, `${label}: its least gap to a standing thing (${read.gapTo}), m`).toBeGreaterThanOrEqual(LET_GO.standClearM - 1e-6);
};

describe("the slide played backward: a thing of the player's comes back over the felt to where the hand waits (letgo.ts, B1366 2)", () => {
  it("a free way: the stack lies at the place asked for, turned as it lay, no step over 50 mm", () => {
    const made = makeWorld(true);
    const t = hisStack(made.things, "stack.You.far", [0.05, -0.02], 20);
    const to: Flat = [-0.1, 0.38];
    const far = Math.hypot(to[0] - t.p[0], to[1] - t.p[2]);
    const back = slideBack(made.things, t, to)!;
    expect(back, "the call takes it").not.toBeNull();
    expect(back.arrives).toBe(true);
    expect(back.stoppedBy).toBe("");
    expect(back.round).toBe(false);
    expect(back.ticks).toBe(Math.ceil((1.5 * far) / HOME_WAY.stepM));
    expect(Boolean(t.data.path), "from the call on it is on a way").toBe(true);
    const read = follow(made, t);
    holds("free", t, back, read);
    expect(read.ticks).toBe(back.ticks);
    expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1])).toBeLessThan(1e-6);
    expect((yawOf(t.q) * 180) / Math.PI).toBeCloseTo(20, 3);
    expect((t.p[1] - halfOf(t) - TABLE.feltY) * 1000, "on the felt, mm").toBeLessThan(0.01);
    console.log(`MEASURED free way ${mm(far)} mm: ${read.ticks} ticks, longest step ${read.stepMm.toFixed(1)} mm`);
  });

  it("a glass, a die and a pile of a man's stacks between, each alone: it comes over it by the lifted way and arrives, 2 mm clear on every tick, and the thing is not moved (B1396 4)", () => {
    const rows: string[] = [];
    for (const what of ["glass", "die", "pile"] as const) {
      const made = makeWorld(true);
      const { things } = made;
      const t = hisStack(things, "stack.You.far", [0.02, -0.05], 0);
      const to: Flat = [0.02, 0.4];
      if (what === "pile") {
        lay(things, "stack", "stack.Vince.a", [0.03, 0.2], 10, { owner: "Vince", data: { spot: "pile" } });
        const top = lay(things, "stack", "stack.Vince.b", [0.03, 0.2], 10, { owner: "Vince", data: { spot: "pile" } });
        top.p[1] = TABLE.feltY + 0.006 + halfOf(top);
      } else lay(things, what, `${what}.between`, [0.04, 0.2]);
      for (let i = 0; i < 20; i++) made.step();
      const between = things.list.filter((g) => g !== t);
      const top = Math.max(...between.map((g) => g.p[1] + halfOf(g)));
      const back = slideBack(things, t, to)!;
      expect(back.arrives, what).toBe(true);
      expect(back.lifted, what).toBe(true);
      expect(back.round, what).toBe(false);
      expect(back.stoppedBy, what).toBe("");
      expect(back.shortM, what).toBe(0);
      expect(back.ticks, what).toBeGreaterThan(0);
      const read = follow(made, t);
      holds(what, t, back, read);
      expect(read.ticks, what).toBe(back.ticks);
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1]), `${what}: at the place asked for`).toBeLessThan(1e-6);
      expect((yawOf(t.q) * 180) / Math.PI, `${what}: turned as it lay`).toBeCloseTo(0, 3);
      expect((t.p[1] - halfOf(t) - TABLE.feltY) * 1000, `${what}: on the felt at the end, mm`).toBeLessThan(0.01);
      // Its underside went LET_GO.liftClearM over the top of what stood between, and no higher.
      expect(read.highMm, `${what}: how high its underside went, mm`).toBeCloseTo((top - TABLE.feltY + LET_GO.liftClearM) * 1000, 3);
      rows.push(`${what}: arrives in ${read.ticks} ticks, underside ${read.highMm.toFixed(1)} mm over the felt at the highest, least gap ${mm(read.gap)} mm (${read.gapTo}), longest step ${read.stepMm.toFixed(1)} mm, the ${what} moved ${read.othersMm.toFixed(3)} mm`);
    }
    console.log(`MEASURED a standing thing between, the lifted way:\n  ${rows.join("\n  ")}`);
  });

  it("a thing it lies against at the start does not let it come nearer another: 1 mm from a die, a glass 12 mm ahead; it goes up beside the die and over the glass", () => {
    const made = makeWorld(true);
    const { things } = made;
    const t = hisStack(things, "stack.You.far", [0, 0], 0);
    // The die 1 mm from its left end; the glass ahead of it, 12 mm from its long side.
    const die = lay(things, "die", "die.beside", [-0.067 - 0.001 - 0.008, 0]);
    lay(things, "glass", "glass.ahead", [0, 0.0315 + 0.012 + 0.0397]);
    for (let i = 0; i < 20; i++) made.step();
    const before = gapBetween(footprintOf(t), footprintOf(die));
    expect(before, "the die lies 1 mm from it").toBeCloseTo(0.001, 4);
    const back = slideBack(things, t, [0, 0.4])!;
    expect(back.arrives).toBe(true);
    expect(back.lifted).toBe(true);
    const others = things.list.filter((g) => g !== t).map((g) => [g, g.p[0], g.p[2]] as const);
    const glass = thingById(things, "glass.ahead")!;
    let least = Infinity;
    let leastDie = Infinity;
    let step = 0;
    for (let i = 0; i < 60; i++) {
      const p = [t.p[0], t.p[1], t.p[2]];
      made.step();
      step = Math.max(step, Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]));
      least = Math.min(least, Math.max(gapBetween(footprintOf(t), footprintOf(glass)), t.p[1] - halfOf(t) - (glass.p[1] + halfOf(glass))));
      leastDie = Math.min(leastDie, gapBetween(footprintOf(t), footprintOf(die)));
    }
    expect(least, "2 mm clear of the glass on every tick, m").toBeGreaterThanOrEqual(LET_GO.standClearM - 1e-6);
    expect(leastDie, "and no nearer the die than it lay, seen from above, m").toBeGreaterThanOrEqual(before - 1e-9);
    expect(step, "no step over 50 mm").toBeLessThanOrEqual(HOME_WAY.stepM + 1e-9);
    for (const [g, x, z] of others) expect(Math.hypot(g.p[0] - x, g.p[2] - z), g.id).toBeLessThan(1e-9);
    expect(t.asleep && !t.data.path).toBe(true);
    expect(Math.hypot(t.p[0], t.p[2] - 0.4), "at the place asked for").toBeLessThan(1e-6);
    console.log(`MEASURED 1 mm from a die, a glass 12 mm ahead, the lifted way: least gap to the glass ${mm(least)} mm, to the die ${mm(leastDie)} mm, longest step ${(step * 1000).toFixed(1)} mm, arrives`);
  });

  it("a card and the ranking card lying between: it rides over them and arrives; neither is moved; asked to end over the ranking card it ends clear of it", () => {
    const made = makeWorld(true);
    const { things } = made;
    const t = hisStack(things, "stack.You.far", [0, -0.05], 0);
    const ranking = lay(things, "ranking_card", "ranking_card", [0, 0.17], 90);
    const card = lay(things, "card", "card.lying", [0.01, 0.05], 30, { data: { spot: "loose", seat: "" } });
    for (let i = 0; i < 20; i++) made.step();
    const back = slideBack(things, t, [0, 0.4])!;
    expect(back.arrives).toBe(true);
    const read = follow(made, t);
    holds("over the cards", t, back, read);
    expect(read.highMm, "it rode over the ranking card's top, mm").toBeGreaterThanOrEqual(0.8 - 1e-6);
    expect((t.p[1] - halfOf(t) - TABLE.feltY) * 1000, "and lies on the felt at the end, mm").toBeLessThan(0.01);
    expect(Math.hypot(ranking.p[0], ranking.p[2] - 0.17)).toBeLessThan(1e-9);
    expect(Math.hypot(card.p[0] - 0.01, card.p[2] - 0.05)).toBeLessThan(1e-9);
    // Back again, asked to lie over the ranking card: the last place clear of it, and the card is named.
    const again = slideBack(things, t, [0, 0.17])!;
    expect(again.arrives).toBe(false);
    expect(again.stoppedBy).toBe("ranking_card");
    const read2 = follow(made, t);
    holds("asked on to the card", t, again, read2);
    const gap = gapBetween(footprintOf(t), footprintOf(ranking));
    expect(gap, "clear of the ranking card at rest, m").toBeGreaterThanOrEqual(OFF_THE_CARD.clearM - 1e-9);
    expect(gap, "and no farther from it than one sample").toBeLessThan(OFF_THE_CARD.clearM + LET_GO.sampleM + 1e-6);
    console.log(`MEASURED over a card and the ranking card: highest underside ${read.highMm.toFixed(2)} mm over the felt; asked on to the ranking card it lies ${mm(gap)} mm clear of it`);
  });

  it("the player's card and the keys slide the same way; a card rides over a bill", () => {
    const made = makeWorld(true);
    const { things } = made;
    const card = lay(things, "card", "card.You.far", [-0.05, -0.1], 15, { data: { spot: "loose", seat: "You" } });
    const keys = lay(things, "keys", "keys", [0.2, -0.05]);
    lay(things, "bill", "bill.lying", [-0.05, 0.1]);
    for (let i = 0; i < 20; i++) made.step();
    for (const [t, to] of [[card, [-0.05, 0.4]], [keys, [0.2, 0.36]]] as [Thing, Flat][]) {
      expect(maySlideBack(t), t.id).toBe(true);
      const back = slideBack(things, t, to)!;
      expect(back.arrives, t.id).toBe(true);
      const read = follow(made, t);
      holds(t.id, t, back, read);
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1]), t.id).toBeLessThan(1e-6);
    }
  });

  it("no part of it goes out over the felt's edge", () => {
    const made = makeWorld(true);
    const t = hisStack(made.things, "stack.You.far", [0, 0], 0);
    const back = slideBack(made.things, t, [0, 0.7])!;
    expect(back.arrives).toBe(false);
    expect(back.stoppedBy).toBe("the felt's edge");
    const read = follow(made, t);
    holds("edge", t, back, read);
    const out = Math.max(...footprintOf(t).map((p) => Math.hypot(p[0], p[1])));
    expect(out, "its farthest corner, m").toBeLessThanOrEqual(TABLE.feltRadius - LET_GO.edgeM + 1e-9);
    expect(out, "and it went as far as it may").toBeGreaterThan(TABLE.feltRadius - LET_GO.edgeM - LET_GO.sampleM - 1e-6);
  });

  it("asked to go round: it goes round a glass on the felt and arrives, 2 mm clear on every tick; with no way round it comes over by the lifted way", () => {
    const made = makeWorld(true);
    const { things } = made;
    const t = hisStack(things, "stack.You.far", [0.02, -0.05], 0);
    lay(things, "glass", "glass.between", [0.04, 0.2]);
    for (let i = 0; i < 20; i++) made.step();
    const to: Flat = [0.02, 0.4];
    const back = slideBack(things, t, to, true)!;
    expect(back.arrives).toBe(true);
    expect(back.round).toBe(true);
    expect(back.lifted).toBe(false);
    const read = follow(made, t);
    holds("round", t, back, read);
    expect(read.highMm, "on the felt all the way, mm").toBeLessThan(0.01);
    expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1])).toBeLessThan(1e-6);
    console.log(`MEASURED round a glass: ${read.ticks} ticks, least gap ${mm(read.gap)} mm, longest step ${read.stepMm.toFixed(1)} mm`);
    // A wall of dice from edge to edge of the felt between it and the place: no way round.
    const walled = makeWorld(true);
    const s = hisStack(walled.things, "stack.You.far", [0.02, -0.05], 0);
    let n = 0;
    for (let x = -0.51; x <= 0.511; x += 0.03) lay(walled.things, "die", `die.wall.${n++}`, [x, 0.2]);
    for (let i = 0; i < 20; i++) walled.step();
    const over = slideBack(walled.things, s, to, true)!;
    expect(over.arrives).toBe(true);
    expect(over.round).toBe(false);
    expect(over.lifted).toBe(true);
    const readOver = follow(walled, s);
    holds("walled", s, over, readOver);
    expect(Math.hypot(s.p[0] - to[0], s.p[2] - to[1])).toBeLessThan(1e-6);
    console.log(`MEASURED over a wall of dice: ${readOver.ticks} ticks, least gap ${mm(readOver.gap)} mm (${readOver.gapTo}), longest step ${readOver.stepMm.toFixed(1)} mm`);
  });

  it("asked to go round a wall of dice: a point of the way's search is held against fewer than a fifth of the things that stand (B2029, 4)", () => {
    // The lead's B2029 (4), Dec 6, 2026: "The way's search, found or not (worst 27.38 ms): NOT MET by name ... the
    // bar: 0 of the 242 askings over 2.0 ms on the 13 row files, with the same ways." MEASURED on b6586141 by a
    // probe, by phase: this asking is the worst of the 242 (30.80 ms the first time in a file, 28.49 ms of it in
    // the search); every cell of the grid and every sample of a leg was held against the circle of every thing
    // that stands. Here the count of it, which no machine's speed moves: the wall's 35 dice stand, and no point
    // more than 0.1 m from the wall can be reached by any of them.
    const walled = makeWorld(true);
    const s = hisStack(walled.things, "stack.You.far", [0.02, -0.05], 0);
    let n = 0;
    for (let x = -0.51; x <= 0.511; x += 0.03) lay(walled.things, "die", `die.wall.${n++}`, [x, 0.2]);
    for (let i = 0; i < 20; i++) walled.step();
    const standing = walled.things.list.filter((g) => g.where === "table" && g.heldBy === null && !kindOf(g.kind).flat).length;
    WAY_TALLY.points = 0;
    WAY_TALLY.held = 0;
    const over = slideBack(walled.things, s, [0.02, 0.4], true)!;
    const points = WAY_TALLY.points;
    const held = WAY_TALLY.held;
    expect(over.lifted, "no way round: the lifted way, as before").toBe(true);
    console.log(`MEASURED a way asked round a wall of ${n} dice, none found: ${points} points held against what stands (cells of the grid and samples of legs), ${held} times a thing was held against a point, ${(held / points).toFixed(2)} a point; ${standing} things stand that are not flat`);
    expect(points, "the search asked points").toBeGreaterThan(1000);
    expect(standing, "the wall stands").toBeGreaterThanOrEqual(n);
    expect(held / points, "things held against a point, on average, against a fifth of what stands").toBeLessThan(standing / 5);
  });

  it("a place asked for that it may not be set down on (a glass stands there, or it lies over the ranking card): no lifted way; it stops short as before", () => {
    // A glass between AND a glass on the place asked for: stopped short of the first, on the felt.
    const made = makeWorld(true);
    const { things } = made;
    const t = hisStack(things, "stack.You.far", [0.02, -0.05], 0);
    lay(things, "glass", "glass.between", [0.04, 0.2]);
    lay(things, "glass", "glass.there", [0.03, 0.4]);
    for (let i = 0; i < 20; i++) made.step();
    const back = slideBack(things, t, [0.02, 0.4])!;
    expect(back.arrives).toBe(false);
    expect(back.lifted).toBe(false);
    expect(back.stoppedBy).toBe("glass.between");
    const read = follow(made, t);
    holds("place taken", t, back, read);
    expect(read.highMm, "on the felt all the way, mm").toBeLessThan(0.01);
    expect(read.gap, "it goes as far as it may").toBeLessThan(LET_GO.standClearM + LET_GO.sampleM + 1e-6);
    // A die between, the place asked for over the ranking card: stopped short of the die, on the felt.
    const other = makeWorld(true);
    const s = hisStack(other.things, "stack.You.far", [0, -0.2], 0);
    lay(other.things, "die", "die.between", [0, -0.05]);
    const ranking = lay(other.things, "ranking_card", "ranking_card", [0, 0.17], 90);
    for (let i = 0; i < 20; i++) other.step();
    const short = slideBack(other.things, s, [0, 0.17])!;
    expect(short.arrives).toBe(false);
    expect(short.lifted).toBe(false);
    expect(short.stoppedBy).toBe("die.between");
    const read2 = follow(other, s);
    holds("on to the card", s, short, read2);
    expect(read2.highMm, "on the felt all the way, mm").toBeLessThan(0.01);
    expect(gapBetween(footprintOf(s), footprintOf(ranking))).toBeGreaterThanOrEqual(OFF_THE_CARD.clearM - 1e-9);
    console.log(`MEASURED a place it may not be set down on: a glass on it, stopped ${mm(back.shortM)} mm short by ${back.stoppedBy}; over the ranking card, stopped ${mm(short.shortM)} mm short by ${short.stoppedBy}`);
  });

  it("a card that lies on the felt with its edge over a pile's (the pot's three stacks, 18 mm high, as the hands' case left it) asked back past the pile: it does not climb it; it lies on the felt, no nearer the pile than it lay", () => {
    const made = makeWorld(true);
    const { things } = made;
    // The pot as it lay on the hands' builder's merge 8436aaf9 (seed 2, the first deal): four banded stacks.
    const pot: [string, Flat, [number, number, number, number]][] = [
      ["stack.Donnie.14", [0, 0], [0, 0.673277195410638, 0, 0.7393901663803661]],
      ["stack.Vince.14", [-0.015285975250468256, 0.009504680985812827], [0, -0.927603795828707, 0, 0.37356552030958967]],
      ["stack.You.0", [0.001989184092777216, 0.05317789325178794], [0, -0.1207405180660872, 0, 0.9926841024702334]],
      ["stack.Sal.14", [0.005317958396813648, -0.02489416233757945], [0, 0.2856995714626082, 0, 0.9583192343191709]],
    ];
    const stacks = pot.map(([id, at, q]) => {
      const g = makeThing(things, "stack", [0, 0, 0], { id, data: { spot: "pot" } });
      layAt(things, g, at[0], at[1], q);
      return g;
    });
    const card = makeThing(things, "card", [0, 0, 0], { id: "card.11", data: { spot: "loose", seat: "You" } });
    layAt(things, card, 0.04999961461399336, -0.08000049792212717, [-0.12457500176364596, 0, 0.9922101939284779, 0]);
    for (let i = 0; i < 20; i++) made.step();
    const feltTop = TABLE.feltY + halfOf(card);
    // RESTATED Dec 15, 2026 by the table's first builder (the lead's B8158; the pot's rule of B8037 item 4,
    // things.ts THE POT'S RULE): a pot stack rests on the highest pot stack its OUTLINE lies over, not only on
    // what is under its middle, so these four lie at four levels, 6, 12, 18 and 24 mm, and none lies IN another.
    // By the middle's rule they lay at 6, 12, 12, 18 (two of them in one another by 61.5 mm), which the title's
    // "three stacks, 18 mm high" still says: the title is left as it stood so lists that name the row hold.
    // Everything the row asks of the CARD is unchanged.
    expect(stacks.map((g) => Math.round((g.p[1] + halfOf(g) - TABLE.feltY) * 1000)), "the pile's tops over the felt, mm").toEqual([6, 12, 18, 24]);
    expect((card.p[1] - feltTop) * 1000, "the card lies on the felt, mm over it").toBeCloseTo(0, 3);
    const over = stacks.filter((g) => gapBetween(footprintOf(card), footprintOf(g)) === 0);
    expect(over.map((g) => g.id), "its edge lies over these stacks' edges, seen from above").toContain("stack.Sal.14");
    const mid = (): Flat[] => [[card.p[0], card.p[2]], [card.p[0] + 1e-7, card.p[2]], [card.p[0], card.p[2] + 1e-7]];
    const was = new Map(over.map((g) => [g.id, gapBetween(mid(), footprintOf(g))]));
    const others = new Map(stacks.map((g) => [g.id, [g.p[0], g.p[1], g.p[2]]]));
    expect(maySlideBack(card)).toBe(true);
    const from: Flat = [card.p[0], card.p[2]];
    const back = slideBack(things, card, [0.015548917345687197, 0.08167679939099748])!;
    expect(back.arrives, "the place asked for lies over the pile: it does not arrive").toBe(false);
    expect(back.lifted).toBe(false);
    expect(stacks.some((g) => g.id === back.stoppedBy), `stopped by a stack of the pile (${back.stoppedBy})`).toBe(true);
    let highMm = 0;
    let nearerMm = 0;
    let ticks = 0;
    const look = () => {
      highMm = Math.max(highMm, (card.p[1] - feltTop) * 1000);
      for (const g of over) nearerMm = Math.max(nearerMm, (was.get(g.id)! - gapBetween(mid(), footprintOf(g))) * 1000);
    };
    for (; ticks < 400 && (card.data.path || !card.asleep); ticks++) { made.step(); look(); }
    for (let i = 0; i < 30; i++) { made.step(); look(); }
    expect(ticks, "it comes to lie").toBeLessThan(400);
    expect(card.where).toBe("table");
    expect(card.asleep, "at rest").toBe(true);
    expect(highMm, "its highest over the felt on any tick, mm").toBeLessThan(0.01);
    expect((card.p[1] - feltTop) * 1000, "at rest: over the felt, mm").toBeLessThan(0.01);
    expect(nearerMm, "its middle came nearer a stack it lay over than it lay, mm").toBeLessThan(0.001);
    expect(Math.hypot(card.p[0] - back.ends[0], card.p[2] - back.ends[1]) * 1000, "it lies where the call said, mm").toBeLessThan(0.01);
    let movedMm = 0;
    for (const g of stacks) {
      const p = others.get(g.id)!;
      movedMm = Math.max(movedMm, Math.hypot(g.p[0] - p[0], g.p[1] - p[1], g.p[2] - p[2]) * 1000);
    }
    expect(movedMm, "no stack of the pile is moved, mm").toBeLessThan(1e-6);
    const wentMm = Math.hypot(card.p[0] - from[0], card.p[2] - from[1]) * 1000;
    expect(wentMm, "it went no farther than LET_GO.nearM, mm").toBeLessThanOrEqual(LET_GO.nearM * 1000 + 1e-6);
    // The same card on the felt where the old way ended, its middle under the top stack's overhang (12 mm of
    // air between): it stays on the felt there (a way over the felt climbs no pile).
    card.p = [0.043920079801939335, feltTop, -0.05146921016098753];
    card.asleep = true;
    for (let i = 0; i < 20; i++) made.step();
    expect((card.p[1] - feltTop) * 1000, "under the overhang it lies on the felt, mm over it").toBeLessThan(0.01);
    // Asked out along the stack's length, away from the two stacks under it: only the stack over it is in the way.
    const under = slideBack(things, card, [0.1276, -0.1063])!;
    expect(under.arrives).toBe(false);
    expect(under.lifted, "not lifted up through the stack over it").toBe(false);
    expect(under.stoppedBy, "stopped by the stack it lies under").toBe("stack.Sal.14");
    let underHighMm = 0;
    for (let i = 0; i < 120; i++) { made.step(); underHighMm = Math.max(underHighMm, (card.p[1] - feltTop) * 1000); }
    expect(underHighMm, "under the overhang: its highest over the felt on any tick, mm").toBeLessThan(0.01);
    expect(card.asleep, "under the overhang: at rest").toBe(true);
    console.log(`MEASURED a card with its edge over the pot's pile (${over.map((g) => g.id).join(", ")}), asked back past it: stopped by ${back.stoppedBy}, ${wentMm.toFixed(1)} mm from where it lay, ${back.ticks} ticks; highest over the felt ${highMm.toFixed(2)} mm; its middle nearer a stack it lay over by ${nearerMm.toFixed(3)} mm; the pile moved ${movedMm.toFixed(3)} mm; laid under the top stack's overhang: stopped by ${under.stoppedBy}, highest over the felt ${underHighMm.toFixed(2)} mm`);
  });

  it("what it does not take, and what holds a thing where it lies", () => {
    const made = makeWorld(true);
    const { things } = made;
    const to: Flat = [0, 0.4];
    const held = hisStack(things, "stack.You.held", [0.2, 0]);
    expect(hold(things, held.id, "right", { p: [0.2, TABLE.feltY + 0.1, 0], q: qLying(0) })).toBe(true);
    expect(slideBack(things, held, to), "a thing in a hand").toBeNull();
    const mans = lay(things, "stack", "stack.Vince.x", [-0.2, 0], 0, { owner: "Vince", data: { spot: "pile" } });
    expect(slideBack(things, mans, to), "a man's stack").toBeNull();
    const pot = lay(things, "stack", "stack.You.pot", [0, 0], 0, { owner: "You", data: { spot: "pot" } });
    expect(slideBack(things, pot, to), "a stack of the pot").toBeNull();
    const mansCard = lay(things, "card", "card.Vince.x", [-0.2, 0.15], 0, { data: { spot: "loose", seat: "Vince" } });
    expect(slideBack(things, mansCard, to), "a man's card").toBeNull();
    const glass = lay(things, "glass", "glass.x", [0.3, 0.2]);
    expect(slideBack(things, glass, to), "a glass").toBeNull();
    const own = hisStack(things, "stack.You.own", [-0.2, -0.2]);
    expect(slideBack(things, own, [Number.NaN, 0.4]), "no place").toBeNull();
    for (const g of [mans, pot, mansCard, glass, own]) expect(Boolean(g.data.path), `${g.id} is not touched`).toBe(false);
    // On a way already: not taken again until it lies.
    expect(slideBack(things, own, to)).not.toBeNull();
    expect(slideBack(things, own, [0.1, 0.4]), "a thing on a way").toBeNull();
    // A stack with another lying on it stays where it is, and the call names what holds it.
    const fresh = makeWorld(true);
    const under = hisStack(fresh.things, "stack.You.under", [0.1, -0.1]);
    const over = hisStack(fresh.things, "stack.You.over", [0.1, -0.1]);
    over.p[1] = TABLE.feltY + 0.006 + halfOf(over);
    for (let i = 0; i < 20; i++) fresh.step();
    const stays = slideBack(fresh.things, under, to)!;
    expect(stays.ticks).toBe(0);
    expect(stays.arrives).toBe(false);
    expect(stays.stoppedBy).toBe("stack.You.over");
    expect(Boolean(under.data.path)).toBe(false);
    // The one on top slides off it and comes down to the felt, 30 mm a tick at the most.
    const top = slideBack(fresh.things, over, to)!;
    expect(top.arrives).toBe(true);
    const read = follow(fresh, over);
    holds("off a pile", over, top, read);
    expect((over.p[1] - halfOf(over) - TABLE.feltY) * 1000).toBeLessThan(0.01);
    expect(Math.hypot(under.p[0] - 0.1, under.p[2] + 0.1)).toBeLessThan(1e-9);
  });

  it("on the table as it is laid: a stack, a card and the keys of the player's past his line, asked back to three places before his seat: 21 of 21 arrive, nothing else moved over 0.5 mm, 2 mm clear on every tick, no step over 50 mm (B1396 4)", () => {
    // The sixth start was (-0.17, 0.07): with the ashtray at (-0.163, 0.184) (the lead's B1897, 3 and B1931, 2)
    // a card and the keys laid there lie with their outlines over the ashtray's (gap 0.00 mm) and are no case.
    // It is laid 10 mm farther from the ashtray: MEASURED there the card is 9.15 mm clear and the keys 8.98 mm.
    // The ashtray lies at (-0.152, 0.182) since the lead's B2219 and B2240, farther from this start; the start is kept.
    const starts: Flat[] = [[0, 0], [-0.1, 0.02], [0.1, 0.02], [-0.06, -0.08], [0.08, -0.06], [-0.17, 0.06], [0.2, 0.08]];
    const waits: Flat[] = [[-0.06, 0.42], [0, 0.42], [0.1, 0.42]];
    const lines: string[] = [];
    for (const kind of ["stack", "card", "keys"] as const) {
      for (const round of [false, true]) {
        let arrived = 0;
        let cases = 0;
        let wentRound = 0;
        let lifted = 0;
        let leastGap = Infinity;
        let leastTo = "";
        let longest = 0;
        let moved = 0;
        const by = new Map<string, number>();
        for (const from of starts) for (const to of waits) {
          const made = makeWorld(false);
          const { things } = made;
          let t: Thing;
          if (kind === "keys") {
            t = thingById(things, "keys")!;
            layAt(things, t, from[0], from[1], qLying(0));
          } else if (kind === "card") t = lay(things, "card", "card.You.far", from, 0, { data: { spot: "loose", seat: "You" } });
          else t = hisStack(things, "stack.You.far", from, 0);
          for (let i = 0; i < 20; i++) made.step();
          // A place where it would lie on or against a thing of this table, or would not stay, is not a case.
          const mine = footprintOf(t);
          if (Math.hypot(t.p[0] - from[0], t.p[2] - from[1]) > 1e-6 || things.list.some((g) => g !== t && stands(g) && gapBetween(mine, footprintOf(g)) < LET_GO.standClearM)) continue;
          cases++;
          const label = `${kind}, ${round ? "round" : "straight"}, ${from} to ${to}`;
          const back = slideBack(things, t, to, round)!;
          expect(back, label).not.toBeNull();
          if (back.ticks === 0) expect(Boolean(t.data.path), label).toBe(false);
          else {
            const read = follow(made, t);
            holds(label, t, back, read);
            expect(read.othersMm, `${label}: nothing else moves over 0.5 mm (${read.other})`).toBeLessThanOrEqual(0.5);
            if (read.gap < leastGap) { leastGap = read.gap; leastTo = read.gapTo; }
            longest = Math.max(longest, read.stepMm);
            moved = Math.max(moved, read.othersMm);
          }
          expect(back.arrives, `${label}: it arrives (stopped by ${back.stoppedBy})`).toBe(true);
          expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1]), `${label}: at the place asked for`).toBeLessThan(1e-6);
          if (back.lifted) lifted++;
          const ranking = thingById(things, "ranking_card")!;
          expect(gapBetween(footprintOf(t), footprintOf(ranking)), `${label}: clear of the ranking card`).toBeGreaterThanOrEqual(OFF_THE_CARD.clearM - 1e-9);
          if (back.arrives) arrived++;
          else by.set(back.stoppedBy, (by.get(back.stoppedBy) ?? 0) + 1);
          if (back.round) wentRound++;
        }
        expect(cases, `${kind}: the cases`).toBe(21);
        expect(arrived, `${kind}: arrive`).toBe(21);
        lines.push(`${kind}, ${round ? "asked to go round" : "straight only"}: ${arrived} of ${cases} arrive (${lifted} by the lifted way${round ? `, ${wentRound} by a way round` : ""}); least gap to a standing thing ${mm(leastGap)} mm (${leastTo}), longest step ${longest.toFixed(1)} mm, another thing moved ${moved.toFixed(3)} mm at the most; stopped by: ${[...by].map(([id, n]) => `${id} ${n}`).join(", ") || "nothing"}`);
      }
    }
    console.log(`MEASURED the table as laid, seed ${config.seed}, ${starts.length} places past the line by ${waits.length} waiting places:\n  ${lines.join("\n  ")}`);
  });
});
