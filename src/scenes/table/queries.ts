// WHAT THE HANDS AND THE GAME NEED FROM THE TABLE, as functions over world.things (src/core/CONTRACT.md):
// what lies past the line, what a hand can grab near a point, holding and letting go with a velocity, a
// knock on the felt, a push over the felt, and putting a thing back. Nothing here keeps anything of its own:
// every answer is read from the list it is given.
import type { ClockNumbers } from "../../core/tick";
import type { HandInput, Inputs, ManState, World } from "../../core/world";
import { sight } from "./acts";
import { handOf } from "./cards";
import { fanPass } from "./fan-pass";
import { layAt, isLow } from "./things";
import { indexClearOfWrap } from "../../hands/system";
import { isBodied } from "../../hands/reach";
import { HAND as SKIN, THUMB_SIDE, fingerChain, shownCurls, thumbChain } from "../../hands/skeleton";
import { toRoom } from "../../hands/math";
import { checkSide, reserveSide, sideFree, sideThrow } from "./side-reach";
import { beyondSeats, cashClaimed, restoreUnseen, unseenSphere } from "./hidden-cash";
import type { HandSide, HandState, Pose, Quat, Thing, ThingHappening, ThingsSlice, Vec3 } from "../../core/world";
import type { ManName, SeatName } from "../../game/events";
import { config } from "../../core/config";
import type { FanAim } from "./fanhold";
import { carriedGlassOf, type GlassHoldWorld } from "./glasshold";
import { owedCash } from "./owed";
import { valueAt } from "../../core/random";
import { LINE, REST_CLEAR_M, ROWS, SEATS, TABLE, insideReach, placeOf, rowPlace, type Flat } from "./layout";
import { floorBoundsOf, footprintOf, gapBetween, keptOutlineOf, shapeAt } from "./landing";
import { forgetFloorPickup, rememberFloorPickup } from "./floor-pickup";
import { kindOf, qAxis, qLying, qMul, qTurn, qUnit, yawOf, type Kind } from "./kinds";
import { BOWL_SEAT, HAND_FLAT, SIM, type HeadsSaid, clampInRoom, clampVelocity, groundAt, halfOf, HELD_AT_AXIS, HELD_ROUND, heldRound, inItsSeat, nearItsSeat, isFlat, isFree, keepOut, letFly, pileAt, radiusOf, sanitizeEventSpeed, sanitizeSpin, thingById, tipOver, wake } from "./things";
import { FAN, cardsOf, dealersPile, dropHomeWay, fanCardPose, guideLiftTicks, holdPointOf, homeWayTicks, isCard, pathEnd, pinchOut, poseFan, spotOf, startHomeWay, startPath } from "./cards";
import { dollarsWorth, isBrokenRoll, isMoney, isPastLineOf, moneyOf, moneySpotOf, pileTurnOf, potPlace, stacksWorth } from "./money";
import { moneySpots, pileSpots } from "./layout";
import { dieSnap } from "./dieface";
import { SHORT_UNREAD, clearRailDrop, forgetLetGo, freeBesideStanding, isLetGoThing, letGo, letGoShortAt, returnRearCard, sendTo, standingFor } from "./letgo";
import { hyp2, hyp3 } from "./hyp";
import { inItsLayer, MOST_PLACES_READ, wholeFreeNear } from "./putplace";

/**
 * The hand as the table sees it. STAND-IN NUMBERS, not the config's: the hands unit (src/hands) owns the
 * grips; until it gives the grip point of each grip, a held thing sits this far in front of the wrist.
 */
export const HAND = {
  /** From the wrist to the middle of what the hand holds, in the hand's own frame (fingers along -z, palm down -y). */
  gripOffset: [0, -0.02, -0.08] as Vec3,
  /** How near a thing must be to the grip point to be grabbed, metres. */
  grabRadiusM: 0.07,
  /** The flat of the hand as a pusher: a circle of this radius, this far under the grip point. */
  pushRadiusM: HAND_FLAT.radiusM,
  palmBelowM: HAND_FLAT.belowM,
  /** A push faster than this puts a tall thing on its side. */
  tipPushSpeed: 1.2,
  /**
   * No push gives a thing more speed than this, metres a second, however far the hand stepped in the tick:
   * a hard shove with the flat of the hand. A tracked hand can jump in one frame in a headset; the jump is
   * not a shove (the lead's ruling of Dec 4, 2026, 3:41 PM MT).
   */
  pushMostSpeed: 3,
  /**
   * A hand that was not at a thing a tick ago and is inside it now eases it out: the thing is given the
   * speed that would clear the overlap in this many ticks, never more than the hand's own speed and never
   * more than easeMostSpeed. easeMostSpeed is under tipPushSpeed: a hand that arrives never tips a glass.
   */
  easeTicks: 6,
  easeMostSpeed: 1,
  /**
   * What a hand lets go leaves with the hand's motion over its last throwTicks ticks (their mean), not
   * with the last tick alone (the lead's ruling B356 of Dec 4, 2026, 4:07 PM MT). 4 ticks are 1/15 s at
   * 60 ticks a second. No line of the kit or of config/showcase.json gives a number for this.
   */
  throwTicks: 4,
  /**
   * A hand that moved faster than this in one tick did not move: its tracking jumped. Such a tick is no
   * part of a throw, and what came before it is forgotten, so a thing let go at a jump leaves with no
   * speed. It is SIM.maxSpeed (things.ts: "No thing is thrown faster than this"), 18 m/s, a step of
   * 0.30 m in one tick at 60 ticks a second.
   */
  jumpSpeed: SIM.maxSpeed,
} as const;
export const KNOCK = {
  /** The knuckles are on the felt when the grip point is this near the top, metres. */
  nearM: 0.03,
  /** Slower than this it is a hand set down, not a knock. Metres a second. */
  minSpeed: 0.5,
  /** Light things this near a knock hop. */
  hopRadiusM: 0.25,
  hopLightestKg: 0.07,
  /** Upward speed given per metre a second of the knock, right at the knock. 0.3: a knock of 1.4 m/s a hand's breadth away lifts a die about 4 mm (0.12 was a hop too small to last a tick: MEASURED in tests/table.hands.test.ts). */
  hopPerSpeed: 0.3,
  hopMost: 0.9,
} as const;

/** The point of a hand that grabs, pushes and knocks. */
export const gripPointOf = (wrist: Pose): Vec3 => {
  const o = qTurn(wrist.q, HAND.gripOffset);
  return [wrist.p[0] + o[0], wrist.p[1] + o[1], wrist.p[2] + o[2]];
};
export const gripPoseOf = (wrist: Pose): Pose => ({ p: gripPointOf(wrist), q: wrist.q });

/** The name a hand holds the player's five cards by, as one fan. */
export const FAN_ID = "fan.You";

// ---- what lies past the line ----
export interface PastTheLine {
  /** Stacks counted: a roll counts as game.rollValue / game.stackValue stacks. */
  stacks: number;
  dollars: number;
  money: string[];
  /** The seat's cards past the line, with their places 0 to 4 in the hand as dealt. */
  cards: { id: string; place: number; faceUp: boolean }[];
  faceDown: number[];
  faceUp: number[];
  keys: boolean;
  /** True when every one of them lies at rest and none is held or on its way. */
  settled: boolean;
}
const lies = (t: Thing) => t.where === "table" && t.heldBy === null && !t.data.path;
/** What of a seat's lies past its line now. The move reader (src/hands) reads the player's moves from this. */
export const pastTheLine = (things: ThingsSlice, seat: SeatName = "You"): PastTheLine => {
  const past = (t: Thing) => lies(t) && isPastLineOf(seat, [t.p[0], t.p[2]]);
  const money = moneyOf(things, seat).filter(past);
  const cards = cardsOf(things)
    .filter((t) => t.data.seat === seat && (spotOf(t) === "row" || spotOf(t) === "loose") && past(t))
    .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
  const keys = things.list.filter((t) => t.kind === "keys" && past(t));
  const all = [...money, ...cards, ...(seat === "You" ? keys : [])];
  return {
    stacks: money.reduce((sum, t) => sum + stacksWorth(t), 0),
    dollars: money.reduce((sum, t) => sum + dollarsWorth(t), 0),
    money: money.map((t) => t.id),
    cards: cards.map((t) => ({ id: t.id, place: Number(t.data.slot), faceUp: t.data.faceUp === true })),
    faceDown: cards.filter((t) => t.data.faceUp !== true).map((t) => Number(t.data.slot)),
    faceUp: cards.filter((t) => t.data.faceUp === true).map((t) => Number(t.data.slot)),
    keys: seat === "You" && keys.length > 0,
    settled: all.every((t) => t.asleep),
  };
};

// ---- what a hand can grab near a point ----
export interface Grabbable {
  /** A thing's id, or FAN_ID for the player's row of cards (they pick up as one fan). */
  id: string;
  distance: number;
  grip: string;
}
const reachTo = (t: Thing, point: Vec3): number => {
  const kind = kindOf(t.kind);
  const dx = point[0] - t.p[0];
  const dz = point[2] - t.p[2];
  let flatFar: number;
  if (isFlat(t) && kind.shape === "box" && (t.where === "table" || t.where === "floor")) {
    // A sheet lying down is its own rectangle, turned as it lies: a wide card does not reach over its neighbour.
    const yaw = yawOf(t.q);
    const lx = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    const lz = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    flatFar = hyp2(Math.max(0, Math.abs(lx) - kind.size[0] / 2), Math.max(0, Math.abs(lz) - kind.size[2] / 2));
  } else flatFar = Math.max(0, hyp2(dx, dz) - Math.max(radiusOf(t), isFlat(t) ? kind.size[0] / 2 : 0));
  const tall = Math.max(0, Math.abs(point[1] - t.p[1]) - halfOf(t));
  return hyp2(flatFar, tall);
};
// A receipt is history, not a permanent lock. Only the matching take
// owns the stack: not a later refund, a new move or a returned pile.
export const collectedCash = (t: Readonly<Thing>): boolean => {
  const d = t.data;
  return t.kind === "stack" && typeof d.owedTick === "number" && d.mvFirst === d.owedTick &&
    d.mvKind === d.owedKind && ((d.mvKind === "purchase" && d.spot === "gone") ||
      (d.mvKind === "fine" && typeof d.fineGripThrough === "number" && t.owner === d.mvSeat && isMans(t)));
};
/** Fresh grips cannot take money during collection or the last stacks a price or fine needs. */
export const cashNotForAHand = (things: Readonly<ThingsSlice>, t: Readonly<Thing>): boolean => collectedCash(t) || owedCash(things, t);
/** Keep visible piles in the aim ranking so a press cannot pass through them. */
export const reservedForDealer = (things: Readonly<ThingsSlice>, t: Thing): boolean => dealersPile(t) || cashNotForAHand(things, t);
/** Everything a hand at `point` could take, nearest first; of things equally near, the one on top. */
export const grabbable = (things: ThingsSlice, point: Vec3, radius: number = HAND.grabRadiusM): Grabbable[] => {
  const out: (Grabbable & { y: number; reserved: boolean })[] = [];
  for (const t of things.list) {
    const inPlayersFan = isCard(t) && spotOf(t) === "fan" && t.data.seat === "You";
    if (!inPlayersFan && !(isFree(t) || (t.data.path && t.where === "air"))) continue;
    // A thing Sal is taking off the table is his from the touch (takeoff.ts; B930, 2): no hand takes it.
    if (typeof t.data.takeSince === "number") continue;
    // A broken glass or bottle is no thing to take (things.ts, breakOn; B8053).
    if (t.data.broken === true) continue;
    // A roll the game has broken is the dealer's from that tick (money.ts, isBrokenRoll; B8733).
    if (isBrokenRoll(t) || collectedCash(t)) continue;
    const distance = reachTo(t, point);
    if (distance > radius) continue;
    // His row, lying or on its way down from his hand to lie (B1271, 2), is taken as one fan. A card dealt to it, still flying, is not.
    const row = isCard(t) && spotOf(t) === "row" && t.data.seat === "You" && (!t.data.path || typeof t.data.homeN === "number");
    const id = row ? FAN_ID : t.id;
    if (out.some((g) => g.id === id)) continue;
    out.push({ id, distance, grip: row ? "card fan" : kindOf(t.kind).grip, y: t.p[1], reserved: reservedForDealer(things, t) });
  }
  out.sort((a, b) => a.distance - b.distance || b.y - a.y || (a.id < b.id ? -1 : 1));
  // Removing a reserved stack before sorting could give a press on it to a lighter beside it.
  if (out[0]?.reserved) return [];
  return out.filter(g => !g.reserved).map(({ id, distance, grip }) => ({ id, distance, grip }));
};
export const grabNear = (things: ThingsSlice, point: Vec3, radius: number = HAND.grabRadiusM): string | null => grabbable(things, point, radius)[0]?.id ?? null;

// ---- a man's own thing ----
const MEN_NAMES: ReadonlySet<string> = new Set(["Sal", "Vince", "Donnie"]);
/** Is the thing a man's own: his glass, his cards, his chips (its `owner` is his name)? */
export const isMans = (t: Readonly<Thing> | undefined | null): boolean => !!t && typeof t.owner === "string" && MEN_NAMES.has(t.owner);
const SHEET = kindOf("card").size;
/**
 * How far a point is from a card that lies in `pose` (its own x across it, its own y through it, its own z
 * along it): `flat`, off its rectangle in its own plane (0: the point is over the card); `all`, from the card.
 */
const sheetFar = (pose: Readonly<Pose>, at: Readonly<Vec3>): { flat: number; all: number } => {
  const q = pose.q;
  const l = qTurn([-q[0], -q[1], -q[2], q[3]], [at[0] - pose.p[0], at[1] - pose.p[1], at[2] - pose.p[2]]);
  const flat = hyp2(Math.max(0, Math.abs(l[0]) - SHEET[0] / 2), Math.max(0, Math.abs(l[2]) - SHEET[2] / 2));
  return { flat, all: hyp2(flat, Math.max(0, Math.abs(l[1]) - SHEET[1] / 2)) };
};
/** How far a point is from a thing as a closing hand measures it (the thing's own solid; 0: the point is in it). */
export const reachOf = (t: Thing, point: Vec3): number => reachTo(t, point);
/**
 * THE PLAYER'S HAND CLOSES ON A MAN'S OWN THING (the lead's B2817 (4), Dec 7, 2026: "A row in
 * world.things.happened when the player's hand closes on a man's own thing (his glass, his cards, his chips),
 * naming the man and the thing."; B2860 (5): the hands refuse the hold, "and the closing is still told").
 * Called on the tick a hand closes from open (peanut.ts keeps that tick). One row of what "grabbed" at the
 * most: `id` the thing, `on` the man, `at` the thing's place, `speed` 0. The thing is not moved, taken or
 * woken here: it stays his.
 * Which thing: what the hand holds on that tick, if the hands gave it a man's thing; else, for a hand that
 * holds nothing, the man's thing nearest the grip point within `HAND.grabRadiusM` (of two as near, the
 * higher), unless something the hand could take that is no man's is nearer still. A card of a man's fan that
 * `aim` has a lie for is measured as the sheet it is drawn as (below: the card under the palm).
 * A CARD OF A MAN'S FAN (the lead's B8264, B8286, B8309, Dec 16, 2026) is measured where it is drawn, which
 * `aim` says (fanhold.ts, `fanAimOf`: a pure reading of his row of world.men), and the row's `at` is that
 * place: the point the hand closed at. Its own place in the world, the seat's fixed hold, then counts for
 * nothing. Where `aim` has no place for it, its own place stands.
 * A GLASS A MAN CARRIES (the lead's B8355 and B8358) the same: while he drinks it is measured in his hand
 * (glasshold.ts, `glassAimOf`), and a closing on the felt where it stood names nothing.
 */
export const sayGrabbed = (things: ThingsSlice, hand: Readonly<HandState>, aim: FanAim | null = null, tick?: number,
  fineAt?: (t: Thing) => (Pose & { hidden: boolean }) | null, close?: { side: HandSide; input: HandInput }): void => {
  let his: Thing | null = null;
  let hisAt: Vec3 | null = null;
  if (hand.holds !== null) {
    const held = thingById(things, hand.holds);
    if (held && isMans(held)) his = held;
  } else {
    const at = gripPointOf(hand.wrist);
    if (!Number.isFinite(at[0]) || !Number.isFinite(at[1]) || !Number.isFinite(at[2])) return;
    let best = Infinity;
    let bestIsFine = false;
    // THE CARD UNDER THE PALM (the lead's B8372, Dec 16, 2026: "give the card actually visible under the
    // player's palm the grab unless a closer visible object is physically blocking it"). A card of a man's fan
    // is the sheet it is drawn as, turned as it is drawn (`aim.pose`), not a post about its middle: a hand on
    // its corner is on it. Of the cards the point is over, the one in front as the hand comes (its sheet the
    // nearest the wrist: the others are behind it); with the point over none, the nearest sheet.
    let sheet: Thing | null = null;
    let sheetAt: Vec3 | null = null;
    let sheetD = Infinity;
    let sheetOver = false;
    let sheetKey = Infinity;
    for (const t of things.list) {
      if (!t || t.where === "away" || t.heldBy !== null || !isMans(t)) continue;
      const lies = aim && aim.pose ? aim.pose(t) : null;
      if (lies) {
        const f = sheetFar(lies, at);
        if (f.all > HAND.grabRadiusM) continue;
        const over = f.flat <= 1e-9;
        const up = qTurn(lies.q, [0, 1, 0]);
        const w = hand.wrist.p;
        const key = over ? Math.abs(up[0] * (w[0] - lies.p[0]) + up[1] * (w[1] - lies.p[1]) + up[2] * (w[2] - lies.p[2])) : f.all;
        if ((sheetOver && !over) || (sheetOver === over && key >= sheetKey)) continue;
        sheet = t;
        sheetAt = lies.p;
        sheetD = f.all;
        sheetOver = over;
        sheetKey = key;
        continue;
      }
      // A card of a man's fan is where his body holds it on this tick, or face down in his row (fanhold.ts), and
      // not at its own place in the world, which no one sees. The card is not moved. With no place said for it
      // (no `aim`, no man, no port of his): its own place, as before.
      const fine = fineAt?.(t);
      if (fine?.hidden) continue;
      const drawn = fine?.p ?? aim?.(t) ?? null;
      const d = reachTo(fine ? { ...t, p: fine.p, q: fine.q } : drawn ? { ...t, p: drawn } : t, at);
      if (d > HAND.grabRadiusM || d > best) continue;
      // If a riding fine ties, compare the heights at the same places we measured.
      if (d === best && his !== null && (fine || bestIsFine
        ? (drawn ?? t.p)[1] <= (hisAt ?? his.p)[1]
        : t.p[1] <= his.p[1])) continue;
      bestIsFine = !!fine;
      hisAt = drawn;
      best = d;
      his = t;
    }
    // Another thing of a man's has the closing only where it is nearer the point than the card is.
    if (sheet && sheetD <= best) {
      his = sheet;
      hisAt = sheetAt;
      best = sheetD;
    }
    if (!his) return;
    for (const g of grabbable(things, at)) {
      if (g.id !== FAN_ID && isMans(thingById(things, g.id))) continue;
      if (g.distance >= best) break;
      // A nearer stand-in is normally decisive. A settled pinch with its index actually
      // inside the protected paper can pass a side-only wrap that the palm cannot take.
      // Keep checking: a second nearer object can still veto this same close.
      if (!close || hisAt || his.where !== "table" || his.data.path || !isFlat(his) ||
          !(isMoney(his) || his.kind === "bill")) return;
      const t = thingById(things, g.id);
      if (!t || t.where !== "table" || t.data.tip || t.data.path) return;
      const index = indexClearOfWrap(close.side, hand.wrist, close.input, {
        id: t.id, kind: t.kind, p: t.p, q: t.q, where: t.where,
        flat: isFlat(t), radius: radiusOf(t), halfHeight: halfOf(t),
      });
      if (!index || reachTo(his, index) !== 0) return;
    }
    // The fingers closed on the player's money just as the fine changed
    // hands. That is not a new grab of the collector's money. Check the
    // winner, not the search list: do not blame a neighbouring stack.
    // The last receipt survives this tick; a later close counts normally.
    if (tick !== undefined && his.kind === "stack" && his.data.owedTick === tick) {
      const { id, owner, data } = his;
      if (things.owedTakes?.some(r => r.tick === tick && r.kind === "fine" && r.to === owner &&
          r.n === data.owedRow && r.things.includes(id))) return;
    }
  }
  if (!his) return;
  const touched = hisAt ?? his.p;
  things.happened.push({ what: "grabbed", id: his.id, at: [touched[0], touched[1], touched[2]], speed: 0, on: his.owner as string });
};

// ---- hold, carry, let go ----
const playersFan = (things: ThingsSlice) => cardsOf(things).filter((t) => t.data.seat === "You" && spotOf(t) === "fan");

/** A hand takes a thing. The row of cards (FAN_ID) comes up as one fan; a card of the fan held by the other hand is pinched out. */
export const hold = (things: ThingsSlice, id: string, side: HandSide, grip: Pose): boolean => {
  if (id === FAN_ID) {
    for (const t of cardsOf(things)) {
      if (t.data.seat !== "You" || spotOf(t) !== "row") continue;
      // A card of his row still on its way down from his hand comes up again from where it is.
      if (typeof t.data.homeN === "number") {
        dropHomeWay(t);
        t.data.path = false;
      }
      if (!t.data.path) t.data.spot = "fan";
    }
    return poseFan(things, "You", grip, side).length > 0;
  }
  const t = thingById(things, id);
  if (!t || t.data.broken === true || t.where === "away" || t.where === "man" || typeof t.data.takeSince === "number" || isBrokenRoll(t) || reservedForDealer(things, t)) return false;
  if (isCard(t)) {
    if (spotOf(t) === "fan") pinchOut(things, id);
    else if (spotOf(t) === "row" || spotOf(t) === "flying") t.data.spot = "loose";
  }
  // Only a new lift from the floor replaces the original outline. Catching
  // the same thing again in mid-air must not move the reserved place.
  if (t.where === "floor" && typeof t.data.bought === "string") rememberFloorPickup(t, floorBoundsOf(t));
  if ("potExit" in t.data) delete t.data.potExit;
  t.heldBy = side;
  t.where = "hand";
  t.data.path = false;
  dropHomeWay(t);
  forgetLetGo(t);
  t.data.tip = false;
  if ("leftTable" in t.data) delete t.data.leftTable;
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  wake(t);
  carry(things, id, side, grip);
  return true;
};

/**
 * The hands' fan plate lies this far below the middles of its cards (the hands unit's own number, its
 * FAN_OUT_M in src/hands/table-port.ts and its fake table: kept here so that the hands can read it from the table).
 */
export const FAN_PLATE_BELOW_MIDDLES_M = 0.05;
/**
 * The hands unit says where a held thing is (world.hands.more.<side>.thing): the thing's own pose, as the
 * grip holds it. For the fan it gives a plate whose own y is the way the faces look and whose own -z runs
 * up the cards; a single card is such a plate at its own middle. This folder's hold of a fan (and of a card,
 * a fan of one) has z the way the faces look, y up the cards, and lies at the fan's pivot. The same thing,
 * turned and moved down the cards: exactly what src/hands/table-port.ts `tableGripOf` gives.
 */
export const heldPoseOf = (things: ThingsSlice, id: string, thing: Pose): Pose => {
  const down = id === FAN_ID ? FAN.pivotM - FAN_PLATE_BELOW_MIDDLES_M : thingById(things, id)?.kind === "card" ? FAN.pivotM : null;
  if (down === null) return thing;
  const d = qTurn(thing.q, [0, 0, down]);
  return { p: [thing.p[0] + d[0], thing.p[1] + d[1], thing.p[2] + d[2]], q: qMul(thing.q, qAxis([1, 0, 0], -Math.PI / 2)) };
};

/**
 * What a hand holds goes where the hand is. `handStepM`: how far the hand itself went on this tick, when the
 * caller knows it (the table's step); under HELD_AT_AXIS.stillStepM a hand at a man's seat's axis leaves the
 * thing on the side of his post it is on (things.ts, HELD_AT_AXIS).
 */
export const carry = (things: ThingsSlice, id: string, side: HandSide, grip: Pose, heads?: HeadsSaid, handStepM?: number) => {
  const safeGrip: Pose = { p: grip.p, q: qUnit(grip.q) };
  if (id === FAN_ID) return void poseFan(things, "You", safeGrip, side, heads);
  const t = thingById(things, id);
  if (!t || t.heldBy !== side) return;
  // A single card is held as a fan of one: its face to the holder. Everything else turns with the hand.
  const pose = isCard(t) ? fanCardPose(safeGrip, 0, 1) : safeGrip;
  // A tall thing held leaning is as wide as it is tall for this: nothing held is ever in a solid.
  const half = kindOf(t.kind).tips ? Math.max(kindOf(t.kind).size[0], kindOf(t.kind).size[1]) / 2 : halfOf(t);
  // A roll is a cylinder along its local x axis. Its projection on
  // the vertical is the sum of its axial and radial contributions;
  // the long end is not the height of a roll lying on the felt.
  let groundHalf = half;
  if (t.kind === "roll") {
    const u = qTurn(pose.q, [1, 0, 0]);
    const { size } = kindOf(t.kind);
    groundHalf = (size[0] * Math.abs(u[1]) + size[1] * hyp2(u[0], u[2])) / 2;
  }
  // With the men's drawn heads handed on by the step, a man is his head over his shoulders (things.ts, keepOut).
  const out = keepOut(pose.p, half, radiusOf(t), heads, handStepM !== undefined && handStepM < HELD_AT_AXIS.stillStepM ? t.p : undefined, groundHalf);
  // The hand through his head's middle: the thing goes round his head to the far side, not there in one tick.
  // (`roundX`, `roundZ`: where it was put on its way round, on the tick before; `roundHx`, `roundHy`, `roundHz`:
  // where the hand had it then. They hold only while it is still there.)
  const d = t.data;
  const lagging = d.roundX === t.p[0] && d.roundZ === t.p[2];
  const ran = lagging ? HELD_ROUND.gain * hyp3(pose.p[0] - Number(d.roundHx), pose.p[1] - Number(d.roundHy), pose.p[2] - Number(d.roundHz)) : 0;
  const went = heads ? heldRound(heads, t.p, out, half, radiusOf(t), lagging, ran > HELD_ROUND.stepM ? ran : HELD_ROUND.stepM, null, pose.p, lagging ? Number(d.roundSide ?? 0) : 0) : 0;
  if (went !== 0) {
    d.roundSide = went === 2 ? 1 : went === 3 ? -1 : 0;
    d.roundX = out[0];
    d.roundZ = out[2];
    d.roundHx = pose.p[0];
    d.roundHy = pose.p[1];
    d.roundHz = pose.p[2];
  } else if ("roundX" in d) {
    delete d.roundX;
    delete d.roundSide;
    delete d.roundZ;
    delete d.roundHx;
    delete d.roundHy;
    delete d.roundHz;
  }
  t.p = out;
  t.q = qUnit(pose.q);
};

/** Gentler than this over the table, the fan is laid down as a row; faster, or over the floor, the cards fly. */
const LAY_DOWN_SPEED = 1.5;
/** The player's own row is found again when the fan is let go this near it. */
const OWN_ROW_NEAR_M = 0.15;

const dropFree = (t: Thing, v: Vec3, w: Vec3) => {
  const kind = kindOf(t.kind);
  // A tall thing let go on its side stays on its side.
  if (kind.tips && qTurn(t.q, [0, 1, 0])[1] < 0.5) t.data.tip = true;
  letFly(t, v, w);
};

/** A thing is at its own place, and a place asked is a thing's own place, to within this (a tenth of a millimetre). */
export const OWN_PLACE_M = 0.0001;
/** For the five let-go things (the lead's B1658 (1), Dec 6, 2026): "a place asked within 1 mm of home is home." */
export const HOME_ASKED_M = 0.001;
/** The ranking card finds its own place again when it is let go this near it (as the fan finds its row, OWN_ROW_NEAR_M). */
export const RANKING_PLACE_NEAR_M = 0.15;
/**
 * The ranking card's place, when the card let go gently over (x, z) is laid there by layRankingHome: (x, z)
 * and the place on the felt, nearer than RANKING_PLACE_NEAR_M, and nothing standing or lying in the place.
 * Else null. Read by layRankingHome and by freePlaceNear, so that the call answers where release lays it.
 */
const rankingHomeFrom = (things: ThingsSlice, t: Thing, x: number, z: number): NonNullable<ReturnType<typeof homeOf>> | null => {
  if (t.kind !== "ranking_card") return null;
  const home = homeOf(things, t);
  if (!home || groundAt(x, z).name !== "felt" || groundAt(home.at[0], home.at[1]).name !== "felt") return null;
  if (!(hyp2(x - home.at[0], z - home.at[1]) < RANKING_PLACE_NEAR_M)) return null;
  const outline = shapeAt(kindOf(t.kind), home.at[0], home.at[1], yawOf(home.q));
  for (const g of things.list) {
    if (!g || g === t || g.where !== "table" || g.heldBy !== null) continue;
    if (Math.abs(g.p[0] - home.at[0]) > 0.5 || Math.abs(g.p[2] - home.at[1]) > 0.5) continue;
    if (gapBetween(outline, footprintOf(g)) < REST_CLEAR_M) return null;
  }
  return home;
};
/**
 * The ranking card put down near its place lies at its place, turned as it lay there (the lead's B1235, 1,
 * Dec 5, 2026: "The place stays (0, 0.170, yaw 90)"). Before, it lay where the hand left it and turned as
 * the hand held it (its top edge away from the player), which at its place runs into the house card and
 * beside it lies under the ashtray's rim. The rule is the fan's: let go gentler than LAY_DOWN_SPEED over the
 * felt and nearer its place than RANKING_PLACE_NEAR_M, it is laid there. Not when a thing stands or lies in
 * the place (nearer the card's outline there than REST_CLEAR_M): then it falls where the hand left it and
 * slides off what it lies over (things.ts, slipOffCard). True when it was laid.
 */
const layRankingHome = (things: ThingsSlice, t: Thing, v: Vec3): boolean => {
  if (hyp3(v[0], v[1], v[2]) >= LAY_DOWN_SPEED) return false;
  const home = rankingHomeFrom(things, t, t.p[0], t.p[2]);
  if (!home) return false;
  // Not on that tick (the lead's B1271, 2: "a thing the player lets go does not jump"): it goes there over the
  // ticks of its way home (cards.ts, startHomeWay) and is laid there at the way's end.
  startHomeWay(things, t, home.at, home.q);
  return true;
};

/** Where the cards of the fan let go gently with their middle at `mid` are laid: his own row's places near them, else a row about `mid` (release). */
const fanPlaces = (cards: readonly Thing[], mid: Flat): Flat[] => {
  const own = ROWS.You;
  const ownRow = hyp2(mid[0] - own.at[0], mid[1] - own.at[1]) < OWN_ROW_NEAR_M;
  const step = hyp2(own.step[0], own.step[1]);
  return cards.map((t, i): Flat => {
    const at: Flat = ownRow ? rowPlace("You", Number(t.data.slot)) : [mid[0] + (i - (cards.length - 1) / 2) * step, mid[1]];
    const far = hyp2(at[0], at[1]);
    const most = TABLE.feltRadius - kindOf("card").size[2] / 2;
    const keep = far > most ? most / far : 1;
    return [at[0] * keep, at[1] * keep];
  });
};

/**
 * FOR THE HAND THAT LAYS A THING DOWN (the lead's B1545, 3): where the thing `id`, asked for the place `at`
 * (x, z on the table), is to be laid so that no standing thing moves and the laid thing stays: `at` itself
 * when it is free, else the nearest free place beside what stands there (letgo.ts, freeBesideStanding:
 * LAY_CLEAR_M, 5 mm, clear of every standing thing and of the two cards of words, wholly on the felt; an asked
 * place not wholly on the felt is not free, B1606, 3). The fan's row (fanRowOutline) with 5 mm about it is
 * kept free of every thing but the fan (B1603, 4: "The row is kept free instead"). FAN_ID stands for the
 * player's cards as one: `at` is the row's middle, the cards are counted where release lays them, and an
 * answer that is not `at` says the row asked for is not free. (No place is offered within FAN_ROW_EDGE_M of
 * the ring about his own row where release changes from his row's places to a row about the middle.)
 * The thing is counted lying, or standing, turned about the upright axis as it is now. One thing is not: the
 * ranking card asked nearer its own place than RANKING_PLACE_NEAR_M is answered its place, where release
 * lays it turned as it lay there (rankingHomeFrom), when that place is free.
 * Nothing is remembered and nothing is moved by this. null: no such thing, or no free place on the felt.
 *
 * `roomM`, FOR A THING THAT WILL BE SENT (the lead's B1711 (1) and (2), Dec 6, 2026: "A thing that will be SENT
 * is given a place with room about it; a place under 6 mm long on the stroke's line is no place to send to";
 * "the margin as you named it, one argument in metres added to each clearance the call reads, 0 by default so
 * that every call of today answers as today"). Over 0, the answer is a place where the thing stays and stays
 * at every place within `roomM` of it too: each clearance read is that much greater (the 5 mm, the let-go's
 * LANDING.clearM, the felt's edge, the way past the player's line for the roll and the keys), a stack or a
 * pile bars the place as a standing thing does (letgo.ts, freeBesideStanding), and no place is answered for
 * being the thing's own home or the ranking card's place (there the thing stays, but not beside it). The
 * ranking card is answered no place within `roomM` of where release would lay it at its own place.
 *
 * WHAT IT COSTS (the lead's B1735 (2) and B1747 (5), Dec 6, 2026: one call for the keys cost 479 ms with a
 * margin, against the hands' stroke's 2.0 ms). The rings are read as they were, point by point in the same
 * order, so the answer is the same; but each bar of one thing now says how far about a barred place no place
 * is free (letgo.ts, freeBesideStanding), and the points within that are not read. `tally`, when given, counts
 * the rings gone out over and the places read on them.
 */
const FAN_ROW_EDGE_M = 0.005;
/**
 * The fan's row seen from above (the lead's B1603, 4: "The row is kept free instead"): the one rectangle about
 * the player's five card places, the cards lying as release lays them.
 */
export const fanRowOutline = (): Flat[] => {
  const own = ROWS.You;
  const len = hyp2(own.step[0], own.step[1]);
  const u: Flat = [own.step[0] / len, own.step[1] / len];
  const v: Flat = [-u[1], u[0]];
  const card: Thing = { id: "", kind: "card", p: [0, TABLE.feltY, 0], q: qLying(own.yaw), v: [0, 0, 0], w: [0, 0, 0], where: "table", heldBy: null, asleep: true, data: {} } as Thing;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (let slot = 0; slot < 5; slot++) {
    const at = rowPlace("You", slot);
    for (const p of footprintOf({ ...card, p: [at[0], TABLE.feltY, at[1]] })) {
      const a = p[0] * u[0] + p[1] * u[1];
      const b = p[0] * v[0] + p[1] * v[1];
      u0 = Math.min(u0, a); u1 = Math.max(u1, a); v0 = Math.min(v0, b); v1 = Math.max(v1, b);
    }
  }
  // The four corners are written out, not made by `.map`: the engine gives the list `.map` makes one kind
  // while fanRowOutline runs slow and another once it has made fanRowOutline fast, and at that change it threw
  // away the fast code of standingFor, which reads this list ("wrong map" where standingFor reads
  // `poly.reduce`, in the middle of a pass of calls made after the set-up; MEASURED by V8's trace, Dec 7, 2026;
  // tests/table.steady-alloc, the twenty-first row). The numbers are the same, to the last bit.
  return [
    [u0 * u[0] + v0 * v[0], u0 * u[1] + v0 * v[1]],
    [u1 * u[0] + v0 * v[0], u1 * u[1] + v0 * v[1]],
    [u1 * u[0] + v1 * v[0], u1 * u[1] + v1 * v[1]],
    [u0 * u[0] + v1 * v[0], u0 * u[1] + v1 * v[1]],
  ];
};
/**
 * ONE FUNCTION GIVES BOTH ANSWERS (the lead's B2061, Dec 6, 2026: "one function gives both answers ... By
 * B1951 (4) the let-go's answer is the right one by a man's money: freePlaceNear takes the same keep-out").
 * The place the hand is told (freePlaceNear, no margin) and the place the let-go takes for a named place
 * (letGoPlace, releaseTo) were two readings: the let-go's read a lying thing (a stack, a playing card)
 * against the piles of every man but its own (B1951 (4): "a stack named among a man's money does not come
 * down inside a pile; the let-go's answer counts the men's piles as taken"), the hand's did not. So the hand
 * was told a place among a man's money and the let-go took the thing somewhere else. MEASURED before this
 * (tests/table.sameplace on cc92b9c3): a stack, 2,335 of 8,405 places of a 10 mm grid on the felt told one
 * place and taken to another, the farthest 203.0 mm apart; the keys 0 of 8,405. The finding is the hands'
 * builder's: asked (-0.4, 0.07), told that place, taken to (-0.2440, 0.0730), 156.0 mm away.
 * Now both are the let-go's reading. Its own man's piles are not read, nor the pot for money: a stack is
 * laid on his own money and into the pot as before.
 */
export const freePlaceNear = (things: ThingsSlice, id: string, at: readonly [number, number], roomM = 0, tally?: { rings: number; read: number }): [number, number] | null =>
  placeNear(things, id, at, roomM, tally);
/** The place the let-go takes for a named place (releaseTo): freePlaceNear's answer with no margin, by name. */
export const letGoPlace = (things: ThingsSlice, id: string, at: readonly [number, number]): [number, number] | null => freePlaceNear(things, id, at);
/**
 * One thing as the search of a free place reads it laid (letgo.ts, freeBesideStanding, `laidAt`): a copy of
 * `t` turned `q` with `data`, written at each place the search asks (`fixed` false), or lying at (x, z) and
 * read only at the asked place (`fixed` true: the ranking card at its own place).
 *
 * The two were two functions written at two places of placeNear. The engine makes `lack` fast for the one it
 * has met, and throws that fast code away the first time the other is handed in (MEASURED, Dec 7, 2026, V8's
 * own trace on the set-up: "wrong feedback cell" in lack); where that came late in the set-up, lack was slow
 * when the set-up ended and made a number at every sum until the engine had made it fast again (the
 * seventeenth row of tests/table.steady-alloc read 0.62 to 1.02 MB against 0.28 in about 1 read of 10).
 * The two copies were two object makings as well, and the engine held them for two kinds of thing: the same
 * throw-away, "wrong map" where lack reads the laid thing's kind (MEASURED, 2 of 45 reads). Written once here,
 * the one-thing asks hand in one function and one copy of one making. The fan's own (placeNear, below) stays
 * apart: its cards lie at his row's places wherever the middle is asked.
 */
const laidOne = (t: Thing, x: number, z: number, q: Thing["q"], data: Thing["data"], fixed: boolean): ((mid: Flat, asked: boolean) => Thing[] | null) => {
  const there: Thing = { ...t, p: [x, t.p[1], z], q, data };
  const list: Thing[] = [there];
  const laid = (mid: Flat, asked: boolean): Thing[] | null => {
    if (fixed) return asked ? list : null;
    there.p[0] = mid[0];
    there.p[2] = mid[1];
    return list;
  };
  return laid;
};

/**
 * Test exact centres for a carried, upright prop during one release. Prepare
 * the neighbours and copied prop once. No ring search, home substitution,
 * or move of a live thing: only the hand knows which centres it can reach.
 * The chosen centre is still confirmed by the ordinary nearest-place call.
 */
export const standingLayTest = (things: ThingsSlice, id: string): ((x: number, z: number) => boolean) | null => {
  const t = thingById(things, id);
  if (!t || isFlat(t) || isMoney(t) || id === FAN_ID) return null;
  const only = new Set([t.id]);
  const keptFree = [fanRowOutline()];
  const ready = standingFor(things.list, only, keptFree, 0, true);
  const laid = laidOne(t, 0, 0, qLying(yawOf(t.q)), { ...t.data, tip: false }, false);
  const short = isLetGoThing(t) ? letGoShortAt(things.list, t, 0, ready) : undefined;
  const opts = { keptFree, ready, short, one: true, askedOnly: true };
  const at: Flat = [0, 0];
  return (x, z) => {
    at[0] = x;
    at[1] = z;
    return freeBesideStanding(things.list, only, laid, at, opts) !== null;
  };
};

/**
 * HIS CARD ASKED PAST THE LINE IS ANSWERED A PLACE PAST THE LINE (Dec 15, 2026; the lead's B1461, 3:
 * "what stands past the line is the game's own count", there of the ranking card: the table's placing must
 * not change it). A card is barred from the pot's money (B1972, 3), and since the pot's pieces lie out of one
 * another (B8025, 4 i) they take most of the ring. MEASURED (tests/hands.playthrough, hand 3, the draw): his
 * three cards asked at (-0.07, 0.085), (-0.025, 0.085) and (0.02, 0.085), past the line, were answered
 * (-0.153, 0.061), (-0.153, 0.059) and (0.142, 0.085), 165 mm out and so not past it; the draw was never
 * read ("was not accepted after 6 tries"). So for a card asked past the line a place short of it is barred,
 * and the bar says how far about it every place is short of the line too. The line as the game counts it
 * (money.ts, isPastLineOf, the player's): inside the ring, or on the far half of the felt.
 * B11380: the reverse matters too. The free place is the nearest one on the requested side. A held
 * queen left over Vince's roll at (-0.2655, 0.008) previously came to rest at (-0.2834, -0.0741),
 * exchanging it without a throw. The mouse asks here before opening, even with no named stroke.
 * Do not change where the game reads a discard or fold, or the motion of a thrown card.
 */
const keepsPastOf = (at: readonly [number, number]): ((laid: Thing) => number) | undefined => {
  if (!isPastLineOf("You", [at[0], at[1]])) return undefined;
  const f = SEATS.You.facing;
  return (laid) => {
    const out = hyp2(laid.p[0], laid.p[2]) - LINE.radius;
    const near = -f[0] * laid.p[0] - f[1] * laid.p[2];
    return out >= 0 && near >= 0 ? Math.max(SHORT_UNREAD, Math.min(out, near)) : 0;
  };
};
/**
 * HIS MONEY ASKED SHORT OF HIS LINE IS ANSWERED A PLACE SHORT OF IT (the lead's B11369, Dec 18, 2026: "Aim for
 * nearest legal same-side place for a gentle requested set-down on our side rather than suppressing bets,
 * teleporting or zeroing motion. ... The line and 1.2s rule do not change."). The other way of keepsPastOf,
 * above, for his stacks. MEASURED before this on 96755be839 (tests/table.money-sameside-live.test.ts: the real
 * engine, table and mouse, seeds 2, 5 and 9, his open turn before the draw, the bound's flag off and on): he
 * takes a stack from his pile, the pointer goes to Vince's roll at (-0.2655, 0.0080), short of his line, and the
 * button comes up: the answer here was (-0.3025, -0.0514), 70.0 mm off and past his line (the far half of the
 * felt); the stack came to rest there, the move reader told push_stacks 1 after game.commitSeconds and the game
 * said bet (seeds 2 and 9) or call (seed 5), 1 stack, 10 dollars, the stack the pot's. Out of turn the game
 * refused it and the table took the stack back to his pile. So for a stack of his asked short of his line a place
 * past it is barred, and the bar says how far about it every place is past the line too: the answer is the
 * nearest free place on the side he asked. The line is the game's own (money.ts, isPastLineOf, the player's:
 * inside the ring, or on the far half of the felt), read at the thing's middle as the move reader reads it
 * (src/hands/table-port.ts, pastTheLine). A stack asked past his line is answered as before: his bet is his.
 * One function for every call and nothing made by it (tests/table.steady-alloc).
 */
const shortOfHisLine = (laid: Thing): number => {
  const f = SEATS.You.facing;
  const out = hyp2(laid.p[0], laid.p[2]) - LINE.radius;
  const near = -f[0] * laid.p[0] - f[1] * laid.p[2];
  return out >= 0 && near >= 0 ? 0 : Math.max(SHORT_UNREAD, -out, -near);
};
const keepsShortOf = (at: readonly [number, number]): ((laid: Thing) => number) | undefined => (isPastLineOf("You", [at[0], at[1]]) ? undefined : shortOfHisLine);
const placeNear = (things: ThingsSlice, id: string, at: readonly [number, number], roomM: number, tally: { rings: number; read: number } | undefined): [number, number] | null => {
  const room = Number.isFinite(roomM) && roomM > 0 ? roomM : 0;
  if (id === FAN_ID) {
    const held = playersFan(things);
    const cards = (held.length > 0 ? held : cardsOf(things).filter((t) => t.data.seat === "You" && spotOf(t) === "row")).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    if (cards.length === 0) return null;
    const lying = qLying(ROWS.You.yaw);
    const laid = (mid: Flat, asked: boolean): Thing[] | null => {
      if (!asked && Math.abs(hyp2(mid[0] - ROWS.You.at[0], mid[1] - ROWS.You.at[1]) - OWN_ROW_NEAR_M) < FAN_ROW_EDGE_M) return null;
      return fanPlaces(cards, mid).map((p, i): Thing => ({ ...cards[i]!, p: [p[0], TABLE.feltY, p[1]], q: lying }));
    };
    return freeBesideStanding(things.list, new Set(cards.map((t) => t.id)), laid, [at[0], at[1]], { roomM: room, tally });
  }
  const t = thingById(things, id);
  if (!t) return null;
  // The ranking card asked near its own place: release lays it AT its place, turned as it lay there, wherever
  // within RANKING_PLACE_NEAR_M the hand lets it go (layRankingHome). So its place is the answer, when the place
  // is free by this call's own reading too (5 mm clear, as it lies there, not as the hand holds it).
  // A thing's own home is free for itself (B1630, 5): a neighbour that stands at its own home counts the rest
  // gap against the thing's own place, not the 5 mm.
  const atItsHome = (g: Thing): boolean => {
    const h = homeOf(things, g);
    return !!h && hyp2(g.p[0] - h.at[0], g.p[2] - h.at[1]) <= OWN_PLACE_M;
  };
  const keptFree = [fanRowOutline()];
  const only = new Set([t.id]);
  // What the thing is read against, made once for every reading of this call (B1768, 2).
  // A thing that is not flat is read against the stacks and piles too (B1849, 2). Its own home is not: at its
  // home a thing stays (stepLetGoRest), and the keys' home lies nearer his own stacks than the rest gap.
  // A lying thing is read against the other men's piles (B1951, 4; B2061), and one that is
  // not money against the pot's money too (the lead's B1972, 3: a card named on the ante's stack came to rest
  // on it, 12 mm high). Money is not barred from the pot's money (B2029, 6: "stacks are not barred").
  const own = t.owner ?? (typeof t.data.seat === "string" ? t.data.seat : "You");
  const notMoney = !isMoney(t);
  const cardSide = own === "You" && isCard(t) ? keepsPastOf(at) ?? shortOfHisLine : undefined;
  // A card taken back from a refused draw mustn't hide another card he
  // might still want. Flat objects normally stack. Keep these outlines
  // clear only when laying one of his cards on his own side, so discards
  // can still stack beyond the line and the other cards stay where they are.
  if (cardSide === shortOfHisLine && t.data.seat === "You") {
    for (const g of things.list) {
      if (g.id !== t.id && isCard(g) && g.data.seat === "You" && spotOf(g) === "loose" &&
          g.heldBy === null && g.where === "table") keptFree.push(footprintOf(g));
    }
  }
  // HIS OWN PILES TOO, FOR WHAT IS NOT MONEY (Dec 15, 2026). His own piles were read by no lying thing, so that
  // a stack is laid on his own money; a card of his was then answered a place IN his own pile. MEASURED
  // (tests/table.namedplace, seeds 2, 5, 9, 1987, his piles where layout.ts has them since Dec 15): his card
  // named (-0.3228, 0.0901) was answered (-0.2779, 0.2057) and came to lie on the felt there with its outline
  // in that of stack.You.12, whose top is 42 mm up. Money is laid on his own money as before.
  const menPile = (g: Thing): boolean => (g.owner !== null && (notMoney || g.owner !== own) && g.data.spot === "pile") || (notMoney && isMoney(g) && moneySpotOf(g) === "pot");
  const ready = standingFor(things.list, only, keptFree, room, isFlat(t) ? menPile : true);
  let homeReady: typeof ready | null = isFlat(t) ? ready : null;
  const readyAtHome = (): typeof ready => (homeReady ??= standingFor(things.list, only, keptFree, room));
  const rankingHome = room > 0 ? null : rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {
    const atHome = freeBesideStanding(things.list, only, laidOne(t, rankingHome.at[0], rankingHome.at[1], rankingHome.q, t.data, true), [rankingHome.at[0], rankingHome.at[1]], { keptFree, askedOnly: true, atItsHome, ready });
    if (atHome) return atHome;
  }
  const q = qLying(yawOf(t.q));
  // The thing as it would lie at a place: made once for this call and written at each place the search reads.
  // The search reads it at a place and drops it before it asks for the next (letgo.ts, freeBesideStanding,
  // `lack`), and nothing keeps it. It was made anew for every place: a list of one, a copy of the thing, a place
  // and a copy of its data (MEASURED, tests/table.steady-alloc, the sixteenth row: 3,440 calls in the pass,
  // 2.0 objects and 2.0 lists each).
  const laid = laidOne(t, 0, 0, q, { ...t.data, tip: false }, false);
  const home = homeOf(things, t);
  /** Its own home, when that is free for it (B1630, 5), else null. */
  const ownHome = (): Flat | null => (home ? freeBesideStanding(things.list, only, laid, [home.at[0], home.at[1]], { keptFree, askedOnly: true, atItsHome, ready: readyAtHome() }) : null);
  const farFromHome = home ? hyp2(at[0] - home.at[0], at[1] - home.at[1]) : Infinity;
  if (!isLetGoThing(t)) {
    if (room === 0 && farFromHome <= OWN_PLACE_M) {
      const atHome = ownHome();
      if (atHome) return atHome;
    }
    const short = cardSide ?? (own === "You" && !notMoney ? keepsShortOf(at) : undefined);
    return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, roomM: room, tally, one: true, ready, short });
  }
  // One of the five let-go things (B1658, 1): only a place where the let-go leaves it. Asked within 1 mm of
  // its home, its home. Else the asked place where it stays; else the nearer of its home (where a thing let
  // go that may not stay is sent) and the nearest place beside the asked one where it stays.
  if (room === 0 && farFromHome <= HOME_ASKED_M) {
    const atHome = ownHome();
    if (atHome) return atHome;
  }
  const leaves = letGoShortAt(things.list, t, room, ready);
  // The ranking card let go gently nearer its place than RANKING_PLACE_NEAR_M is laid at its place (layRankingHome): it stays nowhere else that near.
  // With room asked for: nor at a place with such a place within `room` of it (read at the place and at 8 points about it).
  const laidHomeFrom = (x: number, z: number): boolean => {
    if (rankingHomeFrom(things, t, x, z) !== null) return true;
    if (room === 0 || t.kind !== "ranking_card" || !home || hyp2(x - home.at[0], z - home.at[1]) >= RANKING_PLACE_NEAR_M + room) return false;
    for (let k = 0; k < 8; k++) if (rankingHomeFrom(things, t, x + room * Math.cos((k * Math.PI) / 4), z + room * Math.sin((k * Math.PI) / 4)) !== null) return true;
    return false;
  };
  // His roll and his car keys asked short of his line: no place past it (keepsShortOf, above; B11369). MEASURED
  // before this (the same test, rows 12 and 13): his roll asked (-0.2655, 0.0080) was answered (-0.1959, -0.0059),
  // read push_stacks 5 and the game said his bet; his keys were answered (-0.3205, -0.0555) and read stake_keys.
  const sameSide = (t.kind === "roll" || t.kind === "keys") && own === "You" ? keepsShortOf(at) : undefined;
  // Reject a whole arc on the wrong side before walking the nearby objects.
  const short = (g: Thing, outline: Flat[]): number => (sameSide ? sameSide(g) : 0) || leaves(g, outline) || (laidHomeFrom(g.p[0], g.p[2]) ? SHORT_UNREAD : 0);
  // With room asked for no home is read: the asked place and the rings are one reading.
  if (room > 0) return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, short, roomM: room, tally, one: true, ready });
  const asked = freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, askedOnly: true, short, roomM: room, tally, one: true, ready });
  if (asked) return asked;
  const atHome = ownHome();
  return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, short, withinM: atHome ? farFromHome : Infinity, roomM: room, tally, one: true, ready }) ?? atHome;
};

/**
 * A hand lets go, with the velocity it had. Nothing is put anywhere by this but where the hand left it, but
 * the fan laid gently over the felt (a row), the ranking card let go gently near its place (layRankingHome),
 * and the five things of letgo.ts (the roll, the keys, the two cards of words, the player's own glass).
 */
/**
 * The table's let-go takes a place the hand names (the lead's B1908 (2), way (a), and B1909 (5), Dec 6, 2026).
 * Read by src/hands/table-port.ts: while this is true a hand may name the place of the thing it lets go, as
 * `world.hands.more[side].sentTo = { id, at: [x, z], tick }` on the tick it lets go (index.ts reads it there).
 */
export const LET_GO_TAKES_PLACE = true;
/**
 * A hand lets the thing `id` go and names the place `at` it sends it to (B1908, 2). The place taken is the
 * one this file's own call answers for `at` (letGoPlace: freePlaceNear with no margin, the men's piles taken
 * for a lying thing): `at` itself where the thing may lie there, else the free place nearest it. The thing goes there on a computed way (letgo.ts, sendTo) and
 * is laid turned about the upright as the hand had it; a playing card face down, unless its face looked up
 * in the hand (the fan's rule of release). False, with nothing written, for the fan, for a thing in no hand,
 * for a place that is no number or has no free place near: the caller lets it go as ever (release).
 */
export const releaseTo = (things: ThingsSlice, id: string, at: readonly [number, number], heads?: HeadsSaid): boolean => {
  if (id === FAN_ID || !Array.isArray(at) || !Number.isFinite(at[0]) || !Number.isFinite(at[1])) return false;
  const t = thingById(things, id);
  if (!t || t.heldBy === null) return false;
  const place = letGoPlace(things, id, [at[0], at[1]]);
  if (!place) return false;
  const faceUp = t.kind !== "card" || qTurn(t.q, [0, 1, 0])[1] > 0.6;
  // (A die is laid on the face the hand had nearest down: dieface.ts.)
  const sent = sendTo(things, t, place, t.kind === "die" ? dieSnap(t.q) : qLying(yawOf(t.q), faceUp), heads);
  if (sent) forgetFloorPickup(t);
  return sent;
};

/**
 * A STACK LET FALL OVER A PLACE THAT IS NOT FREE (the lead's B4927 (2), Dec 9, 2026: "the let-fall takes the
 * nearest free place by the rule the put-down uses, with the dice among the things kept clear"). A stack is
 * not one of letgo.ts's five kinds, so a hand's let-go of it was a bare fall (dropFree) wherever it was held.
 * MEASURED before this (tests/table.letfall, "a stack the player lets fall onto a die"): the player's stack
 * held still with 5 mm of its end over a die came to rest after 9 ticks with its underside on the felt, in
 * the die's outline, the die not moved.
 * Now: a stack let go slower than LAY_DOWN_SPEED over the felt is asked the put-down's own place for where it
 * is (letGoPlace: every standing thing, the dice among them, and the other men's piles kept clear; its own
 * man's piles and the pot's money are not read, as there). Where that is the place it is over, it falls as
 * before, to the last bit. Where it is another place, the stack goes there as a put-down does (letgo.ts,
 * sendTo), turned about the upright as the hand had it. Thrown faster, over the floor, or with no free
 * place: the bare fall, as before. Only a stack: no other kind's fall is changed.
 *
 * NARROWED (the same day): asked of every let-fall, the put-down's rule (5 mm from every standing thing)
 * took seven standing rows' stacks away from where their hands let them go (MEASURED on the pot piles' trial, bec0ad45:
 * tests/table.cards 1, freeplace 2, moneydrop 2, rideover 2). The place is asked only where the stack, as it
 * would lie under where the hand has it, shares outline with a die that lies on the table.
 *
 * B11379: a second case is a quiet release onto the TOP of a stationary object, on the player's side.
 * The edge solver adds a sideways slip even at zero speed. In a tracked hand or controller this could
 * turn setting down ten dollars over Vince's roll, a glass or a beer into a bet. Use the same free
 * place as the mouse, before that kick. Keep real throws, direct side impacts and pile landings physical.
 */
const overStackObstacle = (things: ThingsSlice, t: Thing, speed: number): boolean => {
  const quiet = speed < SIM.railSlipSpeed && t.owner === "You" && !isPastLineOf("You", [t.p[0], t.p[2]]);
  const under = t.p[1] - halfOf(t);
  const own = footprintOf({ ...t, q: qLying(yawOf(t.q), true) });
  const list = things.list;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === t || g.where !== "table" || g.heldBy !== null) continue;
    if (g.kind !== "die" && (!quiet || !g.asleep || !isFree(g) || isFlat(g) || isBrokenRoll(g) ||
        g.data.broken === true || under < g.p[1] + halfOf(g) - SIM.eps)) continue;
    const theirs = keptOutlineOf(g).stand.poly;
    if (theirs.length > 0 && gapBetween(own, theirs) <= 0) return true;
  }
  return false;
};
/**
 * An obstacle can leave a stack's centre just off the edge of our pile with
 * nowhere to slide its whole outline clear. Only then try resting ON that pile.
 * Project onto the intersected stacks in their own axes, just inside the edge
 * so the ordinary support rule sees it. Never move the neighbours or search
 * a second set of rings. The remaining reads are shared with wholeFreeNear.
 */
const supportedObstacleLay = (things: ThingsSlice, t: Thing, place: Flat, yaw: number, read: number): Flat | null => {
  if (read >= MOST_PLACES_READ || t.owner !== "You" ||
      isPastLineOf("You", [t.p[0], t.p[2]]) || isPastLineOf("You", place)) return null;
  const [x, z] = place;
  const size = kindOf("stack").size;
  const candidates: { at: Flat; distanceSq: number }[] = [];
  read++;
  for (const hit of inItsLayer(things.list, t, x, z, yaw)) {
    if (hit.owner !== "You" || hit.data.spot !== "pile" || !hit.asleep) continue;
    const angle = yawOf(hit.q), c = Math.cos(angle), s = Math.sin(angle);
    const dx = x - hit.p[0], dz = z - hit.p[2];
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    const ex = Math.sign(lx) * Math.max(0, Math.abs(lx) - size[0] / 2 + SIM.eps);
    const ez = Math.sign(lz) * Math.max(0, Math.abs(lz) - size[2] / 2 + SIM.eps);
    const at: Flat = [x - ex * c - ez * s, z + ex * s - ez * c];
    candidates.push({ at, distanceSq: ex * ex + ez * ez });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => a.distanceSq - b.distanceSq);
  const only = new Set([t.id]);
  const keptFree = [fanRowOutline()];
  const ready = standingFor(things.list, only, keptFree, 0,
    (g) => g.owner !== null && g.owner !== "You" && g.data.spot === "pile");
  const laid = laidOne(t, x, z, qLying(yaw, true), { ...t.data, tip: false }, false);
  const opts = { keptFree, ready, short: shortOfHisLine, askedOnly: true, one: true };
  for (const { at } of candidates) {
    if (read >= MOST_PLACES_READ) break;
    read++;
    if (freeBesideStanding(things.list, only, laid, at, opts) &&
        !inItsLayer(things.list, t, at[0], at[1], yaw).length) return at;
  }
  return null;
};

const letFallToFreePlace = (things: ThingsSlice, t: Thing, v: Vec3, heads?: HeadsSaid): boolean => {
  if (t.kind !== "stack") return false;
  const speed = hyp3(v[0], v[1], v[2]);
  if (!(speed < LAY_DOWN_SPEED)) return false;
  if (groundAt(t.p[0], t.p[2]).name !== "felt") return false;
  if (!overStackObstacle(things, t, speed)) return false;
  const place = letGoPlace(things, t.id, [t.p[0], t.p[2]]);
  if (!place || hyp2(place[0] - t.p[0], place[1] - t.p[2]) <= OWN_PLACE_M) return false;
  // The put-down can lie on our money or the pot. A centre on bare felt, though,
  // does not support a corner in the stack next to it. Check the actual destination
  // in its own layer, just as for a direct fall (B11379, beer beside the die).
  const yaw = yawOf(t.q);
  const work = { read: 0, same: 0 };
  const free = wholeFreeNear(things.list, t, place[0], place[1], yaw, work);
  const to = free?.at ?? supportedObstacleLay(things, t, place, yaw, work.read) ?? place;
  return sendTo(things, t, to, qLying(yaw, true), heads);
};

/**
 * A STACK LET GO WITH ITS OUTLINE IN A STACK THAT LIES BESIDE IT (the lead's B10419, B10525, Dec 17, 2026; a
 * PROPOSAL of the table's first builder in the lead's file, three lines and this call). The rule of rest and
 * layOnWhatLies read what lies under the stack's MIDDLE, so a stack let go turned as the hand had it came to rest
 * with a corner in a stack beside it (putplace.ts has the measurement). Now: a stack let go slower than
 * LAY_DOWN_SPEED over the felt on his side of his line, whose outline as it is turned would meet a lying stack in
 * the layer it would lie in, goes to the nearest place where its whole outline is clear (putplace.ts,
 * wholeFreeNear), as a put-down does (letgo.ts, sendTo), turned about the upright as the hand had it. Nothing
 * else is moved. Where its outline is clear at the place it is over, where there is no such place, thrown
 * faster, or past his line: as before, to the last bit.
 */
const letFallClearOfStacks = (things: ThingsSlice, t: Thing, v: Vec3, heads?: HeadsSaid): boolean => {
  if (t.kind !== "stack" || !(hyp3(v[0], v[1], v[2]) < LAY_DOWN_SPEED)) return false;
  const ground = groundAt(t.p[0], t.p[2]).name;
  if (ground === "rail") return clearRailDrop(things, t, heads);
  if (ground !== "felt") return false;
  const yaw = yawOf(t.q);
  const free = wholeFreeNear(things.list, t, t.p[0], t.p[2], yaw);
  if (!free || free.moved <= OWN_PLACE_M) return false;
  return sendTo(things, t, free.at, qLying(yaw, true), heads);
};

/**
 * A STACK LET GO IN WHAT LIES THERE IS LAID ON IT (Dec 15, 2026). A hand holds a stack where it will: the
 * mouse's lays it 2 mm over the bare felt, so in whatever lies at the place. Let go there, the rule of rest
 * read only what lay lower than the stack was, and laid it level with a stack that lay higher at the place;
 * of two at one height the earlier of the list is the lower, so the one that lay there climbed on the one
 * laid. MEASURED (tests/hands.bet, seed 2, the pot's places of Dec 15): his stack.You.12 let go at
 * (-0.051, 0.065) with its middle 745 mm up, in Vince's ante and under his own, was laid at 749 mm beside
 * his ante of 749 mm, which rose 6.0 mm. So a stack let go lower than the top of what lies under its middle
 * is laid on that top, as a thing laid there anew; what lies there moves 0 mm.
 */
const layOnWhatLies = (things: ThingsSlice, t: Thing): void => {
  if (t.kind !== "stack" || !Number.isFinite(t.p[0]) || !Number.isFinite(t.p[1]) || !Number.isFinite(t.p[2])) return;
  const ground = groundAt(t.p[0], t.p[2]);
  if (ground.name !== "felt") return;
  const lies = pileAt(things.list, t, t.p[0], t.p[2]);
  if (!(lies > 0) || !(lies <= 1)) return;
  const on = ground.y + lies + halfOf(t);
  if (t.p[1] < on) t.p[1] = on;
};
// The grip on a fan has one id; the physics engine sees only its individual cards.
// Keep the release on the world so that another grip during the flight cannot cancel the joke.
// A flat last stroke just above the felt is still a perfectly good fold or draw.
const rememberToss = (things: ThingsSlice, t: Thing, held: string, v: Vec3, tick?: number): void => {
  if (tick === undefined || !isCard(t) || t.data.seat !== "You" || spotOf(t) !== "loose") return;
  if (hyp3(...v) < LAY_DOWN_SPEED || (v[1] <= 0.25 && t.p[1] < TABLE.feltY + 0.16)) return;
  (things.cardThrows ??= []).push({ id: t.id, held, tick });
};

/** Respond only to a real collision. A miss also returns, before the move reader can mistake it for a play. */
export const stepCardThrows = (things: ThingsSlice, now: number, clock: ClockNumbers, world?: World): void => {
  if (!things.cardThrows) return;
  let launch: number | undefined;
  const gripped = things.cardThrows.some(row => thingById(things, row.id)?.heldBy);
  const last = Math.round(config.shop.returnSeconds * clock.tickHz);
  const down = qLying(ROWS.You.yaw, false);
  things.cardThrows = things.cardThrows.filter(({ id, held, tick }) => {
    const t = thingById(things, id);
    if (!t || t.data.seat !== "You" || spotOf(t) !== "loose" || !isFree(t)) return false;
    const slot = Number(t.data.slot);
    if (!Number.isInteger(slot) || slot < 0 || slot >= 5) return false;
    const hit = things.happened.find(h => h.id === id && h.what === "hit" && MEN_NAMES.has(h.on));
    const home = rowPlace("You", slot);
    if (!hit && t.where === "air" && t.p[1] > TABLE.feltY + 0.02 && now - tick + homeWayTicks(things, t, home, down) < last) return true;
    if (hit) hit.cardThrow = { held, tick };
    const miss = world && !hit && held === FAN_ID && t.where === "air" && Math.hypot(t.p[0], t.p[2]) > TABLE.radius;
    t.data.spot = "row";
    t.data.faceUp = false;
    startHomeWay(things, t, home, down);
    if (miss) t.data.fanMiss = launch = tick;
    return false;
  });
  if (!things.cardThrows.length) delete things.cardThrows;
  if (launch === undefined || !world || things.cardThrows || gripped) return;
  const own = handOf(things, "You");
  if (!own.every(o => o.heldBy || o.data.fanMiss === launch && o.data.path && o.where === "air")) return;
  const packet = own.filter(o => !o.heldBy);
  const pass = fanPass(world, packet, now, launch, clock);
  if (!pass) return;
  packet.forEach((o,i) => {
    // If another card turned a tick earlier, continue from where it is now.
    startHomeWay(things, o, rowPlace("You", Number(o.data.slot)), down, pass.end - now - 1);
    o.data.passK = pass.first + 2 * i * pass.k - now - 1;
    o.data.passMan = pass.man;
    o.data.passLast = pass.last - 1;
    if (!i) o.data.passStart = now + 1;
  });
};

/** Tracking loss is not a play. A zero-speed drop can still slide over the line, or
 * spread a five-card fan into three discards. Return just this grip, never the
 * other hand or anything already played, on the ordinary eased way home. */
export const returnLostPlay = (things: ThingsSlice, id: string, side: HandSide): boolean => {
  const held = id === FAN_ID ? playersFan(things) : [thingById(things, id)];
  const back = held.flatMap(t => {
    if (!t || t.heldBy !== side) return [];
    if (!isCard(t) || t.data.seat !== "You") return [];
    const home = homeOf(things, t);
    return home ? [{ t, home }] : [];
  });
  const ticks = Math.max(0, ...back.map(({ t, home }) => homeWayTicks(things, t, home.at, home.q)));
  for (const { t, home } of back) {
    t.data.spot = "row";
    t.data.faceUp = false;
    startHomeWay(things, t, home.at, home.q, ticks);
  }
  return back.length > 0;
};

/** B12073 (the lead's narrow rule): both hands open on ONE tick, the fan in one, one loose card of his own hand in
 * the other, and the card's middle within radiusOf(card), in 3D, of a fan card's middle. Both slow, no card of the
 * five past his line, the fan (and the five) over the felt. Then the card is of the fan for that tick's lay.
 * A card further off, a card let go alone, a card let go a tick before or after: as before. */
export const laidAsOne = (things: ThingsSlice, a: { id: string; speed: number }, b: { id: string; speed: number },
  surface: "felt" | "rim" = "felt"): boolean => {
  const [fan, one] = a.id === FAN_ID ? [a, b] : [b, a];
  if (fan.id !== FAN_ID || one.id === FAN_ID) return false;
  const t = thingById(things, one.id);
  if (!t || !isCard(t) || t.where !== "hand" || (t.heldBy !== "left" && t.heldBy !== "right") || t.data.path ||
      t.owner !== "You" || t.data.seat !== "You" || spotOf(t) !== "loose") return false;
  if (!(one.speed < 0.35) || isPastLineOf("You", [t.p[0], t.p[2]])) return false;
  const hand = cardsOf(things).filter(c => c.data.seat === "You");
  const slots = hand.map(c => c.data.slot);
  if (hand.length > 5 || new Set(slots).size !== hand.length ||
      !slots.every(s => typeof s === "number" && Number.isInteger(s) && s >= 0 && s < 5)) return false;
  const cards = playersFan(things);
  const other = t.heldBy === "left" ? "right" : "left";
  if (cards.length === 0 || !cards.every(c => c.where === "hand" && c.heldBy === other && c.owner === "You" && c.data.seat === "You")) return false;
  if (!cards.some(c => hyp3(c.p[0] - t.p[0], c.p[1] - t.p[1], c.p[2] - t.p[2]) <= radiusOf(t))) return false;
  if (cards.some(c => isPastLineOf("You", [c.p[0], c.p[2]]))) return false;
  if (!(fan.speed < LAY_DOWN_SPEED)) return false;
  // Over the felt both as the fan was held and as the five are laid (release reads the middle of all of the fan).
  const all = [...cards, t];
  if (surface === "rim") {
    // A quiet four-plus-one let-go straddling the outer edge is not a show or a
    // throw. Otherwise only the cards falling to the floor find their slots;
    // the rest can sleep on the leather. Never collect a card on the felt.
    if (cards.length !== 4 || !(fan.speed < 0.35)) return false;
    const radii = all.map(c => hyp2(c.p[0], c.p[2]));
    const inner = Math.min(...radii);
    return inner > TABLE.feltRadius && inner <= TABLE.radius && Math.max(...radii) > TABLE.radius;
  }
  for (const set of [cards, all]) {
    const mid: Flat = [set.reduce((s, c) => s + c.p[0], 0) / set.length, set.reduce((s, c) => s + c.p[2], 0) / set.length];
    if (groundAt(mid[0], mid[1]).name !== "felt") return false;
  }
  return true;
};

// B11972: a card pulled out to inspect, a discard retrieved before the count,
// and a free return picked up off the felt all go back by the same gesture.
// Use the card still in the player's hand, not a remembered pickup or a new deal.
const layBackAtFan = (things: ThingsSlice, t: Thing, v: Vec3): boolean => {
  if (t.where !== "hand" || (t.heldBy !== "left" && t.heldBy !== "right") || t.data.path ||
      t.owner !== "You" || t.data.seat !== "You" || spotOf(t) !== "loose") return false;
  if (!(hyp3(...v) < 0.35) || isPastLineOf("You", [t.p[0], t.p[2]])) return false;
  const hand = cardsOf(things).filter(c => c.data.seat === "You");
  const slots = hand.map(c => c.data.slot);
  if (hand.length > 5 || new Set(slots).size !== hand.length ||
      !slots.every(s => typeof s === "number" && Number.isInteger(s) && s >= 0 && s < 5)) return false;
  const other = t.heldBy === "left" ? "right" : "left";
  const fan = hand.filter(c => spotOf(c) === "fan");
  if (!fan.every(c => c.heldBy === other && c.owner === "You" && c.where === "hand") ||
      !fan.some(c => hyp3(c.p[0] - t.p[0], c.p[1] - t.p[1], c.p[2] - t.p[2]) <= radiusOf(t))) return false;
  t.data.spot = "fan";
  t.heldBy = other;
  return true;
};

interface ReleaseContext {
  glassGuard?: () => import("../../hands/glass-arms").GlassArms;
  preventFanJoin?: boolean;
  /** B12073: a card that joined the fan on this tick (laidAsOne). The lay's face is read from the others. */
  faceWithout?: string | null;
}

export const release = (things: ThingsSlice, id: string, v: Vec3, w: Vec3 = [0, 0, 0], heads?: HeadsSaid, releaseTick?: number,
  { glassGuard, preventFanJoin, faceWithout }: ReleaseContext = {}): void => {
  const sv = clampVelocity(v, SIM.maxSpeed);
  const sw = sanitizeSpin(w);
  if (id === FAN_ID) {
    const cards = playersFan(things).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    if (cards.length === 0) return;
    const mid: Flat = [cards.reduce((s, t) => s + t.p[0], 0) / cards.length, cards.reduce((s, t) => s + t.p[2], 0) / cards.length];
    const speed = hyp3(sv[0], sv[1], sv[2]);
    const ground = groundAt(mid[0], mid[1]);
    // The faces looked up when the fan was let go: it is laid face up (a show). Otherwise face down.
    // (B12073: a card that joined on this tick is not asked; it is turned as the fan it joined is laid.)
    const own = cards.filter(t => t.id !== faceWithout);
    const faced = own.length > 0 ? own : cards;
    const faceUp = faced.reduce((s, t) => s + qTurn(t.q, [0, 1, 0])[1], 0) / faced.length > 0.6;
    if (ground.name === "felt" && speed < LAY_DOWN_SPEED) {
      const lying = qLying(ROWS.You.yaw, faceUp);
      const places = fanPlaces(cards, mid);
      // Not laid on that tick (the lead's B1271, 2: "a thing the player lets go does not jump ... the fan's row
      // rule the same"): each card goes to its place in the row over the ticks of a way home (cards.ts,
      // startHomeWay), all five in the ticks of the one that needs the most, and lies there at the way's end.
      const ticks = Math.max(...cards.map((t, i) => homeWayTicks(things, t, places[i]!, lying)));
      cards.forEach((t, i) => {
        t.data.spot = "row";
        // Which side he lays up is said on the tick he lets go, as before: it is his act, not the way's.
        t.data.faceUp = faceUp;
        startHomeWay(things, t, places[i]!, lying, ticks);
      });
      return;
    }
    // Thrown, or let go over the edge: each card goes its own way, a little apart, the same from the same cards.
    for (const t of cards) {
      t.data.spot = "loose";
      rememberToss(things, t, id, sv, releaseTick);
      const n = Number(t.data.index);
      const spread: Vec3 = [(valueAt(config.seed, n, 21) - 0.5) * 0.6, (valueAt(config.seed, n, 22) - 0.5) * 0.3, (valueAt(config.seed, n, 23) - 0.5) * 0.6];
      dropFree(t, [sv[0] + spread[0], sv[1] + spread[1], sv[2] + spread[2]], [valueAt(config.seed, n, 24) * 8 - 4, valueAt(config.seed, n, 25) * 8 - 4, 0]);
    }
    return;
  }
  const t = thingById(things, id);
  if (!t || t.heldBy === null) return;
  if (isCard(t) && releaseTick !== undefined && Number.isSafeInteger(releaseTick) && releaseTick >= 0 &&
      !preventFanJoin && layBackAtFan(things, t, v)) return;
  if (layRankingHome(things, t, sv)) return;
  // The roll, the keys, the two cards of words and the player's own glass (the lead's B1295, 3): letgo.ts.
  if (letGo(things, t, sv, sw, homeOf(things, t), undefined, heads, releaseTick !== undefined, glassGuard)) return;
  if (letFallToFreePlace(things, t, sv, heads)) return;
  if (letFallClearOfStacks(things, t, sv, heads)) return;
  layOnWhatLies(things, t);
  rememberToss(things, t, id, sv, releaseTick);
  dropFree(t, sv, sw);
};

/**
 * The speed a hand lets a thing go with, and the hand's record to keep for the next tick.
 * `was` is the record of the ticks before (newest last), `now` the hand's velocity of this tick. A tick
 * faster than HAND.jumpSpeed, or not a number, is a jump of the tracking: the record is emptied and the
 * speed is nothing. Otherwise the speed is the mean over HAND.throwTicks ticks; ticks the record does not
 * hold (the first ticks of a night, the ticks after a jump) count as standing still.
 */
export const throwOf = (was: readonly Vec3[] | undefined, now: Vec3): { v: Vec3; record: Vec3[] } => {
  const speed = hyp3(now[0], now[1], now[2]);
  if (!Number.isFinite(speed) || speed > HAND.jumpSpeed) return { v: [0, 0, 0], record: [] };
  const record = [...(was ?? []), [now[0], now[1], now[2]] as Vec3].slice(-HAND.throwTicks);
  const v: Vec3 = [0, 0, 0];
  for (const r of record) for (let a = 0; a < 3; a++) v[a] += r[a] / HAND.throwTicks;
  return { v, record };
};

/**
 * The bowl of peanuts put into its seat, not thrown (things.ts, BOWL_SEAT, PUT, NOT THROWN): the speed it is
 * let go with. `v` is the let-go's speed (throwOf's mean), `record` the hand's record with this tick's motion
 * last. For any other thing, for the bowl farther than `takesM` from its seat, and for a hand whose ticks
 * before this one moved faster than `slideSpeed` in the mean, it is `v`.
 */
export const putAtSeat = (things: ThingsSlice, id: string, v: Vec3, record: readonly Vec3[]): Vec3 => {
  const last = record[record.length - 1];
  const t = thingById(things, id);
  if (!last || !t || !nearItsSeat(t)) return v;
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < record.length - 1; i++) {
    x += record[i]![0] / HAND.throwTicks;
    y += record[i]![1] / HAND.throwTicks;
    z += record[i]![2] / HAND.throwTicks;
  }
  if (hyp2(x, z) > BOWL_SEAT.slideSpeed) return v;
  return [x, y, z];
};

// ---- a knock ----
/**
 * A knock: the knuckles of an empty hand come down onto the felt or the rail faster than KNOCK.minSpeed.
 * It is read on the tick they arrive (nothing to let go of, so nothing to wait for). Light things near it hop.
 */
export const readKnock = (things: ThingsSlice, side: HandSide, was: Vec3, now: Vec3, holds: string | null, tickHz: number): ThingHappening | null => {
  if (holds !== null) return null;
  if (!was.every(Number.isFinite) || !now.every(Number.isFinite)) return null;
  if (hyp2(now[0], now[2]) > TABLE.radius) return null;
  const ground = groundAt(now[0], now[2]);
  const speed = (was[1] - now[1]) * tickHz;
  if (!(was[1] - ground.y > KNOCK.nearM && now[1] - ground.y <= KNOCK.nearM && speed >= KNOCK.minSpeed)) return null;
  return knockAt(things, side, now, speed);
};
/**
 * A knock that has been read (here, or by the hands unit from the real knuckles: world.hands.more.knocks):
 * it is written into world.things.happened and the light things near it hop.
 */
export const knockAt = (things: ThingsSlice, side: HandSide, at: Vec3, speed: number): ThingHappening => {
  const safeAt = clampInRoom(at);
  const safeSpeed = sanitizeEventSpeed(speed);
  const ground = groundAt(safeAt[0], safeAt[2]);
  const knock: ThingHappening = { what: "knock", id: `hand:${side}`, at: clampInRoom([safeAt[0], ground.y, safeAt[2]]), speed: safeSpeed, on: ground.name };
  things.happened.push(knock);
  for (const t of things.list) {
    if (!isFree(t) || t.where !== "table" || isFlat(t) || kindOf(t.kind).mass > KNOCK.hopLightestKg) continue;
    const far = hyp2(t.p[0] - safeAt[0], t.p[2] - safeAt[2]);
    if (far > KNOCK.hopRadiusM) continue;
    wake(t);
    t.v[1] = Math.min(KNOCK.hopMost, safeSpeed * KNOCK.hopPerSpeed) * (1 - far / KNOCK.hopRadiusM);
  }
  return knock;
};

// ---- a held thing struck on the rail ----
/**
 * A HELD THING STRUCK ON THE RAIL (the lead's B2817 (6), Dec 7, 2026: "A struck row when a held thing meets
 * the rail (thing, speed, place)"; the word is core's, B2860 (3)).
 *
 * The thing's lowest point (`lowPointOf`: the lowest corner of its box as the hand turns it) meets the rail
 * when it comes to be over the leather (farther from the table's middle than the felt's edge, no farther than
 * the table's) and no higher over the rail's top than STRUCK.nearM, nor deeper under it than a held thing
 * may dip (SIM.dipM: deeper, it is put outside the table's side). One row on the tick it comes to be so:
 *   { what: "struck", id: the thing, at: its lowest point's place on the rail's top, speed, on: "rail" }.
 * The speed is the speed it closes with, metres a second: downward when it came from higher than nearM over
 * the top; outward when it was low over the felt and meets the rail's inner face; inward when it was low
 * outside the table and meets the outer one. Slower than STRUCK.minSpeed it is laid there, not struck: no row.
 * Faster than a tracked hand can move (HAND.jumpSpeed) it is a jump of the tracking: no row.
 * None on the tick the thing is taken, none while it stays at the rail, none again from the same thing
 * sooner than a knock may come again from the same hand (`againTicks`), none for a card or the fan.
 * Follow the same point of the thing back one tick, to where the hand had it, kept out of the solids.
 * On crossing level the lowest corner can change by the whole width of the box with almost no motion.
 */
export const STRUCK = {
  /** The lowest point of a held thing this near over the rail's top has met it, metres (the knock's own: KNOCK.nearM). */
  nearM: KNOCK.nearM,
  /** Slower than this it is laid on the rail, not struck on it, metres a second (the knock's own: KNOCK.minSpeed). */
  minSpeed: KNOCK.minSpeed,
} as const;
/** The lowest point of a thing of this kind at this place and turn: the lowest corner of its box (for a round thing, of the box around it). */
export const lowPointOf = (kind: Kind, p: Vec3, q: Quat): Vec3 => {
  const out: Vec3 = [p[0], p[1], p[2]];
  for (let a = 0; a < 3; a++) {
    const unit: Vec3 = [a === 0 ? 1 : 0, a === 1 ? 1 : 0, a === 2 ? 1 : 0];
    const axis = qTurn(q, unit);
    const way = axis[1] > 1e-9 ? -1 : axis[1] < -1e-9 ? 1 : 0;
    const half = kind.size[a] / 2;
    out[0] += way * half * axis[0];
    out[1] += way * half * axis[1];
    out[2] += way * half * axis[2];
  }
  return out;
};
/** Reads it for the thing `id` in a hand whose grip is now at `grip`, BEFORE the thing is carried there; `taken`: the hand took it on this tick. */
export const readStruck = (things: ThingsSlice, id: string, grip: Pose, tick: number, tickHz: number, againTicks: number, taken: boolean): ThingHappening | null => {
  if (id === FAN_ID) return null;
  const t = thingById(things, id);
  if (!t || t.heldBy === null || isCard(t)) return null;
  const q = qUnit(grip.q);
  const now = lowPointOf(kindOf(t.kind), grip.p, q);
  if (!now.every(Number.isFinite) || !t.p.every(Number.isFinite)) return null;
  const top = TABLE.feltY + TABLE.railRise;
  const d1 = hyp2(now[0], now[2]);
  const at = d1 > TABLE.feltRadius && d1 <= TABLE.radius && now[1] <= top + STRUCK.nearM && now[1] >= top - SIM.dipM;
  const wasAt = t.data.atRail === true;
  t.data.atRail = at;
  if (taken || !at || wasAt) return null;
  // B9748: undo the new pose at contact and apply the previous pose. Comparing two independent
  // low points counted the jump from the boombox's corner to the centre of its base as 14.35 m/s.
  const local = qTurn([-q[0], -q[1], -q[2], q[3]], [now[0] - grip.p[0], now[1] - grip.p[1], now[2] - grip.p[2]]);
  const offset = qTurn(qUnit(t.q), local);
  const was: Vec3 = [t.p[0] + offset[0], t.p[1] + offset[1], t.p[2] + offset[2]];
  const d0 = hyp2(was[0], was[2]);
  // Down onto its top; or, lower than its top, out of the felt into its inner face or in from outside into its outer one.
  const speed = was[1] > top + STRUCK.nearM ? (was[1] - now[1]) * tickHz : now[1] < top ? (d0 <= TABLE.feltRadius ? (d1 - d0) * tickHz : d0 > TABLE.radius ? (d0 - d1) * tickHz : 0) : 0;
  if (!(speed >= STRUCK.minSpeed) || speed > HAND.jumpSpeed) return null;
  const last = Number(t.data.struckAt);
  if (Number.isFinite(last) && tick >= last && tick - last < againTicks) return null;
  t.data.struckAt = tick;
  const row: ThingHappening = { what: "struck", id: t.id, at: clampInRoom([now[0], top, now[2]]), speed: sanitizeEventSpeed(speed), on: "rail" };
  things.happened.push(row);
  return row;
};

// ---- a push ----
type PushWorld = (GlassHoldWorld & Partial<Pick<World, "mode" | "hands">>) | null;

// Only after the old disc meets the bottle. One plane must separate the
// entire padded hand (including the bones BETWEEN samples) from the bottle.
// build_props.py, build_whiskey_bottle: the upper 56 mm fits in radius 16 mm;
// the square shoulder and body fit inside 54 mm from 74 mm down. Every ring,
// including the fillet, fits inside radius 20 mm + half the drop from the lip.
const clearsWhiskey = (t: Thing, was: Vec3, now: Vec3, hz: number, hands: World["hands"], side: HandSide, input: HandInput): boolean => {
  const lip = t.p[1] + halfOf(t);
  if (!(now[1] > lip) || !t.asleep || t.where !== "table" || t.data.tip === true ||
      !t.v.every(v => v === 0) || !t.w.every(v => v === 0) ||
      t.q[0] !== 0 || t.q[2] !== 0 || !(Math.abs(hyp2(t.q[1], t.q[3]) - 1) < 1e-6)) return false;
  const hand = hands[side], m = hands.more?.[side], j = input.joints;
  if (!m?.seen || hands.autoplay || !hand.tracked || m.recovering || m.awaitingOpen || m.shown || m.chain ||
      !input.tracked || !isBodied(input) || input.holds !== undefined || !j || j.length !== 25 * 7) return false;

  // Keep a tick of room for translation and turning about the pinch point.
  // For a fast or uncertain step use the original push, not an endpoint test.
  const dx = now[0] - t.p[0], dz = now[2] - t.p[2], r = hyp2(dx, dz);
  const speed = Math.max(hyp3(now[0] - was[0], now[1] - was[1], now[2] - was[2]) * hz,
    hyp3(...m.v)) + .25 * hyp3(...m.w);
  if (!(r > 0 && hz > 0 && speed < HAND.tipPushSpeed)) return false;
  const nx = dx / r, nz = dz / r, travel = speed / hz;
  const clear = (x: number, y: number, z: number, pad: number) =>
    nx * (x - t.p[0]) + nz * (z - t.p[2]) + .5 * (y - lip) > .020 + Math.sqrt(1.25) * (pad + travel);

  // The reported pads and the posed hand can disagree. Either may veto.
  // Round the knuckles and intervening bones up to a 16 mm skin.
  for (let i = 0; i < j.length; i += 7) {
    const unit = j[i + 3] ** 2 + j[i + 4] ** 2 + j[i + 5] ** 2 + j[i + 6] ** 2;
    if (!(Math.abs(unit - 1) < .001 && hyp3(j[i] - j[0], j[i + 1] - j[1], j[i + 2] - j[2]) < .25)) return false;
    if (!clear(j[i], j[i + 1], j[i + 2], i === 0 ? SKIN.wristRadius : .016)) return false;
  }
  const p: Vec3 = [0, 0, 0];
  const local = (wrist: Pose, point: Vec3, pad: number) => clear(...toRoom(wrist, point, p), pad);
  for (const wrist of [input.wrist, hand.wrist]) {
    if (!clear(...wrist.p, SKIN.wristRadius) || !local(wrist, SKIN.palmCollider, SKIN.palmRadius)) return false;
    for (const watch of SKIN.watchColliders) if (!local(wrist, watch.at, watch.r)) return false;
  }
  const curls = shownCurls(hand.pinch, hand.curl);
  const bone: Vec3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let f = 0; f < 5; f++) {
    if (f === 0) thumbChain(side, curls[0], m.around, bone);
    else {
      if (!local(hand.wrist, [THUMB_SIDE(side) * SKIN.knuckleX[f - 1] * .6, 0, SKIN.metacarpalZ], .016)) return false;
      fingerChain(side, f, curls[f], bone);
    }
    for (const point of bone) if (!local(hand.wrist, point, .016)) return false;
  }
  return true;
};

/**
 * The flat of an empty hand moving low over the table pushes what is in front of it. The pushed thing is
 * given the hand's speed (only the part into the edge of a roll) and is then the solver's: a stack drags over the felt and stops like paper as
 * soon as the hand stops or leaves it. A whole pile goes together when the hand is lower than its top.
 *
 * Two limits, for a hand that jumps (a tracked hand can move any distance in one tick):
 *   - no push gives more than HAND.pushMostSpeed;
 *   - a hand that was not at the thing a tick ago (it came down on it, or stepped into it) eases it out:
 *     the speed that clears the overlap in HAND.easeTicks ticks, at most the hand's own speed and at most
 *     HAND.easeMostSpeed. From the next tick on, a hand still at it pushes it as above.
 */
export const pushWith = (things: ThingsSlice, was: Vec3, now: Vec3, holds: string | null, tickHz: number, world?: PushWorld, tick?: number, side?: HandSide, input?: HandInput): string[] => {
  if (holds !== null) return [];
  if (!was.every(Number.isFinite) || !now.every(Number.isFinite)) return [];
  const mx = now[0] - was[0];
  const mz = now[2] - was[2];
  const moved = hyp2(mx, mz);
  if (!Number.isFinite(moved) || moved < 1e-6) return [];
  const palm = now[1] - HAND.palmBelowM;
  const handSpeed = Math.min(moved * tickHz, HAND.pushMostSpeed);
  const ux = mx / moved;
  const uz = mz / moved;
  const pushed: string[] = [];
  for (const t of things.list) {
    // The bowl of peanuts in its seat takes no push (things.ts, BOWL_SEAT): a hand reaches level into it.
    // The broad horizontal box of a rocket would catch the opening palm.
    // In the neck it can be lifted by a grip, not shoved sideways through glass.
    if (!isFree(t) || t.where === "air" || inItsSeat(t) || t.data?.rocketBottle !== undefined) continue;
    // A refused grab still leaves an empty palm here. Do not scatter Sal's
    // piles. A dealt, dropped or returning card is not in either pile.
    if (dealersPile(t)) continue;
    if (t.p[1] + halfOf(t) < palm || t.p[1] - halfOf(t) > now[1] + HAND.palmBelowM) continue;
    const dx = t.p[0] - now[0];
    const dz = t.p[2] - now[2];
    const reach = HAND.pushRadiusM + (isFlat(t) ? Math.min(kindOf(t.kind).size[0], kindOf(t.kind).size[2]) / 2 : radiusOf(t));
    const far = hyp2(dx, dz);
    if (far > reach || dx * mx + dz * mz <= 0) continue;
    if (t.kind === "whiskey_bottle" && world?.mode === "live" && world.hands && side && input?.joints &&
        clearsWhiskey(t, was, now, tickHz, world.hands, side, input)) continue;
    // A glass a man has in his hand on this tick is not on the felt where the world keeps its rest (glasshold.ts;
    // the lead's B8358): a hand that passes over that place pushes nothing. Asked only of a glass the hand is at.
    if (world && tick !== undefined && t.kind === "glass" && carriedGlassOf(world, t, tick) !== null) continue;
    // Was the hand at it a tick ago? The thing is looked for where it was then (it has moved since by its
    // own speed), and the hand at the height it had then.
    const wx = t.p[0] - t.v[0] / tickHz - was[0];
    const wz = t.p[2] - t.v[2] / tickHz - was[2];
    const wasAtIt = hyp2(wx, wz) <= reach + 1e-3 && t.p[1] + halfOf(t) >= was[1] - HAND.palmBelowM && t.p[1] - halfOf(t) <= was[1] + HAND.palmBelowM;
    // B11883: a palm brushing past the round edge must not tow a roll
    // across the betting line. Only give it the speed into that edge.
    // The forward test above excludes coincident centres.
    const round = t.kind === "roll";
    const nx = round ? dx / far : ux;
    const nz = round ? dz / far : uz;
    const into = round ? handSpeed * Math.min(1, ux * nx + uz * nz) : handSpeed;
    const speed = wasAtIt ? into : Math.min(into, HAND.easeMostSpeed, ((reach - far) * tickHz) / HAND.easeTicks);
    const along = t.v[0] * nx + t.v[2] * nz;
    if (along < speed) {
      // Keep the roll's own sideways motion within the same total speed limit.
      const cap = wasAtIt ? HAND.pushMostSpeed : HAND.easeMostSpeed;
      const room = round ? Math.sqrt(Math.max(0, cap * cap - speed * speed)) : 0;
      const side = round ? Math.max(-room, Math.min(room, t.v[2] * nx - t.v[0] * nz)) : 0;
      t.v[0] = nx * speed - nz * side;
      t.v[2] = nz * speed + nx * side;
    }
    wake(t);
    // For slipOffCard (things.ts): a thing a hand pushes on this tick goes as the hand pushes it.
    t.data.pushed = true;
    // And where the hand stood as it pushed: a thing on its way off a card does not go back through the
    // hand that pushed it and stands there still (things.ts, standersFor; the lead's B4055).
    t.data.byX = now[0];
    t.data.byZ = now[2];
    if (kindOf(t.kind).tips && speed > HAND.tipPushSpeed) tipOver(things, t);
    pushed.push(t.id);
  }
  return pushed;
};

// ---- putting a thing back ----
const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
/** The kinds of thing behind each name of the config's shop.alwaysComeBack. */
const KINDS_OF: Record<string, string[]> = { cards: ["card"], money: ["stack", "roll", "bill"], "ranking card": ["ranking_card"], "car keys": ["keys"], "house card": ["house_card"] };
export const alwaysComesBack = (t: Thing): boolean => config.shop.alwaysComeBack.some((name) => (KINDS_OF[name] ?? []).includes(t.kind));

/** Where a thing belongs: a card in its hand, the deck or the discards; money in its pile or the pot; anything else where it was set. */
export const homeOf = (things: ThingsSlice, t: Thing): { at: Flat; q: Quat } | null => {
  if (isCard(t)) {
    const seat = t.data.seat as SeatName | "";
    if (seat !== "" && spotOf(t) !== "deck" && spotOf(t) !== "discards") return { at: rowPlace(seat, Number(t.data.slot)), q: qLying(ROWS[seat].yaw, false) };
    if (spotOf(t) === "discards") {
      const spots = placeOf("discards").parts;
      const spot = spots[Number(t.data.slot) % spots.length];
      return { at: spot.at, q: qLying(spot.yaw, false) };
    }
    return { at: placeOf("deck").at, q: qLying(0, false) };
  }
  if (isMoney(t)) {
    // A broken roll has no home, but the one sent back from out of the dealer's reach (letgo.ts, sendBrokenRollBack;
    // the lead's B9355): the roll place of the seat it was the roll of.
    if (moneySpotOf(t) === "gone") {
      if (t.kind !== "roll" || t.data.letGoBack !== true || t.owner === null) return null;
      const spot = moneySpots(t.owner as SeatName).roll;
      return { at: spot.at, q: qLying(spot.yaw) };
    }
    if (moneySpotOf(t) === "pot" || t.owner === null) {
      const place = potPlace(Number(t.data.potPlace ?? 0));
      return { at: place.at, q: qLying(place.yaw) };
    }
    const spots = moneySpots(t.owner as SeatName);
    if (t.kind === "roll") return { at: spots.roll.at, q: qLying(spots.roll.yaw) };
    // A stack comes home turned as its pile lays its stacks (money.ts, pileTurnOf: T's turn and the pile's half turn).
    const piles = pileSpots(t.owner as SeatName);
    const pile = Math.max(0, Number(t.data.pile ?? 0)) % piles.length;
    return { at: piles[pile].at, q: qLying(pileTurnOf(t.owner as SeatName, pile)) };
  }
  if (typeof t.data.homeX === "number" && typeof t.data.homeZ === "number") return { at: [t.data.homeX, t.data.homeZ], q: qLying(Number(t.data.homeYaw ?? 0)) };
  return null;
};

/**
 * Puts a thing back in the world: the man nearest to where it lies takes it and tosses it to its place, and
 * it is there within shop.returnSeconds. It is never popped in front of the player: it comes from a man's
 * hand along a computed path. (The man's reach for it and his look are the men's units' acting.)
 */
export const comeBack = (things: ThingsSlice, t: Thing, tick: number, clock: ClockNumbers, by?: ManName, grip?: Vec3): boolean => {
  if (t.data.broken === true && !(t.kind === "glass" && isMans(t))) return false;
  const home = homeOf(things, t);
  if (!home) return false;
  const from = clampInRoom(t.p);
  let man = by ?? MEN[0];
  if (!by) for (const m of MEN) if (hyp2(from[0] - SEATS[m].at[0], from[2] - SEATS[m].at[1]) < hyp2(from[0] - SEATS[man].at[0], from[2] - SEATS[man].at[1])) man = m;
  const hold = grip ?? holdPointOf(man);
  const guide = (t.where === "table" || t.where === "floor") && isLow(t.kind);
  // A dealt card can cross the rail while still held. By the time it settles on the
  // floor, §7's clock is already running: throw it back on pickup, without a new wait.
  const floorCard = t.where === "floor" && isFree(t) && isCard(t) && t.owner === "You" && t.data.seat === "You" &&
    (spotOf(t) === "loose" || spotOf(t) === "row" || spotOf(t) === "fan");
  const most = Math.round(config.shop.returnSeconds * clock.tickHz);
  const floorPile = t.kind === "stack" && t.owner === "You" && moneySpotOf(t) === "pile" && t.where === "floor" &&
    isFree(t) && !cashNotForAHand(things, t);
  const floorPot = t.kind === "stack" && t.owner === null && t.data.spot === "pot" && t.where === "floor" &&
    isFree(t) && t.data.potWait === undefined && t.data.potThen === undefined && typeof t.data.potExit === "number";
  const floorStack = floorPile || floorPot;
  // Share the physical lift, not the player's side reach or held-time allowance.
  const exit = floorPot && Number(t.data.potExit) >= 0 ? Number(t.data.potExit)
    : floorPile && typeof t.data.stackExit === "number" ? t.data.stackExit : tick;
  // Borrow only the shortfall for pickup and travel, never free flight or
  // floor time. A second grip contributes its own ticks, not the gap before it.
  // A resumed side pickup has already budgeted both legs from the original
  // exit. Its extra reach time is never charged back to the player's hand.
  const carried = floorPile && exit < tick && !(grip && t.data.sideResumed) && typeof t.data.stackHeldTicks === "number"
    ? t.data.stackHeldTicks : 0;
  clearStackExit(t);
  const pickup = 40;
  const left = exit + most - tick;
  const remaining = left + Math.min(carried, Math.max(0, 2 * pickup - left));
  const holdTicks = Math.min(pickup, Math.floor(remaining / 2));
  if (!guide && !floorStack) t.p = [hold[0], hold[1], hold[2]];
  t.heldBy = null;
  t.data.tip = false;
  if ("leftTable" in t.data) delete t.data.leftTable;
  if (isCard(t) && t.data.seat !== "" && (spotOf(t) === "loose" || spotOf(t) === "fan")) t.data.spot = "row";
  startPath(t, home.at, home.q, tick, clock, {
    waitsWith: "man",
    from: guide || floorStack ? hold : undefined,
    mostTicks: exit < tick ? Math.max(2, remaining - holdTicks) : undefined,
  });
  if (guide) {
    // It may have spent part of its three seconds skidding. Toss as soon as the lift finishes.
    t.data.pathT0 = tick + guideLiftTicks(t.p, hold, t);
  } else if (!floorCard && t.data.broken !== true) {
    // Ordinary strays leave the hand as late as still lands them inside the time allowed.
    // A replacement has already waited for cleanup (stepBroken). Keep startPath's immediate
    // release, or it hangs above the table into the next hand (B10232).
    const takes = pathEnd(t) - tick;
    // A short toss may not need its whole allowance. Don't turn unused
    // borrowed travel into extra time sitting in the man's hand.
    const wait = carried > 0 ? Math.max(holdTicks, left - takes) : left - takes;
    t.data.pathT0 = tick + Math.max(1, wait);
    if (floorStack) t.data.stackLiftTicks = t.data.pathT0 - tick;
  }
  things.happened.push({ what: "came_back", id: t.id, at: from, speed: 0, on: man });
  return true;
};
/** The same, by id: for the shop and the game to call. */
export const placeBack = (things: ThingsSlice, id: string, tick: number, clock: ClockNumbers, by?: ManName): boolean => {
  const t = thingById(things, id);
  return t ? comeBack(things, t, tick, clock, by) : false;
};

function clearStackExit(t: Thing): void {
  if (!("stackExit" in t.data)) return;
  delete t.data.stackExit;
  delete t.data.stackHeldTicks;
  delete t.data.stackHeldUntil;
}

type GuideView = { world: World; inputs: Inputs };

// Only a loose dealt card behind this player's seat, still in the same
// live slot. The ordinary floor return owns every uncertain reach. Like
// farGuide, rule out even a full standing body reaching the nearest edge.
function rearCard(t: Thing, things: ThingsSlice, view?: GuideView): boolean {
  if (!view || t.where !== "floor" || !isCard(t) || t.owner !== "You" || t.data.seat !== "You" ||
      spotOf(t) !== "loose" || t.data.jolt != null || t.data.takeSince != null || t.data.scripted || t.data.script ||
      things.cardThrows?.some(o => o.id === t.id) || Math.abs(t.p[0]) > TABLE.radius ||
      t.p[2] <= SEATS.You.at[1] || insideReach([t.p[0], t.p[2]])) return false;
  const { world, inputs } = view;
  const game = world.game, step = game.pending;
  if (game.over || step?.actor !== "You" || (step.what !== "turn" && step.what !== "draw")) return false;
  const slot = Number(t.data.slot), dealt = game.view?.seats.You.cards[slot];
  if (!Number.isInteger(slot) || !dealt || dealt.rank !== t.data.rank || dealt.suit !== t.data.suit ||
      handOf(things, "You").filter(c => c.data.slot === slot).length !== 1) return false;
  for (const side of ["left", "right"] as const)
    if (world.hands[side].holds === t.id || inputs.hands[side]?.holds === t.id) return false;
  const radius = hyp3(...kindOf(t.kind).size) / 2;
  const { vinceStandingM, heightsRelativeToVince } = config.seat;
  if (footprintOf(t).some(insideReach) || MEN.some(m =>
    hyp2(t.p[0] - SEATS[m].at[0], t.p[2] - SEATS[m].at[1]) <= vinceStandingM * heightsRelativeToVince[m] + radius
  )) return false;
  returnRearCard(things, t, rowPlace("You", slot), qLying(ROWS.You.yaw, false));
  return true;
}

// No ordinary reach cutoff: only exclude a seated man if even a full
// standing body's length from his seat falls short of the nearest edge.
// Uncertain cases keep the ordinary handback. No pending claim survives
// a new grip: read the live piece, place and both eye samples every tick.
function farGuide(t: Thing, things: ThingsSlice, view?: GuideView): "ordinary" | "wait" | "home" {
  if (t.where !== "floor" || !isLow(t.kind) || t.id !== t.kind) return "ordinary";
  if (t.owner !== "You" || t.data.takeSince != null || t.data.scripted || t.data.script || t.data.jolt != null) return "wait";
  const radius = hyp3(...kindOf(t.kind).size) / 2;
  const { vinceStandingM, heightsRelativeToVince } = config.seat;
  if (insideReach([t.p[0], t.p[2]]) || footprintOf(t).some(insideReach) || MEN.some(m =>
    hyp2(t.p[0] - SEATS[m].at[0], t.p[2] - SEATS[m].at[1]) <= vinceStandingM * heightsRelativeToVince[m] + radius
  )) return "ordinary";
  const home = homeOf(things, t);
  if (!home || !view) return "wait";
  const { world, inputs } = view;
  const [x, z] = home.at;
  const y = TABLE.feltY + halfOf(t);
  if (inputs.xrViewerGap || inputs.xrHandoverAt !== undefined) return "wait";
  if (inputs.stereoView !== undefined || inputs.desktopView !== undefined) {
    // The hands head repeats this tick, not the last submitted picture.
    const unseen = unseenSphere(world, inputs, radius);
    if (!unseen || !unseen(t.p) || !unseen([x, y, z])) return "wait";
  } else {
    const fov = inputs.headsetField ? undefined : inputs.desktopFovYDegrees;
    for (const head of [inputs.head, world.hands.head]) {
      const seen = sight(head, fov);
      if (!seen?.outside(...t.p, radius) || !seen.outside(x, y, z, radius)) return "wait";
    }
  }
  for (const side of ["left", "right"] as const) {
    const hand = world.hands[side];
    if (hand.holds === t.id || inputs.hands[side]?.holds === t.id) return "wait";
  }
  const outline = shapeAt(kindOf(t.kind), x, z, yawOf(home.q));
  for (const g of things.list) {
    if (!g || g === t || g.where === "away") continue;
    if (g.id === t.id || (g.p[1] + halfOf(g) >= TABLE.feltY && g.p[1] - halfOf(g) <= y + halfOf(t) &&
        gapBetween(outline, footprintOf(g)) < REST_CLEAR_M)) return "wait";
  }
  // An overhanging stack can clear the nominal slab yet raise layAt's
  // landing. Preview with the guide in its own slot; never move it to an
  // unchecked height or a rail-adjusted position.
  const target = { ...t, data: { ...t.data } };
  layAt({ ...things, list: things.list.map(g => g === t ? target : g) }, target, x, z, home.q);
  if (target.where !== "table" || target.p[0] !== x || target.p[1] !== y || target.p[2] !== z) return "wait";
  // No man's came_back cue: nobody touched it. Reuse the original thing.
  layAt(things, t, x, z, home.q);
  return "home";
}

/** A settled guide beyond the player's reach is as lost as one on the floor.
 * Deliberately not a distance rule for other things on the felt: cards, money
 * and keys can all be valid plays, and seats across the table own pieces too. */
export const bringBackStrays = (things: ThingsSlice, tick: number, clock: ClockNumbers, sweep: "felt" | "floor" | "both" = "both", vince?: ManState, view?: GuideView): string[] => {
  const back: string[] = [];
  for (const t of things.list) {
    if (!t) continue;
    // Sample after motion: §7 starts even if the hand is still carrying the
    // stack. This stamp never authorizes a pickup or follows a payment or gift.
    if (sweep !== "felt" && t.kind === "stack") {
      const pot = t.owner === null && t.data.spot === "pot";
      const reserved = pot && (t.data.potWait !== undefined || t.data.potThen !== undefined ||
        t.data.takeSince !== undefined || (t.where === "floor" && view && cashClaimed(view.world, view.inputs, t, tick)));
      if ("potExit" in t.data) {
        // Sample after motion, including a held crossing. A free flight and
        // its skid are one trip, even after returnTakenCash gives up the floor.
        if (!pot || reserved || t.data.path || t.where === "away" || t.where === "man" ||
            (t.where === "table" && t.asleep && t.data.potTakeRest === undefined)) {
          delete t.data.potExit;
        } else if (Math.hypot(t.p[0], t.p[2]) > TABLE.radius || !insideReach([t.p[0], t.p[2]])) {
          if (t.data.potExit === -1) t.data.potExit = tick;
        } else t.data.potExit = -1;
      }
      if (reserved && t.where === "floor") continue;
      if (t.owner === "You" && moneySpotOf(t) === "pile" && !t.data.path &&
          (t.where === "hand" || t.where === "air" || t.where === "floor" || (t.where === "table" && !t.asleep)) &&
          (Math.hypot(t.p[0], t.p[2]) > TABLE.radius || !insideReach([t.p[0], t.p[2]]))) {
        t.data.stackExit ??= tick;
        // The exclusive end of the last held sample only guards against a
        // second sweep of this tick. Never subtract the exit from it.
        if (t.where === "hand" && t.heldBy && t.data.stackHeldUntil !== tick + 1) {
          t.data.stackHeldTicks = Number(t.data.stackHeldTicks ?? 0) + 1;
          t.data.stackHeldUntil = tick + 1;
        }
      } else clearStackExit(t);
      const canReach = t.where === "floor" && isFree(t) && alwaysComesBack(t) &&
        t.owner === "You" && moneySpotOf(t) === "pile" && !cashNotForAHand(things, t) &&
        sideFree(vince, tick + 1, t.data.sideSince != null);
      checkSide(t, tick, canReach, vince);
      if (canReach && t.asleep) {
        const left = Number(t.data.stackExit) + Math.round(config.shop.returnSeconds * clock.tickHz) - tick;
        const phase = reserveSide(things.list, t, tick, left);
        if (phase === "wait") continue;
        if (phase === "contact") {
          if (comeBack(things, t, tick, clock, "Vince", sideThrow)) {
            t.data.sideLeave = t.data.pathT0;
            back.push(t.id);
          }
          continue;
        }
      }
    }
    if (t.where === "floor") {
      if (sweep === "felt") continue;
    } else if (sweep === "floor" || t.where !== "table" || (t.kind !== "house_card" && t.kind !== "ranking_card")
      || t.owner !== "You" || !t.asleep || insideReach([t.p[0], t.p[2]])) continue;
    if (!t.asleep || !isFree(t) || !alwaysComesBack(t)) continue;
    if (view && t.kind === "stack" && t.owner === "You" && t.data.spot === "pile" && beyondSeats(t.p)) {
      // Do not turn a failed visibility or claim check into a fictitious
      // handback. Re-read the live thing and its support at the next sweep.
      if (cashNotForAHand(things, t) || cashClaimed(view.world, view.inputs, t, tick)) continue;
      const home = homeOf(things, t);
      if (home && restoreUnseen(view.world, view.inputs, t, home)) {
        clearStackExit(t);
        back.push(t.id);
      }
      continue;
    }
    if (rearCard(t, things, view)) { back.push(t.id); continue; }
    const guide = farGuide(t, things, view);
    if (guide === "home" || (guide === "ordinary" && comeBack(things, t, tick, clock))) back.push(t.id);
  }
  return back;
};
export { yawOf };
