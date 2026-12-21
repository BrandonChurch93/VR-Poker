// What the shop hears of the table and the hands (the lead's B2793 and B2801, Dec 7, 2026).
//
// A press `shop.use:` or `shop.hands:` is made by a script or a gag alone (src/shop/gags.ts). In a night played by
// hands nobody makes one, so until this file nothing the player's hands did to a man reached the shop. The table
// already says what a thrown thing did: one row of world.things.happened, what "hit", `on` the man's name
// (src/core/world.ts, ThingHappening). The hands already say which thing a hand let go last and on which tick
// (world.hands.more[side].lastHeld and letGoAt). This file reads the two together and names the use or the hand
// on a man that a press would have named. The shop writes neither slice.
import type { ShowcaseConfig } from "../core/config";
import { notePat } from "../core/pat-contact";
import { ballImpact, rememberImpact } from "./impact-at";
import type { HandSide, Inputs, Pose, Thing, Vec3, World } from "../core/world";
import type { ManName } from "../game/events";
import { HEAD_GATE_LEAN } from "../hands/head-ball";
import { add, dot, len, qMul, rot, scale, sub } from "../hands/math";
import { isBodied } from "../hands/reach";
import { handsTuning } from "../hands/tuning";
import donnieHead from "../scenes/donnie/built/head.json";
import { carriedGlassOf, GLASS_ID, mayCarryOn } from "../scenes/table/glasshold";
import { BOUGHT, hasKind, kindOf } from "../scenes/table/kinds";
import { eyesOf } from "../scenes/table/layout";
import { isOpen, mouthPointOf, POUR } from "../scenes/table/pour";
import { FAN_ID, grabbable, gripPointOf, HAND, isMans, reachOf, throwOf } from "../scenes/table/queries";
import { keysPressed, newKeysOn, type KeysOn } from "./boomkeys";
import { deckPlaying, deliveredDeck, previewDeck } from "./decks";
import { isManName, secondsToTicks } from "./catalog";
import { grownPatchAt, hairAt, salsPartAt, toAnotherPart, vincePatchAt } from "./clipzone";
import { DONNIE_PATCH, SAL_PATCH, VINCE_PATCH, type ClippersZone, type HandOnManAction, type ItemUseAction } from "./items";
import { orderUidOfThing, type LooseShopItem } from "./buying";
import { lensOf, manInLens } from "./printpicture";
import { printsOutOf } from "./printout";
import { USES_LOOK } from "./uses";
import { HELD_AT_AXIS, insideASolid, thingById } from "../scenes/table/things";
import { rocketBottle } from "../scenes/table/rocket-bottle";
import { flightStaysOverTheTop, launchPartAvailable, rocketBusy, ROCKET_FLIGHT } from "./rocket";
import { manInStream, nozzleOf, SPRAY_EMIT_SECONDS, STREAM, streamRead } from "./stream";
import { boughtUidOf, heldLitLighterOf, inTheRoom, pointOfThing, workingEnd } from "./things";
/** What a thrown thing that hit a man is to the shop: a use of one of the eighteen, or a hand on a man. */
export type HeardAct = { readonly use: ItemUseAction } | { readonly hand: HandOnManAction };

export interface HeardThrow {
  /** The thing's id in world.things, and the tick the hand let it go: one flight is heard once. */
  readonly thing: string;
  readonly letGoAt: number;
  readonly man: ManName;
  readonly act: HeardAct;
}

/** How long after a hand let a thing go a hit on a man is still that throw's, seconds. */
export const FLIGHT_SECONDS = 3;

/**
 * The act a thrown thing is, by its kind, when it hits a man (kit/13-SHOP.md, sections 5 and 6). Null: not the
 * shop's to answer. CARDS AND MONEY (the lead's B8059, Dec 15, 2026: the shop says them, the core does not): a card
 * the player threw that HIT a man is hands.cards.<man> ("and the throw is not a fold": a fold comes down on the felt
 * and hits no man, so the table writes no hit on a man for it); a banded stack, a roll or a loose bill that hit him
 * is hands.cash.<man>, one stack for one thing. Until that ruling both returned null here and only a press said them.
 */
export const actOfThrownThing = (thing: Pick<Thing, "kind" | "data">, man: ManName): HeardAct | null => {
  switch (thing.kind) {
    case "card":
      return { hand: { kind: "throw_cards", man } };
    case "stack":
    case "roll":
    case "bill":
      return { hand: { kind: "throw_cash", man, stacks: 1 } };
    case "die":
      return { use: { item: "dice", kind: "throw_at_man", man } };
    case "dart":
      return { use: { item: "darts", kind: "throw_at_man", man } };
    case "ball":
      return { use: { item: "ball", kind: "throw_at_man", man } };
    case "peanut":
      // A peanut that flew and hit him: sounded at the hit by the sound's system, not by the shop (src/shop/items.ts).
      return { hand: { kind: "throw_peanut", man, atHit: true } };
    case "quarter":
      // One loose quarter out of a cracked roll ("flick them ... throw a handful", section 5): the roll's own use,
      // use.quarters.hit.<man>. The paper roll itself, thrown whole, is any other thing (below).
      return { use: { item: "quarters", kind: "throw_at_man", man } };
    case "firecracker":
      // One cracker pulled off the string and thrown at a man ("pull one off and throw it", section 5): the string's
      // own use, use.firecrackers.single.<man>. `cracker` is the row that made it (its data.made), so that the shop
      // sends this one away as gone off and makes no other.
      return { use: { item: "firecrackers", kind: "throw_single", man, ...(typeof thing.data?.made === "string" && thing.data.made.length > 0 ? { cracker: thing.data.made } : {}) } };
    case "glass":
      // A glass with drink in it: the drink is in his face. An empty one bounces off him.
      return typeof thing.data?.fill === "number" && thing.data.fill > 0 ? { hand: { kind: "drink_splash", man, soundId: "liquid.thrown" } } : { hand: { kind: "throw_other", man } };
    default:
      // "Throws a thing that bounces off him" (section 6): any other thing of the room or of the eighteen.
      return { hand: { kind: "throw_other", man } };
  }
};

const SIDES: readonly HandSide[] = ["left", "right"];

// A hand may release another thing before its single lands. Read the release on its own tick,
// never again from a stale lastHeld. At most two entries can start per tick; expire even misses.
export const trackCrackerFlights = (world: Readonly<World>, tick: number, tickHz: number, flights: Map<string, number>): void => {
  for (const [id, at] of flights) {
    if (at > tick || tick - at > FLIGHT_SECONDS * tickHz) flights.delete(id);
  }
  for (const side of SIDES) {
    const hand = world.hands?.[side], more = world.hands?.more?.[side];
    if (hand?.holds) flights.delete(hand.holds);
    if (!hand?.tracked || more?.letGoAt !== tick || !more.lastHeld) continue;
    const t = world.things.list.find(t => t.id === more.lastHeld);
    if (t?.kind === "firecracker" && t.data?.made === t.id && t.heldBy === null && t.where !== "away") flights.set(t.id, tick);
  }
};

// Single-tick readers without flight history still see the hand's own last release.
const releasedAt = (world: Readonly<World>, id: string, flights?: ReadonlyMap<string, number>): number => {
  if (flights) return flights.get(id) ?? -1;
  return Math.max(...SIDES.map(side => {
    const more = world.hands?.more?.[side];
    return more && more.lastHeld === id && Number.isInteger(more.letGoAt) && more.letGoAt >= 0 ? more.letGoAt : -1;
  }));
};

// Intact purchases with the ordinary throw_other answer (B15113).
// Match the table's actual kind: beer is a beer_bottle, peanuts a bowl.
// No loose coins, individual nuts, crackers, prints or special throw routes.
const wholeOrders = new Set([
  "lighter", "whiskey_bottle", "beer", "peanuts", "quarters", "camera", "boombox",
  "hairspray", "flare", "firecrackers", "bottle_rocket", "extinguisher", "clippers", "tonic",
]);
const wholePurchase = (t: Thing) => {
  const item = t.data?.item;
  return typeof item === "string" && wholeOrders.has(item) && BOUGHT[item].kind === t.kind &&
    t.data.bought === t.id;
};

// Unlike cards and dice, these have no table flight stamp. Witness
// the actual hand's pickup tick for each. Consume
// the grip at launch, before a later release can replace that hand's lastHeld.
// The night clears this map on reset; trackCrackerFlights ages out misses.
const paidProjectile = (t: Thing) => t.kind === "peanut"
  ? typeof t.data?.from === "string" && orderUidOfThing(t.data.from) !== null
  : ((t.kind === "dart" || t.kind === "ball" || t.kind === "glass") && !!boughtUidOf(t)) || wholePurchase(t);
// Only darts and individual nuts spend the flight at the first surface.
const firstMan = (t: Thing) => t.kind !== "dart" && t.kind !== "peanut";
const flightKey = (t: Thing) => t.kind === "peanut"
  ? JSON.stringify([t.kind, t.id, t.data.from, t.data.madeAt])
  : wholePurchase(t) ? "whole:" + t.id
  : JSON.stringify([t.kind, t.id, boughtUidOf(t), t.data.takenTick]);

// Read only AFTER throwsHeard consumed this tick's first surfaces. A grip
// key, lastHeld alone or a rebound is never a live release receipt.
export const dartLaunch = (t: Thing, flights: ReadonlyMap<string, number>) =>
  t.kind === "dart" && paidProjectile(t) ? flights.get(flightKey(t)) : undefined;

// The bowl carries the order; the table gives each withdrawal its own
// identity. A later throw of the same nut needs a fresh player grip, even
// when it has no owner after Donnie returned it.
const fromPaidBowl = (world: Readonly<World>, t: Thing, grabbedAt: number) => {
  const { from, madeAt } = t.data;
  if (typeof madeAt !== "number" || !Number.isSafeInteger(madeAt) || madeAt < 0 || madeAt > grabbedAt) return false;
  const bowl = world.things.list.find(b => b.id === from);
  return bowl?.kind === "peanut_bowl" && boughtUidOf(bowl) === from &&
    world.shop.bought.some(b => b.uid === from && b.item === "peanuts" && b.tick <= madeAt);
};

// The table has already stepped gravity and collisions. Read its release
// samples, not the speed of a later bounce. Don't add a minimum throw
// speed: a soft launch isn't a stationary drop. Direct release() reads
// have no hand history and still carry the piece's launch velocity.
const thrownFrom = (world: Readonly<World>, side: HandSide, t: Thing) => {
  const moved = world.things.handWas[side].moved;
  if (moved?.length) return len(throwOf(moved.slice(0, -1), moved[moved.length - 1]).v) > 0;
  // A rejected tracking jump also clears the table's motion history.
  return throwOf(undefined, world.hands.more[side].v).record.length > 0 && len(t.v) > 0;
};

const recordPaidFlights = (world: Readonly<World>, tick: number, flights: Map<string, number>): void => {
  for (const t of world.things.list) {
    if (!paidProjectile(t)) continue;
    const key = flightKey(t);
    if (t.owner !== "You" && !(t.kind === "peanut" && t.owner === null)) {
      flights.delete(key);
      continue;
    }
    // A ball can bank. A thrown glass can graze the rail and splash a
    // man in the same step (B15105); a gently placed glass is not in flight.
    const bouncing = firstMan(t) && (t.kind === "ball" || !t.data.broken) &&
      (t.where === "table" || t.where === "floor") && !t.data.rest;
    const free = (t.where === "air" || bouncing) && !t.asleep && !t.data.path && t.heldBy === null &&
      !SIDES.some(s => world.hands[s].holds === t.id);
    if (!free) flights.delete(key);
    for (const side of SIDES) {
      const hand = world.hands[side], more = world.hands.more[side];
      if (!hand.tracked || more.recovering || more.recoveryStep ||
          !Number.isSafeInteger(more.grabbedAt) || more.grabbedAt < 0 || more.grabbedAt > tick ||
          (t.kind === "dart" && more.grabbedAt !== t.data.takenTick)) continue;
      const grip = `${key}:${side}:${more.grabbedAt}`;
      if (hand.holds === t.id && t.where === "hand" && t.heldBy === side) {
        if (t.kind === "peanut" && !fromPaidBowl(world, t, more.grabbedAt)) continue;
        if (wholePurchase(t) && !world.shop.bought.some(b =>
          b.uid === t.id && b.item === t.data.item && b.tick <= more.grabbedAt)) continue;
        flights.set(grip, tick);
      } else if (free && hand.holds === null && more.lastHeld === t.id && more.letGoAt === tick &&
          more.sentTo?.tick !== tick) {
        if (flights.get(grip) !== tick - 1) continue;
        flights.delete(grip);
        if (!thrownFrom(world, side, t)) continue;
        flights.set(key, tick);
      }
    }
  }
};

// dieLetGo removes data.with, but stamps both members of the grip. Capture
// that evidence on release, not on impact: the other die may already be at
// rest, and the same hand may have let go of something else by then.
const flyingDie = (die: Thing, at: number): boolean =>
  die.kind === "die" && die.data.throwTick === at && die.data.thrown === true &&
  die.data.restTick === undefined && !die.data.path && !die.asleep && die.heldBy === null &&
  (die.where === "air" || die.where === "table" || die.where === "floor");

// The night already owns one hearing set. A launch receipt is valid only
// for this member's current throwTick (takeMateAlong clears it on regrip).
const dieReceipt = (die: Thing, side: HandSide, at: number) =>
  JSON.stringify(["die", side, at, die.data.pair, die.id]);

const recordDice = (world: Readonly<World>, tick: number, heard: Set<string>): void => {
  for (const side of SIDES) {
    const more = world.hands?.more?.[side];
    if (more?.letGoAt !== tick || !more.lastHeld || !world.hands[side].tracked) continue;
    const first = world.things.list.find(t => t.id === more.lastHeld);
    if (!first || !flyingDie(first, tick)) continue;
    heard.add(dieReceipt(first, side, tick));
    const pair = first.data.pair;
    if (typeof pair !== "string" || !pair) continue;
    const mate = world.things.list.find(t => t !== first && t.data.pair === pair && flyingDie(t, tick));
    // Even dice of the same pair can leave two different hands together.
    if (!mate || SIDES.some(s => world.hands.more[s].lastHeld === mate.id && world.hands.more[s].letGoAt === tick)) continue;
    heard.add(dieReceipt(mate, side, tick));
  }
};

/**
 * The throws of this tick: every row of world.things.happened that says a thing hit a man, where the thing is
 * one a hand of the player let go no longer than FLIGHT_SECONDS ago. A thing a man threw, a card Sal
 * dealt and a thing that fell by itself are no throw of the player's. `heard` holds the flights already
 * answered ("<thing>@<tick let go>") and is added to here. For a thrown fan the table has already
 * checked the release. Keep the physical card for the act but count the grip once, even across ticks.
 */
export const throwsHeard = (world: Readonly<World>, tick: number, tickHz: number, heard: Set<string>, flights?: Map<string, number>): HeardThrow[] => {
  recordDice(world, tick, heard);
  if (flights) recordPaidFlights(world, tick, flights);
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardThrow[] = [];
  for (const row of rows) {
    if (!row || (row.what !== "hit" && row.what !== "landed")) continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    // First contact for a dart or nut, first man for other paid throws. None can fall
    // back to a stale lastHeld after a miss, a catch or a second bounce.
    let paidAt: number | undefined;
    if (flights && thing && paidProjectile(thing)) {
      if (firstMan(thing) && (row.what !== "hit" || !isManName(row.on))) continue;
      const key = flightKey(thing);
      paidAt = flights.get(key);
      flights.delete(key);
      if (paidAt === undefined) continue;
    }
    if (row.what !== "hit" || !isManName(row.on)) continue;
    // Each member can hit independently. Count one answer per man for a handful,
    // keeping the actual striking id below. A cancelled flight (-1) stays cancelled.
    const coin = thing?.kind === "quarter" ? thing.data : undefined;
    const singles = thing?.kind === "firecracker" && thing.data?.made === row.id ? flights : undefined;
    let letGoAt = typeof coin?.quarterAt === "number" ? coin.quarterAt : paidAt ?? row.cardThrow?.tick ?? releasedAt(world, row.id, singles);
    let dieSide: HandSide | undefined;
    if (thing?.kind === "die") {
      const at = thing.data.throwTick;
      if (typeof at === "number" && flyingDie(thing, at)) {
        dieSide = SIDES.find(side => heard.has(dieReceipt(thing, side, at)));
        if (!dieSide) continue;
        letGoAt = at;
      } else {
        // Standalone, unmarked direct-hit reads predate the table's flight
        // stamps. Never infer a mate this way or accept a cancelled flight.
        if (flights || at !== undefined || thing.data.restTick !== undefined || thing.data.thrown !== undefined ||
            thing.heldBy !== null || thing.where !== "table" || !thing.asleep ||
            !SIDES.some(s => world.hands[s].tracked && world.hands.more[s].lastHeld === thing.id &&
              world.hands.more[s].letGoAt === letGoAt)) continue;
      }
    }
    if (!Number.isInteger(letGoAt) || letGoAt < 0 || letGoAt > tick || tick - letGoAt > FLIGHT_SECONDS * tickHz) continue;
    const key = dieSide ? `dice:${dieSide}@${letGoAt}:${row.on}` :
      typeof coin?.quarterThrow === "string" ? `${coin.quarterThrow}@${letGoAt}:${row.on}` : `${row.cardThrow?.held ?? row.id}@${letGoAt}`;
    if (heard.has(key)) continue;
    let act = thing ? actOfThrownThing(thing, row.on) : null;
    if (!act) continue;
    // A GLASS (the lead's B8621, Dec 16, 2026). The table empties a glass with drink in it on the tick it hits a
    // man at SPLASH.mps or faster and says so with one row "spill" on that man (src/scenes/table/things.ts,
    // splashOn; B8064), before the shop reads: `data.fill` is 0 by then and the glass read dry. The drink on him is
    // that row, not the fill: with it the throw is the drink in his face, once; with none the glass bounced off him
    // (an empty one, or a full one too slow to splash, which keeps its drink). A glass a hand holds as it spills
    // on him is the pour's to say (poursHeard, below): one spill is one drink on one man.
    if (thing?.kind === "glass") {
      const spilt = rows.some((r) => r && r.what === "spill" && r.id === row.id && r.on === row.on);
      if (spilt && SIDES.some((side) => world.hands?.[side]?.holds === row.id)) continue;
      act = spilt ? { hand: { kind: "drink_splash", man: row.on, soundId: "liquid.thrown" } } : { hand: { kind: "throw_other", man: row.on } };
      // The glass may already have rebounded. Use the hit, not its current centre or a later spill.
      if (isPlace(row.at) && row.at[1] > 0) rememberImpact(act.hand, row.at);
    }
    // Only Sal has a head-specific row. Keep the table's point for either sound, not the rebounding ball's centre.
    if ("use" in act && act.use.item === "ball" && act.use.kind === "throw_at_man")
      act = { use: ballImpact(act.use, row.at, row.on === "Sal" && ballOnHead(world, "Sal", row.at)) };
    if (singles) singles.delete(row.id);
    else heard.add(key);
    out.push({ thing: row.id, letGoAt, man: row.on, act });
  }
  return out;
};

/** One cracker the player threw that came down on anything but a man: it goes off where it is. */
export interface HeardCracker {
  /** The cracker's id in world.things, and the row that made it (its `data.made`: what the shop sends away). */
  readonly thing: string;
  readonly made: string;
}

/** How fast a thrown cracker comes down for it to go off, metres a second (a fall of a hand's width and more). */
export const CRACKER_GOES_OFF_MPS = 2;

/**
 * The crackers of this tick that the player threw and that came down on the floor, the table, a wall or a thing
 * ("pull one off and throw it", kit/13-SHOP.md, section 5): every row "landed" or "hit" of world.things.happened,
 * not on a man, of a pulled-off cracker a hand of the player let go no longer than FLIGHT_SECONDS ago, at
 * CRACKER_GOES_OFF_MPS or faster. One set down or let fall a finger's width is not thrown. `heard` is the same
 * memory as throwsHeard's for standalone reads. In play both consume the same live flight.
 */
export const crackersLanded = (world: Readonly<World>, tick: number, tickHz: number, heard: Set<string>, flights?: Map<string, number>): HeardCracker[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardCracker[] = [];
  for (const row of rows) {
    if (!row || (row.what !== "landed" && row.what !== "hit") || isManName(row.on)) continue;
    if (!(Number(row.speed) >= CRACKER_GOES_OFF_MPS)) continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    const made = thing?.data?.made;
    if (!thing || thing.kind !== "firecracker" || thing.where === "away" || typeof made !== "string" || made.length === 0) continue;
    const letGoAt = releasedAt(world, row.id, flights);
    if (letGoAt < 0 || letGoAt > tick || tick - letGoAt > FLIGHT_SECONDS * tickHz) continue;
    const key = `${row.id}@${letGoAt}`;
    if (heard.has(key)) continue;
    if (flights) flights.delete(row.id);
    else heard.add(key);
    out.push({ thing: row.id, made });
  }
  return out;
};

// ---- a held thing brought down on the table's rail (kit/13-SHOP.md, section 5: the quarters) ----

/** A roll of quarters struck on the rail: the thing's id in world.things and the id of its order (its `data.bought`). */
export interface HeardStrike {
  readonly thing: string;
  readonly uid: string;
}

/**
 * The rolls of quarters cracked on this tick ("Crack the paper roll on the table edge"; the lead's B3816 (3a), Dec
 * 8, 2026): every row of world.things.happened that says a thing in the player's hand met the rail, what "struck",
 * on "rail" (src/scenes/table/queries.ts, readStruck: brought down on the rail's top, or into one of its faces,
 * no slower than the table's own least speed), where the thing is a bought roll of quarters a hand of the player
 * holds. The table writes one row for a blow and none again for the same thing inside its own gap; the shop adds
 * no bar of its own. Any other thing struck on the rail is not the shop's to answer.
 */
export const strikesHeard = (world: Readonly<World>): HeardStrike[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardStrike[] = [];
  for (const row of rows) {
    if (!row || row.what !== "struck" || row.on !== "rail") continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    if (!thing || thing.kind !== "quarters") continue;
    if (!SIDES.some((side) => world.hands?.[side]?.holds === thing.id)) continue;
    const uid = (thing.data as Record<string, unknown> | undefined)?.bought;
    if (typeof uid !== "string" || uid.length === 0 || out.some((o) => o.thing === thing.id)) continue;
    const strike = { thing: thing.id, uid };
    if (isPlace(row.at) && row.at[1] > 0) rememberImpact(strike, row.at);
    out.push(strike);
  }
  return out;
};

// ---- a peanut that landed in a man's glass (the talk's row C6.m05) ----

/** A peanut that landed in a man's own glass: the peanut's id in world.things and the man whose glass it is. */
export interface HeardInGlass {
  readonly thing: string;
  readonly man: ManName;
}

/**
 * The peanuts that landed in a man's glass on this tick (the lead's B3816 (3b), Dec 8, 2026): every row of
 * world.things.happened that says a thing of kind "peanut" landed, what "landed", on the id of a glass whose owner
 * is one of the three men (src/scenes/table/peanut.ts, IN A GLASS: free, not going up, at the mouth of a glass that
 * stands open; the glass counts it and the peanut is sent away). The table writes one row for one peanut; the shop
 * adds no bar of its own. A peanut that landed anywhere else (the felt, the player's own glass) is not heard here.
 */
export const peanutsInGlassHeard = (world: Readonly<World>): HeardInGlass[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardInGlass[] = [];
  for (const row of rows) {
    if (!row || row.what !== "landed" || typeof row.on !== "string") continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    if (!thing || thing.kind !== "peanut") continue;
    const glass = world.things.list.find((t) => t.id === row.on);
    const man = glass ? mansGlass(glass) : null;
    if (man === null || out.some((o) => o.thing === thing.id)) continue;
    out.push({ thing: thing.id, man });
  }
  return out;
};

// ---- a peanut the player ate (the talk's row C6.m01) ----

/**
 * The table's count of peanuts the player has eaten tonight (the lead's B3816 (3c), Dec 8, 2026: "write the
 * happening from the table's count"): world.things.made["peanut.eaten"], which the table raises by one for a peanut
 * in the player's hand that came within its own reach of his mouth (src/scenes/table/peanut.ts, EATEN). 0 where the
 * table has counted none. The shop adds no bar of its own: it says one peanut.eat for each one the count goes up.
 */
export const peanutsEatenCount = (world: Readonly<World>): number => {
  const n = world.things?.made?.["peanut.eaten"];
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

// ---- a held thing worked by the hand that holds it (kit/13-SHOP.md, section 5: "What you do") ----
//
// The world's own hand does not say what the index finger does while a thing is held: world.hands[side].pinch is
// then the grip's (src/hands/system.ts, the line `st.pinch = tidy(lerp(Math.min(inPinch, grip.pinch), ...))`). The
// source's own input of the tick does (Inputs.hands[side].pinch: "thumb tip against index tip. A controller's
// trigger; the mouse button"), and every system is handed it. So the shop reads the finger there, and what the
// hand holds from world.hands[side].holds.
//
// THE DEFAULTS TAKEN HERE (the shop's builder, Dec 7, 2026; each is the lead's to move):
//   1. A thing is WORKED on the tick the index finger closes (pinch at or over the hands' own grabPinch) after it
//      has been open (at or under releasePinch) while the same hand held the same thing settled in its grip. The
//      closing that took the thing is no work. A hand that holds by the pinch alone cannot work a thing; one that holds by the last
//      three fingers, or a controller's squeeze, can.
//   2. A thing is AT A MAN while it is within HEAD_REACH_M of the middle of his head as drawn (world.men.<man>
//      .headDrawn.p; all three since Dec 8, 2026), or of his eyes of the layout where his system writes none
//      (src/scenes/table/layout.ts, eyesOf).
//      NOT the hairspray and NOT the extinguisher (the lead's B8380, Dec 16, 2026): those two are AIMED. Their man
//      is the one the stream from the nozzle is on (src/shop/stream.ts, manInStream), however near the thing is.
//   3. A fuse is lit, and a spray is through the flame, when the other hand holds the lit lighter within
//      FLAME_REACH_M of the thing.

/** How near the middle of a man's head as drawn (or his eyes of the layout, see manAt) a held thing is "at him", metres. */
export const HEAD_REACH_M = 0.4;
/**
 * THE RELEASE SEAM (the lead's B8374, B8400, Dec 16, 2026). A held thing that has come to a man has LEFT him when it
 * stands further than HEAD_REACH_M plus this from the middle of his head (or is nearer another man); until then it
 * is the same coming, and "came" is not said of it again. The way IN is as it was: within HEAD_REACH_M and no
 * further. WHY: "came" was read tick by tick at the one radius, so a thing held at that radius came again each
 * time it stepped over it. MEASURED by the hands' builder on the join's 3f8f95a73 (2:10 AM MT): the opened tonic
 * led to the top of Sal's head is held out by his hair as drawn, the finger opens on tick 631, the bottle stands
 * 405.9 mm from the middle of his head for that one tick and 396.1 mm on the next, and the shop heard
 * use.tonic.grow.sal (617) and then use.tonic.nothing.sal (633): a second use nobody made.
 * This is a distance and not a time: a thing taken away past the seam and brought back has come again, on the
 * tick it is back within HEAD_REACH_M, however soon; and a closing of the finger at him works it again as before.
 * 0.05 m: over eight times the 5.9 mm it stood past the reach. Both things heard by a coming have it: the opened
 * tonic (shake_on_man) and the lit lighter (flame_at_man).
 */
export const LEAVE_SEAM_M = 0.05;
/** How near the lit lighter in the other hand a held thing is in its flame, metres. */
export const FLAME_REACH_M = 0.15;

// A loose string needs the wick at the fuse, not merely somewhere near its middle.
// buildFirecrackers (props3d.ts) draws the fuse along local Z. Its +Z end (uses.ts)
// is at the end of the fitted 150 mm box, about 1.2 mm above its middle.
// Pointing the desktop lighter there puts the drawn wick 38 mm away.
const FELT_FUSE_REACH_M = 0.04;

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const dist = (a: Vec3, b: readonly number[]) => Math.hypot(a[0] - b[0]!, a[1] - b[1]!, a[2] - b[2]!);
const isPlace = (p: unknown): p is Vec3 => Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === "number" && Number.isFinite(n));

// ---- a man's head AS DRAWN (world.men.<man>.headDrawn; the lead's B2948 and B2949, Dec 7, 2026) ----
//
// world.men.<man>.head is the stand-in puppet's head, not where the built man's head is drawn (Sal's: a mean
// 185.7 mm off, Sal's second's measure). A man whose system writes headDrawn = { p, q, halfM, radiusM } gives the
// middle of his drawn head's skin, its turn, and the half sizes of the skin's box in the head's own axes (+x his
// left, +y up, +z his forward). The shop reads that as an ellipsoid. All three write one since the men's builder's
// 8ff99f92 (Dec 8, 2026). A man who writes none has no head the shop can place: no touch on his head and no cut
// of his hair is heard by the shop's own measure (the stand-ins that read world.men.<man>.head and
// world.men.Donnie.mouth went out with the lead's B3339; src/shop/HEARS.md has what they were).
interface DrawnHead {
  p: Vec3;
  q: readonly [number, number, number, number];
  halfM: Vec3;
}
/**
 * THE LEAN'S BOUND, metres (the lead's B3240 (1), Dec 7, 2026): the furthest the middle of a man's head as drawn is
 * taken to stand from his eyes of the layout. MEASURED 405.5 mm at the most (Sal's take-off of a bought thing, tick
 * 704, night.later seed 1987, Sal's second's a12e5c7c; 10:12 PM MT); in his serve less. 0.42 was over it by 14.5 mm.
 * WIDENED Dec 16, 2026 to 0.45: on lead/gameplay 581f0651 Sal's serve leans it 433.1 mm (tick 250, the same night;
 * MEASURED 12:10 AM MT, the row THE LEAN'S BOUND red at 0.42). 0.45 is over it by 16.9 mm; the shop looks from
 * further (0.85 m), never from nearer. His largest halfM plus HEAD_MARGIN_M (0.328 m) plus 433.1 mm is 761 mm,
 * 1 mm past the hands' gate (0.76 m, src/hands/head-ball.ts, not the shop's): STATED to the lead, not mended here.
 */
export const DRAWN_HEAD_LEAN_M = 0.45;
/**
 * HOW NEAR a place must be to a man before the shop asks for his head as drawn, metres: to his eyes of the layout
 * (the hands' own measure) or to his stand-in head (world.men.<man>.head); either one opens the look.
 * Why there is such a number: since Sal's second's 80f8c892 headDrawn is a read, and asking for its p or q makes
 * his sum of that tick; asked for both hands on every tick it cost 34.7 s of a 104.8 s run of
 * tests/table.dealjoin.test.ts (MEASURED Dec 7, 2026, 8:29 to 8:37 PM MT). halfM asks no sum.
 * The number is held by two things, and must be over both.
 * (1) NEVER SMALLER THAN THE HANDS' GATE (the lead's B3179 (1)): HEAD_GATE_M of src/hands/head-ball.ts, their
 * d21d252d, a wrist within 0.76 m of the man's eyes of the layout (they MEASURED the hand 0.7512 m from those eyes
 * at his serve and 0.7526 m at his take-off), in the hands' own measure, so the shop's look is open on every tick
 * their gate lets a hand to his head. It was 0.75 from the stand-in head alone, then 0.76.
 * (2) THE SHOP'S OWN REACH, A SUM (the lead's B3240 (1)): HEAD_REACH_M (0.4 m: a thing is at him within that of the
 * middle of his head as drawn) plus DRAWN_HEAD_LEAN_M, a bound on how far that middle leans from his eyes of the
 * layout. At 0.76 a thing 0.39 m from the middle was not at Sal on 58 ticks of his take-off (642 to 699; MEASURED
 * Dec 7, 2026, 10:12 PM MT). The wrists' zones reach less: 242.9 + 85 mm from the middle (halfM's largest and
 * HEAD_MARGIN_M), 733.4 mm from his eyes of the layout at the most.
 * The second side, from world.men.<man>.head, is kept as it was: that point stands 175 mm from Sal's eyes of the
 * layout (9:30 PM MT, tick 30) and moves with his stand-in in a serve (the middle 289.3 mm from it at the most
 * there) but not in a take-off (434.7 mm).
 * The wrists of a night at rest stood 998 mm from world.men.Sal.head at the nearest (8:39 PM MT, 600 ticks).
 * UNKNOWN: any other move of his that leans his head further from his eyes of the layout than the take-off does;
 * the row THE LEAN'S BOUND of tests/shop.drawnhead-asks.test.ts shows red if a staged move does. The gate-free
 * road (a held thing asks with no first look) is the named fallback if a third move breaks the bound (B3240 (3)).
 * tests/shop.drawnhead-asks.test.ts holds the hands' gate, both sides, the serve, the take-off and the bound.
 *
 * A BARE WRIST'S LOOK IS FROM HIS EYES OF THE LAYOUT ALONE (the lead's B4384, Dec 8, 2026): the second side, his
 * stand-in head, does not open it (`byStandIn` false, touchesHeard's ask alone; a held thing's look keeps both
 * sides, as it was). WHY: Vince's and Donnie's stand-in heads lean in to play further than their heads are drawn
 * to (MEASURED on the join's 01b414f69, 7:45 PM MT, three nights of 40,000 ticks, every tick read: the stand-in
 * head at the most 305.5 mm from Vince's eyes of the layout and 345.2 mm from Donnie's, the middle of the head as
 * drawn 241.1 and 152.1 mm; Sal's 424.0 and 257.8), and came within this number of a wrist at rest on the table.
 * The shop then asked a sum on every such tick, for a head the wrist was 0.79 m from at the nearest: night.first,
 * 40,000 ticks, seed 2: 336 sums of Vince's and 860 of Donnie's; seed 1987: 432 and 996; and on 12 ticks a seed
 * the table had summed the same man in the same step (tests/men.headcost, four rows red). His eyes of the layout
 * were 0.89 m and more from those wrists: with the eyes alone, no sum.
 * What the eyes alone cannot miss: a wrist is in a man's zone within his largest halfM plus HEAD_MARGIN_M of the
 * middle (Sal 0.328 m, Vince 0.275, Donnie 0.283), and the middle within DRAWN_HEAD_LEAN_M of his eyes (the row
 * THE LEAN'S BOUND), so within 0.748 m of his eyes at the most, inside this number and the hands' gate both.
 */
export const DRAWN_HEAD_ASK_M = HEAD_REACH_M + DRAWN_HEAD_LEAN_M;
/** A man whose head is given as drawn, and the place asked about too far from him for it to matter: nothing was asked. */
const FAR = "far" as const;
/**
 * A MAN OUT OF HIS CHAIR (the lead's B8461, Dec 16, 2026: "do not raise the bound on the broad filter. Identify a
 * conservative take-specific location for the real head"). Sal's "take the money" stands him up and bends him over
 * the felt: the middle of his head as drawn goes 640.8 mm from his eyes of the layout (MEASURED, night.later seed
 * 1987, his take of a price, tick 444), past DRAWN_HEAD_LEAN_M, and a thing 0.39 m from that middle was at no man
 * on 40 ticks. The bound is not raised. While his row names that action the look has a second middle, the one the
 * hands' gate has for it (src/hands/head-ball.ts, HEAD_GATE_LEAN, the hands' B8392: `fromEyes` off his eyes of the
 * layout and over the felt), with the same reach. Asked by arithmetic first, then the row's action (a string, no
 * sum); headDrawn is read only then. On every other tick the look is as it was.
 * tests/shop.drawnhead-asks.test.ts holds the middle of his head as drawn within DRAWN_HEAD_LEAN_M of the nearer
 * of the two on every tick of the staged serve, take of the price and take-off.
 */
const OUT_OF_CHAIR: Readonly<Partial<Record<ManName, { action: string; at: Vec3 }>>> = Object.fromEntries(
  MEN.flatMap((man) => {
    const lean = HEAD_GATE_LEAN[man];
    const e = eyesOf(man);
    return lean ? [[man, { action: lean.action, at: [e[0] + lean.fromEyes[0], e[1] + lean.fromEyes[1], e[2] + lean.fromEyes[2]] as Vec3 }]] : [] as [ManName, { action: string; at: Vec3 }][];
  }),
);
/** The second middle of a man's look (OUT_OF_CHAIR) while his row names its action, or null. */
export const outOfChairMiddle = (world: Readonly<World>, man: ManName): Vec3 | null => {
  const lean = OUT_OF_CHAIR[man];
  return lean && world.men?.[man]?.action === lean.action ? lean.at : null;
};
const nearOutOfChair = (world: Readonly<World>, man: ManName, near: Vec3): boolean => {
  const lean = OUT_OF_CHAIR[man];
  return lean !== undefined && dist(near, lean.at) <= DRAWN_HEAD_ASK_M && world.men?.[man]?.action === lean.action;
};
/** `byStandIn` (left out: it does): whether his stand-in head opens the look too; a bare wrist's look is from his eyes alone. */
const drawnHeadOf = (world: Readonly<World>, man: ManName, near: Vec3, byStandIn = true): DrawnHead | typeof FAR | null => {
  const h = world.men?.[man]?.headDrawn;
  if (!h || !isPlace(h.halfM) || !h.halfM.every((n) => n > 0)) return null;
  const standIn = world.men?.[man]?.head;
  if (dist(near, eyesOf(man)) > DRAWN_HEAD_ASK_M && !(byStandIn && isPlace(standIn) && dist(near, standIn) <= DRAWN_HEAD_ASK_M) && !nearOutOfChair(world, man, near)) return FAR;
  if (!isPlace(h.p) || !Array.isArray(h.q) || h.q.length !== 4) return null;
  if (!h.q.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
  return h;
};
/** A place of the room in the drawn head's own axes, metres from its middle (the turn `q` undone). */
const inHeadsAxes = (h: DrawnHead, at: Vec3): Vec3 => {
  const [x, y, z, w] = h.q;
  const v: Vec3 = [at[0] - h.p[0], at[1] - h.p[1], at[2] - h.p[2]];
  // v turned by the conjugate of q: v + 2 w (u x v) + 2 u x (u x v), with u = -(x, y, z).
  const u: Vec3 = [-x, -y, -z];
  const c1: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const c2: Vec3 = [u[1] * c1[2] - u[2] * c1[1], u[2] * c1[0] - u[0] * c1[2], u[0] * c1[1] - u[1] * c1[0]];
  return [v[0] + 2 * (w * c1[0] + c2[0]), v[1] + 2 * (w * c1[1] + c2[1]), v[2] + 2 * (w * c1[2] + c2[2])];
};
/**
 * How far out of the drawn head's ellipsoid, grown by `margin` metres on every axis, a place is: under 1 inside,
 * 1 on it, over 1 outside.
 */
const outOfHead = (h: DrawnHead, at: Vec3, margin: number): number => {
  const d = inHeadsAxes(h, at);
  return Math.hypot(d[0] / (h.halfM[0] + margin), d[1] / (h.halfM[1] + margin), d[2] / (h.halfM[2] + margin));
};

/** How far outside a man's head as drawn the place a ball hit him may be and still be on his head, over the ball's radius, metres. */
export const BALL_ON_HEAD_M = 0.03;
/** The pink ball's radius (the table's kind `ball` is 60 mm across; tests/shop.ballhead.test.ts holds the two equal). */
export const BALL_RADIUS_M = 0.03;
/**
 * Whether the place a ball hit a man is on his head AS DRAWN (world.men.<man>.headDrawn): inside its ellipsoid
 * grown by the ball's radius and BALL_ON_HEAD_M. A man whose system writes no drawn head has no head here: the
 * hit is on his body.
 */
export const ballOnHead = (world: Readonly<World>, man: ManName, at: unknown): boolean => {
  if (!isPlace(at)) return false;
  const h = drawnHeadOf(world, man, at);
  if (h === null || h === FAR) return false;
  return outOfHead(h, at, BALL_RADIUS_M + BALL_ON_HEAD_M) <= 1;
};

/**
 * The man at whom a thing at this place is: the nearest whose head is within HEAD_REACH_M, or null. A man's head
 * here is the middle of his head AS DRAWN where his system writes one (headDrawn.p; all three since Dec 8, 2026),
 * else his eyes of the layout (the table's, eyesOf; kept for a world whose men write no head). The eyes of the
 * layout stand 180 mm (Sal), 137 mm (Vince) and 90 mm (Donnie) from the middle of the head as drawn on tick 30 of
 * night.later, seed 1987 (MEASURED Dec 8, 2026, 2:51 AM MT): a thing 0.19 m in front of Sal's face was 457 mm from
 * his and at no man (MEASURED Dec 7, 2026, 6:49 PM MT, tests/shop.by-hands.test.ts).
 */
export const manAt = (world: Readonly<World>, p: Vec3): ManName | null => {
  let best: ManName | null = null;
  let least = HEAD_REACH_M;
  for (const man of MEN) {
    const drawn = drawnHeadOf(world, man, p);
    if (drawn === FAR) continue;
    const d = dist(p, drawn?.p ?? eyesOf(man));
    if (d <= least) {
      least = d;
      best = man;
    }
  }
  return best;
};

/** Whether a held thing at `p`, which came to `man`, is still his: within HEAD_REACH_M + LEAVE_SEAM_M of his head as manAt reads it. */
const stillAt = (world: Readonly<World>, man: ManName, p: Vec3): boolean => {
  const drawn = drawnHeadOf(world, man, p);
  return drawn !== FAR && dist(p, drawn?.p ?? eyesOf(man)) <= HEAD_REACH_M + LEAVE_SEAM_M;
};

/** What the shop keeps of the hands between ticks, to hear a finger close anew and a thing come to a man. */
export interface WorkMemory {
  /** The thing a hand held with its index finger open: the next closing works it. */
  armed: Record<HandSide, string | null>;
  /** One hit per man per uninterrupted squeeze, even when the stream crosses him again. */
  squeezing: Record<HandSide, { id: string; hit: Set<ManName>; on?: ManName | null; reentry?: ManName | null } | null>;
  /** Plain spray only. A squeeze through a flame is a single puff, not a repeating ignition. */
  mist: Record<HandSide, { id: string; afterBurst: number; hit: Set<ManName>; atFlame: boolean } | null>;
  /** Things switched on, opened, or with the pin pulled or the fuse lit, by id. */
  on: Set<string>;
  /** The clippers that run, by id: when no hand holds them any more they are off and their voice ends. */
  buzzing: Set<string>;
  /** The man a held lighter came to and has not left, by thing id, as `at` is kept; a lit lighter at rest that he came to has not come to him yet (B13214). */
  lighterAt: Map<string, ManName | null>;
  /** The place that trails a held lighter by a resting hand's jitter (`trailed`), by thing id: the lighter is on the move on a tick it draws this place after it (B13214). */
  lighterTrail: Map<string, Vec3>;
  /** How far that place has travelled, by thing id: `way` in all, `run` in its unbroken run of ticks on the move (0 on a tick it stands) (B13258). */
  lighterGone: Map<string, { way: number; run: number }>;
  /** The man whose coming to a lit lighter waits, by thing id, and `way` as it read when the wait began (B13258). */
  lighterWaited: Map<string, { man: ManName; way: number }>;
  /** Where a held lighter stood when its flame was last put to a man, by thing id and man, until the lighter has gone LEAVE_SEAM_M from there (B13214). */
  lighterPut: Map<string, Partial<Record<ManName, Vec3>>>;
  /** The lighter a hand flicked, by id. The shop confirms the flame on the next tick. */
  litHeld: string | null;
  /** The clippers whose cut was heard and that have not left his hair since, by id: when they leave it the cut's voice ends (the use `left_hair`; the lead's B3537 (3)). */
  cutting: Set<string>;
  /** Contacts that actually cut hair, not skin, an already cut part or a dodge. */
  cuttingVoices: Set<string>;
  /** The man a held thing came to and has not left, by thing id (LEAVE_SEAM_M); null once it left him. */
  at: Map<string, ManName | null>;
  /** The place that trails a held tonic by a resting hand's jitter (`trailed`), by thing id: the bottle is on the move on a tick it draws this place after it (B13096). */
  tonicTrail: Map<string, Vec3>;
  /** How far that place has travelled, by thing id: `way` in all, `run` in its unbroken run of ticks on the move (0 on a tick it stands) (B13258). */
  tonicGone: Map<string, { way: number; run: number; side: HandSide; grab?: number; tick: number }>;
  /** The man whose coming to an opened tonic waits, by thing id, and `way` as it read when the wait began (B13258). */
  tonicWaited: Map<string, { man: ManName; way: number }>;
  /** Where a held tonic stood when it was last shaken on a man, by thing id and man, until the bottle has gone LEAVE_SEAM_M from there (B13096, B13101). */
  tonicShook: Map<string, Partial<Record<ManName, Vec3>>>;
  /** The zone of the hair the clippers were at on the last tick, by the thing; none while they are at no hair: a cut is heard when they come to his hair, and when they come to his mustache. */
  zoneAt: Map<string, ClippersZone>;
  /** One answer per man for the vessel's current pour, independent of who holds it. */
  poured: Map<string, { lastFlow: number; spillGrip?: number; men: Set<ManName> }>;
  /** The man an empty hand is on, the tick it last came off one, and its speed on the tick before. */
  touching: Record<HandSide, ManName | null>;
  touchEndedAt: Record<HandSide, number>;
  speedWas: Record<HandSide, number>;
  /** The man a slow hand has landed on and not yet come to rest on: the act is named where it rests. */
  slowOn: Record<HandSide, ManName | null>;
  /** Last real wrist on the pending man, including a hand held back by his body. */
  slowAt: Record<HandSide, Vec3 | null>;
  /** Last open, unobstructed sample of a pending brush, classified in that tick's head axes. */
  brush: Record<HandSide, { tick: number; man: ManName; act: HandOnManAction } | null>;
  /** First open wrist after a break; resting there is not an approach. */
  resumedAt: Record<HandSide, "waiting" | Vec3 | null>;
  /** What each hand held on the last tick, and the tick each man's thing was last heard taken hold of, by thing id. */
  heldWas: Record<HandSide, string | null>;
  grabbedAt: Map<string, number>;
  /** Whether each empty hand's fingers were closed on the last tick (the tick's inputs): a closing is heard on the tick it closes. */
  fistWas: Record<HandSide, boolean>;
  /** The man whose own thing a hand closed on since it came to him: that landing is the hold, and no pat is said of it. */
  heldOn: Record<HandSide, ManName | null>;
  /** The man the held cigar cutter was at on the last tick, by hand, and the tick it last came off one. */
  cutterAt: Record<HandSide, ManName | null>;
  cutterEndedAt: Record<HandSide, number>;
  /** Last cutter contact made by each grip. A man reaching back to the same spot is not another player action. */
  cutterKept: Record<HandSide, Map<ManName, Vec3>>;
  /** Last contact of each empty hand, in real (not collision-resolved) wrist coordinates. */
  touchKept: Record<HandSide, Map<ManName, Vec3>>;
  /**
   * A separate contact per man and zone, scoped to this grip of a running pair of clippers. `pass`: the parts heard
   * since the blade last came on a head (B11201): one pass that never leaves his head hears each part of him once.
   */
  clipKept: Map<string, { side: HandSide; at: Map<string, Vec3>; pass: Set<string>; heard?: { man: ManName; wrist: Vec3; trail: Vec3; blade: Vec3; own: Vec3 }; rested?: { man: ManName; wrist: Vec3; blade: Vec3; own: Vec3 }; stand?: Vec3; stood?: { blade: Vec3; own: Partial<Record<ManName, Vec3>> }; fast?: boolean }>;
  /** The boombox's key each hand's index fingertip was on at the last tick (src/shop/boomkeys.ts): a press is heard once. */
  keyOn: KeysOn;
}
export const newWorkMemory = (): WorkMemory => ({
  armed: { left: null, right: null },
  squeezing: { left: null, right: null },
  mist: { left: null, right: null },
  on: new Set(),
  buzzing: new Set(),
  lighterAt: new Map(),
  lighterTrail: new Map(),
  lighterGone: new Map(),
  lighterWaited: new Map(),
  lighterPut: new Map(),
  litHeld: null,
  cutting: new Set(),
  cuttingVoices: new Set(),
  at: new Map(),
  tonicTrail: new Map(),
  tonicGone: new Map(),
  tonicWaited: new Map(),
  tonicShook: new Map(),
  zoneAt: new Map(),
  poured: new Map(),
  touching: { left: null, right: null },
  touchEndedAt: { left: -1e9, right: -1e9 },
  speedWas: { left: 0, right: 0 },
  slowOn: { left: null, right: null },
  slowAt: { left: null, right: null },
  brush: { left: null, right: null },
  resumedAt: { left: null, right: null },
  heldWas: { left: null, right: null },
  grabbedAt: new Map(),
  fistWas: { left: false, right: false },
  heldOn: { left: null, right: null },
  cutterAt: { left: null, right: null },
  cutterEndedAt: { left: -1e9, right: -1e9 },
  cutterKept: { left: new Map(), right: new Map() },
  touchKept: { left: new Map(), right: new Map() },
  clipKept: new Map(),
  keyOn: newKeysOn(),
});

// The man can lean out and back without a new gesture by the player. Re-arm
// only when the player's hand leaves the remembered place, not on a timer.
/**
 * Where a place that trails the real wrist by a resting hand's jitter (HELD_AT_AXIS.nearAxisM) stands now: where it
 * stood, while the wrist is within that band of it; else on the line to the wrist, the band behind it (less one part
 * in 1e9, so that a wrist that then stands is within the band by the same sum, not out of it by a rounding).
 */
const trailed = (was: Vec3, wrist: Vec3): Vec3 => {
  const d: Vec3 = [wrist[0] - was[0], wrist[1] - was[1], wrist[2] - was[2]];
  const len = Math.hypot(d[0], d[1], d[2]);
  if (len <= HELD_AT_AXIS.nearAxisM) return was;
  const k = (HELD_AT_AXIS.nearAxisM / len) * (1 - 1e-9);
  return [wrist[0] - d[0] * k, wrist[1] - d[1] * k, wrist[2] - d[2] * k];
};
const withdraw = <K>(contacts: Map<K, Vec3>, wrist: Vec3): void => {
  for (const [key, at] of contacts) if (dist(wrist, at) > CUTTER_REACH_M) contacts.delete(key);
};

// Capture the settled position, not just the edge crossed on the way in.
// Never alias the moving wrist, or follow an outgoing hand to its new place.
const remember = <K>(contacts: Map<K, Vec3>, key: K, wrist: Vec3): void => {
  const at = contacts.get(key);
  if (!at) contacts.set(key, [...wrist]);
  else { at[0] = wrist[0]; at[1] = wrist[1]; at[2] = wrist[2]; }
};

/**
 * Whether running clippers at `at` are AT A MAN'S HAIR (the lead's B3301 (4), B3370). A man whose head is given as
 * drawn (world.men.<man>.headDrawn: Sal's today) has his hair on the skin of that head: the clippers are at it
 * inside the ellipsoid of his head as drawn grown by the blade (CLIPPERS_BLADE_M) on every axis, asked for under the
 * same gate as every other ask of it (drawnHeadOf, DRAWN_HEAD_ASK_M). The middle of his head as drawn will not do
 * at 0.19 m: his half sizes are 164.3, 242.9 and 182.1 mm (MEASURED Dec 7, 2026), so 0.19 m from
 * the middle is 53 mm UNDER the top of his head and clippers on his crown would cut nothing.
 * A man whose head is not given as drawn has no hair the shop can place: nothing is cut on him (the stand-in,
 * within 0.19 m of world.men.<man>.head, went out Dec 8, 2026, when the men's builder's headDrawn for Vince and
 * Donnie came under the shop's tree: the lead's B3339).
 * DONNIE'S MULLET hangs behind the box of his head's skin: the clippers are at his hair inside that ellipsoid grown
 * by the blade, or inside the box of his mullet (DONNIE_MULLET_BOX_M, below) grown by the blade.
 */
const atHairOf = (world: Readonly<World>, man: ManName, at: Vec3): boolean => {
  const drawn = drawnHeadOf(world, man, at);
  if (drawn === FAR || drawn === null) return false;
  return outOfHead(drawn, at, CLIPPERS_BLADE_M) <= 1 || (man === "Donnie" && inDonniesBox(drawn, at, DONNIE_MULLET_BOX_M));
};

/**
 * DONNIE'S MUSTACHE ON HIS HEAD AS BUILT: its box, metres, in the frame of the node `donnie_head` of
 * public/assets/men/donnie-head.film.glb (+x his left, +y up, +z out of his face). His head's builder's measure
 * (MEASURED by him Dec 8, 2026, 1:54 AM MT, agent/head-donnie 5dc71b84,
 * pipeline/heads/donnie/tripo/hair_box_and_nose_to_lip.json; the film head at rest). The mustache is paint on the
 * skin and has no mesh of its own, so no file of this tree gives the box: it is held here, and it follows his
 * head's builder's file when that file says another number.
 */
export const DONNIE_MUSTACHE_BOX_M = { min: [-0.0552, -0.1, 0.0078], max: [0.0565, -0.0612, 0.0398] } as const;
/**
 * How far the node `donnie_head` stands along +z from the root of his head's file, metres: the root is what
 * world.men.Donnie.headDrawn is given in (its q, and head.json's middleOwn). MEASURED Dec 8, 2026, 2:10 AM MT from
 * the film and the rough file (the node's own translation); tests/shop.by-hands.test.ts reads it from both files.
 */
export const DONNIE_HEAD_NODE_Z_M = 0.072;
/**
 * DONNIE'S MULLET ON HIS HEAD AS BUILT: the box of his hair under y -0.040 (his head's builder's cut of it; middle
 * (-0.0003, -0.1013, -0.1916), half sizes 0.1282, 0.0613, 0.0607), metres, in the node `donnie_head`. The same
 * file and measure as the mustache's (agent/head-donnie cceda017). The back of it stands 157 mm behind the middle
 * of his head as drawn, where the skin's box is 142 mm deep and the ellipsoid less at that height: SEEN Dec 8,
 * 2026, 3:14 AM MT, running clippers 25 mm behind the box were at no hair for 23 ticks
 * (tests/shop.by-hands.test.ts, "behind Donnie's neck").
 */
export const DONNIE_MULLET_BOX_M = { min: [-0.1285, -0.1626, -0.2523], max: [0.1279, -0.04, -0.1309] } as const;
/**
 * Whether the blade reaches a box of the node `donnie_head`, his head as drawn given: the place is no further than
 * the blade (CLIPPERS_BLADE_M) from the box, measured straight. (Until Dec 8, 2026, 4:05 AM MT the box was grown by
 * the blade on each axis by itself, which lets in a place off a corner up to 104 mm from the box: clippers brought
 * toward the near side of his mullet by a seated arm cut it 83 mm from its box, 97 mm from his skin; the lead's
 * B3301 (4): "a cut that sounds before the blade is at the hair is a thing he did not do".)
 */
const inDonniesBox = (drawn: DrawnHead, at: Vec3, box: { readonly min: readonly number[]; readonly max: readonly number[] }, sidewaysM = CLIPPERS_BLADE_M): boolean => {
  const d = inHeadsAxes(drawn, at);
  const m = donnieHead.middleOwn;
  const node = [d[0] + m[0]!, d[1] + m[1]!, d[2] + m[2]! - DONNIE_HEAD_NODE_Z_M];
  const gap = node.map((v, i) => Math.max(box.min[i]! - v, 0, v - box.max[i]!));
  // Use one rounded contact envelope. The cutting edge cannot reach its
  // full width AND its full depth at a corner of the lip. For the hanging
  // mullet retain the original spherical distance, including at the seam.
  const across = sidewaysM === CLIPPERS_BLADE_M ? gap[0]! : gap[0]! * (CLIPPERS_BLADE_M / sidewaysM);
  return Math.hypot(across, gap[1]!, gap[2]!) <= CLIPPERS_BLADE_M;
};
/**
 * Whether a place is AT DONNIE'S MUSTACHE AS DRAWN (the lead's B3339 and B3301 (1)(b): the rule follows the head):
 * within a blade's reach of the box, never more than half the teeth's span past either end, read in his
 * head's own frame through world.men.Donnie.headDrawn (the men's builder's 8ff99f92): the turn q undone from the
 * middle p, the middle's own place (src/scenes/donnie/built/head.json, middleOwn) put back, the node's 72 mm
 * taken off. Null where his head is not given as drawn, or the place is too far from him for it to be asked.
 */
const atDonniesMustache = (world: Readonly<World>, at: Vec3): boolean | null => {
  const drawn = drawnHeadOf(world, "Donnie", at);
  if (drawn === null) return null;
  if (drawn === FAR) return false;
  return inDonniesBox(drawn, at, DONNIE_MUSTACHE_BOX_M, CLIPPERS_HALF_EDGE_M);
};

/**
 * The part of a man's hair the clippers find (src/shop/items.ts, resolveClippersCut). Donnie's is read from where
 * the clippers are when the cut is heard: at his mustache as drawn (atDonniesMustache) his mustache, else his
 * mullet. (Until Dec 8, 2026 a stand-in: within 0.1 m of world.men.Donnie.mouth, the puppet's mouth, 27.9 to
 * 337.5 mm from his mustache as drawn; src/shop/HEARS.md.) Sal's, before the tonic, is read there too since B11136
 * (Dec 17, 2026): his bald top or the grey at his sides, by the place in his head's own axes as drawn
 * (./clipzone.ts, salsPartAt); where his head is not given as drawn, his sides, as before. After the tonic his
 * head is one part, his new hair. Vince's head is one part.
 */
const zoneOf = (man: ManName, world: Readonly<World>, at: Vec3): ClippersZone => {
  // HAIR OR SKIN (B11140): where his head is given as drawn, a place with no hair of his in its direction
  // (./clipzone.ts, hairAt) is his skin; where it is not given, the part named before B11140.
  const drawn = drawnHeadOf(world, man, at);
  const own = drawn === null || drawn === FAR ? null : inHeadsAxes(drawn, at);
  const half = drawn === null || drawn === FAR ? null : drawn.halfM;
  if (man === "Donnie") {
    if (atDonniesMustache(world, at) === true) return "mustache";
    if (drawn === null || drawn === FAR || own === null || half === null) return "mullet";
    return inDonniesBox(drawn, at, DONNIE_MULLET_BOX_M) || hairAt("Donnie", "hair", own, half) ? "mullet" : "skin";
  }
  if (man === "Vince") return own === null || half === null || hairAt("Vince", "hair", own, half) ? "hair" : "skin";
  if (world.shop?.hair?.salBald === false) return own === null || half === null || hairAt("Sal", "grown", own, half) ? "newhair" : "skin";
  if (own === null || half === null) return "sides";
  if (hairAt("Sal", "grey", own, half)) return "sides";
  return salsPartAt(own, half) === "bald" ? "bald" : "skin";
};

const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");

/**
 * The man before the lens of a held camera, near a head or far from all (the lead's B5321, B5338 (c), B9510): the rule is
 * `manInLens` (src/shop/printpicture.ts), on the lens of the camera as it is held and the middle of each man's head
 * as drawn where his system writes one, else his eyes of the layout. A camera held up from the seat is 0.83 to
 * 1.075 m from the heads (the hands' read), past HEAD_REACH_M, and named no one before this.
 * WHAT IT ASKS: the three heads as drawn, read once, on the tick a snap is worked, and on
 * no other tick (a snap is worked at most once in config shop.cameraRechargeSeconds).
 */
const manBeforeLens = (world: Readonly<World>, camera: Readonly<Pick<Thing, "p" | "q">>): ManName | null => {
  const lens = lensOf(camera);
  if (lens === null) return null;
  return manInLens(
    lens,
    MEN.map((man) => {
      const drawn = world.men?.[man]?.headDrawn;
      return { man, p: drawn && isPlace(drawn.p) ? drawn.p : eyesOf(man) };
    }),
  );
};

/**
 * A use the hands worked. The launch of a bottle rocket says beside it WHICH thing the hand held to the flame
 * (the lead's B6023 (3), Dec 10, 2026): with two rockets in the room the shop launched the newest one bought,
 * lying on the felt, and the one in the hand stayed there (tests/shop.rockettwo.test.ts). No other use names a thing.
 */
export type WorkedUse = ItemUseAction & { readonly thing?: string; readonly mounted?: true };

// A flare struck after the handle closed can come into the live stream.
// Read the burning end of that order, not a spare or the lingering smoke.
function reachesFlare(world: Readonly<World>, horn: Pick<Thing, "p" | "q">): boolean {
  const lit = world.shop?.flare;
  if (!lit?.thing || !(lit.since <= world.tick && world.tick < lit.until)) return false;
  const t = world.things.list.find(x => x.id === lit.thing);
  if (!inTheRoom(t) || t.kind !== "flare" || t.data.broken || boughtUidOf(t) !== lit.thing) return false;
  const pose = t.heldBy && world.hands[t.heldBy].holds === t.id ? world.hands.more[t.heldBy].thing : null;
  const tip = workingEnd(pose ? { ...t, ...pose } : t)!.at;
  const tool = { kind: "extinguisher", p: horn.p, q: horn.q };
  const nozzle = nozzleOf(tool);
  if (!nozzle) return false;
  const delta = sub(tip, nozzle.from), z = dot(delta, nozzle.along);
  const { rangeM, halfDeg } = STREAM.extinguisher;
  if (!(z > 0 && z <= rangeM && len(sub(delta, scale(nozzle.along, z))) <= z * Math.tan(halfDeg * Math.PI / 180))) return false;
  if (streamRead(world, tool).some(r => r.inside && r.alongM <= z)) return false;
  // Same solid sampling interval as the frost on props.
  const distance = len(delta);
  for (let s = 0; s < distance; s += .005)
    if (insideASolid(add(nozzle.from, scale(delta, s / distance)), 0)) return false;
  return true;
}

// A held string can also present its exposed +Z fuse (the same point used on
// the felt). Keep the hands' reach from BOTH the lighter body and wick. Only
// the outward half of the flame straddling that end plane counts: passing by
// the bundle or pointing the lighter well past the end is not presenting it.
const presentedFuse = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined, side: HandSide,
  string: Thing, flame: Thing | null, mem: WorkMemory): boolean => {
  if (!flame || flame.id !== mem.litHeld || flame.id !== world.shop.lighterThing ||
      flame.heldBy !== other(side) || string.heldBy !== side || world.game.over) return false;
  for (const s of SIDES) {
    const t = s === side ? string : flame;
    const hand = world.hands[s], grip = world.hands.more?.[s], input = inputs?.hands?.[s];
    if (t.where !== "hand" || t.data?.broken || !hand.tracked || !(hand.gripBlend >= 1) ||
        !input?.tracked || !(input.pinch <= handsTuning.releasePinch) || !grip?.thing ||
        grip.awaitingOpen || grip.recoveryStep || grip.recovering ||
        !isPlace(grip.v) || len(grip.v) > REST_HAND_MPS) return false;
  }
  const tip = pointOfThing(string, [0, 0.17, 1]);
  const wick = workingEnd(flame)!.at;
  const past = dot(sub(wick, tip), workingEnd(string)!.toward);
  return past >= 0 && past <= USES_LOOK.flameWideM / 2 &&
    dist(tip, flame.p) <= FLAME_REACH_M && dist(tip, wick) <= FLAME_REACH_M;
};

/** A wick at one settled motor. The table, not the shop, owns the fit in the neck. */
const motorAtWick = (world: Readonly<World>, flame: Thing, wick: Vec3, mem: WorkMemory): Thing | null => {
  const side = flame.heldBy;
  if (!side || world.game.over || flame.where !== "hand" || rocketBusy(world)) return null;
  const hand = world.hands[side], grip = world.hands.more?.[side];
  if (!hand.tracked || !(hand.gripBlend >= 1) || !grip?.thing || grip.awaitingOpen ||
      grip.recoveryStep || grip.recovering || !launchPartAvailable(world, flame)) return null;
  const list = world.things.list;
  let found: Thing | null = null;
  for (const t of list) {
    if (t?.kind !== "bottle_rocket" || t.data?.rocketBottle === undefined || !isPlace(t.p) ||
        !(dist(wick, workingEnd(t)!.at) <= FELT_FUSE_REACH_M)) continue;
    if (found || mem.on.has(t.id) || !launchPartAvailable(world, t)) return null;
    const b = rocketBottle(world.things, t);
    if (!b || !launchPartAvailable(world, b) ||
        list.some(x => x !== t && x.data?.rocketBottle === b.id)) return null;
    found = t;
  }
  return found;
};

/**
 * The uses of this tick that the hands worked: one for each closing of the index finger on a held thing, and one
 * for each coming of a switched-on, lit or opened thing to a man. Reads world.hands, world.things, world.shop and
 * the tick's inputs; writes `mem` alone. `c` is the config of the engine the uses go to (left out: the default):
 * the rocket's flight is as many ticks long as that engine makes it (the lead's B6063 (5)).
 */
export const worksHeard = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined, mem: WorkMemory, c?: ShowcaseConfig, orders?: Map<WorkedUse, string>, streams?: WorkedUse[], loose?: readonly LooseShopItem[]): WorkedUse[] => {
  const out: WorkedUse[] = [];
  const wasBlasting = mem.squeezing.left !== null || mem.squeezing.right !== null;
  // A heartbeat is not another use. One keyed voice: prefer the same can until its hand lets go.
  let stream: { id: string; on: ManName | null; hit: Set<ManName> } | undefined;
  const placeOf = (side: HandSide, thing: Thing): Vec3 => {
    const held = world.hands?.more?.[side]?.thing?.p;
    return isPlace(held) ? held : thing.p;
  };
  /** The held thing's place and turn as the grip holds it this tick, else the thing's own. */
  const heldPose = (side: HandSide, thing: Thing): Pick<Thing, "p" | "q"> => {
    const held = world.hands?.more?.[side]?.thing;
    return held && isPlace(held.p) && Array.isArray(held.q) && held.q.length === 4 ? held : thing;
  };
  const heldBy = (side: HandSide): Thing | null => {
    const id = world.hands?.[side]?.holds;
    return typeof id === "string" ? (world.things?.list?.find((t) => t.id === id) ?? null) : null;
  };
  forgetInterruptedTonic(world, inputs, mem, heldBy);
  // RUNNING CLIPPERS NO HAND HOLDS ARE OFF (the lead's B3517 (5): "a stop row under that key when they are switched
  // off, dropped or cleared"). Dropped, put down, thrown or gone from the room, they stop; taken up again they are
  // off, and the next closing of the index finger switches them on. Without this a pair let go of while running
  // stayed "on" in this memory with no voice, and the next closing switched them "off".
  for (const id of [...mem.buzzing]) {
    if (SIDES.some((side) => world.hands?.[side]?.holds === id)) continue;
    mem.buzzing.delete(id);
    mem.on.delete(id);
    mem.zoneAt.delete(id);
    mem.cutting.delete(id);
    // The last pair may already be gone from inventory, so no use will dispatch.
    mem.cuttingVoices.delete(id);
    mem.clipKept.delete(id);
    const release: WorkedUse = { item: "clippers", kind: "let_go" };
    orders?.set(release, id);
    out.push(release);
  }
  // THE LIGHTER LET GO OF WITH ITS FLAME UP: the lid shuts (put down, dropped, thrown or gone, as the clippers stop).
  // Only a lighter a HAND held lit: a flame a script raised with no hand on a lighter is not shut by this.
  const flame = heldLitLighterOf(world);
  if (world.shop?.lighterLit !== true) mem.litHeld = null; // missed flick or extinguished
  else if (mem.litHeld === null) {
    // An already-lit lighter (no hand flick observed). Do not let a second hold steal the first one's flame.
    mem.litHeld = flame?.id ?? null;
  } else if (flame?.id !== mem.litHeld) {
    mem.litHeld = null;
    out.push({ item: "lighter", kind: "shut" });
  }
  for (const side of SIDES) {
    const thing = heldBy(side);
    const raw = Number(inputs?.hands?.[side]?.pinch);
    const pinch = Number.isFinite(raw) ? raw : 0;
    const settled = Number(world.hands?.[side]?.gripBlend) >= 1;
    const spraying = mem.squeezing[side];
    const grip = world.hands.more?.[side];
    const device = thing?.kind === "extinguisher" || thing?.kind === "camera";
    const lost = (thing?.kind === "extinguisher" && loose && !loose.some(l =>
      l.uid === thing.id && l.itemId === "extinguisher" && !l.broken && !l.confiscatedByVince)) ||
      // Keep the camera in hand, but require a fresh low trigger after an interrupted view.
      (thing?.kind === "camera" && (inputs?.xrWatchBlocked || inputs?.xrViewerGap)) ||
      (device && (thing.where !== "hand" || thing.heldBy !== side || boughtUidOf(thing) !== thing.id ||
      thing.data?.broken || inputs?.hands?.[side]?.tracked === false)) ||
      ((device || thing?.kind === "hairspray") && (!world.hands[side].tracked ||
      grip?.awaitingOpen || !Number.isFinite(inputs?.hands?.[side]?.pinch))) ||
      (thing?.kind === "hairspray" && (inputs?.hands?.[side]?.tracked === false || thing.heldBy !== side || thing.where !== "hand" ||
        boughtUidOf(thing) !== thing.id || thing.data?.broken ||
        grip?.recovering || grip?.recoveryStep || !isPlace(grip?.thing?.p) || !Array.isArray(grip?.thing?.q) ||
        grip.thing.q.length !== 4 || !grip.thing.q.every(Number.isFinite) || Math.abs(Math.hypot(...grip.thing.q) - 1) > 1e-5 ||
        !Number.isFinite(world.hands[side].gripBlend)));
    const mist = mem.mist[side];
    if (mist && (thing?.kind !== "hairspray" || thing.id !== mist.id || lost || !settled || pinch <= handsTuning.releasePinch))
      mem.mist[side] = null;
    if (spraying && (thing?.kind !== "extinguisher" || thing.id !== spraying.id || lost || !settled || pinch <= handsTuning.releasePinch)) {
      mem.squeezing[side] = null;
    }
    if (thing === null || lost || (thing.kind === "tonic" && !seatedTonic(world, inputs, side, thing))) {
      mem.armed[side] = null;
      continue;
    }
    const id = thing.id;
    let worked = false;
    // The hold has settled when the fingers are wholly in the grip (world.hands[side].gripBlend at 1). Before that
    // the fingers are still closing on the thing: that closing took it and works nothing.
    if (!settled) mem.armed[side] = null;
    else if (pinch <= handsTuning.releasePinch) {
      mem.armed[side] = id;
    } else if (pinch >= handsTuning.grabPinch && mem.armed[side] === id) {
      worked = true;
      mem.armed[side] = null;
    }
    const here = placeOf(side, thing);
    const man = manAt(world, here);
    // The man it came to and has not left (LEAVE_SEAM_M): null once it stood past the seam from him.
    const cameTo = mem.at.get(id) ?? null;
    const came = man !== null && cameTo !== man;
    // THE BOTTLE HELD STILL (the lead's B13096 and B13101, Dec 19, 2026: "an opened tonic held still is not another
    // application when a man moves"; "do not let a moving man reset the distance origin while the user holds
    // still"). SEEN on a played night (night.later, seed 1987; the tonic ordered by the fingertip, opened and
    // shaken on a man, then held in the left hand at rest): at the pot Donnie leans in, his head comes 0.384 m
    // from the bottle, and the shop heard use.tonic.nothing.donnie on tick 5235 with no hand moved: his head had
    // come to the bottle. And a man's head goes 0.05 to 0.12 m while he sits "idle" (MEASURED, the same night),
    // past the seam and back. So a coming to a man is the BOTTLE's, and said, only on a tick when both hold:
    //   1. the bottle itself is on the move: it draws after it the place that trails it by a resting hand's jitter
    //      (`trailed`, HELD_AT_AXIS.nearAxisM, as the clippers' hand: no new number). A bottle brought on, however
    //      slowly, draws that place on every tick; a bottle at rest does not, whoever leans to it.
    //      Until it is, the coming WAITS: it is said on the first tick the bottle moves on within his reach.
    //   2. it has gone LEAVE_SEAM_M from where it stood when it was last shaken on HIM. Until it has, a bottle he
    //      sways away from and back to STAYS his: it has not left him, and is not shaken on him twice.
    // A closing of the finger at him works it at once, as before. Both places are the bottle's own: no man moves
    // them. Distances and no time.
    let bottleCame = false, stays = false;
    if (thing.kind === "tonic") {
      const was = mem.tonicTrail.get(id);
      const trail = was === undefined ? ([here[0], here[1], here[2]] as Vec3) : trailed(was, here);
      mem.tonicTrail.set(id, trail);
      // A TREMBLE IS NOT THE HAND GOING ON (B13258; MEASURED: after a lead the place that trails stands a whole band
      // behind the bottle, so one more millimetre drew it on and let a waiting coming go). The bottle is ON THE MOVE
      // when that place has travelled a whole band (HELD_AT_AXIS.nearAxisM) in one unbroken run of ticks; a coming
      // that WAITS is said when it has travelled a whole band since the wait began. Distances; no count of ticks.
      const stepped = was === undefined ? 0 : dist(trail, was);
      const gone = mem.tonicGone.get(id) ?? { way: 0, run: 0 };
      const way = gone.way + stepped;
      const run = stepped > 0 ? gone.run + stepped : 0;
      mem.tonicGone.set(id, { way, run, side, grab: grip?.grabbedAt, tick: world.tick });
      const onTheMove = run >= HELD_AT_AXIS.nearAxisM;
      const waited = mem.tonicWaited.get(id);
      const whole = waited !== undefined && waited.man === man && way - waited.way >= HELD_AT_AXIS.nearAxisM;
      const shook = mem.tonicShook.get(id);
      if (shook) for (const m of MEN) if (shook[m] && dist(here, shook[m]) >= LEAVE_SEAM_M) delete shook[m];
      stays = came && man !== null && shook?.[man] !== undefined;
      bottleCame = came && !stays && (onTheMove || whole);
    }
    // The spare is cold, even during the tick between a release and the shop confirming the shut lid.
    const inFlame = flame !== null && flame.id === mem.litHeld && flame.heldBy === other(side) && dist(here, placeOf(other(side), flame)) <= FLAME_REACH_M;
    const before = out.length;
    // THE LIT LIGHTER HELD STILL (the lead's B13214, Dec 19, 2026; as the opened tonic, B13096 and B13101: "do not
    // let a moving man reset the distance origin while the user holds still"). SEEN on a played night (night.later,
    // seed 1987; the lighter ordered by the fingertip, flicked at Vince, then the left hand at rest 60 mm nearer
    // Donnie and not moved again): 3,015 ticks later Donnie leans in, his head comes 0.381 m from the lighter, and
    // the shop raised use.lighter.flame.donnie: his head had come to the flame. A man's head goes 0.05 to 0.12 m
    // while he sits "idle" (MEASURED, the same night). So the flame is PUT to a man by its coming only on a tick
    // when both hold (a closing of the finger at him puts it at once, as before):
    //   1. the lighter itself is on the move: it draws after it the place that trails it by a resting hand's
    //      jitter (`trailed`, HELD_AT_AXIS.nearAxisM, as the clippers' hand: no new number). Until it is, the
    //      coming WAITS: it is said on the first tick the lit lighter moves on within his reach.
    //   2. it has gone LEAVE_SEAM_M from where it stood when its flame was last put to HIM. Until it has, a
    //      lighter he sways away from and back to STAYS his.
    // An unlit lighter's coming is spent as it was (a flick at him lights it and puts no flame to him).
    // The places are the lighter's own: no man moves them. Distances and no time. The lighter alone: `came` and
    // `mem.at` are as they were for every other thing.
    let flameCame = came;
    if (thing.kind === "lighter") {
      const was = mem.lighterTrail.get(id);
      const trail = was === undefined ? ([here[0], here[1], here[2]] as Vec3) : trailed(was, here);
      mem.lighterTrail.set(id, trail);
      // A TREMBLE IS NOT THE HAND GOING ON (B13258; MEASURED: after a lead the place that trails stands a whole band
      // behind the lighter, so one more millimetre drew it on and let a waiting coming go). The lighter is ON THE MOVE
      // when that place has travelled a whole band (HELD_AT_AXIS.nearAxisM) in one unbroken run of ticks; a coming
      // that WAITS is said when it has travelled a whole band since the wait began. Distances; no count of ticks.
      const stepped = was === undefined ? 0 : dist(trail, was);
      const gone = mem.lighterGone.get(id) ?? { way: 0, run: 0 };
      const way = gone.way + stepped;
      const run = stepped > 0 ? gone.run + stepped : 0;
      mem.lighterGone.set(id, { way, run });
      const onTheMove = was === undefined || run >= HELD_AT_AXIS.nearAxisM;
      const put = mem.lighterPut.get(id);
      if (put) for (const m of MEN) if (put[m] && dist(here, put[m]) >= LEAVE_SEAM_M) delete put[m];
      const flameTo = mem.lighterAt.get(id) ?? null;
      const comes = man !== null && flameTo !== man;
      const lit = flame === thing && mem.litHeld === id;
      const stays = comes && man !== null && put?.[man] !== undefined;
      const waited = mem.lighterWaited.get(id);
      const whole = waited !== undefined && waited.man === man && way - waited.way >= HELD_AT_AXIS.nearAxisM;
      flameCame = comes && !stays && (onTheMove || whole);
      const putNow = lit && man !== null && (worked || flameCame);
      if (putNow && man !== null) mem.lighterPut.set(id, { ...put, [man]: [here[0], here[1], here[2]] });
      const waits = lit && comes && !stays && !putNow;
      if (!waits || man === null) mem.lighterWaited.delete(id);
      else if (waited?.man !== man) mem.lighterWaited.set(id, { man, way });
      mem.lighterAt.set(id, (waits ? null : man) ?? (flameTo !== null && stillAt(world, flameTo, here) ? flameTo : null));
    }
    // THE HAIRSPRAY AND THE EXTINGUISHER ARE AIMED (the lead's B8380; src/shop/stream.ts): the man is the one the
    // stream from the nozzle is on, as the hand holds the thing on this tick, and not the one the thing is near.
    // A burst is aimed on closing; a continuing stream follows the held nozzle.
    const aimedAt = (): ManName | null => {
      const held = heldPose(side, thing);
      return manInStream(world, { kind: thing.kind, p: held.p, q: held.q });
    };
    switch (thing.kind) {
      case "lighter":
        if (worked && world.shop?.lighterLit !== true) {
          // It can leave the hand before the first tick on which the flame is reported.
          mem.litHeld ??= id;
          out.push({ item: "lighter", kind: "flick" });
        } else if (man !== null && flame === thing && mem.litHeld === id && (worked || flameCame)) out.push({ item: "lighter", kind: "flame_at_man", man });
        // NOT a second closing of the index finger: the hands close it twice to flick (tests/shop.by-hands.test.ts),
        // so a closing on the lit lighter shuts nothing. The lid shuts when the hand lets go (above).
        break;
      case "camera":
        // THE PICTURE IS OF THE MAN IN THE LENS (the lead's B9510, addendum 001: "One event a picture, for the man
        // nearest the middle of it, and none when no man is in it"). The lens alone is asked, however near a head
        // the camera is held: a camera beside Donnie looking away from him was named Donnie (manAt) before this.
        if (worked) out.push({ item: "camera", kind: "snap", centerMan: manBeforeLens(world, heldPose(side, thing)) });
        break;
      case "boombox":
        if (worked && (deliveredDeck(world, thing) || previewDeck(world, thing)))
          out.push({ item: "boombox", kind: deckPlaying(world.shop, id) ? "stop" : "play" });
        break;
      case "hairspray": {
        // kit/13 §5: the first contact can occur during the puff or the held
        // stream. A lost hand's last pose is not a flame in a live grip.
        const opposite = other(side);
        const wick = world.hands.more?.[opposite];
        const through = inFlame && flame.where === "hand" && !flame.data?.broken &&
          world.hands[opposite].tracked && inputs?.hands?.[opposite]?.tracked !== false &&
          world.hands[opposite].gripBlend >= 1 && isPlace(wick?.thing?.p) &&
          !wick.awaitingOpen && !wick.recovering && !wick.recoveryStep;
        const flowing = mist !== null && mem.mist[side] === mist;
        if (worked || (through && flowing && !mist.atFlame)) {
          const on = aimedAt();
          // Consume this squeeze before any wet contact or loop heartbeat.
          // Only a new opening of this finger can arm the next one.
          mem.mist[side] = through ? null : {
            id, afterBurst: world.tick + secondsToTicks(SPRAY_EMIT_SECONDS, c), hit: new Set(on ? [on] : []), atFlame: inFlame,
          };
          out.push(through ? { item: "hairspray", kind: "spray_through_flame", men: on ? [on] : [] } : { item: "hairspray", kind: "spray", men: on ? [on] : [] });
        } else if (flowing) {
          // Resuming tracking at the same overlap isn't a new crossing.
          mist.atFlame = inFlame;
          if (!streams) break;
          // Only the voice is shared. A puff, a second can or a candidate
          // displaced by the returning owner still wets its own first contacts.
          const candidate = { id, on: aimedAt(), hit: mist.hit };
          let silent = candidate;
          if (world.tick >= mist.afterBurst && (!stream || world.shop?.sprayStream?.thing === id)) {
            const previous = stream;
            stream = candidate;
            if (!previous) break;
            silent = previous;
          }
          if (silent.on && !silent.hit.has(silent.on)) {
            silent.hit.add(silent.on);
            const contact: WorkedUse = { item: "hairspray", kind: "spray", men: [silent.on], contactOnly: true };
            orders?.set(contact, silent.id);
            streams.push(contact);
          }
        }
        break;
      }
      case "flare":
        if (worked && !world.shop?.flare) out.push({ item: "flare", kind: "strike" });
        break;
      case "firecrackers":
        if (!mem.on.has(id) && (inFlame || presentedFuse(world, inputs, side, thing, flame, mem))) {
          mem.on.add(id);
          out.push({ item: "firecrackers", kind: "light_string" });
        } else if (worked && !inFlame && !mem.on.has(id)) {
          // The index finger closed on the string that is not lit: one cracker comes off it ("pull one off", section 5).
          out.push({ item: "firecrackers", kind: "pull_single" });
        }
        break;
      case "bottle_rocket":
        // NOT HEARD UNLESS THE FLIGHT IT WOULD START STAYS OVER THE TABLE'S TOP (the lead's B6040 (2);
        // src/shop/rocket.ts, flightStaysOverTheTop). Asked of the thing's own pose in world.things on this step:
        // the engine takes that same pose for its word of the launch. A rocket that is not let is not
        // remembered as lit: brought, still in the flame, to where its flight stays over the top, it launches.
        // Nothing tells the player why it does not go: no sound and no word (the lead's, UNKNOWN in the headset).
        // The flight's length is the engine's own (src/shop/engine.ts: three seconds of its config), so `c`.
        if (inFlame && !mem.on.has(id) && !rocketBusy(world) && flightStaysOverTheTop(thing, secondsToTicks(ROCKET_FLIGHT.seconds, c))) {
          mem.on.add(id);
          out.push({ item: "bottle_rocket", kind: "launch", thing: id });
        }
        break;
      case "extinguisher": {
        if (worked && !mem.on.has(id)) {
          mem.on.add(id);
          out.push({ item: "extinguisher", kind: "pull_pin" });
          break;
        }
        if (worked) mem.squeezing[side] = { id, hit: new Set() };
        const active = mem.squeezing[side];
        if (!active) break;
        const on = aimedAt();
        // A fresh physical crossing is not another use. Keep the hit set
        // until release, even if the first coating has completely thawed.
        active.reentry = on && active.on !== on && active.hit.has(on) ? on : null;
        active.on = on;
        // A fresh squeeze puts fires out even when the shared voice is already running.
        if (worked)
          out.push({ item: "extinguisher", kind: "squeeze", men: on ? [on] : [] });
        else {
          if (on && !active.hit.has(on))
            out.push({ item: "extinguisher", kind: "sweep", men: [on] });
          if (reachesFlare(world, heldPose(side, thing)))
            out.push({ item: "extinguisher", kind: "sweep", men: [] });
        }
        if (on) active.hit.add(on);
        break;
      }
      case "clippers":
        if (worked) {
          if (mem.on.has(id)) mem.on.delete(id);
          else mem.on.add(id);
          if (mem.on.has(id)) mem.buzzing.add(id);
          else mem.buzzing.delete(id);
          out.push({ item: "clippers", kind: mem.on.has(id) ? "switch_on" : "switch_off" });
        }
        {
          // A cut is heard when running clippers are AT HIS HAIR (atHairOf, or at Donnie's mustache) and are
          // switched on there, come there running, or come, running, from one part of him to another: Donnie's
          // mustache from his hair, or his hair from his mustache (zoneOf; the second since Dec 8, 2026, 3:00 AM
          // MT: clippers that passed his mustache on the way to his crown never cut his mullet).
          // Sal's bald top from his sides, or his sides from his bald top, likewise (./clipzone.ts; B11136).
          // Clippers that are only near him (HEAD_REACH_M) cut nothing: B3301 (4).
          const centreZone = man !== null ? zoneOf(man, world, here) : null;
          const inReach = man !== null && centreZone !== null && (centreZone === "mustache" || atHairOf(world, man, here));
          // B16871: keep acquisition and stroke measurements at the held
          // centre. A settled player's cutting face can straddle a paint seam.
          const physical = inReach && mem.on.has(id) && settled &&
            ((man === "Donnie" && (centreZone === "skin" || centreZone === "mullet")) ||
             (man === "Sal" && world.shop?.hair?.salBald && (centreZone === "skin" || centreZone === "sides"))) &&
            playerClippers(world, inputs, side, thing);
          const face = physical && (man === "Sal" || man === "Donnie") ? paintedEdge(world, man, thing) : inReach && man === "Sal" && world.shop?.hair?.salBald &&
            (centreZone === "skin" || centreZone === "sides") && mem.on.has(id) && wristMatchesJoints(inputs?.hands?.[side])
            ? salToothContact(world, here, heldPose(side, thing), world.hands.more?.[side]?.thing) : null;
          const zone = face?.zone ?? (physical ? null : centreZone);
          const atHair = inReach && zone !== null;
          const cameToHair = atHair && !mem.zoneAt.has(id);
          const was = mem.zoneAt.get(id);
          const toOtherPart = atHair && man !== null && zone !== null && was !== undefined && toAnotherPart(man, was, zone);
          // HAIR, NOT SKIN (B11140): his skin and Sal's bald top are no hair. The cut's voice is for hair alone.
          const inHair = atHair && zone !== "skin" && zone !== "bald";
          // The visible tool can be pushed over 15 cm by a moving head even
          // though the player holds still. Measure withdrawal at the real wrist.
          const more = world.hands?.more?.[side];
          const wrist = isPlace(more?.real?.p) ? more.real.p : here;
          let grip = mem.clipKept.get(id);
          const handoff = grip !== undefined && grip.side !== side;
          if (worked || handoff || !mem.on.has(id)) {
            mem.clipKept.delete(id);
            grip = undefined;
          }
          if (grip) withdraw(grip.at, wrist);
          // Where the blade is on the tick the hand comes to stand, in each man's head's own axes as drawn.
          const stoodNow = (): { blade: Vec3; own: Partial<Record<ManName, Vec3>> } => {
            const own: Partial<Record<ManName, Vec3>> = {};
            for (const m of Object.keys(world.men ?? {}) as ManName[]) {
              const d = drawnHeadOf(world, m, here);
              if (d !== FAR && d !== null) own[m] = inHeadsAxes(d, here);
            }
            return { blade: [here[0], here[1], here[2]], own };
          };
          if (man !== null && zone !== null && atHair && mem.on.has(id)) {
            const part = man + "." + zone;
            // If he turns another part of his head into a stationary blade,
            // that isn't a stroke. Leave the new zone available for the next
            // movement by the player. v includes the turn of the real wrist.
            const resting = isPlace(more?.v) && Math.hypot(...more.v) <= REST_HAND_MPS;
            // ONE PASS (B11201): since the blade came on his head, (1) hair the pass has cut is not heard again
            // (his grey once cut is raised as his skin: MEASURED, one stroke at 0.04 m a second up Sal's side gave
            // his skin three times, once over the grey it had cut, and Sal took three fines); (2) a hand slower
            // than the hands' rest is not heard again at a part the pass has been heard at, however far it has
            // gone on his head (under that speed his move and the hand's are not told apart for certain: MEASURED
            // without it, the same stroke gave his scalp three times and his bald top twice, the last of each as
            // he moved under the leaving blade).
            // A hand faster than the rest is heard again where it has left the kept place, as before (to Donnie's
            // crown and back: the skin of his face twice). A new coming, off his head and on it again, likewise.
            const again = grip?.at.has(part) === true || (grip?.pass.has(part) === true && (resting || inHair));
            // WHO MOVED (B11177, B11190): a slow stroke on purpose is under REST_HAND_MPS too (MEASURED: the
            // mullet-to-brow row of tests/shop.clipzone.test.ts leads the wrist at 0.04 m a second, and his skin
            // was never heard). So the new part is HIS doing only when the hand rests (`resting`) AND the hand
            // led the blade less than half of the way it has gone over his head since the clippers were last
            // heard in this grip. The way is read in his head's own axes: from where the blade was then (`own`)
            // to where it is now. The hand's share of it is the real wrist's way since, along it (`led` less
            // `carried`: the visible tool can be pushed by his head, the real wrist is not); the rest is his
            // (his move, and his push). No new number: a share of one way against its half, under the lead's bar.
            // NOT THE LENGTHS OF THE TWO WAYS (the B11177 candidate): Sal turns his head when his skin is heard,
            // and his turn is longer than a stroke (MEASURED, the bald-top-down row: 0.126 m against 0.079 m
            // with the hand led at 0.125 m a second, his sides heard 23 ticks late; led at 0.04 m a second his
            // grey was under the blade 71 ticks and never heard). A turn across the stroke takes none of it.
            // Where his head is not given as drawn, or too far to be asked, the way cannot be read: the lead's
            // bar alone decides, as before (MEASURED: Donnie leans his mullet into still clippers so, tick 2212).
            const last = grip?.heard;
            const drawnNow = last !== undefined && last.man === man ? drawnHeadOf(world, man, here) : null;
            const hisSince = (from: { wrist: Vec3; blade: Vec3; own: Vec3 } | undefined): boolean => {
              if (from === undefined || drawnNow === FAR || drawnNow === null) return true;
              const carried = inHeadsAxes(drawnNow, from.blade);
              const led = inHeadsAxes(drawnNow, [from.blade[0] + wrist[0] - from.wrist[0], from.blade[1] + wrist[1] - from.wrist[1], from.blade[2] + wrist[2] - from.wrist[2]]);
              const now = inHeadsAxes(drawnNow, here);
              const way: Vec3 = [now[0] - from.own[0], now[1] - from.own[1], now[2] - from.own[2]];
              const mine = (led[0] - carried[0]) * way[0] + (led[1] - carried[1]) * way[1] + (led[2] - carried[2]) * way[2];
              return mine * 2 <= way[0] * way[0] + way[1] * way[1] + way[2] * way[2];
            };
            // THE SLOW STROKE ON FROM A REST (B11201, the lead's of 9:37 PM MT): "after the hand has genuinely
            // rested, ignore travel before that rest". `rested` is where the real wrist stood when a part was
            // first found to be his doing; while the wrist is within a resting hand's jitter of that place
            // (HELD_AT_AXIS.nearAxisM, the table's band for a hand that jitters: no new number) the hand rests:
            // nothing is heard, and the way he carried the blade over his head is forgotten (`blade`, `own` are
            // taken again; `wrist` is not, so the hand's own way since the rest adds up, signed). Past that band
            // the hand has gone on of itself: the same share, of the way since the rest.
            // MEASURED before: kept 500 ticks while his head turned 164 mm under the blade, then led on at
            // 0.04 m a second for 120 mm: nothing was heard (his turn outweighed the stroke).
            const rest = grip?.rested !== undefined && grip.rested.man === man ? grip.rested : undefined;
            // ALONG HIS HEAD (B11223: "withdrawal straight away from his head alone is NOT a second touch"): the
            // real wrist's way from a place, less its part straight off or on his head (the line from the middle
            // of his head as drawn to the blade). A hand drawn straight off him has gone no way along him.
            const middle = drawnNow !== FAR && drawnNow !== null ? drawnNow.p : null;
            const alongHim = (from: Vec3): number => {
              const d: Vec3 = [wrist[0] - from[0], wrist[1] - from[1], wrist[2] - from[2]];
              if (middle === null) return Math.hypot(d[0], d[1], d[2]);
              const r: Vec3 = [here[0] - middle[0], here[1] - middle[1], here[2] - middle[2]];
              const rr = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
              if (!(rr > 0)) return Math.hypot(d[0], d[1], d[2]);
              const k = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / rr;
              return Math.hypot(d[0] - r[0] * k, d[1] - r[1] * k, d[2] - r[2] * k);
            };
            const atRest = rest !== undefined && alongHim(rest.wrist) <= HELD_AT_AXIS.nearAxisM;
            // WHERE THE HAND STANDS (`stand`; B11215, B11223, B11248): one place, the real wrist's where the hand came
            // to rest: on the first tick it is slower than the hands' rest after a tick it was faster, or, for a hand
            // that was never faster, on the first such tick it is within a resting hand's jitter (HELD_AT_AXIS.nearAxisM,
            // the table's band: no new number) of the place that trails it (`trailed`: a hand that goes on one way,
            // however slowly, is past that band on every tick; a hand that stops or turns back is within it).
            // The place does not move while the wrist is within that band of it ALONG HIS HEAD: a wrist that trembles
            // about the place it came to rest at, slowly or in fast small steps, stands, and a part that comes under
            // the blade then is his doing ("no repeat fees for jitter"). A wrist past the band has gone: it strokes,
            // and the new part is heard: at once if the hand is faster than the hands' rest, by its share of the way
            // since it stood if it is slower.
            // MEASURED before (d700ba03e): the hand was held to rest about the wrist's place on the tick a part was
            // first found his doing, wherever in its trembling that was; a wrist trembling 9 mm each way about its
            // place was 10.08, 10.40 and 10.27 mm from such a place on three ticks, past the band, and was heard
            // (Sal's grey tick 1416; his scalp tick 1356, his bald top tick 2343).
            // A hand that comes fast and turns within the band has not stood (tests/shop.clipzone.test.ts, the row
            // run up from his grey: MEASURED his scalp heard 6 ticks late when it was held to).
            const lastHere = last !== undefined && last.man === man ? last : undefined;
            const near = lastHere !== undefined && Math.hypot(wrist[0] - lastHere.trail[0], wrist[1] - lastHere.trail[1], wrist[2] - lastHere.trail[2]) <= HELD_AT_AXIS.nearAxisM;
            const standWas = grip?.stand;
            if (grip !== undefined) {
              if (grip.stand !== undefined && alongHim(grip.stand) > HELD_AT_AXIS.nearAxisM) grip.stand = grip.stood = undefined;
              if (grip.stand === undefined && resting && (grip.fast === true || near)) {
                grip.stand = [wrist[0], wrist[1], wrist[2]];
                grip.stood = stoodNow();
                if (grip.heard !== undefined) grip.heard = { ...grip.heard, trail: grip.stand };
              }
              grip.fast = !resting;
            }
            const stand = grip?.stand;
            const stands = stand !== undefined;
            const byHim = stands || (hisSince(last) && (rest === undefined || atRest || hisSince(rest)));
            const byHimFast = lastHere !== undefined && middle !== null && stands;
            // A COMING TO A HAND THAT STANDS (B11248, a private try): with no kept contact left in this grip (a stroke
            // took the wrist off them and ended off his head), his head turned into the standing hand was heard as
            // a coming. MEASURED: the wrist 2.42 mm and 0.00 mm from its standing place, Sal's scalp heard ticks
            // 2763 and 2493, the first of them the third use: $10 left the card.
            // A HAND THAT COMES AGAIN (B11257, a private try): with no kept contact the new part is his doing only
            // if the hand stands AND the blade's way over his head since the hand came to stand there is his by the
            // same share (`hisSince`, from the standing place): a hand that slowed and came on him of itself led
            // the blade all of that way and is heard. Off his head the hand's standing is kept by the same rule
            // (below), its whole way counted: a hand drawn off him and brought back has not stood. Here too the
            // WHOLE way from the standing place is counted, not the way along his head alone: a hand that comes
            // straight on him comes. MEASURED without (first fit, 9e8e6dfbd): slowed 60 mm short of Donnie's far ear
            // and led straight on him at 0.04 m a second, the wrist was 6 to 32 mm from where it slowed and his
            // skin, under the blade from tick 1907, was not heard; his mullet was, tick 1953.
            const stoodOwn = grip?.stood?.own[man];
            const hisSinceStood = stand === undefined || grip?.stood === undefined || stoodOwn === undefined || hisSince({ wrist: stand, blade: grip.stood.blade, own: stoodOwn });
            // Two more, from the second fit (72b75a034; tests/shop.touch-controls.test.ts, "once by each hand", was
            // RED with it: the right hand's use twice). (1) A hand that comes to stand on this very tick brought the
            // blade here itself: the standing place is to be an earlier tick's (MEASURED: tick 2299, the wrist 0.00 mm
            // from a place taken that tick, his skin held his doing). (2) The way straight OFF his head is not
            // counted, as before (B11223); the way straight ON him is (MEASURED: tick 2558, the hand drawn off him,
            // 17.37 mm in all and 8.79 mm along him, his skin heard on the retreat).
            const comeOn = (from: Vec3): number => {
              const d: Vec3 = [wrist[0] - from[0], wrist[1] - from[1], wrist[2] - from[2]];
              if (middle === null) return Math.hypot(d[0], d[1], d[2]);
              const r: Vec3 = [here[0] - middle[0], here[1] - middle[1], here[2] - middle[2]];
              return d[0] * r[0] + d[1] * r[1] + d[2] * r[2] > 0 ? alongHim(from) : Math.hypot(d[0], d[1], d[2]);
            };
            const stoodWhole = stand !== undefined && stand === standWas && comeOn(stand) <= HELD_AT_AXIS.nearAxisM;
            const movedByMan = !again && grip !== undefined && (grip.at.size > 0 || (stoodWhole && hisSinceStood)) && (resting ? byHim : byHimFast);
            if (!again && !movedByMan && (worked || handoff || came || cameToHair || toOtherPart)) {
              // A patch describes this accepted contact, never a new trigger.
              // Crossing the crown in a single pass still hears one "newhair".
              const drawnThen = drawnHeadOf(world, man, here);
              const contact = { item: "clippers", kind: "cut", man, zone } as const;
              if (drawnThen !== FAR && drawnThen !== null && man === "Donnie" && zone === "mullet") {
                // Equal thirds of the hanging hair in node X, as in faces/hair.ts.
                const x = (face?.own ?? inHeadsAxes(drawnThen, here))[0] + donnieHead.middleOwn[0]!;
                const { min, max } = DONNIE_MULLET_BOX_M;
                const dx = x - (min[0] + max[0]) / 2;
                out.push({ ...contact, [DONNIE_PATCH]: Math.abs(dx) < (max[0] - min[0]) / 6 ? 1 : dx < 0 ? 2 : 4 });
              } else if (drawnThen !== FAR && drawnThen !== null && man === "Sal" && zone === "sides") {
                out.push({ ...contact, [SAL_PATCH]: (face?.own ?? inHeadsAxes(drawnThen, here))[0] < 0 ? 2 : 4 });
              } else if (drawnThen !== FAR && drawnThen !== null && man === "Vince" && zone === "hair") {
                const patch = vincePatchAt(inHeadsAxes(drawnThen, here), drawnThen.halfM);
                out.push(patch === 1 ? contact : { ...contact, [VINCE_PATCH]: patch });
              } else {
                const patch = zone === "newhair" && man === "Sal" && drawnThen !== FAR && drawnThen !== null
                  ? grownPatchAt(inHeadsAxes(drawnThen, here), drawnThen.halfM) : 1;
                out.push(patch === 1 ? contact : { ...contact, [SAL_PATCH]: patch });
              }
              if (inHair) mem.cutting.add(id);
              if (!grip) mem.clipKept.set(id, grip = { side, at: new Map(), pass: new Set(), fast: !resting });
              remember(grip.at, part, wrist);
              grip.pass.add(part);
              // A hand that comes moving has come from behind: the trailing place begins the band behind it on
              // its own way (as it would trail had it been followed). Where the hand stands, it is that place.
              const speed = isPlace(more?.v) ? Math.hypot(...more.v) : 0;
              const behind: Vec3 = !resting && isPlace(more?.v) && speed > 0 ? trailed([wrist[0] - (more.v[0] / speed) * HELD_AT_AXIS.nearAxisM * 2, wrist[1] - (more.v[1] / speed) * HELD_AT_AXIS.nearAxisM * 2, wrist[2] - (more.v[2] / speed) * HELD_AT_AXIS.nearAxisM * 2], wrist) : [wrist[0], wrist[1], wrist[2]];
              const trail = stand ?? (lastHere !== undefined ? trailed(lastHere.trail, wrist) : behind);
              grip.heard = drawnThen !== FAR && drawnThen !== null ? { man, wrist: [wrist[0], wrist[1], wrist[2]], trail, blade: [here[0], here[1], here[2]], own: inHeadsAxes(drawnThen, here) } : undefined;
              grip.rested = undefined;
            } else if (movedByMan && grip && drawnNow !== FAR && drawnNow !== null) {
              if (rest === undefined) grip.rested = { man, wrist: stand ?? [wrist[0], wrist[1], wrist[2]], blade: [here[0], here[1], here[2]], own: inHeadsAxes(drawnNow, here) };
              else if (atRest) grip.rested = { man, wrist: rest.wrist, blade: [here[0], here[1], here[2]], own: inHeadsAxes(drawnNow, here) };
            } else if (grip && again && !resting) {
              // Faster than the rest at a part it was heard at: the trailing place and the way's beginning go with it.
              const drawnKept = drawnHeadOf(world, man, here);
              if (lastHere !== undefined && drawnKept !== FAR && drawnKept !== null) grip.heard = { man, wrist: [wrist[0], wrist[1], wrist[2]], trail: stand ?? trailed(lastHere.trail, wrist), blade: [here[0], here[1], here[2]], own: inHeadsAxes(drawnKept, here) };
            } else if (grip && again && resting) {
              remember(grip.at, part, wrist);
              // The way is read from where the hand last rested at a part it was heard at, as the kept place is
              // (the settled place, not the edge crossed on the way in: MEASURED, Donnie's cheek was heard 63 mm
              // of the hand's way before it stood, and that way was taken for a stroke 913 ticks later).
              const drawnKept = drawnHeadOf(world, man, here);
              if (drawnKept !== FAR && drawnKept !== null) grip.heard = { man, wrist: [wrist[0], wrist[1], wrist[2]], trail: stand ?? (last !== undefined && last.man === man ? trailed(last.trail, wrist) : [wrist[0], wrist[1], wrist[2]]), blade: [here[0], here[1], here[2]], own: inHeadsAxes(drawnKept, here) };
              grip.rested = undefined;
            }
            if (!movedByMan) mem.zoneAt.set(id, zone);
          } else {
            mem.zoneAt.delete(id);
            grip?.pass.clear();
            if (grip) {
              grip.rested = undefined;
              // OFF HIS HEAD THE HAND STANDS BY THE SAME RULE (B11257, a private try); there is no head to go along,
              // so the wrist's whole way from the standing place is counted, and the trailing place follows it.
              const slow = isPlace(more?.v) && Math.hypot(...more.v) <= REST_HAND_MPS;
              if (grip.stand !== undefined && dist(wrist, grip.stand) > HELD_AT_AXIS.nearAxisM) grip.stand = grip.stood = undefined;
              const nearOff = grip.heard !== undefined && dist(wrist, grip.heard.trail) <= HELD_AT_AXIS.nearAxisM;
              if (grip.stand === undefined && slow && (grip.fast === true || nearOff)) {
                grip.stand = [wrist[0], wrist[1], wrist[2]];
                grip.stood = stoodNow();
              }
              if (grip.heard !== undefined) grip.heard = { ...grip.heard, trail: grip.stand ?? trailed(grip.heard.trail, wrist) };
              grip.fast = !slow;
            }
          }
          // THE CUT'S VOICE ENDS WHEN THEY LEAVE HIS HAIR (the lead's B3537 (3); the list: "while the clippers are
          // in hair"). Switched off at his hair, the switch-off ends it (src/shop/items.ts).
          // Run from his hair on to his skin, never off his head, they have left his hair too (B11140): the cut's
          // voice ends and the motor runs on.
          if (mem.cutting.has(id) && (!inHair || !mem.on.has(id))) {
            mem.cutting.delete(id);
            if (!inHair) out.push({ item: "clippers", kind: "left_hair" });
          }
        }
        break;
      case "tonic":
        if (worked && !mem.on.has(id)) {
          mem.on.add(id);
          out.push({ item: "tonic", kind: "open" });
        } else if (man !== null && mem.on.has(id) && (worked || bottleCame)) {
          out.push({ item: "tonic", kind: "shake_on_man", man });
          mem.tonicShook.set(id, { ...mem.tonicShook.get(id), [man]: [here[0], here[1], here[2]] });
        }
        break;
      default:
        break;
    }
    // The very order the hand worked, even with several cans of one kind.
    // Keep the actions themselves identical for scripts and recorded input.
    if (orders && typeof thing.data?.bought === "string") {
      for (let n = before; n < out.length; n++) orders.set(out[n]!, thing.data.bought);
    }
    // An opened tonic at rest that he came to has not come to him yet (B13096): the coming waits.
    const waits = thing.kind === "tonic" && mem.on.has(id) && came && !stays && out.length === before;
    if (thing.kind === "tonic") {
      if (!waits || man === null) mem.tonicWaited.delete(id);
      else if (mem.tonicWaited.get(id)?.man !== man) mem.tonicWaited.set(id, { man, way: mem.tonicGone.get(id)?.way ?? 0 });
    }
    mem.at.set(id, (waits ? null : man) ?? (cameTo !== null && stillAt(world, cameTo, here) ? cameTo : null));
  }
  // Only after both grips are known can the last horn have fallen silent.
  if (wasBlasting && !mem.squeezing.left && !mem.squeezing.right)
    out.push({ item: "extinguisher", kind: "release" });
  if (streams && stream) {
    const { id, on, hit } = stream;
    const men = on && !hit.has(on) ? [on] : [];
    if (on) hit.add(on);
    const use: WorkedUse = { item: "hairspray", kind: "spray", stream: true, men };
    orders?.set(use, id);
    streams.push(use);
  }
  // A string can stay where Sal slid it. Keep the two-hand uses above independent:
  // only a lone held flame, not a second worked tool or an anonymous script flame.
  if (flame && flame.id === mem.litHeld && flame.id === world.shop?.lighterThing && flame.heldBy && world.hands[other(flame.heldBy)]?.holds === null) {
    const wick = workingEnd(flame)!.at;
    let stringAtWick = false;
    for (const t of world.things.list) {
      if (t?.kind !== "firecrackers" || t.where !== "table" || t.heldBy !== null || !t.asleep || t.data?.on !== "felt") continue;
      const order = boughtUidOf(t);
      if (!order || !(dist(wick, pointOfThing(t, [0, 0.17, 1])) <= FELT_FUSE_REACH_M)) continue;
      stringAtWick = true;
      if (mem.on.has(t.id)) continue;
      mem.on.add(t.id);
      const use: WorkedUse = { item: "firecrackers", kind: "light_string" };
      orders?.set(use, order);
      out.push(use);
      break;
    }
    const motor = stringAtWick ? null : motorAtWick(world, flame, wick, mem);
    if (motor && flightStaysOverTheTop(motor, secondsToTicks(ROCKET_FLIGHT.seconds, c), true)) {
      const use: WorkedUse = { item: "bottle_rocket", kind: "launch", thing: motor.id, mounted: true };
      mem.on.add(motor.id);
      orders?.set(use, motor.id);
      out.push(use);
    }
  }
  // The boombox's keys under a fingertip (kit/13-SHOP.md, section 5: "Press play, stop, eject").
  const pressed = keysPressed(world, mem.keyOn, orders);
  for (let i = 0; i < pressed.length; i++) out.push(pressed[i]);
  return out;
};

interface HeardPour {
  man: ManName;
  act: HeardAct;
  order: string | null;
}

// A steady tilt can drain the neck long after the last "spill" (glass.ts).
// Only a current, uninterrupted pour to ground has a free column. In particular
// a full receiving glass also writes wetTick, but at its own foot (pour.ts).
const underPour = (world: Readonly<World>, thing: Thing): ManName | null => {
  const d = thing.data, tick = world.tick;
  if (d?.pourTick !== tick || d.wetTick !== tick || d.sipTick === tick || d.pourInTick === tick ||
      typeof d.wetY !== "number" || !Number.isFinite(d.wetY) || !isOpen(thing)) return null;
  const lip = mouthPointOf(thing);
  if (d.wetX !== lip[0] || d.wetZ !== lip[2] || !(lip[1] > d.wetY)) return null;
  const end: Vec3 = [lip[0], d.wetY, lip[2]];
  let first = 1, hit: ManName | null = null;
  for (const man of MEN) {
    const h = drawnHeadOf(world, man, lip);
    if (!h || h === FAR) continue;
    // In unit-head coordinates, the first contact is half a chord before
    // the closest point on the line. Only count entries on the falling segment.
    const unit = (at: Vec3): Vec3 => {
      const p = inHeadsAxes(h, at);
      return [p[0] / h.halfM[0], p[1] / h.halfM[1], p[2] / h.halfM[2]];
    };
    const from = unit(lip), path = sub(unit(end), from);
    const length2 = dot(path, path);
    if (!(length2 > 0)) continue;
    const mid = -dot(from, path) / length2;
    const closest = add(from, scale(path, mid));
    const half2 = 1 - dot(closest, closest);
    if (half2 < 0) continue;
    const entry = mid - Math.sqrt(half2 / length2);
    if (entry >= 0 && entry < first) {
      first = entry;
      hit = man;
    }
  }
  return hit;
};

/** A fresh spill or a still-running pour (addendum 001 §4, start to stop). */
export const poursHeard = (world: Readonly<World>, mem: WorkMemory, c?: ShowcaseConfig): HeardPour[] => {
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  const out: HeardPour[] = [];
  // Track only pours that reached someone. A miss, sip, glass or airborne
  // catch can keep the stream alive without attributing another contact.
  // Test the quiet gap before counting this tick's flow (table/pour.ts).
  const gap = secondsToTicks(POUR.gapSeconds, c);
  for (const [id, pour] of mem.poured) {
    const vessel = world.things?.list?.find(t => t.id === id);
    if (pour.spillGrip !== undefined && vessel?.data?.pourTick !== world.tick) {
      // No stream clock: a legacy row stays answered only for that hold.
      if (!vessel?.heldBy || world.hands?.[vessel.heldBy]?.holds !== id) mem.poured.delete(id);
    } else if (!vessel || world.tick - pour.lastFlow > gap) mem.poured.delete(id);
    else if (vessel.data?.pourTick === world.tick) {
      pour.lastFlow = world.tick;
      delete pour.spillGrip;
    }
  }
  const hear = (thing: Thing, side: HandSide, man: ManName | null) => {
    if (!man || thing.where !== "hand" || thing.heldBy !== side) return;
    // A legacy spill row can be the only evidence available. Keep its
    // grip distinction only until we have a real stream to follow.
    const spillGrip = thing.data?.pourTick === world.tick ? undefined : world.hands?.more?.[side]?.grabbedAt ?? -1;
    let pour = mem.poured.get(thing.id);
    if (!pour || (pour.spillGrip !== undefined && pour.spillGrip !== spillGrip)) {
      pour = { lastFlow: world.tick, men: new Set() };
      if (spillGrip !== undefined) pour.spillGrip = spillGrip;
      mem.poured.set(thing.id, pour);
    }
    if (pour.men.has(man)) return;
    pour.men.add(man);
    const whiskey = thing.kind === "whiskey_bottle";
    const order = whiskey && thing.where === "hand" && thing.heldBy === side && !thing.data?.broken &&
      boughtUidOf(thing) === thing.id ? thing.id : null;
    out.push({ man, order, act: whiskey ? { use: { item: "whiskey_bottle", kind: "pour_on_man", man } } : { hand: { kind: "drink_splash", man, soundId: "liquid.poured" } } });
  };
  for (const row of rows) {
    if (!row || row.what !== "spill") continue;
    const side = SIDES.find((s) => world.hands?.[s]?.holds === row.id);
    if (side === undefined) continue;
    const thing = world.things.list.find((t) => t.id === row.id);
    if (!thing) continue;
    // A glass intercepts this tick's flow even when full: overflow lands at its foot.
    // Leave the same grip free to splash a man later (pourTo outlives the flow).
    const d = thing.data;
    if (d?.pourTick === world.tick && (d.sipTick === world.tick || d.pourInTick === world.tick)) continue;
    const held = world.hands?.more?.[side]?.thing?.p;
    hear(thing, side, manAt(world, isPlace(held) ? held : thing.p));
  }
  for (const side of SIDES) {
    const id = world.hands?.[side]?.holds;
    if (!id || rows.some(row => row?.what === "spill" && row.id === id)) continue;
    const thing = world.things?.list?.find(t => t.id === id);
    if (!thing || thing.where !== "hand" || thing.heldBy !== side) continue;
    hear(thing, side, underPour(world, thing));
  }
  return out;
};

// ---- a bare hand on a man (kit/13-SHOP.md, section 6) ----
//
// The hands keep the clay hand out of a man: the upright solid round his seat (src/scenes/table/things.ts,
// MEN_SOLIDS) and the balls of his head and body (src/hands/table-port.ts) stop it, and the hands say by whom
// (world.hands.more[side].blockedBy.man, on the join since their 79d5ad54). The shop names the man: first by its own
// measure, the player's real wrist (more.real) against each man's head, held back or not (the lead's B2863, 4, and
// B2896): the ellipsoid of his head AS DRAWN grown by HEAD_MARGIN_M (headDrawn, B2949; a man whose system writes
// none has no head by this measure); then, for the
// rest of him, by the hands' word, taken as the witness that the hand met him and for nothing else: his part, the
// speed and the fist are the shop's own to measure (the height over the middle of his head, more.v,
// Inputs.hands[side].curl). Where the hands' ball of a head stands off the head as drawn a hand on a crown is held
// back by nothing, and the shop's own measure alone hears it.
//
// THE DEFAULTS TAKEN HERE (the shop's builder, Dec 7, 2026; each is the lead's to move):

/** The length of a hand: fingers that close with the wrist no further than this from a man's own glass have closed on it (grabsHeard). */
export const HAND_LENGTH_M = 0.2;
/** At or over this speed a hand that lands is a slap (open) or a fist (closed); under it, a pat. Metres a second. */
export const FAST_HAND_MPS = 2;
/**
 * A real wrist at least this far over the middle of a man's head is on the crown of his head; one no lower than
 * CHEEK_BELOW_EYES_M under it is at his cheek. The middle and the way up are those of his head as drawn
 * (overMiddle, below). The names keep "eyes" from the day the heights were read from the eyes of the layout.
 */
export const CROWN_OVER_EYES_M = 0.05;
export const CHEEK_BELOW_EYES_M = 0.15;
/**
 * How far over the middle of a man's head as drawn a place is, metres, along the drawn head's own up (headDrawn).
 */
const overMiddle = (world: Readonly<World>, man: ManName, at: Vec3): number => {
  const drawn = drawnHeadOf(world, man, at);
  // Too far from his head for it to be asked for: over no part of it (a hand held back at the rest of him).
  if (drawn === FAR) return -Infinity;
  // His head not given as drawn: over no part of it either (a hand the hands hold back at him is a pat).
  return drawn ? inHeadsAxes(drawn, at)[1] : -Infinity;
};
/**
 * THE MARGIN OF THE TOUCH ZONE on a head given as drawn (the lead's B2949, 2), metres: a real wrist inside the
 * drawn head's ellipsoid grown by this on every axis is on his head, held back or not. The reason for the number:
 * the lead's rows say a wrist 20 mm from the drawn skin is said and one 150 mm from it is not. By the lead's
 * B2948 the slice's middle may stand up to 15 mm from the drawn head's and the ellipsoid up to 20 mm from the
 * drawn skin. So the margin must be over 20 + 15 + 20 = 55 mm for the near rows to be said with both bars
 * against them, and under 150 - 15 - 20 = 115 mm for the far rows to stay unsaid: 85 mm is the middle of the two.
 * tests/shop.drawnhead.test.ts holds the rows, at the crown, a temple and the nape, on both tiers.
 * What the rows themselves hold (MEASURED Dec 7, 2026, by changing the number; rough 6:19 to 6:20 PM, film 6:51 to
 * 6:58 PM MT, halfM 164.3, 242.9, 182.1 mm): at 0 two rows of each tier fail (crown and temple at 20 mm); at 0.03
 * and at 0.14 none on either tier; at 0.2 four rough rows and five film rows fail. The true edges, between 0 and
 * 0.03 below and between 0.14 and 0.2 above, are UNKNOWN (src/shop/HEARS.md).
 */
export const HEAD_MARGIN_M = 0.085;
/**
 * THE CLIPPERS' BLADE, metres from the middle of the clippers to the far edge of the blade: MEASURED from
 * src/shop/props3d.ts, buildClippers (the blade's box stands at z 0.050 and is 0.018 deep: 0.059).
 */
export const CLIPPERS_BLADE_M = 0.06;
// B11152. buildClippers in props3d.ts: 36 mm of metal on a 103 mm model
// (-44 to +59). draw3d.ts scales along its length. The side switch makes
// the whole thing wider than the teeth. Check the mesh on both tiers.
export const CLIPPERS_HALF_EDGE_M = kindOf("clippers").size[2] * (18 / 103);
// props3d.buildClippers, millimetres: bounds X [-18,21], Z [-44,59].
// draw3d centres X/Z and places the base half a kind height below centre.
// The 36 x 6 mm metal face is centred at (0,9,59) before that transform.
const clipSize = kindOf("clippers").size;
const clipMM = clipSize[2] / 103;
export const CLIPPERS_FACE_M: Vec3 = [-1.5 * clipMM, 9 * clipMM - clipSize[1] / 2, clipSize[2] / 2];
export const CLIPPERS_HALF_THICKNESS_M = 3 * clipMM;

// A wrist moved independently of its skeleton supplies a point, not an
// aim. Don't recover a rejected turn via Sal's legacy tooth test. A hand
// without joint data can still supply its own held pose as before.
const wristMatchesJoints = (raw: Inputs["hands"][HandSide] | undefined): boolean =>
  !raw?.joints || (isPlace(raw.wrist?.p) && dist(raw.wrist.p, raw.joints) <= 1e-5);

// Only a coherent, seated hand has supplied a cutting orientation. A legacy
// grip point by itself says nothing about which way the teeth face. Compare
// wrist-local and room turns up to sign, allowing pose rounding only.
const playerClippers = (w: Readonly<World>, input: Readonly<Inputs> | undefined, side: HandSide, tool: Thing): boolean => {
  const raw = input?.hands?.[side], h = w.hands[side], m = w.hands.more?.[side];
  if (!raw?.tracked || !h.tracked || raw.holds !== tool.id || isBodied(raw) || w.hands.more?.bodyWithHead ||
      input?.stereoView !== undefined || tool.where !== "hand" || tool.heldBy !== side ||
      !m?.thing || !m.thingInHand || m.recovering || m.recoveryStep || m.awaitingOpen) return false;
  const valid = (p: Pose) => isPlace(p?.p) && Array.isArray(p.q) && p.q.length === 4 &&
    p.q.every(Number.isFinite) && Math.abs(Math.hypot(...p.q) - 1) < 1e-5;
  if (![h.wrist, m.thing, m.thingInHand, tool, raw.wrist].every(valid)) return false;
  if (!wristMatchesJoints(raw)) return false;
  const q = qMul(h.wrist.q, m.thingInHand.q);
  const same = (a: Pose) => Math.abs(q.reduce((sum, n, i) => sum + n * a.q[i]!, 0)) > 1 - 1e-6;
  return dist(add(h.wrist.p, rot(h.wrist.q, m.thingInHand.p)), m.thing.p) < 1e-5 && same(m.thing) && same(tool);
};

// Test the table's final metal rectangle, not the casing, and never grow
// the head by a second allowance. If a flat edge crosses several cells, take
// one painted point nearest the face centre. A miss is not a skin event.
const paintedEdge = (w: Readonly<World>, man: "Sal" | "Donnie", pose: Pose) => {
  const h = drawnHeadOf(w, man, pose.p);
  if (!h || h === FAR || outOfHead(h, pose.p, 0) <= 1 || !atHairOf(w, man, pose.p)) return null;
  let closest = Infinity, paint: Vec3 | undefined, skin: Vec3 | undefined;
  for (let x = -6; x <= 6; x++) for (let y = -1; y <= 1; y++) {
    const dx = x / 6 * CLIPPERS_HALF_EDGE_M, dy = y * CLIPPERS_HALF_THICKNESS_M;
    const at = add(pose.p, rot(pose.q, add(CLIPPERS_FACE_M, [dx, dy, 0])));
    const own = inHeadsAxes(h, at);
    // The hanging mullet has its own geometry beyond the scalp. Do not
    // give its box the centre test's 60 mm allowance a second time.
    const inMullet = man === "Donnie" && own.every((v, i) => {
      const n = v + donnieHead.middleOwn[i]! - (i === 2 ? DONNIE_HEAD_NODE_Z_M : 0);
      return n >= DONNIE_MULLET_BOX_M.min[i]! && n <= DONNIE_MULLET_BOX_M.max[i]!;
    });
    if (!inMullet && outOfHead(h, at, 0) > 1) continue;
    if (man === "Sal" && salsPartAt(own, h.halfM) === "bald") continue;
    if (!inMullet && !hairAt(man, man === "Sal" ? "grey" : "hair", own, h.halfM)) {
      skin ??= own;
    } else if (dx * dx + dy * dy < closest) {
      closest = dx * dx + dy * dy;
      paint = own;
    }
  }
  if (paint) return { own: paint, zone: man === "Sal" ? "sides" as const : "mullet" as const };
  return skin ? { own: skin, zone: "skin" as const } : null;
};

// B11140: skin must not take grey off. Resolve a disagreement only when
// the actual cutting end enters the head from outside and the face reads
// as one part, on one side. Never infer an aim from a loose thing's turn.
const salToothContact = (world: Readonly<World>, here: Vec3, pose: Pose, held: Pose | null | undefined) => {
  if (pose !== held || !isPlace(pose.p) || !pose.q.every(Number.isFinite) ||
      Math.abs(Math.hypot(...pose.q) - 1) > 1e-5) return null;
  const h = drawnHeadOf(world, "Sal", here);
  if (h === null || h === FAR || outOfHead(h, here, 0) <= 1) return null;
  const tip = add(here, rot(pose.q, CLIPPERS_FACE_M));
  if (outOfHead(h, tip, 0) > 1) return null;
  const own = inHeadsAxes(h, tip);
  const grey = hairAt("Sal", "grey", own, h.halfM);
  const across = rot(pose.q, [CLIPPERS_HALF_EDGE_M, 0, 0]);
  const up = rot(pose.q, [0, CLIPPERS_HALF_THICKNESS_M, 0]);
  for (const y of [-1, 0, 1]) {
    const row = add(tip, scale(up, y));
    for (let x = -6; x <= 6; x++) {
      const sample = inHeadsAxes(h, add(row, scale(across, x / 6)));
      if (sample[0] * own[0] <= 0 || salsPartAt(sample, h.halfM) === "bald" ||
          hairAt("Sal", "grey", sample, h.halfM) !== grey) return null;
    }
  }
  return { own, zone: grey ? "sides" as const : "skin" as const };
};
/** A slow hand on a man has come to rest at or under this speed, metres a second: where it rests names the act. */
export const REST_HAND_MPS = 0.1;
/** A hand that let a thing go is not heard on a man for this long after, seconds: the follow-through of a throw is not a pat. */
export const FOLLOW_THROUGH_SECONDS = 1;
/** A hand that came off a man is not heard on a man again for this long, seconds: one landing is one act. */
export const TOUCH_AGAIN_SECONDS = 0.5;

// ---- a man's own things by their places (kit/13-SHOP.md, section 6: "Takes hold of a man's own things: cigar,
// toothpick, chain"; script/shop_events.json: hands.jacket.vince; the lead's B8059, Dec 15, 2026) ----
//
// None of the four is a thing of world.things. WHERE EACH IS:
//   Sal's cigar       world.men.Sal.headDrawn.cigar.p, his own system's word of where it is drawn (in his mouth
//                     or in his hand; the lead's B3208 (2)). No sum of the shop's: where he gives none, none.
//   Vince's toothpick world.men.Vince.own.toothpick, else headDrawn.mouth, else the shop's sum.
//   Donnie's chain    world.men.Donnie.own.chain, else the shop's sum.
//   Vince's jacket    world.men.Vince.own.jacket, else the shop's sum.
// `own` is the lead's key of 5444f1c76 (room space, metres, as drawn this tick, written by the man's own system);
// until a man writes it the place is THE SHOP'S SUM from his head as drawn, in the head's own axes (+y up, +z out
// of his face), STATED by this builder and read from no bone:
//   toothpick  on the front of the head, 0.4 of its half height under its middle;
//   chain      0.08 m under the bottom of the head, half the head's half depth forward (the front of his neck);
//   jacket     0.22 m under the bottom of the head, 0.10 m to his left, 0.4 of the half depth forward (his lapel).

/** One of a man's own things and where it is. `byBone`: the place is the man's own word, not the shop's sum. */
export interface OwnPlace {
  readonly man: ManName;
  readonly thing: "cigar" | "toothpick" | "chain" | "jacket";
  readonly p: Vec3;
  readonly byBone: boolean;
}
/** An open hand at rest this near Vince's jacket's place by bone rests on it, metres. */
export const OWN_REST_M = 0.12;

const turnedBy = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const c1: Vec3 = [y * v[2] - z * v[1], z * v[0] - x * v[2], x * v[1] - y * v[0]];
  const c2: Vec3 = [y * c1[2] - z * c1[1], z * c1[0] - x * c1[2], x * c1[1] - y * c1[0]];
  return [v[0] + 2 * (w * c1[0] + c2[0]), v[1] + 2 * (w * c1[1] + c2[1]), v[2] + 2 * (w * c1[2] + c2[2])];
};

/** The places of the men's own things on this tick: every one that can be said. */
export const ownPlacesOf = (world: Readonly<World>): OwnPlace[] => {
  const out: OwnPlace[] = [];
  const drawn = (man: ManName) => {
    const h = world.men?.[man]?.headDrawn;
    return h && isPlace(h.p) && isPlace(h.halfM) && Array.isArray(h.q) && h.q.length === 4 && h.q.every((n) => typeof n === "number" && Number.isFinite(n)) ? h : null;
  };
  const ownOf = (man: ManName, key: "toothpick" | "chain" | "jacket"): Vec3 | null => {
    const p = (world.men?.[man] as { own?: Record<string, unknown> } | undefined)?.own?.[key];
    return isPlace(p) ? p : null;
  };
  const sum = (man: ManName, v: (half: Vec3) => Vec3): Vec3 | null => {
    const h = drawn(man);
    if (!h) return null;
    const r = turnedBy(h.q, v(h.halfM));
    return [h.p[0] + r[0], h.p[1] + r[1], h.p[2] + r[2]];
  };
  const cigar = drawn("Sal")?.cigar?.p, lostCigar = world.men?.Sal?.replacingCigar;
  if (isPlace(cigar) && (!lostCigar || lostCigar.seated)) out.push({ man: "Sal", thing: "cigar", p: cigar, byBone: true });
  const pick = ownOf("Vince", "toothpick") ?? (isPlace(drawn("Vince")?.mouth) ? (drawn("Vince")!.mouth as Vec3) : null);
  const pickSum = pick ?? sum("Vince", (half) => [0, -0.4 * half[1], half[2]]);
  const lostPick = world.men?.Vince?.replacingPick;
  if (pickSum && (!lostPick || lostPick.seated)) out.push({ man: "Vince", thing: "toothpick", p: pickSum, byBone: pick !== null });
  const chain = ownOf("Donnie", "chain");
  const chainSum = chain ?? sum("Donnie", (half) => [0, -(half[1] + 0.08), 0.5 * half[2]]);
  if (chainSum) out.push({ man: "Donnie", thing: "chain", p: chainSum, byBone: chain !== null });
  const jacket = ownOf("Vince", "jacket");
  const jacketSum = jacket ?? sum("Vince", (half) => [0.1, -(half[1] + 0.22), 0.4 * half[2]]);
  if (jacketSum) out.push({ man: "Vince", thing: "jacket", p: jacketSum, byBone: jacket !== null });
  return out;
};

/** The man's own thing nearest `at`, no further than `reach`, or null. */
const ownThingAt = (world: Readonly<World>, at: Vec3, reach: number): OwnPlace | null => {
  let best: OwnPlace | null = null;
  let least = reach;
  for (const place of ownPlacesOf(world)) {
    const d = dist(at, place.p);
    if (d <= least) {
      least = d;
      best = place;
    }
  }
  return best;
};

/** The cigar cutter's ring this near a man's finger, cigar or toothpick is held to it, metres. */
export const CUTTER_REACH_M = 0.08;

/**
 * THE CIGAR CUTTER HELD TO A MAN (script/shop_events.json, hands.cutter.<man>: "The player holds the cigar cutter
 * to <man>'s finger, cigar or toothpick"; kit/13-SHOP.md, section 6; the lead's B8059: before it no hand said this,
 * only a press). The table's own cutter (kind `cigar_cutter`) in a hand of the player's, its middle within
 * CUTTER_REACH_M of one of a man's two hands (world.men.<man>.handL, handR), of Sal's cigar or of Vince's toothpick
 * (ownPlacesOf). Heard once when it comes to him, and not again within TOUCH_AGAIN_SECONDS of leaving him.
 * B11159: at a fine Sal reaches back to collect the next stack. Without a movement by the player this
 * retriggered the very same fine every 408 ticks. A release or a retreat by more than the contact radius
 * rearms the gesture. Keep the original point, not the live position of the prop or of the man's hand.
 */
export const cutterHeard = (world: Readonly<World>, tick: number, tickHz: number, mem: WorkMemory): HandOnManAction[] => {
  const out: HandOnManAction[] = [];
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  for (const side of SIDES) {
    const id = world.hands?.[side]?.holds;
    const cutter = typeof id === "string" ? list.find((t) => t.id === id && t.kind === "cigar_cutter") : undefined;
    let man: ManName | null = null;
    const kept = mem.cutterKept[side];
    if (!cutter) kept.clear();
    if (cutter && isPlace(cutter.p)) {
      withdraw(kept, cutter.p);
      let least = CUTTER_REACH_M;
      const near = (name: ManName, p: unknown) => {
        if (!isPlace(p)) return;
        const d = dist(cutter.p, p);
        if (d <= least) {
          least = d;
          man = name;
        }
      };
      for (const name of MEN) {
        near(name, world.men?.[name]?.handL);
        near(name, world.men?.[name]?.handR);
      }
      for (const place of ownPlacesOf(world)) if (place.thing === "cigar" || place.thing === "toothpick") near(place.man, place.p);
    }
    const was = mem.cutterAt[side];
    if (cutter && man !== null && man !== was && !kept.has(man) && tick - mem.cutterEndedAt[side] >= TOUCH_AGAIN_SECONDS * tickHz) {
      out.push({ kind: "cigar_cutter", man });
      kept.set(man, [...cutter.p]);
    }
    if (man === null && was !== null) mem.cutterEndedAt[side] = tick;
    mem.cutterAt[side] = man;
  }
  return out;
};

/**
 * The hands on a man of this tick: an empty hand of the player whose real wrist came inside a man's head as the
 * shop measures it (his drawn head's ellipsoid grown by HEAD_MARGIN_M), or
 * that the hands began to hold back at a man's seat.
 * A fast hand is named on the tick it lands: a closed fist is `fist` wherever it lands, an open hand at the cheek a
 * slap. A slow hand is named where it comes to rest on him, or where it was when it left him: on the crown it is
 * Sal's head or the man's hair, anywhere else a pat. Reads world.hands and the tick's inputs; writes `mem` alone.
 */
export const touchesHeard = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined, tick: number, tickHz: number, mem: WorkMemory): HandOnManAction[] => {
  const out: HandOnManAction[] = [];
  for (const side of SIDES) {
    const st = world.hands?.[side];
    const more = world.hands?.more?.[side];
    const real = more?.real?.p;
    const v = more?.v;
    const speed = isPlace(v) ? Math.hypot(v[0], v[1], v[2]) : 0;
    const fast = Math.max(speed, mem.speedWas[side]);
    mem.speedWas[side] = speed;
    // Neither a lost wrist nor its still-closed return is a new landing on a man.
    const unavailable = st?.tracked === false || more?.awaitingOpen === true;
    if (unavailable) {
      mem.slowOn[side] = null;
      mem.resumedAt[side] = "waiting";
    } else if (isPlace(real)) {
      const at = mem.resumedAt[side];
      if (at === "waiting") mem.resumedAt[side] = [...real];
      else if (at && dist(at, real) > HELD_AT_AXIS.nearAxisM) mem.resumedAt[side] = null;
    }
    let man: ManName | null = null;
    const threw = more !== undefined && Number.isInteger(more.letGoAt) && more.letGoAt >= 0 && tick - more.letGoAt < FOLLOW_THROUGH_SECONDS * tickHz;
    // (a hand at the glass he drinks from is on his head only inside the head itself: `atCarriedGlass`, below)
    const atGlass = st && more && !unavailable && st.holds === null && !threw && isPlace(real) ? atCarriedGlass(world, real, tick) : null;
    if (st && more && !unavailable && st.holds === null && !threw && isPlace(real)) {
      // On his head by the shop's own measure, held back or not: the real wrist inside the ellipsoid of his head as
      // drawn, grown by HEAD_MARGIN_M. A man whose head is not given as drawn has none by this measure.
      let least = 1;
      for (const name of MEN) {
        const drawn = drawnHeadOf(world, name, real, false);
        const out = drawn === FAR || drawn === null ? Infinity : atGlass?.man === name ? (outOfHead(drawn, real, 0) <= 1 ? outOfHead(drawn, real, HEAD_MARGIN_M) : Infinity) : outOfHead(drawn, real, HEAD_MARGIN_M);
        if (out <= least) {
          least = out;
          man = name;
        }
      }
      // The clay fingers can be stopped on the outside of his face or
      // his drinking hand before the wrist reaches the glass. Do not
      // turn that clearance into a pat. A wrist inside his actual head
      // already counted above, as does contact with a different man.
      const block = more.blockedBy;
      if (man === null && block && isManName(block.man) && atGlass?.man !== block.man) man = block.man;
    }
    // WHETHER THE HAND HAS LEFT HIM (the lead's B8441) is not asked of the glass: a hand at the glass he drinks
    // from is on no man above, but while his face holds it back there, or it is within the margin of his head as
    // drawn, it has not left him. The hold's memory and a waiting landing end when it leaves, by this.
    let withHim: ManName | null = man;
    if (withHim === null && atGlass && st && more && isPlace(real)) {
      const drawn = drawnHeadOf(world, atGlass.man, real, false);
      if (more.blockedBy?.man === atGlass.man || (drawn !== FAR && drawn !== null && outOfHead(drawn, real, HEAD_MARGIN_M) <= 1)) withHim = atGlass.man;
    }
    const slow = (on: ManName, at: Vec3): HandOnManAction => (overMiddle(world, on, at) >= CROWN_OVER_EYES_M ? (on === "Sal" ? { kind: "head_pat", man: on } : { kind: "hair_ruffle", man: on }) : { kind: "pat", man: on });
    const kept = mem.touchKept[side];
    if (!st || st.holds !== null || !isPlace(real)) kept.clear();
    else if (kept.size) withdraw(kept, real);
    // The head may first be reported after a release's follow-through. Count that contact as
    // already held while the recovered wrist stays inside its usual jitter band.
    if (man !== null && mem.resumedAt[side] && isPlace(real)) remember(kept, man, real);
    if (man !== null && isPlace(real) && speed <= REST_HAND_MPS && (kept.has(man) || mem.touching[side] === man)) {
      remember(kept, man, real);
    }
    if (man !== null && !kept.has(man) && mem.touching[side] === null && tick - mem.touchEndedAt[side] >= TOUCH_AGAIN_SECONDS * tickHz && isPlace(real)) {
      remember(kept, man, real);
      const curl = inputs?.hands?.[side]?.curl;
      const fist = Array.isArray(curl) && (Number(curl[2]) + Number(curl[3]) + Number(curl[4])) / 3 >= handsTuning.grabFist;
      if (fast >= FAST_HAND_MPS && fist) out.push({ kind: "fist", man });
      else if (fast >= FAST_HAND_MPS && overMiddle(world, man, real) >= -CHEEK_BELOW_EYES_M && overMiddle(world, man, real) < CROWN_OVER_EYES_M) {
        const slap: HandOnManAction = { kind: "slap", man };
        if (real[1] > 0) rememberImpact(slap, real);
        out.push(slap);
      }
      else mem.slowOn[side] = man;
    }
    // THE HAND CLOSES ON A MAN'S OWN THING (his cigar, toothpick, chain, jacket; ownPlacesOf, below): an empty hand
    // whose fingers close on this tick with its real wrist within HAND_LENGTH_M of the thing's place has taken hold
    // of it. The landing that brought the hand there is that hold: no pat is said of it.
    const curl = inputs?.hands?.[side]?.curl;
    const closed = st !== undefined && st.holds === null && !threw && (Number(inputs?.hands?.[side]?.pinch) >= handsTuning.grabPinch || (Array.isArray(curl) && (Number(curl[2]) + Number(curl[3]) + Number(curl[4])) / 3 >= handsTuning.grabFist));
    // A closed return is not a new squeeze. Still remember the raw fist below until it opens.
    if (closed && !mem.fistWas[side] && st?.tracked && !more?.awaitingOpen && isPlace(real)) {
      const own = ownThingAt(world, real, HAND_LENGTH_M);
      // ONE CLOSING IS ONE HOLD: the glass he drinks from is at his mouth, a hand's length from his toothpick or
      // his cigar. A closing that is the glass's (`closedOnCarriedGlass`) is no hold of his own thing, and the
      // landing that brought the hand there is that hold: no pat is said of it (grabsHeard says the glass).
      const glass = closedOnCarriedGlass(world, real, own === null ? Infinity : dist(real, own.p), tick);
      if (glass !== null) mem.heldOn[side] = glass.man;
      else if (own !== null) {
        const key = `${own.thing}.${own.man}`;
        const last = mem.grabbedAt.get(key);
        mem.grabbedAt.set(key, tick);
        if (last === undefined || tick - last >= TOUCH_AGAIN_SECONDS * tickHz) out.push({ kind: "grab", man: own.man, thing: own.thing });
        mem.heldOn[side] = own.man;
      }
    }
    mem.fistWas[side] = closed;
    // A direct change of person cannot finish the old landing with the new man's wrist sample.
    if (withHim !== null && mem.slowOn[side] !== withHim) mem.slowOn[side] = null;
    const waits = mem.slowOn[side];
    // A brush can finish on the first tick outside the body, or wait for
    // a glass. Never substitute the departing wrist for the last contact.
    if (!waits || !isPlace(real)) mem.slowAt[side] = null;
    else if (man === waits) mem.slowAt[side] = real[1] > 0 ? [...real] : null;
    const previous = mem.brush[side];
    mem.brush[side] = null;
    const clearBrush = st?.holds === null && !unavailable && !threw && !closed && !more?.blockedBy &&
      atGlass === null && mem.heldOn[side] === null;
    // A HAND HELD BACK AT HIS FACE ON ITS WAY TO THE GLASS HE DRINKS FROM (the lead's B8420: the hands' head gate
    // stops the hand a hand's length from the glass at his mouth, and a pat was said two ticks before the hold).
    // A slow landing with the wrist at that glass waits: a closing there is the hold and no pat is said of it; a
    // hand that leaves without closing, or stays after the glass has gone, has patted him and is said then.
    const atHisGlass = waits !== null && atGlass?.man === waits && mem.heldOn[side] !== waits;
    if (waits !== null && isPlace(real) && (withHim === null || (speed <= REST_HAND_MPS && !atHisGlass))) {
      // VINCE'S JACKET, "or rests on it" (script/shop_events.json, hands.jacket.vince: "a pat that lands and leaves
      // is hands.pat.vince"): an open hand that comes to REST on him within OWN_REST_M of his jacket's place as his
      // own system gives it (world.men.Vince.own.jacket). By the shop's own sum of the place it is not heard: the
      // sum is too rough to tell a pat on his chest from a hand on his lapel.
      const rests = man !== null && waits === "Vince" && mem.heldOn[side] === null ? ownThingAt(world, real, OWN_REST_M) : null;
      if (mem.heldOn[side] === waits) {
        // The hold said it.
      } else if (rests !== null && rests.thing === "jacket" && rests.byBone) out.push({ kind: "grab", man: "Vince", thing: "jacket" });
      else {
        const act = withHim === null && clearBrush && previous?.man === waits && previous.tick === tick - 1
          ? previous.act : slow(waits, real);
        const at = mem.slowAt[side];
        if (act.kind === "pat" && at) notePat(act, { side, at });
        if ((act.kind === "head_pat" || act.kind === "hair_ruffle") && isPlace(at) && at[1] > 0) rememberImpact(act, at);
        out.push(act);
      }
      mem.slowOn[side] = null;
      mem.slowAt[side] = null;
    } else if (waits !== null && man === waits && clearBrush && isPlace(real)) {
      // Keep replacing it during the stroke: where he was touched last, not where it began
      // or where the empty hand has already gone on the first tick outside.
      mem.brush[side] = { tick, man: waits, act: slow(waits, real) };
    }
    if (man === null && mem.touching[side] !== null) mem.touchEndedAt[side] = tick;
    if (withHim === null && !closed) mem.heldOn[side] = null;
    mem.touching[side] = man;
  }
  return out;
};

// ---- a hand that takes hold of a man's own thing (kit/13-SHOP.md, section 6: "He holds on, pulls back or covers them") ----

/** A man's own glass in world.things: his name is its owner. */
const mansGlass = (t: Thing): ManName | null => (t.kind === "glass" && isManName(t.owner) ? t.owner : null);
/**
 * A MAN'S GLASS WHILE HE DRINKS FROM IT (the lead's B8355 and B8358, Dec 16, 2026). The world keeps his glass at
 * its rest on the felt all night; while he plays a sip his body is drawn with it in his hand, up to half a metre
 * away (MEASURED: Vince 508 mm, Donnie 503 mm). src/scenes/table/glasshold.ts says where it is drawn on a tick
 * from his row of world.men alone (no picture): that place is the glass's for a hand, and its rest counts for
 * nothing until he has put it down.
 */
const glassPlaceOf = (world: Readonly<World>, t: Thing, tick: number): Vec3 => carriedGlassOf(world, t, tick)?.p ?? t.p;
/** The glass a man has in his hand on this tick that is nearest `at`, no further than HAND_LENGTH_M, or null. */
const atCarriedGlass = (world: Readonly<World>, at: Vec3, tick: number): { glass: Thing; man: ManName; p: Vec3; d: number } | null => {
  let best: { glass: Thing; man: ManName; p: Vec3; d: number } | null = null;
  for (const man of MEN) {
    // (asked of his row alone on every tick; his glass is looked for only while he may have it in his hand)
    if (!mayCarryOn(world, man, tick)) continue;
    const t = Array.isArray(world.things?.list) ? world.things.list.find((x) => x && x.id === GLASS_ID[man]) : undefined;
    if (!t || mansGlass(t) !== man || t.where === "away") continue;
    const p = carriedGlassOf(world, t, tick)?.p;
    if (!p || !isPlace(p)) continue;
    const d = dist(at, p);
    if (d <= HAND_LENGTH_M && (best === null || d < best.d)) best = { glass: t, man, p, d };
  }
  return best;
};
/**
 * The glass in a man's hand that a closing with the wrist at `at` is on, or null. It is the glass's hold where
 * the table names that glass in a row "grabbed" of this tick (queries.ts, sayGrabbed: the grip point within the
 * grab's radius of the glass as drawn), or where no own thing of a man's is nearer the wrist (`ownFar`, metres).
 */
const closedOnCarriedGlass = (world: Readonly<World>, at: Vec3, ownFar: number, tick: number): { glass: Thing; man: ManName } | null => {
  const near = atCarriedGlass(world, at, tick);
  if (near === null) return null;
  if (near.d <= ownFar) return near;
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  return rows.some((row) => row && row.what === "grabbed" && row.id === near.glass.id) ? near : null;
};

/**
 * A man's cards or money in world.things (the lead's B8059, Dec 15, 2026: the shop says hands.grab.cards.<man> and
 * hands.grab.money.<man>, the core does not): a card dealt to him, or a banded stack, a roll or a bill of his pile.
 * His name is its owner (the table's deal and piles write it; the deck, the board and the pot are no one's).
 */
const mansPaper = (t: Thing): { man: ManName; thing: "cards" | "money" } | null =>
  !isManName(t.owner) ? null : t.kind === "card" ? { man: t.owner, thing: "cards" } : t.kind === "stack" || t.kind === "roll" || t.kind === "bill" ? { man: t.owner, thing: "money" } : null;

/**
 * The holds of this tick on a man's own glass: a hand of the player's that came to hold it (the hands gave the
 * hold), or an empty hand whose fingers closed this tick (world.hands.more[side].closedAt) with its wrist within
 * HAND_LENGTH_M of it. One closing on one glass is heard once, and not again within TOUCH_AGAIN_SECONDS.
 */
export const grabsHeard = (world: Readonly<World>, tick: number, tickHz: number, mem: WorkMemory): HandOnManAction[] => {
  const out: HandOnManAction[] = [];
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  const hear = (thing: Thing, man: ManName) => {
    const last = mem.grabbedAt.get(thing.id);
    mem.grabbedAt.set(thing.id, tick);
    if (last === undefined || tick - last >= TOUCH_AGAIN_SECONDS * tickHz) out.push({ kind: "grab", man, thing: "glass" });
  };
  // HIS CARDS, HIS MONEY (the lead's B8059): one closing is one hold of that man's cards or money, and not again
  // within TOUCH_AGAIN_SECONDS.
  const hearPaper = (paper: { man: ManName; thing: "cards" | "money" }) => {
    const key = `${paper.thing}.${paper.man}`;
    const last = mem.grabbedAt.get(key);
    mem.grabbedAt.set(key, tick);
    if (last === undefined || tick - last >= TOUCH_AGAIN_SECONDS * tickHz) out.push({ kind: "grab", man: paper.man, thing: paper.thing });
  };
  // WHICH THING THE HAND CLOSED ON IS THE TABLE'S WORD (src/scenes/table/queries.ts, sayGrabbed: one row "grabbed" on
  // the tick a hand closes from open, `id` the man's thing nearest the grip point, none when a thing that is no
  // man's is nearer). The shop measures no second time: a closing the table names on his cards or his money is that
  // hold, and is no hold of the glass that stands beside them.
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  // stepPeanuts calls sayGrabbed once per fresh close, left then right. Only TWO rows let us
  // attribute one to each empty hand. In a mixed pair hear them in that order below: the paper
  // rules out a nearby glass for its own wrist, not the glass named for the other wrist.
  const pair = rows.length >= 2 && SIDES.every(side =>
    world.hands?.[side]?.holds === null && world.hands.more?.[side]?.closedAt === tick)
    ? rows.filter(r => r?.what === "grabbed").map(r => list.find(t => t.id === r.id)) : null;
  const mixed = pair?.length === 2 && pair.some(t => t && mansPaper(t)) && pair.some(t => t && mansGlass(t));
  let tableSaysPaper = false;
  for (const row of rows) {
    if (mixed) break;
    if (!row || row.what !== "grabbed") continue;
    const thing = list.find((t) => t.id === row.id);
    const paper = thing ? mansPaper(thing) : null;
    if (paper === null) continue;
    tableSaysPaper = true;
    hearPaper(paper);
  }
  for (const side of SIDES) {
    const st = world.hands?.[side];
    const holds = typeof st?.holds === "string" ? st.holds : null;
    const named = mixed ? pair[side === "left" ? 0 : 1] : null;
    const paperHere = named && mansPaper(named);
    if (paperHere) hearPaper(paperHere);
    else if (holds !== null && holds !== mem.heldWas[side]) {
      const thing = list.find((t) => t.id === holds);
      const man = thing ? mansGlass(thing) : null;
      const paper = thing ? mansPaper(thing) : null;
      if (thing && man) hear(thing, man);
      // The hands gave the hold of a card or of money that is a man's: heard, whether the table wrote a row or not.
      else if (paper) hearPaper(paper);
    } else if (holds === null && !tableSaysPaper && st && isPlace(st.wrist?.p) && world.hands?.more?.[side]?.closedAt === tick) {
      // ONE CLOSING IS ONE HOLD: of the glasses within HAND_LENGTH_M of the wrist, the nearest. A glass he drinks
      // from is measured in his hand (`glassPlaceOf`), not at its rest on the felt.
      let best: Thing | null = null;
      let least = HAND_LENGTH_M;
      for (const t of named ? [named] : list) {
        if (mansGlass(t) === null || t.where === "away" || !isPlace(t.p)) continue;
        const d = dist(st.wrist.p, glassPlaceOf(world, t, tick));
        if (d <= least) {
          least = d;
          best = t;
        }
      }
      // (in his hand at his mouth it is a hand's length from his toothpick or his cigar: touchesHeard's closing
      // is asked the same question, and the closing is heard of one of the two)
      const real = world.hands?.more?.[side]?.real?.p;
      if (best && carriedGlassOf(world, best, tick) !== null && isPlace(real)) {
        const own = ownThingAt(world, real, HAND_LENGTH_M);
        if (closedOnCarriedGlass(world, real, own === null ? Infinity : dist(real, own.p), tick)?.glass !== best) best = null;
      }
      if (best && !glassBlocked(world, best, st.wrist, tick)) hear(best, mansGlass(best)!);
    }
    mem.heldWas[side] = holds;
  }
  return out;
};

// ---- what a can, a bottle or the extinguisher sounds like when it is shaken, set down or dropped ----
//
// Three of the shop's sounds are asked for by no use (the sound builder's list, Dec 15, 2026): they are heard from
// what the table says happened to the thing and from how the hand moves it.
//   drop.can_floor  "the hairspray can or the tonic bottle hits the floor": the table's row "landed" or "hit" on
//                   "floor" of a thing of kind hairspray or tonic;
//   ext.down        the extinguisher "set down or dropped": the table's row "landed" of the extinguisher, on anything;
//   spray.shake     "the can is shaken or dropped": the hairspray held and turned back and forth fast
//                   (NOISE.shakeTurns turns of its way, each at NOISE.shakeSpeedMps or faster, within
//                   NOISE.shakeWindowSeconds), or the can come down on anything but the floor at NOISE.dropSpeedMps
//                   or faster (on the floor it is drop.can_floor's).
// Four more are asked for by a use that only a press gives (src/shop/items.ts, the ball's "bounce") or by none:
//   ball.floor, ball.table, ball.wall   "the pink rubber ball bounces on the floor", "on the felt or the rail", "off
//                   the wall": the table's row "landed" or "hit" of the ball on "floor", on "felt" or "rail", on
//                   "wall", at NOISE.ballSpeedMps or faster (slower it rolls: no bounce is heard);
//   darts.bounce    "a dart bounces out and lands on the floor": the table's row of a dart on "floor" at
//                   NOISE.dropSpeedMps or faster. (No dart sticks yet: the table bounces it off the wall and the
//                   board, so darts.board and darts.wall, "a dart sticks", are asked for by no hand.)
// Each number is this builder's (Dec 15, 2026), the lead's to move. Counted in ticks.

export const NOISE = { shakeSpeedMps: 0.9, shakeTurns: 3, shakeWindowSeconds: 0.7, shakeRestSeconds: 0.5, dropSpeedMps: 0.5, ballSpeedMps: 0.3 } as const;

/** One sound heard: its id in the sound's plan, the shop's thing it comes from (its place is the thing's), and the thing. */
export interface HeardNoise {
  readonly id: "drop.can_floor" | "ext.down" | "spray.shake" | "ball.floor" | "ball.table" | "ball.wall" | "darts.bounce" | "camera.print";
  readonly source: "hairspray" | "tonic" | "extinguisher" | "ball" | "floor" | `thing:${string}`;
  readonly thing: string;
}

/** What is kept of each held can between ticks: where it was, the way it last went fast, the ticks of its turns, the tick it last rattled. */
export interface NoiseMemory {
  prints: Map<string, PrintMotion>;
  quietUntil: Map<string, number>;
  cans: Map<string, { p: Vec3; way: Vec3 | null; turns: number[]; shookAt: number; sampleTick: number }>;
  dartImpact: WeakMap<HeardNoise, Vec3>;
  speed: WeakMap<HeardNoise, number>;
}
export const newNoiseMemory = (): NoiseMemory => ({ cans: new Map(), prints: new Map(), quietUntil: new Map(), speed: new WeakMap(), dartImpact: new WeakMap() });

/** The shaken, set down and dropped things of this tick. Reads the world; writes only `mem`. */
export const noisesHeard = (world: Readonly<World>, tick: number, tickHz: number, mem: NoiseMemory): HeardNoise[] => {
  const out: HeardNoise[] = [];
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  const rows = Array.isArray(world.things?.happened) ? world.things.happened : [];
  for (const row of rows) {
    if (!row || (row.what !== "landed" && row.what !== "hit")) continue;
    const thing = list.find((t) => t.id === row.id);
    if (!thing) continue;
    const speed = Number.isFinite(row.speed) ? row.speed : 0;
    const before = out.length;
    if ((thing.kind === "hairspray" || thing.kind === "tonic") && row.on === "floor") out.push({ id: "drop.can_floor", source: thing.kind, thing: thing.id });
    else if (thing.kind === "hairspray" && !isManName(row.on) && speed >= NOISE.dropSpeedMps) out.push({ id: "spray.shake", source: "hairspray", thing: thing.id });
    else if (thing.kind === "extinguisher" && row.what === "landed") out.push({ id: "ext.down", source: "extinguisher", thing: thing.id });
    else if (thing.kind === "ball" && speed >= NOISE.ballSpeedMps) {
      const id = row.on === "floor" ? "ball.floor" : row.on === "wall" ? "ball.wall" : row.on === "felt" || row.on === "rail" ? "ball.table" : null;
      if (id) out.push({ id, source: "ball", thing: thing.id });
    } else if (thing.kind === "dart" && row.on === "floor" && speed >= NOISE.dropSpeedMps) out.push({ id: "darts.bounce", source: "floor", thing: thing.id });
    if (thing.kind === "dart" && out[before]?.source === "floor" && isPlace(row.at)) mem.dartImpact.set(out[before], [...row.at]);
    if (out.length > before && Number.isFinite(row.speed) && row.speed >= 0) mem.speed.set(out[before], row.speed);
  }
  const seen = new Set<string>();
  for (const t of list) {
    if (t.kind !== "hairspray" || t.where === "away" || (t.heldBy !== "left" && t.heldBy !== "right") || !isPlace(t.p)) continue;
    seen.add(t.id);
    const was = mem.cans.get(t.id);
    if (!was) {
      mem.cans.set(t.id, { p: [t.p[0], t.p[1], t.p[2]], way: null, turns: [], shookAt: -Infinity, sampleTick: tick });
      continue;
    }
    const v: Vec3 = [(t.p[0] - was.p[0]) * tickHz, (t.p[1] - was.p[1]) * tickHz, (t.p[2] - was.p[2]) * tickHz];
    const consecutive = was.sampleTick === tick - 1;
    was.sampleTick = tick;
    was.p = [t.p[0], t.p[1], t.p[2]];
    const speed = Math.hypot(v[0], v[1], v[2]);
    if (speed < NOISE.shakeSpeedMps) continue;
    if (was.way && v[0] * was.way[0] + v[1] * was.way[1] + v[2] * was.way[2] < 0) {
      was.turns.push(tick);
      while (was.turns.length > 0 && tick - was.turns[0] > NOISE.shakeWindowSeconds * tickHz) was.turns.shift();
      if (was.turns.length >= NOISE.shakeTurns && tick - was.shookAt >= NOISE.shakeRestSeconds * tickHz) {
        was.shookAt = tick;
        was.turns.length = 0;
        out.push({ id: "spray.shake", source: "hairspray", thing: t.id });
        if (consecutive && tickHz > 0 && Number.isFinite(speed)) mem.speed.set(out[out.length - 1], speed);
      }
    }
    was.way = v;
  }
  for (const id of mem.cans.keys()) if (!seen.has(id)) mem.cans.delete(id);
  for (const [id, until] of mem.quietUntil) if (tick >= until) mem.quietUntil.delete(id);
  for (const t of list) {
    if (t.kind === "print" && printShaken(world, t, tick, tickHz, mem))
      out.push({ id: "camera.print", source: `thing:${t.id}`, thing: t.id });
  }
  for (const [id, motion] of mem.prints) if (motion.tick !== tick) mem.prints.delete(id);
  return out;
};

// B16332. Both kept pieces already contain several flaps. One play per
// bout, with room for the longer piece (1.09 s) even across a re-grip.
// Count complete strokes on one axis, not noisy frame-to-frame sign flips.
interface PrintMotion {
  side: HandSide; grab: number; tick: number; p: Vec3;
  axis: Vec3 | null; since: number; fast: number; travel: number; strokes: number;
}
const printShaken = (world: Readonly<World>, t: Thing, tick: number, hz: number, mem: NoiseMemory): boolean => {
  const side = t.heldBy;
  if (side !== "left" && side !== "right") return false;
  const h = world.hands?.[side], m = world.hands?.more?.[side];
  if (!(hz > 0 && Number.isFinite(hz)) || !Number.isSafeInteger(tick) ||
      t.where !== "hand" || t.owner !== "You" || t.data?.made !== t.id || t.data.path ||
      !isPlace(t.p) || !h?.tracked || h.holds !== t.id || h.grip !== "pinch" || h.gripBlend !== 1 ||
      !isPlace(m?.thing?.p) || !(len(sub(t.p, m.thing.p)) <= .001) || !m.thingInHand ||
      m.recovering || m.recoveryStep || m.awaitingOpen ||
      !Number.isSafeInteger(m.grabbedAt) || m.grabbedAt < 0 || m.grabbedAt > tick ||
      world.shop?.gone?.includes(t.id) || printsOutOf(world).some(r => r.id === t.id && tick <= r.outTick)) return false;
  const old = mem.prints.get(t.id);
  if (!old || old.tick !== tick - 1 || old.side !== side || old.grab !== m.grabbedAt) {
    mem.prints.set(t.id, { side, grab:m.grabbedAt, tick, p:[...t.p], axis:null, since:tick, fast:tick, travel:0, strokes:0 });
    return false;
  }
  const delta = sub(t.p, old.p), distance = len(delta), speed = distance * hz;
  old.p = [...t.p];
  old.tick = tick;
  if (!Number.isFinite(speed) || speed > 4) {
    mem.prints.delete(t.id);
    return false;
  }
  if (tick - old.fast > .18 * hz) old.axis = null;
  if (speed < NOISE.shakeSpeedMps) return false;
  old.fast = tick;
  if (old.strokes > NOISE.shakeTurns && old.axis) return false; // still the same bout
  const along = old.axis ? dot(delta, old.axis) : 0;
  if (!old.axis || tick - old.since > NOISE.shakeWindowSeconds * hz || Math.abs(along) < .8 * distance) {
    old.axis = scale(delta, 1 / distance);
    old.since = tick;
    old.strokes = 0;
    old.travel = distance;
  } else {
    // After a stroke qualifies, only travel back along the axis counts.
    old.travel = Math.max(0, old.travel + (old.strokes % 2 ? -along : along));
  }
  if (old.travel < .045) return false;
  old.travel = 0;
  if (++old.strokes <= NOISE.shakeTurns || mem.quietUntil.has(t.id)) return false;
  mem.quietUntil.set(t.id, tick + Math.ceil(1.1 * hz));
  return true;
};

// A wrist near the glass must not undo sayGrabbed's nearer-object veto.
// Keep the wrist-only rule outside the table's grip range and on partial snapshots.
const glassBlocked = (world: Readonly<World>, glass: Thing, wrist: Pose, tick: number): boolean => {
  const things = world.things;
  if (glass.where !== "table" || glass.heldBy !== null || glass.data?.path || carriedGlassOf(world, glass, tick)) return false;
  if (!Array.isArray(things.happened) || things.happened.some(r => r?.what === "grabbed" && r.id === glass.id)) return false;
  const rotation = (q: unknown) => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite);
  if (!rotation(wrist.q) || !things.list.every(t => t?.data && hasKind(t.kind) && isPlace(t.p) && rotation(t.q))) return false;
  const point = gripPointOf(wrist);
  const gap = reachOf(glass, point);
  if (gap > HAND.grabRadiusM) return false;
  return grabbable(things, point).some(g =>
    g.distance < gap && (g.id === FAN_ID || !isMans(thingById(things, g.id))));
};

// The free fall before a catch and the bottle sliding into a closing fist
// are not the player shaking it. The first seated pose is a new origin.
const seatedTonic = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined, side: HandSide, t: Thing): boolean => {
  const hand = world.hands[side], grip = world.hands.more?.[side];
  return t.where === "hand" && t.heldBy === side && hand.gripBlend === 1 &&
    hand.tracked !== false && inputs?.hands?.[side]?.tracked !== false &&
    !grip?.recovering && !grip?.recoveryStep && !grip?.awaitingOpen;
};

// Check both old holds before either new hand is read, so a handover is
// independent of hand order. Keep the lid (on) and last-use seam (at,
// tonicShook); only motion, a pending approach and trigger arming expire.
const forgetInterruptedTonic = (world: Readonly<World>, inputs: Readonly<Inputs> | undefined,
  mem: WorkMemory, heldBy: (side: HandSide) => Thing | null): void => {
  for (const [id, { side, grab, tick }] of mem.tonicGone) {
    const t = heldBy(side);
    if (t?.id === id && t.kind === "tonic" && seatedTonic(world, inputs, side, t) &&
        grab === world.hands.more?.[side]?.grabbedAt && world.tick >= tick && world.tick <= tick + 1) continue;
    mem.tonicTrail.delete(id);
    mem.tonicGone.delete(id);
    mem.tonicWaited.delete(id);
    if (mem.armed[side] === id) mem.armed[side] = null;
  }
};
