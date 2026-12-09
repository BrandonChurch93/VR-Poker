// MONEY (kit/03-METHOD.md, Cards and money; settled S10): banded stacks and rolls. What a stack and a roll
// are worth is the config's (game.stackValue, game.rollValue) and is never written on the thing. A stack
// that is pushed drags over the felt and stops like paper: its slowing is the stack's own drag (kinds.ts)
// times gravity, so from a hand's push it stops within a few centimetres. Money moved by the game (a man's
// bet, the pot to the winner) goes along a computed path, as a dealt card does.
import type { ClockNumbers } from "../../core/tick";
import type { Quat, Thing, ThingsSlice } from "../../core/world";
import type { SeatName } from "../../game/events";
import { config } from "../../core/config";
import { valueAt } from "../../core/random";
import { LINE, REST_CLEAR_M, SEATS, TABLE, moneySpots, type Flat } from "./layout";
import { footprintOf, gapBetween } from "./landing";
import { kindOf, qLying, qTurn, qUnit, yawOf } from "./kinds";
import { halfOf, isLow, layAt, makeThing } from "./things";
import { holdPointOf, pathAt, pathEnd, startPath } from "./cards";
import { stampTop, type MoveBy } from "./handsteps";
import { hyp2 } from "./hyp";

const game = config.game;

export const isMoney = (t: Thing): boolean => t.kind === "stack" || t.kind === "roll";
/** What a thing is worth in stacks: a roll is game.rollValue / game.stackValue of them. */
export const stacksWorth = (t: Thing): number => (t.kind === "stack" ? 1 : t.kind === "roll" ? game.rollValue / game.stackValue : 0);
export const dollarsWorth = (t: Thing): number => stacksWorth(t) * game.stackValue;

/** Where a piece of money is in the game: in a seat's "pile", in the "pot", or "gone" (a roll that was broken). */
export type MoneySpot = "pile" | "pot" | "gone";
export const moneySpotOf = (t: Thing): MoneySpot => t.data.spot as MoneySpot;
export const moneyOf = (things: ThingsSlice, seat: SeatName): Thing[] => things.list.filter((t) => isMoney(t) && t.owner === seat && moneySpotOf(t) === "pile");
export const potOf = (things: ThingsSlice): Thing[] => things.list.filter((t) => isMoney(t) && moneySpotOf(t) === "pot");
export const worthOf = (list: readonly Thing[]): number => list.reduce((sum, t) => sum + stacksWorth(t), 0);

/** True when a place is past the line: nearer the table's centre than the stitched ring. The same rule for every seat. */
export const isPastTheLine = (at: Flat): boolean => hyp2(at[0], at[1]) < LINE.radius;

/**
 * True when a place is across ONE seat's line from that seat: inside the ring, or beyond the table's centre
 * from the seat (the far half of the felt). What lies beside the ring on the seat's own half (his money,
 * his glass) has not crossed. This is the rule the count of "what crossed the line" uses, and the one the
 * hands unit's stand-in used for the player. By it T's discard pile lies across the line of the player and
 * of Vince, and on the own half of Sal (he deals; the pile is by his deck) and of Donnie.
 */
export const isPastLineOf = (seat: SeatName, at: Flat): boolean => {
  if (hyp2(at[0], at[1]) < LINE.radius) return true;
  const f = SEATS[seat].facing;
  return -f[0] * at[0] - f[1] * at[1] < 0;
};

const STACK = kindOf("stack");
const ROLL = kindOf("roll");
/** How far from a pile's own spot the next stack may lie, so a pile looks set down by a hand and not ruled. */
const PILE_SCATTER_M = 0.004;

/** The spot of a seat's pile where the next stack goes: the lower of T's two. */
const nextPile = (things: ThingsSlice, seat: SeatName): number => {
  const spots = moneySpots(seat).stacks;
  const counts = spots.map((_, i) => moneyOf(things, seat).filter((t) => t.kind === "stack" && t.data.pile === i).length);
  let least = 0;
  for (let i = 1; i < counts.length; i++) if (counts[i] < counts[least]) least = i;
  return least;
};
/**
 * THE HALF TURN OF THE PLAYER'S STACKS (the lead's B4436 (1) and B4459 (1), Dec 8, 2026). In the built files
 * the band on the stack's long side whose way out is the stack's own +z does not stand under the band on its
 * top: its colour stands in two patches beside a bare strip (MEASURED, tests/table.stackband.test.ts: share
 * of the top band's run 0.114 on film and 0.000 on rough; on the -z side 1.000 and 0.944). At T's turns the
 * player's piles show his seat that +z side. One blind reader of a sheet measured on the approved picture
 * R5 H5 the side band straight under the top band (0.92). So a stack laid at the player's piles is laid half
 * a turn round about its own upright axis and shows the seat its -z side. Its place and its outline are those
 * of before: the outline is a rectangle about its own middle. T's places in layout.ts stay as read from T.
 * The three men's piles are laid as before: their fault is the built file's and is mended there (the lead:
 * a turn would only hide it from the seat). With the turn the bill on the top turns half a turn too; the
 * approved picture does not tell its way up (the same reader: no letter can be read in it). Headset: UNKNOWN.
 */
const HALF_TURN: Record<SeatName, number> = { You: Math.PI, Sal: 0, Vince: 0, Donnie: 0 };
/** The turn of a seat's pile as its stacks are laid: T's turn of the spot and the half turn above. Given in two places: the piles here, and a stack's home (queries.ts, homeOf). */
export const pileTurnOf = (seat: SeatName, pile: number): number => moneySpots(seat).stacks[pile].yaw + HALF_TURN[seat];
const pileAt = (seat: SeatName, pile: number, n: number): { at: Flat; yaw: number } => {
  const spot = moneySpots(seat).stacks[pile];
  const dx = (valueAt(config.seed, pile, n, 1) - 0.5) * 2 * PILE_SCATTER_M;
  const dz = (valueAt(config.seed, pile, n, 2) - 0.5) * 2 * PILE_SCATTER_M;
  return { at: [spot.at[0] + dx, spot.at[1] + dz], yaw: pileTurnOf(seat, pile) + (valueAt(config.seed, pile, n, 3) - 0.5) * 0.08 };
};

/** Sets a seat's money down at T's places: the stacks in two piles, the rolls standing beside them. */
export const makeMoney = (things: ThingsSlice, seat: SeatName, stacks: number, rolls: number) => {
  for (let n = 0; n < stacks; n++) {
    const pile = nextPile(things, seat);
    const made = things.made[`stack.${seat}`] ?? 0;
    things.made[`stack.${seat}`] = made + 1;
    const spot = pileAt(seat, pile, made);
    const t = makeThing(things, "stack", [spot.at[0], TABLE.feltY, spot.at[1]], { id: `stack.${seat}.${made}`, owner: seat, data: { spot: "pile", pile } });
    // Laid by the rule every flat thing rests by: on the felt and on whatever stacks already lie under its middle.
    layAt(things, t, spot.at[0], spot.at[1], qLying(spot.yaw));
  }
  const rollSpot = moneySpots(seat).roll;
  for (let n = 0; n < rolls; n++) {
    const made = things.made[`roll.${seat}`] ?? 0;
    things.made[`roll.${seat}`] = made + 1;
    makeThing(things, "roll", [rollSpot.at[0] + n * (ROLL.size[0] + 0.004), TABLE.feltY + ROLL.size[1] / 2, rollSpot.at[1]], {
      id: `roll.${seat}.${made}`,
      owner: seat,
      data: { spot: "pile", pile: -1 },
    });
  }
};

/** Where the n-th thing in the pot lies: a loose heap inside T's pale disc, the same from the same seed. */
export const potPlace = (n: number): { at: Flat; yaw: number } => {
  const angle = n * 2.399963 + valueAt(config.seed, n, 11) * 0.6;
  const radius = Math.min(LINE.potDiscRadius - STACK.size[2] / 2, 0.018 * Math.sqrt(n));
  return { at: [Math.cos(angle) * radius, Math.sin(angle) * radius], yaw: valueAt(config.seed, n, 12) * Math.PI * 2 };
};

/** New stacks for a seat, brought into the world through its own hand (a man pulls out more money; Sal breaks a roll). */
export const bringStacks = (things: ThingsSlice, seat: SeatName, from: SeatName, count: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind">): Thing[] => {
  const out: Thing[] = [];
  const hold = holdPointOf(from);
  for (let n = 0; n < count; n++) {
    const pile = nextPile(things, seat);
    const made = things.made[`stack.${seat}`] ?? 0;
    things.made[`stack.${seat}`] = made + 1;
    const spot = pileAt(seat, pile, made);
    const t = makeThing(things, "stack", [hold[0], hold[1], hold[2]], { id: `stack.${seat}.${made}`, owner: seat, where: "man", data: { spot: "pile", pile } });
    startPath(t, spot.at, qLying(spot.yaw), tick, clock, { delayTicks: 1 + n * 4, waitsWith: "man", ...(by ? { by: { ...by, nth: n, of: count } } : {}) });
    out.push(t);
  }
  if (by) stampTop(out);
  return out;
};

/** A roll is broken into stacks: the roll goes to the dealer's hand and out of the game, the stacks come from it. */
export const breakRoll = (things: ThingsSlice, seat: SeatName, tick: number, clock: ClockNumbers): Thing[] => {
  const roll = moneyOf(things, seat).find((t) => t.kind === "roll");
  if (!roll) return [];
  const worth = stacksWorth(roll);
  roll.data.spot = "gone";
  const breaker: SeatName = seat === "You" ? (game.dealer as SeatName) : seat;
  const hold = holdPointOf(breaker);
  startPath(roll, [hold[0], hold[2]], qLying(0), tick, clock, { then: "away" });
  return bringStacks(things, seat, breaker, worth, tick, clock);
};

/**
 * A seat puts `stacks` in the pot (a man's ante, bet, call or raise): they go from the top of his piles to
 * the middle along a computed path. If he has too few loose stacks a roll of his is broken first, and if
 * he still has too few he pulls out more: the table shows what the game says, it does not decide it.
 */
export const pushToPot = (things: ThingsSlice, seat: SeatName, stacks: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind">): Thing[] => {
  const loose = () => moneyOf(things, seat).filter((t) => t.kind === "stack");
  while (loose().length < stacks && moneyOf(things, seat).some((t) => t.kind === "roll")) breakRoll(things, seat, tick, clock);
  if (loose().length < stacks) bringStacks(things, seat, seat, stacks - loose().length, tick, clock);
  // From the top of the piles down: the highest first.
  const take = loose().sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1)).slice(0, stacks);
  take.forEach((t, n) => toPot(things, t, tick, clock, n * 3, by ? { ...by, nth: n, of: take.length } : undefined));
  if (by) stampTop(take);
  return take;
};

/** A piece of the pot lies at a heap place, or is on its way to one, when it is this near the place across the felt. */
const HEAP_AT_M = 1e-6;
/** How many heap places past the n-th are read for a free one. */
const HEAP_TRIES = 96;
/**
 * THE HEAP PLACE A PIECE GOES TO (the lead's B1829 (1), Dec 6, 2026: "toPot and potPlace take heap places that
 * are free of what lies in the player's ring"). The n-th place of the heap (potPlace), as before, when what the
 * heap did not lay leaves it free; else the next place after it that is free and that no piece of the heap lies
 * at or goes to. Before, the n-th place was taken whatever lay there, and a man's stack came to lie into the
 * pile the player's hands had laid inside the ring (MEASURED on 0e33b7f5 by the hands' row
 * tests/hands.betpile-men: 58 pairs on seeds 1987, 2, 5 and 9).
 * What the heap did not lay: a thing that is no card (nor the ranking card nor the house card), at rest on the
 * table (in no hand, on no path), some of it inside the line's ring, and not at a heap place. A piece of the
 * heap on its way holds the place it goes to. A place a piece goes ON to (not the n-th) is also REST_CLEAR_M
 * clear of the ranking card and the house card: MEASURED without that on night.first, seed 5, a piece that
 * went on came to rest on the ranking card (tests/table.rideover, 68,544 thing-ticks). Free: the piece's outline at the place, turned as it will
 * lie, REST_CLEAR_M or more from each of those.
 * THE N-TH PLACE TOO IS THAT CLEAR OF THE TWO CARDS (Dec 6, 2026). Before, the n-th place was taken whether or
 * not a piece there lay over a card's edge. MEASURED with the ranking card's middle at z 0.161 (the lead's
 * B1897, 2) on night.first, seed 5: stack.You.16 went to the 11th place (-0.0130, 0.0583), its outline reaching
 * z 0.1318, and lay at rest on the card, 11,250 thing-ticks of tests/table.rideover's bar. Of the first 60
 * places 12 put a stack's outline over the ranking card at z 0.170 and 13 at z 0.161.
 * With nothing of the kind in the ring and the n-th place clear of the cards the answer is potPlace(n), unless
 * a piece that went on holds it.
 * WHEN NONE OF THE PLACES READ IS FREE (Dec 6, 2026): the first of them, from the n-th on, that no piece holds
 * and that is REST_CLEAR_M clear of the two cards; the n-th only when there is none. Before, the n-th was taken
 * whatever lay there, a card too. The keys staked lie in the heap's middle as the pot's and are no money: their
 * outline bars most of the heap's places, and once the few left are held every piece fell through to its n-th
 * place. MEASURED before (tests/table.potfree, the keys in the middle, the men push 45 stacks): 5 of 45 sent
 * to a place over a card, 0.0 mm from it; and on night.first, seed 5, with the ranking card's middle at z 0.161:
 * Sal's call, the 11th piece, sent to (-0.0130, 0.0583), lay at rest on the ranking card, its underside 0.80 mm
 * over the felt (tests/table.rideover, ticks 47913 to 47917).
 */
export const freePotPlace = (things: ThingsSlice, t: Thing, n: number): { at: Flat; yaw: number } => {
  const first = potPlace(n);
  const notTheHeaps: Flat[][] = [];
  const lows: Flat[][] = [];
  const heapAt: Flat[] = [];
  let places: Flat[] | null = null;
  const placeOfHeap = (x: number, z: number): boolean => {
    if (!places) places = Array.from({ length: n + HEAP_TRIES + 1 }, (_, k) => potPlace(k).at);
    return places.some((at) => hyp2(x - at[0], z - at[1]) <= HEAP_AT_M);
  };
  for (const g of things.list) {
    if (!g || g === t || g.kind === "card" || g.heldBy !== null) continue;
    // The ranking card and the house card lie flat and low: no place is taken where the piece would lie nearer
    // than REST_CLEAR_M to one of them (see `free`).
    if (isLow(g.kind)) {
      if (g.where === "table" && g.data.path !== true) lows.push(footprintOf(g));
      continue;
    }
    const ofPot = isMoney(g) && moneySpotOf(g) === "pot";
    // on its way (in the air or on the felt): a piece of the heap holds the place it goes to
    if (g.data.path === true) {
      if (ofPot && Number.isFinite(Number(g.data.toX)) && Number.isFinite(Number(g.data.toZ))) heapAt.push([Number(g.data.toX), Number(g.data.toZ)]);
      continue;
    }
    if (g.where !== "table") continue;
    if (ofPot && placeOfHeap(g.p[0], g.p[2])) {
      heapAt.push([g.p[0], g.p[2]]);
      continue;
    }
    const outline = footprintOf(g);
    if (isPastTheLine([g.p[0], g.p[2]]) || outline.some((c) => isPastTheLine(c))) notTheHeaps.push(outline);
  }
  if (notTheHeaps.length === 0 && lows.length === 0) return first;
  const outlineAt = (place: { at: Flat; yaw: number }): Flat[] => footprintOf({ ...t, p: [place.at[0], t.p[1], place.at[1]], q: qLying(place.yaw) });
  const offTheCards = (outline: Flat[]): boolean => {
    for (const other of lows) if (gapBetween(outline, other) < REST_CLEAR_M) return false;
    return true;
  };
  const free = (place: { at: Flat; yaw: number }): boolean => {
    const outline = outlineAt(place);
    for (const other of notTheHeaps) if (gapBetween(outline, other) < REST_CLEAR_M) return false;
    return offTheCards(outline);
  };
  // A place a piece went on to is held: the next piece's n-th place may be that one.
  const held = (place: { at: Flat }): boolean => heapAt.some((at) => hyp2(place.at[0] - at[0], place.at[1] - at[1]) <= HEAP_AT_M);
  if (!held(first) && free(first)) return first;
  for (let k = n + 1; k <= n + HEAP_TRIES; k++) {
    const place = potPlace(k);
    if (!held(place) && free(place)) return place;
  }
  // None is free of what the heap did not lay: the first that no piece holds and that is clear of the two cards.
  for (let k = n; k <= n + HEAP_TRIES; k++) {
    const place = k === n ? first : potPlace(k);
    if (!held(place) && offTheCards(outlineAt(place))) return place;
  }
  return first;
};

/**
 * THE POT AS LOOSE PILES (a trial; the lead's B4795 (2), Dec 9, 2026: "your (i) with cap 12 and the turn free").
 * Until now each stack went to a heap place of its own (potPlace, freePotPlace), whatever stack of the pot lay
 * there: two stacks whose outlines cross and of which neither covers the other's middle came to rest at one
 * height, one through the other (MEASURED on 26d2d379 by tests/table.potpiles: 27, 20, 21 and 20 pairs at once
 * on night.first, seeds 2, 1987, 5 and 9).
 * Now a stack sent to the pot is laid on a pile or opens one:
 *  1. Asked: potPlace(n), the heap's n-th place, as before.
 *  2. On a pile: the piles with fewer than POT_PILE_CAP stacks, the one whose top stack is nearest the asked
 *     place first. The stack is drawn loosely over the pile's last laid stack (up to PILE_DRAW_M from its
 *     middle, turned up to PILE_TURN from it; the draw is the seed's) and the draw is drawn in, by 0.8 a time
 *     PILE_DRAWS times and then all the way, until PILE_HELD_LEAST of its outline lies on that stack, on the pile's top
 *     at rest and on each of the pile's stacks still on its way (whichever of them arrives first holds it), no
 *     corner of it lies outside the line, and it is PILE_APART_M from every other pile's stacks and from a card
 *     at rest and REST_CLEAR_M from the two low cards and from what the pot did not lay in the ring.
 *  3. A new pile, when no pile takes it: on a grid of PILE_GRID_M about the asked place, the nearest place
 *     first, at the asked turn and then in steps of PILE_TURN_STEP (the turn is free), the first where its
 *     outline is that clear of all of those and inside the line.
 *  4. THE LAST RESORT (the lead's word in B4795): a stack with no place goes onto the lowest pile, over the
 *     cap, the nearer of two as low: drawn as in 2, and squarely on its last laid stack when no draw does (a
 *     thing that came to lie by the pile since). It is counted in things.made["pot.overcap"], which
 *     tests/table.potpiles prints for every night it reads.
 * THE MARK: a stack of a pile carries data.heap, its pile's number (the least number no pile has when the
 * pile is opened), and data.heapN, its order in the pile. A pile is the pot's stacks with one mark; a stack on
 * its way counts where it goes. A piece of the pot without the mark (the player's money taken where it lies) is
 * what the pot did not lay, as before.
 * The height is not written here: a stack comes to rest on the top under its middle (things.ts, layAt), and
 * with 0.8 of it on the stack below its middle is over that stack.
 */
export const POT_PILE_CAP = 12;
const PILE_HELD_LEAST = 0.8;
const PILE_DRAW_M = 0.006;
const PILE_TURN = (10 * Math.PI) / 180;
const PILE_DRAWS = 40;
const PILE_APART_M = 0.001;
const PILE_GRID_M = 0.0025;
const PILE_TURN_STEP = (15 * Math.PI) / 180;
const PILE_TURNS = 12;
const STACK_AREA = STACK.size[0] * STACK.size[2];
/** Two stacks lying flat whose middles are nearer than this are nearer than PILE_APART_M: each holds a disc of half its short side. */
const SURELY_NEAR_M = STACK.size[2] + PILE_APART_M;
/** Half a stack's diagonal: no corner of it is further from its middle. */
const STACK_REACH_M = hyp2(STACK.size[0], STACK.size[2]) / 2;

/** A stack of a pile of the pot, at rest or where it goes. */
interface PotPiece { t: Thing; pile: number; nth: number; x: number; z: number; yaw: number; way: boolean; poly: Flat[]; /** Of a pile the player's taken stack made where it lay: REST_CLEAR_M from the other piles, and nothing is laid on it. */ lone: boolean }
/** Something a stack of the pot keeps clear of: its outline, a circle about it for a quick answer, and how clear. */
interface PotBar { poly: Flat[]; x: number; z: number; r: number; clear: number }

/** The outline of a stack lying flat at a place, turned by `yaw` (as footprintOf gives it for qLying(yaw)). */
const stackOutline = (x: number, z: number, yaw: number): Flat[] => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const hx = STACK.size[0] / 2;
  const hz = STACK.size[2] / 2;
  return [
    [x - hx * c - hz * s, z + hx * s - hz * c],
    [x + hx * c - hz * s, z - hx * s - hz * c],
    [x + hx * c + hz * s, z - hx * s + hz * c],
    [x - hx * c + hz * s, z + hx * s + hz * c],
  ];
};
/** How much of two convex outlines lies in both, m2 (the first cut by each edge of the second). */
const sharedArea = (a: readonly Flat[], b: readonly Flat[]): number => {
  let out: Flat[] = a.slice();
  const way = Math.sign((b[1][0] - b[0][0]) * (b[2][1] - b[1][1]) - (b[1][1] - b[0][1]) * (b[2][0] - b[1][0])) || 1;
  for (let i = 0; i < b.length && out.length > 0; i++) {
    const e0 = b[i];
    const e1 = b[(i + 1) % b.length];
    const next: Flat[] = [];
    for (let j = 0; j < out.length; j++) {
      const p = out[j];
      const q = out[(j + 1) % out.length];
      const sp = way * ((e1[0] - e0[0]) * (p[1] - e0[1]) - (e1[1] - e0[1]) * (p[0] - e0[0]));
      const sq = way * ((e1[0] - e0[0]) * (q[1] - e0[1]) - (e1[1] - e0[1]) * (q[0] - e0[0]));
      if (sp >= 0) next.push(p);
      if (sp >= 0 !== sq >= 0) {
        const u = sp / (sp - sq);
        next.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
      }
    }
    out = next;
  }
  if (out.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < out.length; i++) {
    const q = out[(i + 1) % out.length];
    sum += out[i][0] * q[1] - q[0] * out[i][1];
  }
  return Math.abs(sum) / 2;
};
const barOf = (poly: Flat[], clear: number): PotBar => {
  let x = 0;
  let z = 0;
  for (const c of poly) {
    x += c[0] / poly.length;
    z += c[1] / poly.length;
  }
  let r = 0;
  for (const c of poly) r = Math.max(r, hyp2(c[0] - x, c[1] - z));
  return { poly, x, z, r, clear };
};

/** The grid's steps about a place, the nearest first: made once, when a new pile is first looked for off the asked place. */
let gridSteps: Int16Array | null = null;
const stepsOfGrid = (): Int16Array => {
  if (gridSteps) return gridSteps;
  // No middle of a stack inside the line is further from another than twice (the line's radius less half a stack's short side).
  const span = Math.ceil((2 * (LINE.radius - STACK.size[2] / 2)) / PILE_GRID_M);
  const byFar: number[][] = [];
  let count = 0;
  for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) {
    const d2 = i * i + j * j;
    if (d2 > span * span) continue;
    (byFar[d2] ??= []).push(i, j);
    count++;
  }
  const steps = new Int16Array(count * 2);
  let at = 0;
  for (const row of byFar) if (row) for (const v of row) steps[at++] = v;
  gridSteps = steps;
  return steps;
};

/** The pot's piles and what a stack of the pot keeps clear of, as the table is now; `t` itself and those of `but` are left out. */
const readPot = (things: ThingsSlice, t: Thing, but?: readonly Thing[]): { pieces: PotPiece[]; bars: PotBar[] } => {
  const pieces: PotPiece[] = [];
  const bars: PotBar[] = [];
  for (const g of things.list) {
    if (!g || g === t || g.heldBy !== null || (but && but.includes(g))) continue;
    const way = g.data.path === true;
    if (isMoney(g) && moneySpotOf(g) === "pot" && g.kind === "stack" && Number.isInteger(g.data.heap)) {
      if (!way && g.where !== "table") continue;
      const going = way && Number.isFinite(Number(g.data.toX)) && Number.isFinite(Number(g.data.toZ));
      const x = going ? Number(g.data.toX) : g.p[0];
      const z = going ? Number(g.data.toZ) : g.p[2];
      const yaw = going && Number.isFinite(Number(g.data.toYaw)) ? Number(g.data.toYaw) : yawOf(g.q);
      pieces.push({ t: g, pile: Number(g.data.heap), nth: Number(g.data.heapN ?? 0), x, z, yaw, way, poly: stackOutline(x, z, yaw), lone: g.data.heapLone === true });
      continue;
    }
    if (way) {
      // What the pot sends that is no stack (the keys staked, a roll brought back): barred where it goes.
      if (g.data.spot === "pot" && Number.isFinite(Number(g.data.toX)) && Number.isFinite(Number(g.data.toZ))) {
        const there = footprintOf({ ...g, p: [Number(g.data.toX), g.p[1], Number(g.data.toZ)], q: qLying(Number.isFinite(Number(g.data.toYaw)) ? Number(g.data.toYaw) : yawOf(g.q)) });
        if (there.length > 0) bars.push(barOf(there, REST_CLEAR_M));
      }
      continue;
    }
    if (g.where !== "table") continue;
    // Nothing further from the middle than this reaches a stack inside the line (a card's corner is 54 mm from
    // its middle; the widest thing on the table is under 0.5 m).
    if (hyp2(g.p[0], g.p[2]) > LINE.radius + (g.kind === "card" ? 0.06 : 0.5)) continue;
    const outline = footprintOf(g);
    if (outline.length === 0) continue;
    if (g.kind === "card") bars.push(barOf(outline, PILE_APART_M));
    else if (isLow(g.kind)) bars.push(barOf(outline, REST_CLEAR_M));
    else if (isPastTheLine([g.p[0], g.p[2]]) || outline.some((c) => isPastTheLine(c))) bars.push(barOf(outline, REST_CLEAR_M));
  }
  return { pieces, bars };
};

/** Where a stack sent to the pot goes, the n-th of the pot: on a pile or as a new one (see THE POT AS LOOSE PILES). */
export const potPilePlace = (things: ThingsSlice, t: Thing, n: number, asked: { at: Flat; yaw: number } = potPlace(n), but?: readonly Thing[], clearWay?: (at: Flat, yaw: number) => boolean): { at: Flat; yaw: number; pile: number; nth: number; overCap: boolean } => {
  const { pieces, bars } = readPot(things, t, but);
  const piles = new Map<number, PotPiece[]>();
  for (const p of pieces) {
    const pile = piles.get(p.pile);
    if (pile) pile.push(p);
    else piles.set(p.pile, [p]);
  }
  /** Inside the line, and clear of the bars and of the stacks of every pile but `own`. */
  const fits = (x: number, z: number, poly: Flat[], own: number): boolean => {
    for (const c of poly) if (hyp2(c[0], c[1]) > LINE.radius) return false;
    for (const p of pieces) {
      if (p.pile === own) continue;
      const far = hyp2(p.x - x, p.z - z);
      if (far < SURELY_NEAR_M) return false;
      const clear = p.lone ? REST_CLEAR_M : PILE_APART_M;
      if (far <= 2 * STACK_REACH_M + clear && gapBetween(poly, p.poly) < clear) return false;
    }
    for (const b of bars) if (hyp2(b.x - x, b.z - z) <= b.r + STACK_REACH_M + b.clear && gapBetween(poly, b.poly) < b.clear) return false;
    return true;
  };
  const lastOf = (pile: PotPiece[]): PotPiece => pile.reduce((a, b) => (b.nth > a.nth ? b : a));
  const nthOn = (pile: PotPiece[]): number => lastOf(pile).nth + 1;
  /** A loose draw over a pile's last laid stack, drawn in until it holds and fits; null when no draw does. */
  const drawOn = (id: number, pile: PotPiece[]): { at: Flat; yaw: number } | null => {
    const under = lastOf(pile);
    const hold: PotPiece[] = [under];
    let top: PotPiece | null = null;
    for (const p of pile) {
      if (p.way) {
        if (p !== under) hold.push(p);
      } else if (!top || p.t.p[1] > top.t.p[1]) top = p;
    }
    if (top && top !== under) hold.push(top);
    const r = PILE_DRAW_M * Math.sqrt(valueAt(config.seed, n, 21));
    const angle = valueAt(config.seed, n, 22) * Math.PI * 2;
    const turn = (valueAt(config.seed, n, 23) - 0.5) * 2 * PILE_TURN;
    // The last draw is drawn in all the way: squarely on the last laid stack, as clear as that one lies.
    let k = 1;
    for (let tries = 0; tries <= PILE_DRAWS; tries++, k = tries === PILE_DRAWS ? 0 : k * 0.8) {
      const x = under.x + Math.cos(angle) * r * k;
      const z = under.z + Math.sin(angle) * r * k;
      const yaw = under.yaw + turn * k;
      const poly = stackOutline(x, z, yaw);
      if (hold.every((h) => sharedArea(poly, h.poly) >= PILE_HELD_LEAST * STACK_AREA) && fits(x, z, poly, id)) return { at: [x, z], yaw };
    }
    return null;
  };
  const farOf = (pile: PotPiece[]): number => {
    const last = lastOf(pile);
    return hyp2(last.x - asked.at[0], last.z - asked.at[1]);
  };
  // A new pile's number is the least no pile has.
  let fresh = 0;
  while (piles.has(fresh)) fresh++;
  const turned = (k: number): number => asked.yaw + k * PILE_TURN_STEP;
  const cosOf: number[] = [];
  const sinOf: number[] = [];
  for (let k = 0; k < PILE_TURNS; k++) {
    cosOf.push(Math.cos(turned(k)));
    sinOf.push(Math.sin(turned(k)));
  }
  const hx = STACK.size[0] / 2;
  const hz = STACK.size[2] / 2;
  /**
   * A quick no, before an outline is made: a corner outside the line; or a stack of the pot too near. A stack
   * of the pot holds the disc of half its short side about its middle, and the stack asked for reaches its own
   * edge along the line to that middle: where the two are nearer than PILE_APART_M along that line the
   * outlines are too.
   */
  const surelyNear = (x: number, z: number, k: number): boolean => {
    // a corner outside the line (the four corners, as stackOutline gives them)
    const ax = hx * cosOf[k];
    const az = hx * sinOf[k];
    const bx = hz * sinOf[k];
    const bz = hz * cosOf[k];
    if (hyp2(x - ax - bx, z + az - bz) > LINE.radius || hyp2(x + ax - bx, z - az - bz) > LINE.radius || hyp2(x + ax + bx, z - az + bz) > LINE.radius || hyp2(x - ax + bx, z + az + bz) > LINE.radius) return true;
    for (const p of pieces) {
      const dx = p.x - x;
      const dz = p.z - z;
      const far = hyp2(dx, dz);
      if (far < SURELY_NEAR_M) return true;
      if (far > STACK_REACH_M + hz + PILE_APART_M) continue;
      const along = Math.abs(dx * cosOf[k] - dz * sinOf[k]) / far;
      const across = Math.abs(dx * sinOf[k] + dz * cosOf[k]) / far;
      const edge = Math.min(along > 1e-12 ? hx / along : Infinity, across > 1e-12 ? hz / across : Infinity);
      if (far - edge - hz < PILE_APART_M) return true;
    }
    return false;
  };
  type Found = { at: Flat; yaw: number; pile: number; nth: number; overCap: boolean };
  /** The free place nearest the asked one; with `way`, the nearest such that `way` says yes to. */
  const freshPlace = (way?: (at: Flat, yaw: number) => boolean): Found | null => {
    for (let k = 0; k < PILE_TURNS; k++) {
      if (surelyNear(asked.at[0], asked.at[1], k)) continue;
      if (fits(asked.at[0], asked.at[1], stackOutline(asked.at[0], asked.at[1], turned(k)), -1) && (!way || way(asked.at, turned(k)))) return { at: asked.at, yaw: turned(k), pile: fresh, nth: 0, overCap: false };
    }
    const steps = stepsOfGrid();
    const mostFar = LINE.radius - hz;
    search: for (let s = 2; s < steps.length; s += 2) {
      const x = asked.at[0] + steps[s] * PILE_GRID_M;
      const z = asked.at[1] + steps[s + 1] * PILE_GRID_M;
      // A stack whose middle is this far out has a corner outside the line at every turn.
      if (hyp2(x, z) > mostFar) continue;
      for (const p of pieces) if (hyp2(p.x - x, p.z - z) < SURELY_NEAR_M) continue search;
      for (let k = 0; k < PILE_TURNS; k++) {
        if (surelyNear(x, z, k)) continue;
        if (fits(x, z, stackOutline(x, z, turned(k)), -1) && (!way || way([x, z], turned(k)))) return { at: [x, z], yaw: turned(k), pile: fresh, nth: 0, overCap: false };
      }
    }
    return null;
  };
  const open = [...piles.entries()].filter(([, pile]) => pile.length < POT_PILE_CAP && !pile[0].lone).sort((a, b) => farOf(a[1]) - farOf(b[1]) || a[0] - b[0]);
  // 1b. One that goes in by itself (`clearWay`): the first of the places below, in their order, that it reaches
  // through nothing; with none, the places below as they come.
  if (clearWay) {
    for (const [id, pile] of open) {
      const place = drawOn(id, pile);
      if (place && clearWay(place.at, place.yaw)) return { ...place, pile: id, nth: nthOn(pile), overCap: false };
    }
    const place = freshPlace(clearWay);
    if (place) return place;
  }
  // 2. On a pile under the cap, the nearest first.
  for (const [id, pile] of open) {
    const place = drawOn(id, pile);
    if (place) return { ...place, pile: id, nth: nthOn(pile), overCap: false };
  }
  // 3. A new pile.
  const place3 = freshPlace();
  if (place3) return place3;
  // 4. The last resort: the lowest pile, over the cap.
  const lowest = [...piles.entries()].filter(([, pile]) => !pile[0].lone).sort((a, b) => a[1].length - b[1].length || farOf(a[1]) - farOf(b[1]) || a[0] - b[0])[0];
  if (!lowest) {
    // No pile and no place free in the whole ring: the heap's place as it was found before, as a pile of its own.
    const place = freePotPlace(things, t, n);
    return { at: place.at, yaw: place.yaw, pile: fresh, nth: 0, overCap: true };
  }
  const [id, pile] = lowest;
  const last = lastOf(pile);
  const place = drawOn(id, pile) ?? { at: [last.x, last.z] as Flat, yaw: last.yaw };
  return { ...place, pile: id, nth: nthOn(pile), overCap: true };
};

/**
 * WHAT THE POT TAKES THAT IS NO STACK (the keys staked; the pot's roll brought back by a man) lies on the felt
 * and in no pile: the place nearest the asked one, on the piles' grid, where its own outline is inside the
 * line and REST_CLEAR_M from every stack of the pot and from what else lies in the ring. With none, the heap's
 * free place as before the piles (freePotPlace).
 * Before, toPot laid the keys as a stack is laid (MEASURED by tests/table.potpiles on 7fd386ba: on a pile of 3,
 * their underside 18 mm over the felt, a pile's mark on them).
 */
export const potLoosePlace = (things: ThingsSlice, t: Thing, n: number, asked: { at: Flat; yaw: number } = potPlace(n)): { at: Flat; yaw: number } => {
  const { pieces, bars } = readPot(things, t);
  const q = qLying(asked.yaw);
  const outlineAt = (x: number, z: number): Flat[] => footprintOf({ ...t, p: [x, t.p[1], z], q });
  const first = outlineAt(asked.at[0], asked.at[1]);
  if (first.length === 0) return freePotPlace(things, t, n);
  let reach = 0;
  for (const c of first) reach = Math.max(reach, hyp2(c[0] - asked.at[0], c[1] - asked.at[1]));
  const fits = (x: number, z: number): boolean => {
    if (hyp2(x, z) > LINE.radius) return false;
    const poly = outlineAt(x, z);
    for (const c of poly) if (hyp2(c[0], c[1]) > LINE.radius) return false;
    for (const p of pieces) if (hyp2(p.x - x, p.z - z) <= reach + STACK_REACH_M + REST_CLEAR_M && gapBetween(poly, p.poly) < REST_CLEAR_M) return false;
    for (const b of bars) if (hyp2(b.x - x, b.z - z) <= b.r + reach + REST_CLEAR_M && gapBetween(poly, b.poly) < REST_CLEAR_M) return false;
    return true;
  };
  const steps = stepsOfGrid();
  for (let s = 0; s < steps.length; s += 2) {
    const x = asked.at[0] + steps[s] * PILE_GRID_M;
    const z = asked.at[1] + steps[s + 1] * PILE_GRID_M;
    if (fits(x, z)) return { at: [x, z], yaw: asked.yaw };
  }
  return freePotPlace(things, t, n);
};

/** One piece of money becomes the pot's and goes to its place in the middle. */
export const toPot = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers, delayTicks = 0, by?: MoveBy) => {
  const n = potOf(things).length;
  const place = t.kind === "stack" ? markOnPile(things, t, n) : potLoosePlace(things, t, n);
  t.data.spot = "pot";
  t.data.pile = -1;
  t.owner = null;
  startPath(t, place.at, qLying(place.yaw), tick, clock, { slideOnly: true, delayTicks, ...(by ? { by } : {}) });
};

/**
 * THE PLAYER'S STACK TAKEN WHERE IT LIES GETS THE MARK (the lead's B4795 (2): "a thrown stack onto the nearest
 * pile under the cap or a free place 1 mm clear, with the mark for a pile's stacks"). A stack of his that the
 * game takes past his line (takeWhereItLies), the lowest first:
 *  - lying flat on a stack of a pile with PILE_HELD_LEAST of its outline on it, and PILE_APART_M from every
 *    other pile's stacks: it is that pile's, where it lies;
 *  - lying flat on the felt, REST_CLEAR_M from every pile's stacks: a pile of its own, where it lies, marked
 *    data.heapLone: the piles keep REST_CLEAR_M from it, as from his own stack, and no stack is laid on it
 *    (the lead's B4827: "The 3 mm stays: hold a taken stack's pile 3 mm from the other piles");
 *  - else it goes, as a stack sent to the pot does, onto the nearest pile under the cap or to a free place,
 *    asked for where it lies (potPilePlace). Without a tick and a clock (a caller that gives none) it stays
 *    and has no mark: what the pot did not lay, as before.
 * Before, it had no mark wherever it lay: the men's stacks kept REST_CLEAR_M from it and no row asked what it
 * lay in (MEASURED by tests/table.potpiles on 711aebdc: laid 0.5 mm from a pile's foot, and on a pile's top
 * with 0.6 of it held, it stayed).
 */
const markWhereItLies = (things: ThingsSlice, t: Thing, tick?: number, clock?: ClockNumbers, but?: readonly Thing[]): boolean => {
  const { pieces } = readPot(things, t);
  const yaw = yawOf(t.q);
  const poly = stackOutline(t.p[0], t.p[2], yaw);
  // Lying flat, its top up (a stack on its edge or leaning is not).
  const flat = qTurn(qUnit(t.q), [0, 1, 0])[1] > 0.9999;
  const apartBut = (own: number, clear: number): boolean => pieces.every((p) => p.pile === own || gapBetween(poly, p.poly) >= (p.lone ? REST_CLEAR_M : clear));
  delete t.data.heapLone;
  // A loose stack of the pot (`but` given: settleLoosePot's) with a corner outside the line is not marked
  // where it lies: it goes in. A stack of his taken where it lies (takeWhereItLies) is asked for its middle
  // only, as before: the game has taken the move where it lies.
  const inside = but ? poly.every((c) => hyp2(c[0], c[1]) <= LINE.radius) : isPastTheLine([t.p[0], t.p[2]]);
  if (flat && inside) {
    let under: PotPiece | null = null;
    let most = 0;
    for (const p of pieces) {
      if (p.way || Math.abs(p.t.p[1] + STACK.size[1] - t.p[1]) > 1e-6) continue;
      const on = sharedArea(poly, p.poly);
      if (on > most) {
        most = on;
        under = p;
      }
    }
    // A pile at the cap takes no stack that way either: the cap stays one number (the else below finds it a place).
    const full = under !== null && pieces.reduce((n, p) => (p.pile === under!.pile ? n + 1 : n), 0) >= POT_PILE_CAP;
    if (under && !full && most >= PILE_HELD_LEAST * STACK_AREA && apartBut(under.pile, under.lone ? REST_CLEAR_M : PILE_APART_M)) {
      if (under.lone) t.data.heapLone = true;
      t.data.heap = under.pile;
      t.data.heapN = pieces.reduce((n, p) => (p.pile === under.pile ? Math.max(n, p.nth + 1) : n), 0);
      return true;
    }
    if (Math.abs(t.p[1] - STACK.size[1] / 2 - TABLE.feltY) < 1e-6 && apartBut(-1, REST_CLEAR_M)) {
      let fresh = 0;
      while (pieces.some((p) => p.pile === fresh)) fresh++;
      t.data.heapLone = true;
      t.data.heap = fresh;
      t.data.heapN = 0;
      return true;
    }
  }
  // `but` given: it is only asked whether it may stay; the place is found once those that may are marked.
  if (tick === undefined || !clock || but === NONE_YET) return false;
  // Asked for where it lies; with a corner outside the line, where the straight way to the middle first has
  // it whole inside at any turn (its middle its half diagonal inside the line).
  let at: Flat = [t.p[0], t.p[2]];
  const far = hyp2(at[0], at[1]);
  const r = LINE.radius - hyp2(STACK.size[0], STACK.size[2]) / 2;
  if (!inside && far > r) at = [(at[0] * r) / far, (at[1] * r) / far];
  // First asked is a place it reaches through nothing, slid or flown (clearWays); with none it slides as before.
  const ways = flat ? clearWays(things, t, tick, clock) : null;
  const place = markOnPile(things, t, potOf(things).length, { at, yaw }, but, ways?.test);
  const arc = ways ? ways.arc() : null;
  startPath(t, place.at, qLying(place.yaw), tick, clock, { slideOnly: arc === null || arc === 0 });
  if (arc !== null && arc > 0) t.data.arc = arc;
  return false;
};
/**
 * THE WAY IN GOES THROUGH NOTHING WHERE A PLACE ALLOWS IT (the lead's B4891 (4), a row first). For a loose
 * stack that lies flat and must go: `test` says whether a way to a place keeps its outline WAY_CLEAR_M from
 * the outline of every other thing at rest on the table at every tick on which the two share a height (cards
 * on the felt and the stacks of piles among them). The way is the path's own, read tick by tick from a copy
 * of the stack (startPath, pathAt): the slide over the felt first, for one that lies on it; else the same
 * way flown, as a man's pushed stack goes; else flown WAY_ARC_M high at its middle, over what stands near
 * its start. `arc` says which was found (0: the slide). At the most WAY_TRIES places are read, none nearer
 * than WAY_SPREAD_M to one that was read and failed.
 * Before, it slid to the nearest pile under the cap whatever lay between (MEASURED by tests/table.potpiles on
 * b8b3d8ea: 345.1 mm along the felt in 33 ticks, through dice.1, the ranking card and four stacks of the pile
 * of 12). With no such place among those read it still goes as before: NOT MET for that case, by name.
 */
const WAY_CLEAR_M = 0.001;
const WAY_TRIES = 96;
const WAY_SPREAD_M = 0.01;
const WAY_ARC_M = 0.1;
const clearWays = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers): { test: (at: Flat, yaw: number) => boolean; arc: () => number | null } => {
  const half = STACK.size[1] / 2;
  const others: { poly: Flat[]; x: number; z: number; r: number; low: number; high: number }[] = [];
  for (const g of things.list) {
    if (!g || g === t || g.heldBy !== null || g.where !== "table" || g.data.path === true) continue;
    const poly = footprintOf(g) as Flat[];
    if (poly.length === 0) continue;
    let r = 0;
    for (const c of poly) r = Math.max(r, hyp2(c[0] - g.p[0], c[1] - g.p[2]));
    others.push({ poly, x: g.p[0], z: g.p[2], r, low: g.p[1] - halfOf(g), high: g.p[1] + halfOf(g) });
  }
  const onFelt = Math.abs(t.p[1] - half - TABLE.feltY) < 1e-6;
  /** The arc of the way that is clear: 0 for the slide, the path's own for `own`, else `arc`; -1 when it is not. */
  const clearOn = (at: Flat, yaw: number, slideOnly: boolean, arc?: number): number => {
    const copy: Thing = { ...t, p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]], data: { ...t.data } };
    startPath(copy, at, qLying(yaw), tick, clock, { slideOnly });
    if (arc !== undefined) copy.data.arc = arc;
    const end = pathEnd(copy);
    for (let n = tick + 1; n <= end; n++) {
      const now = pathAt(things.list, copy, n);
      const poly = stackOutline(now.p[0], now.p[2], yawOf(now.q));
      for (const o of others) {
        if (o.low > now.p[1] + half - 1e-6 || o.high < now.p[1] - half + 1e-6) continue;
        if (hyp2(o.x - now.p[0], o.z - now.p[2]) <= o.r + STACK_REACH_M + WAY_CLEAR_M && gapBetween(poly, o.poly) < WAY_CLEAR_M) return -1;
      }
    }
    return Number(copy.data.arc ?? 0);
  };
  const failed: Flat[] = [];
  let found: number | null = null;
  const test = (at: Flat, yaw: number): boolean => {
    if (failed.length >= WAY_TRIES) return false;
    for (const f of failed) if (hyp2(f[0] - at[0], f[1] - at[1]) < WAY_SPREAD_M) return false;
    let arc = onFelt ? clearOn(at, yaw, true) : -1;
    if (arc < 0) arc = clearOn(at, yaw, false);
    if (arc < 0) arc = clearOn(at, yaw, false, WAY_ARC_M);
    if (arc < 0) failed.push(at);
    else found = arc;
    return arc >= 0;
  };
  return { test, arc: () => found };
};
/** For markWhereItLies: mark it if it may stay where it lies, and find it no place yet. */
const NONE_YET: readonly Thing[] = [];

/**
 * A STACK OF THE POT IN THE PLAYER'S HAND IS NO PILE'S (the lead's B4827: "a pot's stack taken up and let go
 * elsewhere", a row first). hold (queries.ts) calls this: the mark goes, and the stack is noted as loose.
 * settleLoosePot, once a tick while one is noted, gives a loose stack that has come to rest on the table
 * inside the line the mark for where it lies, as a stack of his taken there gets it (markWhereItLies): on a
 * pile's top by PILE_HELD_LEAST it is that pile's, on the felt REST_CLEAR_M clear it is a pile of its own,
 * else it goes to the nearest pile under the cap or a free place.
 * AT REST ON THE TABLE OUTSIDE THE LINE (the lead's B4865 (4), a row first) it goes in the same way, asked
 * for at the place nearest to it that has a stack whole inside the line: what is the pot's does not stay
 * outside it. Before, it lay there with no mark (MEASURED by tests/table.potpiles on 689ac11d: let go at
 * (204.8, 143.4) mm, there still 3 s later, its farthest corner 323.2 mm from the middle against 160.0).
 * WITH ITS MIDDLE INSIDE THE LINE AND A CORNER OUTSIDE (the lead's B4891 (4), a row first) it goes in as well.
 * Before, it was marked where it lay (MEASURED by tests/table.potpiles on b8b3d8ea: let go 150.0 mm from the
 * middle, it stayed, its farthest corner 223.3 mm from the middle against 160.0).
 * Before, it kept the mark of the pile it left wherever it came to lie (MEASURED by tests/table.potpiles on
 * 7fd386ba: let go on the felt at (100, 60) mm, and on the other pile's top 72 mm up, with the old mark).
 * A stack taken from under others: those over it keep their marks and come down onto the felt (MEASURED by
 * tests/table.potpiles on 78ef994c: the lowest of 12 taken, the 11 left 0.00 mm off one another).
 *
 * A PILE'S STACK PUSHED BY A HAND THAT DOES NOT HOLD IT (the lead's B4865 (4), a row first). pushWith
 * (queries.ts) calls loosenPushed: the pushed stack and every stack of its pile that lies as high or higher
 * are loose as above, and get their marks again where they come to rest, the lowest first. Before, they kept
 * their marks wherever the push left them (MEASURED by tests/table.potpiles on 689ac11d: the top stack of 12
 * pushed 47.6 mm lay on the felt inside its pile, 2 pairs in one another; the hand 20 mm over the felt, 7
 * pairs).
 * WHILE STACKS ARE ON THEIR WAY TO THE PUSHED PILE (the lead's B4891 (4), a row first): one on its way keeps
 * the place it was given and lands there. Two things went wrong beside it (MEASURED by tests/table.potpiles on
 * b8b3d8ea: piles of 2, 14 and 14, the last resort counted 12 times with room in the ring). The stacks over a
 * pushed one still sleep on the tick of the push and were marked on that tick where they hung: now none is
 * marked on the tick one is loosened, nor while another loose one that is in no hand still moves. And each
 * loose one at rest barred the places of the others: now those that may stay where they lie are marked first,
 * and the others are found places one by one with those still to be found not in the way (`but`).
 */
export const loosenFromPile = (things: ThingsSlice, t: Thing): void => {
  if (t.kind !== "stack" || !Number.isInteger(t.data.heap)) return;
  delete t.data.heap;
  delete t.data.heapN;
  delete t.data.heapLone;
  t.data.potLoose = true;
  things.made["pot.loose"] = 1;
};
export const loosenPushed = (things: ThingsSlice, t: Thing): void => {
  if (t.kind !== "stack" || !Number.isInteger(t.data.heap) || moneySpotOf(t) !== "pot") return;
  const pile = t.data.heap;
  const y = t.p[1] - 1e-6;
  for (const g of things.list) {
    if (!g || g.kind !== "stack" || g.data.heap !== pile || g.heldBy !== null || g.data.path === true || g.p[1] < y || moneySpotOf(g) !== "pot") continue;
    loosenFromPile(things, g);
  }
};
export const settleLoosePot = (things: ThingsSlice, tick: number, clock: ClockNumbers): void => {
  if (!things.made["pot.loose"]) return;
  let moving = 0;
  let held = 0;
  let ready: Thing[] | null = null;
  for (const t of things.list) {
    if (!t || t.data.potLoose !== true) continue;
    // It went to a seat, or a man brought it back and it was marked there: no longer loose.
    if (!isMoney(t) || moneySpotOf(t) !== "pot" || Number.isInteger(t.data.heap)) {
      delete t.data.potLoose;
      continue;
    }
    if (t.heldBy !== null) held++;
    else if (t.where !== "table" || !t.asleep || t.data.path === true || "goN" in t.data || t.data.letGo === true) moving++;
    else (ready ??= []).push(t);
  }
  // None is marked on the tick one was loosened (1: the stacks over a pushed one still sleep then), nor while
  // another loose one still moves (see above).
  if (things.made["pot.loose"] === 1) {
    things.made["pot.loose"] = 2;
    return;
  }
  if (moving > 0 || !ready) {
    things.made["pot.loose"] = moving + held > 0 ? 2 : 0;
    return;
  }
  things.made["pot.loose"] = held > 0 ? 2 : 0;
  for (const t of ready) delete t.data.potLoose;
  // The lowest first: one that lies on another of these finds it marked (as takeWhereItLies does).
  ready.sort((a, b) => a.p[1] - b.p[1] || (a.id < b.id ? -1 : 1));
  // First those that may stay where they lie; then each of the others is found a place, with those still to
  // be found one not in its way: they go too.
  const go = ready.filter((t) => !markWhereItLies(things, t, tick, clock, NONE_YET));
  go.forEach((t, i) => markWhereItLies(things, t, tick, clock, go.slice(i + 1)));
};

/** The place potPilePlace gives a stack, with the pile's mark written on it and a stack over the cap counted. */
export const markOnPile = (things: ThingsSlice, t: Thing, n: number, asked?: { at: Flat; yaw: number }, but?: readonly Thing[], clearWay?: (at: Flat, yaw: number) => boolean): { at: Flat; yaw: number } => {
  const place = potPilePlace(things, t, n, asked, but, clearWay);
  delete t.data.heapLone;
  t.data.heap = place.pile;
  t.data.heapN = place.nth;
  if (place.overCap) things.made["pot.overcap"] = (things.made["pot.overcap"] ?? 0) + 1;
  return { at: place.at, yaw: place.yaw };
};

/** Money of the player's that lies past the line becomes the pot's where it lies (the game has taken the move). */
export const takeWhereItLies = (things: ThingsSlice, seat: SeatName, stacks: number, tick?: number, clock?: ClockNumbers): number => {
  let left = stacks;
  const taken: Thing[] = [];
  for (const t of moneyOf(things, seat)) {
    if (left <= 0) break;
    if (t.where !== "table" || t.heldBy !== null || !isPastTheLine([t.p[0], t.p[2]])) continue;
    if (stacksWorth(t) > left) continue;
    t.data.spot = "pot";
    t.data.pile = -1;
    t.owner = null;
    left -= stacksWorth(t);
    if (t.kind === "stack" && t.data.path !== true) taken.push(t);
  }
  // The mark for a pile's stacks, the lowest first: a stack of his that lies on another of this take finds it marked.
  taken.sort((a, b) => a.p[1] - b.p[1] || (a.id < b.id ? -1 : 1));
  for (const t of taken) markWhereItLies(things, t, tick, clock);
  return stacks - left;
};

/** `stacks` worth of the pot goes to a seat's piles (the pot pushed to the winner, or stacks slid back). */
export const potTo = (things: ThingsSlice, seat: SeatName, stacks: number, tick: number, clock: ClockNumbers, by?: Pick<MoveBy, "seat" | "kind">): number => {
  let left = stacks;
  let n = 0;
  // The stamp's count is of the pieces that go, known only when all are chosen: written after the loop.
  const went: Thing[] = [];
  // Where each chosen piece goes; they are sent after the loop, the highest first (see there).
  const sends: { t: Thing; to: [number, number]; q: Quat }[] = [];
  // Rolls first while they fit, then stacks FROM THE PILE TOPS DOWN (the lead's B4795 (2), Dec 9, 2026): the
  // highest first, and of two as high the one whose name sorts first. So no stack that stays in the pot lies
  // over one that goes. Before, the stacks were taken by name alone: MEASURED by tests/table.potpiles on
  // 6a028443, fifteen stacks in two piles, a take of 1 to 14: 13 of 14 takes left a stack over a taken one,
  // the most 10. A stack still on its way is read at the height it has on this tick.
  const pot = potOf(things).sort((a, b) => stacksWorth(b) - stacksWorth(a) || b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1));
  for (const t of pot) {
    const worth = stacksWorth(t);
    if (worth > left) continue;
    t.data.spot = "pile";
    t.owner = seat;
    // It is no pile's of the pot any more.
    delete t.data.heap;
    delete t.data.heapN;
    delete t.data.heapLone;
    delete t.data.potLoose;
    if (t.kind === "roll") {
      const spot = moneySpots(seat).roll;
      const have = moneyOf(things, seat).filter((x) => x.kind === "roll" && x !== t).length;
      t.data.pile = -1;
      sends.push({ t, to: [spot.at[0] + have * (ROLL.size[0] + 0.004), spot.at[1]], q: qLying(0) });
    } else {
      const pile = nextPile(things, seat);
      t.data.pile = pile;
      const spot = pileAt(seat, pile, Number(things.made[`stack.${seat}`] ?? 0) + n);
      sends.push({ t, to: [spot.at[0], spot.at[1]], q: qLying(spot.yaw) });
    }
    went.push(t);
    left -= worth;
    n++;
    if (left <= 0) break;
  }
  // The heap is taken from its top down: the highest piece goes first (as a push takes from the top of his
  // piles), so none is taken from under one that still lies there. Which pieces go and where is as chosen
  // above; only the order of going is by height. With a hand's steps that do not come earlier for a later
  // piece, no stack then stands drawn in the air over a gap (the lead's B844, 2).
  const byHeight = sends.map((s, i) => ({ s, i })).sort((a, b) => b.s.t.p[1] - a.s.t.p[1] || a.i - b.i);
  byHeight.forEach(({ s }, k) => startPath(s.t, s.to, s.q, tick, clock, { delayTicks: k * 3, ...(by ? { by: { ...by, nth: k, of: 0 } } : {}) }));
  if (by) for (const t of went) t.data.mvOf = went.length;
  if (by) stampTop(went);
  return stacks - left;
};
