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
import { kindOf, qLying } from "./kinds";
import { isLow, layAt, makeThing } from "./things";
import { holdPointOf, startPath } from "./cards";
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
    if (!g || g === t || g.kind === "card") continue;
    // A piece of the pot in the player's hand, or on its way back from it, holds the heap place it was taken
    // from (potTakenFrom): no later piece is laid there.
    const taken = potTakenFrom(g);
    if (taken && (g.heldBy !== null || g.where !== "table")) heapAt.push(taken.at);
    if (g.heldBy !== null) continue;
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

/** One piece of money becomes the pot's and goes to its place in the middle. */
export const toPot = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers, delayTicks = 0, by?: MoveBy) => {
  const n = potOf(things).length;
  const place = freePotPlace(things, t, n);
  t.data.spot = "pot";
  t.data.pile = -1;
  t.owner = null;
  startPath(t, place.at, qLying(place.yaw), tick, clock, { slideOnly: true, delayTicks, ...(by ? { by } : {}) });
};

/** Money of the player's that lies past the line becomes the pot's where it lies (the game has taken the move). */
export const takeWhereItLies = (things: ThingsSlice, seat: SeatName, stacks: number): number => {
  let left = stacks;
  for (const t of moneyOf(things, seat)) {
    if (left <= 0) break;
    if (t.where !== "table" || t.heldBy !== null || !isPastTheLine([t.p[0], t.p[2]])) continue;
    if (stacksWorth(t) > left) continue;
    t.data.spot = "pot";
    t.data.pile = -1;
    t.owner = null;
    left -= stacksWorth(t);
  }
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
  // Rolls first while they fit, then stacks: the nearest to the seat first, so the heap is pulled apart from his side.
  const pot = potOf(things).sort((a, b) => stacksWorth(b) - stacksWorth(a) || (a.id < b.id ? -1 : 1));
  for (const t of pot) {
    const worth = stacksWorth(t);
    if (worth > left) continue;
    t.data.spot = "pile";
    t.owner = seat;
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
  // A piece the player's hand still holds (the lead's B5542 (4)): the table ends the hold on this tick, tells it
  // in one row, and the piece's way begins on the tick after (stepPotOwed), with the stamp and the wait it
  // would have had. It is the seat's from this tick, as every piece that goes.
  const owed: { t: Thing; k: number }[] = [];
  byHeight.forEach(({ s }, k) => {
    forgetPotTaken(s.t);
    if (s.t.heldBy === null) return void startPath(s.t, s.to, s.q, tick, clock, { delayTicks: k * 3, ...(by ? { by: { ...by, nth: k, of: 0 } } : {}) });
    const t = s.t;
    t.heldBy = null;
    t.where = "air";
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    t.asleep = true;
    t.data.path = false;
    t.data.potOwedTick = (Number.isFinite(tick) ? tick : 0) + 1;
    t.data.potOwedX = s.to[0];
    t.data.potOwedZ = s.to[1];
    t.data.potOwedQx = s.q[0];
    t.data.potOwedQy = s.q[1];
    t.data.potOwedQz = s.q[2];
    t.data.potOwedQw = s.q[3];
    t.data.potOwedWait = Math.max(0, k * 3 - 1);
    if (by) {
      t.data.potOwedSeat = by.seat;
      t.data.potOwedKind = by.kind;
      t.data.potOwedNth = k;
    }
    things.happened.push({ what: "came_back", id: t.id, at: [t.p[0], t.p[1], t.p[2]], speed: 0, on: "pot" });
    owed.push({ t, k });
  });
  if (by) for (const t of went) t.data.mvOf = went.length;
  if (by) stampTop(went);
  if (by) for (const { t } of owed) t.data.potOwedOf = went.length;
  return stacks - left;
};

const POT_TAKEN_KEYS = ["potFromX", "potFromZ", "potFromYaw"] as const;
const POT_OWED_KEYS = ["potOwedTick", "potOwedX", "potOwedZ", "potOwedQx", "potOwedQy", "potOwedQz", "potOwedQw", "potOwedWait", "potOwedSeat", "potOwedKind", "potOwedNth", "potOwedOf"] as const;
/** Is it a piece of the pot: money that is no seat's, in the heap or on its way there? */
export const isPots = (t: Readonly<Thing> | undefined | null): boolean => !!t && isMoney(t as Thing) && moneySpotOf(t as Thing) === "pot";
/**
 * A PIECE OF THE POT IN THE PLAYER'S HAND GOES BACK WHERE IT WAS (the lead's B5542 (4), Dec 9, 2026; the
 * script's B9). The heap place a piece of the pot was taken from by a hand, written on the tick it is taken
 * (queries.ts, hold): where it lay, or where its way to the heap was to end. Null for a piece no hand took.
 */
export const potTakenFrom = (t: Readonly<Thing>): { at: Flat; yaw: number } | null => {
  const x = t.data.potFromX, z = t.data.potFromZ, yaw = t.data.potFromYaw;
  if (typeof x !== "number" || typeof z !== "number" || !Number.isFinite(x) || !Number.isFinite(z)) return null;
  return { at: [x, z], yaw: typeof yaw === "number" && Number.isFinite(yaw) ? yaw : 0 };
};
/** Writes the place a piece of the pot is taken from; a piece passed from hand to hand keeps its first. */
export const notePotTaken = (t: Thing, yaw: number): void => {
  if (potTakenFrom(t) && t.heldBy !== null) return;
  const onWay = t.data.path === true && Number.isFinite(Number(t.data.toX)) && Number.isFinite(Number(t.data.toZ));
  t.data.potFromX = onWay ? Number(t.data.toX) : t.p[0];
  t.data.potFromZ = onWay ? Number(t.data.toZ) : t.p[2];
  t.data.potFromYaw = yaw;
};
const forgetPotTaken = (t: Thing): void => {
  for (const key of POT_TAKEN_KEYS) if (key in t.data) delete t.data[key];
};
/** The way of a piece whose hold the table ended on the pot's push begins: on the tick after (potTo). */
export const stepPotOwed = (things: ThingsSlice, tick: number, clock: ClockNumbers): void => {
  for (const t of things.list) {
    if (!t || typeof t.data?.potOwedTick !== "number" || tick < t.data.potOwedTick) continue;
    const d = t.data;
    const to: [number, number] = [Number(d.potOwedX), Number(d.potOwedZ)];
    const q: Quat = [Number(d.potOwedQx), Number(d.potOwedQy), Number(d.potOwedQz), Number(d.potOwedQw)];
    const by: MoveBy | null = typeof d.potOwedSeat === "string" ? { seat: d.potOwedSeat as MoveBy["seat"], kind: d.potOwedKind as MoveBy["kind"], nth: Number(d.potOwedNth), of: Number(d.potOwedOf ?? 1) } : null;
    const wait = Number(d.potOwedWait ?? 0);
    for (const key of POT_OWED_KEYS) if (key in d) delete d[key];
    t.asleep = false;
    startPath(t, to, q, tick, clock, { delayTicks: wait, ...(by ? { by } : {}) });
    // Its stamp's top: the top of the pieces that went with it, if any still carries the move's stamp; else its own.
    if (by) {
      const mate = things.list.find((g) => g && g !== t && g.data?.mvSeat === by.seat && g.data?.mvKind === by.kind && typeof g.data?.mvTx === "number");
      if (mate) {
        d.mvTx = mate.data.mvTx!;
        d.mvTy = mate.data.mvTy!;
        d.mvTz = mate.data.mvTz!;
      } else stampTop([t]);
    }
  }
};
