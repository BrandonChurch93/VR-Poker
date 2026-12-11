// THE STAKED KEYS AFTER THE HAND (the lead's B5466 (1), B5470 (1) and B5482 (1), Dec 9, 2026).
//
// What was there (MEASURED Dec 9 on b9900872, night.first, the made-up player, the world alone): the table had
// no case for keys_won or keys_lost. Won (seed 5) the keys lay at the pot's middle, owner none, for the 47,577
// ticks to the night's end; lost (seed 3) they lay there for the 653 ticks to the night's end while the
// dealer's "take the keys" ran its 72 ticks beside them.
//
// THE STAKE'S PLACE (the lead's B5503: "lost keys lie 70 mm nearer the dealer than the pot's middle"): by his
// scene's sum the dealer's palm is 65.6 mm short of the pot's middle and reaches a place 70 mm nearer him. The
// keys cannot know at the stake that they will be lost, and MEASURED on seeds 3 and 5 that place is free at the
// stake (the pot has no piece yet; the nearest thing is 133.5 mm from the keys there) and is not free at
// keys_lost (three of the pot's 15 pieces lie in it). So the stake itself lays them there (`keysStaked`): the
// free place the table's own search gives nearest the point STAKE_NEARER_DEALER_M from the middle toward the
// dealer's seat, in the turn the pot's first place has, by the same slide as before.
//
// WON (B5470 (1)(ii): "42 ticks alone, the stake's way run back to their home, owner You from keys_won; no
// men's action is made for it"): the keys are the player's on the tick keys_won is shown. Lying where the stake
// laid them they slide home by the stake's own kind of way (cards.ts, startPath, a slide on the felt), to
// their home or, with their home taken, to the free place the table's own search gives nearest it. In a hand,
// on a way, or lying off the place the stake laid them at (a hand has had them), they are sent nowhere.
//
// LOST (B5482 (1): "the dealer takes them, they rest at the dealer's money, the dealer's"): on the tick
// keys_lost is shown the keys become the dealer's where they lie (so no hand of the player's takes them:
// src/hands/system.ts, a man's own thing), and the free place at the dealer's money is found and kept on them
// (`takeX`, `takeZ`). They do not move then. WHERE (the lead's B6019, Dec 10, 2026): that search asked for the
// place nearest the MIDDLE of his money for the keys' own outline, so they landed 8.1 and 8.4 mm from a stack
// of his (MEASURED, seeds 3 and 7) and a hand at them stood in his stacks. It now asks for the place nearest a
// point of its own before the dealer (`takenPoint`), the one place of his reach where the keys stood 60 mm
// clear of all money on every one of 184 asks through four nights (kit/notes/table-keysplace.b6019.md). While the dealer does "take the keys" (`stepKeysTaken`, each tick
// of that action), their way to that place begins two of the table's ticks before its grab mark, stamped as
// his move (handsteps.ts, kind "keys": the stamp is written by the move's own action, `NAMED`), so the world's
// place first leaves the middle on the grab mark's tick. With steps of his scene's giver the reader (onmove.ts)
// draws them standing till his touch, riding his hold to his let go and going on; with none they are drawn as
// the world has them, going alone.
// NOT BUILT, by name: keys in the player's hand, or carried off the middle by it, on keys_lost (the lead's
// B5470 (1)(i): its cost is said first); a dealer who never does "take the keys" or is cut before its grab
// mark (the keys stay the dealer's at the middle).
import type { ClockNumbers } from "../../core/tick";
import type { ManState, Thing, ThingsSlice } from "../../core/world";
import type { ManName } from "../../game/events";
import { marksOf } from "../sal/puppet/api";
import { startPath } from "./cards";
import { hyp2 } from "./hyp";
import { hasKind, qLying, yawOf } from "./kinds";
import { footprintOf, gapBetween } from "./landing";
import { REST_CLEAR_M, SEATS } from "./layout";
import { LAY_CLEAR_M, LET_GO } from "./letgo";
import { freePotPlace, potOf } from "./money";
import { freePlaceNear } from "./queries";
import { groundAt, halfOf, isFlat } from "./things";

/** The staked keys lie this far nearer the dealer than the pot's middle, in metres (the lead's B5503). */
export const STAKE_NEARER_DEALER_M = 0.07;
/** A way begun on the table's tick T has the world's place first off where it lay when the world's tick reads T + this. */
const LEAVES_AFTER_TICKS = 2;
/** Lying off the place the stake laid them at by more than this, a hand has had them. In metres: half their own breadth. */
const AS_STAKED_M = 0.045;

/** The taken keys are sent to the free place nearest the point this far before the dealer's seat's middle and this far to his right, in metres (B6019). */
export const KEYS_TAKEN_BEFORE_M = 0.399;
export const KEYS_TAKEN_RIGHT_M = 0.075;
/** That point on the felt. His right, seen from above, for a man who faces f: (-f.z, f.x). */
export const takenPoint = (dealer: ManName): [number, number] => {
  const s = SEATS[dealer];
  return [s.at[0] + s.facing[0] * KEYS_TAKEN_BEFORE_M - s.facing[1] * KEYS_TAKEN_RIGHT_M, s.at[1] + s.facing[1] * KEYS_TAKEN_BEFORE_M + s.facing[0] * KEYS_TAKEN_RIGHT_M];
};

const keysIn = (things: ThingsSlice): Thing | undefined => {
  const all = things.list;
  for (let i = 0; i < all.length; i++) if (all[i] && all[i]!.kind === "keys") return all[i];
  return undefined;
};
/** The staked keys lying where the stake's way laid them: on the table, in no hand, on no way. */
const liesAsStaked = (t: Readonly<Thing>): boolean =>
  t.data.spot === "pot" && t.where === "table" && t.heldBy === null && t.data.path !== true && t.data.letGo !== true && hyp2(t.p[0] - Number(t.data.toX), t.p[2] - Number(t.data.toZ)) <= AS_STAKED_M;

/** keys_staked is shown: the keys are the pot's and slide to their place 70 mm nearer the dealer than its middle. */
export const keysStaked = (things: ThingsSlice, t: Thing, dealer: ManName, tick: number, clock: ClockNumbers): void => {
  const seat = SEATS[dealer].at;
  const far = hyp2(seat[0], seat[1]);
  const want: [number, number] = far > 0 ? [(seat[0] / far) * STAKE_NEARER_DEALER_M, (seat[1] / far) * STAKE_NEARER_DEALER_M] : [0, 0];
  // The turn the pot's own place gave them before; the place is not taken from it.
  const yaw = freePotPlace(things, t, potOf(things).length).yaw;
  t.data.spot = "pot";
  t.data.pile = -1;
  // Nobody's while the place is found: the search reads a lying thing against every man's piles but its owner's.
  t.owner = null;
  const to = freePlaceNear(things, t.id, want, REST_CLEAR_M) ?? want;
  startPath(t, to, qLying(yaw), tick, clock, { slideOnly: true });
};

/** keys_won is shown: the keys are the player's again, and go home if they lie where the stake laid them. */
export const keysWon = (things: ThingsSlice, tick: number, clock: ClockNumbers): void => {
  const t = keysIn(things);
  if (!t || t.data.spot !== "pot") return;
  const asStaked = liesAsStaked(t);
  t.owner = "You";
  delete t.data.spot;
  delete t.data.pile;
  if (!asStaked || typeof t.data.homeX !== "number" || typeof t.data.homeZ !== "number") return;
  const home: [number, number] = [t.data.homeX, t.data.homeZ];
  const to = freePlaceNear(things, t.id, home) ?? home;
  startPath(t, to, qLying(Number(t.data.homeYaw ?? 0)), tick, clock, { slideOnly: true });
};

/** keys_lost is shown: the keys are the dealer's where they lie, and their place before him, by his money, is found. */
export const keysLost = (things: ThingsSlice, dealer: ManName): void => {
  const t = keysIn(things);
  if (!t || !liesAsStaked(t)) return;
  // Found while they are nobody's: the search reads a lying thing against every man's piles but its owner's.
  const to = freePlaceNear(things, t.id, takenPoint(dealer), REST_CLEAR_M);
  if (!to) return;
  t.data.takeX = to[0];
  t.data.takeZ = to[1];
  t.owner = dealer;
};

/**
 * Whether a thing AT REST stands at the place kept for the taken keys (the lead's B6254 (3), scratch): on the
 * table, on no way, in no hand; not flat, or flat with its top LET_GO.pileM or more over what it lies on (a
 * stack, a pile, a glass), and under the search's own clearance with room (5 + 3 mm) from the keys' outline
 * laid there. A thing on its way is not read: it passes, and the kept place stands (way A).
 */
const standsAtKept = (things: ThingsSlice, t: Thing, at: [number, number]): boolean => {
  let own: ReturnType<typeof footprintOf> | undefined;
  for (const g of things.list) {
    if (!g || g === t || !hasKind(g.kind) || g.where !== "table" || g.heldBy !== null || g.data.path) continue;
    if (isFlat(g) && g.p[1] + halfOf(g) - groundAt(g.p[0], g.p[2]).y < LET_GO.pileM) continue;
    if (hyp2(g.p[0] - at[0], g.p[2] - at[1]) > KEPT_READ_WITHIN_M) continue;
    own ??= footprintOf({ ...t, p: [at[0], t.p[1], at[1]] });
    if (gapBetween(own, footprintOf(g)) < LAY_CLEAR_M + REST_CLEAR_M - KEPT_TIE_M) return true;
  }
  return false;
};
/** A thing whose middle lies farther than this from the kept place is not measured against it, in metres. */
const KEPT_READ_WITHIN_M = 0.3;
/** A thing this much nearer than the search's clearance is read as clear, as the search's own answer is, in metres. */
const KEPT_TIE_M = 0.000001;

/** Each tick the dealer is doing "take the keys": the keys' way to his money begins, as his move, so that they leave the middle on its grab mark. */
export const stepKeysTaken = (things: ThingsSlice, sal: Readonly<ManState>, dealer: ManName, tick: number, clock: ClockNumbers): void => {
  const t = keysIn(things);
  if (!t || t.owner !== dealer || typeof t.data.takeX !== "number" || typeof t.data.takeZ !== "number" || !liesAsStaked(t)) return;
  const marks = marksOf(sal, dealer);
  let grab = -1;
  for (const m of marks) if (m.mark === "grab") grab = m.tick;
  // MEASURED: a way begun on the table's tick T is first off its place when the world's tick reads T + 2 (the
  // table steps tick T as the world goes to T + 1, and the way's first step is on the step after).
  if (grab < 0 || tick < grab - LEAVES_AFTER_TICKS) return;
  // Asked again, once (the lead's B6039 (5) and B6219 (4)): the place found on keys_lost may have been found
  // on a tick when something on its way lay at the usual place, so the search stepped aside toward his money.
  // On the one tick the way begins the search is asked once more, the keys read as nobody's as on keys_lost,
  // and the answer nearer his point is kept. A thing that has come to REST at the kept place since (a
  // stack, a pile, a glass; `standsAtKept`) is answered too: then the new answer is taken though it is
  // farther. What this does not cure: a single card at rest there (the search does not read it), and the
  // 60 mm from money when the thing is money (the search clears it by 8 mm).
  const point = takenPoint(dealer);
  t.owner = null;
  const again = freePlaceNear(things, t.id, point, REST_CLEAR_M);
  t.owner = dealer;
  if (again && (hyp2(again[0] - point[0], again[1] - point[1]) < hyp2(t.data.takeX - point[0], t.data.takeZ - point[1]) || standsAtKept(things, t, [t.data.takeX, t.data.takeZ]))) {
    t.data.takeX = again[0];
    t.data.takeZ = again[1];
  }
  const to: [number, number] = [t.data.takeX, t.data.takeZ];
  delete t.data.takeX;
  delete t.data.takeZ;
  delete t.data.spot;
  delete t.data.pile;
  startPath(t, to, qLying(yawOf(t.q)), tick, clock, { slideOnly: true, by: { seat: dealer, kind: "keys", nth: 0, of: 1 } });
};
