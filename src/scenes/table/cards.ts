// CARDS (kit/03-METHOD.md, Cards and money). One deck of 52 (settled S8), named by src/game/cards.ts:
// the thing "card.N" is cardOf(N). A dealt card flies, lands and slides to its place along a path computed
// here: a closed form of the tick, so it never relies on the step to stay out of the table, and it is laid
// to rest by rule at the end. The player's five lie in a row and pick up as one fan, faces to the holder
// (settled S7); a single card can be pinched out of the fan.
import { config } from "../../core/config";
import { passPoint } from "./fan-pass";
import type { ClockNumbers } from "../../core/tick";
import type { ManState, Pose, Quat, Thing, ThingsSlice, Vec3 } from "../../core/world";
import type { Card, GameEvent, ManName, SeatName } from "../../game/events";
import { alreadyAnswered } from "../men/physicals";
import { cardOf, indexOf } from "../../game/cards";
import { valueAt } from "../../core/random";
import { MAN_HOLD, ROWS, SEATS, TABLE, eyesOf, placeOf, rowPlace } from "./layout";
import { cross, hasKind, kindOf, qAxis, qFromAxes, qLying, qMul, qTurn, qUnit, unit, yawOf } from "./kinds";
import glassSteps from "../sal/built/glass.json";
import { sipGlassReturnSteps } from "../sal/built/walkhome";
import { type HeadsSaid, HELD_ROUND, clampInRoom, groundAt, halfOf, heldRound, keepOut, layAt, makeThing, pileAt, pileUnder, thingById, wake } from "./things";
import { stampMove, unstampMove, type MoveBy } from "./handsteps";
import { hyp2, hyp3 } from "./hyp";
import { stackLiftAt } from "./stack-lift";
import { detourAt, guideLift } from "./guide-lift";

export const CARD_COUNT = 52;
export const cardId = (index: number) => `card.${index}`;
export const cardIdOf = (card: Card) => cardId(indexOf(card));
export const cardOfThing = (t: Thing): Card => cardOf(Number(t.data.index));
export const isCard = (t: Thing) => t.kind === "card";
export const cardsOf = (things: ThingsSlice): Thing[] => things.list.filter(isCard);

/**
 * Where a card is in the game: "deck", "discards", "row" (dealt, lying in front of a seat), "fan" (held by
 * a seat), "loose" (thrown, dropped, laid somewhere by a hand), "flying" (on its way).
 */
export type CardSpot = "deck" | "discards" | "row" | "fan" | "loose" | "flying" | "arrival";
export const spotOf = (t: Thing): CardSpot => t.data.spot as CardSpot;
/** Sal keeps the deck, dead discards and opening backs, even though their owner is null. */
export const dealersPile = (t: Thing): boolean => isCard(t) && (spotOf(t) === "deck" || spotOf(t) === "discards" || spotOf(t) === "arrival");

const THICK = kindOf("card").size[1];
const CARD_LONG = kindOf("card").size[2];
const CARD_WIDE = kindOf("card").size[0];
/** The half extent of the card along the room's up, not half its length regardless of tilt. */
export const cardHalfUp = (q: Quat): number =>
  Math.abs(qTurn(q, [CARD_WIDE / 2, 0, 0])[1]) + Math.abs(qTurn(q, [0, THICK / 2, 0])[1]) + Math.abs(qTurn(q, [0, 0, CARD_LONG / 2])[1]);
const deckAt = placeOf("deck").at;
const discardsAt = placeOf("discards");

/** Makes the 52 cards as a squared deck, face down, at T's item 11. Card 0 is at the bottom. */
export const makeDeck = (things: ThingsSlice, order: readonly number[] = Array.from({ length: CARD_COUNT }, (_, i) => i)) => {
  order.forEach((index, n) => {
    const card = cardOf(index);
    makeThing(things, "card", [deckAt[0], TABLE.feltY + THICK * (n + 0.5), deckAt[1]], {
      id: cardId(index),
      q: qLying(0, false),
      owner: null,
      data: { index, rank: card.rank, suit: card.suit, faceUp: false, spot: "deck", seat: "", slot: n },
    });
  });
};

/** The cards of the deck, bottom to top. */
export const deckCards = (things: ThingsSlice): Thing[] => cardsOf(things).filter((t) => spotOf(t) === "deck").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
export const cardsAt = (things: ThingsSlice, spot: CardSpot, seat?: SeatName): Thing[] =>
  cardsOf(things).filter((t) => spotOf(t) === spot && (seat === undefined || t.data.seat === seat)).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
/** A seat's cards, wherever they are (row, fan, or flying to him), in the order dealt. */
export const handOf = (things: ThingsSlice, seat: SeatName): Thing[] =>
  cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) !== "deck" && spotOf(t) !== "discards").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));

const inDeck = (t: Thing, slot: number) => {
  t.data.spot = "deck";
  t.data.seat = "";
  t.data.slot = slot;
  t.data.faceUp = false;
  t.owner = null;
  t.heldBy = null;
  t.data.path = false;
  t.where = "table";
  t.asleep = true;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  t.q = qLying(0, false);
  t.p = [deckAt[0], TABLE.feltY + THICK * (slot + 0.5), deckAt[1]];
  t.data.on = "felt";
};

/** Puts the deck in the order the game dealt from: the game's deck list, top card first. */
export const squareDeck = (things: ThingsSlice, topFirst: readonly Card[]) => {
  topFirst.forEach((card, i) => inDeck(thingById(things, cardIdOf(card))!, topFirst.length - 1 - i));
};

/** pathAt still shows the waiting pose ON pathT0. Leave a moving card to finish
 * its own flight and slide. takeFromTop changed the pile's order, so read the
 * physical order, not the slots that now name places in the players' hands. */
export const cancelUnstartedDeals = (things: ThingsSlice, tick: number) => {
  things.waitingDeal = null;
  things.waitingSwap = null;
  const cards = cardsOf(things);
  const waiting = cards.filter(c => c.data.mvKind === "deal" && c.data.path && Number(c.data.pathT0) >= tick);
  if (!waiting.length) return;
  for (const c of waiting) unstampMove(c);
  const pile = cards.filter(c => spotOf(c) === "deck" && !c.data.path).concat(waiting);
  pile.sort((a, b) => a.p[1] - b.p[1]).forEach(inDeck);
};

// ---- the path of a dealt or slid thing ----
export const PATH = {
  /** Seconds in the air for a metre of throw, and the least. */
  flySecondsPerMetre: 0.55,
  flyLeastSeconds: 0.22,
  /** How far before its place a dealt card lands, and how long it slides on. */
  slideM: 0.07,
  slideSeconds: 0.28,
  /** How high the arc is for a metre of throw. */
  arcPerMetre: 0.12,
  /** Seconds to drag a thing a metre over the felt. */
  dragSecondsPerMetre: 1.6,
  dragLeastSeconds: 0.25,
} as const;

/** A sideways detour belongs to one throw only, including its final slide. */
export const clearPathBend = (t: Thing): void => {
  if (!("bendM" in t.data)) return;
  delete t.data.bendM;
  delete t.data.bendAxis;
  delete t.data.bendIn;
  delete t.data.bendOut;
};

const bendPath = (t: Thing, p: Vec3): Vec3 => {
  const d = t.data;
  if (typeof d.bendM !== "number") return p;
  const axis = d.bendAxis === 0 ? 0 : 2;
  const from = Number(axis === 0 ? d.fromX : d.fromZ), to = Number(axis === 0 ? d.toX : d.toZ);
  const share = Math.min(1, Math.abs(p[axis] - from) / Number(d.bendIn), Math.abs(to - p[axis]) / Number(d.bendOut));
  p[axis === 0 ? 2 : 0] += d.bendM * share;
  return p;
};

/**
 * Starts a thing on a computed path to a place on a surface: it flies in an arc from where it is (or slides,
 * with `slideOnly`), lands `slideM` short and slides on, slowing, to stop exactly there. The whole path is a
 * closed form of the tick (pathAt), so the thing cannot pass through the table whatever the step is.
 */
export const startPath = (
  t: Thing,
  to: [number, number],
  toQ: Quat,
  tick: number,
  clock: ClockNumbers,
  options: { slideOnly?: boolean; turns?: number; delayTicks?: number; waitsWith?: Thing["where"]; then?: "away"; from?: Vec3; by?: MoveBy; mostTicks?: number } = {},
) => {
  const safeTick = Number.isFinite(tick) ? tick : 0;
  if ("potExit" in t.data) delete t.data.potExit;
  if ("stackLiftTicks" in t.data) delete t.data.stackLiftTicks;
  if ("stackLiftEnd" in t.data) delete t.data.stackLiftEnd;
  clearPathBend(t);
  // Whose hand moves it (B528): written from where the thing lies now, before anything of the way is. A way
  // that is nobody's hand's takes an older stamp off.
  if (options.by) stampMove(t, options.by, safeTick);
  else unstampMove(t);
  // A card already on a path starts its new path from where it is: what was left of its way from a hand
  // (`stepFanWays`) is in that place already and is dropped.
  if (t.data.path && "fanDx" in t.data) dropWay(t);
  // A thing on its way home from the player's hand (`startHomeWay`) that is put on a path goes on from where it is.
  dropHomeWay(t);
  if ("gatherQw" in t.data) dropGatherTurn(t);
  const safeDelay = Number.isFinite(options.delayTicks ?? 0) ? (options.delayTicks ?? 0) : 0;
  const safeTo: [number, number] = [Number.isFinite(to[0]) ? to[0] : 0, Number.isFinite(to[1]) ? to[1] : 0];
  // Where the way starts: where the thing is, or the point given (a dealt card that leaves the dealer's hand).
  const rawAt: Vec3 = options.from ?? t.p;
  const at: Vec3 = [
    Number.isFinite(rawAt[0]) ? rawAt[0] : 0,
    Number.isFinite(rawAt[1]) ? rawAt[1] : TABLE.feltY + halfOf(t),
    Number.isFinite(rawAt[2]) ? rawAt[2] : 0,
  ];
  const far = hyp2(safeTo[0] - at[0], safeTo[1] - at[2]);
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * clock.tickHz));
  // A slide is for a thing that lies on the top itself; from the top of a pile or from a hand it is a short flight.
  const slideOnly = options.slideOnly === true && options.from === undefined && Math.abs(t.p[1] - halfOf(t) - groundAt(t.p[0], t.p[2]).y) < 1e-6 && groundAt(safeTo[0], safeTo[1]).y === groundAt(t.p[0], t.p[2]).y;
  const slideM = slideOnly ? far : Math.min(PATH.slideM, far * 0.4);
  const ux = far > 1e-9 ? (safeTo[0] - at[0]) / far : 0;
  const uz = far > 1e-9 ? (safeTo[1] - at[2]) / far : 0;
  t.data.path = true;
  t.data.pathT0 = safeTick + safeDelay;
  t.data.pathFly = slideOnly ? 0 : ticks(Math.max(PATH.flyLeastSeconds, (far - slideM) * PATH.flySecondsPerMetre));
  t.data.pathSlide = slideOnly ? ticks(Math.max(PATH.dragLeastSeconds, far * PATH.dragSecondsPerMetre)) : ticks(PATH.slideSeconds);
  // Shorten only paths that would otherwise overrun the next shuffle. Preserve the
  // flight/slide ratio and leave at least one tick for each active leg.
  const most = options.mostTicks;
  if (typeof most === "number" && Number.isFinite(most) && most >= 2 && Number(t.data.pathFly) + Number(t.data.pathSlide) > most) {
    const whole = Number(t.data.pathFly) + Number(t.data.pathSlide);
    const fly = slideOnly ? 0 : Math.max(1, Math.floor((Number(t.data.pathFly) * most) / whole));
    t.data.pathFly = fly;
    t.data.pathSlide = Math.max(1, Math.floor(most) - fly);
  }
  t.data.fromX = at[0];
  t.data.fromY = at[1];
  t.data.fromZ = at[2];
  // With a start point given, the thing waits where it lies until its start tick, and only then is at that
  // point. These three are written only then, so a way with no start point is the same as it always was.
  if (options.from) {
    t.data.waitX = t.p[0];
    t.data.waitY = t.p[1];
    t.data.waitZ = t.p[2];
  } else if ("waitX" in t.data) {
    delete t.data.waitX;
    delete t.data.waitY;
    delete t.data.waitZ;
  }
  t.data.landX = safeTo[0] - ux * slideM;
  t.data.landZ = safeTo[1] - uz * slideM;
  t.data.toX = safeTo[0];
  t.data.toZ = safeTo[1];
  t.data.arc = slideOnly ? 0 : PATH.arcPerMetre * far + 0.02;
  t.data.fromYaw = yawOf(t.q);
  t.data.toYaw = yawOf(toQ);
  t.data.toFaceUp = qTurn(qUnit(toQ), [0, 1, 0])[1] >= 0;
  t.data.turns = options.turns ?? 0;
  t.data.pathThen = options.then ?? "";
  t.heldBy = null;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  // Until it starts it is where it waits (in a man's hand, or lying where it was); then it is in the air.
  t.where = options.waitsWith ?? (safeDelay > 0 ? t.where : "air");
  if (t.where === "hand") t.where = "air";
  if ("leftTable" in t.data) delete t.data.leftTable;
  wake(t);
};
export const pathEnd = (t: Thing): number => Number(t.data.pathT0) + Number(t.data.pathFly) + Number(t.data.pathSlide);

// The guide on the far felt must reach the man's hand before his throw.
// Use the same bound as the eased way home, including the vertical lift.
const directLiftTicks = (at: Vec3, hand: Vec3): number =>
  Math.max(HOME_WAY.leastTicks, Math.ceil(1.5 * hyp3(hand[0] - at[0], hand[1] - at[1], hand[2] - at[2]) / HOME_WAY.stepM));
export const guideLiftTicks = (at: Vec3, hand: Vec3, t?: Thing): number =>
  t ? guideLift(t, at, hand, directLiftTicks(at, hand)).ticks : directLiftTicks(at, hand);

const fin = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Where a thing on a path is at a tick. Before its start it waits where it was. */
export const pathAt = (list: readonly Thing[], t: Thing, tick: number): { p: Vec3; q: Quat; done: boolean } => {
  const half = halfOf(t);
  const t0 = fin(t.data.pathT0, 0);
  const fly = Math.max(0, fin(t.data.pathFly, 0));
  const slide = Math.max(0, fin(t.data.pathSlide, 0));
  const from: Vec3 = [fin(t.data.fromX, 0), fin(t.data.fromY, TABLE.feltY + half), fin(t.data.fromZ, 0)];
  const to: [number, number] = [fin(t.data.toX, from[0]), fin(t.data.toZ, from[2])];
  const land: [number, number] = [fin(t.data.landX, to[0]), fin(t.data.landZ, to[1])];
  const faceUp = t.data.toFaceUp === true;
  const fromYaw = fin(t.data.fromYaw, 0);
  const rawToYaw = fin(t.data.toYaw, 0);
  const toYaw = rawToYaw + fin(t.data.turns, 0) * Math.PI * 2;
  const safeTick = Number.isFinite(tick) ? tick : t0 + fly + slide;
  const n = safeTick - t0;
  const guide = "waitX" in t.data && (t.kind === "ranking_card" || t.kind === "house_card");
  if (n <= 0) {
    const waitP: Vec3 = "waitX" in t.data ? [fin(t.data.waitX, from[0]), fin(t.data.waitY, from[1]), fin(t.data.waitZ, from[2])] : from;
    if (t.kind === "stack" && typeof t.data.stackLiftTicks === "number" && "waitX" in t.data) {
      return { p: stackLiftAt(waitP, from, t.data.stackLiftTicks, n, HOME_WAY.stepM), q: qUnit(t.q), done: false };
    }
    if (guide) {
      const lift = guideLift(t, waitP, from, directLiftTicks(waitP, from));
      if (lift.points.length > 2) return { p: detourAt(lift, n), q: qUnit(t.q), done: false };
      // A diagonal pickup cuts through the roll beside the card. Lift in place before crossing
      // to the hand. The two legs total at most sqrt(2) times the diagonal; with 1/6 ramps
      // the peak speed is 6/5 of the mean, under 57 mm/tick on the original lift clock.
      const s = Math.max(0, 1 + n / lift.ticks);
      const u = s < 1 / 6 ? 3.6 * s * s : s > 5 / 6 ? 1 - 3.6 * (1 - s) * (1 - s) : 1.2 * s - 0.1;
      const up = Math.abs(from[1] - waitP[1]);
      const across = hyp2(from[0] - waitP[0], from[2] - waitP[2]);
      const d = (up + across) * u;
      const a = across ? Math.max(0, (d - up) / across) : 1;
      const b = up ? Math.min(1, d / up) : 1;
      const p: Vec3 = [waitP[0] + (from[0] - waitP[0]) * a, waitP[1] + (from[1] - waitP[1]) * b, waitP[2] + (from[2] - waitP[2]) * a];
      return { p, q: qUnit(t.q), done: false };
    }
    return { p: waitP, q: gatherTurn(t, 0) ?? qUnit(t.q), done: false };
  }
  const restY = (x: number, z: number) => groundAt(x, z).y + half;
  // What lies under its place now (the stacks of a pile, the cards of the deck): it lands on their top, as
  // `layAt` lays it on the tick it arrives. Before, the way ran at the height of the felt to the end and the
  // pile's height was added on that one tick: a stack rose 60 mm and more in a tick (MEASURED Dec 5, 2026, the
  // joiner's probe on seeds 2, 5, 9: 466 such steps, to 234 mm). The pile is read from the world each tick.
  const pile = Math.min(pileAt(list, t, to[0], to[1]), 1);
  const topY = restY(to[0], to[1]) + pile;
  // The wide guides have no clear run-in past the ashtray. Finish the toss above home,
  // already turned, then use the same slide ticks for the descent instead of a skid.
  if (guide && fly > 0 && slide > 0 && n < fly + slide) {
    const s = Math.min(1, n / fly);
    const down = easeHome(Math.max(0, (n - fly) / slide));
    const y = from[1] + (topY - from[1]) * down + fin(t.data.arc, 0) * 4 * s * (1 - s);
    return { p: [from[0] + (to[0] - from[0]) * s, y, from[2] + (to[1] - from[2]) * s], q: qLying(fromYaw + (toYaw - fromYaw) * s, true), done: false };
  }
  const gathering = gatherTurn(t, n, fly + slide);
  if (fly > 0 && n < fly) {
    const s = n / fly;
    const x = from[0] + (land[0] - from[0]) * s;
    const z = from[2] + (land[1] - from[2]) * s;
    const endY = pile > 0 ? Math.max(restY(land[0], land[1]), topY) : restY(land[0], land[1]);
    // An arc that starts where the thing was and comes down onto the top at its landing place, never under
    // the top below it on the way: the height is lifted to the top under it if the straight sum is lower.
    const y = Math.max(restY(x, z), from[1] + (endY - from[1]) * s + fin(t.data.arc, 0) * 4 * s * (1 - s));
    const yaw = fromYaw + (toYaw - fromYaw) * s;
    const p = bendPath(t, [x, y, z]);
    if (gathering) p[1] = Math.max(p[1], groundAt(p[0], p[2]).y + cardHalfUp(gathering));
    return { p, q: gathering ?? qLying(yaw, t.kind !== "card" || faceUp), done: false };
  }
  if (slide > 0 && n < fly + slide) {
    const s = (n - fly) / slide;
    const e = 1 - (1 - s) * (1 - s); // fast at first, stopping like paper on felt
    const start: [number, number] = fly === 0 ? [from[0], from[2]] : land;
    const x = start[0] + (to[0] - start[0]) * e;
    const z = start[1] + (to[1] - start[1]) * e;
    const yaw = fly === 0 ? fromYaw + (rawToYaw - fromYaw) * e : toYaw;
    // After a flight it has landed on the pile's top and slides on at that height; a thing that only slides
    // climbs onto the pile over the second half of its way.
    const y = pile > 0 ? Math.max(restY(x, z), fly > 0 ? topY : restY(x, z) + pile * Math.max(0, (e - 0.5) / 0.5)) : restY(x, z);
    const p = bendPath(t, [x, y, z]);
    if (gathering) p[1] = Math.max(p[1], groundAt(p[0], p[2]).y + cardHalfUp(gathering));
    return { p, q: gathering ?? qLying(yaw, t.kind !== "card" || faceUp), done: false };
  }
  return { p: [to[0], topY, to[1]], q: t.kind === "card" ? qLying(rawToYaw, faceUp) : qLying(rawToYaw, true), done: true };
};

// ---- the way home of a thing the player lets go ----
/**
 * A THING THE PLAYER LETS GO DOES NOT JUMP (the lead's B1271, 2, Dec 5, 2026: "B528's 60 mm a tick DOES apply
 * to the home rule ...: a thing the player lets go does not jump. The ranking card goes home over as many
 * ticks as it needs at 60 mm a tick or less"). Until this the ranking card let go near its place was laid
 * there on that tick: MEASURED on the 81 let-goes of tests/table.rankingput.test.ts, one step of 5.0 to
 * 291.2 mm, and a turn of up to 180 degrees, in one tick.
 *
 * The way: from where the hand left it, as it was turned, straight to its place as it lies there, eased
 * (slow, fast, slow: 3u^2 - 2u^3, whose fastest step is 1.5 of the even one). As many ticks as keep the
 * fastest step under `stepM` and the fastest turn under `turnDegrees`, and `leastTicks` at the least. On the
 * way it is on a computed way as a dealt card is (`data.path`: not free, not lying, a hand may take it out of
 * the air), and it keeps the path's own numbers too, so that whoever asks where it will stop is told its place.
 * It needs no tick: it counts its own (`homeK` of `homeN`), moved by `stepPaths` once a tick.
 */
export const HOME_WAY = { stepM: 0.05, turnDegrees: 25, leastTicks: 6 } as const;
const HOME_WAY_KEYS = ["homeN", "homeK", "homeQx", "homeQy", "homeQz", "homeQw", "homeTx", "homeTy", "homeTz", "homeTw"] as const;
/** The keys of a way of letgo.ts (a let-go thing's way down, its slide to a free place or to its home). */
export const GO_WAY_KEYS = ["goN", "goK", "goPts", "goQx", "goQy", "goQz", "goQw", "goTx", "goTy", "goTz", "goTw", "goLens", "goTurn"] as const;
/** Takes a way home (and a way of letgo.ts) off a thing: it is where it is. */
export const dropHomeWay = (t: Thing) => {
  if ("fanMiss" in t.data) delete t.data.fanMiss;
  if ("passK" in t.data) {
    delete t.data.passK;
    delete t.data.passMan;
    delete t.data.passLast;
    delete t.data.passStart;
  }
  if ("goN" in t.data) for (const key of GO_WAY_KEYS) if (key in t.data) delete t.data[key];
  if (!("homeN" in t.data)) return;
  for (const key of HOME_WAY_KEYS) if (key in t.data) delete t.data[key];
};
const easeHome = (u: number): number => u * u * (3 - 2 * u);
/** Where it will lie at the end of its way home: over whatever lies in the place then. */
const homeEndY = (things: ThingsSlice, t: Thing): number =>
  groundAt(Number(t.data.toX), Number(t.data.toZ)).y + Math.min(pileAt(things.list, t, Number(t.data.toX), Number(t.data.toZ)), 1) + halfOf(t);
/** The ticks a thing's way home from where it is to `to`, turned `toQ` there, needs: the rule of HOME_WAY. */
export const homeWayTicks = (things: ThingsSlice, t: Thing, to: [number, number], toQ: Quat): number => {
  const fromQ = qUnit(t.q);
  const endQ = qUnit(toQ);
  const endY = groundAt(to[0], to[1]).y + Math.min(pileAt(things.list, t, to[0], to[1]), 1) + halfOf(t);
  const far = hyp3(to[0] - t.p[0], endY - t.p[1], to[1] - t.p[2]);
  const turn = (2 * Math.acos(Math.min(1, Math.abs(fromQ[0] * endQ[0] + fromQ[1] * endQ[1] + fromQ[2] * endQ[2] + fromQ[3] * endQ[3]))) * 180) / Math.PI;
  const ticks = Math.max(HOME_WAY.leastTicks, Math.ceil((1.5 * far) / HOME_WAY.stepM), Math.ceil((1.5 * turn) / HOME_WAY.turnDegrees));
  return Number.isFinite(ticks) ? ticks : HOME_WAY.leastTicks;
};
/**
 * Starts a thing a hand has just let go on its way home to `to`, to lie there turned `toQ`. The ticks the way
 * takes: what it needs, or `least` if that is more (the cards of one fan come down in the same ticks).
 */
export const startHomeWay = (things: ThingsSlice, t: Thing, to: [number, number], toQ: Quat, least = 0): number => {
  unstampMove(t);
  dropWay(t);
  const fromQ = qUnit(t.q);
  const endQ = qUnit(toQ);
  const d = t.data;
  d.toX = to[0];
  d.toZ = to[1];
  const ticks = Math.max(homeWayTicks(things, t, to, toQ), Number.isFinite(least) ? Math.ceil(least) : 0);
  // The path's own numbers, so that `pathAt` at its end (landing.ts, onmove.ts) names the place.
  d.path = true;
  d.pathT0 = 0;
  d.pathFly = ticks;
  d.pathSlide = 0;
  d.fromX = t.p[0];
  d.fromY = t.p[1];
  d.fromZ = t.p[2];
  for (const key of ["waitX", "waitY", "waitZ"]) if (key in d) delete d[key];
  d.landX = to[0];
  d.landZ = to[1];
  d.arc = 0;
  d.fromYaw = yawOf(fromQ);
  d.toYaw = yawOf(endQ);
  d.toFaceUp = qTurn(endQ, [0, 1, 0])[1] >= 0;
  d.turns = 0;
  d.pathThen = "";
  d.homeN = ticks;
  d.homeK = 0;
  [d.homeQx, d.homeQy, d.homeQz, d.homeQw] = fromQ;
  [d.homeTx, d.homeTy, d.homeTz, d.homeTw] = endQ;
  t.heldBy = null;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  t.where = "air";
  if ("leftTable" in d) delete d.leftTable;
  wake(t);
  return ticks;
};
/**
 * A seat's row still on its way down from the hand that let it go is shown (the game's `hand_shown`): every such
 * card not already coming down face up goes on from where it is to the same place, to lie face up there, all
 * of them in the ticks of the one that needs the most. The cards so turned. (A row that lies is turned by
 * `layFanOnItsWay`; before the way home there was no such row: the fan lay on the tick it was let go.)
 */
export const showRowOnItsWay = (things: ThingsSlice, seat: SeatName): Thing[] => {
  if (!(seat in ROWS)) return [];
  const cards = cardsAt(things, "row", seat).filter((t) => typeof t.data.homeN === "number" && t.data.faceUp !== true && Number.isFinite(Number(t.data.toX)) && Number.isFinite(Number(t.data.toZ)));
  if (cards.length === 0) return [];
  const lying = qLying(ROWS[seat].yaw, true);
  const places = cards.map((t): [number, number] => [Number(t.data.toX), Number(t.data.toZ)]);
  const ticks = Math.max(...cards.map((t, i) => homeWayTicks(things, t, places[i]!, lying)));
  cards.forEach((t, i) => {
    t.data.faceUp = true;
    startHomeWay(things, t, places[i]!, lying, ticks);
  });
  return cards;
};
/** A desktop show lays out the whole hand, including a pinched-out card. No snap out of a grip. */
export const layPlayerShow = (things: ThingsSlice): void => {
  const cards = handOf(things, "You");
  if (!cards.length) return;
  const up = qLying(ROWS.You.yaw, true);
  const places = cards.map(t => rowPlace("You", Number(t.data.slot)));
  const ticks = Math.max(...cards.map((t, i) => homeWayTicks(things, t, places[i]!, up)));
  cards.forEach((t, i) => {
    t.data.spot = "row";
    t.data.faceUp = true;
    startHomeWay(things, t, places[i]!, up, ticks);
  });
};
/** One tick of a way home: the next place and turn, or, at its end, laid at its place. */
const stepHomeWay = (things: ThingsSlice, t: Thing) => {
  const d = t.data;
  const n = Number(d.homeN);
  const k = Number(d.homeK) + 1;
  const endQ: Quat = [Number(d.homeTx), Number(d.homeTy), Number(d.homeTz), Number(d.homeTw)];
  const ok = Number.isFinite(n) && Number.isFinite(k) && endQ.every(Number.isFinite) && Number.isFinite(Number(d.toX)) && Number.isFinite(Number(d.toZ));
  if (!ok || k >= n) {
    const q = ok ? endQ : qUnit(t.q);
    const at: [number, number] = ok ? [Number(d.toX), Number(d.toZ)] : [t.p[0], t.p[2]];
    dropHomeWay(t);
    layAt(things, t, at[0], at[1], q);
    return;
  }
  const s = easeHome(k / n);
  const from: Vec3 = [fin(d.fromX, t.p[0]), fin(d.fromY, t.p[1]), fin(d.fromZ, t.p[2])];
  const end: Vec3 = [Number(d.toX), homeEndY(things, t), Number(d.toZ)];
  t.p = typeof d.passK === "number" ? passPoint(d.passMan as ManName, from, end, k, d.passK, n) :
    [from[0] + (end[0] - from[0]) * s, from[1] + (end[1] - from[1]) * s, from[2] + (end[2] - from[2]) * s];
  t.q = qBetween([fin(d.homeQx, 0), fin(d.homeQy, 0), fin(d.homeQz, 0), fin(d.homeQw, 1)], endQ, s);
  t.where = "air";
  d.homeK = k;
};

const dropGatherTurn = (t: Thing) => {
  for (const key of ["gatherQx", "gatherQy", "gatherQz", "gatherQw"]) delete t.data[key];
};
/** Start from the actual shown face, even for a tilted fan. The room and the drawing can
 * release on different ticks. Neither advances the other's turn or needs the previous frame. */
export const gatherTurn = (t: Thing, elapsed: number, ticks: number = FAN_WAY_TICKS): Quat | null => {
  const d = t.data;
  if (typeof d.gatherQw !== "number") return null;
  const from: Quat = [Number(d.gatherQx), Number(d.gatherQy), Number(d.gatherQz), d.gatherQw];
  if (elapsed <= 0) return from;
  const end = qLying(fin(d.toYaw), false);
  const duration = Math.max(1, Math.min(ticks, FAN_WAY_TICKS));
  if (elapsed >= duration) return end;
  const s = elapsed / duration;
  const [x, y, z, w] = from;
  // Leave lying cards on their existing path. For a tilted fan, one shortest
  // 3D rotation can carry its long edge past the deck heading and back again.
  if (Math.abs(1 - 2 * (x * x + z * z)) >= 1 - 1e-10) return qBetween(from, end, s);
  // Split the relative rotation into a swing of local +Z and a roll about it.
  // The swing's horizontal projection stays between the two headings; the
  // simultaneous roll turns the face down without changing that projection.
  const [, , roll, real] = qMul([-x, -y, -z, w], end);
  const norm = hyp2(roll, real);
  if (norm < 1e-9) return qBetween(from, end, s); // opposite long edges, no unique swing
  const sign = real < 0 ? -1 : 1;
  const unrolled = qMul(end, [0, 0, -roll / norm, real / norm]);
  const angle = 2 * Math.atan2(sign * roll, sign * real);
  return qMul(qBetween(from, unrolled, s), qAxis([0, 0, 1], angle * s));
};
/** Moves every thing that is on a path to where it is at this tick, and lays it to rest when it arrives. */
export const stepPaths = (things: ThingsSlice, tick: number) => {
  for (const t of things.list) {
    // This step publishes tick + 1. A fine can already be standing in
    // the world, so end the grip even when its path has finished.
    if (t?.kind === "stack" && typeof t.data.fineGripThrough === "number" &&
        (tick >= t.data.fineGripThrough || typeof t.data.mvCut === "number" || t.data.mvFirst !== t.data.owedTick))
      delete t.data.fineGripThrough;
    if (!t || !hasKind(t.kind) || !t.data?.path) continue;
    if (typeof t.data.homeN === "number") {
      stepHomeWay(things, t);
      continue;
    }
    // A way of letgo.ts is stepped there (stepGoWays), by its own count; a way off the table in Sal's hand in takeoff.ts (stepTakenOff).
    if (typeof t.data.goN === "number" || typeof t.data.takeSince === "number") continue;
    const at = pathAt(things.list, t, tick);
    // At pathT0 the stack is still his, exactly at the hold point. The
    // lift inputs expire now; identify this one visible pose independently
    // of whether any earlier pose was drawn. A skipped tick leaves no stamp.
    if ("stackLiftEnd" in t.data && tick > Number(t.data.pathT0)) delete t.data.stackLiftEnd;
    if ("stackLiftTicks" in t.data && tick >= Number(t.data.pathT0)) {
      if (tick === t.data.pathT0) t.data.stackLiftEnd = true;
      delete t.data.stackLiftTicks;
      delete t.data.waitX;
      delete t.data.waitY;
      delete t.data.waitZ;
    }
    if (at.done) {
      // A delayed sweep may still be drawing the card where it lay, even after this landing.
      if (t.data.mvKind !== "gather" && "gatherQw" in t.data) dropGatherTurn(t);
      layAt(things, t, at.p[0], at.p[2], at.q);
      if (t.kind === "card") t.data.faceUp = t.data.toFaceUp === true;
      if (t.data.pathThen === "away") t.where = "away";
      else things.happened.push({ what: "landed", id: t.id, at: clampInRoom(t.p), speed: 0, on: String(t.data.on) });
    } else {
      if (Number.isFinite(tick) && tick > fin(t.data.pathT0, 0)) t.where = "air";
      t.p = at.p;
      t.q = at.q;
    }
  }
};

// ---- the deal ----
/** How many ticks apart Sal's cards leave his hand. A stand-in for his acted deal (the men's units time it later). */
export const DEAL_GAP_SECONDS = 0.16;

/**
 * THE CARD THAT IS DEALT IS THE TOP CARD OF THE DECK (the lead's B8583, Dec 16, 2026: "finish compacting the
 * in-hand stack without changing the identity of the card being dealt, face down, first/last and decreasing
 * count ... The spare 32 cannot be duplicated").
 *
 * The game names the card; in the squared deck it lay wherever its number put it (MEASURED Dec 16, 2026 on
 * 60f96dceacf8, hand.deal of seed 1987: the 20 dealt cards lay at 0.45 to 15.15 mm in a deck of 15.6 mm, and
 * each rode his hand at its own height: 19 cards in a pile 14.7 mm high with 13 mm of nothing between them,
 * the spare 32 on the felt with the 20 gaps). Before it is dealt the named card and the cards of the deck that
 * lie on it change places: it goes to the top of them, each of them one place down. Every height that was taken
 * is taken after and no other: no card is made, none is in two places, the cards that wait above (dealt before
 * it in the same deal and not gone yet) are not moved. So the first dealt is the highest, the cards his hand
 * lifts are one pile with no gap that is one card lower with each card that leaves, and the spare cards are
 * one pile with no gap under it. All the cards of a squared deck lie the same way, face down: which of them
 * lies where cannot be seen. A card that does not lie at rest in the deck's place is left where it is.
 */
export const takeFromTop = (things: ThingsSlice, t: Thing): void => {
  const lies = (c: Thing): boolean => !c.data.path && c.where === "table" && c.heldBy === null && Math.abs(c.p[0] - deckAt[0]) < 0.0005 && Math.abs(c.p[2] - deckAt[1]) < 0.0005;
  if (spotOf(t) !== "deck" || !lies(t)) return;
  const above = cardsOf(things).filter((c) => c !== t && spotOf(c) === "deck" && lies(c) && c.p[1] > t.p[1] + THICK * 0.25).sort((x, y) => x.p[1] - y.p[1]);
  let free = t.p[1];
  for (const c of above) {
    const was = c.p[1];
    c.p = [c.p[0], free, c.p[2]];
    free = was;
  }
  t.p = [t.p[0], free, t.p[2]];
};

/**
 * Deals one card from the deck to a seat's row: it leaves the deck's place, flies, lands and slides to the
 * slot. `card` names which card (the game decides the cards; the table only moves them).
 */
export const dealCard = (things: ThingsSlice, card: Card, seat: SeatName, slot: number, tick: number, clock: ClockNumbers, delayTicks = 0, from?: Vec3, draw = false, by?: MoveBy): Thing => {
  const t = thingById(things, cardIdOf(card));
  if (!t) throw new Error(`There is no card ${card.rank}${card.suit} on the table.`);
  if (spotOf(t) !== "deck") throw new Error(`The ${card.rank}${card.suit} is not in the deck: it is ${spotOf(t)}.`);
  const to = rowPlace(seat, slot);
  takeFromTop(things, t);
  t.data.spot = "row";
  t.data.seat = seat;
  t.data.slot = slot;
  t.owner = seat;
  // One whole turn in the air for the look of a dealt card; the seed picks which way.
  const turns = valueAt(Number(t.data.index), tick, slot) < 0.5 ? 1 : -1;
  startPath(t, to, qLying(ROWS[seat].yaw, false), tick, clock, { turns, delayTicks, ...(from ? { from } : {}), ...(by ? { by } : {}) });
  // M49 (ruling B165): the row a sound can be timed by, written now, before the card leaves.
  const ground = groundAt(to[0], to[1]);
  things.happened.push({ what: "dealt", id: t.id, at: clampInRoom([to[0], ground.y + halfOf(t), to[1]]), speed: 0, on: ground.name, seat, slot, leaveTick: Number(t.data.pathT0), restTick: pathEnd(t), draw });
  return t;
};

/**
 * Where and when one dealt card leaves the dealer's hand (Decision B100): the start point in the room and
 * the start tick, counted from the deal's own tick. Made from Sal's body's record, one entry a card, in the
 * order the cards are dealt. The table only moves the card: which card goes to which seat is the game's.
 */
export interface CardLeave {
  /** Ticks after the deal's own tick at which the card leaves the hand. */
  afterTicks: number;
  /** The point in the room it leaves from: the node of his hand at that step. */
  from: Vec3;
}

/** One row of Sal's body's record for a deal performance: the card, the step it leaves at, the node, the seat. */
export interface DealRecordRow {
  card: number;
  step: number;
  seconds?: number;
  node: string;
  to: string;
}

/**
 * The leaves of one deal from a record's rows. `seats` is the seat of every dealt card, in the game's order.
 * The game's order stands: the k-th card that goes to a seat takes the k-th row of the record that names
 * that seat. A card with no such row gets none and starts at the deck as it does today. `pointOf` gives the
 * place in the room of a node at a step (the men's scene knows it); a step is `ticksPerStep` ticks.
 */
export const leavesOf = (rows: readonly DealRecordRow[], seats: readonly SeatName[], pointOf: (node: string, step: number) => Vec3 | null, ticksPerStep: number): (CardLeave | null)[] => {
  const sorted = [...rows].sort((a, b) => a.step - b.step || a.card - b.card);
  const used = new Set<number>();
  return seats.map((seat) => {
    const i = sorted.findIndex((r, n) => !used.has(n) && r.to === seat);
    if (i < 0) return null;
    used.add(i);
    const from = pointOf(sorted[i].node, sorted[i].step);
    return from ? { afterTicks: Math.round(sorted[i].step * ticksPerStep), from } : null;
  });
};

/** Deals five cards to each seat, one at a time round the table, starting left of the dealer as the game orders. */
export const dealHands = (
  things: ThingsSlice,
  hands: Partial<Record<SeatName, readonly Card[]>>,
  order: readonly SeatName[],
  tick: number,
  clock: ClockNumbers,
  gapSeconds: number = DEAL_GAP_SECONDS,
  /** One entry a card in the order dealt (Sal's body's record). Absent, or null for a card: the deck's place and the fixed gap, as before. */
  leaves?: readonly (CardLeave | null)[],
  /** Whose hand deals (B528): each card is stamped as his move, the n-th of all the cards dealt. */
  dealer?: MoveBy["seat"],
): number => {
  const gap = Math.max(1, Math.round(gapSeconds * clock.tickHz));
  let n = 0;
  let last = tick;
  let of = 0;
  for (const seat of order) of += Math.min(5, hands[seat]?.length ?? 0);
  for (let slot = 0; slot < 5; slot++) {
    for (const seat of order) {
      const cards = hands[seat];
      if (!cards || !cards[slot]) continue;
      const leave = leaves?.[n] ?? null;
      const by: MoveBy | undefined = dealer ? { seat: dealer, kind: "deal", nth: n, of } : undefined;
      const t = leave ? dealCard(things, cards[slot], seat, slot, tick, clock, Math.max(0, Math.round(leave.afterTicks)), leave.from, false, by) : dealCard(things, cards[slot], seat, slot, tick, clock, n * gap, undefined, false, by);
      last = Math.max(last, pathEnd(t));
      n++;
    }
  }
  return last;
};

/** A card goes to the discard pile past the line: it slides or flies there face down, by a computed path. */
export const discard = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers, delayTicks = 0, by?: MoveBy) => {
  const n = cardsAt(things, "discards").length;
  const spots = discardsAt.parts;
  const spot = spots[n % spots.length];
  lieForPath(things, t);
  t.data.spot = "discards";
  t.data.seat = "";
  t.data.slot = n;
  t.owner = null;
  const onTable = t.where === "table" && t.heldBy === null;
  startPath(t, spot.at, qLying(spot.yaw, false), tick, clock, { slideOnly: onTable, delayTicks, ...(by ? { by } : {}) });
  rideOn(t, tick);
};

/** Every card back into one squared deck at T's item 11, by computed paths. The players' cards never stay over from the hand before. */
export const gatherCards = (things: ThingsSlice, tick: number, clock: ClockNumbers, dealer?: MoveBy["seat"], mostTicks?: number) => {
  const cards = cardsOf(things).sort((a, b) => Number(a.data.index) - Number(b.data.index));
  let n = 0;
  const of = cards.filter((t) => spotOf(t) !== "deck").length;
  let nth = 0;
  for (const t of deckCards(things)) t.data.slot = n++;
  for (const t of cards) {
    if (spotOf(t) === "deck") continue;
    const fromVince = spotOf(t) === "arrival" && t.p[0] < deckAt[0];
    lieForPath(things, t);
    const inFan = spotOf(t) === "fan" && t.data.seat !== "You" && t.heldBy === null ? cardsAt(things, "fan", t.data.seat as SeatName).sort((a, b) => Number(a.data.slot) - Number(b.data.slot)) : null;
    const fanI = inFan ? inFan.indexOf(t) : -1;
    const fanSeat = String(t.data.seat);
    t.data.spot = "deck";
    t.data.seat = "";
    t.data.slot = n++;
    t.owner = null;
    // A card that is not on the table comes back through the dealer's hand: never straight up from the floor.
    const onTable = t.where === "table" && t.heldBy === null;
    // A held card starts at the player's actual grip, not the dealer's hand or the row.
    const fromHisHand = fanSeat === "You" && t.heldBy !== null && t.p.every(Number.isFinite);
    if (!onTable && !t.data.path && !fromHisHand) {
      const hold = holdPointOf("Sal");
      const was: Vec3 = [t.p[0], t.p[1], t.p[2]];
      t.p = [hold[0], hold[1], hold[2]];
      // From a man's fan: it does not go to the dealer's hand in one tick. What it was away from there rides on
      // its path and goes to nothing over the ticks of a way (`stepFanWays`).
      if (inFan && was.every(Number.isFinite)) {
        t.data.fanUp = FAN_WAY_TICKS;
        t.data.fanDx = was[0] - hold[0];
        t.data.fanDy = was[1] - hold[1];
        t.data.fanDz = was[2] - hold[2];
        t.data.fanI = fanI;
        t.data.fanN = inFan.length;
        t.data.fanSeat = fanSeat;
      }
    }
    const startQ = qUnit(t.q);
    startPath(t, deckAt, qLying(0, false), tick, clock, { slideOnly: onTable, ...(dealer ? { by: { seat: dealer, kind: "gather", nth: nth++, of } } : {}), ...(mostTicks !== undefined ? { mostTicks } : {}) });
    // Vince's opening row passes to the right of Sal's roll (-155, -340 mm), then squares to
    // the deck. At the closest corner (-122, -313), leave room for a turning half-diagonal.
    if (fromVince) {
      t.data.bendAxis = 2;
      t.data.bendM = 0.064;
      t.data.bendIn = t.data.bendOut = 0.103;
    }
    rideOn(t, tick);
    [t.data.gatherQx, t.data.gatherQy, t.data.gatherQz, t.data.gatherQw] = startQ;
  }
};

// ---- the fan ----
export const FAN = {
  /** The turn from one card to the next, radians. */
  step: 0.2,
  /**
   * The same in the player's own fan. A TRIAL (the lead's B1235, 2, Dec 5, 2026: "Try 0.33 rad a card for the
   * player's fan, the men's fans untouched"): the approved H5 opens five cards 74.4 degrees (the hands' unit's
   * reading); four steps of 0.2 rad are 45.8 degrees, four of 0.33 rad are 75.6.
   */
  playerStep: 0.33,
  /** How far below a card's middle the fan's pivot is, metres. */
  pivotM: 0.075,
  /** Each card sits this far in front of the one before, so no two share a plane. */
  layerM: 0.0006,
} as const;

/** Where a seat's hand holds the fan when the men's units have not said: in front of his chest, over the rail. */
export const holdPointOf = (seat: SeatName): Vec3 => {
  const s = SEATS[seat];
  return [s.at[0] + s.facing[0] * MAN_HOLD.fromSeatM, TABLE.feltY + MAN_HOLD.aboveFeltM, s.at[1] + s.facing[1] * MAN_HOLD.fromSeatM];
};
/** The fan's own frame for a seat that holds it at rest: its faces look at the holder's eyes. */
export const holdPoseOf = (seat: SeatName): Pose => {
  const at = holdPointOf(seat);
  const eyes = eyesOf(seat);
  const n = unit([eyes[0] - at[0], eyes[1] - at[1], eyes[2] - at[2]]);
  // The frame: z toward the holder (the faces' way), y up along the cards, x to the holder's left as he sees it.
  const upRaw: Vec3 = [0, 1, 0];
  const d = upRaw[0] * n[0] + upRaw[1] * n[1] + upRaw[2] * n[2];
  const up = unit([upRaw[0] - d * n[0], upRaw[1] - d * n[1], upRaw[2] - d * n[2]]);
  const x = cross(up, n);
  return { p: at, q: qFromAxes(x, up, n) };
};

/**
 * The pose of card `i` of `n` in a fan held at `hold`. The fan's frame: its z is the way the faces look
 * (toward the holder), its y runs up the cards. A card's own y is its face and its own z its lower edge.
 * `step` is the turn from one card to the next: a man's fan's unless said (`fanStepOf`).
 */
export const fanCardPose = (hold: Pose, i: number, n: number, step: number = FAN.step): Pose => {
  const angle = (i - (n - 1) / 2) * step;
  const faces = qTurn(hold.q, [0, 0, 1]);
  const spread = qMul(qAxis(faces, -angle), hold.q);
  const up = qTurn(spread, [0, 1, 0]);
  const x = cross(faces, [-up[0], -up[1], -up[2]]);
  const pivot: Vec3 = [hold.p[0], hold.p[1], hold.p[2]];
  const lift = FAN.pivotM;
  return {
    p: [pivot[0] + up[0] * lift + faces[0] * i * FAN.layerM, pivot[1] + up[1] * lift + faces[1] * i * FAN.layerM, pivot[2] + up[2] * lift + faces[2] * i * FAN.layerM],
    q: qFromAxes(x, faces, [-up[0], -up[1], -up[2]]),
  };
};

/** The turn from one card to the next in a seat's fan: the player's own, or a man's. */
export const fanStepOf = (seat: SeatName): number => (seat === "You" ? FAN.playerStep : FAN.step);

/** The way a card's face looks. */
export const faceOf = (t: Thing): Vec3 => qTurn(t.q, [0, 1, 0]);

/**
 * THE FAN IS ONE THING TO A MAN (B3065 (4), Dec 7, 2026). With the men's drawn heads handed on (the player's
 * hand, queries.ts's carry) the fan is put out of a solid whole: the card put out farthest says the move, every
 * card takes that move, and that is done again while a card is still moved, `FAN_OUT_TRIES` times at the most.
 * So the cards keep their places in the fan. Each card kept out alone parted them: 381.5 mm between two cards
 * in a leaning head (MEASURED, tests/table.throwman). When the tries run out each card is kept out alone as
 * before, so no card is left in a solid. With no heads handed on (a man's own fan, a row picked up) nothing
 * is changed: one try, each card alone.
 */
const FAN_OUT_TRIES = 6;
/** Where each card sits by the hand before it is kept out: three numbers a card, grown once and kept. */
const FAN_SAT: number[] = [];
const FAN_HALF_UP: number[] = [];
const FAN_AT: Vec3 = [0, 0, 0];
/** poseFan's going round (written in place): where the fan's middle card was on the tick before, where it is put now, and each card from the middle card. */
const FAN_WAS: Vec3 = [0, 0, 0];
const FAN_OUT: Vec3 = [0, 0, 0];
const FAN_PARTS: number[] = [];

/** A seat's cards go into his fan and are posed at `hold`. For the player `hold` comes from his hand each tick. */
export const poseFan = (things: ThingsSlice, seat: SeatName, hold: Pose, heldBy: Thing["heldBy"] = null, heads?: HeadsSaid) => {
  const cards = cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  cards.forEach((t, i) => {
    const pose = fanCardPose(hold, i, cards.length, fanStepOf(seat));
    FAN_SAT[3 * i] = pose.p[0];
    FAN_SAT[3 * i + 1] = pose.p[1];
    FAN_SAT[3 * i + 2] = pose.p[2];
    FAN_HALF_UP[i] = seat === "You" ? cardHalfUp(pose.q) : CARD_LONG / 2;
    t.q = pose.q;
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    t.asleep = false;
    t.heldBy = heldBy;
    t.where = seat === "You" ? "hand" : "man";
    t.data.faceUp = false;
  });
  // The player also holds the fan flat. The table uses each card's projected height; for the men and
  // the way round a head keep the standing clearance. The whole fan moves together as before.
  const tries = heads === undefined ? 1 : FAN_OUT_TRIES;
  // THE FAN GOES ROUND HIS HEAD, NOT THROUGH IT (the lead's B3289 (6), Dec 8, 2026), as a held thing does
  // (queries.ts, carry; things.ts, heldRound). Put out at the nearest side of where the hand is, the fan was
  // put at the head's far side in one tick as the hand passed the head's middle (315 to 491 mm, tests/
  // table.throwman). The middle card is the one followed: where it was on the tick before, and where the fan
  // put out whole puts it now; the fan's outline is every card's, from the middle card. When heldRound sends
  // it round the head, or straight on after it, the whole fan goes by that much, and is put out of every
  // solid once more from there. (`roundX`, `roundZ` on the middle card: where it was put on its way round;
  // `roundHx`, `roundHy`, `roundHz`: where the hand had the fan then. They hold only while it is still there.)
  const mid = Math.floor(cards.length / 2);
  const lead = heads !== undefined && cards.length > 0 ? cards[mid] : undefined;
  if (lead) {
    FAN_WAS[0] = lead.p[0];
    FAN_WAS[1] = lead.p[1];
    FAN_WAS[2] = lead.p[2];
    FAN_PARTS.length = 3 * cards.length;
    for (let i = 0; i < FAN_PARTS.length; i++) FAN_PARTS[i] = FAN_SAT[i] - FAN_SAT[3 * mid + (i % 3)];
  }
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let round = false;
  let side = 0;
  // It is where it was put on the tick before, away from where it sits by the hand: on its way round (`lagging`,
  // `roundWent` 1), or kept out and no more (`kept`).
  const there = lead !== undefined && lead.data.roundX === FAN_WAS[0] && lead.data.roundZ === FAN_WAS[2];
  const lagging = there && lead.data.roundWent === 1;
  const kept = there && !lagging;
  for (let pass = 0; pass < 2; pass++) {
    for (let k = 0; k < tries; k++) {
      let most = 0;
      let mx = 0;
      let my = 0;
      let mz = 0;
      for (let i = 0; i < cards.length; i++) {
        FAN_AT[0] = FAN_SAT[3 * i] + sx;
        FAN_AT[1] = FAN_SAT[3 * i + 1] + sy;
        FAN_AT[2] = FAN_SAT[3 * i + 2] + sz;
        const out = keepOut(FAN_AT, CARD_LONG / 2, CARD_LONG / 2, heads, undefined, FAN_HALF_UP[i]);
        const dx = out[0] - FAN_AT[0];
        const dy = out[1] - FAN_AT[1];
        const dz = out[2] - FAN_AT[2];
        const far = hyp3(dx, dy, dz);
        if (far > most) {
          most = far;
          mx = dx;
          my = dy;
          mz = dz;
        }
        cards[i].p = out;
      }
      if (most === 0) break;
      sx += mx;
      sy += my;
      sz += mz;
    }
    if (pass > 0 || !lead || heads === undefined) break;
    const d = lead.data;
    // THE PACE IS THE HAND'S OWN, NOT THAT OF ITS WAY ROUND HIS HEAD (the lead's B5070, Dec 9, 2026). The hand
    // the fan is handed is itself kept out of his head and goes round it faster than the player's hand goes
    // (30.6 to 36.6 mm a tick at a script's 19.9, tests/table.throwman, Donnie), and twice its last step was the
    // fan's step (67.6 mm). The pace is the smaller of the hand's last step and its mean step since the fan was
    // first away from where it sits by the hand (`roundAx`, `roundAy`, `roundAz`: where the hand had it then;
    // `roundN`: the ticks since): the hand's way round comes back to the player's line, its mean does not run.
    // AND KEPT OUT, IT IS NOT PUT OUT WHOLE: it stood where it was kept out, its marks went off, and the next
    // tick put it out whole (61.5 mm). Kept out and no more, with no head and no post to go round, it goes
    // straight on at that pace (`on`); round his head and his post it goes as it did.
    const h = there ? hyp3(hold.p[0] - Number(d.roundHx), hold.p[1] - Number(d.roundHy), hold.p[2] - Number(d.roundHz)) : 0;
    const mean = there && typeof d.roundN === "number" ? hyp3(hold.p[0] - Number(d.roundAx), hold.p[1] - Number(d.roundAy), hold.p[2] - Number(d.roundAz)) / (d.roundN + 1) : h;
    const pace = HELD_ROUND.gain * (mean < h ? mean : h);
    const ran = lagging ? pace : 0;
    const on = kept ? (pace > HELD_ROUND.stepM ? pace : HELD_ROUND.stepM) : 0;
    FAN_OUT[0] = lead.p[0];
    FAN_OUT[1] = lead.p[1];
    FAN_OUT[2] = lead.p[2];
    FAN_AT[0] = FAN_SAT[3 * mid];
    FAN_AT[1] = FAN_SAT[3 * mid + 1];
    FAN_AT[2] = FAN_SAT[3 * mid + 2];
    const went = heldRound(heads, FAN_WAS, FAN_OUT, CARD_LONG / 2, CARD_LONG / 2, lagging, ran > HELD_ROUND.stepM ? ran : HELD_ROUND.stepM, FAN_PARTS, FAN_AT, lagging ? Number(d.roundSide ?? 0) : 0, on);
    if (went === 0) break;
    side = went === 2 ? 1 : went === 3 ? -1 : 0;
    round = true;
    sx = FAN_OUT[0] - FAN_SAT[3 * mid];
    sy = FAN_OUT[1] - FAN_SAT[3 * mid + 1];
    sz = FAN_OUT[2] - FAN_SAT[3 * mid + 2];
  }
  if (lead) {
    const d = lead.data;
    // The marks hold while the fan is away from where it sits by the hand: on its way round, or kept out.
    if (round || sx !== 0 || sy !== 0 || sz !== 0) {
      if (there && typeof d.roundN === "number") d.roundN = d.roundN + 1;
      else {
        d.roundN = 0;
        d.roundAx = hold.p[0];
        d.roundAy = hold.p[1];
        d.roundAz = hold.p[2];
      }
      d.roundWent = round ? 1 : 0;
      d.roundSide = side;
      d.roundX = lead.p[0];
      d.roundZ = lead.p[2];
      d.roundHx = hold.p[0];
      d.roundHy = hold.p[1];
      d.roundHz = hold.p[2];
    } else if ("roundX" in d) {
      delete d.roundX;
      delete d.roundSide;
      delete d.roundZ;
      delete d.roundHx;
      delete d.roundHy;
      delete d.roundHz;
      delete d.roundWent;
      delete d.roundN;
      delete d.roundAx;
      delete d.roundAy;
      delete d.roundAz;
    }
  }
  return cards;
};

/** A seat picks up his row as one fan. Cards still flying to him are left to land. */
export const pickUpRow = (things: ThingsSlice, seat: SeatName, hold: Pose = holdPoseOf(seat), heldBy: Thing["heldBy"] = null): Thing[] => {
  for (const t of cardsOf(things)) {
    if (t.data.seat === seat && spotOf(t) === "row" && !t.data.path) {
      t.data.spot = "fan";
      t.data.path = false;
    }
  }
  return poseFan(things, seat, hold, heldBy);
};

/**
 * The game's step takes a man's row up into his hand: `pickUpRow`, and each card taken starts its way from
 * where it lies (`stepFanWays`). `pickUpRow` alone is a setting: the cards are in the hand at once.
 */
export const takeRowUp = (things: ThingsSlice, seat: SeatName): Thing[] => {
  const taken = cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) === "row" && !t.data.path);
  const fan = pickUpRow(things, seat, holdPoseOf(seat));
  if (seat !== "You")
    for (const t of taken) {
      if (typeof t.data.fanUp !== "number") t.data.fanUp = 0;
      // It goes up from where it had got to; what was written for its way down is not its way now.
      const up = t.data.fanUp;
      dropWay(t);
      t.data.fanUp = up;
    }
  return fan;
};

/** One card is pinched out of the fan: it is loose in the other hand, and the fan closes up round the gap. */
export const pinchOut = (things: ThingsSlice, id: string): Thing | undefined => {
  const t = thingById(things, id);
  if (!t || !isCard(t) || spotOf(t) !== "fan") return undefined;
  t.data.spot = "loose";
  return t;
};

/** Pose of one card lying flat in a seat's dealt row on the felt. */
export const rowCardPose = (seat: SeatName, slot: number, faceUp = false): Pose => {
  const at = rowPlace(seat, slot);
  return {
    p: [at[0], groundAt(at[0], at[1]).y + THICK / 2, at[1]],
    q: qLying(ROWS[seat].yaw, faceUp),
  };
};

/** Actions during which Sal lays his own card fan face-down on the felt (two-handed deck/pot work, folding, or lifting his left hand to sip). */
export const SAL_FLAT_TABLE_ACTIONS: ReadonlySet<string> = new Set([
  "deal",
  "deal the draw",
  "dealer draws",
  "shuffle",
  "sip",
  "fold",
  "gather the cards",
  "push the pot",
  "slide stacks back",
  "take stacks back",
  "serve",
]);

/**
 * Sal's three sips, by variant: the step his left hand takes the glass (`grab`) and the step it is back on the
 * felt (`back`). A sip cut between the two is carried home in the hand (Sal's scene, the lead's B707).
 */
const SAL_SIP_GLASS_BY_VARIANT = [glassSteps.performances["sal.action.sip.1"], glassSteps.performances["sal.action.sip.2"], glassSteps.performances["sal.action.sip.3"]];

/** Puppet steps over which BuiltSal blends across action transitions / mid-clip interrupts (matches `TRANSITION_BLEND_STEPS`). */
export const SAL_TRANSITION_BLEND_STEPS = 9;
const DEFAULT_TICKS_PER_STEP = 4;

/** True when a single action/variant requires Sal's cards to lie flat on the felt. */
export const salActionLaysCardsDown = (action: string, variant: number): boolean =>
  SAL_FLAT_TABLE_ACTIONS.has(action) ||
  (action === "look at his cards" && variant === 1) ||
  (action === "pull in the pot" && variant !== 1) ||
  (action === "laugh" && variant === 2) ||
  (action === "lean back" && variant === 1);

export type SalCardActionState = Readonly<{
  action: string;
  variant: number;
  actionSince: number;
  actionUntil: number;
  gesture?: Readonly<{ id: string; since?: number; done?: boolean }>;
  before?: Readonly<{ action: string; variant: number; since: number }> | null;
  befores?: readonly Readonly<{ action: string; variant: number; since: number }>[];
  homing?: Readonly<{ action: string; variant: number; since: number; cutAt: number }> | null;
}>;

/** The cut itself draws step one of the walk, not step zero. */
export const salHomingGlassDownAt = (
  homing: SalCardActionState["homing"],
  ticksPerStep = DEFAULT_TICKS_PER_STEP,
): number | null => {
  if (homing?.action !== "sip" || !(ticksPerStep > 0) || !Number.isFinite(ticksPerStep)) return null;
  const cut = Math.floor((homing.cutAt - ticksPerStep - homing.since) / ticksPerStep);
  const steps = sipGlassReturnSteps(homing.variant, cut);
  return steps === null ? null : homing.cutAt + Math.max(0, steps - 1) * ticksPerStep;
};

/**
 * True when Sal's current action — or an active transition blend out of a flat-cards action
 * (including nested mid-clip interrupts such as `sip -> fold -> idle`) — requires his card fan
 * to remain face-down on the felt until his left hand returns to card-rest height.
 */
export const salLaysCardsDown = (
  sal: SalCardActionState | null | undefined,
  tick?: number,
  ticksPerStep = DEFAULT_TICKS_PER_STEP,
): boolean => {
  if (!sal) return false;
  const cover = sal.gesture;
  if (cover?.id === "E5.04" && cover.since != null && !cover.done &&
      (tick === undefined || tick >= cover.since)) return true;
  if (tick === undefined) return salActionLaysCardsDown(sal.action, sal.variant);
  if (tick < sal.actionSince) return false;
  if (tick < sal.actionUntil && salActionLaysCardsDown(sal.action, sal.variant)) return true;
  // After another action starts, the short blend history can forget the sip
  // before the glass is down. The puppet keeps that cut in homing until safe.
  if (sal.homing && tick >= sal.homing.cutAt) {
    const downAt = salHomingGlassDownAt(sal.homing, ticksPerStep);
    if (downAt !== null && tick < downAt) return true;
  }
  const history = sal.befores && sal.befores.length > 0 ? sal.befores : sal.before ? [sal.before] : [];
  // A sip cut while the glass is in his hand: he carries it home for as many steps as the shorter way (to the
  // grab or to the set-down), then blends out; the fan stays flat until his left hand is free again.
  for (let hi = 0; hi < history.length; hi++) {
    const prev = history[hi]!;
    if (prev.action !== "sip") continue;
    const nextStart = hi === 0 ? sal.actionSince : history[hi - 1]!.since;
    const win = SAL_SIP_GLASS_BY_VARIANT[Math.abs(Math.floor(prev.variant)) % SAL_SIP_GLASS_BY_VARIANT.length];
    if (win) {
      const cutStep = Math.floor((nextStart - ticksPerStep - prev.since) / ticksPerStep);
      if (cutStep > win.grab && cutStep < win.back) {
        const dist = Math.min(cutStep - win.grab, win.back - cutStep);
        const elapsedSinceCut = Math.floor((tick - nextStart) / ticksPerStep);
        if (elapsedSinceCut >= 0 && elapsedSinceCut < dist + SAL_TRANSITION_BLEND_STEPS) return true;
      }
    }
    break;
  }
  let curStart = sal.actionSince;
  let curTick = tick;
  for (let hi = 0; hi < history.length; hi++) {
    const elapsed = Math.floor((curTick - curStart) / ticksPerStep);
    if (elapsed < 0 || elapsed >= SAL_TRANSITION_BLEND_STEPS) break;
    const prev = history[hi]!;
    if (salActionLaysCardsDown(prev.action, prev.variant)) return true;
    curTick = curStart - ticksPerStep;
    curStart = prev.since;
  }
  return false;
};

/** Pose of Sal's upright card fan held at his left-hand grip point `holdL` (room space). */
export const salFanHoldAt = (holdL: Readonly<Vec3>): Pose => {
  // Upright poker fan held in Sal's left hand: faces angled toward Sal's eyes (-z, tilted ~19° up and ~13° inward)
  // so the full red backs fan out cleanly above his cupped fingers toward the player's seat (matching V1) and stay well below the cigar.
  const n = unit([-0.22, 0.32, -0.92]);
  const upRaw: Vec3 = [0, 1, 0];
  const d = upRaw[0] * n[0] + upRaw[1] * n[1] + upRaw[2] * n[2];
  const up = unit([upRaw[0] - d * n[0], upRaw[1] - d * n[1], upRaw[2] - d * n[2]]);
  const x = cross(up, n);
  const pivot: Vec3 = [
    holdL[0] + up[0] * 0.005 + n[0] * 0.012,
    holdL[1] + up[1] * 0.005 + n[1] * 0.012,
    holdL[2] + up[2] * 0.005 + n[2] * 0.012,
  ];
  return { p: pivot, q: qFromAxes(x, up, n) };
};

/** Effective draw pose for one of Sal's cards in `"fan"` spot: flat on the felt when laid down, or fanned at `holdL`. */
export const salCardPoseFor = (
  sal: SalCardActionState | null | undefined,
  tick: number,
  holdL: Readonly<Vec3>,
  slot: number,
  index: number,
  count: number,
): Pose => (salLaysCardsDown(sal, tick) ? rowCardPose("Sal", slot, false) : fanCardPose(salFanHoldAt(holdL), index, count));

// ---- the way between a man's row and his hand (the lead's rulings B528, B753 (2) and B785 (4), Dec 5, 2026) ----
/**
 * A card of a man's fan goes between its place in his row and its place in his hand over this many ticks,
 * counted from the tick it is laid down or taken up: Sal's way, up to about 0.49 m (MEASURED on the night of
 * seed 2: 61 mm a tick over 8 ticks), is 41 mm a tick, under B528's 60 mm. Before, the card was drawn at the
 * other end on the very tick: one step of the whole way.
 */
export const FAN_WAY_TICKS = 12;
/** How much of the way is gone, 0 to 1, `ticks` ticks after the fan was laid down or taken up (0 on that tick). */
export const fanWayShare = (ticks: number): number => Math.min(1, (Math.max(0, ticks) + 1) / FAN_WAY_TICKS);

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

/**
 * SAL'S FAN TURNS WITH HIS HAND WHILE HE SHOWS IT (the lead's B8503, Dec 16, 2026: "take Sal's show fan through the
 * turn and laydown"). His fan is drawn upright at the place of his left hold whatever the hold's turn
 * (`salFanHoldAt`), so the wrist's turn of "sal.action.show-his-cards.1" was drawn on his hand and not on his cards.
 * MEASURED Dec 16, 2026 on the lead's 60f96dceacf8, the rough body posed on the file's steps: his hold turns 0 to
 * 50 degrees over the lift (steps 0 to 7), then 77, 108, 140, 176, 145 degrees from step 0 at steps 8 to 12, and is
 * still on 13 to 22; the faces of an upright fan are turned away from the player's eyes on all of it (the cosine
 * between the middle card's face and the line to the eyes -0.78 at step 0), and those of a fan carried by that
 * turn are toward them from step 10 (0.12, then 0.54, and 0.71 on steps 12 to 22).
 * From the tick the game shows his hand (`from`: his hold as it stood then) the fan is the upright fan of that
 * tick carried by the turn his hold has made since: the same turn takes the fan's own turn and its place from
 * the hold. On the tick of `from` that is the upright fan, so nothing steps where the show begins.
 * His body steps one tick in `ticksPerStep`, and a puppet step of the turn is 31 to 45 degrees: carried whole on
 * that tick the middle card went 84 to 101 mm in the tick (the place of the hold itself 43). So the turn is taken
 * in equal shares over the ticks of the puppet step (`before`: his hold as it stood on the step before; `share`:
 * how much of the step's turn is taken, `showTurnShare`): MEASURED the most a card's middle goes in a tick 55.8 mm
 * and 11.3 degrees, and on the last tick before his next step the fan is where his hand has it.
 */
export const salShowFanHoldAt = (hold: Readonly<Pose>, from: Readonly<Pose>, before: Readonly<Pose> | null = null, share = 1): Pose => {
  const up = salFanHoldAt(from.p);
  const back: Quat = [-from.q[0], -from.q[1], -from.q[2], from.q[3]];
  const whole = qUnit(qMul(hold.q, back));
  const s = Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 1;
  const turn = before && s < 1 ? qBetween(qUnit(qMul(before.q, back)), whole, s) : whole;
  const off = qTurn(turn, [up.p[0] - from.p[0], up.p[1] - from.p[1], up.p[2] - from.p[2]]);
  return { p: [hold.p[0] + off[0], hold.p[1] + off[1], hold.p[2] + off[2]], q: qUnit(qMul(turn, up.q)) };
};
/**
 * Which hold his fan's turn is taken from on `tick`, and how much of the step since: his body stepped `ago - 1`
 * ticks ago (his steps are whole puppet steps from his action's start), `ago` ticks ago his hold was as it stood
 * through the step before, and `share` of the turn between the two is taken (1 on the last tick of the step).
 */
export const showTurnShare = (actionSince: number, tick: number, ticksPerStep = DEFAULT_TICKS_PER_STEP): { ago: number; share: number } => {
  const k = Number.isFinite(ticksPerStep) && ticksPerStep >= 1 ? Math.round(ticksPerStep) : 1;
  const gone = Number.isFinite(actionSince) && Number.isFinite(tick) ? (((Math.round(tick - actionSince) % k) + k) % k) + 1 : k;
  return { ago: gone, share: gone / k };
};
/** The tick his show began on for a card of his that his hand shows or has laid from a show (`showFrom`, `fanShow`), or null. */
export const showSinceOf = (t: Readonly<Thing> | null | undefined): number | null => {
  const d = t?.data;
  if (!d) return null;
  const at = typeof d.showFrom === "number" ? d.showFrom : typeof d.fanShow === "number" ? d.fanShow : null;
  return at !== null && Number.isFinite(at) ? at : null;
};

/** The turn about the normal is taken between this less a whole turn and this, radians (see `faceTurnOf`). */
const TWIST_CUT = (270 * Math.PI) / 180;
/**
 * The same for a card the game has turned face up (a show: it lies face up in the row and stands in the hand).
 * MEASURED Dec 5, 2026 on the rough night of seed 2: its turn about the normal reads -180 to -60 degrees
 * (180 to 280 and -100 to -60 by the cut above, which those cards straddle: 152 steps of Vince's over 30
 * degrees in a tick, the most 179.4). Between -300 and 60 they are whole.
 */
const TWIST_CUT_OPEN = (60 * Math.PI) / 180;
/** The two parts of the turn from `a` to `b`: the swing of the face's normal (about `about`, radians) and the turn about the normal (`twist`, radians); null where the normals are the same or opposite. */
const faceTurnOf = (a: Quat, b: Quat, open = false, near?: number): { na: Vec3; about: Vec3; swing: number; twist: number } | null => {
  const na = qTurn(a, [0, 1, 0]);
  const nb = qTurn(b, [0, 1, 0]);
  const axis = cross(na, nb);
  const sin = hyp3(axis[0], axis[1], axis[2]);
  const cos = na[0] * nb[0] + na[1] * nb[1] + na[2] * nb[2];
  // The same normal at both ends (a turn about it alone), or the opposite one (no one straight way): one axis.
  if (sin < 1e-6) return null;
  const swing = Math.atan2(sin, cos);
  const about: Vec3 = [axis[0] / sin, axis[1] / sin, axis[2] / sin];
  // `b` is `a` swung the whole way and then turned about `nb`: by how much.
  const swung = qMul(qAxis(about, swing), a);
  const rest = qMul(b, [-swung[0], -swung[1], -swung[2], swung[3]]);
  // Which way round about the normal: a half turn is as short one way as the other, and Sal's is near one
  // (MEASURED over the night of seed 2, the turn left about the normal between his row and his hand at the
  // ends of 265 ways up: over 150 degrees in 159, under -150 in 53, to 178.0 on the one side of the half
  // turn and -170.5 on the other; Vince's and Donnie's -41 to 41). So it is not the shorter way, which would
  // go the other way round from one tick to the next as his hand moves: it is the way that is more than -90
  // and at the most 270 degrees (for a card turned face up, `open`: more than -300 and at the most 60).
  let twist = 2 * Math.atan2(rest[0] * nb[0] + rest[1] * nb[1] + rest[2] * nb[2], rest[3]);
  // `near`: the way round that is nearest to this turn (a card on a path, whose lying turn is the path's and
  // not the row's: it goes round the way a card of the row would, `rideWayPose`).
  const cut = near !== undefined && Number.isFinite(near) ? near + Math.PI : open ? TWIST_CUT_OPEN : TWIST_CUT;
  while (twist > cut) twist -= 2 * Math.PI;
  while (twist <= cut - 2 * Math.PI) twist += 2 * Math.PI;
  return { na, about, swing, twist };
};
/**
 * From the turn `a` to the turn `b` with the card's FACE going the straight way: the face's normal (the
 * card's own y) goes along the great arc from where `a` has it to where `b` has it, and the card turns about
 * its own normal for what is left, both in step with `s`. So at every `s` the face's normal lies between
 * its two ends, and a place that sees the face at neither end sees it at none between (the lead's B1008,
 * Dec 5, 2026). `qBetween` turns about one axis for the whole of it, and where the turn about the normal is
 * large that axis leans, and the normal swings out to the side on the way. MEASURED on the night of seed 2
 * (the ends of every way, read from the drawn cards): Sal's normal swings 108.7 degrees between row and hand
 * and the whole turn is 159.0 to 178.8 (his card lies with its long side to him and stands on end in his
 * hand: near a half turn about the normal besides); Vince's 26.9 of a whole 27.3 to 48.3; Donnie's 100.3 of
 * a whole 100.3 to 104.7. So Sal's alone went under 90 degrees on the way: by the holds' builder on the
 * join's ad6669fb, three nights, 541 ticks to the place [-0.30, 1.05, 0.55] of the seat's box, the least
 * 80.1; by tests/table.fansteps.test.ts on the code before this, 156 steps, the least 82.5.
 */
export const qFaceBetween = (a: Quat, b: Quat, s: number): Quat => {
  const t = faceTurnOf(a, b);
  if (!t) return qBetween(a, b, s);
  return qUnit(qMul(qAxis(t.about, t.swing * s), qMul(qAxis(t.na, t.twist * s), a)));
};

/** A card on its way turns this much in a tick at the most by the way's own rule, degrees (under the lead's bar of 30, B1037 (2), with room for the hand's own turn). */
export const WAY_TURN_DEGREES = 26;
/**
 * The turn of a card `s` of its way from the row's turn `a` to the hand's `b`, where a tick takes it
 * `1 / steps` of the way: the swing of its face is kept for the end of the way, over as few ticks as
 * WAY_TURN_DEGREES a tick allows; the turn about its own normal (which does not stand the card up) goes from
 * the way's start, as fast as that allows before the swing begins and with what is left of it beside the swing.
 */
export const qWayTurn = (a: Quat, b: Quat, s: number, steps: number, open = false, mostDegrees = WAY_TURN_DEGREES, near?: number, planBy?: number): Quat => {
  const t = faceTurnOf(a, b, open, near);
  if (!t) return qBetween(a, b, s);
  const most = (mostDegrees * Math.PI) / 180;
  const n = Math.max(1, Math.round(steps));
  // `planBy`: the turn about the normal the ticks of the swing are picked by, where `a` itself turns on the way
  // (a card on a path that turns it: `rideWayPose`). The turn that is left then changes from tick to tick, and
  // picked by it the swing began on another tick from one reading to the next.
  const twistAll = Math.abs(planBy !== undefined && Number.isFinite(planBy) ? planBy : t.twist);
  let k = Math.min(n, Math.max(1, Math.ceil(t.swing / most)));
  let before = 0;
  let beside = 0;
  for (; k <= n; k += 1) {
    const w = t.swing / k;
    beside = k * Math.sqrt(Math.max(0, most * most - w * w));
    before = (n - k) * most;
    if (before + beside >= twistAll || k === n) break;
  }
  const s0 = 1 - k / n;
  const room = before + beside;
  const early = room > 0 ? before / room : 0;
  const swingAt = s <= s0 ? 0 : (s - s0) / (1 - s0);
  const twistAt = s0 <= 0 ? s : s <= s0 ? early * (s / s0) : early + (1 - early) * ((s - s0) / (1 - s0));
  return qUnit(qMul(qAxis(t.about, t.swing * swingAt), qMul(qAxis(t.na, t.twist * twistAt), a)));
};

/** The ticks on which a way goes on, of its FAN_WAY_TICKS: three in four (the fourth is the man's body's step: `stepFanWays`). */
const WAY_TURN_STEPS = (FAN_WAY_TICKS * 3) / 4;
/**
 * A fan card on its way: `share` of the straight line from its place in the row to its place in the hand (0 the
 * row, 1 the hand), turned by the way's own rule (`qWayTurn`: no more than WAY_TURN_DEGREES a tick; the lead's
 * B1037 (2) and B1066, Dec 5, 2026). `open`: the game has turned the card face up. Until this rule the card
 * kept the row's turn while its middle was farther than 0.13 m from the man's left hold (`holdL`) and
 * took the whole of it over the rest, the last three ticks of the way: MEASURED on the night of seed 2, Sal
 * 938 of 6,385 steps over 30 degrees in a tick, Vince 117 of 1,873, Donnie 385 of 2,590, the most 178.0.
 * A card that leaves the hand on a path is turned by the same rule (`rideWayPose`).
 */
export const fanWayPose = (row: Pose, inHand: Pose, share: number, holdL: Readonly<Vec3>, open = false, things?: readonly Thing[] | null): Pose => {
  const s = Math.min(1, Math.max(0, share));
  if (s >= 1) return inHand;
  if (s <= 0) return row;
  void holdL; // kept in the call's form; the way's turn does not read it
  const over = things ? fanWayOver(row, inHand, s, open, things) : null;
  const p: Vec3 = over ?? [row.p[0] + (inHand.p[0] - row.p[0]) * s, row.p[1] + (inHand.p[1] - row.p[1]) * s, row.p[2] + (inHand.p[2] - row.p[2]) * s];
  return { p, q: qWayTurn(row.q, inHand.q, s, WAY_TURN_STEPS, open) };
};

/**
 * THE WAY BETWEEN ROW AND HAND GOES OVER WHAT STANDS ON IT (the lead's B8040 (3), Dec 15, 2026: "the cards
 * carried in the hand through the glass and the stacks"). MEASURED before, the night of seed 2 as drawn with
 * the three men built (rough, a trial join of dcf7b2c1 with the first table's 727536b9): Vince's five cards go
 * from his row (x -260 mm) to his hand (-608, 121 mm over the felt) on the straight line, and his glass stands
 * on that line at -390: 388 card-ticks in it on the way up, 214 and 107 on the way down, to 37.0 mm deep;
 * Donnie's through his own stacks beside his row, 933 card-ticks; Sal's in his glass by his hand, 646.
 * `clearM`: how far over a thing's top the card's lowest edge goes. `nearM`: a thing this far outside the
 * card's reach begins to lift it, so the way does not jump as the hand moves and a thing comes on to it.
 * `sideMPerM`: how steep the way comes down beside a thing. `stepM`: a tick's step of the way at the most
 * (under STEPS.stepMostM with room for the hand's own step); a way that would be longer than that for each of
 * its WAY_TURN_STEPS ticks is lowered until it is not. `mostM`: what stands higher than this over the
 * straight way is not gone over at all (B8040 (2): "lower the arc to what clears"; a bottle is 280 mm).
 * `gradeMPerM`: how the way goes on up past a thing on its way to its higher end. `overEndMPerM`: how much
 * higher than its higher end the way may be over a thing, for each metre the thing's reach is from that end.
 * `turns`: at how many even places of the way the card's turn is read. `reads`: at how many places of a
 * thing's reach the card's outline is asked against the thing's. `liftMPerM`: a way too long for its ticks is
 * lifted this much at the most for each metre of length it has to spare (see where the way is drawn tight).
 * `restM`, `restPasses`: the thing's reach read with the way as it is laid lies within the reach the way was
 * laid for when it is no more than `restM` outside it; where it does not, the way is laid again for both, this
 * many times at the most (see where the reach is asked of the way that is drawn).
 */
export const FAN_OVER = { clearM: 0.004, nearM: 0.012, sideMPerM: 3, stepM: 0.056, mostM: 0.14, places: 24, gradeMPerM: 0.05, overEndMPerM: 1, turns: 32, reads: 12, liftMPerM: 3, restM: 0.001, restPasses: 6 } as const;
const CARD_OUT_M = hyp2(kindOf("card").size[0], kindOf("card").size[2]) / 2;
/** Half the height a card takes up in the room when it is turned by `q`: nothing lying flat, half its length on end. */
const cardDip = (q: Quat): number => {
  const x = qTurn(q, [1, 0, 0]);
  const z = qTurn(q, [0, 0, 1]);
  return (kindOf("card").size[0] / 2) * Math.abs(x[1]) + (kindOf("card").size[2] / 2) * Math.abs(z[1]);
};
/** A thing on the way, seen along it: from `a` to `b` metres from the row the card's outline can reach it; `top` is its top with `clearM`; `f` how much of it counts (0 to 1); `of` which of the things it is. */
interface WayHump { a: number; b: number; top: number; f: number; ia: number; ib: number; most: number; of: number }
/** A thing the card's reach could come to on the way: its middle, from where to where on the way, its top with `clearM`, its radius or half its box's two sides and its long side's line. */
interface WayThing { x: number; z: number; a0: number; b0: number; top: number; r: number; ax: number; az: number; h1: number; h2: number }
/** How far (px, pz) lies from the piece of line (ax, az) to (bx, bz). */
const pieceFar = (px: number, pz: number, ax: number, az: number, bx: number, bz: number): number => {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const u = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / len2)) : 0;
  return hyp2(px - ax - dx * u, pz - az - dz * u);
};
/**
 * The place of a card `s` of its way from `row` to `inHand` where that way goes over things, or null where
 * it is the straight one. Seen from the side the way is the straight line, raised over each thing its
 * outline can reach to the thing's top and the card's own half height there (`cardDip`: a card on end hangs
 * lower), and gone along at one speed: it rises at the row before it goes across, as a hand lifts a card
 * clear of a glass. A closed form of the two ends, the share and the things: nothing is kept.
 * On the way to its higher end it never comes down and never stays level: past a thing it goes on up by
 * `gradeMPerM` until the straight line is as high, and it is nowhere higher than that end (the lead's B832
 * (1): "each drawn height no lower than the one before" on the way up; MEASURED on 50c00a2f, which went level
 * over Sal's glass for four ticks, at the glass's top and the card's half height, and that height went
 * 0.002 mm down with the hand's turn: tests/scene.sal.actions-props red, "card.0 no lower than a tick before
 * at tick 168"). What stands higher than the hand holds the card, at the hand, is the hand's place and not
 * the way's.
 */
const fanWayOver = (row: Pose, inHand: Pose, s: number, open: boolean, things: readonly Thing[]): Vec3 | null => {
  const dx = inHand.p[0] - row.p[0];
  const dz = inHand.p[2] - row.p[2];
  const across = hyp2(dx, dz);
  if (!(across > 1e-6)) return null;
  const ux = dx / across;
  const uz = dz / across;
  const y0 = row.p[1];
  const dy = inHand.p[1] - y0;
  const lineAt = (d: number): number => y0 + (dy * d) / across;
  // The way's higher end (the hand's place, as a rule). Beside it the way is no higher than it: a card does
  // not go up over the hand and come down into it. A thing that stands away from that end is gone over all
  // the same (`most` of a hump): MEASURED as drawn, seed 2, tick 15026, Vince shows his cards from a hand
  // turned over at 847 to 855 mm, and with the way kept under that two cards were 1.2 and 2.0 mm in his glass,
  // 218 mm from his hand.
  const cap = Math.max(y0, y0 + dy);
  const m = FAN_OVER.clearM + FAN_OVER.nearM;
  // The things the card's reach could come to anywhere on the way (its half diagonal about its middle and
  // the thing's about its own): each is then asked with the card's outline as it is turned at each place.
  const cands: WayThing[] = [];
  const footprint = (g: Thing, x: number, z: number, fall: number): void => {
    const kind = kindOf(g.kind);
    // A bill, a card of words: a card lies on those, it does not go over them.
    if (kind.flat && kind.size[1] < 0.002) return;
    const round = kind.shape === "disc" && g.data?.tip !== true;
    const out = round ? kind.size[0] / 2 : hyp2(kind.size[0], kind.size[2]) / 2;
    const wide = out + CARD_OUT_M + m;
    const along = (x - row.p[0]) * ux + (z - row.p[2]) * uz;
    const off = Math.abs((x - row.p[0]) * uz - (z - row.p[2]) * ux);
    if (!(off < wide) || along < -wide || along > across + wide) return;
    const span = Math.sqrt(wide * wide - off * off);
    const a0 = Math.max(0, along - span);
    const b0 = Math.min(across, along + span);
    if (!(b0 > a0)) return;
    const top = g.p[1] + halfOf(g) + FAN_OVER.clearM - fall;
    // With the most a card can hang under its middle: how much it does there is asked place by place below.
    if (!(top + CARD_OUT_M > Math.min(lineAt(a0), lineAt(b0)))) return;
    // A box that stands: its long side's line on the felt. A round thing, and a thing that has gone over
    // (asked as round, by its reach): none.
    let ax = 0;
    let az = 0;
    if (kind.shape !== "disc" && g.data?.tip !== true) {
      ax = 1 - 2 * (g.q[1] * g.q[1] + g.q[2] * g.q[2]);
      az = 2 * (g.q[0] * g.q[2] - g.q[1] * g.q[3]);
      const len = hyp2(ax, az);
      ax = len > 1e-6 ? ax / len : 0;
      az = len > 1e-6 ? az / len : 0;
    }
    cands.push({ x, z, a0, b0, top, r: out, ax, az, h1: kind.size[0] / 2, h2: kind.size[2] / 2 });
  };
  for (const g of things) {
    if (!g || g.kind === "card" || g.where !== "table" || g.heldBy !== null || g.data?.path) continue;
    footprint(g, g.p[0], g.p[2], 0);
    // A tipped glass can slide clear of the row in a single tick. Keep a lower shoulder
    // over the near end of that sweep so the card comes down over two steps, not one.
    // Use only this tick's velocity: the touch target and a seek draw the same arc.
    if (g.data?.tip === true && !g.asleep && g.v && (g.v[0] || g.v[2])) {
      const hz = config.clock.tickHz;
      footprint(g, g.p[0] - g.v[0] / hz, g.p[2] - g.v[2] / hz, FAN_OVER.stepM / 2);
    }
  }
  if (cands.length === 0) return null;
  // The card's outline on the floor and how far it hangs under its middle, turned as it is at each of
  // `turns` even places of the way (five numbers a place: half its short side, half its long side, the hang).
  const T = FAN_OVER.turns;
  const shadow = new Float64Array((T + 1) * 5);
  const halfWide = kindOf("card").size[0] / 2;
  const halfLong = kindOf("card").size[2] / 2;
  const turnTo = (shareOf: (d: number) => number): void => {
    for (let j = 0; j <= T; j++) {
      const q = qWayTurn(row.q, inHand.q, shareOf((across * j) / T), WAY_TURN_STEPS, open);
      const x = qTurn(q, [1, 0, 0]);
      const z = qTurn(q, [0, 0, 1]);
      shadow[j * 5] = halfWide * x[0];
      shadow[j * 5 + 1] = halfWide * x[2];
      shadow[j * 5 + 2] = halfLong * z[0];
      shadow[j * 5 + 3] = halfLong * z[2];
      shadow[j * 5 + 4] = halfWide * Math.abs(x[1]) + halfLong * Math.abs(z[1]);
    }
  };
  const turned = (d: number, c: number): number => {
    const t = Math.min(T, Math.max(0, (d / across) * T));
    const j = Math.min(T - 1, Math.floor(t));
    return shadow[j * 5 + c]! + (shadow[(j + 1) * 5 + c]! - shadow[j * 5 + c]!) * (t - j);
  };
  /** How far the card's outline at `d` metres of the way is from the thing's, seen from above (under 0: over it). */
  const gapAt = (c: WayThing, d: number): number => {
    const e1x = turned(d, 0);
    const e1z = turned(d, 1);
    const e2x = turned(d, 2);
    const e2z = turned(d, 3);
    const px = c.x - (row.p[0] + ux * d);
    const pz = c.z - (row.p[2] + uz * d);
    const l1 = hyp2(e1x, e1z);
    const l2 = hyp2(e2x, e2z);
    if (c.ax === 0 && c.az === 0) {
      const det = e1x * e2z - e1z * e2x;
      if (Math.abs(det) > 1e-12 && Math.abs((px * e2z - pz * e2x) / det) <= 1 && Math.abs((e1x * pz - e1z * px) / det) <= 1) return -c.r;
      return (
        Math.min(
          pieceFar(px, pz, e1x + e2x, e1z + e2z, e1x - e2x, e1z - e2z),
          pieceFar(px, pz, e1x - e2x, e1z - e2z, -e1x - e2x, -e1z - e2z),
          pieceFar(px, pz, -e1x - e2x, -e1z - e2z, -e1x + e2x, -e1z + e2z),
          pieceFar(px, pz, -e1x + e2x, -e1z + e2z, e1x + e2x, e1z + e2z),
        ) - c.r
      );
    }
    // Two outlines with straight sides are apart by the most that one of their sides' lines parts them.
    const bx = -c.az;
    const bz = c.ax;
    let gap = Math.abs(px * c.ax + pz * c.az) - c.h1 - Math.abs(e1x * c.ax + e1z * c.az) - Math.abs(e2x * c.ax + e2z * c.az);
    gap = Math.max(gap, Math.abs(px * bx + pz * bz) - c.h2 - Math.abs(e1x * bx + e1z * bz) - Math.abs(e2x * bx + e2z * bz));
    if (l1 > 1e-9) gap = Math.max(gap, (Math.abs(pz * e1x - px * e1z) - Math.abs(e2z * e1x - e2x * e1z) - c.h1 * Math.abs(c.az * e1x - c.ax * e1z) - c.h2 * Math.abs(bz * e1x - bx * e1z)) / l1);
    if (l2 > 1e-9) gap = Math.max(gap, (Math.abs(pz * e2x - px * e2z) - Math.abs(e1z * e2x - e1x * e2z) - c.h1 * Math.abs(c.az * e2x - c.ax * e2z) - c.h2 * Math.abs(bz * e2x - bx * e2z)) / l2);
    return gap;
  };
  const humps: WayHump[] = [];
  const at: number[] = [];
  const most = FAN_OVER.places + 1 + 2 * cands.length;
  // How far under its middle the card hangs at each place that is read, turned as it is there (`cardDip`).
  const dips: number[] = new Array(most).fill(0);
  const high: number[] = new Array(most).fill(0);
  const gone: number[] = new Array(most + 2).fill(0);
  const placeOfWay = (d: number): number => {
    for (let i = 0; i < at.length; i++) if (at[i]! >= d) return i;
    return at.length - 1;
  };
  /**
   * Which things the card's outline comes within `clearM` and `nearM` of, with the card turned as `shadow`
   * has it, and from where to where on the way; then the places that are read: even ones, and where each
   * thing's reach begins and ends.
   */
  const reach = (): void => {
    humps.length = 0;
    const R = FAN_OVER.reads;
    for (let ci = 0; ci < cands.length; ci++) {
      const c = cands[ci]!;
      const stepD = (c.b0 - c.a0) / R;
      let least = Infinity;
      let first = -1;
      let last = -1;
      for (let j = 0; j <= R; j++) {
        const gap = gapAt(c, c.a0 + stepD * j);
        if (gap < least) least = gap;
        if (gap < m) {
          if (first < 0) first = j;
          last = j;
        }
      }
      if (first < 0) continue;
      let a = c.a0;
      let b = c.b0;
      if (first > 0) {
        let lo = c.a0 + stepD * (first - 1);
        let hi = c.a0 + stepD * first;
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2;
          if (gapAt(c, mid) < m) hi = mid;
          else lo = mid;
        }
        a = lo;
      }
      if (last < R) {
        let lo = c.a0 + stepD * last;
        let hi = c.a0 + stepD * (last + 1);
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2;
          if (gapAt(c, mid) < m) lo = mid;
          else hi = mid;
        }
        b = hi;
      }
      if (!(b > a)) continue;
      // Over a thing the way is as high as its higher end and `overEndMPerM` of how far the thing's reach is from that end.
      humps.push({ a, b, top: c.top, f: Math.min(1, (m - least) / FAN_OVER.nearM) * Math.min(1, (b - a) / FAN_OVER.nearM), ia: 0, ib: 0, most: cap + FAN_OVER.overEndMPerM * (dy >= 0 ? across - b : a), of: ci });
    }
    place();
  };
  /** The places that are read for the things in `humps`, and how far the card hangs at each, turned as `shadow` has it. */
  const place = (): void => {
    at.length = 0;
    for (let i = 0; i <= FAN_OVER.places; i++) at.push((across * i) / FAN_OVER.places);
    for (const h of humps) at.push(h.a, h.b);
    at.sort((p, n) => p - n);
    for (const h of humps) {
      h.ia = placeOfWay(h.a);
      h.ib = placeOfWay(h.b);
    }
    for (let i = 0; i < at.length; i++) dips[i] = turned(at[i]!, 4);
  };
  /** How much over the straight line the way is at the place `i` with `k` of each thing's height taken. */
  const raisedAt = (i: number, k: number): number => {
    const d = at[i]!;
    let up = 0;
    for (const h of humps) {
      const dc = d < h.a ? h.a : d > h.b ? h.b : d;
      const need = h.top + dips[d < h.a ? h.ia : d > h.b ? h.ib : i]! - lineAt(dc);
      if (!(need > 0)) continue;
      // What stands too high over the way is not gone over; within `nearM` of that height it counts less and less.
      const can = Math.min(1, Math.max(0, (FAN_OVER.mostM + FAN_OVER.nearM - need) / FAN_OVER.nearM));
      const here = Math.min(h.most, lineAt(dc) + k * h.f * can * need) - FAN_OVER.sideMPerM * Math.abs(d - dc) - lineAt(d);
      if (here > up) up = here;
    }
    return up;
  };
  /**
   * The laid way drawn tight: at each place that is read, the height of the shortest line over all the
   * laid heights (a string pulled tight over them from the first place to the last). Nowhere lower than
   * the laid way, nowhere higher than its highest place, and with no way down where the laid way has none.
   */
  const tight: number[] = new Array(most).fill(0);
  const corner: number[] = new Array(most).fill(0);
  const pullTight = (): void => {
    const n = at.length;
    let c = 0;
    for (let i = 0; i < n; i++) {
      // A corner under the line from the corner before it to this place is not one.
      while (c >= 2) {
        const o = corner[c - 2]!;
        const a = corner[c - 1]!;
        if ((at[a]! - at[o]!) * (high[i]! - high[o]!) - (high[a]! - high[o]!) * (at[i]! - at[o]!) >= 0) c -= 1;
        else break;
      }
      // Two places at one distance: the higher is the corner.
      if (c >= 1 && !(at[i]! > at[corner[c - 1]!]!)) {
        if (high[i]! > high[corner[c - 1]!]!) corner[c - 1] = i;
        continue;
      }
      corner[c++] = i;
    }
    let j = 0;
    for (let i = 0; i < n; i++) {
      while (j + 1 < c - 1 && at[corner[j + 1]!]! < at[i]!) j += 1;
      const o = corner[j]!;
      const e = corner[Math.min(c - 1, j + 1)]!;
      const run = at[e]! - at[o]!;
      const line = run > 0 ? high[o]! + ((high[e]! - high[o]!) * Math.min(1, Math.max(0, (at[i]! - at[o]!) / run))) : Math.max(high[o]!, high[e]!);
      tight[i] = Math.max(high[i]!, line);
    }
  };
  /**
   * Lays the way out with `k` of the height and says how long it is: up at the row, along, down at the hand.
   * `taut` (0 to 1): how much of the way from the laid way to the same way drawn tight (`pullTight`) it is.
   */
  const lay = (k: number, taut = 0): number => {
    for (let i = 0; i < at.length; i++) high[i] = lineAt(at[i]!) + raisedAt(i, k);
    // Never down on the way to the higher end: past a thing it goes on up, `gradeMPerM`, until the straight line is as high.
    const on = (was: number, wasAt: number, now: number, nowAt: number): number => (was > lineAt(wasAt) + 1e-9 ? Math.max(now, Math.min(cap, was + FAN_OVER.gradeMPerM * Math.abs(nowAt - wasAt))) : now);
    if (dy >= 0) for (let i = 1; i < at.length; i++) high[i] = on(high[i - 1]!, at[i - 1]!, high[i]!, at[i]!);
    else for (let i = at.length - 2; i >= 0; i--) high[i] = on(high[i + 1]!, at[i + 1]!, high[i]!, at[i]!);
    if (taut > 0) {
      pullTight();
      for (let i = 0; i < at.length; i++) high[i] = high[i]! + (tight[i]! - high[i]!) * Math.min(1, taut);
    }
    let was = 0;
    let wasY = y0;
    let sum = 0;
    for (let i = 0; i < at.length; i++) {
      const d = at[i]!;
      const y = high[i]!;
      sum += hyp2(d - was, y - wasY);
      gone[i] = sum;
      was = d;
      wasY = y;
    }
    sum += Math.abs(y0 + dy - wasY);
    gone[at.length] = sum;
    return sum;
  };
  // A card that is turning hangs lower and reaches elsewhere: it is asked at each place by the turn it has
  // there, first by where the straight way has it, then twice by the laid way. (Until Dec 15 each thing was
  // gone over wherever the card's half diagonal could reach its own, by the most the card hangs anywhere in
  // that reach: MEASURED on 91d7820b, the night of seed 2, tick 6086, Sal's five cards, the way laid longer
  // than the 504 mm a hand's nine steps allow, so 0.15 to 0.46 of the height was taken and a card was
  // 4.81 mm in his glass; and a thing whose top was under the straight line was not gone over at all, tick
  // 11984, 1.31 mm.)
  turnTo((d) => d / across);
  reach();
  if (humps.length === 0) return null;
  const laidAt: number[] = [];
  const laidShare: number[] = [];
  /** Turns the card at each place as the way laid with the whole height has it there (`shadow`). */
  const turnAsLaid = (): void => {
    const whole = lay(1);
    laidAt.length = 0;
    laidShare.length = 0;
    for (let i = 0; i < at.length; i++) {
      laidAt.push(at[i]!);
      laidShare.push(whole > 0 ? gone[i]! / whole : 0);
    }
    turnTo((d) => {
      for (let i = 0; i < laidAt.length; i++) {
        if (laidAt[i]! >= d) {
          if (i === 0 || !(laidAt[i]! > laidAt[i - 1]!)) return laidShare[i]!;
          return laidShare[i - 1]! + ((laidShare[i]! - laidShare[i - 1]!) * (d - laidAt[i - 1]!)) / (laidAt[i]! - laidAt[i - 1]!);
        }
      }
      return 1;
    });
  };
  for (let pass = 0; pass < 2; pass++) {
    turnAsLaid();
    reach();
    if (humps.length === 0) return null;
  }
  // THE REACH IS ASKED OF THE WAY THAT IS DRAWN, NOT ONLY OF THE ONE LAID BEFORE IT (the lead's B8664, Dec 16,
  // 2026: "actual reachable Vince approaches through his glass around shows"). Where the way goes up decides
  // how far the card has turned at each place, and how it is turned decides where its outline can reach the
  // thing: the two passes above do not always come to rest. MEASURED on 51a193449b5a, the night of seed 5 with
  // the three men built (rough), tick 25868, Vince's hand as drawn on the twelfth tick of "show his cards" #2,
  // his slot 1 (card.9) laid face up, so turned over on its way: his glass's reach began 31.1 mm from the row
  // on the straight way, 41.0 mm after the first pass and 88.3 mm after the second; the way laid for 88.3
  // went up late, the card was turned on it as on the first, and a corner of it was 6.2 mm in the glass at
  // 7 of 36 of the way (the card had landed a tick before: nothing was DRAWN in the glass in that night).
  // So the reach is read once more with the way as it is laid.
  //   - It lies within what the way was laid for (`restM`; a thing that is to be gone over whole was): the way
  //     is as it was, to the last digit. What was read is put back.
  //   - It does not: the way is laid for both together and read again, `restPasses` times at the most, until
  //     what is read lies within what it was laid for. What it is laid for only grows, so it comes to rest.
  {
    const within = (was: readonly WayHump[]): boolean =>
      humps.every((h) => was.some((w) => w.of === h.of && h.a >= w.a - FAN_OVER.restM && h.b <= w.b + FAN_OVER.restM && (h.f < 1 || w.f >= 1)));
    const put = (these: readonly WayHump[]): void => {
      humps.length = 0;
      for (const h of these) humps.push({ ...h });
      place();
    };
    let laidFor = humps.map((h) => ({ ...h }));
    const shadowWas = shadow.slice();
    turnAsLaid();
    reach();
    if (within(laidFor)) {
      shadow.set(shadowWas);
      put(laidFor);
    } else {
      for (let pass = 0; pass < FAN_OVER.restPasses; pass++) {
        const both = laidFor.map((h) => ({ ...h }));
        for (const h of humps) {
          const w = both.find((o) => o.of === h.of);
          if (!w) both.push({ ...h });
          else {
            w.a = Math.min(w.a, h.a);
            w.b = Math.max(w.b, h.b);
            w.f = Math.max(w.f, h.f);
            w.most = cap + FAN_OVER.overEndMPerM * (dy >= 0 ? across - w.b : w.a);
          }
        }
        laidFor = both;
        put(laidFor);
        turnAsLaid();
        reach();
        const rests = within(laidFor);
        put(laidFor);
        if (rests) break;
      }
    }
  }
  const straight = hyp2(across, dy);
  const room = Math.max(straight, FAN_OVER.stepM * WAY_TURN_STEPS);
  let k = 1;
  let taut = 0;
  let whole = lay(1);
  if (whole > room) {
    // A WAY TOO LONG FOR ITS TICKS IS DRAWN TIGHT BEFORE IT IS LOWERED (the lead's B8598, Dec 16, 2026: "a card
    // passing 1.7 mm into Sal's glass in rough seed 2 first 27000"). MEASURED on 60f96dceacf8, the night of
    // seed 2 as drawn, tick 26232: Sal's card.17 on its way down from his hand as it sets off for his glass,
    // the straight way 497.0 mm of the 504 a hand's nine steps allow; the way laid over his glass was longer,
    // so 0.6871 of the height was taken (0.9202 the tick before, his hand 8 mm higher) and the card was 1.7 mm
    // in the glass. The laid way goes up beside a thing by `sideMPerM` and on by `gradeMPerM`: the same heights
    // with a string pulled tight over them are a shorter way that is nowhere lower (`pullTight`).
    //   - `low`: the share of the height the laid way has room for, as before. No way is lower than that.
    //   - `asked`: the way is lifted `liftMPerM` metres at the most for each metre of length it has to spare:
    //     the whole height where that is as much as its lift, that share of it where it is less. So the
    //     height goes out evenly as the room does. Drawn quite tight a way over a low thing costs next to no
    //     length, and with all of its height to the last of its room it fell the whole of it in a millimetre
    //     of the hand (MEASURED with that, the hand taken across 1 mm at a time, tests/table.fanclear row 3:
    //     5.54 mm of the card for 1 mm of the hand; with this 2.38, before any of it 2.58).
    //   - The way is drawn as much tighter as it is too long with that height; if it is too long drawn quite
    //     tight, height is taken off it, to `low` at the least.
    // A way that was whole is as it was: none of this is come to.
    const lowOf = (tight: number, from: number, to: number): number => {
      let lo = from;
      let hi = to;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        if (lay(mid, tight) > room) hi = mid;
        else lo = mid;
      }
      return lo;
    };
    let lift = 0;
    for (let i = 0; i < at.length; i++) lift = Math.max(lift, high[i]! - lineAt(at[i]!));
    const low = lowOf(0, 0, 1);
    const asked = Math.max(low, Math.min(1, lift > 0 ? (FAN_OVER.liftMPerM * (room - straight)) / lift : 0));
    if (!(asked > low)) k = low;
    else if (lay(asked, 1) > room) {
      taut = 1;
      k = lowOf(1, low, asked);
    } else {
      k = asked;
      // Between the laid way and the tight one the length is never more than the even share of the two
      // (a way that is the mean of two ways is no longer than the mean of their lengths): so the even share
      // that would be just short enough is short enough, and it goes evenly with the room, with no bend
      // where the way is all but tight.
      const laid = lay(k, 0);
      const tightest = lay(k, 1);
      taut = laid > tightest ? Math.min(1, Math.max(0, (laid - room) / (laid - tightest))) : 1;
    }
    whole = lay(k, taut);
  }
  if (!(k > 0) || !(whole > straight + 1e-9)) return null;
  // `s` of the laid way, gone along at one speed.
  const want = s * whole;
  let was = 0;
  let wasY = y0;
  let before = 0;
  for (let i = 0; i <= at.length; i++) {
    const d = i < at.length ? at[i]! : across;
    const y = i < at.length ? high[i]! : y0 + dy;
    const until = gone[i]!;
    if (want <= until || i === at.length) {
      const part = until > before ? Math.min(1, Math.max(0, (want - before) / (until - before))) : 1;
      const dd = was + (d - was) * part;
      return [row.p[0] + ux * dd, wasY + (y - wasY) * part, row.p[2] + uz * dd];
    }
    was = d;
    wasY = y;
    before = until;
  }
  return null;
};

/**
 * THE SHOW'S TURN (the lead's B1066 (1), Dec 5, 2026). A man's card that lies in his row and is turned face up
 * by the game ("show his cards" with his cards down already) is turned over where it lies in SHOW_TURN_TICKS
 * ticks, 180 / 7 = 25.7 degrees a tick, not in one. MEASURED before, list-read night of seed 5 on both tiers:
 * Donnie's five cards 180.0 degrees in the one tick 52212. How far it has turned is in the world
 * (`data.showUp`, ticks gone; moved by `stepFanWays`), so the drawer keeps nothing (B818, 3).
 */
export const SHOW_TURN_TICKS = 7;
/**
 * Which way round a seat's row turns at the show (the lead's B1193 (1), Dec 5, 2026): the way that brings the
 * cards' faces round on the player's side, so the player sees faces coming up, not backs. +1 or -1 times the
 * turn about the card's own long axis; read from where the row's middle lies to the player's eyes. MEASURED
 * before (5998bc4d, seed 5, tick 52212): Donnie's five turned their backs to the seat until the sixth tick.
 * Sal's cards lie with their long side on the line to the seat, so their faces swing across that line and not
 * along it: his sign is the one of his row's middle and his faces are seen from the seat once past upright.
 */
export const showTurnSign = (seat: SeatName): 1 | -1 => {
  const row = ROWS[seat];
  const eyes = eyesOf("You");
  // The card's own x in the room, and how far the player's eyes are along it from the row's middle.
  const along = (eyes[0] - row.at[0]) * Math.cos(row.yaw) - (eyes[2] - row.at[1]) * Math.sin(row.yaw);
  return along > 0 ? -1 : 1;
};
/**
 * Such a card `share` of its turn over (0 face down, 1 face up): at its slot's place in the row, turned about
 * its own long axis by the seat's sign, its middle lifted by what keeps its lower long edge on the felt. The
 * cards of a row turn together, so they stay side by side like the slats of a blind and none goes through its
 * neighbour.
 */
export const showTurnPose = (seat: SeatName, slot: number, share: number): Pose => {
  const s = Math.min(1, Math.max(0, share));
  const lying = rowCardPose(seat, slot, true);
  if (s >= 1) return lying;
  const angle = Math.PI * (1 - s);
  return { p: [lying.p[0], lying.p[1] + (CARD_WIDE / 2) * Math.sin(angle), lying.p[2]], q: qUnit(qMul(qAxis([0, 1, 0], ROWS[seat].yaw), qAxis([0, 0, 1], showTurnSign(seat) * angle))) };
};
/**
 * Begins the show's turn of a card that lay face down in a man's row and has just been turned face up. The
 * world's card lies where it lay, face up, at rest (a card stood on its edge in the world would be woken and
 * dropped by the free things' step: MEASURED, 9.4 mm under the felt by the last tick of the turn); the turn
 * is drawn from `data.showUp` (`showTurnOf`, draw.ts).
 */
export const beginShowTurn = (t: Thing): void => {
  if (t.kind !== "card" || spotOf(t) !== "row" || t.data.path || t.heldBy !== null || t.where === "away") return;
  if (!((t.data.seat as SeatName) in ROWS)) return;
  t.data.showUp = 0;
};
/** Where a card on the show's turn is drawn (null for every other card): by the world's `data.showUp` alone. */
export const showTurnOf = (t: Readonly<Thing>): Pose | null => {
  if (!t || t.kind !== "card" || typeof t.data?.showUp !== "number" || !Number.isFinite(t.data.showUp)) return null;
  const seat = t.data.seat as SeatName;
  if (spotOf(t) !== "row" || t.data.path || t.heldBy !== null || t.where === "away" || t.data.faceUp !== true || !(seat in ROWS)) return null;
  return showTurnPose(seat, Number(t.data.slot), t.data.showUp / SHOW_TURN_TICKS);
};

const WAY_KEYS = ["fanUp", "fanOf", "fanDx", "fanDy", "fanDz", "fanI", "fanN", "fanSeat", "fanAt", "fanShow"] as const;
/** A card that rides on a path gives up this much of its way from the hand in a tick, at the most, metres. */
const RIDE_STEP_M = 0.02;
/** Takes a card's way off it: it is at the end its spot names, or where its path has it. */
const dropWay = (t: Thing) => {
  for (const key of WAY_KEYS) if (key in t.data) delete t.data[key];
};
/**
 * What is left of the way of a card that was put on a path while it was in a man's hand or on its way down
 * from it, or null: `data.fanUp` of FAN_WAY_TICKS of the distance from the path's start to where the card
 * stood in the hand (`fanDx`, `fanDy`, `fanDz`, written where the fan is laid: `layFanOnItsWay`, `gatherCards`).
 * The world's own place of the card has it added (`stepFanWays`), and so has a place read off a hand's steps
 * (`drawnOnMove`), so the card is nowhere drawn at the path's start on the tick it leaves the hand.
 */
export const wayLeftOf = (t: Readonly<Thing>): Vec3 | null => {
  const d = t.data;
  const s = wayShareOf(t);
  if (s <= 0) return null;
  const ride: Vec3 = [Number(d.fanDx) * s, Number(d.fanDy) * s, Number(d.fanDz) * s];
  return ride.every(Number.isFinite) ? ride : null;
};
/** How much of that way is left, 1 (in the hand) to 0 (on its path alone); 0 for a card that rides on no path. */
export const wayShareOf = (t: Readonly<Thing>): number => {
  const d = t.data;
  if (!d || !d.path || typeof d.fanUp !== "number" || typeof d.fanDx !== "number") return 0;
  const of = typeof d.fanOf === "number" && d.fanOf > 0 ? d.fanOf : FAN_WAY_TICKS;
  const s = d.fanUp / of;
  return Number.isFinite(s) ? Math.min(1, Math.max(0, s)) : 0;
};
/**
 * Whose fan such a card left, which card of how many it was there, where the world had it in that hand
 * (its path's start and the whole of its way) and the tick it left on (`at`): what the drawer needs to draw
 * it from the built man's hand as that hand was on that tick.
 */
export const wayFromOf = (t: Readonly<Thing>): { seat: SeatName; i: number; n: number; hand: Vec3; at: number | null } | null => {
  const d = t.data;
  if (wayShareOf(t) <= 0 || typeof d.fanSeat !== "string" || !(d.fanSeat in SEATS) || typeof d.fanI !== "number" || typeof d.fanN !== "number" || !(d.fanN >= 1)) return null;
  const hand: Vec3 = [Number(d.fromX) + Number(d.fanDx), Number(d.fromY) + Number(d.fanDy), Number(d.fromZ) + Number(d.fanDz)];
  return hand.every(Number.isFinite) ? { seat: d.fanSeat as SeatName, i: d.fanI, n: d.fanN, hand, at: typeof d.fanAt === "number" && Number.isFinite(d.fanAt) ? d.fanAt : null } : null;
};
/**
 * Where such a card is drawn: at `base` (its path's place with the world's ride on it: `drawnOnMove`, or `t.p`)
 * moved by what the built man's hand is away from the world's hand, as much as is left of the way; turned by
 * the way's own rule (`qWayTurn`, as `fanWayPose` turns a card of the row at the same share of its way, so a
 * card put on a path in the middle of its way up or down goes on from the turn it had), from the fan as his
 * hand held it (`inHand`) to the path's turn, going round as a card of his row would (`lying`: the turn of a
 * card lying in his row). Its way is 12 ticks or more and takes a step on every tick, where the row's way
 * takes 9: so its turn in a tick is 3/4 of WAY_TURN_DEGREES at the most, with the path's own turn of the card
 * beside it. Until this rule (the lead's B1037 (2), Dec 5, 2026) it kept the path's turn while its middle was
 * farther than 0.13 m from his left hold and took the whole turn inside that: MEASURED on the list-read
 * nights of seeds 2, 5 and 9, of the steps of such cards as drawn, over 30 degrees in a tick Sal 161 of 873,
 * 164 of 887 and 316 of 1,717, Donnie 47 of 738, 54 of 753 and 88 of 1,092, Vince 0, 0 and 1 of 1,530; the
 * most 95.5, 113.7 and 130.4.
 */
export const rideWayPose = (base: Pose, inHand: Pose, worldHand: Readonly<Vec3>, share: number, lying: Quat, open = false, things?: readonly Thing[] | null, fromYaw?: number): Pose => {
  const s = Math.min(1, Math.max(0, share));
  if (s <= 0) return base;
  const p: Vec3 = [base.p[0] + (inHand.p[0] - worldHand[0]) * s, base.p[1] + (inHand.p[1] - worldHand[1]) * s, base.p[2] + (inHand.p[2] - worldHand[2]) * s];
  // Which way round: as a card that lies as the PATH started (`fromYaw`: the row's lying turn, turned about the
  // upright to the yaw the path began at) would go to the hand. A card that leaves a fan as the world has it
  // lies as his row does, and this is the row's own way round, as before. One let go lying another way (Sal's
  // own exchange lets a card go at yaw 0, a half turn from his row) went round by the row's all the same: its
  // short turn about its normal (9, -2, -25 degrees) was read a whole turn on (369, 358, 333), and where it
  // sat on the cut it went from the one to the other between two ticks. MEASURED on the join's 2564350c0270,
  // seed 2, rough, as drawn: card.51 32.1 to 30.0 degrees a tick for 12 ticks, card.10 37.8 and card.37 57.0
  // on the tick of the flip (the lead's B8738, Dec 16, 2026).
  const off = typeof fromYaw === "number" && Number.isFinite(fromYaw) ? Math.atan2(Math.sin(fromYaw - yawOf(lying)), Math.cos(fromYaw - yawOf(lying))) : 0;
  const turned = Math.abs(off) < 1e-6 ? lying : qMul(qAxis([0, 1, 0], off), lying);
  const round = faceTurnOf(turned, inHand.q, open)?.twist;
  // WHEN THE SWING BEGINS IS PICKED ONCE, by the turn about the normal the way STARTED with (`round`), not by
  // what is left of it on this tick: the path turns the card under the way, so what is left changes, and picked
  // by it the swing began on another tick from one reading to the next (the lead's B8870). MEASURED before,
  // tests/table.rideround.test.ts row 5, read at 16 places a tick: of 1,080 ways let go at every 5 degrees
  // round to a pile -30, 0 and 25 on, 64 out: 42 over 30 degrees in one tick's time (to 41.5) and the face's
  // normal back from the pile's on 43 (to 17.0). After: none out, 28.0 degrees at the most. A NAMED way whose
  // path does not turn the card is as before to the last digit (MEASURED: 2,160 ways, none differ). One that
  // is NOT named and does not start as his row lies was out of the bar before and is no better now (a made-up
  // card at yaw 0 for Sal's row at 180: 32.1 degrees on a whole tick before, 38.6 now): the path's start is to
  // be named. MEASURED the night of seed 2 to tick 30,000, Sal built: 247 readings of a ride, all of them named.
  const q = qWayTurn(base.q, inHand.q, s, WAY_TURN_STEPS, open, WAY_TURN_DEGREES, round, round);
  if (things) {
    const up = heldUpOver(p[0], p[2], q, things);
    if (up > p[1]) p[1] += Math.min(up - p[1], RIDE_OVER.endMPerShare * Math.min(s, 1 - s));
  }
  return { p, q };
};
/**
 * A CARD ON ITS WAY FROM A HAND TO A PATH IS HELD UP OVER WHAT STANDS UNDER IT (the lead's B8040 (3), Dec 15,
 * 2026: "the cards carried in the hand through the glass and the stacks"). MEASURED on a trial join of
 * 50c00a2f with the first table's 727536b9, the night of seed 2 as drawn, the three men built (rough): a card
 * Vince gave up went from his hand down through his glass to where its path starts, 38 card-ticks in it on 7
 * ways, to 37.7 mm deep; Sal's through his, 115 card-ticks; Donnie's through his stacks, 142. The built hand
 * is 105 to 336 mm from the world's (MEASURED, the same night), so the way is not the world's line and is
 * read where the card is drawn: `heldUpOver` is the height its middle is held up to at a place, by what
 * stands within its reach there, and less by `sideMPerM` for each metre farther off, so it comes up to a
 * thing and down from it and does not jump. Only its height is moved: across it is where it was. It is held
 * up by `endMPerShare` of the way it is from the nearer end at the most, so it leaves the hand where the hand
 * has it and comes to its path where the path has it, evenly: a way is 12 ticks or more, so that is 41.7 mm
 * a tick at the most. (Until Dec 15 the whole hold went off over the last tenth of the way, one or two ticks:
 * MEASURED as drawn, the night of seed 2, card.31 at tick 25834, Vince's fold: 58.3 mm down and 38.8 mm
 * across in the tick, a step of 70.1 mm.) What is taller than `tallM` is not gone over (a bottle). A closed
 * form of the place, the turn and the things: nothing is kept.
 */
export const RIDE_OVER = { clearM: 0.004, sideMPerM: 1, tallM: 0.14, endMPerShare: 0.5 } as const;
/** The height a card's middle is held up to at `x`, `z`, turned by `q`, by the things that stand there; -Infinity with none near. */
export const heldUpOver = (x: number, z: number, q: Quat, things: readonly Thing[]): number => {
  const dip = cardDip(q);
  let most = -Infinity;
  for (const g of things) {
    if (!g || g.kind === "card" || g.where !== "table" || g.heldBy !== null || g.data?.path) continue;
    const kind = kindOf(g.kind);
    if ((kind.flat && kind.size[1] < 0.002) || kind.size[1] > RIDE_OVER.tallM) continue;
    const out = kind.shape === "disc" && g.data?.tip !== true ? kind.size[0] / 2 : hyp2(kind.size[0], kind.size[2]) / 2;
    const beyond = hyp2(x - g.p[0], z - g.p[2]) - (out + CARD_OUT_M + RIDE_OVER.clearM);
    const y = g.p[1] + halfOf(g) + RIDE_OVER.clearM + dip - RIDE_OVER.sideMPerM * Math.max(0, beyond);
    if (y > most) most = y;
  }
  return most;
};
/**
 * A card with a way left has just been put on a path: the way is stretched so that it gives up RIDE_STEP_M a
 * tick at the most, and is over before the path is.
 */
const rideOn = (t: Thing, tick: number) => {
  const d = t.data;
  if (!d.path || typeof d.fanUp !== "number" || typeof d.fanDx !== "number") return;
  const far = hyp3(Number(d.fanDx), Number(d.fanDy), Number(d.fanDz));
  const most = Math.max(1, pathEnd(t) - (Number.isFinite(tick) ? tick : 0) - 2);
  const of = Math.min(most, Math.max(FAN_WAY_TICKS, Math.ceil(far / RIDE_STEP_M)));
  if (!(d.fanUp > 0) || !Number.isFinite(far) || !Number.isFinite(of)) return dropWay(t);
  d.fanUp = Math.max(1, Math.round((d.fanUp / FAN_WAY_TICKS) * of));
  d.fanOf = of;
  // The tick it left the hand on: the drawer draws it from the hand as it was then (draw.ts, `holdLThen`).
  if (Number.isFinite(tick)) d.fanAt = tick;
  // On a man's move: what it gives up of the way in a tick is kept with the stamp (`HandMove.ride`), so a
  // card that goes alone goes that much slower (handsteps.ts, `firstStepOf`). MEASURED Dec 5, 2026 on the
  // join with the men's 4f81dcf1 (Vince's giver, no steps for his folds and discards): 175 such cards of his
  // on three nights stepped 60.2 to 62.1 mm, the go's 48 mm and the way's 19.6 mm in one tick.
  if (typeof d.mvSeat === "string") d.mvRide = far / of;
};
/**
 * A man's card that is on its way down from his hand and is now put on a path: it lies in his row for the
 * path's sake (the path starts where it lies, as it did before the way was moved in the world), and what is
 * left of its way rides on the path.
 */
const lieForPath = (things: ThingsSlice, t: Thing) => {
  if (typeof t.data.fanUp !== "number" || typeof t.data.fanDx !== "number" || spotOf(t) !== "row" || t.data.path || t.heldBy !== null) return;
  const seat = t.data.seat as SeatName;
  if (!(seat in ROWS)) return;
  const at = rowPlace(seat, Number(t.data.slot));
  layAt(things, t, at[0], at[1], t.q);
};

/** Sal's slice as it stood through the start before the one it names, or null with none before (as `sliceBefore` of src/scenes/men/holds.ts). */
const salSliceBefore = (s: SalCardActionState): SalCardActionState | null => {
  const before = s.befores && s.befores.length > 0 ? s.befores[0] : s.before;
  if (!before) return null;
  const rest = (s.befores ?? []).slice(1);
  return { action: before.action, variant: before.variant, actionSince: before.since, actionUntil: s.actionSince, before: rest[0] ?? null, befores: rest, homing: s.homing };
};

/**
 * One tick of the ways of the men's cards between row and hand. `data.fanUp` is how many ticks of the way from
 * its place in the row (0) to its place in the hand (FAN_WAY_TICKS) a card has gone; it is written where the
 * card is taken up (`takeRowUp`: 0) or laid down (`layFanOnItsWay`: FAN_WAY_TICKS), goes one a tick toward the end
 * its spot names (a man's: none on a tick his body steps and a third more on the others, see below), and is
 * taken off there: a card with none is at the end its spot names. Kept in the world, so
 * the drawer keeps nothing: a fan laid down in the middle of its way up goes down from where it had got to.
 * The world's own place of the card (`t.p`) goes the same way: on the straight line between where it lies in
 * the row and where the world has it in the fan (at the seat's fixed hold, `holdPoseOf`), so no reader of the
 * world sees it go the whole way in one tick either. Its turn, `where` and the rest are its spot's from the
 * first tick, as before.
 */
export const stepFanWays = (things: ThingsSlice, bodySteps?: (seat: SeatName) => boolean | null, ticksPerStep = DEFAULT_TICKS_PER_STEP): void => {
  const seats = new Set<SeatName>();
  const landed: Thing[] = [];
  // How much of the way a card of the seat goes on this tick, in ticks of the way: 1 for a seat with no built
  // body; for a man none on the tick his body steps and `ticksPerStep / (ticksPerStep - 1)` on the others.
  const shares = new Map<SeatName, number>();
  const shareOf = (seat: SeatName): number => {
    let share = shares.get(seat);
    if (share === undefined) {
      const stepsNow = ticksPerStep > 1 ? (bodySteps?.(seat) ?? null) : null;
      shares.set(seat, (share = stepsNow === null ? 1 : stepsNow ? 0 : ticksPerStep / (ticksPerStep - 1)));
    }
    return share;
  };
  for (const t of things.list) {
    if (!t || t.kind !== "card" || typeof t.data?.fanUp !== "number") continue;
    const spot = spotOf(t);
    const free = t.where !== "away" && t.heldBy === null && Number.isFinite(t.data.fanUp);
    if (t.data.path) {
      // On a path (a discard, a fold, a gather from the hand): the path is the same as ever, and what is left
      // of the card's way from the hand rides on the path's place of this tick (`stepPaths` wrote it).
      const left = free && typeof t.data.fanDx === "number" ? t.data.fanUp - 1 : 0;
      if (left <= 0) dropWay(t);
      else {
        t.data.fanUp = left;
        const ride = wayLeftOf(t)!;
        t.p = [t.p[0] + ride[0], t.p[1] + ride[1], t.p[2] + ride[2]];
      }
      continue;
    }
    const on = (spot === "fan" || spot === "row") && free;
    // THE WAY TAKES NO STEP OF ITS OWN ON THE TICK HIS BODY STEPS (`bodySteps`). The hand end of the way is
    // drawn at his hold, and his hold goes a whole puppet step on one tick in four: a card that is `s` of
    // the way up takes `s` of that step with it. MEASURED Dec 5, 2026, the list-read night of seed 2 with
    // Sal's b5a45067: five cards of his at 8 of 12 of a way of 396 mm (33 mm a tick) went 59.6 to 60.4 mm on
    // the tick his hold stepped 38.1 mm ("look at his cards.2", tick 10380), ten such steps in the night. So
    // on that tick the card goes with the hand alone, and on the three ticks between two steps of his it
    // goes four ticks' worth of the way: the way is still FAN_WAY_TICKS ticks long while he keeps to one
    // action (a tick more or less where he begins another on the way).
    const share = on ? shareOf(t.data.seat as SeatName) : 1;
    if (on && share === 0) {
      seats.add(t.data.seat as SeatName);
      continue;
    }
    const gone = Math.round((spot === "fan" ? t.data.fanUp + share : t.data.fanUp - share) * 1e6) / 1e6;
    const next = !on ? -1 : gone;
    if (!on || next >= FAN_WAY_TICKS || next <= 0) {
      dropWay(t);
      if (on) landed.push(t);
    } else t.data.fanUp = next;
    if (on) seats.add(t.data.seat as SeatName);
  }
  for (const seat of seats) {
    const hold = holdPoseOf(seat);
    // His fan as the world poses it (`poseFan`), with the cards still on their way down among its cards.
    const his = cardsOf(things)
      .filter((t) => t.data.seat === seat && !t.data.path && t.where !== "away" && t.heldBy === null && (spotOf(t) === "fan" || (spotOf(t) === "row" && typeof t.data.fanUp === "number")))
      .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    const fan = his.filter((t) => spotOf(t) === "fan");
    for (const t of his) {
      const inFan = spotOf(t) === "fan";
      // A card on its way down is the card of the fan it was when it was laid (`fanI` of `fanN`): the fan does
      // not close up on the tick some of its cards go on a path.
      const was = !inFan && typeof t.data.fanI === "number" && typeof t.data.fanN === "number" && t.data.fanN >= 1;
      const step = fanStepOf(seat);
      const inHand = inFan ? keepOut(fanCardPose(hold, fan.indexOf(t), fan.length, step).p, CARD_LONG / 2, CARD_LONG / 2) : was ? fanCardPose(hold, Number(t.data.fanI), Number(t.data.fanN), step).p : fanCardPose(hold, his.indexOf(t), his.length, step).p;
      if (typeof t.data.fanUp !== "number") {
        // At its end in the fan (a card that came up this tick, or one that stood): where `poseFan` has it.
        if (inFan && landed.includes(t)) t.p = inHand;
        continue;
      }
      const row = rowCardPose(seat, Number(t.data.slot), t.data.faceUp === true).p;
      const s = t.data.fanUp / FAN_WAY_TICKS;
      t.p = [row[0] + (inHand[0] - row[0]) * s, row[1] + (inHand[1] - row[1]) * s, row[2] + (inHand[2] - row[2]) * s];
    }
  }
  // A card that came down this tick lies in the row where `layFanDown` lays it: by slot, each on those laid
  // before it. THE CARDS THAT LAND TOGETHER HOLD ONE ANOTHER UP ONLY ONCE LAID (the lead's B8408, Dec 16, 2026:
  // "fix contact if false"). On the way's last tick they stand at the row's place all in one plane, and each was
  // laid in the order of the world's list on the others still standing there. MEASURED before (tests/
  // table.private, seed 1987, Vince's five at B8.01): 3 2 1 2 3 cards' thicknesses over the felt on the tick
  // they lay (the middle one on nothing; 4 in another night's order: 1.2 mm), then steps of 0.3 mm on three
  // ticks to 2 1 0 1 2, slots 1 and 3 in one plane and over one another. So the ones landing are first in the
  // air, where a flat thing holds up nothing (things.ts, `pileUnderAt`), and are laid slot by slot.
  const down = landed.filter((t) => spotOf(t) === "row").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  for (const t of down) t.where = "air";
  for (const t of down) {
    const seat = t.data.seat as SeatName;
    const at = rowPlace(seat, Number(t.data.slot));
    layAt(things, t, at[0], at[1], qLying(ROWS[seat].yaw, t.data.faceUp === true));
  }
  // The show's turn (`beginShowTurn`) goes on a tick; it ends when it is whole or the card is no longer one
  // that lies face up in a man's row. The world's card is not moved by it (`showTurnOf` draws it).
  for (const t of things.list) {
    if (!t || t.kind !== "card" || typeof t.data?.showUp !== "number") continue;
    const next = t.data.showUp + 1;
    if (next < SHOW_TURN_TICKS && showTurnOf(t) !== null) t.data.showUp = next;
    else delete t.data.showUp;
  }
};

/** How far a man's card is from its place in his row (0) to its place in his hand (1) by `data.fanUp`. */
export const fanUpOf = (t: Thing): number => {
  const up = t.data?.fanUp;
  if (typeof up === "number" && Number.isFinite(up)) return Math.min(1, Math.max(0, up / FAN_WAY_TICKS));
  return spotOf(t) === "fan" ? 1 : 0;
};

/** `salFanUp` looks this many ticks back: a fan laid down and taken up again inside one way is drawn from where it had got to, not from an end. */
const SAL_FAN_LOOK_TICKS = FAN_WAY_TICKS * 3;

/**
 * How far Sal's fan is from his row to his hand at a tick by what he plays: 0 in the row, 1 in the hand. Each
 * tick it goes 1 / FAN_WAY_TICKS toward where `salLaysCardsDown` has it; the tick he starts to lay it down it
 * stands, since his body steps into the new action on that tick and the world's own way takes no step of its
 * own on such a tick either (`stepFanWays`): the card goes with his hand alone there (the lead's B5897, Dec 10,
 * 2026: with both on one tick two cards of seed 2's night stepped 60.5 and 60.1 mm). The tick he takes it up is
 * included, as before. From his
 * state and the tick alone: his starts before this one are read back through `before` and `befores`, which
 * keep 9 puppet steps; what is older is not known here, and the drawer takes the lesser of this and the card's
 * own `fanUpOf`. It is what is drawn on the tick he starts to lay his fan down, before the table's step has
 * laid it (`syncSalFan`), and in a world that is drawn and not stepped.
 */
export const salFanUp = (sal: SalCardActionState | null | undefined, tick: number, ticksPerStep = DEFAULT_TICKS_PER_STEP): number => {
  if (!sal) return 1;
  const downs: boolean[] = [salLaysCardsDown(sal, tick, ticksPerStep)];
  let slice: SalCardActionState = sal;
  for (let ago = 1; ago <= SAL_FAN_LOOK_TICKS; ago += 1) {
    const t = tick - ago;
    let known = true;
    while (t < slice.actionSince) {
      const before = salSliceBefore(slice);
      if (!before) {
        known = false;
        break;
      }
      slice = before;
    }
    // Before the oldest start that is kept, the fan is taken to have stood as it stood at that start.
    downs.push(known ? salLaysCardsDown(slice, t, ticksPerStep) : downs[downs.length - 1]!);
  }
  let up = downs[downs.length - 1] ? 0 : 1;
  for (let ago = downs.length - 2; ago >= 0; ago -= 1) {
    if (downs[ago] && !downs[ago + 1]) continue;
    up = downs[ago] ? Math.max(0, up - 1 / FAN_WAY_TICKS) : Math.min(1, up + 1 / FAN_WAY_TICKS);
  }
  return up;
};

/** The fan is laid down as a row again at the seat's own places, face down or face up, by rule. */
export const layFanDown = (things: ThingsSlice, seat: SeatName, faceUp: boolean) => {
  // A card Sal gives up in his own exchange stays in his left hand until it lets it go (salswap.ts; the lead's B8546).
  const cards = cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) === "fan" && typeof t.data.swapFrom !== "number").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  for (const t of cards) {
    const at = rowPlace(seat, Number(t.data.slot));
    t.data.spot = "row";
    layAt(things, t, at[0], at[1], qLying(ROWS[seat].yaw, faceUp));
    t.data.faceUp = faceUp;
  }
  return cards;
};

/**
 * The game's step lays a man's fan down: `layFanDown`, and each card laid starts its way down from the hand
 * (`stepFanWays`). `layFanDown` alone is a setting: the cards lie in the row at once.
 */
export const layFanOnItsWay = (things: ThingsSlice, seat: SeatName, faceUp: boolean, tick?: number): Thing[] => {
  const was = new Map<Thing, Vec3>();
  if (seat !== "You") for (const t of cardsAt(things, "fan", seat)) was.set(t, [t.p[0], t.p[1], t.p[2]]);
  const cards = layFanDown(things, seat, faceUp);
  if (seat !== "You")
    cards.forEach((t, i) => {
      if (typeof t.data.fanUp !== "number") t.data.fanUp = FAN_WAY_TICKS;
      // The whole way, from where it lies now to where it stood in the hand (it may be laid from the middle of
      // its way up), and which card of how many it was in the fan: kept for a path it may be put on.
      const s = t.data.fanUp / FAN_WAY_TICKS;
      const from = was.get(t);
      const whole = (k: 0 | 1 | 2): number => (from && s > 0 && Number.isFinite(from[k]) ? (from[k] - t.p[k]) / s : 0);
      t.data.fanDx = whole(0);
      t.data.fanDy = whole(1);
      t.data.fanDz = whole(2);
      t.data.fanI = i;
      t.data.fanN = cards.length;
      t.data.fanSeat = seat;
      // The tick it was laid on: its turn on the way down is from the hand as it stood then (the lead's
      // B1084 (1); draw.ts, `holdLThen`), as a card that leaves on a path is drawn (B960, 2).
      if (typeof tick === "number" && Number.isFinite(tick)) t.data.fanAt = tick;
      else delete t.data.fanAt;
    });
  return cards;
};

/**
 * A MAN TURNS HIS HELD CARDS FACE DOWN ON HIS OWN LINE (the lead's ask of Dec 15, 2026, 11:56 PM MT; script/moments.json,
 * moment B8.m01: the player leans toward Vince's cards or closes a hand on them, Vince says B8.01, "Private.", and
 * the line's act is "turns them face down"). The line's id and the seat that says it; tests/table.private.test.ts
 * holds each row against the script's file.
 */
export const FACE_DOWN_LINES: Readonly<Record<string, SeatName>> = { "B8.01": "Vince" };
/** A line as the talk has it in `world.talk.speaking`: what `stepFaceDownLines` reads of it. */
export interface LineSaid {
  lineId: string;
  speaker: string;
  setOffTick?: number;
  startTick: number;
  endTick: number;
  cutTick?: number | null;
}
/** Turn the original fan, in place in the deal. Never take a card away
 * from a hand or a path. An interrupted lift reverses where it stood. */
function turnPrivate(things: ThingsSlice, seat: SeatName, tick: number) {
  let inFan = false;
  for (const t of things.list) {
    if (!t || t.kind !== "card" || t.data?.seat !== seat || spotOf(t) !== "fan") continue;
    if (t.owner !== seat || t.heldBy !== null || t.data.path || t.where === "away") return;
    inFan = true;
  }
  if (inFan) layFanOnItsWay(things, seat, false, tick);
}

/** A grab travels from shop to game and then to the next table tick.
 * Never wait for a slot in the conversation or replay the same grab
 * against a later hand. A lean or an older take still has the line alone. */
export const stepFaceDownLines = (things: ThingsSlice, speaking: readonly Readonly<LineSaid>[] | null | undefined,
  tick: number, happenings?: readonly GameEvent[], vince?: Readonly<ManState>): void => {
  if (!Number.isFinite(tick)) return;
  if (happenings?.some(e => e.kind === "thing_done" && e.name === "hands.grab.cards.vince" &&
      e.man === "Vince" && e.happenedTick != null && e.tick === tick - 1)) turnPrivate(things, "Vince", tick);
  if (!speaking?.length) return;
  for (let i = 0; i < speaking.length; i++) {
    const line = speaking[i];
    if (!line) continue;
    const seat = FACE_DOWN_LINES[line.lineId];
    if (seat === undefined || line.speaker !== seat || !(line.startTick <= tick) || !(tick < line.endTick)) continue;
    if (typeof line.cutTick === "number" && tick >= line.cutTick) continue;
    if (vince && seat === "Vince" && alreadyAnswered(vince, line.lineId, line.setOffTick)) continue;
    turnPrivate(things, seat, tick);
  }
};

/**
 * SAL'S SHOW WAITS FOR HIS HAND (the men's ask, Dec 15, 2026: his performance "sal.action.show-his-cards.1" lays
 * his cards at its step 25 of 45, and the table laid them on the game's hand_shown, so played he would lift and
 * turn an empty hand). `layStep` is the puppet step of "show his cards" at which his cards lie face up in his
 * row, or null: the table lays them on hand_shown, as it did. It was null until the performance was played;
 * the commit that plays it (Dec 16, 2026, the lead's B8305) set the number: 16, the puppet step on which his body
 * draws the file's step 25 (src/scenes/sal/built/played.ts, SHOW_LAY_STEP; tests/men.salshowplays.test.ts holds
 * the two equal).
 * With a number: on hand_shown his fan stays in his left hold (`holdSalShow` marks its cards, `data.showFrom`),
 * and `stepSalShow` lays it face up FAN_WAY_TICKS ticks before the tick of that step, so the way down is over
 * on the tick before it (the way takes no step of its own on the tick his body steps: `stepFanWays`). It is
 * laid at once, face up, where that cannot be: he has not begun "show his cards" a puppet step after
 * hand_shown, his action has ended (a puppet step past its end and not lengthened), he has begun something
 * else, or what he plays has his fan on the felt (`salLaysCardsDown`). An action written shorter than the step
 * is waited through to its end: the men lengthen it as it plays. A card that is no longer in his fan (gathered, on a path, in a hand) waits
 * for nothing.
 */
export const SAL_SHOW: { layStep: number | null } = { layStep: 16 };
/** hand_shown for Sal with his whole hand in his fan and a step set: his cards wait for his hand. True when they wait. */
export const holdSalShow = (things: ThingsSlice, tick: number): boolean => {
  if (SAL_SHOW.layStep === null) return false;
  const fan = cardsAt(things, "fan", "Sal");
  if (fan.length === 0 || cardsAt(things, "row", "Sal").length > 0 || fan.some((t) => t.heldBy !== null || t.data.path)) return false;
  for (const t of fan) t.data.showFrom = tick;
  return true;
};
/** One tick of the wait above: lays his fan face up when it is time. Nothing is made on a tick with no card waiting. */
export const stepSalShow = (things: ThingsSlice, sal: SalCardActionState | null | undefined, tick: number, ticksPerStep = DEFAULT_TICKS_PER_STEP): void => {
  let from = -1;
  for (const t of things.list) {
    if (!t || t.kind !== "card" || typeof t.data?.showFrom !== "number") continue;
    if (t.data.seat !== "Sal" || spotOf(t) !== "fan" || t.data.path || t.heldBy !== null || t.where === "away" || !Number.isFinite(t.data.showFrom)) delete t.data.showFrom;
    else from = t.data.showFrom;
  }
  if (from < 0) return;
  const step = SAL_SHOW.layStep;
  let lay = step === null || salLaysCardsDown(sal, tick, ticksPerStep);
  if (!lay && step !== null) {
    // (His action's end is read a puppet step late: the men lengthen "show his cards" on the puppet step it would
    // end at, and the table steps before the men, so on that one tick it reads the old end. The men's ask, Dec 15,
    // 2026, 10:34 PM MT: the end as first written is not waited against, only the action itself.)
    const shows = !!sal && sal.action === "show his cards" && sal.actionSince >= from - ticksPerStep && tick < sal.actionUntil + ticksPerStep;
    if (shows) lay = tick >= sal!.actionSince + step * ticksPerStep - FAN_WAY_TICKS;
    else lay = tick - from > ticksPerStep;
  }
  if (!lay) return;
  for (const t of things.list) if (t && t.kind === "card" && typeof t.data?.showFrom === "number") delete t.data.showFrom;
  // Each card laid keeps the tick its show began on for as long as it is on its way down (`fanShow`, one of the
  // way's keys: `dropWay`): the drawer turns it from the fan as his hand showed it (`salShowFanHoldAt`).
  for (const t of layFanOnItsWay(things, "Sal", true, tick)) if (typeof t.data.fanUp === "number") t.data.fanShow = from;
};

/** Which men the faces of a held fan are turned to: the face looks toward his eyes. */
export const fanShownTo = (things: ThingsSlice, seat: SeatName, others: readonly SeatName[]): SeatName[] => {
  const cards = cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) === "fan");
  if (cards.length === 0) return [];
  return others.filter((other) => {
    const eyes = eyesOf(other);
    return cards.every((t) => {
      const f = faceOf(t);
      const to = unit([eyes[0] - t.p[0], eyes[1] - t.p[1], eyes[2] - t.p[2]]);
      return f[0] * to[0] + f[1] * to[1] + f[2] * to[2] > 0.2;
    });
  });
};

void pileUnder;
