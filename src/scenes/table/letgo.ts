// WHAT THE PLAYER LETS GO IN THE AIR (the lead's B1295, 3, Dec 5, 2026): the carried things with no way of
// their own: the roll, the keys, the house card, the ranking card and the player's own glass.
//
// (ii) LET GO IN THE AIR. "the roll, the keys and the two cards fall and slide by the table's physics as
// today, but the speed they take from the hand is capped so that none leaves the felt; the glass is never
// dropped: it goes down upright to the felt under the hand, or, where a standing thing or a card lies within
// its foot and 10 mm, slides on the felt to the nearest free place, passing no standing thing (B357)."
// (iii) WHERE IT COMES TO REST. "a thing that lies at rest on the cards' rows, on the pot's place or inside
// another thing's place by the 10 mm rule of places.json goes on to its home: the two cards by the home way
// of cards.ts, the roll, the keys and the glass by a slide on the felt that passes no standing thing."
//
// How it is done here:
//   - The cap. On the tick it is let go the thing is stepped alone, on a copy, with the hand's speed (never
//     more than SIM.letGoSpeed), then with smaller shares of it (LET_GO.shares), to where it lies. The first
//     share whose whole way keeps its middle over the table (the felt, or the rail, from which it slips onto
//     the felt as before), comes no nearer a standing thing than LET_GO.standClearM, for a card comes down on
//     no lying thing, and ends with the whole of it on the felt, is the speed it leaves with. With none (it is
//     let go over a standing thing or beyond the table) it is not dropped: it goes to its home on a computed
//     way, over what stands between and round a man's solid (things.ts, MEN_SOLIDS).
//   - The glass is stood upright on the tick it is let go (its middle does not move) and goes down a computed
//     way; it is never a free thing on the way.
//   - A thing so let go carries `data.letGo` until it lies where it may stay. While it carries it the solver
//     moves it no faster than SIM.letGoSpeed (things.ts), and on the tick it lies `stepLetGoRest` looks at
//     where: at its home, or wholly on the felt and LANDING.clearM clear of every thing, of the pot's disc
//     and of the twenty card places, it stays; else it lies there LET_GO.restTicks ticks and then goes on.
//   - ITS HOME TAKEN (a thing the hand shoved stands on it): it goes to the free place nearest its home, no
//     farther from its home than LET_GO.nearHomeM; with none that near, to the free place nearest where it
//     is, no farther than that from where it is and no farther from its home than it is; with none of either
//     it falls where it was let go, as before this file, and is left where it lies.
//   - NOT SENT HOME: the roll and the keys at rest past the player's line (money.ts, isPastLineOf). They are
//     his bet and his stake: the hands' reader reads them where they lie (src/hands/moves.ts) and the game
//     takes them from there.
//   - REFUSED, THEY GO HOME (the lead's B1370, 1, Dec 6, 2026: "When the game does not take the thing as a bet
//     (not his turn, or a thing that cannot be bet then), it goes home by the slide once game.commitSeconds
//     have passed"): the reader tells the game of them when they have lain game.commitSeconds, the game says
//     `move_refused`, and the table (index.ts, show) calls `sendRefusedHome`: the roll or the keys lying past
//     his line becomes a let-go thing that may not stay there, and `stepLetGoRest` sends it home by the slide
//     it sends every other let-go thing by. Refused as "too_few" the roll stays: the game counts it there
//     and his turn is not over (src/game/events.ts).
//
// Everything is plain data on the thing (`data.go*`, the keys of cards.ts GO_WAY_KEYS) and a plain function of
// the list: the same let-go twice goes the same way.
import type { ClockNumbers } from "../../core/tick";
import type { Quat, Thing, ThingsSlice, Vec3 } from "../../core/world";
import { clockNumbers } from "../../core/config";
import { CRATE, LINE, MAN_HOLD, REST_CLEAR_M, SEATS, SIDE_TABLE, TABLE, type Flat } from "./layout";
import { type Kind, hasKind, kindOf, qLying, qTurn, qUnit, yawOf } from "./kinds";
import { FLOOR, LANDING, blockersOf, depthBetween, footprintInto, footprintOf, gapBetween, keptFoot, keptOutlineOf, type Blocker, type KeptFoot } from "./landing";
import { type HeadsSaid, MEN_SOLIDS, OFF_THE_CARD, PILE_TALLY, SIM, aheadBegins, aheadEnds, stepAloneInAir, topsBegin, clampVelocity, clearOfCard, deepInCard, depthInCard, footprintHolds, gapToCard, groundAt, groundYAt, halfOf, headTopOnLeg, isFlat, isLow, layAt, letFly, pileAt, pileUnder, radiusOf, standsYet, stepAlone, wake } from "./things";
import { GO_WAY_KEYS, HOME_WAY, startHomeWay } from "./cards";
import { freePotPlace, isPastLineOf } from "./money";
import { unstampMove } from "./handsteps";
import { glassLift, type GlassArms } from "../../hands/glass-arms";
import { hyp2, hyp3 } from "./hyp";
import { rollTossedAt } from "./rolltoss";
import { railFreeNear } from "./putplace";

export const LET_GO = {
  /** The shares of the hand's speed tried, in order: the first that keeps the thing on the felt and off every standing thing is taken. */
  shares: [1, 0.7, 0.45, 0.25, 0.1, 0] as readonly number[],
  /** A thing that does not lie within this many ticks of its let-go, stepped alone, is not let fly at that speed. */
  mostTicks: 300,
  /** The least gap, seen from above, a let-go thing keeps from a standing thing on any way of this file. */
  standClearM: 0.002,
  /** The gap a routed slide keeps where it can (the grid's steps cut corners by a little). */
  routeClearM: 0.006,
  /** The grid free places and routes are looked for on. */
  gridM: 0.01,
  /** The whole outline lies this far inside the felt's edge. */
  edgeM: 0.001,
  /** How far over the top of what stands between a thing is carried. */
  liftClearM: 0.01,
  /** A flat thing whose top is this far over the felt, or more, is gone round by a slide and not ridden over (a pile of stacks). */
  pileM: 0.004,
  /** A sliding thing comes down off what it lay on by this much a tick at the most. */
  downStepM: 0.03,
  /** Ways are tested at points this far apart. */
  sampleM: 0.005,
  /** A thing that has gone on this many times and still does not lie free is left where it lies. */
  tries: 3,
  /** A thing that has come to lie where it may not stay lies there this many ticks before it goes on: it is seen to come to rest. */
  restTicks: 6,
  /** A way's end that can reach fewer cells of the grid than this, the start's not among them, is shut in: no way over the felt (slideWay). */
  shutInCells: 200,
  /**
   * A thing's own home is free when nothing lies or stands this near it. (Less than REST_CLEAR_M: the night's
   * own layout lays the keys nearer the player's money than that.)
   */
  homeClearM: 0.0005,
  /**
   * A lying thing (money, a card) may reach this far into a thing's own home and the home is still free: the
   * night's own layout lays the keys' place over the edge of Vince's money (MEASURED Dec 5, 2026: at a night's
   * start the keys' outline and two of his stacks' have no gap).
   */
  homeLapM: 0.01,
  /** A way through the air comes no nearer a man's solid than this. */
  manClearM: 0.02,
  /**
   * With its home taken a thing goes to the free place nearest its home, and no farther from its home than
   * this: the five things' homes are all at the player's side, and a place this near one is within his reach.
   * With no free place that near it goes to the free place nearest where it is, no farther than this from
   * where it is (where his hand was) and no farther from its home than it is. With none of either it falls
   * where it was let go, as before letgo.ts, and is left where it lies.
   * (MEASURED Dec 6, 2026, on tests/hands.playthrough.test.ts as the heads' branch 5a4a6001 has it: the player's
   * glass, shoved by his hand, stood on the house card's home, and the house card, let go 29 mm over its home,
   * went to the nearest free place of all, (0.16, -0.25), 0.55 m off at Sal's side.)
   */
  nearHomeM: 0.25,
  /** Within this far of where a slide starts and of where it ends it may pass as near a thing as that end lies to it. */
  nearM: 0.03,
} as const;

/**
 * How often a fall was played ahead (the lead's B1908 (2), Dec 6, 2026: "0 calls of restOf fall inside any
 * tick"): `falls` by the let-go's own rule inside a tick (whyNoFall, one for each share of the hand's speed
 * tried), `rests` by restOfLetGo (ahead.ts), which is asked from outside. A count for whoever measures; the
 * table reads neither.
 *
 * `ticks`: the ticks those falls played ahead (stepAlone or stepAloneInAir, one a tick). `walks` and `things`: how often the
 * pile's rule walked a list inside those ticks, and how many things the lists walked held (things.ts,
 * PILE_TALLY; the lead's B3211 (3), Dec 7, 2026). `edgeWalks` and `edgeThings`: the same of the walk a falling
 * piece makes for a standing thing's edge to come down on. `sameAsks` and `sameLooks`: how often the pile's
 * rule was asked at the very place it was last asked at, and how often of those it looked through the things again.
 * `talls` and `gaps`: in the fall's own rule, read before every tick played ahead (whyNoFall, `clear`), how often
 * the height of the thing as it is turned was worked out, and how often a standing thing's outline was asked
 * for its gap to the thing's middle (the lead's B3211 (3)). `reaches`: in that rule, how often the thing's reach
 * (the farthest of its outline's corners from its middle) was worked out (the lead's B3282 (1)).
 * `engine`: how many of `ticks` the engine stepped (things.ts, stepAlone; the lead's B3331 (2), Dec 8, 2026);
 * the others are the thing's own sums in the air (stepAloneInAir).
 */
export const AHEAD_TALLY = { falls: 0, rests: 0, ticks: 0, engine: 0, walks: 0, things: 0, edgeWalks: 0, edgeThings: 0, sameAsks: 0, sameLooks: 0, talls: 0, gaps: 0, reaches: 0 };
/**
 * A TRIAL, OFF (the lead's B3150 (4), Dec 7, 2026: "a trial that spreads those falls over the ticks that
 * follow"). With `spread` on, a let-go plays one fall ahead in a tick and no more: the first share's on the
 * tick the hand lets go; if that fall is not let, the thing stays where it was let go, still, and the next
 * share's fall is played on the next tick, and so on (stepLetGoRest), until a fall is let or the last is
 * refused and it goes home. At the most LET_GO.shares.length - 1 ticks more. Off, the night is as it was.
 */
export const LET_GO_TRIAL = { spread: false };
/**
 * THE IN-AIR STRETCH OF A FALL PLAYED AHEAD (the lead's B3331 (2), Dec 8, 2026: "(no engine tick until the first
 * touch) and the refusal checks run on those points"). A tick played ahead on which the thing can meet nothing
 * is stepped by its own sums alone (things.ts, stepAloneInAir: the engine's sums in the engine's order, so the
 * same to the last bit); the fall's own rule (`clear`) is asked before every tick as before. ON in the game; a
 * row turns it off to read the same falls by the engine's tick.
 */
export const AHEAD_IN_AIR = { on: true };

const KINDS_LET_GO: ReadonlySet<string> = new Set(["roll", "keys", "house_card", "ranking_card", "glass"]);
/** The things of B1295 (3): the roll, the keys, the two cards of words, and the player's own glass. */
/**
 * A glass let go this fast or faster is thrown, metres a second (B8064). The speed is the hand's mean over its
 * last HAND.throwTicks ticks. The lead's bar of let-goes (tests/table.letgo) reads a hand at 2.6 m/s as a
 * let-go, and that stands; the scripted hand's toss is 1.15 to 1.3 m/s.
 */
export const GLASS_THROW = { mps: 3 } as const;
export const isLetGoThing = (t: Thing): boolean => Boolean(t && KINDS_LET_GO.has(t.kind) && (t.kind !== "glass" || t.owner === "You"));

export type Home = { at: Flat; q: Quat } | null;

// ---- what stands on the table ----
interface Standing { id: string; x: number; z: number; r: number; top: number; poly: Flat[]; /** A pile of flat things (standingOf with `piles`). */ flat?: boolean }
const reachOf = (t: Thing): number => {
  let r = 0;
  for (const p of footprintOf(t)) r = Math.max(r, hyp2(p[0] - t.p[0], p[1] - t.p[2]));
  return r;
};
/** Half of how tall a thing is as it is turned now. */
const halfTallOf = (t: Thing): number => {
  const size = kindOf(t.kind).size;
  if (t.data?.tip === true) return halfOf(t);
  const q = qUnit(t.q);
  return (Math.abs(qTurn(q, [1, 0, 0])[1]) * size[0] + Math.abs(qTurn(q, [0, 1, 0])[1]) * size[1] + Math.abs(qTurn(q, [0, 0, 1])[1]) * size[2]) / 2;
};
/**
 * Every thing that stands on the table but `t`: the things that are not flat. With `piles`, the flat things
 * whose top is LET_GO.pileM over the top under them too (a slide goes round a pile of stacks), but those `t`
 * lies on now.
 */
const standingOf = (list: readonly Thing[], t: Thing, piles = false): Standing[] => {
  const out: Standing[] = [];
  for (const g of list) {
    if (!g || g === t || g.id === t.id || !hasKind(g.kind)) continue;
    // On no way; but a thing Sal has touched to take off stands until he lifts it (things.ts, standsYet; B1428, 2 e).
    if (!standsYet(g)) continue;
    if (hyp2(g.p[0], g.p[2]) > TABLE.radius + 0.2) continue;
    const top = g.p[1] + halfOf(g);
    if (isFlat(g)) {
      if (!piles || top - groundAt(g.p[0], g.p[2]).y < LET_GO.pileM) continue;
      if (t.p[1] - halfOf(t) >= top - 1e-4 && gapBetween(keptOutlineOf(g).b.poly, [[t.p[0], t.p[2]], [t.p[0] + 1e-6, t.p[2]], [t.p[0], t.p[2] + 1e-6]]) === 0) continue;
    }
    // Its outline is asked once, and of the kept ones (landing.ts, keptOutlines: footprintOf's own, kept while
    // the thing has not moved or turned; nothing here writes to it): its reach is the farthest of that
    // outline's corners from its middle (reachOf).
    const poly = keptOutlineOf(g).b.poly;
    let r = 0;
    for (const p of poly) r = Math.max(r, hyp2(p[0] - g.p[0], p[1] - g.p[2]));
    out.push({ id: g.id, x: g.p[0], z: g.p[2], r, top, poly, flat: isFlat(g) });
  }
  return out;
};
/** Counted for the rows: the times a standing thing's outline was asked for its gap to a point (clearanceAt, clearOfOne). */
let outlineGaps = 0;
/** The least gap, seen from above, from a circle of radius `r` at (x, z) to the outlines of the standing things whose tops are over `under`. */
const clearanceAt = (st: readonly Standing[], x: number, z: number, r: number, under = -Infinity): number => {
  let least = Infinity;
  for (const g of st) {
    if (under >= g.top - 1e-6) continue;
    // Never nearer than its circle says: the outline is asked only where the circle could tell.
    if (hyp2(x - g.x, z - g.z) - g.r - r >= least) continue;
    outlineGaps++;
    const d = gapBetween(g.poly, [[x, z], [x + 1e-7, z], [x, z + 1e-7]]) - r;
    if (d < least) least = d;
  }
  return least;
};
/** The way, seen from above, from the point (x, z) to an outline; 0 inside it. Nothing is made for it. */
const pointGap = (poly: readonly Flat[], x: number, z: number): number => {
  const n = poly.length;
  let sign = 0;
  let within = true;
  let least = Infinity;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[i + 1 === n ? 0 : i + 1];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const px = x - a[0];
    const pz = z - a[1];
    const c = dx * pz - dz * px;
    if (c !== 0) {
      if (sign === 0) sign = c > 0 ? 1 : -1;
      else if ((c > 0 ? 1 : -1) !== sign) within = false;
    }
    const len2 = dx * dx + dz * dz;
    const u = len2 > 0 ? Math.max(0, Math.min(1, (px * dx + pz * dz) / len2)) : 0;
    const ex = px - dx * u;
    const ez = pz - dz * u;
    const d2 = ex * ex + ez * ez;
    if (d2 < least) least = d2;
  }
  return within ? 0 : Math.sqrt(least);
};
/**
 * What the askings of a way have asked since a reader last set it to 0 (tests/table.slideback): the points held
 * against what stands (a cell of the grid, a sample of a leg), and how many standing things those points were
 * held against in all (a point asked before the squares are sorted counts every thing that stands). Two
 * numbers that nothing in the game reads.
 */
export const WAY_TALLY = { points: 0, held: 0 };
/** How far pointGap may lie from clearanceAt's own reading of a point (a corner of 1e-7 m), metres, with room. */
const POINT_GAP_SLACK_M = 1e-6;
/**
 * True when clearanceAt(st, x, z, r, under) >= need: the same answer on every asking, with less asked for it
 * (the lead's B1972 (4): the refused keys' way home took 93 to 117 ms on one tick, 35,307 outline gaps asked
 * of 3,679 cells). A thing whose circle says it is clear by `need` is not asked for its outline; one whose
 * outline is nearer or farther than `need` by more than POINT_GAP_SLACK_M is answered by the point's own way to
 * it; within that of `need`, clearanceAt's own reading (gapBetween) says.
 */
const clearBy = (st: readonly Standing[], x: number, z: number, r: number, need: number, under = -Infinity): boolean => {
  for (const g of st) if (!clearOfOne(g, x, z, r, need, under)) return false;
  return true;
};
/** clearBy's reading of one standing thing: true when it leaves the circle at (x, z) clear by `need`. */
const clearOfOne = (g: Standing, x: number, z: number, r: number, need: number, under: number): boolean => {
  if (under >= g.top - 1e-6) return true;
  const lim = g.r + r + need + 1e-9;
  const dx = x - g.x;
  const dz = z - g.z;
  if (lim <= 0 || dx * dx + dz * dz >= lim * lim) return true;
  const d = pointGap(g.poly, x, z) - r;
  if (d >= need + POINT_GAP_SLACK_M) return true;
  if (d < need - POINT_GAP_SLACK_M) return false;
  outlineGaps++;
  return !(gapBetween(g.poly, [[x, z], [x + 1e-7, z], [x, z + 1e-7]]) - r < need);
};

// ---- the felt in squares: what one asking of a way holds a point against (the lead's B2029, 4) ----
// MEASURED on b6586141 by phase: 52 of 242 askings of a way over 2.0 ms, the worst 30.80 ms; each cell of the
// grid and each sample of a leg was held against the circle of every standing thing (92 to 113 of them on a
// full table). Once an asking (one that goes on past SQ_AFTER points), the standing things are sorted into
// squares of the felt: a thing goes into every square that the box round its circle touches (the circle: its
// reach, the asker's radius, the widest margin a way asks, and room); a point is then held, by clearOfOne and
// so with clearBy's own answer, only against the things of its square. A thing that is in no list of a
// point's square is one whose circle clearOfOne would have passed over. The lists are numbers kept from
// asking to asking; nothing is made for them once they are as long as the fullest table needs.
/** The side of a square, metres. */
const SQ_M = 0.05;
/** The squares reach this far from the middle each way; a point or a thing past it counts to the outermost square. */
const SQ_HALF_M = TABLE.feltRadius;
const SQ_WIDE = Math.ceil((2 * SQ_HALF_M) / SQ_M);
/** How many points an asking holds against every thing that stands, after its straight way, before it sorts what stands into the squares. */
const SQ_AFTER = 160;
/** The widest margin a way asks of a point (a cell: LET_GO.routeClearM; a sample of a leg: LET_GO.standClearM at most), metres. */
const SQ_NEED_M = Math.max(LET_GO.routeClearM, LET_GO.standClearM);
/** Where each square's list begins in SQ_LIST (one more than there are squares: the last is the end). */
const SQ_START = new Int32Array(SQ_WIDE * SQ_WIDE + 1);
const SQ_AT = new Int32Array(SQ_WIDE * SQ_WIDE);
/** The lists, square after square: the places in `st` of the things a point of the square is held against. */
let SQ_LIST = new Int32Array(4096);
const sqOf = (v: number): number => {
  const i = Math.floor((v + SQ_HALF_M) / SQ_M);
  return i >= SQ_WIDE ? SQ_WIDE - 1 : i > 0 ? i : 0;
};
/** Sorts `st` into the squares, for a circle of radius `r` asked for no more than SQ_NEED_M. */
const sortIntoSquares = (st: readonly Standing[], r: number): void => {
  SQ_START.fill(0);
  // First how many go into each square, then where each list begins, then the things, in the order of `st`.
  for (let pass = 0; pass < 2; pass++) {
    for (let k = 0; k < st.length; k++) {
      const g = st[k];
      // A point is barred by `g` only within g.r + r + need + 1e-9 of its middle (clearOfOne); with room.
      const lim = g.r + r + SQ_NEED_M + 1e-6;
      if (lim <= 0) continue;
      // (A thing whose place or reach is not a number is in no square by this sum: it goes into every one.)
      const lost = lim !== lim || g.x !== g.x || g.z !== g.z;
      const ix0 = lost ? 0 : sqOf(g.x - lim);
      const ix1 = lost ? SQ_WIDE - 1 : sqOf(g.x + lim);
      const iz0 = lost ? 0 : sqOf(g.z - lim);
      const iz1 = lost ? SQ_WIDE - 1 : sqOf(g.z + lim);
      for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
        const q = ix * SQ_WIDE + iz;
        if (pass === 0) SQ_START[q + 1]++;
        else SQ_LIST[SQ_AT[q]++] = k;
      }
    }
    if (pass === 1) break;
    for (let q = 0; q < SQ_WIDE * SQ_WIDE; q++) {
      SQ_START[q + 1] += SQ_START[q];
      SQ_AT[q] = SQ_START[q];
    }
    const all = SQ_START[SQ_WIDE * SQ_WIDE];
    if (all > SQ_LIST.length) SQ_LIST = new Int32Array(Math.max(all, 2 * SQ_LIST.length));
  }
};
// ---- what the search for a way keeps of the grid's cells, from asking to asking ----
// Rows of numbers as long as the grid has cells, made once: an asking made its own before (five rows, 240 KB),
// and a made thing for every cell it put on its heap.
/** The grid reaches this many cells from the middle each way. */
const WAY_HALF = Math.ceil(TABLE.feltRadius / LET_GO.gridM);
const WAY_WIDE = 2 * WAY_HALF + 1;
/** What is known of each cell: 0 not asked yet, 1 it may be passed, 2 it may not. */
const WAY_OPEN = new Uint8Array(WAY_WIDE * WAY_WIDE);
/** The cells the end's flood has come to. */
const WAY_SEEN = new Uint8Array(WAY_WIDE * WAY_WIDE);
const WAY_LINE = new Int32Array(WAY_WIDE * WAY_WIDE);
/** The way so far to each cell, the cell it was come to from, and its straight way left to the end's cell (not a number: not asked yet). */
const WAY_COST = new Float64Array(WAY_WIDE * WAY_WIDE);
const WAY_CAME = new Int32Array(WAY_WIDE * WAY_WIDE);
const WAY_LEFT = new Float64Array(WAY_WIDE * WAY_WIDE);
/** How far each cell's middle lies from the table's: Math.hypot of its two places, as the search asked it of each cell. */
const WAY_FAR = new Float64Array(WAY_WIDE * WAY_WIDE);
for (let ix = -WAY_HALF; ix <= WAY_HALF; ix++) for (let iz = -WAY_HALF; iz <= WAY_HALF; iz++) WAY_FAR[(ix + WAY_HALF) * WAY_WIDE + (iz + WAY_HALF)] = hyp2(ix * LET_GO.gridM, iz * LET_GO.gridM);
/** A step's length in cells, to each of the nine neighbours: Math.hypot of the step, as the search asked it at every step. */
const WAY_STEP = new Float64Array(9);
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) WAY_STEP[(dx + 1) * 3 + dz + 1] = hyp2(dx, dz);
/** The heap: f and the cell, side by side. They grow when a search needs more and are kept. */
let WAY_HEAP_F = new Float64Array(4096);
let WAY_HEAP_ID = new Int32Array(4096);
/** How far each cell of the 13 by 13 block round an end lies from the end; -1 once it has been asked. */
const NEAR_FAR = new Float64Array(169);
/**
 * clearBy(st, x, z, r, need) for a point of a way, after sortIntoSquares(st, r): the same answer, the point
 * held only against the things of its square. A margin wider than the squares were sorted for, or a point
 * that is not a number and so is in no square, is asked of every thing, as before.
 */
const clearBySquares = (st: readonly Standing[], x: number, z: number, r: number, need: number): boolean => {
  if (!(need <= SQ_NEED_M) || x !== x || z !== z) return clearBy(st, x, z, r, need);
  WAY_TALLY.points++;
  const q = sqOf(x) * SQ_WIDE + sqOf(z);
  const end = SQ_START[q + 1];
  for (let i = SQ_START[q]; i < end; i++) {
    WAY_TALLY.held++;
    if (!clearOfOne(st[SQ_LIST[i]], x, z, r, need, -Infinity)) return false;
  }
  return true;
};
const supportY = (list: readonly Thing[], t: Thing, x: number, z: number): number => groundAt(x, z).y + Math.min(pileAt(list, t, x, z), 1);
const onFelt = (x: number, z: number, r: number): boolean => hyp2(x, z) + r <= TABLE.feltRadius - LET_GO.edgeM;

// ---- the cap: the speed it may leave the hand with ----
const dropAs = (t: Thing, v: Vec3, w: Vec3) => {
  // A tall thing let go on its side stays on its side (queries.ts, dropFree).
  if (kindOf(t.kind).tips && qTurn(t.q, [0, 1, 0])[1] < 0.5) t.data.tip = true;
  letFly(t, v, w);
};
/**
 * True when the thing, let go with this speed and stepped alone, comes to lie on the felt, its middle was over
 * the table all the way (the felt, or the rail, from which it slips onto the felt as before) and it was off
 * every standing thing all the way.
 * Said by name (the lead's B1865, 2, Dec 6, 2026: "the let-go's result carries the name of the rule that sends a
 * thing home"): null when it flies clear, else the rule that does not let it fall with this speed.
 */
const whyNoFall = (things: ThingsSlice, t: Thing, v: Vec3, w: Vec3, st: readonly Standing[], clock: ClockNumbers): string | null => {
  AHEAD_TALLY.falls++;
  const copy: Thing = { ...t, p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]], v: [0, 0, 0], w: [0, 0, 0], data: { ...t.data }, heldBy: null };
  dropAs(copy, v, w);
  const list = things.list.map((g) => (g === t ? copy : g));
  // A flat thing (a card of words) holds up what lies over it (things.ts, pileUnder: by its lying outline,
  // however it is turned): one that came down among lying things, or slid in under one, would lift it. So its
  // flight comes over no lying thing's outline while it is lower than that thing's top, taken both as it is
  // turned and as it will lie; and it keeps off the standing things by the wider of the two.
  const flat = isFlat(t);
  const lying = flat
    ? things.list.filter((g) => g && g !== t && hasKind(g.kind) && isFlat(g) && standsYet(g)).map((g) => ({ r: reachOf(g), g, poly: footprintOf(g), top: g.p[1] + halfOf(g) }))
    : [];
  const laid = (): Thing => ghostAt(copy, [copy.p[0], copy.p[2]], qLying(yawOf(copy.q)));
  const mm = `${LET_GO.standClearM * 1000} mm`;
  const tallQ: [number, number, number, number] = [NaN, NaN, NaN, NaN];
  let tallOnSide = false;
  let tall = 0;
  let reach = 0;
  const clear = (atRest = false): string | null => {
    // How tall it is as it is turned: halfTallOf reads its kind, its turn and whether it lies on its side, and
    // nothing else. Worked out when one of those is new; else the number of the tick before, which is the same.
    // Its reach with it (the lead's B3282 (1)): the farthest of its outline's corners from its middle, and for
    // a flat thing the wider of that and the same as it will lie. The outline of a thing that has not turned
    // is the same outline at another place, so the reach kept is the reach worked out again but for the last
    // bit of the sum (each corner is the middle and a part added, and the middle is taken off again). MEASURED
    // on the 24 let-goes of the keys of tests/table.letgo.test.ts's row, read twice: of 3,806 askings 468 differ
    // from the reach worked out again, by 3.5e-17 m at the most; the 24 ends are the same.
    const cq = copy.q;
    const onSide = copy.data?.tip === true;
    if (!(cq[0] === tallQ[0] && cq[1] === tallQ[1] && cq[2] === tallQ[2] && cq[3] === tallQ[3] && onSide === tallOnSide)) {
      tallQ[0] = cq[0];
      tallQ[1] = cq[1];
      tallQ[2] = cq[2];
      tallQ[3] = cq[3];
      tallOnSide = onSide;
      AHEAD_TALLY.talls++;
      tall = halfTallOf(copy);
      AHEAD_TALLY.reaches++;
      reach = flat ? Math.max(reachOf(copy), reachOf(laid())) : reachOf(copy);
    }
    const r = reach;
    const under = copy.p[1] - tall;
    // At rest the whole of it lies on the felt: a round thing by its circle, a card by its own outline (the rail's slip leaves its far corners at the felt's edge).
    const whole = (): boolean => (flat ? footprintOf(copy).every((p) => hyp2(p[0], p[1]) <= TABLE.feltRadius + 1e-6) : onFelt(copy.p[0], copy.p[2], r));
    if (atRest ? !whole() : hyp2(copy.p[0], copy.p[2]) > TABLE.radius - LET_GO.edgeM) return atRest ? "it would not lie wholly on the felt" : "its middle would leave the table";
    let mine: Flat[][] | null = null;
    if (!flat) {
      // clearBy says whether clearanceAt's least gap is under the margin, the same answer on every asking, and
      // asks an outline only where the thing's circle cannot tell (clearanceAt asked the first standing thing's
      // outline on every tick, whatever its circle said).
      const gaps = outlineGaps;
      const near = !clearBy(st, copy.p[0], copy.p[2], r, LET_GO.standClearM, under);
      AHEAD_TALLY.gaps += outlineGaps - gaps;
      if (near) {
        // Which one: read only now that the fall is refused.
        let which = "";
        let least = Infinity;
        for (const g of st) {
          if (under >= g.top - 1e-6) continue;
          const d = gapBetween(g.poly, [[copy.p[0], copy.p[2]], [copy.p[0] + 1e-7, copy.p[2]], [copy.p[0], copy.p[2] + 1e-7]]) - r;
          if (d < least) { least = d; which = g.id; }
        }
        return `its circle would come within ${mm} of ${which}, which stands`;
      }
    } else {
      // A card is long: off the standing things by its own outline (as it is turned and as it will lie), not by its circle.
      for (const g of st) {
        if (under >= g.top - 1e-6 || hyp2(copy.p[0] - g.x, copy.p[2] - g.z) - g.r - r >= LET_GO.standClearM) continue;
        mine ??= [footprintOf(copy), footprintOf(laid())];
        if (gapBetween(mine[0], g.poly) < LET_GO.standClearM || gapBetween(mine[1], g.poly) < LET_GO.standClearM) return `its outline would come within ${mm} of ${g.id}, which stands`;
      }
    }
    for (const l of lying) {
      if (under >= l.top - 1e-6 || hyp2(copy.p[0] - l.g.p[0], copy.p[2] - l.g.p[2]) > r + l.r) continue;
      mine ??= [footprintOf(copy), footprintOf(laid())];
      if (gapBetween(mine[0], l.poly) <= 0 || gapBetween(mine[1], l.poly) <= 0) return `it would come down over ${l.g.id}, which lies`;
    }
    return null;
  };
  // Nothing but the copy moves from here to the end of the fall: the pile's rule reads the things near it (things.ts, aheadBegins).
  aheadBegins(list, copy);
  topsBegin(list, copy);
  try {
    for (let n = 0; n < LET_GO.mostTicks; n++) {
      const why = clear();
      if (why !== null) return why;
      const walks = PILE_TALLY.walks;
      const read = PILE_TALLY.things;
      const edgeWalks = PILE_TALLY.edgeWalks;
      const edgeRead = PILE_TALLY.edgeThings;
      const sameAsks = PILE_TALLY.sameAsks;
      const sameLooks = PILE_TALLY.sameLooks;
      // In the air and clear of every top, wall and man for the whole tick: its own sums, the engine's to the bit.
      if (AHEAD_IN_AIR.on && stepAloneInAir(copy, clock)) {
        AHEAD_TALLY.ticks++;
        continue;
      }
      AHEAD_TALLY.engine++;
      const lies = stepAlone(list, copy, clock);
      AHEAD_TALLY.sameAsks += PILE_TALLY.sameAsks - sameAsks;
      AHEAD_TALLY.sameLooks += PILE_TALLY.sameLooks - sameLooks;
      AHEAD_TALLY.ticks++;
      AHEAD_TALLY.walks += PILE_TALLY.walks - walks;
      AHEAD_TALLY.things += PILE_TALLY.things - read;
      AHEAD_TALLY.edgeWalks += PILE_TALLY.edgeWalks - edgeWalks;
      AHEAD_TALLY.edgeThings += PILE_TALLY.edgeThings - edgeRead;
      if (lies) return clear(true) ?? (copy.where === "table" ? null : "it would not come to lie on the table");
    }
    return `it would not lie within ${LET_GO.mostTicks} ticks`;
  } finally {
    aheadEnds();
  }
};

// ---- a computed way: a line of points, eased, by the thing's own count ----
/** A point of a way: where, and whether the leg that ends at it is a slide on the felt (its height is then read from what lies under it). */
type Pt = [number, number, number, 0 | 1];
const easeWay = (u: number): number => u * u * (3 - 2 * u);
const qBetween = (a: Quat, b: Quat, s: number): Quat => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = d < 0 ? -1 : 1;
  d = Math.min(1, Math.abs(d));
  const angle = Math.acos(d);
  const sin = Math.sin(angle);
  const wa = sin < 1e-6 ? 1 - s : Math.sin((1 - s) * angle) / sin;
  const wb = (sin < 1e-6 ? s : Math.sin(s * angle) / sin) * sign;
  return qUnit([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb, a[3] * wa + b[3] * wb]);
};
const legOf = (a: Pt, b: Pt): number => (b[3] === 1 ? hyp2(b[0] - a[0], b[2] - a[2]) : hyp3(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
const writePts = (pts: readonly Pt[]): string => pts.map((p) => p.join(",")).join(";");
const readPts = (text: unknown): Pt[] => {
  if (typeof text !== "string" || text === "") return [];
  const out: Pt[] = [];
  for (const part of text.split(";")) {
    const n = part.split(",").map(Number);
    if (n.length < 4 || !n.every(Number.isFinite)) return [];
    out.push([n[0], n[1], n[2], n[3] === 1 ? 1 : 0]);
  }
  return out;
};
const readLens = (text: unknown, pts: readonly Pt[]): number[] => {
  const n = typeof text === "string" && text !== "" ? text.split(",").map(Number) : [];
  if (n.length === pts.length - 1 && n.every((v) => Number.isFinite(v) && v >= 0)) return n;
  return pts.slice(1).map((p, i) => legOf(pts[i], p));
};
/**
 * The point `s` (0 to 1) of the way along it, the legs counted by `lens` (a leg's own length, or more where the
 * thing turns on it): the point, the leg it lies on (the number of the point that leg ends at) and how far along that leg.
 */
const alongWay = (pts: readonly Pt[], lens: readonly number[], s: number): { at: Pt; leg: number; u: number } => {
  let whole = 0;
  for (const l of lens) whole += l;
  const last = pts.length - 1;
  if (!(whole > 0) || s >= 1) return { at: pts[last], leg: last, u: 1 };
  let left = Math.max(0, s) * whole;
  for (let i = 1; i <= last; i++) {
    const leg = lens[i - 1];
    if (left <= leg || i === last) {
      const u = leg > 0 ? Math.min(1, left / leg) : 1;
      const a = pts[i - 1];
      const b = pts[i];
      return { at: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, b[3]], leg: i, u };
    }
    left -= leg;
  }
  return { at: pts[last], leg: last, u: 1 };
};
const turnBetween = (a: Quat, b: Quat): number => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;

/**
 * Puts a thing on a way through `pts` (the points after where it is now), to lie turned `endQ` at the last.
 * As many ticks as keep its fastest step under HOME_WAY.stepM and its fastest turn under HOME_WAY.turnDegrees
 * (the rule of the way home of cards.ts). It keeps a path's own numbers too, so that whoever asks where it
 * will stop (landing.ts) is told the way's end.
 */
const startGoWay = (things: ThingsSlice, t: Thing, pts: readonly Pt[], endQ: Quat, turnOn = -1): number => {
  unstampMove(t);
  const d = t.data;
  for (const key of ["homeN", "homeK", "homeQx", "homeQy", "homeQz", "homeQw", "homeTx", "homeTy", "homeTz", "homeTw"]) if (key in d) delete d[key];
  const fromQ = qUnit(t.q);
  const toQ = qUnit(endQ);
  const all: Pt[] = [[t.p[0], t.p[1], t.p[2], 0], ...pts];
  const turn = turnBetween(fromQ, toQ);
  const lens: number[] = [];
  for (let i = 1; i < all.length; i++) lens.push(legOf(all[i - 1], all[i]));
  // `turnOn` (the number of a point of `pts`, from 0): the whole turn is made on the leg that ends there, and
  // nowhere else; that leg counts as long as the turn asks, so the turn is no faster for a short leg.
  const leg = turn > 0.01 && turnOn >= 0 && turnOn < pts.length ? turnOn + 1 : -1;
  if (leg > 0) lens[leg - 1] = Math.max(lens[leg - 1], (turn / HOME_WAY.turnDegrees) * HOME_WAY.stepM);
  let far = 0;
  for (const l of lens) far += l;
  const ticks = Math.max(1, Math.ceil((1.5 * far) / HOME_WAY.stepM), leg > 0 ? 1 : Math.ceil((1.5 * turn) / HOME_WAY.turnDegrees));
  const end = all[all.length - 1];
  d.goN = Number.isFinite(ticks) ? ticks : 1;
  d.goK = 0;
  d.goPts = writePts(all);
  d.goLens = lens.join(",");
  d.goTurn = leg;
  [d.goQx, d.goQy, d.goQz, d.goQw] = fromQ;
  [d.goTx, d.goTy, d.goTz, d.goTw] = toQ;
  d.path = true;
  d.pathT0 = 0;
  d.pathFly = Number(d.goN);
  d.pathSlide = 0;
  d.fromX = t.p[0];
  d.fromY = t.p[1];
  d.fromZ = t.p[2];
  for (const key of ["waitX", "waitY", "waitZ"]) if (key in d) delete d[key];
  d.toX = end[0];
  d.toZ = end[2];
  d.landX = end[0];
  d.landZ = end[2];
  d.arc = 0;
  d.fromYaw = yawOf(fromQ);
  d.toYaw = yawOf(toQ);
  d.toFaceUp = qTurn(toQ, [0, 1, 0])[1] >= 0;
  d.turns = 0;
  d.pathThen = "";
  t.heldBy = null;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  t.where = "air";
  if ("leftTable" in d) delete d.leftTable;
  wake(t);
  return Number(d.goN);
};
const dropGoWay = (t: Thing) => {
  for (const key of GO_WAY_KEYS) if (key in t.data) delete t.data[key];
};

// A live card lost behind the chair cannot wait for a change of gaze.
// Give it the table's continuous way home, starting on the boards. Rise
// into the gap on the same side of the chair, cross the rail already
// face down, then settle into the row. No hand is credited with a pickup.
export function returnRearCard(things: ThingsSlice, t: Thing, at: Flat, q: Quat): void {
  const chair = FLOOR.chairBuilt;
  const x = t.p[0] < 0 ? (CRATE.x1 + chair.x0) / 2 : (SIDE_TABLE.x0 + chair.x1) / 2;
  const width = Math.hypot(...kindOf(t.kind).size);
  const high = TABLE.feltY + MAN_HOLD.aboveFeltM;
  const [u, v] = at;
  t.data.spot = "row";
  t.data.faceUp = false;
  const route: Pt[] = [
    [x, high, chair.z1 + width, 0],
    [x, high, TABLE.radius + width, 0],
    [u, high, v, 0],
    [u, supportY(things.list, t, u, v) + halfOf(t), v, 0],
  ];
  // Only cards already accepted for this same rear corridor compete for it.
  // A second floor sweep can add a top card while the lower ones still wait.
  const waiting = [{ card: t, route }];
  const spacing = Math.ceil(2 * width / HOME_WAY.stepM);
  let delay = 0;
  for (const peer of things.list) {
    const d = peer.data;
    if (peer === t || peer.kind !== "card" || peer.owner !== "You" || d.spot !== "row" ||
        !d.path || typeof d.goK !== "number" || typeof d.goPts !== "string") continue;
    const way = readPts(d.goPts).slice(-4);
    if (way.length !== 4 || way[0][0] !== x || way[0][2] !== route[0][2] ||
        way[1][0] !== x || way[1][2] !== route[1][2]) continue;
    if (d.goK > 0) delay = Math.max(delay, spacing - d.goK);
    else waiting.push({ card: peer, route: way });
  }
  if (waiting.length === 1 && !delay) {
    startGoWay(things, t, route, q, 0);
    return;
  }
  // Lift clear of a stack before turning, top first. Keep the original
  // elbow, rail, target and step limits. Never replan a moving card.
  waiting.sort((a, b) => b.card.p[1] - a.card.p[1] ||
    Math.abs(b.card.p[0]) - Math.abs(a.card.p[0]) || Number(a.card.data.slot) - Number(b.card.data.slot));
  for (const { card, route: tail } of waiting) {
    const [cx, cy, cz] = card.p;
    startGoWay(things, card, [[cx, cy + 2 * width, cz, 0], ...tail], q, 1);
    card.data.goTurn = 2;
    card.data.goK = -delay;
    card.data.pathFly = Number(card.data.goN) + delay;
    delay += spacing;
  }
}

/** One tick of every way of this file: the next place and turn, or, at its end, laid at its place. After `stepPaths`. */
export const stepGoWays = (things: ThingsSlice): void => {
  for (const t of things.list) {
    // The cheapest question first: on a night where nothing is on such a way this is one read a thing.
    const d = t?.data;
    if (!d || d.goN === undefined || typeof d.goN !== "number" || !d.path || !hasKind(t.kind)) continue;
    const pts = readPts(d.goPts);
    const n = Number(d.goN);
    const k = Number(d.goK) + 1;
    const endQ: Quat = [Number(d.goTx), Number(d.goTy), Number(d.goTz), Number(d.goTw)];
    if (pts.length < 2 || !Number.isFinite(n) || !Number.isFinite(k) || !endQ.every(Number.isFinite)) {
      dropGoWay(t);
      layAt(things, t, t.p[0], t.p[2], qUnit(t.q));
      continue;
    }
    // Negative progress is the queued card's stationary time on the boards.
    if (k <= 0 && t.kind === "card" && d.goTurn === 2) { d.goK = k; continue; }
    const s = easeWay(Math.min(1, k / n));
    const { at, leg, u } = alongWay(pts, readLens(d.goLens, pts), s);
    const turnLeg = Number(d.goTurn);
    const turned = turnLeg >= 1 ? (leg < turnLeg ? 0 : leg > turnLeg ? 1 : u) : s;
    const half = halfOf(t);
    let y = at[1];
    if (at[3] === 1) y = Math.max(supportY(things.list, t, at[0], at[2]) + half, t.p[1] - LET_GO.downStepM);
    t.p = [at[0], y, at[2]];
    t.q = qBetween([Number(d.goQx), Number(d.goQy), Number(d.goQz), Number(d.goQw)], endQ, k >= n ? 1 : turned);
    t.where = "air";
    d.goK = k;
    if (k < n) continue;
    // At the end: still coming down off what it lay on (a slide's height falls no faster than downStepM), or laid.
    if (at[3] === 1 && y - (supportY(things.list, t, at[0], at[2]) + half) > 1e-6) continue;
    dropGoWay(t);
    layAt(things, t, at[0], at[2], endQ);
  }
};

// ---- places and ways over the felt ----
const ghostAt = (t: Thing, at: Flat, q: Quat): Thing => ({ ...t, p: [at[0], t.p[1], at[1]], q, data: { ...t.data, tip: false } });
const leastGapTo = (poly: Flat[], c: Flat, r: number, blockers: readonly Blocker[], stopAt: number): number => {
  let least = Infinity;
  for (const b of blockers) {
    if (hyp2(c[0] - b.c[0], c[1] - b.c[1]) - r - b.r >= Math.min(least, stopAt)) continue;
    const g = gapBetween(poly, b.poly);
    if (g < least) least = g;
    if (least < stopAt) return least;
  }
  return least;
};
/**
 * How far the farthest corner of an outline is from a point (0 for an outline of no corners). lack asked hyp2
 * twice a corner where it was written, and in the page's built bundle each of those askings made its own on
 * the heap (tests/table.steady-alloc.test.ts, the sixth row).
 *
 * The steps are hyp2's own (hyp.ts) written out where the corners are walked, so that no function is asked
 * for a corner (the seventh row). With hyp2 asked here the page's built bundle read two ways on the same
 * code: of sixteen reads of one pass of the warm calls made again, seven with lack's own frame at 0.45 to
 * 0.78 MB and nine with it at 1.72 to 2.02 MB and hyp2 asked from lack at 0.97 to 1.43 MB. With the steps
 * written out, eight reads turn about with those: lack's own frame 0.51 to 0.85 MB on all eight (a probe;
 * not in the repo; headless Chrome for Testing 159.0.8154.6). That the numbers are hyp2's to the last bit is
 * held by tests/table.freeplace.test.ts, which reads both ways. Headset: UNKNOWN.
 */
/**
 * Whether a corner of `poly` lies farther from the table's middle than `most`: `hyp2(p[0], p[1]) > most` of
 * any corner, with hyp2's steps written here and the corners read by their number. What letGoShortAt gives
 * back asked it of every place with a walk by `for ... of` and a call of hyp2 at each corner; where the engine
 * has not made the code fast, such a walk makes an object at every step and each call a number (the
 * thirteenth row of tests/table.steady-alloc.test.ts). MEASURED on the page's built bundle by a probe (not in
 * the repo; headless Chrome for Testing 159.0.8154.6), one pass of the warm calls made again, turn about:
 * 9.17 to 10.11 MB before (8 reads), 8.11 to 9.10 MB with this and the place's own hyp2 read once (8 reads).
 * That the answer is the walk's is held by tests/table.freeplace.test.ts. Headset: UNKNOWN.
 */
export const cornerBeyond = (poly: readonly Flat[], most: number): boolean => {
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const a = p[0];
    const b = p[1];
    const ax = a < 0 ? -a : a;
    const bz = b < 0 ? -b : b;
    let h = 0;
    if (ax === Infinity) h = ax;
    else if (bz === Infinity) h = bz;
    else if (ax !== ax) h = ax;
    else if (bz !== bz) h = bz;
    else {
      const max = ax > bz ? ax : bz;
      if (max !== 0) {
        const n0 = ax / max;
        const n1 = bz / max;
        h = Math.sqrt(n0 * n0 + n1 * n1) * max;
      }
    }
    if (h > most) return true;
  }
  return false;
};
export const farthestCorner = (poly: readonly Flat[], x: number, z: number): number => {
  let far = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const a = p[0] - x;
    const b = p[1] - z;
    const ax = a < 0 ? -a : a;
    const bz = b < 0 ? -b : b;
    let h = 0;
    if (ax === Infinity) h = ax;
    else if (bz === Infinity) h = bz;
    else if (ax !== ax) h = ax;
    else if (bz !== bz) h = bz;
    else {
      const max = ax > bz ? ax : bz;
      if (max !== 0) {
        const n0 = ax / max;
        const n1 = bz / max;
        h = Math.sqrt(n0 * n0 + n1 * n1) * max;
      }
    }
    far = Math.max(far, h);
  }
  return far;
};
/**
 * 0 where the outline is `want` or more from every one of the blockers; else how far at least it must be moved
 * to be so: what it lacks of `want` to the one it lacks the most of, and where the two overlap, how deep they
 * lie in one another as well (every outline here is convex: a hull, a 16-sided round, a box). So that a search
 * need not read the places nearer than that (B1735, 2: one call cost 479 ms).
 */
const shortOfGap = (poly: Flat[], c: Flat, r: number, blockers: readonly Blocker[], want: number): number => {
  // No blocker says more than `want` and what its circle and the thing's lie in one another: the one that may
  // say the most is read first, and after it only those that may say more than is known.
  let first = -1;
  let firstMay = 0;
  for (let i = 0; i < blockers.length; i++) {
    const b = blockers[i]!;
    const may = want + r + b.r - hyp2(c[0] - b.c[0], c[1] - b.c[1]);
    if (may > firstMay) { firstMay = may; first = i; }
  }
  if (first < 0) return 0;
  let most = 0;
  const read = (b: Blocker): void => {
    const g = gapBetween(poly, b.poly);
    if (g >= want) return;
    const far = g > 0 ? want - g : want + depthBetween(poly, b.poly);
    if (far > most) most = far;
  };
  read(blockers[first]!);
  for (let i = 0; i < blockers.length; i++) {
    if (i === first) continue;
    const b = blockers[i]!;
    if (want + r + b.r - hyp2(c[0] - b.c[0], c[1] - b.c[1]) <= most) continue;
    read(b);
  }
  return most;
};
/** True when `t`, as it lies, may stay: the whole of it on the felt and LANDING.clearM clear of every thing, the pot's disc and the card places. */
export const liesFree = (list: readonly Thing[], t: Thing): boolean => {
  if (groundAt(t.p[0], t.p[2]).name !== "felt") return false;
  const poly = footprintOf(t);
  for (const p of poly) if (hyp2(p[0], p[1]) > TABLE.feltRadius + 1e-6) return false;
  return leastGapTo(poly, [t.p[0], t.p[2]], reachOf(t), blockersOf(list, false, new Set([t.id])), LANDING.clearM - 1e-6) >= LANDING.clearM - 1e-6;
};
/** The same reading by name (B1865, 2): null when `t` may stay as it lies, else what it lies on, off or too near. Read only when a thing is sent on. */
export const whyNotFree = (list: readonly Thing[], t: Thing): string | null => {
  if (liesFree(list, t)) return null;
  if (groundAt(t.p[0], t.p[2]).name !== "felt") return `its middle lies on the ${groundAt(t.p[0], t.p[2]).name}`;
  const poly = footprintOf(t);
  for (const p of poly) if (hyp2(p[0], p[1]) > TABLE.feltRadius + 1e-6) return "a corner of it lies off the felt";
  let what = "";
  let least = Infinity;
  for (const b of blockersOf(list, false, new Set([t.id]))) {
    const g = gapBetween(poly, b.poly);
    if (g < least) { least = g; what = b.what; }
  }
  return `it lies ${(least * 1000).toFixed(1)} mm from ${what}, under ${LANDING.clearM * 1000} mm`;
};
/**
 * FOR THE CALL THAT SAYS WHERE A THING IS LAID (queries.ts, freePlaceNear; the lead's B1658 (1), Dec 6, 2026:
 * "for the five let-go things the call answers only a place where the let-go lets the thing stay"). A reading
 * for `t`, one of the five, of a place it would be laid at (`there`: the thing as it would lie): 0 where the
 * let-go leaves it, by the rules of this file as they stand:
 *   - the roll and the keys past the player's line: his move, they stay (stepLetGoRest);
 *   - else the whole of it on the felt (a thing that is not flat by its circle, LET_GO.edgeM inside the edge,
 *     as its fall and the glass's way down read it) and LANDING.clearM clear of every thing, the pot's disc
 *     and the card places (liesFree).
 * Where it is not left, a length over 0: no place nearer `there` than that is one it is left at either (what
 * it lacks of LANDING.clearM to the nearest thing, and no more than the way to the player's line for the roll
 * and the keys; SHORT_UNREAD where that is not read), so that a search need not read those places.
 * Its own home is not read here: at its home a thing stays (stepLetGoRest), and the call reads that place
 * itself. What lies on the table is read once, when the reading is made.
 * `roomM` (the lead's B1711 (2), Dec 6, 2026: "one argument in metres added to each clearance the call reads,
 * 0 by default so that every call of today answers as today"): the reading is 0 only where the thing is left
 * at `there` and at every place within `roomM` of it: LANDING.clearM and `roomM` clear, the whole of it `roomM`
 * inside the felt's edge; and past the player's line the roll and the keys stay only where the place is past
 * it by `roomM` or more (nearer the line than that, it must be clear as on the player's side).
 */
export const SHORT_UNREAD = 1e-9;
export const letGoShortAt = (list: readonly Thing[], t: Thing, roomM = 0, ready?: ReadAgainst): ((there: Thing, outline?: Flat[]) => number) => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  const hisToMove = t.kind === "roll" || t.kind === "keys";
  const f = SEATS.You.facing;
  const want = LANDING.clearM + roomM - 1e-6;
  // AS ITS FALL READS IT (the lead's B1849, 2, Dec 6, 2026: "every place it answers is a place the let-go
  // takes"): a thing that is not flat is let fall only where its circle is on the felt, LET_GO.edgeM inside
  // the edge, and LET_GO.standClearM off every standing thing (letGo, whyNoFall; the glass's way down reads
  // the same). That is read here on both sides of the player's line. MEASURED before this: the keys asked
  // (-0.44, -0.11) were answered (-0.4660, -0.0650), past his line, 89.4 mm from Vince's glass; let go still
  // over it they went home, 275.7 mm away.
  const falls = !isFlat(t);
  // What stands: from what the call has made already (`ready`, B1768, 2), else made here.
  const st: Standing[] = !falls
    ? []
    : ready
      ? ready.standing.flatMap((b, i) => (ready.from[i]! >= 0 && !isFlat(ready.every[ready.from[i]!]!) ? [{ id: b.what, x: b.c[0], z: b.c[1], r: b.r, top: Infinity, poly: b.poly }] : []))
      : standingOf(list, t);
  /** The laid thing's reach: the same at every place of one call (it is laid turned the same). */
  let reach = -1;
  /** How far from the middle a corner may lie: the same at every place of one call. */
  const feltIn = TABLE.feltRadius - roomM + 1e-6;
  /** How long the line's heading is: the same at every place of one call. */
  const fLong = hisToMove ? hyp2(f[0], f[1]) : 1;
  // The place as a list, and the least outline about it that the standing things' gap is read against: made
  // once for the call and written at each place. Those that are handed them read them and keep nothing
  // (isPastLineOf, shortOfGap, gapBetween). The function below made the first anew twice and the second with
  // its three corners at every standing thing near (MEASURED, tests/table.steady-alloc, the eighteenth row:
  // 1.5 lists a place over 1,975 places).
  const at: Flat = [0, 0];
  const dot: Flat[] = [[0, 0], [0, 0], [0, 0]];
  // `outline`: the thing's outline there, when the caller has made it already (B1768, 2); else it is made here.
  return (there: Thing, outline?: Flat[]): number => {
    const x = there.p[0];
    const z = there.p[2];
    // How far it is to the nearest place past his line (under 0: past it by that much), where the roll and the keys stay whatever lies there.
    // hyp2(x, z), its steps written out here as in cornerBeyond and farthestCorner above: the same number to
    // the last bit, and no function asked for it. Asked by name, what it gave came back in a box of its own
    // on the heap at every place (MEASURED, tests/table.steady-alloc, the eighteenth row: hyp2's frame under
    // this function, 0.02 to 0.05 MB a pass with the lists gone, 1,975 of its 2,311 askings this one).
    const xa = x < 0 ? -x : x;
    const za = z < 0 ? -z : z;
    let mid = 0;
    if (xa === Infinity) mid = xa;
    else if (za === Infinity) mid = za;
    else if (xa !== xa) mid = xa;
    else if (za !== za) mid = za;
    else {
      const most = xa > za ? xa : za;
      if (most !== 0) {
        const n0 = xa / most;
        const n1 = za / most;
        mid = Math.sqrt(n0 * n0 + n1 * n1) * most;
      }
    }
    at[0] = x;
    at[1] = z;
    const toLine = hisToMove ? Math.min(mid - LINE.radius, (-f[0] * x - f[1] * z) / fLong) : Infinity;
    if (!(hisToMove && (roomM > 0 ? toLine <= -roomM : isPastLineOf("You", at)))) {
      // Off the felt: things.ts's groundAt names a place "felt" exactly when it is no farther from the middle
      // than the felt's radius. That is read here with nothing made, where groundAt makes an object to say so
      // (tests/table.steady-alloc.test.ts, the twelfth row; tests/table.freeplace.test.ts holds the two alike).
      if (!(mid <= TABLE.feltRadius)) return SHORT_UNREAD;
      const poly = outline ?? footprintOf(there);
      if (cornerBeyond(poly, feltIn)) return SHORT_UNREAD;
      // Its reach: how far its farthest corner is from its middle, read off the outline in hand. reachOf made
      // the outline anew for the same number at every place (the eleventh row); farthestCorner's steps are
      // hyp2's own, so the number is reachOf's to the last bit (tests/table.freeplace.test.ts).
      const r = farthestCorner(poly, x, z);
      if (!isFlat(there) && !onFelt(x, z, r + roomM)) return Math.max(SHORT_UNREAD, Math.min(mid + r + roomM - (TABLE.feltRadius - LET_GO.edgeM), toLine + roomM));
      const far = shortOfGap(poly, at, r, blockers, want);
      if (far !== 0) return Math.max(SHORT_UNREAD, Math.min(far, toLine + roomM));
    }
    // It may rest here. Read last, and so only at such places: where its fall leaves it (the same places are
    // answered as when this is read first; read first it cost every place of every ring a look at each standing thing).
    if (falls) {
      if (reach < 0) reach = reachOf(there);
      const r = reach;
      // What it lacks is how far about this place no place is free either: a step moves its circle no more than the step.
      const over = mid + r + roomM - (TABLE.feltRadius - LET_GO.edgeM);
      if (over > 0) return Math.max(SHORT_UNREAD, over);
      // (clearanceAt's reading, asked only of the standing things whose circles are that near: the same answer.)
      const need = LET_GO.standClearM + roomM;
      let lacks = 0;
      for (let i = 0; i < st.length; i++) {
        const g = st[i]!;
        // Its circle is that far off when it is that far off along x or along z alone: hyp2 gives no less than
        // the greater of its two sizes (the greater over itself is 1, so the root is 1 or more, times the
        // greater), and taking the two reaches off a number no less leaves no less (tests/table.hyp.test.ts
        // holds both; a size that is not a number is told off by neither and goes on to hyp2). hyp2 is asked
        // only of those not told off so (it was asked of every standing thing at every such place; the
        // eighteenth row).
        const dx = x - g.x;
        const dz = z - g.z;
        const ax = dx < 0 ? -dx : dx;
        const az = dz < 0 ? -dz : dz;
        if ((ax - g.r - r >= need || az - g.r - r >= need) && dx === dx && dz === dz) continue;
        if (hyp2(dx, dz) - g.r - r >= need) continue;
        dot[0]![0] = x;
        dot[0]![1] = z;
        dot[1]![0] = x + 1e-7;
        dot[1]![1] = z;
        dot[2]![0] = x;
        dot[2]![1] = z + 1e-7;
        const gap = gapBetween(g.poly, dot) - r;
        if (need - gap > lacks) lacks = need - gap;
      }
      if (lacks > 0) return Math.max(SHORT_UNREAD, lacks);
    }
    return 0;
  };
};
/**
 * The widest round about (x, z) that lies wholly in an outline, a hair under it; under nothing when (x, z) is
 * not in the outline (or the outline has no three corners). (x, z) in the outline and no nearer its line than
 * this: the round about it of this reach does not come to the line, so the whole of it is in the outline.
 */
const innerOf = (poly: readonly Flat[], x: number, z: number): number => {
  if (poly.length < 3) return -Infinity;
  let inIt = false;
  let least = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inIt = !inIt;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len2 = dx * dx + dz * dz;
    const u0 = len2 > 0 ? ((x - a[0]) * dx + (z - a[1]) * dz) / len2 : 0;
    const u = u0 < 0 ? 0 : u0 > 1 ? 1 : u0;
    const ex = x - a[0] - dx * u;
    const ez = z - a[1] - dz * u;
    const d = Math.sqrt(ex * ex + ez * ez);
    if (!(d >= least)) least = d;
  }
  return inIt && least < Infinity ? least * (1 - 1e-9) : -Infinity;
};
/**
 * Counted for the rows: `cells`, the grid's cells whose distance from the asked place a search for a free place
 * worked out; `asked`, those of them whose gap to the things was asked; `gaps`, the times the gap between two
 * outlines was worked out corner by corner (landing.ts, gapBetween).
 */
export const SEARCH_TALLY = { cells: 0, asked: 0, gaps: 0 };
/**
 * The free place nearest `near` for `t` turned `q`: on the grid, the whole of it on the felt, LANDING.clearM
 * (and a little) clear of everything; of equally near cells the first in x, then z.
 *
 * The grid's cells are read in square rings out from the asked place, so a near free cell ends the search
 * (the lead's B3172 (3), Dec 7, 2026). A cell of ring k is no nearer the asked place than (k - 1) cells, so no
 * ring past the nearest free cell found (or past `mostM`) is read. The place given is the one the whole grid
 * laid out and put in order gave (freeGridPlaceByRows).
 *
 * Whether a cell is taken (the lead's B3211 (5)). It is taken when the gap from the thing's outline there to a
 * blocker's is under the room wanted; leastGapTo worked that gap out corner by corner for every cell. Each
 * outline holds a round about its own middle (innerOf), so the gap between two outlines is no more than the
 * gap between their two rounds: where that is under the room wanted (by a millionth of a millimetre and more,
 * far over what the sums can be out by) the cell is taken and no outline is read. The blocker that took the
 * last cell is asked first: the cell beside a taken cell is mostly taken by the same thing. A cell is taken or
 * not whichever blocker says so first, so the place given is leastGapTo's (the row reads it against
 * freeGridPlaceByRows, which still asks leastGapTo). The thing's outline at a cell is made only where a gap is
 * worked out.
 */
export const freeGridPlaceNear = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM = Infinity, may?: (x: number, z: number) => boolean): Flat | null => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  const base = footprintOf(ghostAt(t, [0, 0], q));
  let r = 0;
  for (const p of base) r = Math.max(r, hyp2(p[0], p[1]));
  const want = LANDING.clearM + 0.0005;
  const inA = innerOf(base, 0, 0);
  // Each blocker's round, worked out when it is first asked for (no number before).
  const inner: number[] = [];
  for (let i = 0; i < blockers.length; i++) inner.push(NaN);
  let lastAt = -1;
  const g = LET_GO.gridM;
  const n = Math.ceil(TABLE.feltRadius / g);
  const cx = Math.round(near[0] / g);
  const cz = Math.round(near[1] / g);
  if (!Number.isFinite(cx) || !Number.isFinite(cz)) return null;
  let least = Infinity;
  let bx = 0;
  let bz = 0;
  // The first ring that reaches the grid, and the last that has a cell of it.
  const first = Math.max(0, Math.abs(cx) - n, Math.abs(cz) - n);
  const last = n + Math.max(Math.abs(cx), Math.abs(cz));
  for (let k = first; k <= last && (k - 1) * g <= least && (k - 1) * g <= mostM; k++) {
    const x0 = Math.max(cx - k, -n);
    const x1 = Math.min(cx + k, n);
    for (let ix = x0; ix <= x1; ix++) {
      const edge = ix === cx - k || ix === cx + k;
      for (let iz = cz - k; iz <= cz + k; iz += edge || k === 0 ? 1 : 2 * k) {
        if (iz < -n || iz > n) continue;
        const x = ix * g;
        const z = iz * g;
        const d = hyp2(x - near[0], z - near[1]);
        SEARCH_TALLY.cells++;
        if (d > mostM || d > least || (d === least && (ix > bx || (ix === bx && iz >= bz)))) continue;
        if (!onFelt(x, z, r)) continue;
        SEARCH_TALLY.asked++;
        let taken = false;
        let poly: Flat[] | null = null;
        for (let bi = -1; bi < blockers.length; bi++) {
          if (bi < 0 ? lastAt < 0 : bi === lastAt) continue;
          const at = bi < 0 ? lastAt : bi;
          const b = blockers[at]!;
          const far = hyp2(x - b.c[0], z - b.c[1]);
          if (far - r - b.r >= want) continue;
          let inB = inner[at]!;
          if (inB !== inB) inB = inner[at] = innerOf(b.poly, b.c[0], b.c[1]);
          if (!(far - inA - inB < want - 1e-9)) {
            SEARCH_TALLY.gaps++;
            if (poly === null) poly = base.map((p): Flat => [p[0] + x, p[1] + z]);
            if (!(gapBetween(poly, b.poly) < want)) continue;
          }
          taken = true;
          lastAt = at;
          break;
        }
        if (taken) continue;
        // The caller's rule last, of free cells alone: it can be dear (a man's head read down a whole leg).
        if (may && !may(x, z)) continue;
        least = d;
        bx = ix;
        bz = iz;
      }
    }
  }
  return least < Infinity ? [bx * g, bz * g] : null;
};
/**
 * The search as it was, by the whole grid laid out and put in order (nearest first; of equally near cells the
 * first in x, then z). Called by nothing in the night: the row reads freeGridPlaceNear against it.
 */
export const freeGridPlaceByRows = (list: readonly Thing[], t: Thing, q: Quat, near: Flat, mostM = Infinity, may?: (x: number, z: number) => boolean): Flat | null => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  const base = footprintOf(ghostAt(t, [0, 0], q));
  let r = 0;
  for (const p of base) r = Math.max(r, hyp2(p[0], p[1]));
  const want = LANDING.clearM + 0.0005;
  const g = LET_GO.gridM;
  const n = Math.ceil(TABLE.feltRadius / g);
  const cells: { x: number; z: number; d: number }[] = [];
  for (let ix = -n; ix <= n; ix++) for (let iz = -n; iz <= n; iz++) {
    const x = ix * g;
    const z = iz * g;
    if (!onFelt(x, z, r)) continue;
    cells.push({ x, z, d: hyp2(x - near[0], z - near[1]) });
  }
  SEARCH_TALLY.cells += cells.length;
  cells.sort((a, b) => a.d - b.d || a.x - b.x || a.z - b.z);
  for (const c of cells) {
    if (c.d > mostM) break;
    if (may && !may(c.x, c.z)) continue;
    const poly = base.map((p): Flat => [p[0] + c.x, p[1] + c.z]);
    if (leastGapTo(poly, [c.x, c.z], r, blockers, want) >= want) return [c.x, c.z];
  }
  return null;
};
/**
 * How clear of what stands, of the two cards of words and of the fan's row a thing is laid where the hand asks
 * (the lead's B1603 (2), Dec 6, 2026: "the bar stands at 5 mm clear, as B1545 (3) says"). The number's one place.
 */
export const LAY_CLEAR_M = 0.005;
/**
 * A gap that reads LAY_CLEAR_M to within this is LAY_CLEAR_M: the ranking card and the house card lie 5.000 mm
 * apart at their places, and the sum of their halves and the 5 mm came out a hair over their middles' distance,
 * so each asked over its own place was answered 1 mm beside it. A millionth of a millimetre.
 */
const LAY_TIE_M = 1e-9;
/**
 * FOR THE HAND THAT LAYS A THING DOWN (the lead's B1545, 3, Dec 6, 2026): "A thing laid down where another
 * stands is laid at the nearest free place beside it, and the standing thing moves 0 mm."
 * `laidAt(at, asked)` gives the laid thing (or the cards of the row) as it would lie with its middle at `at`,
 * or null where nothing is laid. A place is free when, laid there,
 *   - each outline is LAY_CLEAR_M (5 mm) clear of every STANDING thing on the table: a thing that is not
 *     flat, not held and not in `except`, and of every outline of `keptFree` (the fan's row, B1603, 4);
 *   - each is 5 mm clear of the ranking card and the house card, outline to outline as things.ts reads it
 *     where a thing goes off a card (no thing ends at rest over either: a row of cards laid over the house
 *     card slides apart, each card its own way); one of those two cards laid is clear by its sides of EVERY
 *     thing (clearOfCard), as it is where it goes off a thing.
 * What else lies flat (a card, a bill, a stack) and the fixed places (the pot, the card places) do not bar it:
 * money is bet into the pot and a stack is laid on a stack. A free place is wholly on the felt, the asked place
 * too (B1606, 3: a thing let go with its middle on the felt and a corner over the rail lay there, and one let
 * go over the rail lay on the rail). The asked place itself is the answer when it is free. Else the nearest
 * free place: rings about the asked place, 1 mm apart, read at
 * points no more than 1 mm apart along the ring from the heading +x on; the first free point is the answer.
 * null when no ring has one. With `askedOnly` no ring is read: the asked place or null.
 * `atItsHome` is given when the asked place is the laid thing's own home (the lead's B1630 (5), Dec 6, 2026:
 * "a thing's own home is free for itself. Asked over its own place a thing is answered its own place, 0 mm off,
 * while each neighbour within 5 mm stands at its own home too; the 5 mm count against a thing that is away
 * from its home."). A thing it says true of stands at its own home: against the ASKED place it counts
 * REST_CLEAR_M (3 mm, the gap things rest at) and not the 5 mm, so the layout's own gaps stand (4.29 mm between
 * the player's roll and the ashtray, 5.00 mm between the two cards of words). The rings count 5 mm of all.
 * `short`, when given, is asked of each laid thing at each place as well (letGoShortAt: a let-go thing is
 * answered only a place where the let-go leaves it, B1658, 1): 0 where it is left to lie, else the length
 * within which no place is one it is left at. Those places are marked on a grid of the rings' own step and
 * not read again: the answer is the same as with every point read, in fewer readings. `withinM`: no ring
 * farther than this is read.
 * `roomM` (the lead's B1711 (2), Dec 6, 2026: "A thing that will be SENT is given a place with room about it";
 * "one argument in metres added to each clearance the call reads, 0 by default so that every call of today
 * answers as today"): over 0, it is added to the 5 mm (and to the rest gap of a thing at its home), and a free
 * place lies that much farther inside the felt's edge, the asked place too. And one thing more is read as
 * standing then: every flat thing whose top is LET_GO.pileM over the felt or more (a stack, a pile). A sent
 * thing slides on the felt and such a thing stops its way (slideBack, B357); laid with its edge over a pile
 * the thing slid off it and was sent home (MEASURED: the keys asked for (0.44, 0) were answered a place over
 * Donnie's piles, and at 5 of 8 points 10 mm about it they went home, 786 to 805 mm).
 */
export interface FreeBeside {
  /** Outlines kept free of the laid thing (the fan's row). */
  keptFree?: readonly Flat[][];
  /** The asked place or null: no ring is read. */
  askedOnly?: boolean;
  /** Given when the asked place is the laid thing's own home: true of a thing that stands at its own home. */
  atItsHome?: (g: Thing) => boolean;
  /** 0 where a laid thing, as it would lie, is left to lie; else the length within which no place is one it is left at. */
  short?: (laid: Thing, outline: Flat[]) => number;
  /** No ring farther from the asked place than this is read. */
  withinM?: number;
  /** Room about the place, metres (B1711, 2): added to each clearance, and piles are read as standing. 0 when left out. */
  roomM?: number;
  /** When given, counted into: the rings gone out over (1 mm each) and the places read on them. */
  tally?: { rings: number; read: number };
  /** True when `laidAt` lays one thing with its middle at the place, turned the same at every place: then a bar's length says how far about a place no place is free. */
  one?: boolean;
  /** What the laid thing is read against, made by standingFor from this call's list, `except`, `keptFree` and `roomM`; made here when left out. */
  ready?: ReadAgainst;
}
/**
 * What a laid thing is read against: the outlines of what stands (and of what is kept free), each thing on
 * the table with its kind and reach, and which of them are low. Made once and read by every reading of one
 * call (the lead's B1768, 2, Dec 6, 2026: "Cut the outlines made anew in each call"): the call for a let-go
 * thing reads the asked place, its home and the rings, and made these three times over. Nothing is kept
 * after the call.
 */
export interface ReadAgainst {
  standing: Blocker[];
  /** For each of `standing`: which of `every` it is, or -1 for an outline kept free. */
  from: number[];
  /** Each thing on the table that is read: the thing itself. Its kind is read off it where it is asked (kindOf). */
  every: Thing[];
  /** For each of `every`: its reach, half the length of its kind's box from corner to corner. */
  reach: Float64Array;
  /** Which of `every` are low (the two cards of words). */
  low: number[];
}
/**
 * A kind's reach, half the length of its box from corner to corner, kept by the kind's list of sizes itself.
 * It was worked out anew for every thing on the table in every call of standingFor: three sizes read, a root
 * and a halving, each of which makes a number on the heap where the engine has not made the code fast
 * (MEASURED, V8's sampling: of the samples in standingFor's own frame 138 to 146 of about 180 were single
 * numbers of 16 bytes). The number kept is the one that was worked out, to the last bit. No file writes into
 * a kind's sizes; a kind given another list of sizes gets its own number.
 */
const REACHES = new Map<readonly number[], number>();
const reachOfKind = (kind: Kind): number => {
  let r = REACHES.get(kind.size);
  if (r === undefined) {
    r = hyp3(kind.size[0], kind.size[1], kind.size[2]) / 2;
    REACHES.set(kind.size, r);
  }
  return r;
};
export const standingFor = (list: readonly Thing[], except: ReadonlySet<string>, keptFree: readonly Flat[][], room: number, pilesStand: boolean | ((g: Thing) => boolean) = false): ReadAgainst => {
  const standing: Blocker[] = [];
  const from: number[] = [];
  for (const poly of keptFree) {
    const c: Flat = [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
    standing.push({ what: "kept free", poly: [...poly], c, r: Math.max(...poly.map((p) => hyp2(p[0] - c[0], p[1] - c[1]))) });
    from.push(-1);
  }
  // The things read and their reaches: two lists made once at the length of what is read and written from
  // their start. No object is made for a thing (it made one for each thing on the table in every call: MEASURED
  // 138.0 objects and 292.8 pushes a call, tests/table.steady-alloc, the fourteenth row). The reach is the same
  // number as before, to the last bit. The things read are counted first: made at the whole list's length the
  // two lists were 4,112 bytes each in every call (MEASURED, V8's sampling, 146 of the frame's samples), most
  // of it for things that are not on the table.
  let read = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (g && hasKind(g.kind) && !except.has(g.id) && g.where === "table" && g.heldBy === null) read++;
  }
  const every: Thing[] = new Array<Thing>(read);
  const reach = new Float64Array(read);
  let n = 0;
  const low: number[] = [];
  // The list is walked by its index: a walk with `for ... of` makes an object at every step where the engine
  // has not made the code fast (the thirteenth row found the same in letGoShortAt).
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || !hasKind(g.kind) || except.has(g.id) || g.where !== "table" || g.heldBy !== null) continue;
    every[n] = g;
    reach[n] = reachOfKind(kindOf(g.kind));
    n++;
    if (isLow(g.kind)) low.push(n - 1);
    // What lies flat does not bar a laid thing; with room asked for, a pile does (a sent thing slides on the felt).
    // And with no room asked for, a pile bars a thing that is not flat (`pilesStand`; the lead's B1849, 2: "the
    // no-margin call reads stacks and piles as standing for a thing that is not flat, so every place it answers
    // is a place the let-go takes"): the keys were answered a place inside the outline of a man's stacks, which
    // no slide reaches. `pilesStand` given as a rule: the piles it names bar, the others do not (queries.ts,
    // letGoPlace: a lying thing let go with a named place is read against the men's piles; B1951, 4).
    if (isFlat(g) && ((room === 0 && !(typeof pilesStand === "function" ? pilesStand(g) : pilesStand)) || isLow(g.kind) || g.p[1] + halfOf(g) - groundYAt(g.p[0], g.p[2]) < LET_GO.pileM)) continue;
    // Its outline as it lies, kept while it lies so (landing.ts, keptOutlineOf; B1881, 1).
    standing.push(keptOutlineOf(g).stand);
    from.push(n - 1);
  }
  return { standing, from, every, reach, low };
};
/**
 * THE RING SEARCH'S LISTS, KEPT FROM CALL TO CALL (the lead's B2278, 5, Dec 7, 2026: "the warm pass,
 * freeBesideStanding first ... row first"; B2023, 3: "write into kept arrays instead of new ones").
 * freeBesideStanding made five lists of the barred discs anew in each call, a list of the discs near a ring anew
 * for each ring, and emptied two lists of headings for each ring, which throws their room away. MEASURED on
 * 6a92fe0b, Node, V8's sampling (Headset: UNKNOWN): the warm pass's 48 calls made again after the set-up (86
 * calls of freeBesideStanding, 9,606 rings, 77,195 points looked at, 3,355 read) made 5.35 to 5.44 MB in its
 * own frame and 8.18 to 8.57 MB in the `for ... of` over the near discs. Now the lists are these, written from
 * their start with a count for each; nothing of an earlier call is read. A call made while another call's
 * search is reading a place (`ringDepth` over 0; none is known) makes its own lists, as before.
 */
const RING = { discX: [] as number[], discZ: [] as number[], discR: [] as number[], discFar: [] as number[], discTurn: [] as number[], near: [] as number[], arcTurn: [] as number[], arcOpen: [] as number[] };
let ringDepth = 0;
/** The laid thing's outline at the place being read (see `ownFoot`); made when first asked for, so that the order the files are read in does not matter. */
let laidFoot: KeptFoot | null = null;
export const freeBesideStanding = (list: readonly Thing[], except: ReadonlySet<string>, laidAt: (at: Flat, asked: boolean) => Thing[] | null, at: Flat, opts: FreeBeside = {}): Flat | null => {
  const { keptFree = [], askedOnly = false, atItsHome, short, withinM = Infinity } = opts;
  const one = opts.one === true;
  const room = Number.isFinite(opts.roomM) && opts.roomM! > 0 ? opts.roomM! : 0;
  const lay = LAY_CLEAR_M + room;
  const { standing, from, every, reach, low } = opts.ready ?? standingFor(list, except, keptFree, room);
  /** For the asked place when it is the thing's own home: which of `every` stand at their own homes; the standing things away from their homes, and those at home. */
  // The marks are numbers in a store of one kind and one length at every call (1: at its home; all 0 where
  // no home is asked of). They were a list of true and false made by `every.map` where a home is asked of
  // and an empty list where none is, read past its end: two kinds of list at the one reading in `lack`, and
  // the engine threw its fast code for `lack` away the first time the other kind came (MEASURED, Dec 7,
  // 2026, V8's own trace, tests/table.steady-alloc, the twentieth row: "wrong map" in lack in 3 of 8 reads),
  // after which lack ran slow for as long as the engine took to make it fast again and made a number at
  // every sum meanwhile.
  const atHome = new Uint8Array(every.length);
  if (atItsHome) for (let i = 0; i < every.length; i++) atHome[i] = atItsHome(every[i]!) ? 1 : 0;
  const away: Blocker[] = [];
  const homed: Blocker[] = [];
  if (atItsHome) for (let i = 0; i < standing.length; i++) (from[i]! >= 0 && atHome[from[i]!] === 1 ? homed : away).push(standing[i]!);
  /** How clear of a thing the laid thing lies: 5 mm, or the rest gap of a thing at its home when the asked place is the laid thing's own home. */
  const clearOf = (asked: boolean, home: boolean): number => (asked && home ? REST_CLEAR_M : LAY_CLEAR_M) + room - LAY_TIE_M;
  // The laid thing's outline at a place is read and dropped before the next place is read, so it is written
  // into kept lists (landing.ts, KeptFoot) and no list is made for it. A call made while another call is
  // reading a place (`ringDepth` over 0; none is known) makes its own lists, as before.
  const ownFoot = ringDepth === 0 ? (laidFoot ??= keptFoot()) : undefined;
  /** 0 when the place is free; else over 0 (the length `short` gives, SHORT_UNREAD from every other bar). */
  // The place the laid thing is asked for with, and the laid thing's middle: two lists made once for this call
  // and written at each place. What is asked reads the place when it is asked, and the middle is read and
  // dropped before the next thing is read; nothing keeps either. lack made both anew at every place and walked
  // the laid things with `for ... of` (MEASURED, tests/table.steady-alloc, the seventeenth row: 2.0 lists and
  // 1.0 walks a call over 3,441 calls).
  const askAt: Flat = [0, 0];
  const middle: Flat = [0, 0];
  const lack = (x: number, z: number, asked: boolean): number => {
    askAt[0] = x;
    askAt[1] = z;
    const laid = laidAt(askAt, asked);
    if (!laid) return SHORT_UNREAD;
    for (let n = 0; n < laid.length; n++) {
      const t = laid[n]!;
      const poly = ownFoot ? footprintInto(t, ownFoot) : footprintOf(t);
      const kind = kindOf(t.kind);
      const c = middle;
      c[0] = t.p[0];
      c[1] = t.p[2];
      // One thing laid with its middle at the place (`one`) is moved whole from place to place, so each bar says
      // how far about this place no place is free of it. The fan is not: within his own row's reach its cards lie
      // at the row's places wherever the middle is asked, so of the fan a bar says only that this place is barred.
      const r = farthestCorner(poly, c[0], c[1]);
      // How far it lies out over the felt's edge: the corner farthest from the middle is the one farthest out, so
      // this is the greatest of every corner's own length less the edge, to the last bit (tests/table.freeplace.test.ts).
      const out = poly.length === 0 ? 0 : Math.max(0, farthestCorner(poly, 0, 0) - (TABLE.feltRadius - (asked ? 0 : LET_GO.edgeM) - room));
      if (out > 0) return one ? Math.max(SHORT_UNREAD, out) : SHORT_UNREAD;
      // Read first: it says how far about this place need not be read at all.
      if (short) {
        const far = short(t, poly);
        if (far > 0) return one ? far : SHORT_UNREAD;
      }
      if (asked && atItsHome) {
        if (leastGapTo(poly, c, r, away, lay) < clearOf(true, false) || leastGapTo(poly, c, r, homed, REST_CLEAR_M + room) < clearOf(true, true)) return SHORT_UNREAD;
      } else if (one) {
        const far = shortOfGap(poly, c, r, standing, lay - LAY_TIE_M);
        if (far > 0) return far;
      } else if (leastGapTo(poly, c, r, standing, lay) < lay - LAY_TIE_M) return SHORT_UNREAD;
      if (isLow(t.kind)) {
        for (let i = 0; i < every.length; i++) {
          const g = every[i]!;
          if (hyp2(g.p[0] - c[0], g.p[2] - c[1]) > r + reach[i]! + 2 * lay) continue;
          const deep = deepInCard(t, c[0], c[1], g, kindOf(g.kind), g.p[0], g.p[2], clearOf(asked, atHome[i] === 1));
          if (deep > 0) return one ? deep : SHORT_UNREAD;
        }
      } else {
        for (let k = 0; k < low.length; k++) {
          const i = low[k]!;
          const card = every[i]!;
          if (hyp2(card.p[0] - c[0], card.p[2] - c[1]) > r + reach[i]! + 2 * lay) continue;
          const clear = clearOf(asked, atHome[i] === 1);
          const deep = deepInCard(card, card.p[0], card.p[2], t, kind, c[0], c[1], clear);
          if (deep === 0) continue;
          const gap = gapToCard(card, t, kind, c[0], c[1]);
          // Barred where it is not clear by the card's sides AND its outline is under `clear` from the card's: free again no nearer than the less of the two ways out.
          if (gap < clear) return one ? Math.min(deep, gap > 0 ? clear - gap : clear + depthInCard(card, t, kind, c[0], c[1])) : SHORT_UNREAD;
        }
      }
    }
    return 0;
  };
  if (!Number.isFinite(at[0]) || !Number.isFinite(at[1])) return null;
  ringDepth++;
  const lacksAsked = lack(at[0], at[1], true);
  ringDepth--;
  if (lacksAsked === 0) return [at[0], at[1]];
  if (askedOnly) return null;
  const ringsPerMetre = 1000;
  const ring = 1 / ringsPerMetre;
  const half = Math.ceil(TABLE.feltRadius / ring) + 1;
  const side = 2 * half + 1;
  // The places known to be barred: discs, each a place read and the length within which no place is free
  // (its middle from the asked place: how far and which way; its reach, a hair under the length read).
  // The points of a ring are read in their order, as they always were; a point inside a disc is not read, and
  // the points after it on the ring that lie inside the same disc are passed over at once. So the answer is
  // the one every point read would give, in fewer readings (B1735, 2).
  const feltR = TABLE.feltRadius;
  const fromMid = hyp2(at[0], at[1]);
  const toFelt = Math.atan2(-at[1], -at[0]);
  // The search's lists are the kept ones (RING), written from their start with their own counts (discN, nearN,
  // arcN): nothing of a call before is read, and no list is made for a call or for a ring.
  const kept = ringDepth === 0;
  const discX: number[] = kept ? RING.discX : [];
  const discZ: number[] = kept ? RING.discZ : [];
  const discR: number[] = kept ? RING.discR : [];
  const discFar: number[] = kept ? RING.discFar : [];
  const discTurn: number[] = kept ? RING.discTurn : [];
  let discN = 0;
  let last = -1;
  const holds = (k: number, x: number, z: number): boolean => {
    const dx = x - discX[k]!;
    const dz = z - discZ[k]!;
    return dx * dx + dz * dz < discR[k]! * discR[k]!;
  };
  // The discs are asked newest first, as they always were. Of those known when a ring is begun only the ones
  // that reach the ring are asked (`near`, newest first): a disc whose middle is farther from the ring than
  // its reach holds no point of it (B1768, 2: before, every disc was asked at every point).
  const near: number[] = kept ? RING.near : [];
  let nearN = 0;
  let known = 0;
  const discAt = (x: number, z: number): number => {
    if (last >= 0 && holds(last, x, z)) return last;
    for (let k = discN - 1; k >= known; k--) if (holds(k, x, z)) return (last = k);
    for (let j = 0; j < nearN; j++) if (holds(near[j]!, x, z)) return (last = near[j]!);
    return -1;
  };
  // The same discs as headings on the ring being read (B1768, 2): each disc that reaches the ring bars the
  // headings within `arcOpen` of `arcTurn`, where cos(arcOpen) = (d^2 + far^2 - r^2) / (2 d far). A point whose
  // heading lies within one is inside that disc and is passed over with the points after it up to the heading
  // where the ring leaves the disc, without its x and z being worked out; so are the points of the ring off the
  // felt, for one thing. Before, x and z (a cosine and a sine) and the disc's opening (an arc cosine) were
  // worked out at each point passed over, and the last point inside a disc was read a second time.
  const arcTurn: number[] = kept ? RING.arcTurn : [];
  const arcOpen: number[] = kept ? RING.arcOpen : [];
  let arcN = 0;
  const addArc = (k: number, d: number): void => {
    const far = discFar[k]!;
    if (!(far > 0)) return;
    const c = (d * d + far * far - discR[k]! * discR[k]!) / (2 * d * far);
    if (c >= 1) return;
    arcTurn[arcN] = discTurn[k]!;
    arcOpen[arcN++] = Math.acos(Math.max(-1, c));
  };
  /** How far the heading `a` (0 to a whole turn) lies from the heading `turn` (half a turn either way). */
  const turnFrom = (a: number, turn: number): number => {
    const by = a - turn;
    return by > Math.PI ? by - 2 * Math.PI : by < -Math.PI ? by + 2 * Math.PI : by;
  };
  // Convert each whole millimetre directly. Adding 0.001 repeatedly overshoots
  // 215 mm; even multiplying by 0.001 can skip an inclusive 9 or 13 mm limit.
  const limit = Math.min(2 * TABLE.feltRadius, withinM);
  for (let ringIndex = 1; ringIndex / ringsPerMetre <= limit; ringIndex++) {
    const d = ringIndex / ringsPerMetre;
    const n = Math.ceil((2 * Math.PI * d) / ring);
    if (opts.tally) opts.tally.rings++;
    // A ring wholly inside one disc holds no free place.
    let whole = false;
    nearN = 0;
    known = discN;
    for (let k = known - 1; k >= 0 && !whole; k--) {
      whole = discFar[k]! + d < discR[k]!;
      if (Math.abs(discFar[k]! - d) < discR[k]! + 1e-9) near[nearN++] = k;
    }
    if (whole) continue;
    // The part of this ring over the felt, for one thing: the headings within openFelt of toFelt (-1: all of it).
    let openFelt = -1;
    if (one && fromMid > 0) {
      const c = (d * d + fromMid * fromMid - feltR * feltR) / (2 * d * fromMid);
      if (c >= 1) continue; // the whole ring is off the felt
      if (c > -1) openFelt = Math.acos(c);
    } else if (one && d > feltR) continue;
    // Oldest first, so that the newest is asked first from the end, as the discs are.
    arcN = 0;
    for (let j = nearN - 1; j >= 0; j--) addArc(near[j]!, d);
    for (let i = 0; i < n; ) {
      const a = (2 * Math.PI * i) / n;
      if (openFelt >= 0 && Math.abs(turnFrom(a, toFelt)) > openFelt) {
        // Off the felt: on to the first point at or past the heading where the ring comes back over it.
        let ahead = (toFelt - openFelt - a) % (2 * Math.PI);
        if (ahead < 0) ahead += 2 * Math.PI;
        i += Math.floor(((ahead * (1 - 1e-9)) / (2 * Math.PI)) * n) + 1;
        continue;
      }
      let inArc = -1;
      let by = 0;
      for (let j = arcN - 1; j >= 0 && inArc < 0; j--) {
        by = turnFrom(a, arcTurn[j]!);
        if (Math.abs(by) < arcOpen[j]!) inArc = j;
      }
      if (inArc >= 0) {
        // Inside a disc: on to the first point at or past the heading where the ring leaves it.
        i += Math.floor((((arcOpen[inArc]! - by) * (1 - 1e-9)) / (2 * Math.PI)) * n) + 1;
        continue;
      }
      const x = at[0] + d * Math.cos(a);
      const z = at[1] + d * Math.sin(a);
      const ci = Math.round(x / ring) + half;
      const cj = Math.round(z / ring) + half;
      if (ci < 0 || cj < 0 || ci >= side || cj >= side || (one && x * x + z * z > feltR * feltR)) {
        // Off the table; and one thing with its middle off the felt has a corner off it too, so no such place is
        // free. The ring comes back over the felt at the heading toFelt - openFelt: the points before it are passed over.
        let step = 1;
        if (one && openFelt >= 0) {
          let ahead = (toFelt - openFelt - a) % (2 * Math.PI);
          if (ahead < 0) ahead += 2 * Math.PI;
          step = Math.max(1, Math.floor(((ahead * (1 - 1e-9)) / (2 * Math.PI)) * n));
        }
        i += step;
        continue;
      }
      const k = discAt(x, z);
      if (k >= 0) {
        // The ring leaves disc k at the heading discTurn + open, where cos(open) = (d^2 + far^2 - r^2) / (2 d far).
        let step = 1;
        const far = discFar[k]!;
        if (far > 0) {
          const c = (d * d + far * far - discR[k]! * discR[k]!) / (2 * d * far);
          if (c < 1) {
            const open = Math.acos(Math.max(-1, c));
            let ahead = (discTurn[k]! + open - a) % (2 * Math.PI);
            if (ahead < 0) ahead += 2 * Math.PI;
            if (ahead <= 2 * open) step = Math.max(1, Math.floor(((ahead * (1 - 1e-9)) / (2 * Math.PI)) * n));
          }
        }
        i += step;
        continue;
      }
      if (opts.tally) opts.tally.read++;
      ringDepth++;
      const lacks = lack(x, z, false);
      ringDepth--;
      if (lacks === 0) return [x, z];
      i++;
      const reach = lacks * (1 - 1e-9) - 1e-9;
      if (reach < 0.25 * ring) continue;
      discX[discN] = x;
      discZ[discN] = z;
      discR[discN] = reach;
      discFar[discN] = hyp2(x - at[0], z - at[1]);
      discTurn[discN] = Math.atan2(z - at[1], x - at[0]);
      last = discN++;
      addArc(last, d);
    }
  }
  return null;
};
/** True when a thing's own place is free for it to be laid there: on the felt, nothing standing there or against it (LET_GO.homeClearM), nothing lying in it (LET_GO.homeLapM). */
const placeFree = (list: readonly Thing[], t: Thing, at: Flat, q: Quat): boolean => {
  const poly = footprintOf(ghostAt(t, at, q));
  for (const p of poly) if (hyp2(p[0], p[1]) > TABLE.feltRadius + 1e-6) return false;
  let reach = 0;
  for (const p of poly) reach = Math.max(reach, hyp2(p[0] - at[0], p[1] - at[1]));
  const k = Math.max(0, reach - LET_GO.homeLapM) / Math.max(reach, 1e-9);
  const inner = poly.map((p): Flat => [at[0] + (p[0] - at[0]) * k, at[1] + (p[1] - at[1]) * k]);
  for (const g of list) {
    if (!g || g === t || !hasKind(g.kind) || g.where !== "table" || g.heldBy !== null) continue;
    if (Math.abs(g.p[0] - at[0]) > 0.5 || Math.abs(g.p[2] - at[1]) > 0.5) continue;
    // A thing too far off to reach the place however it is turned is not asked for its outline (B1972, 4): no
    // outline reaches farther from its thing's middle than half its box's diagonal, a disc's drawn round
    // its circle (landing.ts, footprintOf).
    {
      const size = kindOf(g.kind).size;
      const most = reach + hyp3(size[0], size[1], size[2]) / 2 / Math.cos(Math.PI / LANDING.roundSides) + LET_GO.homeClearM + 1e-6;
      const dx = g.p[0] - at[0];
      const dz = g.p[2] - at[1];
      if (dx * dx + dz * dz > most * most) continue;
    }
    // What stands there, or against it: taken. What lies there (money, a card): taken when it reaches further
    // into the place than LET_GO.homeLapM.
    if (!isFlat(g)) { if (gapBetween(poly, footprintOf(g)) < LET_GO.homeClearM) return false; }
    else if (gapBetween(inner, footprintOf(g)) <= 0) return false;
  }
  return true;
};

/** True when a circle of radius `r` slid straight from `a` to `b` on the felt stays `clear` from every standing thing. */
const slideClear = (st: readonly Standing[], a: Flat, b: Flat, r: number, clear: number): boolean => {
  const far = hyp2(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(1, Math.ceil(far / LET_GO.sampleM));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    if (clearanceAt(st, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r) < clear) return false;
  }
  return true;
};
/**
 * A way over the felt from `from` to `to` for a circle of radius `r` that passes no standing thing: the
 * straight line if it is clear, else the shortest way over the grid's cells, its corners cut where the cut is
 * clear. Null when there is none. The points after `from`.
 */
const slideWay = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {
  // Where it starts, and where it is to lie, it may be nearer a thing than a way may pass one (its home is
  // LANDING's rule, not the way's): within LET_GO.nearM of either end the way may be as near as that end is.
  const floorA = Math.min(LET_GO.standClearM, clearanceAt(st, from[0], from[1], r));
  const floorB = Math.min(LET_GO.standClearM, clearanceAt(st, to[0], to[1], r));
  // (Math.hypot is never less than the longer of its two: a point farther than LET_GO.nearM along either is not asked it.)
  const nearTo = (dx: number, dz: number) => !(dx > LET_GO.nearM || -dx > LET_GO.nearM || dz > LET_GO.nearM || -dz > LET_GO.nearM) && hyp2(dx, dz) <= LET_GO.nearM;
  const nearStart = (x: number, z: number) => nearTo(x - from[0], z - from[1]);
  const nearEnd = (x: number, z: number) => nearTo(x - to[0], z - to[1]);
  const floorAt = (x: number, z: number): number => Math.min(nearStart(x, z) ? floorA : LET_GO.standClearM, nearEnd(x, z) ? floorB : LET_GO.standClearM);
  // The straight way is asked first, each of its points of every thing that stands, as it was; and so are
  // the first SQ_AFTER points after it (an end that is shut in is answered within them, and sorting what
  // stands would cost such an asking more than it saves). An asking that goes on past them sorts what stands
  // into the squares of the felt, once: a point after that is held against its square's things. The answer
  // for a point is the same by either.
  let sorted = false;
  let straight = true;
  let asked = 0;
  const clearHere = (x: number, z: number, need: number): boolean => {
    if (!sorted) {
      if (straight || asked++ < SQ_AFTER) {
        WAY_TALLY.points++;
        WAY_TALLY.held += st.length;
        return clearBy(st, x, z, r, need);
      }
      sortIntoSquares(st, r);
      sorted = true;
    }
    return clearBySquares(st, x, z, r, need);
  };
  /** True when the circle slid straight from `a` to `b` is clear at every sample (near the two ends: as clear as the end). */
  const legClear = (a: Flat, b: Flat): boolean => {
    const far = hyp2(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(far / LET_GO.sampleM));
    for (let i = 0; i <= steps; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / steps;
      const z = a[1] + ((b[1] - a[1]) * i) / steps;
      if (hyp2(x, z) + r > TABLE.feltRadius + 1e-9) return false;
      if (!clearHere(x, z, floorAt(x, z) - 1e-9)) return false;
    }
    return true;
  };
  if (legClear(from, to)) return [to];
  straight = false;
  const g = LET_GO.gridM;
  const n = WAY_HALF;
  const wide = WAY_WIDE;
  const idOf = (ix: number, iz: number) => (ix + n) * wide + (iz + n);
  // What is known of each cell: 0 not asked yet, 1 it may be passed, 2 it may not.
  const open = WAY_OPEN;
  open.fill(0);
  const cost = WAY_COST;
  const came = WAY_CAME;
  const leftOf = WAY_LEFT;
  const passable = (ix: number, iz: number): boolean => {
    if (ix < -n || ix > n || iz < -n || iz > n) return false;
    const id = idOf(ix, iz);
    const known = open[id];
    if (known !== 0) return known === 1;
    const x = ix * g;
    const z = iz * g;
    // Clear by LET_GO.routeClearM; near either end, by as much as that end is, if that is less.
    const need = nearStart(x, z) || nearEnd(x, z) ? Math.min(LET_GO.routeClearM, floorAt(x, z)) : LET_GO.routeClearM;
    const ok = WAY_FAR[id] + r <= TABLE.feltRadius - LET_GO.edgeM && clearHere(x, z, need);
    open[id] = ok ? 1 : 2;
    // What the search keeps of a cell is set when the cell is first asked: nothing is read of a cell not asked.
    cost[id] = Infinity;
    came[id] = -1;
    leftOf[id] = NaN;
    return ok;
  };
  // The cells nearest the two ends that may be passed.
  // (The nearest first, and of two as near the one the rows of the block come to first: the cell that was
  // answered when every cell of the block was asked, with only the cells up to it asked; B1972, 4. The block
  // is not sorted for it: the nearest cell not yet asked is looked for each time, which is the same order.)
  const cellNear = (at: Flat): number => {
    const cx = Math.round(at[0] / g);
    const cz = Math.round(at[1] / g);
    let k = 0;
    for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) NEAR_FAR[k++] = hyp2((cx + dx) * g - at[0], (cz + dz) * g - at[1]);
    for (let tried = 0; tried < NEAR_FAR.length; tried++) {
      let best = -1;
      for (let q = 0; q < NEAR_FAR.length; q++) if (NEAR_FAR[q] >= 0 && (best < 0 || NEAR_FAR[q] < NEAR_FAR[best])) best = q;
      if (best < 0) break;
      NEAR_FAR[best] = -1;
      const ix = cx + Math.floor(best / 13) - 6;
      const iz = cz + (best % 13) - 6;
      if (passable(ix, iz)) return idOf(ix, iz);
    }
    return -1;
  };
  const startId = cellNear(from);
  const endId = cellNear(to);
  if (startId < 0 || endId < 0) return null;
  const bx = Math.floor(endId / wide) - n;
  const bz = (endId % wide) - n;
  // SHUT IN (the lead's B1972, 4: the refused keys' way home, 93 to 117 ms on one tick). Where the end is shut
  // in by what stands (the keys' home among the player's stacks), the search below asked every cell the start
  // can reach before it said "no way". The cells the end can reach are counted first, by the same steps as the
  // search takes (a step and its way back are allowed alike): when they are fewer than LET_GO.shutInCells and
  // the start's cell is not among them, there is no way, and that is the search's own answer. Reached, or
  // LET_GO.shutInCells counted, the search goes as it did; what was asked of a cell is not asked again.
  {
    const seen = WAY_SEEN;
    seen.fill(0);
    const line = WAY_LINE;
    let count = 1;
    line[0] = endId;
    seen[endId] = 1;
    let joined = seen[startId] === 1;
    let at = 0;
    while (!joined && at < count && count < LET_GO.shutInCells) {
      const here = line[at++];
      const ix = Math.floor(here / wide) - n;
      const iz = (here % wide) - n;
      for (let dx = -1; dx <= 1 && !joined; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (dx === 0 && dz === 0) continue;
        const jx = ix + dx;
        const jz = iz + dz;
        if (!passable(jx, jz)) continue;
        if (dx !== 0 && dz !== 0 && (!passable(ix + dx, iz) || !passable(ix, iz + dz))) continue;
        const id = idOf(jx, jz);
        if (seen[id] === 1) continue;
        seen[id] = 1;
        if (id === startId) { joined = true; break; }
        line[count++] = id;
      }
    }
    if (!joined && at >= count) return null;
  }
  // The shortest way, cell to cell (eight neighbours): the cells in the order of the way so far plus the straight way left.
  // The heap is two rows of numbers kept from asking to asking (the least f first; of two the same, the lesser
  // cell), and a cell's straight way left is asked once: the order the cells come off it is the order they
  // came off the heap of made things it was.
  let heapN = 0;
  const push = (f: number, id: number) => {
    if (heapN === WAY_HEAP_F.length) {
      const f2 = new Float64Array(2 * heapN);
      f2.set(WAY_HEAP_F);
      WAY_HEAP_F = f2;
      const id2 = new Int32Array(2 * heapN);
      id2.set(WAY_HEAP_ID);
      WAY_HEAP_ID = id2;
    }
    const hf = WAY_HEAP_F;
    const hid = WAY_HEAP_ID;
    let i = heapN++;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (hf[up] < f || (hf[up] === f && hid[up] <= id)) break;
      hf[i] = hf[up];
      hid[i] = hid[up];
      i = up;
    }
    hf[i] = f;
    hid[i] = id;
  };
  /** Takes the first off the heap: its cell; its f is left in `topF`. */
  let topF = 0;
  const pop = (): number => {
    const hf = WAY_HEAP_F;
    const hid = WAY_HEAP_ID;
    topF = hf[0];
    const top = hid[0];
    heapN--;
    const lastF = hf[heapN];
    const lastId = hid[heapN];
    if (heapN > 0) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= heapN) break;
        if (c + 1 < heapN && (hf[c + 1] < hf[c] || (hf[c + 1] === hf[c] && hid[c + 1] < hid[c]))) c++;
        if (lastF < hf[c] || (lastF === hf[c] && lastId <= hid[c])) break;
        hf[i] = hf[c];
        hid[i] = hid[c];
        i = c;
      }
      hf[i] = lastF;
      hid[i] = lastId;
    }
    return top;
  };
  const left = (id: number, ix: number, iz: number): number => {
    const kept = leftOf[id];
    if (kept === kept) return kept;
    return (leftOf[id] = hyp2(ix - bx, iz - bz));
  };
  cost[startId] = 0;
  push(left(startId, Math.floor(startId / wide) - n, (startId % wide) - n), startId);
  let found = false;
  while (heapN > 0) {
    const eid = pop();
    if (eid === endId) { found = true; break; }
    const ex = Math.floor(eid / wide) - n;
    const ez = (eid % wide) - n;
    const sofar = cost[eid];
    if (topF > sofar + left(eid, ex, ez) + 1e-9) continue;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (dx === 0 && dz === 0) continue;
      const ix = ex + dx;
      const iz = ez + dz;
      // (What is known of a cell is read where it is kept; a cell not asked yet is asked, as before.)
      if (ix < -n || ix > n || iz < -n || iz > n) continue;
      const id = eid + dx * wide + dz;
      if (open[id] === 0 ? !passable(ix, iz) : open[id] === 2) continue;
      // A step across a corner is taken only between two cells that may both be passed.
      if (dx !== 0 && dz !== 0) {
        const side = eid + dx * wide;
        if (open[side] === 0 ? !passable(ix, ez) : open[side] === 2) continue;
        const fore = eid + dz;
        if (open[fore] === 0 ? !passable(ex, iz) : open[fore] === 2) continue;
      }
      const c = sofar + WAY_STEP[(dx + 1) * 3 + dz + 1];
      if (c >= cost[id]) continue;
      cost[id] = c;
      came[id] = eid;
      push(c + left(id, ix, iz), id);
    }
  }
  if (!found) return null;
  const cells: Flat[] = [];
  for (let id = endId; id !== -1; id = came[id]) cells.push([(Math.floor(id / wide) - n) * g, ((id % wide) - n) * g]);
  cells.reverse();
  const line: Flat[] = [from, ...cells, to];
  // The corners cut: from each point straight to the farthest later point the straight way to which is clear.
  // A leg that is not clear even to the next point (the first, out of a tight place; the last, into one): no way.
  const out: Flat[] = [];
  let i = 0;
  while (i < line.length - 1) {
    let j = line.length - 1;
    while (j > i && !legClear(line[i], line[j])) j--;
    if (j === i) return null;
    out.push(line[j]);
    i = j;
  }
  return out;
};

/** The least distance from the point `c` to the straight way from `a` to `b`, seen from above. */
const farFromLeg = (c: Flat, a: Flat, b: Flat): number => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const u = len2 > 0 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / len2)) : 0;
  return hyp2(a[0] + dx * u - c[0], a[1] + dz * u - c[1]);
};
/**
 * The level way from `a` to `b`, seen from above, for a thing `r` wide from its middle: straight, but round
 * every man it would pass through (things.ts, MEN_SOLIDS: a man is solid at every height). Round a man it goes
 * the shorter way, on straight legs that come no nearer him than LET_GO.manClearM. The points after `a`.
 */
const roundMen = (a: Flat, b: Flat, r: number): Flat[] => {
  let line: Flat[] = [a, b];
  for (const m of MEN_SOLIDS) {
    const c: Flat = [m.x, m.z];
    const least = m.r + r + LET_GO.manClearM;
    const out: Flat[] = [line[0]];
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1];
      const q = line[i];
      if (farFromLeg(c, p, q) >= least) { out.push(q); continue; }
      const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]);
      let turn = Math.atan2(q[1] - c[1], q[0] - c[0]) - a0;
      while (turn > Math.PI) turn -= 2 * Math.PI;
      while (turn <= -Math.PI) turn += 2 * Math.PI;
      const n = Math.max(1, Math.ceil(Math.abs(turn) / (Math.PI / 9)));
      const far = least / Math.cos(Math.abs(turn) / n / 2);
      for (let k = 0; k <= n; k++) out.push([c[0] + far * Math.cos(a0 + (turn * k) / n), c[1] + far * Math.sin(a0 + (turn * k) / n)]);
      out.push(q);
    }
    line = out;
  }
  return line.slice(1);
};
const passesAMan = (a: Flat, b: Flat, r: number): boolean => MEN_SOLIDS.some((m) => farFromLeg([m.x, m.z], a, b) < m.r + r + LET_GO.manClearM);

/**
 * A way through the air from where `t` is to lie at `to`: straight if that comes no nearer a standing thing
 * than LET_GO.standClearM while it is lower than its top, else up (if it must), level over what stands
 * between, and down. `turnOn`: the point on whose leg the whole turn is made (the level one: it goes up as it
 * was let go and comes down as it will lie, so it turns beside nothing), or -1 when it may turn all the way.
 * Where it turns, it is taken as wide and as tall as the ball around it.
 */
const liftedWay = (list: readonly Thing[], t: Thing, st: readonly Standing[], to: Flat, endQ: Quat, heads?: HeadsSaid, over = -Infinity, start?: Vec3): { pts: Pt[]; turnOn: number } => {
  const ghost = ghostAt(t, to, endQ);
  const turns = turnBetween(qUnit(t.q), qUnit(endQ)) > 1;
  const size = kindOf(t.kind).size;
  const ball = hyp3(size[0], size[1], size[2]) / 2;
  const r = turns ? ball : Math.max(reachOf(t), reachOf(ghost));
  const half = turns ? ball : Math.max(halfTallOf(t), halfOf(ghost));
  const endY = supportY(list, t, to[0], to[1]) + halfOf(ghost);
  const from: Vec3 = start ? [start[0], start[1], start[2]] : [t.p[0], t.p[1], t.p[2]];
  const end: Vec3 = [to[0], endY, to[1]];
  const railY = TABLE.feltY + TABLE.railRise;
  const far = hyp3(end[0] - from[0], end[1] - from[1], end[2] - from[2]);
  const steps = Math.max(1, Math.ceil(far / LET_GO.sampleM));
  let straight = true;
  let most = -Infinity;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = from[0] + (end[0] - from[0]) * u;
    const y = from[1] + (end[1] - from[1]) * u;
    const z = from[2] + (end[2] - from[2]) * u;
    // The last point, down on its own place, is clear by the place's own rule.
    const last = i === steps;
    if (!last && straight && !clearBy(st, x, z, r, LET_GO.standClearM, y - half)) straight = false;
    if (!onFelt(x, z, r) && hyp2(x, z) - r < TABLE.radius && y - half < railY + LET_GO.liftClearM) straight = false;
    // What it would be carried over, level, on this line.
    for (const g of st) {
      if (g.top <= most) continue;
      // Farther off than its circle and the gap by a hair and more: not asked for the root (B1972, 4).
      const lim = g.r + r + LET_GO.standClearM + 1e-9;
      const dx = x - g.x;
      const dz = z - g.z;
      if (dx * dx + dz * dz >= lim * lim) continue;
      if (hyp2(dx, dz) - g.r - r < LET_GO.standClearM) most = g.top;
    }
    if (!onFelt(x, z, r) && hyp2(x, z) - r < TABLE.radius) most = Math.max(most, railY);
  }
  // A MAN'S DRAWN HEAD ON THE WAY (the lead's B3087 (4), Dec 7, 2026): with the heads handed on (a hand's let
  // go: letGo), a way that would carry the thing through a head is not taken. The straight way gives place to
  // the lifted one, and the lifted one goes level over the top of that head, as over a thing that stands
  // between (`over`: the head's top). Where the way still meets a head (it starts under a leaning head and
  // would go up through it), it first goes aside, level, to the nearest of WAY_ASIDE's places from which the
  // whole way is clear of every head (`start`: that place), and on from there. With no such place the way is
  // given back as it is.
  // (Read as wide as the way takes it, with no gap added. Put out of a head by the hand it lies at the head's
  // skin, as wide and as tall as the hand kept it (queries.ts, carry): where the way's wider reading has it in
  // a head at its start, the heads are read as the hand read them.)
  const tight = heads !== undefined && headTopOnLeg(heads, from[0], from[1], from[2], from[0], from[1], from[2], half, r, LET_GO.sampleM) !== -Infinity;
  const hr = tight ? radiusOf(t) : r;
  const hh = tight ? halfOf(t) : half;
  if (straight && over === -Infinity && !passesAMan([from[0], from[2]], to, r)
    && (!heads || headTopOnLeg(heads, from[0], from[1], from[2], end[0], end[1], end[2], hh, hr, LET_GO.sampleM) === -Infinity)) return { pts: [[end[0], end[1], end[2], 0]], turnOn: -1 };
  const level = Math.max(from[1], most + half + LET_GO.liftClearM, endY, over + half + LET_GO.liftClearM);
  const pts: Pt[] = [];
  if (level > from[1] + 1e-6) pts.push([from[0], level, from[2], 0]);
  const first = pts.length;
  // The level stretch: straight, or round a man. It turns on the last leg of it, the one that ends over its place.
  for (const p of roundMen([from[0], from[2]], to, r)) pts.push([p[0], level, p[1], 0]);
  const turnOn = pts.length - 1;
  if (level > end[1] + 1e-6) pts.push([end[0], end[1], end[2], 0]);
  if (!heads) return { pts, turnOn };
  // The level legs against the heads: over the highest it meets. (Only a higher head lifts it again, so this ends.)
  let top = -Infinity;
  let px = from[0];
  let pz = from[2];
  for (let i = first; i <= turnOn; i++) {
    const met = headTopOnLeg(heads, px, level, pz, pts[i][0], level, pts[i][2], hh, hr, LET_GO.sampleM);
    if (met > top) top = met;
    px = pts[i][0];
    pz = pts[i][2];
  }
  if (top > over) return liftedWay(list, t, st, to, endQ, heads, top, start);
  if (start || !wayMeetsAHead(heads, from, pts, hh, hr)) return { pts, turnOn };
  for (let k = 1; k <= WAY_ASIDE.rings; k++) {
    const d = k * WAY_ASIDE.stepM;
    for (let j = 0; j < WAY_ASIDE.ways; j++) {
      const a = (2 * Math.PI * j) / WAY_ASIDE.ways;
      const q: Vec3 = [from[0] + d * Math.cos(a), from[1], from[2] + d * Math.sin(a)];
      // Aside, it comes no nearer a man's post than roundMen lets a way come, or (begun nearer: over his
      // shoulders, by his head) no nearer than it is.
      if (MEN_SOLIDS.some((m) => farFromLeg([m.x, m.z], [from[0], from[2]], [q[0], q[2]]) < Math.min(m.r + r + LET_GO.manClearM, hyp2(from[0] - m.x, from[2] - m.z)) - 1e-9)) continue;
      if (headTopOnLeg(heads, from[0], from[1], from[2], q[0], q[1], q[2], hh, hr, LET_GO.sampleM) !== -Infinity) continue;
      // The leg aside: clear of what stands, and not into the table's side.
      let clear = true;
      for (let i = 1; i <= k && clear; i++) {
        const x = from[0] + (q[0] - from[0]) * (i / k);
        const z = from[2] + (q[2] - from[2]) * (i / k);
        if (!clearBy(st, x, z, r, LET_GO.standClearM, from[1] - half)) clear = false;
        else if (!onFelt(x, z, r) && hyp2(x, z) - r < TABLE.radius && from[1] - half < railY + LET_GO.liftClearM) clear = false;
      }
      if (!clear) continue;
      const on = liftedWay(list, t, st, to, endQ, heads, -Infinity, q);
      if (wayMeetsAHead(heads, q, on.pts, half, r)) continue;
      on.pts.unshift([q[0], q[1], q[2], 0]);
      return { pts: on.pts, turnOn: on.turnOn < 0 ? -1 : on.turnOn + 1 };
    }
  }
  return { pts, turnOn };
};
/** A place under a man's head, for the glass's way down: read every `stepM` from the felt up to `topM` (over any seated head). */
const UNDER_HEAD = { topM: 1.8, stepM: 0.02 } as const;
/** The places aside a way is tried from when it would go through a head: `ways` round, every `stepM` out to `rings` of them. */
const WAY_ASIDE = { ways: 8, stepM: 0.04, rings: 8 } as const;
/** True when a way from `from` through `pts` would carry the thing (`r` wide, `half` tall from its middle) through a drawn head. */
const wayMeetsAHead = (heads: HeadsSaid, from: Vec3, pts: readonly Pt[], half: number, r: number): boolean => {
  let px = from[0];
  let py = from[1];
  let pz = from[2];
  for (const p of pts) {
    if (headTopOnLeg(heads, px, py, pz, p[0], p[1], p[2], half, r, LET_GO.sampleM) !== -Infinity) return true;
    px = p[0];
    py = p[1];
    pz = p[2];
  }
  return false;
};
/**
 * THE REST STEP'S WAY FROM UNDER A HEAD (the lead's B3724 (2), Dec 8, 2026). A thing let go that lies where it
 * may not stay under a man's leaning head (Sal's is over the felt at 0.93 m in a night), with a bought thing
 * standing between it and its home, was lifted over that thing straight up through his head (MEASURED: your
 * glass, the two cards and the refused keys, up to 19 of 27 places by Sal's edge, 6 ticks with the middle in
 * his head). Its way is found from a place aside: at its own height, then from up to `lifts` lifts of `stepM`
 * at its place, none into a head; a leg aside begun nearer a standing thing than a leg may come goes no nearer
 * than it began (as at a man's post). The search is spread over the ticks after the one that found the way
 * meets a head (asideStep: one lift a tick, and at most one way on from a place aside read in a tick), the
 * thing lying where it is until a clear way is found; with none at any lift it lies there and the rest step
 * tries again (LET_GO.tries). "A way that lifts a thing straight up through a head is never the answer."
 */
const REST_ASIDE = { lifts: 6, stepM: 0.03 } as const;
const REST_ASIDE_PER = WAY_ASIDE.ways * WAY_ASIDE.rings;
/** What a way takes the thing as (liftedWay's own reading): its reach and half height, and those the heads are read with. */
const wayDimsOf = (t: Thing, to: Flat, endQ: Quat, heads: HeadsSaid): { r: number; half: number; hr: number; hh: number } => {
  const ghost = ghostAt(t, to, endQ);
  const turns = turnBetween(qUnit(t.q), qUnit(endQ)) > 1;
  const size = kindOf(t.kind).size;
  const ball = hyp3(size[0], size[1], size[2]) / 2;
  const r = turns ? ball : Math.max(reachOf(t), reachOf(ghost));
  const half = turns ? ball : Math.max(halfTallOf(t), halfOf(ghost));
  const tight = headTopOnLeg(heads, t.p[0], t.p[1], t.p[2], t.p[0], t.p[1], t.p[2], half, r, LET_GO.sampleM) !== -Infinity;
  return { r, half, hr: tight ? radiusOf(t) : r, hh: tight ? halfOf(t) : half };
};
/**
 * One tick of the search from place number `c` on (a lift's `REST_ASIDE_PER` places, lift after lift). `way`:
 * the clear way found. Else `next`: the place to go on from on the next tick, or -1 when no lift is left.
 */
const asideStep = (list: readonly Thing[], t: Thing, st: readonly Standing[], to: Flat, endQ: Quat, heads: HeadsSaid, c: number): { way: { pts: Pt[]; turnOn: number } | null; next: number } => {
  const { r, half, hr, hh } = wayDimsOf(t, to, endQ, heads);
  const from = t.p;
  const railY = TABLE.feltY + TABLE.railRise;
  const pass = Math.floor(c / REST_ASIDE_PER);
  if (!(pass >= 0) || pass > REST_ASIDE.lifts) return { way: null, next: -1 };
  const ay = from[1] + pass * REST_ASIDE.stepM;
  if (pass > 0 && headTopOnLeg(heads, from[0], from[1], from[2], from[0], ay, from[2], hh, hr, LET_GO.sampleM) !== -Infinity) return { way: null, next: -1 };
  const c0 = clearanceAt(st, from[0], from[2], r, ay - half);
  for (let n = c - pass * REST_ASIDE_PER; n < REST_ASIDE_PER; n++) {
    const k = Math.floor(n / WAY_ASIDE.ways) + 1;
    const d = k * WAY_ASIDE.stepM;
    const a = (2 * Math.PI * (n % WAY_ASIDE.ways)) / WAY_ASIDE.ways;
    const q: Vec3 = [from[0] + d * Math.cos(a), ay, from[2] + d * Math.sin(a)];
    if (MEN_SOLIDS.some((m) => farFromLeg([m.x, m.z], [from[0], from[2]], [q[0], q[2]]) < Math.min(m.r + r + LET_GO.manClearM, hyp2(from[0] - m.x, from[2] - m.z)) - 1e-9)) continue;
    if (headTopOnLeg(heads, from[0], ay, from[2], q[0], q[1], q[2], hh, hr, LET_GO.sampleM) !== -Infinity) continue;
    let clear = true;
    for (let i = 1; i <= k && clear; i++) {
      const x = from[0] + (q[0] - from[0]) * (i / k);
      const z = from[2] + (q[2] - from[2]) * (i / k);
      if (c0 >= LET_GO.standClearM ? !clearBy(st, x, z, r, LET_GO.standClearM, ay - half) : clearanceAt(st, x, z, r, ay - half) < c0 - 1e-9) clear = false;
      else if (!onFelt(x, z, r) && hyp2(x, z) - r < TABLE.radius && ay - half < railY + LET_GO.liftClearM) clear = false;
    }
    if (!clear) continue;
    // The one way on read in this tick.
    const on = liftedWay(list, t, st, to, endQ, heads, -Infinity, q);
    if (wayMeetsAHead(heads, q, on.pts, half, r)) return { way: null, next: pass * REST_ASIDE_PER + n + 1 };
    on.pts.unshift([q[0], q[1], q[2], 0]);
    if (pass > 0) on.pts.unshift([from[0], ay, from[2], 0]);
    return { way: { pts: on.pts, turnOn: on.turnOn < 0 ? -1 : on.turnOn + (pass > 0 ? 2 : 1) }, next: -1 };
  }
  return { way: null, next: pass < REST_ASIDE.lifts ? (pass + 1) * REST_ASIDE_PER : -1 };
};
/**
 * The rest step's way over what stands between: begun now where it meets no head (and with no heads handed
 * on, as ever). Where it would carry the thing through a head, no way is begun: the place it is to go to is
 * kept (`letGoAside`) and stepLetGoRest searches from the next tick on. True when a way was begun.
 */
const startRestOver = (things: ThingsSlice, list: readonly Thing[], t: Thing, goal: { at: Flat; q: Quat }, heads: HeadsSaid | undefined): boolean => {
  const st = standingOf(list, t);
  if (!heads) {
    const over = liftedWay(list, t, st, goal.at, goal.q);
    startGoWay(things, t, over.pts, goal.q, over.turnOn);
    return true;
  }
  // (`start` at its own place: over the heads on its level stretch, with no search aside in this tick.)
  const over = liftedWay(list, t, st, goal.at, goal.q, heads, -Infinity, [t.p[0], t.p[1], t.p[2]]);
  const dims = wayDimsOf(t, goal.at, goal.q, heads);
  if (!wayMeetsAHead(heads, t.p, over.pts, dims.hh, dims.hr)) {
    startGoWay(things, t, over.pts, goal.q, over.turnOn);
    return true;
  }
  t.data.letGoAside = JSON.stringify({ at: goal.at, q: goal.q, c: 0 });
  return false;
};

/**
 * Where a thing that cannot stay goes: its home if it is free; else the free place nearest its home and within
 * LET_GO.nearHomeM of it; else the free place nearest where it is, within LET_GO.nearHomeM of that and no
 * farther from its home than it is now (null with none: the caller lets it fall, or leaves it, where it is).
 * With no home, the free place nearest where it is.
 */
const goalOf = (list: readonly Thing[], t: Thing, home: Home): { at: Flat; q: Quat } | null => {
  const q = home ? qUnit(home.q) : qLying(yawOf(t.q));
  if (home && groundAt(home.at[0], home.at[1]).name === "felt" && placeFree(list, t, home.at, q)) return { at: home.at, q };
  if (!home) {
    const at = freeGridPlaceNear(list, t, q, [t.p[0], t.p[2]]);
    return at ? { at, q } : null;
  }
  const now = hyp2(t.p[0] - home.at[0], t.p[2] - home.at[1]);
  const nearer = (x: number, z: number): boolean => hyp2(x - home.at[0], z - home.at[1]) <= now;
  const at = freeGridPlaceNear(list, t, q, home.at, LET_GO.nearHomeM) ?? freeGridPlaceNear(list, t, q, [t.p[0], t.p[2]], LET_GO.nearHomeM, nearer);
  return at ? { at, q } : null;
};

/**
 * Whether a place on the felt is under a man's drawn head, for a thing `r` wide and `tall` half high: read from
 * the felt to the head's own top (UNDER_HEAD), as a leg straight down onto the place goes.
 */
const isUnderAHead = (heads: HeadsSaid | undefined, x: number, z: number, r: number, tall: number): boolean => {
  if (heads === undefined) return false;
  // First by the head's middle alone: farther from it, flat, than its longest half size and the thing's reach, no part of it is over the place.
  let near = false;
  for (let i = 0; i < heads.length && !near; i++) {
    const h = heads[i];
    if (!h || !h.p || !h.halfM) continue;
    near = hyp2(x - h.p[0], z - h.p[2]) < Math.max(h.halfM[0], h.halfM[1], h.halfM[2]) + r + LET_GO.manClearM;
  }
  return near && headTopOnLeg(heads, x, TABLE.feltY + tall, z, x, UNDER_HEAD.topM, z, tall, r, UNDER_HEAD.stepM) !== -Infinity;
};
// B11650. A bought glass may have no clear felt in the player's reach. The padded rim
// is a last resort, and only where the WHOLE base fits on it, not straddling the step.
const boughtGlass = (t: Thing): boolean =>
  t.kind === "glass" && t.owner === "You" && typeof t.data.bought === "string" && !t.data.tip &&
  qTurn(qUnit(t.q), [0, 1, 0])[1] > 0.99999;

// B12357 G3. A grip is not a table support. But a glass being put down
// must not slide through it or finish inside it. Keep this local to the
// release: an object lifted clear leaves the felt underneath available.
const besideGlass = (list: readonly Thing[], t: Thing, base: number): Standing[] => {
  const held: Standing[] = [];
  const rim = base + 2 * halfOf(t);
  for (const g of list) {
    if (!g || g.heldBy === null || g.id === t.id || g.where !== "hand" || !hasKind(g.kind)) continue;
    const half = halfTallOf(g);
    const top = g.p[1] + half;
    if (top <= base || g.p[1] - half >= rim) continue;
    const { c, r, poly } = keptOutlineOf(g).stand;
    held.push({ id: g.id, x: c[0], z: c[1], top, r, poly });
  }
  return held;
};

const glassSpace = (t: Thing, at: Flat, q: Quat, blockers: readonly Blocker[], heads?: HeadsSaid): boolean => {
  const upright = ghostAt(t, at, q);
  const r = Math.max(radiusOf(t), reachOf(upright));
  const d = hyp2(...at);
  if (!onFelt(...at, r) && !(d - r >= TABLE.feltRadius && d + r <= TABLE.radius)) return false;
  if (isUnderAHead(heads, at[0], at[1], r, halfOf(t))) return false;
  return leastGapTo(footprintOf(upright), at, r, blockers, LANDING.clearM) >= LANDING.clearM;
};

/** Read-only. The mouse hand tries reachable felt first. Once the grip is gone,
 * prefer the shorter clear path to either support, with ties going to felt. */
export const boughtGlassPlace = (list: readonly Thing[], id: string, near: Flat,
  reaches: (centre: Vec3, overY: number) => boolean, heads?: HeadsSaid,
  preference: "felt-first" | "nearest" = "felt-first", arms?: GlassArms): { centre: Vec3; overY: number } | null => {
  const t = list.find(g => g.id === id);
  if (!t || !boughtGlass(t) || t.heldBy === null || !near.every(Number.isFinite)) return null;
  const q = qLying(yawOf(t.q));
  const from: Flat = [t.p[0], t.p[2]];
  const tall = halfOf(t);
  const r = radiusOf(t);
  const blocked = blockersOf(list, false, new Set([id]));
  const feltGrips = besideGlass(list, t, TABLE.feltY);
  let railGrips: Standing[] | undefined;
  const along = list.filter(g => g.id !== id && hasKind(g.kind) && standsYet(g)).map(g => ({
    at: [g.p[0], g.p[2]] as Flat, top: g.p[1] + halfOf(g), reach: reachOf(g),
  }));
  const way = (at: Flat): { centre: Vec3; overY: number } | null => {
    if (!glassSpace(t, at, q, blocked, heads) || passesAMan(from, at, r)) return null;
    const base = groundAt(...at).y;
    const grips = base === TABLE.feltY ? feltGrips : (railGrips ??= besideGlass(list, t, base));
    if (!clearBy(grips, at[0], at[1], r, LANDING.clearM)) return null;
    const centre: Vec3 = [at[0], base + tall, at[1]];
    let overY = Math.max(t.p[1], centre[1] + LET_GO.standClearM);
    for (const g of along) {
      if (g.top + tall + LET_GO.standClearM <= overY) continue;
      if (farFromLeg(g.at, from, at) < r + g.reach + LET_GO.standClearM)
        overY = g.top + tall + LET_GO.standClearM;
    }
    for (const g of grips) {
      if (g.top + tall + LET_GO.standClearM <= overY) continue;
      if (farFromLeg([g.x, g.z], from, at) < r + g.r + LET_GO.standClearM)
        overY = g.top + tall + LET_GO.standClearM;
    }
    if (arms) {
      const lift = glassLift(arms, t.p, centre, overY, r, tall);
      if (lift === null) return null;
      overY = lift;
    }
    if (heads && (headTopOnLeg(heads, from[0], t.p[1], from[1], from[0], overY, from[1], tall, r, LET_GO.sampleM) !== -Infinity ||
        headTopOnLeg(heads, from[0], overY, from[1], at[0], overY, at[1], tall, r, LET_GO.sampleM) !== -Infinity)) return null;
    return reaches(centre, overY) ? { centre, overY } : null;
  };
  const here = way(near);
  if (here) return here;
  const mid = (TABLE.feltRadius + TABLE.radius) / 2;
  const felt = freeGridPlaceNear(list, t, q, near, Infinity, (x, z) => way([x, z]) !== null);
  const onCloth = felt && way(felt);
  if (mid + r > TABLE.radius || (onCloth && preference === "felt-first")) return onCloth;
  const distance = (at: Flat) => hyp2(near[0] - at[0], near[1] - at[1]);
  const limit = felt ? distance(felt) : Infinity;
  // The closest point on the circle is along the radius under the hand.
  // Each pair after it is farther away; do not scan the far side for a tie.
  if (limit <= Math.abs(mid - hyp2(...near))) return onCloth;
  const a = Math.atan2(near[0], near[1]);
  const n = Math.ceil(Math.PI * mid / LET_GO.gridM);
  for (let k = 0; k < n * 2; k++) {
    const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / n;
    const at: Flat = [mid * Math.sin(b), mid * Math.cos(b)];
    if (distance(at) >= limit) break;
    const candidate = way(at);
    if (candidate) return candidate;
  }
  return onCloth;
};

/** A slow release, including loss of tracking. For an upright bought glass
 * choose the landing BEFORE lowering it: the ordinary slide avoids things
 * standing up, but would run the base through money or the house card. */
const glassDown = (things: ThingsSlice, t: Thing, heads?: HeadsSaid, arms?: GlassArms): void => {
  const list = things.list;
  const clear = boughtGlass(t)
    ? boughtGlassPlace(list, t.id, [t.p[0], t.p[2]], () => true, heads, "nearest", arms)
    : null;
  t.data.tip = false;
  const up = qLying(yawOf(t.q));
  t.q = up;
  if (clear) {
    const { centre: [x, y, z], overY } = clear;
    const pts: Pt[] = [];
    if (x !== t.p[0] || z !== t.p[2]) {
      if (overY > t.p[1]) pts.push([t.p[0], overY, t.p[2], 0]);
      pts.push([x, overY, z, 0]);
    }
    pts.push([x, y, z, 0]);
    startGoWay(things, t, pts, up);
    return;
  }
  const held = besideGlass(list, t, TABLE.feltY);
  const st = standingOf(list, t);
  st.push(...held);
  const r = reachOf(t);
  // A place under a man's drawn head (the lead's B3132, (c), Dec 7, 2026): the leg down onto it would carry the
  // glass through his head, so the glass does not go down there but on the nearest place that is not under one.
  // Read from the felt to the head's own top, as wide and as tall as the glass stands.
  const tall = halfOf(ghostAt(t, [t.p[0], t.p[2]], up));
  const underAHead = (x: number, z: number): boolean => isUnderAHead(heads, x, z, r, tall);
  // Under the hand, on the felt.
  let down: Flat = [t.p[0], t.p[2]];
  const far = hyp2(down[0], down[1]);
  const most = TABLE.feltRadius - r - LET_GO.edgeM - 1e-6;
  if (far > most) down = [(down[0] * most) / far, (down[1] * most) / far];
  // Not onto a standing thing, and not under a man's head: the nearest place beside it.
  if (clearanceAt(st, down[0], down[1], r) < LET_GO.standClearM || underAHead(down[0], down[1])) {
    // The grid's cells in square rings out from the place, so that a near free cell ends the search: the cell it
    // gives is the one the whole grid read in rows gave (the nearest; of equally near ones the first in x, then z).
    const g = LET_GO.gridM;
    let bx = 0;
    let bz = 0;
    let least = Infinity;
    const n = Math.ceil(TABLE.feltRadius / g);
    const cx = Math.round(down[0] / g);
    const cz = Math.round(down[1] / g);
    for (let k = 0; k <= 2 * n + 1 && (k - 1) * g <= least; k++) {
      for (let ix = cx - k; ix <= cx + k; ix++) {
        if (ix < -n || ix > n) continue;
        const edge = ix === cx - k || ix === cx + k;
        for (let iz = cz - k; iz <= cz + k; iz += edge || k === 0 ? 1 : 2 * k) {
          if (iz < -n || iz > n) continue;
          const x = ix * g;
          const z = iz * g;
          const d = hyp2(x - down[0], z - down[1]);
          if (d > least || (d === least && (ix > bx || (ix === bx && iz >= bz)))) continue;
          if (!onFelt(x, z, r) || clearanceAt(st, x, z, r) < LET_GO.routeClearM || underAHead(x, z)) continue;
          least = d;
          bx = ix;
          bz = iz;
        }
      }
    }
    if (least < Infinity) down = [bx * g, bz * g];
  }
  const pts: Pt[] = liftedWay(list, t, st, down, up, heads).pts;
  const there = ghostAt(t, down, up);
  there.p[1] = supportY(list, t, down[0], down[1]) + halfOf(there);
  const clearOfGrip = (x: number, z: number) => clearBy(held, x, z, r, LANDING.clearM);
  if (!liesFree(list, there) || !clearOfGrip(...down)) {
    const free = freeGridPlaceNear(list, t, up, down, Infinity,
      heads || held.length ? (x, z) => clearOfGrip(x, z) && !underAHead(x, z) : undefined);
    if (free) {
      const around = standingOf(list, there, true);
      around.push(...held);
      const way = slideWay(around, down, free, r);
      if (way) for (const p of way) pts.push([p[0], supportY(list, t, p[0], p[1]) + halfOf(there), p[1], 1]);
      else {
        // No way on the felt: over what stands between, from where it is.
        t.data.letGoLifted = Number(t.data.letGoLifted ?? 0) + 1;
        pts.length = 0;
        pts.push(...liftedWay(list, t, st, free, up, heads).pts);
      }
    }
  }
  startGoWay(things, t, pts, up);
};

/**
 * The trial (LET_GO_TRIAL): the thing stays where it is, still, on a way of no length (so no fall steps it and
 * no hand's push moves it), with the number of the share whose fall is owed and the speed the hand gave it.
 */
const stayOwed = (things: ThingsSlice, t: Thing, next: number, said: string): void => {
  t.heldBy = null;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  startGoWay(things, t, [[t.p[0], t.p[1], t.p[2], 0]], t.q);
  t.data.goN = LET_GO.shares.length + 2;
  t.where = "air";
  t.data.letGoOwed = next;
  t.data.letGoOwedV = said;
};
/** No speed keeps it on the felt and off what stands there: it goes to its home, over what stands between. */
const goHomeUnlet = (things: ThingsSlice, t: Thing, why: string | null, home: Home, st: readonly Standing[], heads?: HeadsSaid): void => {
  t.data.letGoRule = `no fall is let: let go with no speed, ${why}`;
  const goal = goalOf(things.list, t, home);
  if (!goal) {
    dropAs(t, [0, 0, 0], [0, 0, 0]);
    return;
  }
  const way = liftedWay(things.list, t, st, goal.at, goal.q, heads);
  if (kindOf(t.kind).tips) t.data.tip = false;
  startGoWay(things, t, way.pts, goal.q, way.turnOn);
};

/**
 * A hand lets one of the five things go (queries.ts, release): false when `t` is none of them, and the caller
 * drops it as before. `home` is where it belongs (queries.ts, homeOf).
 */
export const letGo = (things: ThingsSlice, t: Thing, v: Vec3, w: Vec3, home: Home, clock: ClockNumbers = clockNumbers(), heads?: HeadsSaid, fromHand = false, glassGuard?: () => GlassArms): boolean => {
  if (!isLetGoThing(t)) return false;
  // A GLASS THROWN ON PURPOSE FLIES (the lead's B8064, Dec 15, 2026: "keep glass gentle set-down but supersede
  // B3359 for a deliberate fast throw, so a thrown drink can hit a man, splash, break"). Let go by a hand whose
  // mean speed over its last ticks (queries.ts, throwOf) is GLASS_THROW.mps or more, the glass is none of the
  // let-go things on this let-go: the caller lets it fly as any thing (queries.ts, release, dropFree). Slower,
  // it is stood on the felt as before. A hand the source lost lets go with no speed (index.ts), so a glass in
  // it is stood down.
  if (t.kind === "glass" && hyp3(v[0], v[1], v[2]) >= GLASS_THROW.mps) return false;
  // Check again at finger-open: a moving stack or a head can invalidate the plan.
  // Never snap a flying, tipped or tracking-lost glass to this surface.
  const arms = boughtGlass(t) ? glassGuard?.() : undefined;
  if (fromHand && boughtGlass(t) && hyp3(...v) < 0.02 && hyp3(...w) < 0.1) {
    const at: Flat = [t.p[0], t.p[2]];
    const above = t.p[1] - halfOf(t) - groundAt(...at).y;
    const q = qLying(yawOf(t.q));
    if (above >= -1e-6 && above <= 0.0025 &&
        clearBy(besideGlass(things.list, t, groundAt(...at).y), at[0], at[1], radiusOf(t), LANDING.clearM) &&
        (!arms || glassLift(arms, t.p, [t.p[0], t.p[1] - above, t.p[2]], t.p[1], radiusOf(t), halfOf(t)) !== null) &&
        glassSpace(t, at, q, blockersOf(things.list, false, new Set([t.id])), heads)) {
      forget(t);
      delete t.data.letGoRule;
      layAt(things, t, ...at, q);
      return true;
    }
  }
  t.data.letGo = true;
  t.data.letGoTries = 0;
  if ("letGoRule" in t.data) delete t.data.letGoRule;
  // THE PLAYER'S ROLL TOSSED AT A MAN FLIES (the lead's B8263, Dec 16, 2026; rolltoss.ts, the joiner's): the caller
  // lets it fly (queries.ts, release, dropFree). It stays a let-go thing, so it goes no faster than SIM.letGoSpeed
  // and, come to lie, is under stepLetGoRest; and it is marked as the game's refused roll is (sendRefusedHome), so
  // one that hit no man and lies past the player's line is sent home and is never his bet. Any other let-go: below.
  if (rollTossedAt(t, v) !== null) {
    t.data.letGoRefused = true;
    return false;
  }
  if (t.kind === "glass") {
    glassDown(things, t, heads, arms);
    return true;
  }
  // The felt-only landing search below assumes a fall can still end on top.
  // If the player already lowered the whole guide past the rail and opened
  // over bare floor, let gravity finish that drop. A lost controller, a
  // normal toss above the table and all named placements keep their rules.
  if (fromHand && isLow(t.kind) && t.owner === "You" && t.id === t.kind &&
      t.p[1] + halfTallOf(t) < TABLE.feltY && hyp2(t.p[0], t.p[2]) > TABLE.radius + reachOf(t) &&
      groundAt(t.p[0], t.p[2]).name === "floor" && footprintOf(t).every(p => groundAt(...p).name === "floor")) {
    dropAs(t, clampVelocity(v, SIM.letGoSpeed), w);
    return true;
  }
  const st = standingOf(things.list, t);
  const most = clampVelocity(v, SIM.letGoSpeed);
  // Let go with no speed and no spin, every share is the same fall: it is played once, as the last share.
  const still = most[0] === 0 && most[1] === 0 && most[2] === 0 && w[0] === 0 && w[1] === 0 && w[2] === 0;
  // Why the last share, a fall with no speed, is not let fall: the rule that sends it home (B1865, 2).
  let why: string | null = null;
  for (let i = still ? LET_GO.shares.length - 1 : 0; i < LET_GO.shares.length; i++) {
    const share = LET_GO.shares[i]!;
    const tryV: Vec3 = [most[0] * share, most[1] * share, most[2] * share];
    const tryW: Vec3 = [w[0] * share, w[1] * share, w[2] * share];
    why = whyNoFall(things, t, tryV, tryW, st, clock);
    if (why !== null) {
      // The trial (LET_GO_TRIAL): the next share's fall is owed to the next tick; the thing stays where it is.
      if (LET_GO_TRIAL.spread && i + 1 < LET_GO.shares.length) {
        stayOwed(things, t, i + 1, `${most[0]},${most[1]},${most[2]},${w[0]},${w[1]},${w[2]}`);
        t.data.letGoOwedNew = true;
        return true;
      }
      continue;
    }
    dropAs(t, tryV, tryW);
    return true;
  }
  goHomeUnlet(things, t, why, home, st, heads);
  return true;
};

/**
 * A hand lets a thing go and names the place it sends it to (the lead's B1908 (2), way (a), Dec 6, 2026: "the
 * table's let-go takes the place the hand names ... and brings the thing there on a computed way, as it
 * already does for a thing's home; the hand makes its stroke at a set speed and asks nothing of the table
 * inside a tick"). `to` is a place on the felt where the thing may lie turned `q` (queries.ts, releaseTo,
 * finds it). The way: level at the hand's height, or first up to where its underside is LET_GO.liftClearM
 * over the top of every thing that stands or lies within its own reach of the way (and over all that lies
 * lower than a pile), round the men (roundMen), and straight down onto the place. It turns on the last level
 * leg. No fall is played ahead and no outline is read: each thing by its middle, its radius and its top. One
 * of the five let-go things keeps the rule of the rest (stepLetGoRest) as after any let-go. False, with
 * nothing written, when `to` is not on the felt.
 */
export const sendTo = (things: ThingsSlice, t: Thing, asked: Flat, q: Quat, heads?: HeadsSaid): boolean => {
  if (!t || !hasKind(t.kind) || !Number.isFinite(asked[0]) || !Number.isFinite(asked[1]) || groundAt(asked[0], asked[1]).name !== "felt") return false;
  return sendAlong(things, t, asked, q, heads, false);
};

/** Only the table may choose a correction along the rail. Never substitute a
 * different felt destination, which can change the meaning of a release. */
export const clearRailDrop = (things: ThingsSlice, t: Thing, heads?: HeadsSaid): boolean => {
  const yaw = yawOf(t.q);
  const q = qLying(yaw, true);
  const size = kindOf("stack").size;
  const reach = hyp3(size[0], size[1], size[2]) / 2;
  const at = railFreeNear(things.list, t, yaw, ([x, z]) => !isUnderAHead(heads, x, z, reach, size[1] / 2));
  return at !== null && sendAlong(things, t, at, q, heads, true);
};

const sendAlong = (things: ThingsSlice, t: Thing, asked: Flat, q: Quat, heads: HeadsSaid | undefined, rail: boolean): boolean => {
  const list = things.list;
  const endQ = qUnit(q);
  // THE LEG DOWN ONTO A PLACE UNDER A HEAD (the lead's B3172 (6), Dec 7, 2026). The leg straight down onto a place
  // under a man's drawn head goes through his head. As your glass is not stood under one (glassDown): the thing
  // is sent to the nearest free place that is not under a head. With no such place, to the place asked.
  let to: Flat = asked;
  if (heads && !rail) {
    const lying = ghostAt(t, asked, endQ);
    const wide = turnBetween(qUnit(t.q), endQ) > 1 ? hyp3(kindOf(t.kind).size[0], kindOf(t.kind).size[1], kindOf(t.kind).size[2]) / 2 : Math.max(reachOf(t), reachOf(lying));
    const tall = halfOf(lying);
    if (isUnderAHead(heads, asked[0], asked[1], wide, tall)) {
      const free = freeGridPlaceNear(list, t, endQ, asked, Infinity, (x, z) => !isUnderAHead(heads, x, z, wide, tall));
      if (free) to = free;
    }
  }
  const ghost = ghostAt(t, to, endQ);
  const turns = turnBetween(qUnit(t.q), endQ) > 1;
  const size = kindOf(t.kind).size;
  const ball = hyp3(size[0], size[1], size[2]) / 2;
  const r = turns ? ball : Math.max(reachOf(t), reachOf(ghost));
  const half = turns ? ball : Math.max(halfTallOf(t), halfOf(ghost));
  const endY = supportY(list, t, to[0], to[1]) + halfOf(ghost);
  // The way from a place (where the thing is, or a place aside of it), and whether it meets a head.
  const wayFrom = (sx: number, sy: number, sz: number): { pts: Pt[]; turnOn: number; meets: boolean } => {
    const from: Flat = [sx, sz];
    const legs: Flat[] = [from, ...roundMen(from, to, r)];
    let most = TABLE.feltY + LET_GO.pileM;
    for (const g of list) {
      if (!g || g === t || !hasKind(g.kind) || g.where !== "table" || g.heldBy !== null) continue;
      const top = g.p[1] + halfOf(g);
      if (top <= most) continue;
      const reach = radiusOf(g) + r + LET_GO.standClearM;
      let near = false;
      for (let i = 1; i < legs.length && !near; i++) near = farFromLeg([g.p[0], g.p[2]], legs[i - 1]!, legs[i]!) < reach;
      // A LONG THING IS NOT ITS ROUND (Dec 15, 2026). `radiusOf` is half a thing's SHORTER side: a banded stack
      // (134 by 63 mm) was read as a round of 31.5 mm, so a way that passed its long end was not lifted over it.
      // MEASURED (tests/table.namedplace, a stack sent to (0.25, -0.02) with Donnie's piles off his resting
      // hand): it went level 30 mm over the felt through the two top stacks of his pile of eight, 12 and 18 mm
      // under their tops, on two ticks. So a thing longer than its round is read by its outline as it lies.
      if (!near && kindOf(g.kind).shape !== "disc") {
        const poly = keptOutlineOf(g).b.poly;
        for (let i = 1; i < legs.length && !near; i++) {
          const a = legs[i - 1]!;
          const b = legs[i]!;
          near = gapBetween(poly, [[a[0], a[1]], [b[0], b[1]], [b[0] + 1e-7, b[1] + 1e-7]]) - r < LET_GO.standClearM;
        }
      }
      if (near) most = top;
    }
    let high = Math.max(sy, most + half + LET_GO.liftClearM, endY);
    // A man's drawn head on the level stretch (the lead's B3087 (4)): it goes over the head's top, as over a
    // thing that stands between. Once for each man at the most: only a higher head lifts it again. Read as
    // liftedWay reads it (as the hand kept it, where the wider reading has it in a head at its start).
    let hr = r;
    let hh = half;
    if (heads) {
      const tight = headTopOnLeg(heads, sx, sy, sz, sx, sy, sz, half, r, LET_GO.sampleM) !== -Infinity;
      if (tight) {
        hr = radiusOf(t);
        hh = halfOf(t);
      }
      for (let k = 0; k < MEN_SOLIDS.length; k++) {
        let top = -Infinity;
        for (let i = 1; i < legs.length; i++) {
          const met = headTopOnLeg(heads, legs[i - 1]![0], high, legs[i - 1]![1], legs[i]![0], high, legs[i]![1], hh, hr, LET_GO.sampleM);
          if (met > top) top = met;
        }
        if (top === -Infinity) break;
        high = top + hh + LET_GO.liftClearM;
      }
    }
    const pts: Pt[] = [];
    if (high > sy + 1e-6) pts.push([sx, high, sz, 0]);
    for (let i = 1; i < legs.length; i++) pts.push([legs[i]![0], high, legs[i]![1], 0]);
    const turnOn = pts.length - 1;
    if (high > endY + 1e-6) pts.push([to[0], endY, to[1], 0]);
    // Whether it meets a head before its leg down. (The leg down onto a place under a head is not what sends the
    // thing aside: no place aside mends it. The place itself is chosen above so that it is not under one.)
    const down = heads !== undefined && high > endY + 1e-6 && headTopOnLeg(heads, to[0], high, to[1], to[0], endY, to[1], hh, hr, LET_GO.sampleM) !== -Infinity;
    return { pts, turnOn, meets: heads !== undefined && wayMeetsAHead(heads, [sx, sy, sz], down ? pts.slice(0, -1) : pts, hh, hr) };
  };
  let way = wayFrom(t.p[0], t.p[1], t.p[2]);
  // THE LEG UP THROUGH A HEAD (the lead's B3132, (c), Dec 7, 2026). Sent from under a head's bulge, the level
  // stretch is lifted over that head and the leg straight up to it goes through the head. As liftedWay does for a
  // thing that goes home: it first goes aside, level, to the nearest of WAY_ASIDE's places from which the
  // way, up to its leg down, is clear of every head, no nearer a man's post than a way comes (or than it is), over nothing that
  // stands as high as its underside and not into the table's side. With no such place the way stays as it is.
  if (way.meets && heads) {
    const railY = TABLE.feltY + TABLE.railRise;
    const sx = t.p[0];
    const sy = t.p[1];
    const sz = t.p[2];
    const tight = headTopOnLeg(heads, sx, sy, sz, sx, sy, sz, half, r, LET_GO.sampleM) !== -Infinity;
    const hr = tight ? radiusOf(t) : r;
    const hh = tight ? halfOf(t) : half;
    aside: for (let k = 1; k <= WAY_ASIDE.rings; k++) {
      const d = k * WAY_ASIDE.stepM;
      for (let j = 0; j < WAY_ASIDE.ways; j++) {
        const a = (2 * Math.PI * j) / WAY_ASIDE.ways;
        const qx = sx + d * Math.cos(a);
        const qz = sz + d * Math.sin(a);
        if (MEN_SOLIDS.some((m) => farFromLeg([m.x, m.z], [sx, sz], [qx, qz]) < Math.min(m.r + r + LET_GO.manClearM, hyp2(sx - m.x, sz - m.z)) - 1e-9)) continue;
        if (headTopOnLeg(heads, sx, sy, sz, qx, sy, qz, hh, hr, LET_GO.sampleM) !== -Infinity) continue;
        if (!onFelt(qx, qz, r) && hyp2(qx, qz) - r < TABLE.radius && sy - half < railY + LET_GO.liftClearM) continue;
        let clear = true;
        for (const g of list) {
          if (!g || g === t || !hasKind(g.kind) || g.where !== "table" || g.heldBy !== null) continue;
          if (g.p[1] + halfOf(g) <= sy - half) continue;
          if (farFromLeg([g.p[0], g.p[2]], [sx, sz], [qx, qz]) >= radiusOf(g) + r + LET_GO.standClearM) continue;
          clear = false;
          break;
        }
        if (!clear) continue;
        const on = wayFrom(qx, sy, qz);
        if (on.meets) continue;
        on.pts.unshift([qx, sy, qz, 0]);
        way = { pts: on.pts, turnOn: on.turnOn + 1, meets: false };
        break aside;
      }
    }
  }
  if (rail && way.meets) return false;
  const pts = way.pts;
  const turnOn = way.turnOn;
  if (isLetGoThing(t)) {
    t.data.letGo = true;
    t.data.letGoTries = 0;
  }
  if ("letGoRule" in t.data) delete t.data.letGoRule;
  if (kindOf(t.kind).tips) t.data.tip = false;
  startGoWay(things, t, pts, endQ, turnOn);
  return true;
};

/**
 * WHAT A RESTING THING'S LEAVING NEEDS, WORKED OUT ON THE TICKS BEFORE IT (the lead's B1972, 4: "no tick over
 * 2.0 ms in the 200 ticks after a button-up with the keys"). A thing that may not stay lies LET_GO.restTicks
 * ticks and then leaves; where to (goalOf) and by what way over the felt (slideWay) were both worked out on
 * the tick it left. Now the goal is worked out two ticks before, the way one tick before, and both are kept on
 * the thing as plain data (`letGoPlan`, one written word in the thing's own data in world.things, nothing
 * beside it and no map) with a word for where everything lay (stampOf). On the tick it leaves they are used only if that word is still the same: the same things in
 * the same places give the same goal and the same way. Otherwise both are worked out then, as before.
 */
interface Plan { goal: { at: Flat; q: Quat } | null; way?: Flat[] | null }
/**
 * Where every thing but `t` is, how it is turned and how high it reaches, `t`'s own place and its home, as one
 * word: every number itself, bit for bit (the lead's B2029, 3: "take the exact reading"), not sums of them.
 * The numbers are written into one kept row of doubles and the row's own bytes are the word, four letters a
 * number; two changes that cancel in a sum do not cancel here (tests/table.refusedkeys.test.ts).
 */
const STAMP_PER = 9;
let stampN = new Float64Array(0);
let stampW = new Uint16Array(stampN.buffer);
const stampOf = (list: readonly Thing[], t: Thing, home: Home): string => {
  const need = (list.length + 3) * STAMP_PER;
  if (stampN.length < need) {
    stampN = new Float64Array(need * 2);
    stampW = new Uint16Array(stampN.buffer);
  }
  const n = stampN;
  let k = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === t || !hasKind(g.kind)) continue;
    n[k] = g.p[0]; n[k + 1] = g.p[1]; n[k + 2] = g.p[2];
    n[k + 3] = g.q[0]; n[k + 4] = g.q[1]; n[k + 5] = g.q[2]; n[k + 6] = g.q[3];
    n[k + 7] = halfOf(g);
    n[k + 8] = i * 32 + (g.where === "table" ? 1 : 0) + (g.heldBy === null ? 2 : 0) + (g.data?.path ? 4 : 0) + (typeof g.data?.takeSince === "number" ? 8 : 0) + (g.data?.tip === true ? 16 : 0);
    k += STAMP_PER;
  }
  n[k] = t.p[0]; n[k + 1] = t.p[1]; n[k + 2] = t.p[2];
  n[k + 3] = t.q[0]; n[k + 4] = t.q[1]; n[k + 5] = t.q[2]; n[k + 6] = t.q[3];
  n[k + 7] = t.data?.tip === true ? 1 : 0;
  n[k + 8] = home ? 1 : 0;
  k += STAMP_PER;
  if (home) {
    n[k] = home.at[0]; n[k + 1] = home.at[1];
    n[k + 2] = home.q[0]; n[k + 3] = home.q[1]; n[k + 4] = home.q[2]; n[k + 5] = home.q[3];
    k += 6;
  }
  let word = "";
  const words = k * 4;
  for (let o = 0; o < words; o += 4096) word += String.fromCharCode.apply(null, stampW.subarray(o, Math.min(words, o + 4096)) as unknown as number[]);
  return word;
};
/** stampOf, for the row that two changes which cancel in a sum are seen (tests/table.refusedkeys.test.ts). */
export const letGoStampOf = stampOf;
/** The way home over the felt for a thing that is not flat, standing up as it will go (null: none), and what stands, the piles with it. */
const slideHomeOf = (list: readonly Thing[], t: Thing, goal: { at: Flat; q: Quat }, tipsUp: boolean): Flat[] | null => {
  const st = standingOf(list, t, true);
  if (tipsUp) t.data.tip = false;
  const r = Math.max(reachOf(t), reachOf(ghostAt(t, goal.at, goal.q)));
  if (tipsUp) t.data.tip = true;
  return slideWay(st, [t.p[0], t.p[2]], goal.at, r);
};
const forget = (t: Thing) => {
  for (const key of ["letGo", "letGoTries", "letGoRest", "letGoRefused", "letGoBack", "letGoPlan", "letGoStamp", "letGoOwed", "letGoOwedV", "letGoOwedNew", "letGoAside"]) if (key in t.data) delete t.data[key];
};
/**
 * The game refused what lies past the player's line (B1370, 1): each of his rolls (`what` "roll") or the keys
 * ("keys") lying there, in no hand and on no way, is no longer his move. It is marked as a let-go thing that
 * may not stay past the line, and `stepLetGoRest` sends it home. The ids marked.
 */
export const sendRefusedHome = (things: ThingsSlice, what: "roll" | "keys"): string[] => {
  const marked: string[] = [];
  for (const t of things.list) {
    if (!t || t.kind !== what || t.where !== "table" || t.heldBy !== null || t.data.path || GO_WAY_KEYS.some((key) => key in t.data)) continue;
    // A roll that is the pot's already, or another seat's, is not his move.
    if (what === "roll" && (t.owner !== "You" || t.data.spot !== "pile")) continue;
    if (!isPastLineOf("You", [t.p[0], t.p[2]])) continue;
    forget(t);
    t.data.letGo = true;
    t.data.letGoRefused = true;
    marked.push(t.id);
  }
  return marked;
};
/**
 * A BROKEN ROLL THAT LIES OUT OF THE DEALER'S REACH GOES BACK TO THE PLAYER'S ROLL PLACE (the lead's B9355, Dec 16,
 * 2026: "ordinary player roll home or nearest legitimately free collectable place visible to player, then actual
 * collection and change. No warping in grip, no teleport or forced release"). rollways.ts (`handOffHeldRolls`)
 * names it: a roll the game has broken, let go by the player after the dealer's hand missed it, come to lie at
 * rest in no hand where the dealer's scene says his hand does not reach. It is marked as a let-go thing that may
 * not stay where it lies (as the roll the game refused past his line is, `sendRefusedHome`), and `stepLetGoRest`
 * sends it on after LET_GO.restTicks by the let-go things' own way: a slide on the felt, or over what stands
 * between, to the roll place of its owner (queries.ts, homeOf) or, with that taken, to the free place nearest it.
 * It is no money and no move of his wherever it lies (money.ts, isBrokenRoll). False where it is in a hand, on a
 * way or not on the table: nothing is marked.
 */
export const sendBrokenRollBack = (t: Thing): boolean => {
  if (t.kind !== "roll" || t.where !== "table" || t.heldBy !== null || t.data.path || GO_WAY_KEYS.some((key) => key in t.data)) return false;
  forget(t);
  t.data.letGo = true;
  t.data.letGoBack = true;
  return true;
};

/** A hand takes the thing again: it is no longer a thing let go. */
export const forgetLetGo = (t: Thing): void => forget(t);

// Return the piece itself, not a payment or a stamped action by a man. An award
// supersedes this request; the floor and other active ways have their own rules.
const returnTakenCash = (things: ThingsSlice, t: Thing, tick: number, heads: HeadsSaid): void => {
  const d = t.data;
  if (t.owner !== null || d.spot !== "pot" || t.where === "away" || t.where === "floor" || t.where === "man") {
    delete d.potTakeRest;
    return;
  }
  if (t.heldBy !== null || t.where !== "table" || !t.asleep || d.path || d.letGo || d.potWait !== undefined || d.potThen !== undefined) {
    d.potTakeRest = 0;
    return;
  }
  if (hyp2(t.p[0], t.p[2]) <= LINE.radius) {
    delete d.potTakeRest;
    return;
  }
  d.potTakeRest = Number(d.potTakeRest) + 1;
  if (d.potTakeRest < LET_GO.restTicks) return;
  d.potTakeRest = 0;
  // Don't pull support out from under another piece, or plan over a heap still arriving.
  const list = things.list;
  for (const g of list) {
    if (!g || g === t) continue;
    if (g.data?.spot === "pot" && g.data.path) return;
    if (!standsYet(g) || g.p[1] <= t.p[1] || !hasKind(g.kind)) continue;
    // Overlapping corners of an adjacent pile do not necessarily hold it up.
    if (gapBetween(footprintOf(t), footprintOf(g)) === 0 && pileUnder(list, g) > pileUnder(list.filter((x) => x !== t), g)) return;
  }
  const { at, yaw } = freePotPlace(things, t, 0);
  const q = qLying(yaw);
  const way = liftedWay(list, t, standingOf(list, t, true), at, q, heads);
  const { hh, hr } = wayDimsOf(t, at, q, heads);
  if (wayMeetsAHead(heads, t.p, way.pts, hh, hr)) return;
  delete d.potTakeRest;
  startGoWay(things, t, way.pts, q, way.turnOn);
  d.pathT0 = tick;
};

/**
 * (iii) Every let-go thing that has come to lie this tick: it stays where it may (`liesFree`, its own home, or
 * the roll and the keys past the player's line), else it goes on to its home (or, with its home taken, to the
 * free place nearest it), the two cards by the way home of cards.ts where that
 * way passes no standing thing, the others by a slide on the felt. After `stepFreeThings`. The ids that went on.
 */
export const stepLetGoRest = (things: ThingsSlice, homeOf: (things: ThingsSlice, t: Thing) => Home, heads?: HeadsSaid, tick?: number): string[] => {
  const went: string[] = [];
  // Walked by its number and asked for its kind first: only the five kinds are ever marked let go (letGo,
  // liftedWay's caller, sendRefusedHome), and asking every thing of the list for `data.letGo` made 82 MB a
  // 7,200-tick night where nothing was let go (tests/table.steady-alloc.test.ts).
  const all = things.list;
  for (let i = 0; i < all.length; i++) {
    const t = all[i];
    // Only sayTaken arms a return. Check for the marker before reading its value:
    // probing the missing number on every idle pile allocates throughout the night.
    // An award can change the owner, so still let returnTakenCash clear that marker.
    if (t && tick !== undefined && heads && (t.kind === "stack" || t.kind === "roll") &&
        t.data && Object.hasOwn(t.data, "potTakeRest") && typeof t.data.potTakeRest === "number") {
      returnTakenCash(things, t, tick, heads);
    }
    if (!t || !KINDS_LET_GO.has(t.kind) || t.data?.letGo !== true || !hasKind(t.kind)) continue;
    // The trial (LET_GO_TRIAL): a fall is owed. One a tick, none on the tick it was let go (its first was played in it).
    if (t.data.letGoOwed !== undefined) {
      if (t.data.letGoOwedNew === true) {
        delete t.data.letGoOwedNew;
        continue;
      }
      const next = Number(t.data.letGoOwed);
      const said = String(t.data.letGoOwedV).split(",").map(Number);
      delete t.data.letGoOwed;
      delete t.data.letGoOwedV;
      // Taken again, or no longer on its way of no length: nothing is owed, it is as it is.
      if (t.heldBy !== null || t.where !== "air" || !t.data.path || typeof t.data.goN !== "number" || !(next >= 1) || !(next < LET_GO.shares.length) || said.length !== 6 || !said.every(Number.isFinite)) continue;
      dropGoWay(t);
      t.data.path = false;
      const share = LET_GO.shares[next]!;
      const tryV: Vec3 = [said[0]! * share, said[1]! * share, said[2]! * share];
      const tryW: Vec3 = [said[3]! * share, said[4]! * share, said[5]! * share];
      const st = standingOf(all, t);
      const why = whyNoFall(things, t, tryV, tryW, st, clockNumbers());
      if (why === null) dropAs(t, tryV, tryW);
      else if (next + 1 < LET_GO.shares.length) stayOwed(things, t, next + 1, said.join(","));
      else goHomeUnlet(things, t, why, homeOf(things, t), st, heads);
      continue;
    }
    if (t.heldBy !== null || t.where === "hand" || t.data.path || !t.asleep) {
      if ("letGoRest" in t.data) delete t.data.letGoRest;
      if ("letGoPlan" in t.data) delete t.data.letGoPlan;
      if ("letGoStamp" in t.data) delete t.data.letGoStamp;
      if ("letGoAside" in t.data) delete t.data.letGoAside;
      continue;
    }
    if (t.where !== "table") { forget(t); continue; } // on the floor: the rule of the strays (queries.ts, bringBackStrays)
    // Its way would go through a head (startRestOver): one tick of the search from a place aside (asideStep).
    // It lies where it is until a clear way is found; with none at any lift, the next try begins after its rest.
    if (typeof t.data.letGoAside === "string") {
      const kept = JSON.parse(t.data.letGoAside) as { at: Flat; q: Quat; c: number };
      const got = heads ? asideStep(things.list, t, standingOf(things.list, t), kept.at, kept.q, heads, kept.c) : null;
      if (got && got.way) {
        delete t.data.letGoAside;
        went.push(t.id);
        startGoWay(things, t, got.way.pts, kept.q, got.way.turnOn);
      } else if (got && got.next >= 0) {
        kept.c = got.next;
        t.data.letGoAside = JSON.stringify(kept);
      } else delete t.data.letGoAside;
      continue;
    }
    const home = homeOf(things, t);
    const atHome = home !== null && hyp2(t.p[0] - home.at[0], t.p[2] - home.at[1]) < 1e-4;
    const pastHisLine = (t.kind === "roll" || t.kind === "keys") && isPastLineOf("You", [t.p[0], t.p[2]]);
    // Past his line it is his move, and stays; refused by the game (sendRefusedHome) it may not stay there.
    const refused = pastHisLine && t.data.letGoRefused === true;
    // A broken roll out of the dealer's reach (sendBrokenRollBack) is no move of his and may not stay where it lies.
    const back = t.data.letGoBack === true;
    const hisMove = pastHisLine && !refused && !back;
    const tries = Number(t.data.letGoTries ?? 0);
    // liesFree is deliberately felt-only. A bought glass fully supported on
    // the rim must not start a second trip after its first few ticks at rest.
    if (t.data.on === "rail" && boughtGlass(t) &&
        Math.abs(t.p[1] - halfOf(t) - TABLE.feltY - TABLE.railRise) < 1e-6 &&
        glassSpace(t, [t.p[0], t.p[2]], t.q, blockersOf(all, false, new Set([t.id])), heads)) {
      forget(t);
      continue;
    }
    if (atHome || hisMove || tries >= LET_GO.tries || (!refused && !back && liesFree(things.list, t))) { forget(t); continue; }
    const tipsUp = kindOf(t.kind).tips && t.data.tip === true;
    const rested = Number(t.data.letGoRest ?? 0);
    const list = things.list;
    if (rested < LET_GO.restTicks) {
      t.data.letGoRest = rested + 1;
      // Ahead of the tick it leaves on (Plan): the goal two ticks before, the way over the felt one tick before.
      if (rested === LET_GO.restTicks - 2) {
        const goal = goalOf(list, t, home);
        t.data.letGoStamp = stampOf(list, t, home);
        const plan: Plan = { goal: goal ? { at: [goal.at[0], goal.at[1]], q: [goal.q[0], goal.q[1], goal.q[2], goal.q[3]] } : null };
        t.data.letGoPlan = JSON.stringify(plan);
      } else if (rested === LET_GO.restTicks - 1 && "letGoPlan" in t.data) {
        const plan = JSON.parse(String(t.data.letGoPlan)) as Plan;
        if (t.data.letGoStamp !== stampOf(list, t, home)) { delete t.data.letGoPlan; delete t.data.letGoStamp; }
        else if (plan.goal && !isFlat(t)) {
          const next: Plan = { goal: plan.goal, way: slideHomeOf(list, t, plan.goal, tipsUp) };
          t.data.letGoPlan = JSON.stringify(next);
        }
      }
      continue;
    }
    delete t.data.letGoRest;
    const kept = "letGoPlan" in t.data ? (JSON.parse(String(t.data.letGoPlan)) as Plan) : null;
    if (kept) delete t.data.letGoPlan;
    const plan = kept && t.data.letGoStamp === stampOf(list, t, home) ? kept : null;
    if ("letGoStamp" in t.data) delete t.data.letGoStamp;
    const goal = plan ? plan.goal : goalOf(list, t, home);
    if (!goal) { forget(t); continue; }
    t.data.letGoTries = tries + 1;
    t.data.letGoRule = back ? "a broken roll lies out of the dealer's reach" : refused ? "the game refused it past the player's line" : `it may not stay where it lay: ${whyNotFree(list, t) ?? "it lies free"}`;
    if (isFlat(t)) {
      // The two cards: the way home of cards.ts, where it passes under no standing thing; else over them.
      const r = Math.max(reachOf(t), reachOf(ghostAt(t, goal.at, goal.q)));
      if (slideClear(standingOf(list, t), [t.p[0], t.p[2]], goal.at, r, LET_GO.standClearM)) {
        went.push(t.id);
        startHomeWay(things, t, goal.at, goal.q);
      } else {
        t.data.letGoLifted = Number(t.data.letGoLifted ?? 0) + 1;
        if (startRestOver(things, list, t, goal, heads)) went.push(t.id);
      }
      continue;
    }
    const way = plan && plan.way !== undefined ? plan.way : slideHomeOf(list, t, goal, tipsUp);
    if (tipsUp) t.data.tip = false;
    const there = ghostAt(t, goal.at, goal.q);
    if (way) {
      went.push(t.id);
      startGoWay(things, t, way.map((p): Pt => [p[0], supportY(list, t, p[0], p[1]) + halfOf(there), p[1], 1]), goal.q);
    } else {
      t.data.letGoLifted = Number(t.data.letGoLifted ?? 0) + 1;
      if (startRestOver(things, list, t, goal, heads)) went.push(t.id);
    }
  }
  return went;
};

// ---- the slide played backward ----
// THE LEAD'S B1366 (2), Dec 6, 2026: "write the call the hands' builder lacks, a slide played backward for a
// thing the source names (the player's own stack, card or keys lying on the table past his reach). The thing
// comes back over the felt along the way it went, to the place the hand waits at, and what lies between is
// pushed or stops it by your own rules, never passed through."
//
// How it is done here, by the rules this file's slides have already:
//   - The way is the straight line over the felt from where the thing lies to the place asked for. It is not
//     lifted, and it goes round nothing unless the caller asks (`round`: then, where a standing thing stops the
//     straight way, it takes the way round over the felt that a let-go thing goes home by, slideWay).
//   - WHAT STANDS BETWEEN STOPS THE WAY ON THE FELT (B357: "A sliding thing never pushes another thing"): every
//     thing that is not flat, and every flat thing whose top is LET_GO.pileM over the felt or more (a stack, a
//     pile). The thing's own outline, as it lies, comes no nearer one of them than LET_GO.standClearM. Nothing
//     is pushed.
//   - STOPPED SO, IT COMES BY THE LIFTED WAY (the lead's B1396 (4), Dec 6, 2026: "when the way on the felt is
//     stopped by a standing thing, the thing comes home by the lifted way. Bars: 21 of 21 arrive for a stack, a
//     card and the keys; nothing else moves over 0.5 mm; the least gap to a standing thing 2 mm on every tick;
//     no step over 50 mm."): straight up where it lies, level LET_GO.liftClearM over the top of every standing
//     thing its widest reach passes within LET_GO.standClearM of, and straight down on the place asked for
//     (liftedWay, the way a let-go thing goes home by). Asked to go round, the way round on the felt is tried
//     first. Only where the place asked for is one it may not be set down on (part of it off the felt, over
//     the ranking card, or nearer a standing thing than LET_GO.standClearM) does it slide to the last place of
//     the line that is clear and lie there, as it did before that ruling.
//   - WHAT LIES LOW IS RIDDEN OVER, as on every slide of this file (a card, a bill, the two cards of words): the
//     thing's height is read each tick from what lies under its middle (stepGoWays), and it comes down off it by
//     LET_GO.downStepM a tick at the most.
//   - It does not end over the ranking card, stopped short or at the place asked for (things.ts, slipOffCard
//     would slide it off again): it ends at the last place before that where it is OFF_THE_CARD.clearM clear
//     of the card. The card is named as what stopped it only when no standing thing did.
//   - No part of it goes out over the felt's edge; a thing that lies out there now may come in.
//   - The speed is the rule of every way of this file (startGoWay): eased at both ends, no step over
//     HOME_WAY.stepM (50 mm) a tick.
/** The kinds a hand may ask back by a slide. */
const KINDS_SLID_BACK: ReadonlySet<string> = new Set(["stack", "roll", "bill", "card", "keys"]);
export interface SlideBack {
  /** How many ticks its way takes from the next tick on; 0 when it does not move. */
  ticks: number;
  /** Where its middle lies at the way's end. */
  ends: Flat;
  /** True when that is the place asked for. */
  arrives: boolean;
  /** What stops it short: a thing's id, "the felt's edge", or "" when it arrives. */
  stoppedBy: string;
  /** How far short of the place asked for it ends, metres. */
  shortM: number;
  /** True when it goes round what stands between (only when asked to: `round`). */
  round: boolean;
  /** True when it comes by the lifted way: up where it lies, level over what stands between, down on the place asked for (B1396 4). */
  lifted: boolean;
}
/** True when `t` is a thing `slideBack` takes: the player's own money or card, or the keys, lying on the table in no hand and on no way. */
export const maySlideBack = (t: Thing): boolean => {
  if (!t || !hasKind(t.kind) || !KINDS_SLID_BACK.has(t.kind)) return false;
  if (t.where !== "table" || t.heldBy !== null || t.data?.path) return false;
  if (t.kind === "card") return t.data?.seat === "You" && (t.data?.spot === "row" || t.data?.spot === "loose");
  if (t.kind === "keys") return true;
  return t.owner === "You" && t.data?.spot !== "pot" && t.data?.spot !== "gone";
};
/**
 * THE SLIDE PLAYED BACKWARD: the thing `t` (maySlideBack) slides over the felt from where it lies straight to
 * `to`, the place the hand waits at, turned as it lies. From the next tick on it is on a way (`data.path`), and
 * on the way's last tick it lies at `ends`, at rest. Null when `t` is not such a thing or `to` is no place.
 * Where a standing thing stops the way on the felt it comes by the lifted way (`lifted`), and arrives. What
 * stops it short (the felt's edge, the ranking card, a place asked for that it may not be set down on): `arrives`
 * is then false and `stoppedBy` names it; with nowhere to go at all `ticks` is 0 and it is not touched. With
 * `round` it goes round what stands between where there is a way round, before the lifted way is taken.
 * A thing whose outline lies over a standing thing's as it lies (a card on the felt with its edge over a pile's)
 * comes no nearer that thing, climbs no pile and is not lifted: it stops short, or stays (the hands' builder's
 * card at rest 18 mm over the felt, Dec 6, 2026).
 */
export const slideBack = (things: ThingsSlice, t: Thing, to: Flat, round = false): SlideBack | null => {
  if (!maySlideBack(t) || !Array.isArray(to) || !Number.isFinite(to[0]) || !Number.isFinite(to[1])) return null;
  const list = things.list;
  const from: Flat = [t.p[0], t.p[2]];
  const far = hyp2(to[0] - from[0], to[1] - from[1]);
  const stay = (by: string): SlideBack => ({ ticks: 0, ends: from, arrives: far <= 1e-6, stoppedBy: far <= 1e-6 ? "" : by, shortM: far, round: false, lifted: false });
  if (far <= 1e-6) return stay("");
  // A thing that lies on it holds it where it is.
  const top = t.p[1] + halfOf(t);
  for (const g of list) {
    if (!g || g === t || !hasKind(g.kind) || !standsYet(g)) continue;
    const under = g.p[1] - halfOf(g);
    if (under < top - 1e-4 || under > top + 1e-3) continue;
    if (footprintHolds(t, g.p[0], g.p[2])) return stay(g.id);
  }
  const st = standingOf(list, t, true);
  const mine = footprintOf(t);
  const r = reachOf(t);
  /** The gap of its outline, laid at (x, z), to each standing thing its reach could come within LET_GO.standClearM of. */
  const gapsAt = (x: number, z: number): { gap: number; id: string }[] => {
    const out: { gap: number; id: string }[] = [];
    let poly: Flat[] | null = null;
    for (const g of st) {
      if (hyp2(x - g.x, z - g.z) - g.r - r >= LET_GO.standClearM) continue;
      poly ??= mine.map((p): Flat => [p[0] - from[0] + x, p[1] - from[1] + z]);
      out.push({ gap: gapBetween(poly, g.poly), id: g.id });
    }
    return out;
  };
  // Where it lies it may be nearer a thing than a way may pass one. Within LET_GO.nearM of its start it may
  // stay as near THAT thing as it lies now, and no nearer; every other thing keeps the way's own clearance.
  const nearNow = new Map<string, number>();
  for (const g of gapsAt(from[0], from[1])) if (g.gap < LET_GO.standClearM) nearNow.set(g.id, g.gap);
  // Where its outline lies OVER a thing's as it lies now (a card on the felt with its edge over a pile's: a gap
  // of 0, which says nothing of how far over), "no nearer" is read at its middle: its middle comes no nearer
  // that thing's outline than it is now.
  const middle = (x: number, z: number): Flat[] => [[x, z], [x + 1e-7, z], [x, z + 1e-7]];
  const overNow = new Map<string, { poly: Flat[]; gap: number }>();
  for (const g of st) if ((nearNow.get(g.id) ?? 1) <= 1e-9) overNow.set(g.id, { poly: g.poly, gap: gapBetween(middle(from[0], from[1]), g.poly) });
  /** The standing thing it would be too near, laid at (x, z); "" when none. */
  const tooNearAt = (x: number, z: number): string => {
    const nearStart = nearNow.size > 0 && hyp2(x - from[0], z - from[1]) <= LET_GO.nearM;
    for (const g of gapsAt(x, z)) {
      const least = nearStart ? (nearNow.get(g.id) ?? LET_GO.standClearM) : LET_GO.standClearM;
      if (g.gap < least - 1e-9) return g.id;
      const over = nearStart ? overNow.get(g.id) : undefined;
      if (over && gapBetween(middle(x, z), over.poly) < over.gap - 1e-9) return g.id;
    }
    return "";
  };
  // A way over the felt climbs no pile: a place where it would rest LET_GO.pileM or more over the ground, and
  // higher than it rests now, stops it (its middle under a pile's top thing; the thing is named). So a card
  // that lies on the felt under a stack's overhang stays where it lies.
  const restsNow = t.p[1] - halfOf(t);
  const climbsAt = (x: number, z: number): string => {
    const y = supportY(list, t, x, z);
    if (y <= restsNow + 1e-6 || y - groundAt(x, z).y < LET_GO.pileM - 1e-9) return "";
    let id = "a pile";
    let top = -Infinity;
    for (const g of st) if (g.top > top && g.top <= y + 1e-6 && gapBetween(middle(x, z), g.poly) <= 1e-9) { top = g.top; id = g.id; }
    return id;
  };
  const steps = Math.max(1, Math.ceil(far / LET_GO.sampleM));
  const at = (i: number): Flat => (i >= steps ? [to[0], to[1]] : [from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]);
  /** How far from the table's middle its farthest corner is, laid at (x, z). */
  const outAt = (x: number, z: number): number => {
    let far = 0;
    for (const p of mine) far = Math.max(far, hyp2(p[0] - from[0] + x, p[1] - from[1] + z));
    return far;
  };
  let outWas = outAt(from[0], from[1]);
  let ok = 0;
  let by = "";
  for (let i = 1; i <= steps; i++) {
    const [x, z] = at(i);
    // The felt's edge: no part of it goes farther out than the felt, but a thing that lies out there now may come in.
    const out = outAt(x, z);
    if (out > TABLE.feltRadius - LET_GO.edgeM && out > outWas + 1e-9) { by = "the felt's edge"; break; }
    outWas = out;
    const near = tooNearAt(x, z) || climbsAt(x, z);
    if (near) { by = near; break; }
    ok = i;
  }
  // The two cards that lie low (the ranking card, the house card): it ends over neither (the lead's B1461, 5).
  const low = list.filter((g) => g && g !== t && (g.kind === "ranking_card" || g.kind === "house_card") && g.where === "table" && g.heldBy === null && !g.data?.path).map((g) => ({ id: g.id, poly: footprintOf(g) }));
  const laidAt = (x: number, z: number): Flat[] => mine.map((p): Flat => [p[0] - from[0] + x, p[1] - from[1] + z]);
  const overCardAt = (x: number, z: number): boolean => {
    if (low.length === 0) return false;
    const poly = laidAt(x, z);
    return low.some((c) => gapBetween(poly, c.poly) < OFF_THE_CARD.clearM);
  };
  // ITS OUTLINE INSIDE THE OUTLINE OF A PILE OR OF A STANDING THING AT ITS OWN HEIGHT (the lead's B1461 (2),
  // Dec 6, 2026: "at rest no thing's outline overlaps the outline of a pile or of a standing thing at its own
  // height unless it lies on it. The slide played backward stops the thing at the rest gap of 3.0 mm from the
  // pile's outline and plays no further."). Such a thing (a card on the felt whose edge a stroke left inside
  // the outline of the pot's lowest stack) is not left there: where the way asked for is stopped, or would
  // end with it still inside, it slides over the felt the nearest way out, to the first place where it is
  // REST_CLEAR_M from the outline of every pile and standing thing at its height, off both cards that lie
  // low, the whole of it on the felt and no higher than it rests now; and there it lies. `stoppedBy` names
  // what stopped the way asked for.
  const ownTop = t.p[1] + halfOf(t);
  const ownUnder = t.p[1] - halfOf(t);
  const underOf = new Map<string, number>();
  for (const g of list) if (g && hasKind(g.kind)) underOf.set(g.id, g.p[1] - halfOf(g));
  const level = st.filter((g) => (underOf.get(g.id) ?? Infinity) < ownTop - 1e-4 && g.top > ownUnder + 1e-4);
  const insideAt = (x: number, z: number, clear: number): string => {
    let poly: Flat[] | null = null;
    for (const g of level) {
      if (hyp2(x - g.x, z - g.z) - g.r - r >= clear) continue;
      poly ??= laidAt(x, z);
      if (gapBetween(poly, g.poly) < clear - 1e-9) return g.id;
    }
    return "";
  };
  const inNow = insideAt(from[0], from[1], 1e-7);
  if (inNow !== "" && (ok < steps || insideAt(to[0], to[1], REST_CLEAR_M) !== "") && insideAt(...at(ok), REST_CLEAR_M) !== "") {
    const freeAt = (x: number, z: number): boolean =>
      insideAt(x, z, REST_CLEAR_M) === "" && outAt(x, z) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(x, z) && supportY(list, t, x, z) <= restsNow + 1e-6;
    // Thirty-two ways, the one toward the place asked for first; by 1 mm, then halved to the first free place.
    const toward = Math.atan2(to[1] - from[1], to[0] - from[0]);
    let out: Flat | null = null;
    for (let n = 1; n <= 400 && !out; n++) {
      for (let k = 0; k < 32 && !out; k++) {
        const a = toward + ((k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 16;
        const wx = Math.cos(a);
        const wz = Math.sin(a);
        if (!freeAt(from[0] + wx * n * 0.001, from[1] + wz * n * 0.001)) continue;
        let lo = (n - 1) * 0.001;
        let hi = n * 0.001;
        for (let i = 0; i < 12; i++) {
          const mid = (lo + hi) / 2;
          if (freeAt(from[0] + wx * mid, from[1] + wz * mid)) hi = mid;
          else lo = mid;
        }
        out = [from[0] + wx * hi, from[1] + wz * hi];
      }
    }
    if (!out) return stay(by || inNow);
    forget(t);
    // Level, at the height it rests at (its middle may lie under a pile's overhang: it climbs nothing); over
    // what lies low on its way it rides as every slide does.
    const wayOut: Pt[] = [];
    const goes = hyp2(out[0] - from[0], out[1] - from[1]);
    const legs = Math.max(1, Math.ceil(goes / 0.0025));
    for (let i = 1; i <= legs; i++) {
      const x = from[0] + ((out[0] - from[0]) * i) / legs;
      const z = from[1] + ((out[1] - from[1]) * i) / legs;
      const y = supportY(list, t, x, z);
      wayOut.push([x, (y - groundAt(x, z).y < LET_GO.pileM ? Math.max(y, restsNow) : restsNow) + halfOf(t), z, 0]);
    }
    const ticks = startGoWay(things, t, wayOut, qUnit(t.q));
    return { ticks, ends: out, arrives: false, stoppedBy: by || inNow, shortM: hyp2(to[0] - out[0], to[1] - out[1]), round: false, lifted: false };
  }
  // ASKED TO GO ROUND (`round`), and a standing thing stops the straight way: the way round it over the felt
  // (slideWay, the way a let-go thing goes home by), where there is one and the place asked for is on the felt
  // and off the ranking card. It passes every standing thing by its widest reach, LET_GO.standClearM clear.
  // (Not where its outline lies over a standing thing's now: neither the way round nor the lifted way starts there.)
  if (round && overNow.size === 0 && ok < steps && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])) {
    const way = slideWay(st, from, to, r);
    if (way) {
      forget(t);
      const ticks = startGoWay(things, t, way.map((p): Pt => [p[0], supportY(list, t, p[0], p[1]) + halfOf(t), p[1], 1]), qUnit(t.q));
      return { ticks, ends: [to[0], to[1]], arrives: true, stoppedBy: "", shortM: 0, round: true, lifted: false };
    }
  }
  // STOPPED BY A STANDING THING (B1396 4): it comes by the lifted way, where the place asked for is one it may
  // be set down on: the whole of it on the felt, off the ranking card, LET_GO.standClearM clear of every
  // standing thing as it will lie. Up where it lies, level LET_GO.liftClearM over the top of what stands
  // between, down on the place; turned as it lies all the way. Else it stops short, as before.
  // Where its outline lies over a standing thing's now it is not lifted (it would go up through that thing).
  if (ok < steps && overNow.size === 0 && by !== "" && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])
    && gapsAt(to[0], to[1]).every((g) => g.gap >= LET_GO.standClearM - 1e-9)) {
    const q = qUnit(t.q);
    const over = liftedWay(list, t, st, to, q);
    forget(t);
    const ticks = startGoWay(things, t, over.pts, q, over.turnOn);
    return { ticks, ends: [to[0], to[1]], arrives: true, stoppedBy: "", shortM: 0, round: false, lifted: true };
  }
  // Not left over the ranking card or the house card, stopped short or at the place asked for: back to the
  // last place clear of both.
  if (ok > 0 && low.length > 0 && overCardAt(...at(ok))) {
    // What stopped it is the thing that stood in its way; the card is named only when nothing else did.
    if (ok === steps) by = low.find((c) => gapBetween(laidAt(...at(ok)), c.poly) < OFF_THE_CARD.clearM)!.id;
    while (ok > 0 && overCardAt(...at(ok))) ok--;
  }
  if (ok === 0) return stay(by);
  const ends = at(ok);
  forget(t);
  const ticks = startGoWay(things, t, [[ends[0], supportY(list, t, ends[0], ends[1]) + halfOf(t), ends[1], 1]], qUnit(t.q));
  return { ticks, ends, arrives: ok === steps, stoppedBy: ok === steps ? "" : by, shortM: hyp2(to[0] - ends[0], to[1] - ends[1]), round: false, lifted: false };
};
