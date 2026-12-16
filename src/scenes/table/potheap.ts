/**
 * THE POT IS A LOOSE HEAP (the lead's B8037 item 4, Dec 15, 2026: "more than four places at uneven distances
 * from the middle, each stack its own turn, a stack may rest ON another and never IN it ... the staked keys
 * get a place of their own in the heap").
 *
 * A banded stack lies flat: it cannot lean. In the pot it rests on the highest pot stack its OUTLINE lies over
 * (things.ts, `stacksMeet`: the pot's own rule), so it is IN none, whatever order the pieces land in. What the
 * rule does not give is that a piece is CARRIED: laid anywhere it could rest on a corner. So the heap's places
 * are a made row (`pot-heap.json`, made by `makeHeapPlaces`, potheap-make.ts; tests/table.potheap holds the
 * file to the maker and the row to these rules). Laid in the row's order, each piece
 *   - lies on the felt `HEAP.gapM` clear of every piece before it, or on pieces: then `HEAP.carried` or more of
 *     its outline lies on the pieces right under it and its middle is over one of them;
 *   - meets a piece before it by `HEAP.meetM` or more, or is `HEAP.gapM` clear of it: no pair hangs on a hair;
 *   - keeps its corners inside `HEAP.reachM` of the table's middle and its middle inside the pot's disc;
 *   - keeps its middle inside T's dashed reach line or `HEAP.pastReachM` past it at the most: the pot is an
 *     amber place of T's key, one the seated player reaches (tests/table.layout holds T's antes to it);
 *   - keeps clear of the ranking card where the layout lays it (and of the keys' place, where one is kept).
 * THE ROW IS A FLOOR OF THREE AND A HEAP ON IT (potheap-make.ts); the floor's fourth quarter, on the player's
 * left, is THE KEYS' OWN PLACE (`KEYS_PLACE`): no place of the row comes within `HEAP.cardGapM` of its round, so
 * the heap is laid the same with the keys there or not. The keys are staked on an empty pot (src/game/events.ts:
 * the one last hand, the men's stacks put in against them after), so the place is free for them. MEASURED
 * before, the keys taking a heap place (tests/table.potheap, staked first, the men's 45 stacks after): the
 * stacks stood on 23 levels, 15 without the keys. In every other hand that quarter is where the made-up
 * player's bet lies after the men's three antes (tests/hands.betpile-men: 0 pairs); THE PLAYER'S BET'S ROOM
 * (`BET_ROOM`) is not kept.
 * MEASURED before, the pot's four squared piles (tests/table.pilesapart): 0 pairs in one another; the lead on
 * the picture: "four squared piles read tidier than T". Headset: UNKNOWN.
 */
import { valueAt } from "../../core/random";
import { hyp2 } from "./hyp";
import { kindOf } from "./kinds";
import { gapBetween } from "./landing";
import { LINE, REACH_LINE, insideReach, placeOf, type Flat } from "./layout";
import made from "./pot-heap.json";

export const HEAP = {
  /** The heap's own middle on the felt: where the four squared piles' middle was, 8 mm from the table's middle away from the player. */
  mid: [0, -0.008] as Flat,
  /** No corner of a piece lies farther than this from the table's middle (the line is at 0.16). */
  reachM: 0.156,
  /** A piece's middle lies inside T's reach line or no farther than this past it (seat.layoutToleranceM is 0.05). */
  pastReachM: 0.048,
  /** A piece on the felt is this clear of every other piece; so is every pair that does not meet. */
  gapM: 0.003,
  /** Two pieces that meet lie this deep over one another at the least. */
  meetM: 0.004,
  /**
   * No corner of a piece lies farther than this to the player's right: the way Sal serves a bought thing over
   * the table to where it lands, right of the pot (landing.ts). MEASURED on T's table with a pile of the heap
   * reaching x 0.14 to 0.16 there: the peanut bowl and the camera had no way to the felt and went by the floor
   * (tests/table.landing, 3 rows red). The four squared piles before reached x 0.107.
   */
  laneX: 0.107,
  /** A piece is this clear of the ranking card's place and of the keys' place. */
  cardGapM: 0.006,
  /** Off the felt, this share of a piece's outline lies on the pieces right under it. */
  carried: 0.6,
  /** Two heights are one height when they are this near. */
  sameM: 0.0005,
} as const;

/**
 * The staked keys' own place (kept: no stack's place of the row comes within `HEAP.cardGapM` of its round): the
 * floor's fourth quarter. MEASURED on the row's three floor stacks and the ranking card: a round of 46 mm here is
 * 24.6 mm clear of them all, the most the ring gives on a 1 mm grid, its far edge 155.8 mm from the table's middle.
 */
export const KEYS_PLACE: { at: Flat; yaw: number; radiusM: number; kept: boolean } = { at: [-0.105, 0.032], yaw: 0, radiusM: 0.046, kept: true };

/** A piece of the heap as the rules read it: its outline from above, its middle, its turn, its bottom and top over the felt. */
export interface HeapPiece {
  poly: Flat[];
  at: Flat;
  yaw: number;
  bottom: number;
  top: number;
}

const STACK = kindOf("stack").size;

/** The four corners of a stack lying at a place, seen from above (the kind's box, turned as `qLying` turns it). */
export const stackOutline = (at: Flat, yaw: number): Flat[] => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const hx = STACK[0] / 2;
  const hz = STACK[2] / 2;
  return [[hx, hz], [hx, -hz], [-hx, -hz], [-hx, hz]].map(([x, z]) => [at[0] + x * c + z * s, at[1] - x * s + z * c] as Flat);
};

export const areaOf = (poly: readonly Flat[]): number => {
  let twice = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    twice += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(twice) / 2;
};

/** Whether a point lies in an outline whose corners go one way round (a box's, a round's). */
export const holds = (poly: readonly Flat[], x: number, z: number): boolean => {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const side = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (side === 0) continue;
    if (sign === 0) sign = side > 0 ? 1 : -1;
    else if (side > 0 !== sign > 0) return false;
  }
  return true;
};

/** The area two such outlines share, m2: the one cut by each side of the other. */
export const sharedArea = (a: readonly Flat[], b: readonly Flat[]): number => {
  let cut: Flat[] = a.map((p) => [p[0], p[1]] as Flat);
  // Which side of b's edges is inside: the side its own middle is on.
  const mx = b.reduce((s, p) => s + p[0], 0) / b.length;
  const mz = b.reduce((s, p) => s + p[1], 0) / b.length;
  for (let i = 0; i < b.length && cut.length > 0; i++) {
    const e0 = b[i]!;
    const e1 = b[(i + 1) % b.length]!;
    const side = (p: Flat): number => (e1[0] - e0[0]) * (p[1] - e0[1]) - (e1[1] - e0[1]) * (p[0] - e0[0]);
    const inward = side([mx, mz]) >= 0 ? 1 : -1;
    const next: Flat[] = [];
    for (let k = 0; k < cut.length; k++) {
      const p = cut[k]!;
      const q = cut[(k + 1) % cut.length]!;
      const sp = side(p) * inward;
      const sq = side(q) * inward;
      if (sp >= 0) next.push(p);
      if (sp >= 0 !== sq >= 0) {
        const f = sp / (sp - sq);
        next.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
      }
    }
    cut = next;
  }
  return cut.length < 3 ? 0 : areaOf(cut);
};

/**
 * How far apart two boxes' outlines are along the best of their sides' ways, metres: over 0 they do not meet
 * and are at least that far apart; under 0 they meet, that deep. (The world's own question, `stacksMeet`, is
 * whether this is under 0.)
 */
export const apartBy = (a: readonly Flat[], b: readonly Flat[]): number => {
  let best = -Infinity;
  for (const p of [a, b]) {
    for (let i = 0; i < p.length; i++) {
      const ex = p[(i + 1) % p.length]![0] - p[i]![0];
      const ez = p[(i + 1) % p.length]![1] - p[i]![1];
      const l = Math.hypot(ex, ez);
      const nx = ez / l;
      const nz = -ex / l;
      let a0 = Infinity;
      let a1 = -Infinity;
      let b0 = Infinity;
      let b1 = -Infinity;
      for (const c of a) { const d = c[0] * nx + c[1] * nz; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
      for (const c of b) { const d = c[0] * nx + c[1] * nz; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      best = Math.max(best, b0 - a1, a0 - b1);
    }
  }
  return best;
};

/** How a stack laid with this outline and middle rests on these pieces by the pot's rule, and whether it rests well (the head of the file). */
export const restsOn = (poly: readonly Flat[], at: Flat, pieces: readonly HeapPiece[]): { ok: boolean; bottom: number; carried: number } => {
  let bottom = 0;
  let hair = false;
  for (const g of pieces) {
    const apart = apartBy(poly, g.poly);
    if (apart > -HEAP.meetM && apart < HEAP.gapM) hair = true;
    if (apart < 0 && g.top > bottom) bottom = g.top;
  }
  if (bottom === 0) return { ok: !hair, bottom, carried: 1 };
  let on = 0;
  let midHeld = false;
  for (const g of pieces) {
    if (Math.abs(g.top - bottom) > HEAP.sameM || apartBy(poly, g.poly) >= 0) continue;
    on += sharedArea(poly, g.poly);
    if (holds(g.poly, at[0], at[1])) midHeld = true;
  }
  const carried = on / areaOf(poly);
  return { ok: !hair && midHeld && carried >= HEAP.carried, bottom, carried };
};

/** No keys' place: an outline far off the table, for a place that is asked about with no room kept for the keys. */
export const NO_KEYS_PLACE: Flat[] = [[9, 9], [9.1, 9], [9, 9.1]];
/** The keys' place as an outline (16 sides about its round). */
export const keysPlaceOutline = (): Flat[] => {
  const out: Flat[] = [];
  const r = KEYS_PLACE.radiusM / Math.cos(Math.PI / 16);
  for (let i = 0; i < 16; i++) out.push([KEYS_PLACE.at[0] + r * Math.cos((i * Math.PI) / 8), KEYS_PLACE.at[1] + r * Math.sin((i * Math.PI) / 8)]);
  return out;
};

/** The ranking card's outline where the layout lays it. */
export const rankingCardOutline = (): Flat[] => {
  const part = placeOf("ranking_card").parts[0]!;
  const size = kindOf("ranking_card").size;
  const c = Math.cos(part.yaw);
  const s = Math.sin(part.yaw);
  const hx = size[0] / 2;
  const hz = size[2] / 2;
  return [[hx, hz], [hx, -hz], [-hx, -hz], [-hx, hz]].map(([x, z]) => [part.at[0] + x * c + z * s, part.at[1] - x * s + z * c] as Flat);
};

/** Whether a stack's outline is in the heap's own room: inside the reach, its middle in the pot's disc, clear of the ranking card's place and of the keys' place. */
/** How far a place lies past T's dashed reach line, metres: 0 inside it. */
export const pastReach = (at: Flat): number => {
  if (insideReach(at)) return 0;
  let least = Infinity;
  for (let i = 1; i < REACH_LINE.length; i++) {
    const a = REACH_LINE[i - 1]!;
    const b = REACH_LINE[i]!;
    const len2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    const s = Math.max(0, Math.min(1, ((at[0] - a[0]) * (b[0] - a[0]) + (at[1] - a[1]) * (b[1] - a[1])) / len2));
    least = Math.min(least, hyp2(at[0] - a[0] - (b[0] - a[0]) * s, at[1] - a[1] - (b[1] - a[1]) * s));
  }
  return least;
};

/**
 * THE PLAYER'S BET HAS ROOM OF ITS OWN (Dec 15, 2026; the lead's B1806 (2), Dec 6: "0 pairs of any man's stack
 * into the player's pile"). The seated player lays his bet past his line with his own hand; the made-up player
 * lays it at (0, 0.04) where that is free (src/hands/player-script.ts, BET_AT, BET_TURNS, BET_CLEAR_M: the
 * stack as it is turned and at four turns from that, 5 mm clear of what LIES). A man's stack on its way to the
 * heap does not lie yet, so a heap place over that room is one his bet is laid into. MEASURED with the heap's
 * row made without this room (tests/hands.betpile-men, hand.whole, seeds 1987, 2, 5, 9): 38 pairs of a man's
 * stack on or under his, 33.1 and 55.0 mm into each other, the first at the ante. So no place of the row comes
 * into the room: a stack at `at`, at every turn from `turnFrom` to `turnTo` (his two piles lie at 0 and 15
 * degrees; BET_TURNS are -10 to +20 from that), `clearM` clear. MEASURED on the four seeds: each of his bets lies at
 * (0.0, 40.0) mm turned 12.2 degrees, one on another.
 */
/*
 * `kept` is false. MEASURED with the room kept: a row of places thrown about the middle has 2 on the felt, or 1,
 * and is a tower (34 stacks on 17 or 18 levels); with the serving lane too, one pile. With the floor of three
 * (potheap-make.ts) the made-up player's bet finds the fourth quarter free: tests/hands.betpile-men, 0 pairs.
 */
export const BET_ROOM: { at: Flat; turnFrom: number; turnTo: number; turnStep: number; clearM: number; kept: boolean } = { at: [0.11, 0.035], turnFrom: -0.1745, turnTo: 0.611, turnStep: 0.0873, clearM: 0.005, kept: false };
let betRoomMade: Flat[][] | null = null;
let betRoomOf = "";
/** The bet's room as outlines: the stack at its place, at each turn of the room. */
export const betRoomOutlines = (): Flat[][] => {
  const of = `${BET_ROOM.at[0]} ${BET_ROOM.at[1]} ${BET_ROOM.turnFrom} ${BET_ROOM.turnTo} ${BET_ROOM.turnStep}`;
  if (betRoomMade && betRoomOf === of) return betRoomMade;
  const out: Flat[][] = [];
  for (let yaw = BET_ROOM.turnFrom; yaw <= BET_ROOM.turnTo + 1e-9; yaw += BET_ROOM.turnStep) out.push(stackOutline(BET_ROOM.at, yaw));
  betRoomMade = out;
  betRoomOf = of;
  return out;
};

export const inHeapRoom = (poly: readonly Flat[], at: Flat, card: Flat[], keys: Flat[]): boolean => {
  if (hyp2(at[0], at[1]) > LINE.potDiscRadius - 0.005) return false;
  if (pastReach(at) > HEAP.pastReachM) return false;
  for (const c of poly) if (hyp2(c[0], c[1]) > HEAP.reachM || c[0] > HEAP.laneX) return false;
  if (BET_ROOM.kept) for (const bet of betRoomOutlines()) if (gapBetween(poly as Flat[], bet) < BET_ROOM.clearM) return false;
  return gapBetween(poly as Flat[], card) >= HEAP.cardGapM && (!KEYS_PLACE.kept || gapBetween(poly as Flat[], keys) >= HEAP.cardGapM);
};

/**
 * WHERE THE ROW DOES NOT SERVE (a thing of the player's lies in the ring and bars places of the row; the pot was
 * pulled apart in part and filled again): places looked for off the row, the same from the same number. The
 * taker (money.ts, `freePotPlace`) keeps those in the heap's room that are free and where a stack rests well,
 * and takes the lowest of them and of the places SQUARELY ON a piece that has none over it: so the felt fills
 * first and then the pieces carry one each, the lowest first. A place across two pieces is not looked for here:
 * such a piece lies over its neighbours' tops and every piece after it then goes on it. MEASURED with the row alone and a stack of the player's at (0, 0.09) barring 23 of its
 * 48 places: the men's 15 stacks stood on 14 levels, one tower (tests/table.potfree).
 */
export const HEAP_SEARCH = { seed: 8042, samples: 600, spreadM: 0.1 } as const;
export const searchedPlace = (j: number): { at: Flat; yaw: number } => {
  const from = HEAP_SEARCH.spreadM * Math.sqrt(valueAt(HEAP_SEARCH.seed, j, 31));
  const about = valueAt(HEAP_SEARCH.seed, j, 32) * Math.PI * 2;
  return { at: [HEAP.mid[0] + from * Math.cos(about), HEAP.mid[1] + from * Math.sin(about)], yaw: valueAt(HEAP_SEARCH.seed, j, 33) * Math.PI };
};

/** The heap's places in their row's order (pot-heap.json). */
export const HEAP_PLACES: readonly { at: Flat; yaw: number }[] = (made as { places: [number, number, number][] }).places.map((p) => ({ at: [p[0], p[1]] as Flat, yaw: p[2] }));

/** The first `count` places of a row as pieces lying one on another in the row's own order. */
export const heapPieces = (places: readonly { at: Flat; yaw: number }[], count: number = places.length): HeapPiece[] => {
  const out: HeapPiece[] = [];
  for (let i = 0; i < count && i < places.length; i++) {
    const p = places[i]!;
    const poly = stackOutline(p.at, p.yaw);
    const bottom = restsOn(poly, p.at, out).bottom;
    out.push({ poly, at: p.at, yaw: p.yaw, bottom, top: bottom + STACK[1] });
  }
  return out;
};
