// CARDS (kit/03-METHOD.md, Cards and money). One deck of 52 (settled S8), named by src/game/cards.ts:
// the thing "card.N" is cardOf(N). A dealt card flies, lands and slides to its place along a path computed
// here: a closed form of the tick, so it never relies on the step to stay out of the table, and it is laid
// to rest by rule at the end. The player's five lie in a row and pick up as one fan, faces to the holder
// (settled S7); a single card can be pinched out of the fan.
import type { ClockNumbers } from "../../core/tick";
import type { Pose, Quat, Thing, ThingsSlice, Vec3 } from "../../core/world";
import type { Card, SeatName } from "../../game/events";
import { cardOf, indexOf } from "../../game/cards";
import { valueAt } from "../../core/random";
import { MAN_HOLD, ROWS, SEATS, TABLE, eyesOf, placeOf, rowPlace } from "./layout";
import { cross, kindOf, qAxis, qFromAxes, qLying, qMul, qTurn, unit, yawOf } from "./kinds";
import { groundAt, halfOf, keepOut, layAt, makeThing, pileUnder, thingById, wake } from "./things";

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
export type CardSpot = "deck" | "discards" | "row" | "fan" | "loose" | "flying";
export const spotOf = (t: Thing): CardSpot => t.data.spot as CardSpot;

const THICK = kindOf("card").size[1];
const CARD_LONG = kindOf("card").size[2];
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

/** Puts the deck in the order the game dealt from: the game's deck list, top card first. */
export const squareDeck = (things: ThingsSlice, topFirst: readonly Card[]) => {
  const n = topFirst.length;
  topFirst.forEach((card, i) => {
    const t = thingById(things, cardIdOf(card))!;
    t.data.spot = "deck";
    t.data.seat = "";
    t.data.slot = n - 1 - i;
    t.data.faceUp = false;
    t.owner = null;
    t.heldBy = null;
    t.data.path = false;
    t.where = "table";
    t.asleep = true;
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    t.q = qLying(0, false);
    t.p = [deckAt[0], TABLE.feltY + THICK * (n - 1 - i + 0.5), deckAt[1]];
    t.data.on = "felt";
  });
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
  options: { slideOnly?: boolean; turns?: number; delayTicks?: number; waitsWith?: Thing["where"]; then?: "away"; from?: Vec3 } = {},
) => {
  // Where the way starts: where the thing is, or the point given (a dealt card that leaves the dealer's hand).
  const at: Vec3 = options.from ?? t.p;
  const far = Math.hypot(to[0] - at[0], to[1] - at[2]);
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * clock.tickHz));
  // A slide is for a thing that lies on the top itself; from the top of a pile or from a hand it is a short flight.
  const slideOnly = options.slideOnly === true && options.from === undefined && Math.abs(t.p[1] - halfOf(t) - groundAt(t.p[0], t.p[2]).y) < 1e-6 && groundAt(to[0], to[1]).y === groundAt(t.p[0], t.p[2]).y;
  const slideM = slideOnly ? far : Math.min(PATH.slideM, far * 0.4);
  const ux = far > 1e-9 ? (to[0] - at[0]) / far : 0;
  const uz = far > 1e-9 ? (to[1] - at[2]) / far : 0;
  t.data.path = true;
  t.data.pathT0 = tick + (options.delayTicks ?? 0);
  t.data.pathFly = slideOnly ? 0 : ticks(Math.max(PATH.flyLeastSeconds, (far - slideM) * PATH.flySecondsPerMetre));
  t.data.pathSlide = slideOnly ? ticks(Math.max(PATH.dragLeastSeconds, far * PATH.dragSecondsPerMetre)) : ticks(PATH.slideSeconds);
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
  t.data.landX = to[0] - ux * slideM;
  t.data.landZ = to[1] - uz * slideM;
  t.data.toX = to[0];
  t.data.toZ = to[1];
  t.data.arc = slideOnly ? 0 : PATH.arcPerMetre * far + 0.02;
  t.data.fromYaw = yawOf(t.q);
  t.data.toYaw = yawOf(toQ);
  t.data.toFaceUp = qTurn(toQ, [0, 1, 0])[1] >= 0;
  t.data.turns = options.turns ?? 0;
  t.data.pathThen = options.then ?? "";
  t.heldBy = null;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  // Until it starts it is where it waits (in a man's hand, or lying where it was); then it is in the air.
  t.where = options.waitsWith ?? ((options.delayTicks ?? 0) > 0 ? t.where : "air");
  if (t.where === "hand") t.where = "air";
  wake(t);
};
export const pathEnd = (t: Thing): number => Number(t.data.pathT0) + Number(t.data.pathFly) + Number(t.data.pathSlide);

/** Where a thing on a path is at a tick. Before its start it waits where it was. */
export const pathAt = (list: readonly Thing[], t: Thing, tick: number): { p: Vec3; q: Quat; done: boolean } => {
  const t0 = Number(t.data.pathT0);
  const fly = Number(t.data.pathFly);
  const slide = Number(t.data.pathSlide);
  const from: Vec3 = [Number(t.data.fromX), Number(t.data.fromY), Number(t.data.fromZ)];
  const land: [number, number] = [Number(t.data.landX), Number(t.data.landZ)];
  const to: [number, number] = [Number(t.data.toX), Number(t.data.toZ)];
  const half = halfOf(t);
  const faceUp = t.data.toFaceUp === true;
  const fromYaw = Number(t.data.fromYaw);
  const toYaw = Number(t.data.toYaw) + Number(t.data.turns) * Math.PI * 2;
  const n = tick - t0;
  if (n <= 0) return { p: "waitX" in t.data ? [Number(t.data.waitX), Number(t.data.waitY), Number(t.data.waitZ)] : from, q: t.q, done: false };
  const restY = (x: number, z: number) => groundAt(x, z).y + half;
  if (n < fly) {
    const s = n / fly;
    const x = from[0] + (land[0] - from[0]) * s;
    const z = from[2] + (land[1] - from[2]) * s;
    const endY = restY(land[0], land[1]);
    // An arc that starts where the thing was and comes down onto the top at its landing place, never under
    // the top below it on the way: the height is lifted to the top under it if the straight sum is lower.
    const y = Math.max(restY(x, z), from[1] + (endY - from[1]) * s + Number(t.data.arc) * 4 * s * (1 - s));
    const yaw = fromYaw + (toYaw - fromYaw) * s;
    return { p: [x, y, z], q: t.kind === "card" ? qLying(yaw, faceUp) : qLying(yaw, true), done: false };
  }
  if (n < fly + slide) {
    const s = (n - fly) / slide;
    const e = 1 - (1 - s) * (1 - s); // fast at first, stopping like paper on felt
    const start: [number, number] = fly === 0 ? [from[0], from[2]] : land;
    const x = start[0] + (to[0] - start[0]) * e;
    const z = start[1] + (to[1] - start[1]) * e;
    const yaw = fly === 0 ? fromYaw + (Number(t.data.toYaw) - fromYaw) * e : toYaw;
    return { p: [x, restY(x, z), z], q: t.kind === "card" ? qLying(yaw, faceUp) : qLying(yaw, true), done: false };
  }
  void list;
  return { p: [to[0], restY(to[0], to[1]), to[1]], q: t.kind === "card" ? qLying(Number(t.data.toYaw), faceUp) : qLying(Number(t.data.toYaw), true), done: true };
};

/** Moves every thing that is on a path to where it is at this tick, and lays it to rest when it arrives. */
export const stepPaths = (things: ThingsSlice, tick: number) => {
  for (const t of things.list) {
    if (!t.data.path) continue;
    const at = pathAt(things.list, t, tick);
    if (at.done) {
      layAt(things, t, at.p[0], at.p[2], at.q);
      if (t.kind === "card") t.data.faceUp = t.data.toFaceUp === true;
      if (t.data.pathThen === "away") t.where = "away";
      else things.happened.push({ what: "landed", id: t.id, at: [t.p[0], t.p[1], t.p[2]], speed: 0, on: String(t.data.on) });
    } else {
      if (tick > Number(t.data.pathT0)) t.where = "air";
      t.p = at.p;
      t.q = at.q;
    }
  }
};

// ---- the deal ----
/** How many ticks apart Sal's cards leave his hand. A stand-in for his acted deal (the men's units time it later). */
export const DEAL_GAP_SECONDS = 0.16;

/**
 * Deals one card from the deck to a seat's row: it leaves the deck's place, flies, lands and slides to the
 * slot. `card` names which card (the game decides the cards; the table only moves them).
 */
export const dealCard = (things: ThingsSlice, card: Card, seat: SeatName, slot: number, tick: number, clock: ClockNumbers, delayTicks = 0, from?: Vec3, draw = false): Thing => {
  const t = thingById(things, cardIdOf(card));
  if (!t) throw new Error(`There is no card ${card.rank}${card.suit} on the table.`);
  if (spotOf(t) !== "deck") throw new Error(`The ${card.rank}${card.suit} is not in the deck: it is ${spotOf(t)}.`);
  const to = rowPlace(seat, slot);
  t.data.spot = "row";
  t.data.seat = seat;
  t.data.slot = slot;
  t.owner = seat;
  // One whole turn in the air for the look of a dealt card; the seed picks which way.
  const turns = valueAt(Number(t.data.index), tick, slot) < 0.5 ? 1 : -1;
  startPath(t, to, qLying(ROWS[seat].yaw, false), tick, clock, from ? { turns, delayTicks, from } : { turns, delayTicks });
  // M49 (ruling B165): the row a sound can be timed by, written now, before the card leaves.
  const ground = groundAt(to[0], to[1]);
  things.happened.push({ what: "dealt", id: t.id, at: [to[0], ground.y + halfOf(t), to[1]], speed: 0, on: ground.name, seat, slot, leaveTick: Number(t.data.pathT0), restTick: pathEnd(t), draw });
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
): number => {
  const gap = Math.max(1, Math.round(gapSeconds * clock.tickHz));
  let n = 0;
  let last = tick;
  for (let slot = 0; slot < 5; slot++) {
    for (const seat of order) {
      const cards = hands[seat];
      if (!cards || !cards[slot]) continue;
      const leave = leaves?.[n] ?? null;
      const t = leave ? dealCard(things, cards[slot], seat, slot, tick, clock, Math.max(0, Math.round(leave.afterTicks)), leave.from) : dealCard(things, cards[slot], seat, slot, tick, clock, n * gap);
      last = Math.max(last, pathEnd(t));
      n++;
    }
  }
  return last;
};

/** A card goes to the discard pile past the line: it slides or flies there face down, by a computed path. */
export const discard = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers, delayTicks = 0) => {
  const n = cardsAt(things, "discards").length;
  const spots = discardsAt.parts;
  const spot = spots[n % spots.length];
  t.data.spot = "discards";
  t.data.seat = "";
  t.data.slot = n;
  t.owner = null;
  const onTable = t.where === "table" && t.heldBy === null;
  startPath(t, spot.at, qLying(spot.yaw, false), tick, clock, { slideOnly: onTable, delayTicks });
};

/** Every card back into one squared deck at T's item 11, by computed paths. The players' cards never stay over from the hand before. */
export const gatherCards = (things: ThingsSlice, tick: number, clock: ClockNumbers) => {
  const cards = cardsOf(things).sort((a, b) => Number(a.data.index) - Number(b.data.index));
  let n = 0;
  for (const t of deckCards(things)) t.data.slot = n++;
  for (const t of cards) {
    if (spotOf(t) === "deck") continue;
    t.data.spot = "deck";
    t.data.seat = "";
    t.data.slot = n++;
    t.owner = null;
    // A card that is not on the table comes back through the dealer's hand: never straight up from the floor.
    const onTable = t.where === "table" && t.heldBy === null;
    if (!onTable && !t.data.path) {
      const hold = holdPointOf("Sal");
      t.p = [hold[0], hold[1], hold[2]];
    }
    startPath(t, deckAt, qLying(0, false), tick, clock, { slideOnly: onTable });
  }
};

// ---- the fan ----
export const FAN = {
  /** The turn from one card to the next, radians. */
  step: 0.2,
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
 */
export const fanCardPose = (hold: Pose, i: number, n: number): Pose => {
  const angle = (i - (n - 1) / 2) * FAN.step;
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

/** The way a card's face looks. */
export const faceOf = (t: Thing): Vec3 => qTurn(t.q, [0, 1, 0]);

/** A seat's cards go into his fan and are posed at `hold`. For the player `hold` comes from his hand each tick. */
export const poseFan = (things: ThingsSlice, seat: SeatName, hold: Pose, heldBy: Thing["heldBy"] = null) => {
  const cards = cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  cards.forEach((t, i) => {
    const pose = fanCardPose(hold, i, cards.length);
    // A card in a fan stands on its edge: it is as tall as it is long. It stays out of every solid.
    t.p = keepOut(pose.p, CARD_LONG / 2, CARD_LONG / 2);
    t.q = pose.q;
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    t.asleep = false;
    t.heldBy = heldBy;
    t.where = seat === "You" ? "hand" : "man";
    t.data.faceUp = false;
  });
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
  "push the pot",
]);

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
  before?: Readonly<{ action: string; variant: number; since: number }> | null;
  befores?: readonly Readonly<{ action: string; variant: number; since: number }>[];
}>;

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
  if (tick === undefined) return salActionLaysCardsDown(sal.action, sal.variant);
  if (tick < sal.actionSince) return false;
  if (tick < sal.actionUntil && salActionLaysCardsDown(sal.action, sal.variant)) return true;
  const history = sal.befores && sal.befores.length > 0 ? sal.befores : sal.before ? [sal.before] : [];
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

/** The fan is laid down as a row again at the seat's own places, face down or face up, by rule. */
export const layFanDown = (things: ThingsSlice, seat: SeatName, faceUp: boolean) => {
  const cards = cardsOf(things).filter((t) => t.data.seat === seat && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  for (const t of cards) {
    const at = rowPlace(seat, Number(t.data.slot));
    t.data.spot = "row";
    layAt(things, t, at[0], at[1], qLying(ROWS[seat].yaw, faceUp));
    t.data.faceUp = faceUp;
  }
  return cards;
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
