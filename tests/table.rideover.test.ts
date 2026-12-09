/**
 * WHAT LIES LOW IS RIDDEN OVER: THE RANKING CARD AND THE HOUSE CARD (the lead's B1396, 2 and 3, and B1461,
 * 3 to 5, Dec 6, 2026).
 *
 * "What lies low (a card, a bill, the house card, the ranking card) is ridden over; no thing ends at rest on
 * it or under it. B1342 (3)'s stop at the ranking card's edge is withdrawn." "One rule for both cards: no
 * thing ends over or under either, the clear place is clear of both by 5.0 mm, and the house card rises onto
 * no thing." The bars, with the two cards at home:
 *   (a) the stroke rows (3 speeds, the player's three places of money: two of stacks and the roll; and, since
 *       a flat thing goes about a standing thing (B1497, 1; B1506, 3) and the strokes through those three
 *       places meet the ashtray and the roll before the cards, a fourth place: one of his stacks laid alone
 *       before the house card with no standing thing between it and the two cards): the
 *       count of the place's money past the line the same as with no card, and each thing's end place the
 *       same as with no card, to 1 mm;
 *   (b) where an end place would lie on a card, the thing ends 5.0 mm clear of both cards on the side of the
 *       line where it would have ended with no card (B1461, 3: "(a) wins: what stands past the line is the
 *       game's own count, and a card lying on the felt must not change it"): of the two places along its
 *       heading (on, or back) that keep its side, the nearer (B1480, 2); the nearest free place on its side
 *       with the rest gap of 3.0 mm if neither does (B1461, 4), and the row says which;
 *   (c) 0 things at rest on or under either card at the end of any move, over seeds 1987, 2, 5 and 9;
 *   (d) a thing passing over neither sinks into a card nor jumps over 1 mm.
 * (e), serve-places.json the same bytes, is held where it was held (tests/table.bought.test.ts).
 *
 * Each stroke row is one stroke of an open hand, its underside 2 mm over the felt, in two worlds that are
 * the same but for the two cards, stepped together tick by tick.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type ThingsSlice, type Vec3, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { HAND, OFF_THE_CARD, REST_CLEAR_M, TABLE, footprintOf, gapBetween, halfOf, hasKind, isPastLineOf, kindOf, moneyOf, pushWith, system, thingById, wake } from "../src/scenes/table";

const clock = clockNumbers();
type Flat = [number, number];
const SEEDS = [1987, 2, 5, 9];
const SPEEDS = [0.6, 1.2, 2.4];
const CARDS = ["ranking_card", "house_card"];
const HEAD_MM = OFF_THE_CARD.headClearM * 1000;
/** Where the fourth place's stack is laid: on the free felt 16 mm before the house card's near edge; from there toward the table's middle no standing thing is in its way. */
const ALONE: Flat = [-0.02, 0.4];
/** The gap seen from above between an outline and the nearer of the cards' outlines; 0 when it is over one. */
const gapTo = (poly: Flat[], cards: Flat[][]): number => Math.min(...cards.map((c) => gapBetween(poly, c)));

const makeWorld = (seed: number) => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 5; i++) step();
  return { world, things: world.things, step };
};
/** The hand's grip point put at `grip`, the hand not turned (as tests/table.cards.test.ts sets it). */
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = holds;
};
/** Whether the point lies in the outline (convex, either winding). */
const inside = (poly: Flat[], x: number, z: number): boolean => {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const c = (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]);
    if (Math.abs(c) < 1e-12) continue;
    if (sign === 0) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
};
/** The share of the card's face (its outline `card`, read at 41 by 41 points) that lies under any of the outlines. */
const shareHidden = (card: Flat[], over: Flat[][]): number => {
  const [a, b, , d] = card as [Flat, Flat, Flat, Flat];
  let hit = 0;
  const N = 41;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const u = (i + 0.5) / N;
    const v = (j + 0.5) / N;
    const x = a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v;
    const z = a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v;
    if (over.some((o) => inside(o, x, z))) hit++;
  }
  return hit / (N * N);
};
/** The player's money as it lies at the start, by place: things nearer than 30 mm to a place's first thing are of that place. */
const moneyPlaces = (things: ThingsSlice): { at: Flat; pile: Thing[] }[] => {
  const places: Thing[][] = [];
  for (const t of moneyOf(things, "You")) {
    const p = places.find((q) => Math.hypot(q[0]!.p[0] - t.p[0], q[0]!.p[2] - t.p[2]) < 0.03);
    if (p) p.push(t);
    else places.push([t]);
  }
  return places.map((pile) => ({ at: [pile.reduce((a, t) => a + t.p[0], 0) / pile.length, pile.reduce((a, t) => a + t.p[2], 0) / pile.length], pile }));
};
/** What is in the way of the thing `o`, going from `from` along `head` for `far` m: a standing thing's id, "the felt's edge", or "". */
const aheadOf = (things: ThingsSlice, o: Thing, from: Flat, head: Flat, far: number): string => {
  const wide = (t: Thing): number => Math.max(...footprintOf(t).map((p) => Math.hypot(p[0] - t.p[0], p[1] - t.p[2])));
  // A flat thing is stopped by no standing thing (things.ts, pushApart); the felt's edge stops every thing.
  for (const g of kindOf(o.kind).flat ? [] : things.list) {
    if (g === o || !hasKind(g.kind) || kindOf(g.kind).flat || g.where !== "table" || g.heldBy !== null) continue;
    const along = (g.p[0] - from[0]) * head[0] + (g.p[2] - from[1]) * head[1];
    const aside = Math.abs((g.p[0] - from[0]) * head[1] - (g.p[2] - from[1]) * head[0]);
    if (along > 0 && along < far + wide(o) + wide(g) && aside <= wide(o) + wide(g) + REST_CLEAR_M) return g.id;
  }
  return Math.hypot(from[0] + head[0] * far, from[1] + head[1] * far) + wide(o) > TABLE.feltRadius ? "the felt's edge" : "";
};
/** The first place of the thing `o`, from `from` along `head`, where its outline is `clearMm` from both cards'; by 0.25 mm steps, then halved. */
const placeAlong = (o: Thing, cards: Flat[][], from: Flat, head: Flat, clearMm: number): Flat => {
  const own = footprintOf(o);
  const gapAt = (m: number): number => gapTo(own.map((p): Flat => [p[0] - o.p[0] + from[0] + head[0] * m, p[1] - o.p[2] + from[1] + head[1] * m]), cards) * 1000;
  let hi = 0;
  while (gapAt(hi) < clearMm && hi < 0.6) hi += 0.00025;
  let lo = Math.max(0, hi - 0.00025);
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (gapAt(mid) >= clearMm) hi = mid;
    else lo = mid;
  }
  return [from[0] + head[0] * hi, from[1] + head[1] * hi];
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
 * The lead's B1497 (1), Dec 6, 2026: "bar 0 things at rest inside another's outline unless lying on it". The
 * pairs of things at rest on the table of which one stands (it is not flat) and whose outlines seen from above
 * lie over 0.01 mm in one another while their heights share over 0.1 mm (a thing that lies on another shares
 * no height with it).
 */
const inAStandingOne = (things: ThingsSlice): string[] => {
  const out: string[] = [];
  const list = things.list.filter((g) => hasKind(g.kind) && g.where === "table" && g.heldBy === null && !g.data.path && Math.hypot(g.p[0], g.p[2]) < TABLE.radius);
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i]!;
    const b = list[j]!;
    if (kindOf(a.kind).flat === kindOf(b.kind).flat) continue;
    if (Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) > 0.4) continue;
    const shared = Math.min(a.p[1] + halfOf(a), b.p[1] + halfOf(b)) - Math.max(a.p[1] - halfOf(a), b.p[1] - halfOf(b));
    if (shared <= 1e-4) continue;
    const deep = overlapOf(footprintOf(a) as Flat[], footprintOf(b) as Flat[]);
    if (deep <= 1e-5) continue;
    out.push(`${a.id} in ${b.id} by ${(deep * 1000).toFixed(2)} mm`);
  }
  return out;
};

/** One stroke at `speed` through the player's place `at` toward the table's middle, in the two worlds. */
const stroke = (seed: number, speed: number, at: number) => {
  const A = makeWorld(seed); // with the two cards
  const B = makeWorld(seed); // the same, with neither
  const cards = CARDS.map((id) => thingById(A.things, id)!);
  for (const id of CARDS) B.things.list.splice(B.things.list.indexOf(thingById(B.things, id)!), 1);
  const cardsWas = JSON.stringify(cards.map((c) => [c.p, c.q]));
  const polys = cards.map((c) => footprintOf(c));
  // The fourth place: the top stack of his first place laid alone at ALONE, in both worlds.
  const alone = (things: ThingsSlice): { at: Flat; pile: Thing[] } => {
    const pile = moneyPlaces(things)[0]!.pile;
    const top = pile.reduce((a, t) => (t.p[1] > a.p[1] ? t : a));
    top.p = [ALONE[0], TABLE.feltY + halfOf(top), ALONE[1]];
    top.v = [0, 0, 0];
    wake(top);
    return { at: [ALONE[0], ALONE[1]], pile: [top] };
  };
  const placeA = at === 3 ? alone(A.things) : moneyPlaces(A.things)[at]!;
  const placeB = at === 3 ? alone(B.things) : moneyPlaces(B.things)[at]!;
  const far = Math.hypot(placeA.at[0], placeA.at[1]);
  const ux = -placeA.at[0] / far;
  const uz = -placeA.at[1] / far;
  // The hand's underside 2 mm over the felt: over the cards (0.8 and 1.0 mm) and against a stack (6 mm). A hand
  // lower than a card's top shoves the card itself, and then it is not at home (tests/table.rankingput.test.ts).
  const y = TABLE.feltY + HAND.palmBelowM + 0.002;
  const end = far - 0.1;
  const pairs = A.things.list.filter((o) => !cards.includes(o) && hasKind(o.kind)).map((o) => [o, thingById(B.things, o.id)!] as const);
  const heading = new Map<string, Flat>();
  // THE HEADING BY THE STROKE'S OWN STEPS (the lead's B4926 (2), Dec 9, 2026): the way the twin with no card last
  // moved on a tick of the stroke itself, the hand still going (`stroking`). `heading` above is the way it last
  // moved on ANY tick, the 900 ticks of coming to rest after the stroke included: a stack that comes down onto
  // other stacks and settles there by a millimetre or two takes that small step's way as its heading.
  const headingStroke = new Map<string, Flat>();
  let stroking = false;
  let sinkMm = 0;
  let raisedMm = 0;
  let over = 0;
  const both = () => {
    const was = pairs.map(([, n]) => [n.p[0], n.p[2]]);
    A.step();
    B.step();
    pairs.forEach(([o, n], i) => {
      const went = Math.hypot(n.p[0] - was[i]![0]!, n.p[2] - was[i]![1]!);
      if (went > 1e-6) heading.set(o.id, [(n.p[0] - was[i]![0]!) / went, (n.p[2] - was[i]![1]!) / went]);
      if (went > 1e-6 && stroking) headingStroke.set(o.id, [(n.p[0] - was[i]![0]!) / went, (n.p[2] - was[i]![1]!) / went]);
      if (o.heldBy !== null || o.data.path || Math.abs(o.p[0]) > 0.4 || Math.abs(o.p[2] - 0.2) > 0.4) return;
      const poly = footprintOf(o);
      cards.forEach((card, k) => {
        if (gapBetween(poly, polys[k]!) !== 0) return;
        over++;
        // (d) Over a card it is never under the card's top; where it is as with no card, it is no more than the card's height over that.
        sinkMm = Math.max(sinkMm, (card.p[1] + halfOf(card) - (o.p[1] - halfOf(o))) * 1000);
        if (Math.hypot(o.p[0] - n.p[0], o.p[2] - n.p[2]) <= 1e-9) raisedMm = Math.max(raisedMm, Math.abs(o.p[1] - n.p[1]) * 1000);
      });
    });
  };
  let s = -0.11;
  let was: [number, number, number] = [placeA.at[0] + ux * s, y, placeA.at[1] + uz * s];
  while (s < end - 1e-9) {
    s = Math.min(end, s + speed / clock.tickHz);
    const now: [number, number, number] = [placeA.at[0] + ux * s, y, placeA.at[1] + uz * s];
    pushWith(A.things, was, now, null, clock.tickHz);
    pushWith(B.things, was, now, null, clock.tickHz);
    stroking = true;
    both();
    stroking = false;
    was = now;
  }
  let ticks = 0;
  for (; ticks < 900; ticks++) {
    both();
    if (pairs.every(([o, n]) => (o.asleep || o.heldBy !== null) && (n.asleep || n.heldBy !== null)) && cards.every((c) => c.asleep)) break;
  }
  return { A, B, cards, cardsWas, polys, placeA, placeB, pairs, heading, headingStroke, sinkMm, raisedMm, over, ticks };
};
/** One stroke is made once: the two rows of the 48 strokes read the same two worlds at rest (nothing is written to them). */
const made = new Map<string, ReturnType<typeof stroke>>();
const strokeOnce = (seed: number, speed: number, at: number): ReturnType<typeof stroke> => {
  const key = `${seed} ${speed} ${at}`;
  let r = made.get(key);
  if (!r) made.set(key, (r = stroke(seed, speed, at)));
  return r;
};

describe("what slides over the ranking card or the house card rides over it and lies where it would with no card (things.ts, B1396 3, B1461 3 to 5)", () => {
  // TWO ROWS OF THE SAME 48 STROKES (the lead's B4926 (2), Dec 9, 2026). The first is the row as it stood: each
  // thing's heading is the way its twin with no card last moved on any tick. The second reads the heading from
  // the stroke's own steps (`headingStroke`; a thing that did not move while the hand went keeps the first row's
  // heading, and the row counts those), and says every thing of bar (b) that is not at its place, not the first.
  const TITLE = `${SEEDS.length * SPEEDS.length * 4} strokes (seeds ${SEEDS.join(", ")}; ${SPEEDS.join(", ")} m/s; the player's two places of stacks, his roll, and one stack laid alone before the house card), each beside the same stroke with neither card`;
  for (const by of ["last step", "stroke"] as const) it(by === "last step" ? TITLE : `the same ${SEEDS.length * SPEEDS.length * 4} strokes, each thing's heading read from the stroke's own steps (B4926 (2)): every thing that would end on a card's place lies at the nearer of the two clear places along that heading`, () => {
    const rows: string[] = [];
    const missed: string[] = [];
    let byStroke = 0;
    let byLast = 0;
    const sum = { strokes: 0, over: 0, wentOn: 0, ahead: 0, goneBack: 0, turned: 0, apartMm: 0, sinkMm: 0, raisedMm: 0 };
    for (const seed of SEEDS) {
      const places = moneyPlaces(makeWorld(seed).things).length;
      expect(places, `seed ${seed}: the player's places of money`).toBe(3);
      for (const speed of SPEEDS) for (let at = 0; at < places + 1; at++) {
        const label = `seed ${seed}, ${speed} m/s, place ${at}`;
        const r = strokeOnce(seed, speed, at);
        expect(r.ticks, `${label}: both worlds at rest within 900 ticks of the stroke's end`).toBeLessThan(900);
        expect(JSON.stringify(r.cards.map((c) => [c.p, c.q])), `${label}: the two cards lie at home as they lay`).toBe(r.cardsWas);
        // (d)
        expect(r.sinkMm, `${label}: the most a thing over a card was under the card's top, mm`).toBeLessThanOrEqual(1e-3);
        expect(r.raisedMm, `${label}: the most a thing over a card was from its height with no card, mm`).toBeLessThanOrEqual(1 + 1e-3);
        let apartMm = 0;
        let wentOn = 0;
        let ahead = 0;
        let goneBack = 0;
        let turned = 0;
        const onCard: string[] = [];
        for (const [o, n] of r.pairs) {
          if (o.where !== "table" || n.where !== "table") {
            expect(o.where, `${label}: ${o.id} is where it is with no card`).toBe(n.where);
            continue;
          }
          const gapMm = gapTo(footprintOf(o), r.polys) * 1000;
          if (gapMm === 0) onCard.push(o.id);
          const mm = Math.hypot(o.p[0] - n.p[0], o.p[2] - n.p[2]) * 1000;
          if (gapTo(footprintOf(n), r.polys) !== 0) {
            // (a) Its end place with no card is on neither card: it lies there.
            apartMm = Math.max(apartMm, mm);
            expect(mm, `${label}: ${o.id} lies this far from where it lies with no card, mm`).toBeLessThanOrEqual(1);
            continue;
          }
          // (b) Its end place with no card is on a card: it ends clear of both on the side of the line where
          // it would have ended, on along its heading or back along it, 5.0 mm from the nearer card's edge.
          wentOn++;
          const seat = (o.owner ?? "You") as SeatName;
          const side = isPastLineOf(seat, [n.p[0], n.p[2]]);
          expect(isPastLineOf(seat, [o.p[0], o.p[2]]), `${label}: ${o.id} is on the side of ${seat}'s line where it lies with no card (past it: ${side})`).toBe(side);
          const ofStroke = by === "stroke" ? r.headingStroke.get(o.id) : undefined;
          if (by === "stroke") { if (ofStroke) byStroke++; else byLast++; }
          const head = ofStroke ?? r.heading.get(o.id) ?? [0, 0];
          const from: Flat = [n.p[0], n.p[2]];
          const on = placeAlong(o, r.polys, from, head, HEAD_MM);
          const back = placeAlong(o, r.polys, from, [-head[0], -head[1]], HEAD_MM);
          const free = (to: Flat, way: Flat) => isPastLineOf(seat, to) === side && aheadOf(r.A.things, o, from, way, Math.hypot(to[0] - from[0], to[1] - from[1])) === "";
          // Of the two that keep its side, the nearer to its place with no card (the lead's B1480, 2).
          const farOf = (at: Flat) => Math.hypot(at[0] - from[0], at[1] - from[1]);
          const okOn = free(on, head);
          const okBack = free(back, [-head[0], -head[1]]);
          const to = okOn && okBack ? (farOf(on) <= farOf(back) + 1e-6 ? on : back) : okOn ? on : okBack ? back : null;
          if (to === on) ahead++;
          else if (to === back) goneBack++;
          if (to && by === "stroke") {
            const offMm = Math.hypot(o.p[0] - to[0], o.p[2] - to[1]) * 1000;
            if (!(offMm <= 0.05)) missed.push(`${label}: ${o.id} ${offMm.toFixed(2)} mm from the first place ${HEAD_MM} mm clear of the cards ${to === on ? "on" : "back"} along its heading (${head[0].toFixed(4)}, ${head[1].toFixed(4)}); it lies at (${(o.p[0] * 1000).toFixed(2)}, ${(o.p[2] * 1000).toFixed(2)}) mm, that place is (${(to[0] * 1000).toFixed(2)}, ${(to[1] * 1000).toFixed(2)}) mm`);
          } else if (to) expect(Math.hypot(o.p[0] - to[0], o.p[2] - to[1]) * 1000, `${label}: ${o.id} from the first place ${HEAD_MM} mm clear of the cards ${to === on ? "on" : "back"} along its heading, mm`).toBeLessThanOrEqual(0.05);
          else {
            // Neither keeps its side or is free: the nearest free place on its side, with the rest gap.
            turned++;
            expect(gapMm, `${label}: ${o.id}, turned from its heading: its gap to the nearer card, mm`).toBeGreaterThanOrEqual(REST_CLEAR_M * 1000 - 1e-3);
          }
        }
        // (c)
        expect(onCard, `${label}: things at rest over a card or under it`).toEqual([]);
        // (a) The count past the line is the count with no card.
        const past = (pile: Thing[]) => pile.filter((t) => isPastLineOf("You", [t.p[0], t.p[2]])).length;
        const pastA = past(r.placeA.pile);
        const pastB = past(r.placeB.pile);
        expect(pastA, `${label}: of the place's money, how many are past the line`).toBe(pastB);
        sum.strokes++;
        sum.over += r.over;
        sum.wentOn += wentOn;
        sum.ahead += ahead;
        sum.goneBack += goneBack;
        sum.turned += turned;
        sum.apartMm = Math.max(sum.apartMm, apartMm);
        sum.sinkMm = Math.max(sum.sinkMm, r.sinkMm);
        sum.raisedMm = Math.max(sum.raisedMm, r.raisedMm);
        rows.push(`${label}: past the line ${pastA} with the cards, ${pastB} with none; ${wentOn} would end on a card's place: ${ahead} went on along the heading, ${goneBack} back along it, ${turned} to the nearest free place on their side; the others at most ${apartMm.toFixed(3)} mm from their place with no card; over a card ${r.over} thing-ticks, under its top ${r.sinkMm.toFixed(3)} mm, raised ${r.raisedMm.toFixed(2)} mm`);
      }
    }
    expect(sum.strokes).toBe(SEEDS.length * SPEEDS.length * 4);
    expect(sum.over, "thing-ticks over a card in all the strokes").toBeGreaterThan(100);
    expect(sum.wentOn, "things that would end on a card's place, in all the strokes").toBeGreaterThan(0);
    if (by === "stroke") console.log(`MEASURED the heading read from the stroke's own steps: of the ${sum.wentOn} things that would end on a card's place ${byStroke} moved while the hand went and take that heading, ${byLast} did not and keep the way they last moved; not at their place by bar (b): ${missed.length}${missed.length ? `:\n${missed.join("\n")}` : ""}`);
    if (by === "stroke") expect(missed, "things that would end on a card's place and do not lie at the nearer clear place along the stroke's heading").toEqual([]);
    console.log(`MEASURED ${sum.strokes} strokes, each beside the same stroke with neither card:\n${rows.join("\n")}\nIn all: ${sum.over} thing-ticks over a card; ${sum.wentOn} things would end on a card's place: ${sum.ahead} went on along their heading to ${HEAD_MM} mm clear, ${sum.goneBack} back along it, ${sum.turned} to the nearest free place on their side; every other thing within ${sum.apartMm.toFixed(3)} mm of its place with no card; the count past the line the same as with no card in ${sum.strokes} of ${sum.strokes}; the most under a card's top ${sum.sinkMm.toFixed(3)} mm, the most raised ${sum.raisedMm.toFixed(2)} mm.`);
  });

  // The lead's B1502 (2), Dec 6, 2026: "a pushed stack crossing the house card rides no higher than B1396
  // (3)(d) allows and lies on the felt again after it". The stroke is the one tests/table.cards.test.ts had
  // until B1502 (1) moved it clear of the cards: one stack put down before the house card, the flat of the
  // other hand behind it at half a metre a second for 20 ticks, and the hand stops dead with the stack over
  // the card; then the hand is taken away. Twice: with the hand's underside 2 mm over the felt (over the
  // card), and with the hand on the felt as that test holds it, which shoves the house card as well.
  for (const hand of [
    { name: "the hand's underside 2 mm over the felt", y: TABLE.feltY + HAND.palmBelowM + 0.002, shoves: false },
    { name: "the hand on the felt, shoving the house card as well", y: TABLE.feltY + 0.02, shoves: true },
  ]) {
    it(`a pushed stack crossing the house card rides no higher than the card and lies on the felt again after it (${hand.name})`, () => {
      const n = makeWorld(1987);
      const steps = (ticks: number) => { for (let i = 0; i < ticks; i++) n.step(); };
      const cards = CARDS.map((id) => thingById(n.things, id)!);
      const house = cards[1]!;
      const houseWas: [number, number] = [house.p[0], house.p[2]];
      const cardsWas = JSON.stringify(cards.map((c) => [c.p, c.q]));
      const cardHigh = kindOf("house_card").size[1];
      expect(cardHigh).toBe(0.001);
      const stack = moneyOf(n.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!;
      setHand(n.world, "right", [stack.p[0], stack.p[1] + 0.01, stack.p[2]], stack.id);
      steps(2);
      const putAt: Vec3 = [0.02, TABLE.feltY + 0.02, 0.42];
      setHand(n.world, "right", putAt, stack.id);
      steps(3);
      setHand(n.world, "right", putAt, null);
      steps(30);
      setHand(n.world, "right", [0.3, 1.2, 0.8], null);
      steps(5);
      expect(stack.asleep).toBe(true);
      expect(stack.where).toBe("table");
      const from: Vec3 = [stack.p[0], stack.p[1], stack.p[2]];
      expect(Math.hypot(from[0] - putAt[0], from[2] - putAt[2]) * 1000, "it lies where it was put down, mm").toBeLessThan(1e-6);
      expect(from[1] - halfOf(stack), "on the felt").toBeCloseTo(TABLE.feltY, 9);
      expect(gapTo(footprintOf(stack), cards.map((c) => footprintOf(c))) * 1000, "before the stroke it is clear of both cards, mm").toBeGreaterThanOrEqual(HEAD_MM - 1e-6);
      let overTicks = 0;
      let highMm = 0;
      let lowMm = 0;
      let highOverMm = 0;
      let sinkMm = 0;
      let stepMm = 0;
      let wasY = stack.p[1];
      const read = () => {
        const riseMm = (stack.p[1] - from[1]) * 1000;
        highMm = Math.max(highMm, riseMm);
        lowMm = Math.min(lowMm, riseMm);
        stepMm = Math.max(stepMm, Math.abs(stack.p[1] - wasY) * 1000);
        wasY = stack.p[1];
        if (gapBetween(footprintOf(stack), footprintOf(house)) !== 0) return;
        overTicks++;
        highOverMm = Math.max(highOverMm, riseMm);
        sinkMm = Math.max(sinkMm, (house.p[1] + halfOf(house) - (stack.p[1] - halfOf(stack))) * 1000);
      };
      const allStill = () => stack.asleep && cards.every((c) => c.asleep && c.where === "table" && !c.data.path);
      const speed = 0.5;
      const pushTicks = 20;
      for (let i = 0; i <= pushTicks; i++) {
        setHand(n.world, "left", [from[0], hand.y, from[2] + 0.06 - (i * speed) / clock.tickHz], null);
        n.step();
        read();
      }
      const stopped: Flat = [stack.p[0], stack.p[2]];
      const overWhenStopped = gapBetween(footprintOf(stack), footprintOf(house)) === 0;
      const dragged = from[2] - stopped[1];
      let underHand = 0;
      for (; underHand < 600; underHand++) { n.step(); read(); if (allStill()) break; }
      setHand(n.world, "left", [0.3, 1.2, 0.8], null);
      let after = 0;
      for (; after < 600; after++) { n.step(); read(); if (after >= 30 && allStill()) break; }
      const slidOnMm = Math.hypot(stack.p[0] - stopped[0], stack.p[2] - stopped[1]) * 1000;
      const clearMm = gapTo(footprintOf(stack), cards.map((c) => footprintOf(c))) * 1000;
      const cardWentMm = Math.hypot(house.p[0] - houseWas[0], house.p[2] - houseWas[1]) * 1000;
      console.log(`MEASURED a stack pushed 0.5 m/s for ${pushTicks} ticks from (${from[0].toFixed(3)}, ${from[2].toFixed(3)}), ${hand.name}: dragged ${(dragged * 1000).toFixed(1)} mm; ${overTicks} ticks with its outline over the house card's; highest ${highMm.toFixed(3)} mm over where it lay on the felt (the card is ${(cardHigh * 1000).toFixed(1)} mm), lowest ${lowMm.toFixed(3)} mm, the most up or down in one tick ${stepMm.toFixed(3)} mm; deepest in the card ${sinkMm.toFixed(3)} mm; when the hand stopped it lay ${overWhenStopped ? "over the card" : "off the card"} at (${stopped[0].toFixed(3)}, ${stopped[1].toFixed(3)}); all at rest ${underHand} ticks on under the still hand and ${after} ticks after the hand was taken away; it lies ${slidOnMm.toFixed(1)} mm from where the hand stopped at (${stack.p[0].toFixed(3)}, ${stack.p[2].toFixed(3)}), ${((stack.p[1] - from[1]) * 1000).toFixed(3)} mm over where it lay, ${clearMm.toFixed(2)} mm clear of the nearer card; the house card lies ${cardWentMm.toFixed(1)} mm from its home`);
      expect(overTicks, "its stroke crosses the house card").toBeGreaterThan(5);
      expect(overWhenStopped, "the hand stops with the stack over the card").toBe(true);
      // B1396 (3)(d): "a thing passing over neither sinks into the card nor jumps over 1 mm".
      expect(highOverMm, "it rode the card: its underside on the card's top, mm over the felt").toBeCloseTo(cardHigh * 1000, 6);
      expect(highMm, "no higher than the card it rides over, mm").toBeLessThanOrEqual(cardHigh * 1000 + 1e-6);
      expect(stepMm, "no jump over 1 mm, mm").toBeLessThanOrEqual(1 + 1e-6);
      expect(lowMm, "never lower than it lay, mm").toBeGreaterThanOrEqual(-1e-6);
      if (!hand.shoves) {
        expect(sinkMm, "deepest in the card, mm").toBeLessThanOrEqual(1e-6);
        expect(JSON.stringify(cards.map((c) => [c.p, c.q])), "neither card moved").toBe(cardsWas);
      }
      // After it: asleep on the felt, over or under neither card.
      expect(allStill(), "the stack and both cards at rest").toBe(true);
      expect(stack.where).toBe("table");
      expect(Math.abs(stack.p[1] - from[1]) * 1000, "it lies on the felt again, mm").toBeLessThan(1e-6);
      expect(clearMm, "clear of both cards, mm").toBeGreaterThanOrEqual((hand.shoves ? REST_CLEAR_M * 1000 : HEAD_MM) - 1e-6);
      expect(JSON.stringify(cards[0]!.p) + JSON.stringify(cards[0]!.q), "the ranking card where it lay").toBe(JSON.stringify(JSON.parse(cardsWas)[0][0]) + JSON.stringify(JSON.parse(cardsWas)[0][1]));
    });
  }

  // The lead's B1502 (2): "a die flicked so that it would end on the ranking card goes back toward its start
  // (B1480 (2))": "of the two places along its heading (on, or back) that keep its side, the nearer". The
  // flick is the one tests/table.restcast.test.ts had until B1502 (1) moved it: 0.5 m/s along the rail's line.
  it("a die flicked so that it would end on the ranking card goes back toward its start: the nearer of the two clear places along its heading", () => {
    const A = makeWorld(1987); // with the two cards
    const B = makeWorld(1987); // the same, with neither
    const cards = CARDS.map((id) => thingById(A.things, id)!);
    const ranking = cards[0]!;
    for (const id of CARDS) B.things.list.splice(B.things.list.indexOf(thingById(B.things, id)!), 1);
    const cardsWas = JSON.stringify(cards.map((c) => [c.p, c.q]));
    const polys = cards.map((c) => footprintOf(c));
    const die = A.things.list.find((t) => t.kind === "die")!;
    const dieB = thingById(B.things, die.id)!;
    const from: Vec3 = [die.p[0], die.p[1], die.p[2]];
    expect(die.asleep).toBe(true);
    const far = Math.hypot(from[0], from[2]);
    const head: Flat = [-from[2] / far, from[0] / far];
    for (const d of [die, dieB]) {
      wake(d);
      d.v = [head[0] * 0.5, 0, head[1] * 0.5];
    }
    let sinkMm = 0;
    let highMm = 0;
    let overTicks = 0;
    let ticks = 0;
    for (; ticks < 600; ticks++) {
      A.step();
      B.step();
      highMm = Math.max(highMm, Math.abs(die.p[1] - from[1]) * 1000);
      if (gapBetween(footprintOf(die), polys[0]!) === 0) {
        overTicks++;
        sinkMm = Math.max(sinkMm, (ranking.p[1] + halfOf(ranking) - (die.p[1] - halfOf(die))) * 1000);
      }
      if (die.asleep && dieB.asleep) break;
    }
    expect(die.asleep && dieB.asleep, "both dice come to rest").toBe(true);
    const noCard: Flat = [dieB.p[0], dieB.p[2]];
    const wouldMm = gapTo(footprintOf(dieB), polys) * 1000;
    const on = placeAlong(dieB, polys, noCard, head, HEAD_MM);
    const back = placeAlong(dieB, polys, noCard, [-head[0], -head[1]], HEAD_MM);
    const onMm = Math.hypot(on[0] - noCard[0], on[1] - noCard[1]) * 1000;
    const backMm = Math.hypot(back[0] - noCard[0], back[1] - noCard[1]) * 1000;
    const fromBackMm = Math.hypot(die.p[0] - back[0], die.p[2] - back[1]) * 1000;
    const wentBackMm = -((die.p[0] - noCard[0]) * head[0] + (die.p[2] - noCard[1]) * head[1]) * 1000;
    const clearMm = gapTo(footprintOf(die), polys) * 1000;
    console.log(`MEASURED a die flicked at 0.5 m/s from (${from[0].toFixed(3)}, ${from[2].toFixed(3)}) along (${head[0].toFixed(3)}, ${head[1].toFixed(3)}): with no card it ends ${(Math.hypot(noCard[0] - from[0], noCard[1] - from[2]) * 1000).toFixed(1)} mm on at (${noCard[0].toFixed(3)}, ${noCard[1].toFixed(3)}), its outline ${wouldMm.toFixed(2)} mm from the ranking card's place; the clear place on along its heading is ${onMm.toFixed(1)} mm from there, the one back ${backMm.toFixed(1)} mm; with the cards it ends at (${die.p[0].toFixed(3)}, ${die.p[2].toFixed(3)}), ${wentBackMm.toFixed(1)} mm back along its heading, ${fromBackMm.toFixed(3)} mm from the place back, ${(Math.hypot(die.p[0] - from[0], die.p[2] - from[2]) * 1000).toFixed(2)} mm from its start, ${clearMm.toFixed(2)} mm clear of the nearer card, in ${ticks} ticks; ${overTicks} ticks with its outline over the card's, deepest in it ${sinkMm.toFixed(3)} mm, highest ${highMm.toFixed(3)} mm from where it lay`);
    expect(wouldMm, "with no card it ends on the ranking card's place: its outline's gap to the card's, mm").toBe(0);
    expect(backMm, "of the two places along its heading, the one back is the nearer").toBeLessThan(onMm);
    expect(wentBackMm, "it went back along its heading, toward its start, mm").toBeGreaterThan(0);
    expect(fromBackMm, "it lies at the nearer place, mm").toBeLessThanOrEqual(1);
    expect(clearMm, "clear of both cards, mm").toBeGreaterThanOrEqual(HEAD_MM - 1e-6);
    expect(Math.abs(die.p[1] - from[1]) * 1000, "it lies on the felt, mm").toBeLessThan(1e-6);
    expect(sinkMm, "deepest in the card on any tick, mm").toBeLessThanOrEqual(1e-6);
    expect(highMm, "B1396 (3)(d): no jump over 1 mm").toBeLessThanOrEqual(1 + 1e-6);
    expect(JSON.stringify(cards.map((c) => [c.p, c.q])), "neither card moved").toBe(cardsWas);
  });

  // The lead's B1480 (5): "add the stack against the bottle to the rideover's row (bar: no thing at rest inside
  // another's outline from above)", and B1497 (1): "bar 0 things at rest inside another's outline unless lying
  // on it". The stack that lies nearest the whiskey bottle, driven by a hand at the bottle's middle; the hand
  // stops 0.12 m short of it. (A stack passing through a standing thing under the pushing hand is carried
  // NOT MET by name until B1506, 3; this row reads what lies at rest.)
  it(`the stack nearest the whiskey bottle driven at it (seeds ${SEEDS.join(", ")}; ${SPEEDS.join(", ")} m/s): at rest no flat thing lies inside a standing thing's outline unless it lies on it`, () => {
    const rows: string[] = [];
    const inside: string[] = [];
    const shoved: string[] = [];
    const raised: string[] = [];
    let strokes = 0;
    let most = 0;
    let slidOut = 0;
    for (const seed of SEEDS) for (const speed of SPEEDS) {
      const w = makeWorld(seed);
      const bottle = thingById(w.things, "whiskey_bottle")!;
      const home: Flat = [bottle.p[0], bottle.p[2]];
      const standing = w.things.list.filter((t) => hasKind(t.kind) && !kindOf(t.kind).flat && t.where === "table");
      const stoodAt = new Map(standing.map((t) => [t.id, [t.p[0], t.p[1], t.p[2]]]));
      const gapToBottle = (t: Thing): number => gapBetween(footprintOf(t), footprintOf(bottle));
      const near = w.things.list.filter((t) => t.kind === "stack" && t.where === "table").sort((a, b) => gapToBottle(a) - gapToBottle(b))[0]!;
      const start: Flat = [near.p[0], near.p[2]];
      const far = Math.hypot(home[0] - start[0], home[1] - start[1]);
      const ux = (home[0] - start[0]) / far;
      const uz = (home[1] - start[1]) / far;
      const y = TABLE.feltY + HAND.palmBelowM + 0.002;
      const end = far - 0.12;
      const label = `seed ${seed}, ${speed} m/s, from ${near.id}`;
      expect(inAStandingOne(w.things), `${label}: before the stroke`).toEqual([]);
      const was0 = new Map(w.things.list.map((t) => [t.id, [t.p[0], t.p[2]] as Flat]));
      const sideWas = new Map(w.things.list.filter((t) => t.kind === "stack").map((t) => [t.id, isPastLineOf(t.owner as SeatName ?? "You", [t.p[0], t.p[2]])]));
      let inTicks = 0;
      let deepest = 0;
      const read = () => {
        for (const t of w.things.list) {
          if (t.kind !== "stack" || t.where !== "table" || t.heldBy !== null) continue;
          if (Math.abs(t.p[0] - bottle.p[0]) > 0.2 || Math.abs(t.p[2] - bottle.p[2]) > 0.2) continue;
          if (t.p[1] - halfOf(t) >= bottle.p[1] + halfOf(bottle) - 1e-4) continue;
          const deep = overlapOf(footprintOf(t) as Flat[], footprintOf(bottle) as Flat[]);
          if (deep > 1e-5) { inTicks++; deepest = Math.max(deepest, deep); }
        }
      };
      let m = -0.11;
      let was: [number, number, number] = [start[0] + ux * m, y, start[1] + uz * m];
      while (m < end - 1e-9) {
        m = Math.min(end, m + speed / clock.tickHz);
        const now: [number, number, number] = [start[0] + ux * m, y, start[1] + uz * m];
        pushWith(w.things, was, now, null, clock.tickHz);
        w.step();
        read();
        was = now;
      }
      let ticks = 0;
      for (; ticks < 900; ticks++) {
        w.step();
        read();
        if (w.things.list.every((t) => t.asleep || t.heldBy !== null || t.where !== "table")) break;
      }
      expect(ticks, `${label}: at rest within 900 ticks of the stroke's end`).toBeLessThan(900);
      strokes++;
      for (const pair of inAStandingOne(w.things)) inside.push(`${label}: ${pair}`);
      // Neither is pushed (the lead's B357): every standing thing over the place where it stood. (One that a
      // stack came to lie under stands on the stack, higher by what lies under it: counted, and carried by name
      // with the stack's way through the outline until B1506, 3.)
      for (const t of standing) {
        const was = stoodAt.get(t.id)!;
        const along = Math.hypot(t.p[0] - was[0]!, t.p[2] - was[2]!) * 1000;
        const up = (t.p[1] - was[1]!) * 1000;
        if (along > 1e-6) shoved.push(`${label}: ${t.id} ${along.toFixed(3)} mm along the table`);
        if (Math.abs(up) > 1e-6) raised.push(`${label}: ${t.id} ${up.toFixed(2)} mm up`);
      }
      const moved = w.things.list.filter((t) => t.kind === "stack" && t.where === "table" && Math.hypot(t.p[0] - was0.get(t.id)![0], t.p[2] - was0.get(t.id)![1]) > 1e-4);
      const nearestMm = moved.length ? Math.min(...moved.map((t) => gapToBottle(t) * 1000)) : NaN;
      const crossed = moved.filter((t) => isPastLineOf(t.owner as SeatName ?? "You", [t.p[0], t.p[2]]) !== sideWas.get(t.id)).length;
      most = Math.max(most, deepest);
      if (inTicks > 0) slidOut++;
      rows.push(`${label}: ${moved.length} stacks moved; ${inTicks} stack-ticks inside the bottle's outline on the way, deepest ${(deepest * 1000).toFixed(2)} mm; at rest the nearest of them ${Number.isNaN(nearestMm) ? "none" : nearestMm.toFixed(2) + " mm"} from the bottle's outline, ${crossed} on the other side of their line than before; rest ${ticks} ticks after the stroke's end`);
    }
    console.log(`MEASURED ${strokes} strokes at the whiskey bottle: ${inside.length} flat things at rest inside a standing thing's outline and not on it${inside.length ? " (" + inside.join("; ") + ")" : ""}; ${shoved.length} standing things moved along the table; ${raised.length} standing things stand higher than before, on stacks that came to lie under them${raised.length ? " (" + raised.join("; ") + ")" : ""}; ${slidOut} strokes brought a stack inside the bottle's outline on the way (deepest ${(most * 1000).toFixed(2)} mm, under the pushing hand: NOT MET by name until B1506, 3):\n${rows.join("\n")}`);
    expect(strokes).toBe(SEEDS.length * SPEEDS.length);
    expect(slidOut, "strokes that brought a stack inside the bottle's outline on the way").toBe(0);
    expect(raised, "standing things that stand higher than before").toEqual([]);
    expect(inside, "flat things at rest inside a standing thing's outline and not on it").toEqual([]);
    expect(shoved, "standing things moved along the table").toEqual([]);
  });

  // (c) Whole nights of the engine, the player's hands played for him, read on every tick. A thing lies on a
  // card when its outline is over the card's and its underside is within 0.1 mm of the card's top, or lower.
  // A stack of the pot's pile that lies on other stacks, 6 mm and more over the felt, with its outline over
  // a card's edge, does not lie on the card; those are counted and printed with the lowest of them.
  for (const seed of SEEDS) {
    it(`night.first, seed ${seed}: on no tick of the night does a thing lie at rest on the ranking card or the house card, or under either`, () => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      const cards = CARDS.map((id) => thingById(world.things, id)!);
      const at = cards.map(() => "");
      const polys = cards.map((c) => footprintOf(c));
      let moved = 0;
      let ticks = 0;
      let passing = 0;
      let above = 0;
      let lowestMm = Infinity;
      // The share of each card's face hidden under those (the lead's B1480, 4), read when what lies over it changes.
      const hiddenKey = cards.map(() => "");
      const hiddenNow = cards.map(() => 0);
      const hiddenMost = cards.map(() => 0);
      const hiddenTicks = cards.map(() => 0);
      const atRest = new Set<string>();
      const read = new Map<string, { epoch: number; x: number; y: number; z: number; above: number[] }>();
      let epoch = 0;
      for (; ticks < 400000 && !world.game.over; ticks++) {
        night.engine.step(1);
        cards.forEach((card, k) => {
          const now = JSON.stringify([card.p, card.q]);
          if (now === at[k]) return;
          if (at[k] !== "") moved++;
          at[k] = now;
          polys[k] = footprintOf(card);
          epoch++;
        });
        const cardsStill = cards.every((c) => c.asleep && c.where === "table" && c.heldBy === null);
        if (!cardsStill) epoch++;
        const overNow: Thing[][] = cards.map(() => []);
        for (const t of world.things.list) {
          if (t.where !== "table" || t.heldBy !== null || !hasKind(t.kind)) continue;
          // A thing that sleeps where it slept a tick ago, beside cards that have not moved, reads as it read then.
          const still = t.asleep && cardsStill;
          const kept = still ? read.get(t.id) : undefined;
          if (kept && kept.epoch === epoch && kept.x === t.p[0] && kept.y === t.p[1] && kept.z === t.p[2]) {
            for (const k of kept.above) {
              above++;
              overNow[k]!.push(t);
            }
            continue;
          }
          const mine: number[] = [];
          if (still) read.set(t.id, { epoch, x: t.p[0], y: t.p[1], z: t.p[2], above: mine });
          else read.delete(t.id);
          cards.forEach((card, k) => {
            if (t === card || card.where !== "table" || card.heldBy !== null) return;
            if (Math.abs(t.p[0] - card.p[0]) > 0.3 || Math.abs(t.p[2] - card.p[2]) > 0.3) return;
            if (gapBetween(footprintOf(t), polys[k]!) !== 0) return;
            const under = t.p[1] - halfOf(t);
            if (!t.asleep || !card.asleep) passing++;
            else if (under <= card.p[1] + halfOf(card) + 1e-4) read.delete(t.id), atRest.add(`${t.id} at tick ${ticks}, its underside ${((under - TABLE.feltY) * 1000).toFixed(2)} mm over the felt, over ${card.id}`);
            else {
              above++;
              lowestMm = Math.min(lowestMm, (under - TABLE.feltY) * 1000);
              overNow[k]!.push(t);
              mine.push(k);
            }
          });
        }
        cards.forEach((_, k) => {
          const key = overNow[k]!.length === 0 ? "" : at[k] + overNow[k]!.map((t) => `${t.id}:${t.p[0].toFixed(5)},${t.p[2].toFixed(5)}`).join("|");
          if (key !== hiddenKey[k]) {
            hiddenKey[k] = key;
            hiddenNow[k] = key === "" ? 0 : shareHidden(polys[k]! as Flat[], overNow[k]!.map((t) => footprintOf(t) as Flat[]));
            hiddenMost[k] = Math.max(hiddenMost[k]!, hiddenNow[k]!);
          }
          if (hiddenNow[k]! > 0) hiddenTicks[k]!++;
        });
      }
      expect(world.game.over, `night ${seed} ends`).toBe(true);
      expect([...atRest].slice(0, 5), `night ${seed}: things at rest on a card or under it (${atRest.size} thing-ticks)`).toEqual([]);
      if (above > 0) expect(lowestMm, `night ${seed}: the lowest underside of a thing at rest on other things with its outline over a card's, mm over the felt`).toBeGreaterThanOrEqual(6 - 1e-3);
      console.log(`MEASURED night.first, seed ${seed}: ${ticks} ticks; 0 thing-ticks of a thing at rest on the ranking card or the house card, or under either; ${passing} thing-ticks of a thing on the table and not at rest with its outline over a card's; ${above} thing-ticks of a thing at rest on other things with its outline over a card's${above > 0 ? `, the lowest underside ${lowestMm.toFixed(2)} mm over the felt` : ""}; the share of a card's face hidden under those: ${CARDS.map((id, k) => `${id} ${(hiddenMost[k]! * 100).toFixed(1)}% at the most, over ${hiddenTicks[k]} ticks`).join("; ")}; the cards moved on ${moved} ticks`);
    }, 120000);
  }
});
