// Live System wrapper for ShopEngine (slot "shop", right before "talk" in SYSTEM_ORDER).
// Bridges inputs.presses, world.game.happenings, ServeGate, and world.shop / world.men[man].temper.
//
// THE SHOP'S EVENTS GO THROUGH THE GAME (the lead's ruling B381, point 3, Dec 4, 2026). An event the shop raises
// on tick N is given to the game on tick N + 1 as the player's `thing` (name, man), on the list the move reader
// fills (`world.hands.moves`), by the system `gives` below, which stands in the slot "game", before the game itself and so after every
// system of the slot "moves" (the reader, and the made-up player in a night played by name).
// The game says `thing_done`; it is in `world.game.happenings` on tick N + 1, where a man's scene reads it as it
// reads every other happening, it is in the night's transcript, and the talk hears it there through its own
// hook. The shop tells the talk nothing itself and calls no code of the game: one event, one happening, one moment.
import { clockNumbers, config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { clearDartReach, dartReach, stepDartReach } from "./dartApproach";
import { isVinceMiss, markVinceMiss } from "../core/dart-miss";
import { carryPat } from "../core/pat-contact";
import { placeBallImpact, placeImpact } from "./impact-at";
import { CLEARING, dealsCards } from "../core/dealerwork";
import type { Ctx, FrameInfo, Inputs, Stage, System, Vec3, World } from "../core/world";
import type { ManName, TableView } from "../game/events";
import { MOMENT, SHOP_EVENT, SHOP_EVENTS } from "../talk/data";
import { ridesRest } from "../scenes/sal/puppet/rides";
import { priceRoomOf } from "../scenes/table/owed";
import { syncLighterLids } from "../scenes/table/bought";
import { shopPlayback } from "../sound/shop";
import { orderUidOfThing, type PlayerWallet, type ServeGate } from "./buying";
import {
  itemsInCategory,
  SHOP_CATEGORIES,
  SHOP_ITEM_BY_ID,
  secondsToTicks,
  type RaisedShopEvent,
  type ShopCategory,
  type ShopItemId,
  type ShopSoundHook,
} from "./catalog";
import {
  HOUSE_CARD_NAV_DIRECTIONS,
  navigateHouseCard,
  type HouseCardHitResult,
  type HouseCardNavDirection,
  type HouseCardNavResult,
} from "./card";
import { createShopEngine, THING_SOURCE, type ShopEngine } from "./engine";
import { LastSteps } from "./laststep";
import type { WorkedUse } from "./hears";
import { cameraAtSnap } from "./printpicture";
import * as tableScene from "../scenes/table";
import { handsOfPress, HANDS_PRESS, IN_THE_ROOM_FROM_THE_START, SHOP_GAGS, USE_PRESS, useOfPress, type GagStep } from "./gags";
import { crackersLanded, cutterHeard, grabsHeard, newNoiseMemory, newWorkMemory, noisesHeard, peanutsEatenCount, peanutsInGlassHeard, poursHeard, strikesHeard, throwsHeard, touchesHeard, trackCrackerFlights, worksHeard } from "./hears";
import { cashSpendOf, thrownCashOf } from "../scenes/table/cashkept";
import { stacksWorth } from "../scenes/table/money";
import { HAND_CUTS, stopClippersBuzz, stopClippersCut, type ItemUseAction } from "./items";
import { rocketLiesOnTheFelt, shopRocketOf } from "./rocket";
import { keepStep, newKeepMemory } from "./vincekeeps";
import { crackerJolt, placeOfThing, rocketJolt } from "./jolt";
import { stepMountedImpact } from "./impacts/flight";
import { heldLaunch, stepHeldImpact } from "./impacts/held";
import { stepPropFrost } from "./propfrost";
import { applyFrost } from "./comeback";
import { stepBlastSources } from "./blast";
import { cigarStep, newCigarMemory } from "./cigar";
import { askCatch, CATCH, newStickMemory, salDartAwayTick, STICK, sticksStep, type StickMemory } from "./stuck";
import { coinsStep, newCoinMemory, writeCoins } from "./coins";
import { gestureFree, handFree } from "../scenes/men/gesture";
import { PUSH_KINDS } from "../scenes/men/reach";
import { stepsOnMove } from "../scenes/table/onmove";
import { cardIdOf, handOf, holdPointOf, PATH, pathEnd } from "../scenes/table/cards";
import { serveAfterOf } from "./serveafter";
import { TAKE_ACTIONS } from "../scenes/table/handsteps";
import { askBallCatch, BALL_CATCH, ballCatchHand, ballHandSide, ballHitAt, ballStep, newBallMemory, type BallMemory, type FeltKinds } from "./ballback";
import { SHOW_PRESS, showFeedOf, shownThings } from "./showrows";
import { TABLE, insideReach } from "../scenes/table/layout";
import { KINDS, yawOf } from "../scenes/table/kinds";
import { cardStateOfWorld, createCardTouchReader, type CardTouchReader } from "./touch";
import { isValidTick, sanitizeNonNegFinite, sanitizeSafeDollars, sanitizeWalletCount } from "./memory";
import { whenShopFacesIn } from "./typeface";

export interface DispatchedShopEvent {
  readonly answerTo?: RaisedShopEvent["answerTo"];
  readonly event: string;
  readonly man: ManName | null;
  readonly moment: string | null;
  readonly raisedTick: number;
  /** The tick the shop's step took the event up: the tick of the use or the buy. */
  readonly dispatchedTick: number;
  /** The tick it was put on `world.hands.moves` as the player's `thing`, one after `dispatchedTick`; null until then. */
  givenTick: number | null;
}

export interface ShopSystemOptions {
  /** The game has already advanced its talk hook when the shop runs. */
  readonly shopMomentPending?: (event: string, tick: number) => boolean;
  readonly config?: ShowcaseConfig;
  /** Optional observer called each time the shop's step takes up an event it raised. */
  readonly onEventDispatched?: (record: DispatchedShopEvent) => void;
}

/** A press of the shop that did nothing, and why: a use of a thing not served tonight, a press that names no known use. */
export interface RefusedShopPress {
  readonly press: string;
  readonly tick: number;
  readonly why: "not a use" | "not a hand on a man" | "not served tonight" | "the rocket does not lie on the felt";
}

/** One thing the shop heard of the player's hands (src/shop/hears.ts), with the tick: a throw, a held thing worked, a pour, a bare hand on a man, a hold on a man's own glass. */
export interface HeardByHands {
  readonly tick: number;
  readonly by: "throw" | "work" | "pour" | "touch" | "grab" | "strike" | "land" | "eat";
  /** A use as "<item>.<kind>", a hand on a man as "<kind>.<man>". */
  readonly what: string;
}

export interface ShopSystem extends System {
  /** Everything the shop heard of the player's hands this night, in order (not what a press, a script or a gag gave). */
  heardByHands(): readonly HeardByHands[];
  /** The active night's ShopEngine (created in init, and pre-initialized for condition callbacks). */
  engine(): ShopEngine;
  /**
   * Starts a gag (src/shop/gags.ts) on the next tick: its presses are given to the shop in order, each after
   * its wait. False when the name is no gag. One gag runs at a time; a new one takes the place of the old.
   */
  playGag(name: string): boolean;
  /**
   * THE TAKE TELLS THE SHOP ITS LAST TICK (the lead's B3605 (2), B3633). `lastTick` is the LAST STEPPED tick of the
   * take, INCLUSIVE, as the world's tick: night.startTick + ticks - 1 for a take of `ticks` ticks (src/core/engine.ts
   * gives a step tick = world.tick and raises world.tick after it, so a take of 1,860 ticks from tick 0 steps ticks
   * 0 to 1859). night.startTick + ticks is one tick late: no step is given it and nothing would be written.
   * Told it, the shop writes the stop rows of its loops that still sound on that tick (cause night ended; nothing
   * that makes them sound is changed) and none on the last tick of a gag's own length, so a take longer than its
   * gag holds no stop and play pair there. A night that is told nothing (live play, the headset) ends its gag's
   * loops on the gag's last tick as before. It holds for the night it is told to; a tick already stepped does nothing.
   */
  takeEndsAt(lastTick: number): void;
  /** The gag that is running or has run this night, and how many of its steps are done; null with none. */
  gag(): { readonly name: string; readonly done: number; readonly steps: number } | null;
  /** Presses of the shop that did nothing this night, with the reason. */
  refusedPresses(): readonly RefusedShopPress[];
  /** What the card's touch reader read on its last step: where the card is, each free index fingertip against it, the presses it gave. */
  cardTouch(): ReturnType<CardTouchReader["last"]>;
  /** Every event the shop raised during this night, in order, each with the tick it was given to the game on. */
  dispatchedEvents(): readonly DispatchedShopEvent[];
  /**
   * The system that gives the shop's events to the game (slot "game", before the game: after the move reader and the made-up player): on each tick it
   * puts every event raised since its last step on `world.hands.moves` as `{ do: "thing", name, man }`.
   * It belongs in the night's list beside this system (src/core/systems.ts).
   */
  readonly gives: System;
  /** Releases any live 3D shop drawer GPU resources (idempotent). */
  dispose(): void;
}

const isShopItemId = (id: string): id is ShopItemId => SHOP_ITEM_BY_ID.has(id as ShopItemId);
const isShopCategory = (cat: string): cat is ShopCategory =>
  (SHOP_CATEGORIES as readonly string[]).includes(cat);
const isHouseCardNavDirection = (dir: string): dir is HouseCardNavDirection =>
  (HOUSE_CARD_NAV_DIRECTIONS as readonly string[]).includes(dir);

const hasCorruptBankrollField = (view: TableView): boolean => {
  const maybe = view as unknown as Record<string, unknown>;
  if (!Object.prototype.hasOwnProperty.call(maybe, "bankroll") || maybe.bankroll === undefined) {
    return false;
  }
  const b = maybe.bankroll;
  return typeof b !== "number" || !Number.isFinite(b) || b < 0 || b > Number.MAX_SAFE_INTEGER;
};

const walletFromView = (view: TableView | null, c: ShowcaseConfig): Partial<PlayerWallet> => {
  if (!view) {
    return {
      looseStacks: c.game.startStacks,
      rolls: c.game.startRolls,
      potDollars: 0,
    };
  }
  if (hasCorruptBankrollField(view)) {
    return {
      looseStacks: 0,
      rolls: 0,
      potDollars: sanitizeNonNegFinite(view.potDollars, 0),
    };
  }
  if (view.player) {
    return {
      looseStacks: sanitizeWalletCount(view.player.looseStacks, 0),
      rolls: sanitizeWalletCount(view.player.rolls, 0),
      potDollars: sanitizeNonNegFinite(view.potDollars, 0),
    };
  }
  const youDollars = sanitizeSafeDollars(view.seats?.You?.dollars, 0);
  const rollVal = c.game.rollValue;
  const stackVal = c.game.stackValue;
  const rolls = sanitizeWalletCount(Math.min(c.game.startRolls, Math.floor(youDollars / rollVal)), 0);
  const rem = Math.max(0, youDollars - rolls * rollVal);
  const looseStacks = sanitizeWalletCount(Math.floor(rem / stackVal), 0);
  return {
    looseStacks,
    rolls,
    potDollars: sanitizeNonNegFinite(view.potDollars, 0),
  };
};

/** The ticks after a step of the game's in which no serve begins: his body begins the step's action inside them. */
const SAL_BODY_FOLLOWS_TICKS = 4;

// Only a shop reply can share the end of a collection. Starting a delivery
// over poker talk can queue its own reply ahead of the next player's turn.
const BUY_MOMENTS: ReadonlySet<string> = new Set(
  SHOP_EVENTS.flatMap(e => e.event.startsWith("buy.") && e.moment ? [e.moment] : []),
);

// The event records the last tick of the slide; the delivered order and the first
// possible spoken word are visible one tick later. A later, unrelated line is not
// a continuation of this sale, even if its speaker and shop moment are the same.
const saleBeingAnswered = (world: Readonly<World>): ServeGate["repeatOf"] => {
  const bought = world.shop.bought;
  const last = bought.at(-1);
  if (!last || !world.talk.speaking.length) return;
  const again = bought.some(b => b !== last && b.item === last.item);
  const id = SHOP_EVENT.get(again ? "buy.again" : `buy.${last.item}`)?.moment;
  const moment = id && MOMENT.get(id);
  if (!moment || moment.level !== 2) return;
  return world.talk.speaking.some(line =>
    line.what === "line" && line.momentId === id && line.cutTick === null &&
    line.setOffTick === last.tick - 1 && last.tick <= line.startTick &&
    line.startTick <= world.tick && world.tick < line.endTick &&
    moment.entries.some(e => e.id === line.lineId && e.speaker === line.speaker && e.lands !== "under the line")
  ) ? last : undefined;
};

/** His action while his hand breaks a roll of the player's: the men's own name for it (src/scenes/sal/built/rollbreak.ts, ROLL_BREAK_ACTION; held equal by tests/shop.breakguard.test.ts). */
export const SAL_BREAKS_A_ROLL = "break a roll";

/**
 * An unpaid order must not cost the player an old purchase while he is deciding a bet.
 * The irreversible part of Sal's reach can straddle turns. Use the public betting limit
 * for the round, not the current actor's call or the made-up player's next move (B9940).
 * Chips already in the pot are not part of either the player's wallet or this exposure.
 */
export const clearingBetDollars = (view: TableView | null | undefined, c: ShowcaseConfig = defaultConfig): number => {
  if (!view?.round || !view.turn || view.keysHand || view.player?.allIn || !view.seats?.You?.inHand) return 0;
  const you = view.seats.You;
  const level = view.seats[view.turn].putInThisRoundStacks + view.toCallStacks;
  const behind = Math.max(0, level - you.putInThisRoundStacks);
  const betsLeft = (view.lastBetOrRaiseBy === null ? 1 : 0) + view.raisesLeftThisRound;
  return Math.min(you.dollars, (behind + betsLeft * view.betStacks) * c.game.stackValue);
};

/** The gate of one tick, read from the world alone. Exported for its rows (tests/shop.breakguard.test.ts). */
export const computeServeGate = (world: Readonly<World>, c: ShowcaseConfig = defaultConfig): ServeGate => serveGateOf(world, c, true);

/**
 * The gate, with `handTakes.room` only when asked (B10033). No step of the shop reads `room` (src/shop/buying.ts
 * reads priceOwed, owed, busy and rollBroken), and its sum is the table's priceRoomOf: every free top of the
 * player's piles against every thing that could lie on it. The system's own step asks without it; the exported
 * snapshot above asks with it, summed on that call.
 */
const serveGateOf = (world: Readonly<World>, c: ShowcaseConfig, withRoom: boolean): ServeGate => {
  // The view can already say before_draw while the order for his next
  // puppet step is still in the inbox. Reserve the hands across that gap.
  const sal = world.men.Sal;
  let salDealing = world.game.view?.stage === "deal" || dealsCards(sal) ||
    sal.inbox.some(dealsCards) || sal.queue.some(dealsCards);
  const level1TalkActive = world.talk.speaking.some(
    (line) => line.momentId !== null && MOMENT.get(line.momentId)?.level === 1,
  );
  const gameMoneySpent: { readonly to: string; readonly stacks: number; readonly what: string }[] = [];
  let gameSpendRefused = false;
  let playerBetDollars = 0;
  for (const h of world.game.happenings) {
    if (h.kind === "move" && h.seat === "You" && h.dollars > 0) playerBetDollars += h.dollars;
    if (h.kind === "deal_started" || h.kind === "deal_done" || (h.kind === "cards_swapped" && h.count > 0)) salDealing = true;
    if (h.kind === "money_spent") {
      gameMoneySpent.push({ to: h.to, stacks: h.stacks, what: h.what });
    } else if (h.kind === "move_refused" && h.tried === "spend") {
      gameSpendRefused = true;
    }
  }
  // His body in an action of the game's (the men's busyUntil: his take of money owed is one), or money owed to
  // his hand that lies free for it (src/scenes/table/owed.ts: a row with an aim). A debt with no stack lying free
  // holds nothing: he cannot take it, and the shop goes on.
  // HIS HAND IN A ROLL HE BREAKS (the lead's B8928, Dec 16, 2026). The seated break is 68 ticks of his body (the
  // change let go on +64) while the game waits for 52 of them (`busyUntil`, the game's, not moved). BEFORE, with
  // an order in line, its price was asked on +53 and its reach begun on +54, his hand still on the change
  // (MEASURED, night.later seed 93: break on tick 6528, the glass's money_spent 6581, no "serve" of his: the
  // thing slid while he shuffled). NOW no order begins while his action is the break, to its own end. Only that
  // action: any other is held by what the game waits for, as before. Nothing is asked twice and no order leaves.
  const salBreaksARoll = sal.action === SAL_BREAKS_A_ROLL && world.tick < sal.actionUntil;
  const salTakesMoney =
    (sal.busyUntil !== null && world.tick < sal.busyUntil) ||
    salBreaksARoll ||
    (world.things.owed ?? []).some((row) => row.hand === "Sal" && row.stacks > 0 && row.aim !== null);
  // The table waits on him: a step of the game's is his, has come due by the game's own pace, and it is his own
  // mouth that holds it (a man does not move while he says a line: his reply to a thing bought, MEASURED on
  // night.later seed 93 from the end of his take on tick 624). The serve waits for his line and the step after
  // it. A step of his that is due and held with him silent is held by the game's own level-1 talk, said by turns
  // (the first night's E1.01 to E1.13 hold start_hand from tick 120 to 2078, MEASURED): its gaps are the gaps
  // kit/13-SHOP.md, section 4 serves in, as before the guard (the lead's B8527). The game steps before the shop
  // in a tick (SYSTEM_ORDER), so a due step seen here with his body free is one the talk holds.
  // And for SAL_BODY_FOLLOWS_TICKS after any step of the game's, the time his body takes to begin what the step
  // ordered (MEASURED, seed 93: shuffle_started on tick 1589, his shuffle begun on 1592).
  const next = world.game.pending;
  const dueTick = world.game.nextStepTick;
  const salLine = world.talk.speaking.find((line) => line.speaker === "Sal" && line.what === "line");
  // And a step of his that is due on the tick his body ends an action: the game steps before the men in a tick,
  // so it was held by that action on this tick and comes on the next (MEASURED, seed 93, a press every 300
  // ticks: the peanuts' serve began on tick 1588 with his shuffle due, shuffle_started on 1589). His body's
  // present action has to be SAL_BODY_FOLLOWS_TICKS old before a serve begins in front of a due step of his.
  const hisStepDue = next !== null && next.actor === "Sal" && typeof dueTick === "number" && world.tick >= dueTick;
  const stepJustOrdered = next !== null && world.tick - world.game.waitingSince < SAL_BODY_FOLLOWS_TICKS;
  const tableWaitsOnSal =
    (hisStepDue && (salLine !== undefined || world.tick - sal.actionSince < SAL_BODY_FOLLOWS_TICKS)) ||
    stepJustOrdered;
  // The puppet has already chosen the pose for the incoming tick. On the very step his hand
  // comes home from a serve the queue can ask for the next price, even if he picked a rest
  // gesture on that same step. Don't ask halfway through an unrelated puff or nudge.
  const newPose = sal.actionSince === world.tick + 1;
  const handBack = newPose && sal.before?.action === "serve" && sal.action !== "serve";
  // The drawn end of the ante call rides Sal's idle pose after the table
  // has released him. Allow a price request there, not during the call
  // itself. The table and the actual collection still gate the reach.
  const callAtRest = sal.action === "call the ante" && ridesRest(sal);
  const holdNewPrice = !handBack && !callAtRest && sal.action !== "idle" && world.tick < sal.actionUntil;
  const freeForPrice = holdNewPrice && !salTakesMoney && !salDealing && !level1TalkActive && !tableWaitsOnSal &&
    !sal.queue.length && !sal.awaits.length && !sal.inbox.some(r => r.must || r.action);
  // Before the first hand, the opening conversation can hold start_hand past
  // its due tick. Squaring the deck is idle business here, not the deal. In a
  // quiet gap we can ask for loose cash, never move his hands or break a roll.
  const openingSquare = freeForPrice && sal.action === "square the deck" && hisStepDue && next.what === "start_hand" &&
    world.game.started && world.game.view?.handNumber === 0 && world.game.view.stage === "none" &&
    !world.talk.speaking.length && !(world.things.owed ?? []).some(row => row.hand === "Sal" && row.stacks > 0);
  // A puff is idle business with no item to put down. During the sale's own
  // banter we may register a repeat, not start Sal's hand or interrupt a job.
  // The actual head is only known after this tick's touches have been read.
  const repeatOf = freeForPrice && sal.action === "puff his cigar" && !hisStepDue
    ? saleBeingAnswered(world) : undefined;
  // At the end of a take, his own shop line can independently hold a betting turn.
  // Only the interruptible reach can use this gap: the turn still owns his hands when
  // it starts, and the shop's clock stops until his hand returns to this order.
  const speech = salLine?.momentId ? MOMENT.get(salLine.momentId) : undefined;
  const afterTake = hisStepDue && next.what === "turn" && !stepJustOrdered &&
    !salDealing && !salTakesMoney && !level1TalkActive &&
    newPose && sal.action === "idle" && sal.before?.action === "take the money" &&
    !sal.queue.length && !sal.awaits.length && !sal.inbox.some((r) => r.must || r.action) &&
    salLine && salLine.cutTick === null && salLine.startTick <= world.tick &&
    salLine.endTick > sal.actionSince && speech?.level === 2 && BUY_MOMENTS.has(speech.id) &&
    speech.entries.some((e) => e.id === salLine.lineId && e.lands !== "under the line")
    ? sal.before.since : undefined;
  // An ante called and not yet put in by the player: the game's step in wait is an ante (the men ante first, the
  // player last: src/game/game.ts nextAnte), never in a keys hand (its step is "match_keys").
  const anteOwedDollars = next !== null && next.what === "ante" ? Math.min(c.game.anteStacks * c.game.stackValue, sanitizeSafeDollars(world.game.view?.seats?.You?.dollars, 0)) : 0;
  const atRisk = clearingBetDollars(world.game.view, c);
  // Once all three men have matched the keys, the shuffle and the deal are
  // one job. His match can finish a few ticks before the shuffle, and his
  // shuffle before the deal. Neither gap is time to start clearing (B10090).
  // Once the deal starts, salDealing covers the request through the last card.
  const keysDeal = world.game.view?.keysHand === true && (next?.what === "shuffle" || next?.what === "deal");
  return {
    level1TalkActive,
    salDealing,
    // In an ordinary hand, leave a missed date (e.g. held by talk) open as before (B9675).
    dealImminent: keysDeal || (next?.what === "deal" && typeof dueTick === "number" &&
      dueTick >= world.tick && dueTick - world.tick < CLEARING.touchTicks),
    salTakesMoney,
    ...(sal.action === "take the money" && sal.args[0] === "purchase" && world.tick < sal.actionUntil ? { collectingPrice: true } : {}),
    tableWaitsOnSal,
    ...(holdNewPrice ? { holdNewPrice: true } : {}),
    ...(openingSquare ? { openingSquare: true } : {}),
    ...(repeatOf ? { repeatOf } : {}),
    ...(afterTake !== undefined ? { paidTakeSince: afterTake } : {}),
    anteOwedDollars,
    ...(atRisk > 0 ? { clearingBetDollars: atRisk } : {}),
    ...(playerBetDollars > 0 ? { playerBetDollars } : {}),
    // The night's end is whichever comes first of the view's and the game's own (B1345, 2): after a leave the view
    // says it at once, while world.game.over waits for Sal's end_night, and the page stands up on the view's.
    nightOver: world.game.over || world.game.view?.nightOver === true,
    deferSpendToGame: true,
    gameMoneySpent,
    gameSpendRefused,
    // His hand and the order (B9290): the uid his body's "serve" is for, or null in any other action; absent with
    // no body stepped at his seat (the table's own test of it: src/scenes/table/index.ts, dealWaiting). And the
    // ticks to a step of the game's that has its tick: any seat's, his hand answers most of them.
    ...(sal.from.length > 0 ? { salServes: sal.action === "serve" && typeof sal.args[0] === "string" ? sal.args[0] : null } : {}),
    // A step that stands past its tick for longer than his body takes to follow is held by something that has no
    // tick (the talk): no date (MEASURED, night.first seed 1987: start_hand due behind the opening talk held a
    // beer under the table 1,532 ticks and more).
    gameStepDueInTicks: stepJustOrdered ? 0 : next !== null && typeof dueTick === "number" && world.tick - dueTick < SAL_BODY_FOLLOWS_TICKS ? Math.max(0, dueTick - world.tick) : null,
    handTakes: {
      owed: (world.things.owed ?? []).some((row) => row.hand === "Sal" && row.stacks > 0 && row.aim !== null),
      ...(withRoom ? { room: priceRoomOf(world.things, "Sal") > 0 } : {}),
      priceOwed: (world.things.owed ?? []).some((row) => row.hand === "Sal" && row.kind === "purchase" && row.stacks > 0),
      busy: (sal.busyUntil !== null && world.tick < sal.busyUntil) || salBreaksARoll,
      rollBroken: world.game.happenings.some((h) => h.kind === "roll_broken"),
    },
  };
};

/**
 * True when the thing can be used now: it was in the room from the start, or one served tonight is loose and
 * Vince has not taken it, or (the quarters) a roll was cracked tonight: the roll is gone and its quarters are loose,
 * or (the bottle rocket) one was launched tonight: its thing is gone from the table at the launch (B4028 (2)) and
 * the spent rocket lies where its flight ended by the shop's word, so the use of a spent rocket is still taken.
 */
const usableNow = (engine: ShopEngine, item: ShopItemId): boolean =>
  IN_THE_ROOM_FROM_THE_START.includes(item) ||
  engine.buying.looseItems.some((l) => l.itemId === item && l.confiscatedByVince !== true) ||
  (item === "quarters" && engine.looseQuartersMade > 0) ||
  (item === "bottle_rocket" && engine.rocketLaunchedTonight);

const canUse = (engine: ShopEngine, action: ItemUseAction): boolean =>
  action.item === "firecrackers" && action.kind === "throw_single" && action.cracker !== undefined
    ? engine.hasLooseCracker(action.cracker) : usableNow(engine, action.item);

/**
 * Has the man a hand free to catch a dart on this tick (the lead's B12242; kit/13-SHOP.md, `darts`: "he catches it,
 * or it bounces off his jacket")? Sal's catching hand is the men's own choice (src/scenes/men/catch.ts): his left
 * while his right takes money (handsteps.ts, TAKE_ACTIONS), his right at any other time; that hand is free as the
 * men say (gesture.ts, handFree: no cards held in his left, nothing carried in it). With none free the dart is not
 * asked of the table: it bounces off him as it does off a man who catches nothing. Vince's push is checked below.
 */
const dartHandFree = (world: Readonly<World>, man: ManName, tick: number, config: ShowcaseConfig, queue: ShopEngine["buying"]["queue"]): boolean => {
  if (man !== "Sal") return true;
  const s = world.men.Sal;
  if (TAKE_ACTIONS.includes(s.action)) return handFree(s, "L");
  // Past the take the shop's serve has his hands from its reach under the table to the end of the slide (B12260;
  // MEASURED, night.later 1987: a dart "caught" then is held with no hand within 263.8 mm). It is the state his
  // body's "serve" is begun from (the puppet; laststep.ts reads the same), so it also covers the ticks before it.
  // This is read before the serve's own step of the tick: a slide that ends on this tick (src/shop/buying.ts,
  // slideAcrossSeconds from the tick it began) has let his hand go when the catch begins, on the next. `tick` is
  // the engine's own (the clock `serve.since` is written in), the one its step of this tick is about to work on
  // (src/shop/engine.ts, step: the tick before it, plus one).
  const serve = world.shop.serve;
  if (serve?.phase === "reaching_under") return false;
  // The reach that begins on this very tick (the lead's B12317, B). The engine settles a price before the things
  // thrown are read (settlePendingPayment, above, on this tick: src/shop/buying.ts, settleTakingPayment, beginReach)
  // and a reach begun there is in its queue at once, while `world.shop.serve` is still what the last tick wrote. So
  // the queue is read as it stands: the one instant at which his action and the shop's order are both this tick's.
  // (MEASURED, night.later 1987, true base: his take ends and the reach begins in the step of 2056; a dart that hit
  // on 2056 was asked of the table and held 60 ticks with no hand within 264 mm of it.)
  if (queue.some((o) => o.phase === "reaching_under")) return false;
  if (serve?.phase === "sliding" && tick - serve.since < secondsToTicks(config.shop.slideAcrossSeconds, config)) return false;
  // Past the slide his hand and his trunk are still out over the felt, on their way home (the lead's B12317). It is
  // the predicate his body leaves its "serve" by, the puppet's own (src/shop/serveafter.ts, serveAfterOf: the
  // plan made again from the thing's kept numbers; src/scenes/sal/puppet/system.ts, B3114), on the same clock. No
  // count of this file's: the hit on the first tick it has him home is caught. (MEASURED, night.later 1987, true
  // base: the shop's serve ends on 2284, the plan has him home from 2343; a dart that hit on 2284 was held 60 ticks
  // with sal_hold_R within 150 mm of it on one, after a step of 185 mm on 2344; hits of 2296, 2308, 2319, 2331 the
  // same with 13, 25, 36 and 44 ticks and steps of 183, 175, 170 and 124 mm.)
  if (serveAfterOf(world.things.list, tick) !== null) return false;
  return handFree(s, "R");
};

// G3.05 uses R for both the catch and the return. A push (men/reach)
// owns that same hand through letGo inclusive. Neither cards in L nor a
// betting phase alone can turn a catch into a bounce.
const pushingThroughThrow = (world: Readonly<World>, caught: number, hz: number): boolean => {
  const v = world.men.Vince;
  const thrown = caught + Math.max(1, Math.round(CATCH.holdSeconds * hz));
  if (v.actionSince > caught || v.actionUntil <= thrown) return false;
  return world.things.list.some(t => {
    if (t.kind !== "stack" || t.owner !== null || t.data.spot !== "pot" || t.data.mvSeat !== "Vince" ||
        t.data.mvAction !== v.action || t.data.mvSince !== v.actionSince || t.data.mvAlone === true) return false;
    const on = stepsOnMove(world.things.list, t);
    return !!on && !on.alone && PUSH_KINDS.has(on.move.kind) && on.move.cutAt === null &&
      on.steps.touch <= caught && on.steps.letGo >= thrown;
  });
};

// The mandatory first look blocks gestures until all five arrive, even while
// busyUntil only promises one puppet step. See sal/puppet/system.ts: hasHisCards
// and CARDS_WAIT_AT_MOST_SECONDS (private there): the first await expires them all.
const waitingThroughThrow = (world: Readonly<World>, caught: number, hz: number): boolean => {
  const v = world.men.Vince, view = world.game.view;
  const look = (r: { action?: string; cards?: string }) => r.action === "look at his cards" && r.cards === "held";
  if (!v.awaits.some(look) && !v.inbox.some(r => r.must && r.when === "cards" && look(r))) return false;
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * hz));
  const hold = ticks(CATCH.holdSeconds);
  if (caught + hold >= (v.awaits[0]?.since ?? caught) + ticks(8)) return false;
  if (!view?.seats.Vince.inHand) return false;
  const ids = view.seats.Vince.cards.map(cardIdOf);
  if (ids.length !== 5 || new Set(ids).size !== 5) return false;

  const row = handOf(world.things, "Vince");
  if (!row.length) {
    // The table reads deal_done one tick later, then dealWaiting commits
    // every slot together. Even an immediate deal needs both legs of startPath.
    const w = world.things.waitingDeal;
    const named = world.game.happenings.some(e => e.kind === "deal_done" &&
      e.hand === view.handNumber && e.seatsDealt.includes("Vince"));
    const pending = w?.order.includes("Vince") && w.hands.Vince?.length === 5 &&
      w.hands.Vince.every((c, i) => cardIdOf(c) === ids[i]);
    return (named || !!pending) && ticks(PATH.flyLeastSeconds) + ticks(PATH.slideSeconds) > hold &&
      ids.every(id => world.things.list.some(t => t.kind === "card" && t.id === id && t.data.spot === "deck" && t.owner === null));
  }
  // Their flights are staggered. Match the whole deal, including slots
  // already at rest, but count only a still-open path strictly past release.
  const first = row[0].data.mvFirst;
  return row.length === 5 && typeof first === "number" && first <= world.tick &&
    row.every((t, i) => t.id === ids[i] && t.owner === "Vince" && t.data.spot === "row" &&
      t.data.slot === i && t.data.mvKind === "deal" && t.data.mvFirst === first) &&
    row.some(t => t.data.path && pathEnd(t) > caught + hold);
};

// The first request reserves R even before the table answers. Once held,
// it gives R back on throwTick, not one tick after the next catch.
const dartOwnsR = (darts: Readonly<StickMemory>, caught: number): boolean =>
  darts.toCatch.some(d => d.man === "Vince") ||
    darts.catching.some(d => d.man === "Vince") ||
    darts.held.some(d => d.man === "Vince" && d.throwTick !== undefined && d.throwTick > caught);

export const vinceBallBlockedByDart = (world: Readonly<World>, hand: Vec3, caught: number, darts: Readonly<StickMemory>): boolean =>
  dartOwnsR(darts, caught) && ballHandSide(world, "Vince", hand) === "handR";

// Vince's ballStep releases at the minimum hold, unlike Donnie's speech wait.
// The visual carry plan identifies the hand, not the release deadline.
const ballOwnsR = (world: Readonly<World>, balls: Readonly<BallMemory>, caught: number, hz: number): boolean => {
  const right = (b: { man: string; hand: Vec3 }) => b.man === "Vince" && ballHandSide(world, b.man, b.hand) === "handR";
  return balls.toCatch.some(right) || balls.catching.some(right) ||
    balls.held.some(b => b.man === "Vince" && (b.carry ? b.carry.side === "handR" : right(b)) &&
      caught < (b.backTick ?? b.since + Math.max(1, Math.round(BALL_CATCH.holdSeconds * hz))));
};

/** Vince's scheduling decision at shop entry. No contact, inventory or catch is needed to read it. */
export const vinceDartReserved = (world: Readonly<World>, caught: number, hz: number, darts?: Readonly<StickMemory>, balls?: Readonly<BallMemory>): boolean =>
  (darts !== undefined && dartOwnsR(darts, caught)) ||
  (balls !== undefined && ballOwnsR(world, balls, caught, hz)) ||
  pushingThroughThrow(world, caught, hz) || waitingThroughThrow(world, caught, hz) || cuffsThroughThrow(world, caught, hz);

/**
 * Give the engine the held item. `named` identifies a physical rocket, lighter or horn; a press names nothing.
 */
const giveUse = (engine: ShopEngine, action: ItemUseAction, named: string | null = null, order?: string, scripted = false, mounted = false): readonly ShopSoundHook[] | undefined => {
  if (!scripted && action.item === "extinguisher" && action.kind === "release") {
    // The loop remembers its own horn even if the order is gone. Never borrow a spare.
    engine.useItem(action);
    return;
  }
  if (action.item === "firecrackers" && action.kind === "throw_single" && action.cracker !== undefined) {
    // Already detached: no parent order is needed, and a spare must not be named in its place.
    engine.useItem(action);
    return;
  }
  const mine = (l: { itemId: string; confiscatedByVince?: boolean }): boolean => l.itemId === action.item && l.confiscatedByVince !== true;
  // A named table lighter has no order. Never substitute a bought spare for its opening sound.
  const exact = order ?? (action.item === "lighter" || action.item === "bottle_rocket" ? named : null);
  const loose = exact !== null ? engine.buying.looseItems.find(l => l.uid === exact && mine(l))
    : (named !== null ? engine.buying.looseItems.find((l) => l.uid === named && mine(l)) : undefined) ?? engine.buying.looseItems.find(mine);
  // A cap struck by hand is never an anonymous strike on the newest spare.
  if ((action.item === "flare" || action.item === "firecrackers") && exact !== null && !loose) return;
  if ((action.item === "firecrackers" || action.item === "hairspray") && !scripted && (exact === null || !loose || loose.broken)) return;
  if (!scripted && (action.item === "boombox" || action.item === "camera" || (action.item === "extinguisher" && action.kind !== "release")) &&
      (!exact || !loose || loose.broken)) return;
  if (mounted && (!loose || loose.uid !== named || order !== named || !engine.recovery.room.lighterLit)) return;
  const result = engine.useItem(action, loose ? { uid: loose.uid, kind: loose.itemId, ...(scripted ? { scripted: true } : {}) } : null, named, mounted);
  if (!scripted) placeBallImpact(action, result.effect.sounds, engine.tick);
  return result.effect.sounds;
};

// Keep the contact, sound, temper and any warning. A debounced bounce
// raises no contact of its own and must never mark a preceding catch.
const vinceMiss = (engine: ShopEngine, id?: string): void => {
  const action: ItemUseAction = { item: "darts", kind: "throw_at_man", man: "Vince" };
  markVinceMiss(action);
  const start = engine.raisedEvents.length;
  giveUse(engine, action, id, id);
  for (let i = start; i < engine.raisedEvents.length; i++) {
    const row = engine.raisedEvents[i];
    if (row.event === "use.darts.hit.vince") markVinceMiss(row);
  }
};

/** The rocket a launch is said for: the newest one bought tonight (as src/shop/engine.ts says it to the world). */
const newestRocket = (engine: ShopEngine): string | null => {
  let uid: string | null = null;
  for (const h of engine.buying.purchaseHistory) if (h.itemId === "bottle_rocket") uid = h.uid;
  return uid;
};

const handlePress = (engine: ShopEngine, press: string, refused?: RefusedShopPress[], world?: Readonly<World>): void => {
  if (press.startsWith(USE_PRESS)) {
    // A use of a thing, as a script or a gag gives it (src/shop/gags.ts). What it does is the engine's useItem.
    const action = useOfPress(press);
    if (!action) refused?.push({ press, tick: engine.tick, why: "not a use" });
    else if (!canUse(engine, action)) refused?.push({ press, tick: engine.tick, why: "not served tonight" });
    // A launch is not taken unless the rocket lies on the felt (the lead's B4028 (1); src/shop/rocket.ts).
    else if (world && action.item === "bottle_rocket" && action.kind === "launch" && !rocketLiesOnTheFelt(world, newestRocket(engine))) refused?.push({ press, tick: engine.tick, why: "the rocket does not lie on the felt" });
    else giveUse(engine, action, null, undefined, true);
    return;
  }
  if (press.startsWith(HANDS_PRESS)) {
    const action = handsOfPress(press);
    if (!action) refused?.push({ press, tick: engine.tick, why: "not a hand on a man" });
    else engine.handOnMan(action);
    return;
  }
  if (press === "shop.card.pick") {
    engine.pickUpCard();
    return;
  }
  if (press === "shop.card.put") {
    engine.putDownCard();
    return;
  }
  if (press === "shop.back") {
    engine.tapBack();
    return;
  }
  if (press === "shop.buy") {
    engine.tapBuy();
    return;
  }
  if (press === SHOW_PRESS) {
    const things = shownThings(TABLE.feltY);
    engine.show(things, showFeedOf(things));
    return;
  }
  if (press.startsWith("shop.buy:")) {
    const id = press.slice("shop.buy:".length);
    if (isShopItemId(id)) engine.buyDirect(id);
    return;
  }
  if (press.startsWith("shop.tile:")) {
    const id = press.slice("shop.tile:".length);
    if (isShopItemId(id)) engine.tapTile(id);
    return;
  }
  if (press.startsWith("shop.category:")) {
    const cat = press.slice("shop.category:".length);
    if (isShopCategory(cat)) engine.tapCategory(cat);
    return;
  }
  if (press === "shop.hover:none") {
    engine.hoverTile(undefined);
    return;
  }
  if (press.startsWith("shop.hover:")) {
    const id = press.slice("shop.hover:".length);
    if (isShopItemId(id)) engine.hoverTile(id);
    return;
  }
  if (press.startsWith("shop.nav:")) {
    const dir = press.slice("shop.nav:".length);
    if (isHouseCardNavDirection(dir)) applyHouseCardNav(engine, dir);
  }
};

/** Dispatches a house-card UV/raycast click hit result into the live ShopEngine. */
export const applyHouseCardHit = (engine: ShopEngine, hit: HouseCardHitResult): boolean => {
  if (hit.kind === "none" || !hit.press) return false;
  handlePress(engine, hit.press);
  return true;
};

/**
 * Dispatches a keyboard / VR-controller directional navigation input into the live ShopEngine,
 * keeping full parity with 3D raycast pointer input (`menu.pick` / `menu.tap`, `buy.card` /
 * `buy.short`, `SHORT`/bankroll gating, and `hoveredItemId` highlight ring).
 */
export const applyHouseCardNav = (
  engine: ShopEngine,
  dir: HouseCardNavDirection,
): HouseCardNavResult => {
  const menu = engine.menu;
  const c = engine.config;

  if (dir === "left" || dir === "right" || dir === "up" || dir === "down") {
    return navigateHouseCard(menu, dir, c);
  }

  if (dir === "nextTab" || dir === "prevTab") {
    const cats = c.shop.categories as readonly ShopCategory[];
    if (cats.length === 0) {
      return {
        changed: false,
        focusedItemId: menu.hoveredItemId ?? null,
        detailFocus: menu.detailFocus ?? null,
        category: menu.category,
        view: menu.view,
        open: menu.open,
      };
    }
    const curIdx = Math.max(0, cats.indexOf(menu.category));
    const delta = dir === "nextTab" ? 1 : -1;
    const nextCat = cats[(curIdx + delta + cats.length) % cats.length];
    const nextFirst = itemsInCategory(nextCat, c)[0]?.id ?? null;
    const changed =
      !menu.open ||
      menu.category !== nextCat ||
      menu.view !== "grid" ||
      menu.selectedItemId !== null ||
      (menu.hoveredItemId ?? null) !== nextFirst ||
      (menu.detailFocus ?? null) !== null;
    engine.tapCategory(nextCat);
    engine.hoverTile(nextFirst);
    return {
      changed,
      press: `shop.category:${nextCat}`,
      focusedItemId: nextFirst,
      detailFocus: null,
      category: nextCat,
      view: "grid",
      open: menu.open,
    };
  }

  if (dir === "back") {
    if (!menu.open) {
      engine.hoverTile(null);
      menu.detailFocus = null;
      return {
        changed: false,
        focusedItemId: null,
        detailFocus: null,
        category: menu.category,
        view: menu.view,
        open: false,
      };
    }
    if (menu.view === "detail") {
      const prevSelected = menu.selectedItemId;
      const catItems = itemsInCategory(menu.category, c);
      const restoredHover =
        prevSelected && catItems.some((it) => it.id === prevSelected)
          ? prevSelected
          : (catItems[0]?.id ?? null);
      engine.tapBack();
      engine.hoverTile(restoredHover);
      return {
        changed: true,
        press: "shop.back",
        focusedItemId: restoredHover,
        detailFocus: null,
        category: menu.category,
        view: "grid",
        open: menu.open,
      };
    }
    engine.putDownCard();
    return {
      changed: true,
      press: "shop.card.put",
      focusedItemId: null,
      detailFocus: null,
      category: menu.category,
      view: "grid",
      open: false,
    };
  }

  // dir === "confirm"
  if (!menu.open) {
    const firstId = itemsInCategory(menu.category, c)[0]?.id ?? null;
    engine.pickUpCard();
    menu.view = "grid";
    menu.selectedItemId = null;
    engine.hoverTile(firstId);
    menu.detailFocus = null;
    return {
      changed: true,
      press: "shop.card.pick",
      focusedItemId: firstId,
      detailFocus: null,
      category: menu.category,
      view: "grid",
      open: true,
    };
  }

  if (menu.view === "detail" && menu.selectedItemId) {
    const focus = menu.detailFocus ?? "buy";
    if (focus === "back") {
      const prevSelected = menu.selectedItemId;
      const catItems = itemsInCategory(menu.category, c);
      const restoredHover =
        prevSelected && catItems.some((it) => it.id === prevSelected)
          ? prevSelected
          : (catItems[0]?.id ?? null);
      engine.tapBack();
      engine.hoverTile(restoredHover);
      return {
        changed: true,
        press: "shop.back",
        focusedItemId: restoredHover,
        detailFocus: null,
        category: menu.category,
        view: "grid",
        open: menu.open,
      };
    }
    menu.detailFocus = "buy";
    engine.tapBuy();
    return {
      changed: true,
      press: "shop.buy",
      focusedItemId: null,
      detailFocus: "buy",
      category: menu.category,
      view: "detail",
      open: menu.open,
    };
  }

  const catItems = itemsInCategory(menu.category, c);
  const targetId =
    menu.hoveredItemId && catItems.some((it) => it.id === menu.hoveredItemId)
      ? menu.hoveredItemId
      : (catItems[0]?.id ?? null);
  if (!targetId) {
    return {
      changed: false,
      focusedItemId: null,
      detailFocus: null,
      category: menu.category,
      view: "grid",
      open: menu.open,
    };
  }
  engine.tapTile(targetId);
  menu.detailFocus = "buy";
  return {
    changed: true,
    press: `shop.tile:${targetId}`,
    focusedItemId: null,
    detailFocus: "buy",
    category: menu.category,
    view: "detail",
    open: menu.open,
  };
};

export { cardStateOfWorld };

/**
 * The table's own `mayTakeOff` (src/scenes/table; the lead's B1416, 3), read where the engine is made: the shop
 * asks it and nothing else which thing Sal may take off by hand. Where the table has none the engine keeps null and
 * no thing is ever named.
 */
const withTheTablesAnswer = (engine: ShopEngine): ShopEngine => {
  const own = (tableScene as unknown as { mayTakeOff?: ShopEngine["mayTakeOff"] }).mayTakeOff;
  engine.mayTakeOff = typeof own === "function" ? own : null;
  return engine;
};

/** The table's kinds as the ball's roll asks them (src/shop/ballback.ts): a kind's shape and full size, a rotation's turn about the upright. */
const FELT_KINDS: FeltKinds = { kindOf: (kind) => KINDS[kind], yawOf, inReach: (x, z) => insideReach([x, z]) };

export const shopSystem = (options: ShopSystemOptions = {}): ShopSystem => {
  const baseConfig = options.config ?? defaultConfig;
  const answers = new LastSteps();
  const orders = new Map<WorkedUse, string>();
  const streams: WorkedUse[] = [];
  // A standalone shop without the game's hook has neither lines nor physical confirmations.
  const deferAnswer = options.shopMomentPending ? answers.add : undefined;
  let engine: ShopEngine = withTheTablesAnswer(createShopEngine({ config: baseConfig, startTick: 0, deferAnswer }));
  let soundCursor = 0;
  // The table shows accepted spends on its next step. A hit or a shop request alone isn't a catch.
  const cashDue = new Map<string, { man: ManName; stacks: number; tick: number }>();
  let playback: ReturnType<typeof shopPlayback> | undefined;
  let eventCursor = 0;
  let dispatched: DispatchedShopEvent[] = [];
  let refused: RefusedShopPress[] = [];
  let byHands: HeardByHands[] = [];
  /** The flights of thrown things already answered (src/shop/hears.ts): "<thing id>@<tick the hand let go>". */
  let heardThrows = new Set<string>();
  const crackerFlights = new Map<string, number>();
  let workMemory = newWorkMemory();
  // A worked trigger can have no usable order. Only a physical click accepted
  // by the shop can join the running motor, in switch order, not grip order.
  const motorPairs = new Set<string>();
  let noiseMemory = newNoiseMemory();
  let stickMemory = newStickMemory();
  let coinMemory = newCoinMemory();
  let ballMemory = newBallMemory();
  let keepMemory = newKeepMemory();
  let cigarMemory = newCigarMemory();
  /** The table's count of peanuts eaten as the shop last read it (src/shop/hears.ts, peanutsEatenCount). */
  let peanutsEatenSeen = 0;
  // C6.10 counts separate, accepted throws, not bounces, warnings or misses.
  let vincePeanuts = 0;
  // The gag being played: the step that is next, and the tick its wait ends on (null until what it needs is there).
  // `endsAt`: the last tick of the gag's own length (SHOP_GAGS[name].seconds from its first tick), the night's last
  // tick for the shop's loops (the lead's B3553 (1)); null until the gag's first tick.
  let gag: { name: string; steps: readonly GagStep[]; next: number; readyAt: number | null; endsAt: number | null } | null = null;
  // The take's last stepped tick, inclusive, when the take has told it (takeEndsAt); null in a night told nothing.
  let takeLast: number | null = null;
  let touch: CardTouchReader = createCardTouchReader(baseConfig);
  const gagPresses = (world: Readonly<World>, tick: number, hz: number): string[] => {
    const out: string[] = [];
    while (gag && gag.next < gag.steps.length) {
      const step = gag.steps[gag.next];
      if (step.needs && !world.shop.bought.some((b) => b.item === step.needs)) {
        gag.readyAt = null;
        break;
      }
      if (gag.readyAt === null) gag.readyAt = tick + Math.max(0, Math.round(step.wait * hz));
      if (tick < gag.readyAt) break;
      out.push(step.press);
      gag.next += 1;
      gag.readyAt = null;
      // One step a tick: the next step's wait starts on the tick after this one was given.
      break;
    }
    return out;
  };
  let buildGen = 0;
  let drawer: {
    draw(
      world: Readonly<World>,
      frame: FrameInfo,
      liveState: Readonly<ShopEngine["menu"]>,
      liveNonPotDollars: number,
    ): void;
    dispose(): void;
  } | null = null;

  /** Events taken up and not yet given to the game: `dispatched` from this index on. */
  let givenCursor = 0;

  // The events raised before or during this tick are taken up, in order. Nobody is told here: `gives` hands
  // them to the game on the next tick.
  const dispatchNewEvents = (tick: number): void => {
    while (eventCursor < engine.raisedEvents.length) {
      const ev: RaisedShopEvent = engine.raisedEvents[eventCursor++];
      const record: DispatchedShopEvent = {
        ...(ev.answerTo ? { answerTo: ev.answerTo } : {}),
        event: ev.event,
        man: ev.man,
        moment: ev.moment,
        raisedTick: ev.tick,
        dispatchedTick: tick,
        givenTick: null,
      };
      if (isVinceMiss(ev)) markVinceMiss(record);
      if (ev.event === "hands.pat.vince") carryPat(ev, record);
      dispatched.push(record);
      options.onEventDispatched?.(record);
    }
  };

  const gives: System = {
    // In the slot "game", listed before the game. Not in the slot "moves": that slot holds the move reader
    // and, in a night played by name, the made-up player, and two tests outside the shop count them
    // (tests/engine.test.ts, tests/engine.keysnight.test.ts). The engine keeps the list's order inside a slot.
    name: "game.shopGives",
    slot: "game",
    init(): void {
      // The shop's own init (it runs after this one: its slot is later) starts the night's lists.
    },
    step(world: World, _inputs: Inputs, tick: number): void {
      // Leave closes game.player immediately. Deliver the previous tick's batch in order
      // before that boundary, or a refusal already shown on the card never reaches the game.
      if (givenCursor === dispatched.length) return;
      const moves = world.hands.moves;
      const leave = moves.findIndex(move => move.do === "leave");
      let at = leave < 0 ? moves.length : leave;
      // A scripted thing can precede the shop's batch. Count only identical
      // stamped requests, not ordinary unmarked ones or another man's hits.
      for (const b of world.shop.salDartBounces ?? []) {
        if (b.ordinal === undefined || b.hit + 2 !== tick) continue;
        for (let i = 0; i < at; i++) {
          const m = moves[i];
          if (m.do === "thing" && m.name === "use.darts.hit.sal" && m.man === "Sal" && m.happenedTick === tick - 1) b.ordinal++;
        }
      }
      for (; givenCursor < dispatched.length; givenCursor++) {
        const e = dispatched[givenCursor];
        // The tick of the use travels with it (the lead's ruling B429, point 2 (a)): the game says it on
        // `thing_done`, and the talk counts the wait before the answer's first line from it, not from this tick.
        const move = { do: "thing" as const, name: e.event, man: e.man, happenedTick: e.dispatchedTick,
          ...(e.answerTo ? { answerTo: e.answerTo } : {}) };
        if (isVinceMiss(e)) markVinceMiss(move);
        if (e.event === "hands.pat.vince") carryPat(e, move);
        moves.splice(at++, 0, move);
        e.givenTick = tick;
      }
    },
  };

  return {
    name: "shop",
    slot: "shop",
    engine: () => engine,
    dispatchedEvents: () => dispatched,
    gives,
    playGag(name: string): boolean {
      if (!Object.prototype.hasOwnProperty.call(SHOP_GAGS, name)) return false;
      gag = { name, steps: SHOP_GAGS[name].steps, next: 0, readyAt: null, endsAt: null };
      return true;
    },
    takeEndsAt(lastTick: number): void {
      takeLast = Number.isFinite(lastTick) ? Math.floor(lastTick) : null;
    },
    gag: () => (gag ? { name: gag.name, done: gag.next, steps: gag.steps.length } : null),
    refusedPresses: () => refused,
    heardByHands: () => byHands,
    cardTouch: () => touch.last(),
    init(world: World, ctx: Ctx): void {
      delete world.shop.mountedImpact;
      delete world.shop.heldImpact;
      delete world.shop.propFrost;
      delete world.shop.blastSources;
      delete world.shop.salBareFeltAt;
      delete world.shop.salHairTossAt;
      delete world.shop.ownWarning;
      answers.clear();
      orders.clear();
      engine = withTheTablesAnswer(createShopEngine({
        deferAnswer,
        config: ctx.config,
        startTick: world.tick,
        wallet: walletFromView(world.game.view, ctx.config),
      }));
      soundCursor = 0;
      cashDue.clear();
      playback = typeof ctx.random?.stream === "function" ? shopPlayback(ctx) : undefined;
      eventCursor = 0;
      dispatched = [];
      givenCursor = 0;
      refused = [];
      byHands = [];
      heardThrows = new Set();
      crackerFlights.clear();
      workMemory = newWorkMemory();
      motorPairs.clear();
      delete world.shop.clipperMotor;
      delete world.shop.clipperCut;
      noiseMemory = newNoiseMemory();
      stickMemory = newStickMemory();
      clearDartReach(world.shop);
      delete world.shop.salDartBounces;
      delete world.shop.vinceDartBounces;
      coinMemory = newCoinMemory();
      writeCoins(world.shop, coinMemory);
      ballMemory = newBallMemory();
      keepMemory = newKeepMemory();
      cigarMemory = newCigarMemory();
      // Peanuts the table counted eaten before this night's first tick are not said.
      peanutsEatenSeen = peanutsEatenCount(world);
      vincePeanuts = 0;
      delete world.shop.peanutReplies;
      delete world.shop.peanutHit;
      gag = null;
      takeLast = null;
      touch = createCardTouchReader(ctx.config);
      soundCursor = engine.syncWorld(world, soundCursor, playback);
      delete world.shop.lighterThing;
      delete world.shop.sprayStream;
    },
    step(world: World, inputs: Inputs, tick: number): void {
      // Sync live player money from the game's real table pile every tick (kit/13-SHOP.md:39-40).
      // A fine asked of the game on the step before is no longer held apart (B8563; src/shop/engine.ts, mirrorWallet).
      engine.mirrorWallet(world.game.view ? walletFromView(world.game.view, engine.config) : null);

      // Sync engine tick before lifecycle hooks so onNewNight / onShuffleStart stamp the current tick.
      // Reject corrupt ticks (NaN / +/-Infinity / negative / > MAX_SAFE_TICK) so engine state recovers on the next valid tick.
      const safeTick = isValidTick(tick) ? Math.floor(tick) : engine.tick;
      engine.tick = safeTick;
      // Men have read the previous reply. Only unresolved contacts of the
      // preceding step are due below; a new contact has its own id and tick.
      let dealerHits = world.shop.salDartBounces;
      if (dealerHits) delete world.shop.salDartBounces;
      let vinceHits = world.shop.vinceDartBounces;
      if (vinceHits) delete world.shop.vinceDartBounces;
      if (world.shop.peanutReplies) delete world.shop.peanutReplies;
      if (world.shop.peanutHit) delete world.shop.peanutHit;
      let returnId: string | null = null;
      const wasLit = world.shop.lighterLit === true;
      const previous = world.shop.lighterThing;
      let flameOwner = previous;
      let ignition: ReturnType<typeof heldLaunch> = null;

      // React to poker hand / night lifecycle happenings from this tick.
      let vinceGivesBack = false;
      for (const h of world.game.happenings) {
        if (h.kind === "night_started" && safeTick > 0) {
          dealerHits = undefined;
          vinceHits = undefined;
          answers.clear();
          delete world.shop.salBareFeltAt;
          delete world.shop.salHairTossAt;
          delete world.shop.heldImpact;
          delete world.shop.propFrost;
          delete world.shop.blastSources;
          workMemory.slowAt.left = workMemory.slowAt.right = null;
          workMemory.squeezing.left = workMemory.squeezing.right = null;
          delete world.shop.sprayStream;
          workMemory.mist.left = workMemory.mist.right = null;
          workMemory.armed.left = workMemory.armed.right = null;
          for (const id of workMemory.buzzing) {
            workMemory.on.delete(id);
            workMemory.zoneAt.delete(id);
          }
          workMemory.buzzing.clear();
          motorPairs.clear();
          delete world.shop.clipperMotor;
          delete world.shop.clipperCut;
          workMemory.cutting.clear();
          workMemory.cuttingVoices.clear();
          workMemory.clipKept.clear();
          engine.onNewNight();
          clearDartReach(world.shop);
          crackerFlights.clear();
          flameOwner = undefined;
          coinMemory = newCoinMemory();
          vincePeanuts = 0;
        } else if (h.kind === "shuffle_started") {
          if (engine.onShuffleStart()) world.shop.salHairTossAt = safeTick;
        } else if (h.kind === "hand_ended") {
          answers.handOver();
          if (engine.onHandEnd().returnedVinceUids.length > 0) vinceGivesBack = true;
        }
      }

      // What the shop held at the night's end is given back by the game itself (B1379, 1: world.shop.held,
      // Game.shopHolds): it is in the view's count just read, and nothing is added here.

      // Settle any pending `taking_payment` order against this tick's `game.happenings` BEFORE
      // processing new shop presses so `netAvailableDollars` never double-deducts an order
      // that `game` already took money for on this tick.
      const gate = serveGateOf(world, engine.config, false);
      engine.settlePendingPayment(gate, world);

      // Process any scripted or hand-read shop presses for this tick (ignored once the night is over).
      const inputPresses = Array.isArray(inputs?.presses) ? inputs.presses : [];
      const handPresses = Array.isArray(world.hands?.presses) ? world.hands.presses : [];
      // The presses of the gag being played (src/shop/gags.ts) come after the script's and the hands' own.
      const ownPresses = gate.nightOver ? [] : gagPresses(world, safeTick, engine.config.clock.tickHz);
      // What the player's fingers do to the card itself (src/shop/touch.ts): taking it up, laying it down, and a
      // fingertip on a tag, a tile, Buy or Back. Read from world.hands and world.things as they stand this tick.
      const touchPresses = gate.nightOver ? [] : touch.read(world, safeTick, engine.menu, inputs?.xrWatchBlocked);
      if (!gate.nightOver && (inputPresses.length > 0 || handPresses.length > 0 || ownPresses.length > 0 || touchPresses.length > 0)) {
        const seen = new Set<string>();
        for (const p of [...inputPresses, ...handPresses, ...touchPresses, ...ownPresses]) {
          if (typeof p === "string" && p.startsWith("shop.") && !seen.has(p)) {
            seen.add(p);
            const litBeforePress = engine.recovery.room.lighterLit;
            handlePress(engine, p, refused, world);
            // A script can put a hand's flame out and light a new wick in this same frame.
            // Let the hands and cigar see each change before they act. Neither the old grip
            // nor its pending shut belongs to a new flame. A miss or a redundant flick is not a change.
            if (litBeforePress !== engine.recovery.room.lighterLit) {
              world.shop.lighterLit = engine.recovery.room.lighterLit;
              delete world.shop.lighterThing;
              flameOwner = undefined;
              workMemory.litHeld = null;
            }
          }
        }
      }

      // A press above can start the shared voice on the very man a hand
      // clips this tick. Only a play emitted by the hand has a moving owner.
      // Keep the hook itself: exchanging a peanut landing for a reply
      // before sync can move this play to an earlier slot.
      let handCut: { hook: ShopSoundHook; thing: string } | undefined;
      // What the player's hands threw at a man (src/shop/hears.ts): the table's own row "hit" on a man's name, of
      // a thing a hand let go. It is given to the engine as the press of that use or hand would have been.
      if (!gate.nightOver) {
        const note = (by: HeardByHands["by"], act: ItemUseAction | { kind: string; man: ManName }) => byHands.push({ tick: safeTick, by, what: "item" in act ? `${act.item}.${act.kind}` : `${act.kind}.${act.man}` });
        let ballHand: Vec3 | null = null;
        trackCrackerFlights(world, safeTick, engine.config.clock.tickHz, crackerFlights);
        for (const thrown of throwsHeard(world, safeTick, engine.config.clock.tickHz, heardThrows, crackerFlights)) {
          note("throw", "hand" in thrown.act ? thrown.act.hand : thrown.act.use);
          if ("hand" in thrown.act) {
            const outcome = engine.handOnMan(thrown.act.hand);
            // Only the physical glass carries a point here. Never transfer it to a temper reply.
            placeImpact(thrown.act.hand, outcome.effect.sounds);
            if (thrown.act.hand.kind === "throw_peanut") {
              for (const r of outcome.resolutions) {
                if (r.debounced || !r.raisedEvents.includes(r.event)) continue;
                if (r.event === "hands.peanut.vince") {
                  const count = ++vincePeanuts;
                  if (count === 1 || count === 2 || count === 3) {
                    world.shop.peanutHit = { thing: thrown.thing, tick: safeTick, count };
                    if (count === 3) (world.shop.peanutReplies ??= []).push({ man: "Vince", thing: thrown.thing, tick: safeTick });
                  }
                }
                if (r.event === "hands.peanut.donnie") answers.namePeanut(safeTick, thrown.thing);
                if (r.event === "hands.peanut.donnie" && r.sounds.some(s => s.id === "peanut.land" && s.source === "seat:You")) {
                  returnId = thrown.thing;
                }
              }
            }
            // Money thrown at a man is his to keep (the lead's B8217): one spend of the game's own, to that man, for
            // the thing that hit him (src/scenes/table/cashkept.ts, the joiner's). None where it is not his to spend.
            const kept = cashSpendOf(world, thrown, engine.pendingSpends);
            if (kept) engine.pendingSpends.push(kept);
          }
          // A dart at a man who catches (Sal, Vince; src/shop/stuck.ts, CATCH): the dart is asked of the table on
          // this tick and the use is given on the next, caught or not, when the table has answered.
          else if (thrown.act.use.item === "darts" && thrown.act.use.kind === "throw_at_man" && CATCH.men.includes(thrown.man) && usableNow(engine, "darts") && dartHandFree(world, thrown.man, engine.tick + 1, engine.config, engine.buying.queue)) {
            // An empty palm isn't a spare arm in a two-handed deal. Only
            // reject when BOTH the performance and its game commitment
            // continue past the entire show. Not the game's stage or speech.
            const s = world.men.Sal;
            const away = salDartAwayTick(safeTick + 1, engine.config.clock.tickHz);
            if (thrown.man === "Sal" && engine.config.game.dealer === "Sal" && s.action === "deal" &&
                s.actionSince <= safeTick + 1 && s.actionUntil > away && s.busyUntil !== null && s.busyUntil > away) {
              (world.shop.salDartBounces ??= []).push({ id: thrown.thing, hit: safeTick });
              // As with a refused stick, no second request on the rebound.
              stickMemory.refused.add(thrown.thing);
            } else if (thrown.man === "Vince" && vinceDartReserved(world, safeTick + 1, engine.config.clock.tickHz, stickMemory, ballMemory)) {
              (world.shop.vinceDartBounces ??= []).push({ id: thrown.thing, hit: safeTick });
              stickMemory.refused.add(thrown.thing);
            } else askCatch(stickMemory, thrown.thing, thrown.man);
          }
          // The ball within reach of a free hand of Donnie's or Vince's (src/shop/ballback.ts): asked of the table on
          // this tick; the use is given on the next, caught or not, when the table has answered.
          else if (thrown.act.use.item === "ball" && thrown.act.use.kind === "throw_at_man" && usableNow(engine, "ball") &&
            (ballHand = ballCatchHand(world, thrown.man, ballHitAt(world, thrown.thing, thrown.man))) !== null &&
            !(thrown.man === "Vince" && vinceBallBlockedByDart(world, ballHand, safeTick + 1, stickMemory))) askBallCatch(ballMemory, thrown.thing, thrown.man, ballHand);
          else if (thrown.act.use.item === "firecrackers") {
            // A repeated hit on a spent single isn't a second throw of an ordinary object either.
            if (canUse(engine, thrown.act.use)) giveUse(engine, thrown.act.use);
          }
          else if (usableNow(engine, thrown.act.use.item)) giveUse(engine, thrown.act.use);
          else engine.handOnMan({ kind: "throw_other", man: thrown.man });
        }
        // A pulled-off cracker the hand threw that came down on anything but a man: it goes off where it is.
        for (const cracker of crackersLanded(world, safeTick, engine.config.clock.tickHz, heardThrows, crackerFlights)) {
          if (!engine.crackerWentOff(cracker.made, cracker.thing)) continue;
          byHands.push({ tick: safeTick, by: "throw", what: "firecrackers.single_lands" });
          engine.joltOfTick(crackerJolt(placeOfThing(world, cracker.thing)));
        }
        // An empty hand of the player's that landed on a man.
        for (const act of touchesHeard(world, inputs, safeTick, engine.config.clock.tickHz, workMemory)) {
          note("touch", act);
          const result = engine.handOnMan(act);
          if (act.kind === "slap" || act.kind === "head_pat" || act.kind === "hair_ruffle") placeImpact(act, result.effect.sounds);
        }
        // A hand of the player's that took hold of a man's own glass, of his cards or of his money.
        for (const act of grabsHeard(world, safeTick, engine.config.clock.tickHz, workMemory)) {
          note("grab", act);
          engine.handOnMan(act);
        }
        // The table's cigar cutter held to a man's finger, cigar or toothpick.
        for (const act of cutterHeard(world, safeTick, engine.config.clock.tickHz, workMemory)) {
          note("touch", act);
          engine.handOnMan(act, world);
        }
        // What the hand that holds a thing did with it: the index finger closed on it anew, or it came to a man.
        orders.clear();
        streams.length = 0;
        let workedClippers = false;
        const works = worksHeard(world, inputs, workMemory, engine.config, orders, streams, engine.buying.looseItems);
        // Both hands saw the same burning wick. Resolve its contact before the first blast
        // puts it out, not as a new flame just because the horn was in the left hand.
        if (works.length === 2 && engine.recovery.room.lighterLit && !engine.extinguisherBlasting &&
            works[0]!.item === "extinguisher" && works[0]!.kind === "squeeze" &&
            works[1]!.item === "lighter" && works[1]!.kind === "flame_at_man") {
          works.reverse();
        }
        for (const heard of works) {
          // The launch's name of the thing held to the flame goes beside the use, not in it (B6023 (3)).
          const named = heard.item === "bottle_rocket" && heard.kind === "launch" && typeof heard.thing === "string" ? heard.thing : null;
          const use: ItemUseAction = named === null ? heard : { item: "bottle_rocket", kind: "launch" };
          note("work", use);
          if (usableNow(engine, use.item) || (use.item === "extinguisher" && use.kind === "release")) {
            const flick = use.item === "lighter" && use.kind === "flick";
            const before = engine.recovery.room.lighterLit;
            const uid = orders.get(heard);
            const source = flick ? workMemory.litHeld : use.item === "extinguisher" ? uid ?? null : named;
            if (use.item === "clippers" && uid) {
              // Replace this pair's old contact only. Only a successful cut adds it back.
              workedClippers = true;
              workMemory.cuttingVoices.delete(uid);
              const from = engine.sounds.length;
              giveUse(engine, { ...use, [HAND_CUTS]: workMemory.cuttingVoices }, source, uid);
              if (use.kind === "cut" && workMemory.cuttingVoices.has(uid)) {
                for (let index = from; index < engine.sounds.length; index++) {
                  const hook = engine.sounds[index]!;
                  if (hook.id === "clip.cut" && hook.loop) handCut = { hook, thing: uid };
                }
              }
            } else {
              if (named && !heard.mounted && engine.recovery.room.rocketLaunchedAtTick !== safeTick) {
                ignition = heldLaunch(world, named);
              }
              giveUse(engine, use, source, uid, false, heard.mounted);
            }
            if (flick && !before && engine.recovery.room.lighterLit) flameOwner = source ?? undefined;
            // THE SNAP'S OWN CAMERA AT THE FLASH (the lead's B9519): the pose the snap's man was read on, kept for the print's picture.
            if (use.item === "camera" && use.kind === "snap") {
              const at = cameraAtSnap(world, orders.get(heard));
              if (at) engine.noteSnapLens(at);
            }
            // ONE ACTUAL FLICK (the lead's B8051): the hand that holds a lighter lit it on this tick. The talk's own
            // name `lighter.flick` (C9.m01) is raised once, as `peanut.eat` is, and goes to the game by the giver.
            // The hand action was already counted by note("work", use) above.
            if (use.item === "lighter" && use.kind === "flick") engine.raiseTableName("lighter.flick");
          }
        }
        // One keyed loop of each kind. A same-tick change of hands must not
        // stop/restart a voice, regardless of which hand was read first.
        const horns = workMemory.squeezing;
        if (horns.left || horns.right) {
          engine.followBlast(horns.left?.id, horns.right?.id);
          // A horn back on clear skin restores only the temporary coating.
          // Neither a held aim nor a crossing during the reply extends it.
          if (engine.extinguisherBlasting) for (const horn of [horns.left, horns.right]) {
            const man = horn?.reentry;
            if (man && engine.recovery.men[man].frostedUntilTick === null && world.shop.marks[man].frostUntil === null)
              applyFrost(engine.recovery, man, engine.tick, engine.config);
          }
        }
        if (workedClippers) {
          if (!workMemory.cuttingVoices.size) stopClippersCut(engine.recovery, engine.tick, engine.sounds);
          if (!workMemory.buzzing.size) stopClippersBuzz(engine.recovery, engine.tick, engine.sounds);
        }
        // Continue the loop without recording hundreds of new trigger presses.
        for (const use of streams) if (usableNow(engine, use.item)) giveUse(engine, use, null, orders.get(use));
        // A roll of quarters the hand brought down on the table's rail: the table's own row "struck" on "rail".
        // The roll that was struck is the one cracked (its order's id), where it is loose and Vince has not taken it.
        for (const roll of strikesHeard(world)) {
          const loose = engine.buying.looseItems.find((l) => l.uid === roll.uid && l.itemId === "quarters" && l.confiscatedByVince !== true);
          if (!loose) continue;
          const use: ItemUseAction = { item: "quarters", kind: "crack_roll" };
          note("strike", use);
          const result = engine.useItem(use, { uid: loose.uid, kind: loose.itemId });
          placeImpact(roll, result.effect.sounds);
        }
        // A peanut that landed in a man's glass: the table's own row "landed" on the glass. The peanut is the
        // table's (out of the bowl that stands on the table, not a thing bought from Sal), so nothing bought is asked
        // for: the use raises the talk's own name for Sal's glass and nothing for the other two (src/shop/items.ts).
        for (const landed of peanutsInGlassHeard(world)) {
          const use: ItemUseAction = { item: "peanuts", kind: "in_glass", man: landed.man };
          note("land", use);
          engine.useItem(use, null);
        }
        // A peanut the player ate: the table's own count went up. One of the talk's own names, of no man.
        for (let eaten = peanutsEatenCount(world); peanutsEatenSeen < eaten; peanutsEatenSeen++) {
          byHands.push({ tick: safeTick, by: "eat", what: "peanut.eat" });
          engine.raiseTableName("peanut.eat");
        }
        // A glass or bottle poured at a man: a spill or the continuing stream.
        for (const { man, act, order } of poursHeard(world, workMemory, engine.config)) {
          note("pour", "hand" in act ? act.hand : act.use);
          if ("hand" in act) engine.handOnMan(act.hand);
          else if (usableNow(engine, act.use.item)) {
            // Unlike a scripted use, a spill has a known source. Stock or stale bottles still wet the
            // man, but never let Vince take a different purchase in place of the one that poured.
            const loose = order === null ? null : engine.buying.looseItems.find(l =>
              l.uid === order && l.itemId === act.use.item && !l.confiscatedByVince && !l.broken);
            engine.useItem(act.use, loose ? { uid: loose.uid, kind: loose.itemId } : null);
          } else engine.handOnMan({ kind: "drink_splash", man, soundId: "liquid.poured" });
        }
      }

      // The can shaken or dropped, the extinguisher set down (src/shop/hears.ts): a sound of the thing, and no event.
      // Heard after the night is over too: a can dropped then still sounds.
      for (const noise of noisesHeard(world, safeTick, engine.config.clock.tickHz, noiseMemory)) {
        engine.heardNoise(noise.id, noise.source, noise.thing, noiseMemory.speed.get(noise), noiseMemory.dartImpact.get(noise));
      }

      // The darts (src/shop/stuck.ts): one that hit hard and straight is asked of the table; one the table has set away is stuck.
      const darts = sticksStep(world, safeTick, engine.config.clock.tickHz, stickMemory);
      if (gate.nightOver) clearDartReach(world.shop);
      else if (crackerFlights.size || dartReach(world.shop)) {
        stepDartReach(world, safeTick, clockNumbers(engine.config), crackerFlights, engine.buying.looseItems,
          stickMemory, vinceDartReserved(world, safeTick + 1, engine.config.clock.tickHz, stickMemory, ballMemory));
      }
      if (darts.ask.length > 0 || darts.stuck.length > 0) engine.dartsOfTick(darts.ask, darts.stuck, STICK.most, !gate.nightOver);
      engine.dartsHeldOfTick(stickMemory.held);
      const donnie = world.men.Donnie;
      const coinHandFree = !gate.nightOver && !donnie.counter && gestureFree(donnie, safeTick) &&
        !world.things.peanutActs?.some(a => a.man === "Donnie") &&
        !world.shop.ballHeld?.some(b => b.man === "Donnie");
      const coins = coinsStep(world, safeTick, coinMemory, coinHandFree);
      if (coins.ask.length) engine.dartsOfTick(coins.ask, [], STICK.most, !gate.nightOver);
      // The catches asked on the tick before: the use of the dart at the man, caught (catch.palm) or not (darts.bounce).
      if (!gate.nightOver) {
        for (const c of darts.caught) {
          const hooks = giveUse(engine, { item: "darts", kind: "throw_at_man", man: c.man as ManName, caught: true });
          if (hooks) engine.placeDartCatch(c.id, c.man, hooks);
        }
        for (const c of darts.missed) {
          if (c.man === "Vince") vinceMiss(engine);
          else giveUse(engine, { item: "darts", kind: "throw_at_man", man: c.man as ManName });
        }
        // Same clock as a failed catch. No table request, held dart or
        // board credit. Never substitute a different order for this one.
        if (vinceHits) for (const b of vinceHits) {
          if (b.hit + 1 !== safeTick) continue;
          const order = orderUidOfThing(b.id);
          if (order && world.things.list.some(t => t.id === b.id && t.kind === "dart" && t.data.bought === order))
            vinceMiss(engine, b.id);
        }
        // Same clock and use as a missed catch, without ever naming this id
        // to the table for removal. A debounced hit has no body event to skip.
        if (dealerHits) for (const b of dealerHits) {
          if (b.ordinal !== undefined || b.hit + 1 !== safeTick) continue;
          const start = engine.raisedEvents.length;
          giveUse(engine, { item: "darts", kind: "throw_at_man", man: "Sal" }, b.id, orderUidOfThing(b.id) ?? undefined);
          for (let i = start; i < engine.raisedEvents.length; i++) {
            if (engine.raisedEvents[i].event !== "use.darts.hit.sal") continue;
            let ordinal = 0;
            for (let j = eventCursor; j < i; j++) if (engine.raisedEvents[j].event === "use.darts.hit.sal") ordinal++;
            (world.shop.salDartBounces ??= []).push({ ...b, ordinal });
          }
        }
      }
      // Vince's dart stands in the bull: the board's sound from the dart, and no bull of the player's.
      for (const row of darts.landed) engine.dartLanded(row.id, row.p);

      // The ball a man catches and gives back (src/shop/ballback.ts): named to the table, held, then given back.
      const balls = ballStep(world, safeTick, engine.config.clock.tickHz, ballMemory, TABLE.feltY, TABLE.feltRadius, FELT_KINDS);
      if (balls.ask.length > 0 || balls.back.length > 0 || balls.changed) engine.ballsOfTick(balls.ask, balls.back, balls.changed ? ballMemory.held : null);
      // The catches asked on the tick before: the use of the ball at the man, caught (catch.palm) or not (hit.body).
      if (!gate.nightOver) {
        for (const c of balls.caught) giveUse(engine, { item: "ball", kind: "throw_at_man", man: c.man as ManName, freeHandInReach: true });
        for (const c of balls.missed) giveUse(engine, { item: "ball", kind: "throw_at_man", man: c.man as ManName });
      }

      // THE ROCKET HAS POPPED AND COME TO REST (script/shop_events.json, use.bottle_rocket.spent; the lead's B8059): on
      // the tick the flight the shop said ends (world.shop.rocket.until, src/shop/rocket.ts) the use is given, once
      // for one launch (the engine keeps which). Before this only a press said it.
      const flown = gate.nightOver ? null : shopRocketOf(world);
      if (flown !== null && safeTick === flown.until) {
        giveUse(engine, { item: "bottle_rocket", kind: "spent" });
      }

      // The rocket's skitter over the felt kicks what lies near it (src/shop/jolt.ts).
      engine.joltOfTick(rocketJolt(flown, safeTick, TABLE.feltY, TABLE.feltRadius));

      // The table's count is taken on every tick, said or not: a peanut eaten once the night is over is never said.
      peanutsEatenSeen = peanutsEatenCount(world);

      // Where tonight's bought things are and whether the head sees them (the table's things, the hands' head).
      // A coin that hit Donnie can be resting before his arm starts moving, or while his hand is busy.
      // It is not spare change. coinsStep drops the claim on a regrip, a miss or a fall to the floor.
      const pendingPickups = !gate.nightOver && coinMemory.hit.size ? coinMemory.hit : undefined;
      engine.readWorld(world, pendingPickups);

      // Work on this tick, before the engine increments it. This also lets
      // keepStep, the spend reader and the table see each answer just once.
      if (gate.nightOver) {
        answers.clear();
        delete world.shop.salBareFeltAt;
        delete world.shop.salHairTossAt;
      } else if (options.shopMomentPending) answers.advance(engine, world, options.shopMomentPending);

      // Step serve queue and recovery aligned with engine tick.
      engine.step(gate);

      // NO LOOP OUTLIVES ITS NIGHT (the lead's B3553 (1)). The night is over for the shop from the tick its gate
      // reads it over (the game's view: a leave, a bust, the keys' hand; no press and no use of the hands is taken
      // from then on, so nothing the player does could stop a loop any more). A gag's night has no such end: it is
      // the gag's own length, and its last tick ends the loops the gag left running.
      if (gag !== null && gag.endsAt === null) gag.endsAt = safeTick + Math.round(SHOP_GAGS[gag.name].seconds * engine.config.clock.tickHz) - 1;
      // On a gag's last tick nothing that sounds is changed, and the voices are asked for again if a further tick
      // is stepped: a take may be named longer than its gag (engine.onGagEnd; the lead's B3586 (1)).
      if (gate.nightOver) engine.onNightEnd();
      // A take that has told its last stepped tick (takeEndsAt; the lead's B3633) ends the loops there instead, and
      // the gag's own length writes nothing: no stop and play pair in a take longer than its gag.
      // At a gag's own length the boombox's hiss is stopped its fade sooner, so that its voice has ended on the
      // gag's last tick (the lead's B3774 (4)): the engine is asked from that many ticks before the last tick on.
      else if (takeLast !== null) {
        if (safeTick === takeLast) engine.onGagEnd();
      } else if (gag !== null && gag.endsAt !== null && safeTick <= gag.endsAt && gag.endsAt - safeTick <= engine.gagEndLeadTicks()) engine.onGagEnd(gag.endsAt - safeTick);

      // WHAT VINCE TOOK AND KEEPS (src/shop/vincekeeps.ts): the orders his step 3 took on this tick are named to the
      // table, and on the hand's end they are given back as a caught ball is.
      const keeps = keepStep(world, safeTick, keepMemory, engine.drainVinceTook(), vinceGivesBack, TABLE.feltY, TABLE.feltRadius, FELT_KINDS);
      if (keeps.taken.length > 0 || keeps.back.length > 0 || keeps.changed) engine.keptOfTick(keeps.orders, keeps.taken, keeps.back, keeps.changed ? keepMemory.kept : null);

      // THE PLAYER'S OWN CIGAR (src/shop/cigar.ts; C15): taken out of the box, cut, lit, drawn on, put out.
      if (!gate.nightOver) engine.cigarOfTick(cigarStep(world, inputs, safeTick, cigarMemory, engine.extinguisherBlasting));

      // Take up the events raised before or during this tick. The game is given them on the next tick.
      dispatchNewEvents(safeTick);

      // The standalone shop has no table. Its return sound is a promise of a
      // landing, not a second impact at the instant the player hits Donnie.
      // Exchange only that promise for the actual toss. This also covers his
      // last temper step after a drink, a grab or another thrown object.
      for (let i = soundCursor; !gate.nightOver && i < engine.sounds.length; i++) {
        const s = engine.sounds[i]!;
        if (s.id !== "peanut.land" || s.source !== "seat:You" || s.tick !== safeTick) continue;
        (world.shop.peanutReplies ??= []).push({ man: "Donnie", thing: returnId, tick: safeTick });
        returnId = null;
        engine.sounds.splice(i--, 1);
      }

      // Only the named piece actually held this tick, never replacement stacks sliding to a pile.
      for (const [id, due] of cashDue) {
        if (due.tick !== tick) continue;
        const t = world.things.list.find(piece => piece.id === id);
        if (!t || (t.kind !== "stack" && t.kind !== "roll") || stacksWorth(t) !== due.stacks ||
            t.owner !== due.man || t.where !== "man" || t.data.spot !== "pile" ||
            t.data.keptBy !== due.man || t.data.keptTick !== tick || t.data.path !== true ||
            t.data.keptLeaves !== t.data.pathT0 || !(Number(t.data.pathT0) > tick)) continue;
        const hold = holdPointOf(due.man);
        if (!hold.every((v, i) => Number.isFinite(v) && t.p?.[i] === v)) continue;
        engine.sounds.push({ id: "catch.palm", tick, source: THING_SOURCE + id });
      }
      cashDue.clear();
      for (const h of world.game.happenings) {
        if (h.kind !== "money_spent" || h.to === "house" || h.tick !== tick) continue;
        const id = thrownCashOf(h.what);
        if (id !== null) cashDue.set(id, { man: h.to, stacks: h.stacks, tick: tick + 1 });
      }

      // Mirror world.shop (including temper, vinceDodging, boomboxPlaying, spends) and new sound hooks.
      const firstHook = soundCursor;
      soundCursor = engine.syncWorld(world, soundCursor, playback);
      // Private hooks still have exact order names. World audio rows keep
      // their original generic source and the single shared play/stop.
      let motor = world.shop.clipperMotor;
      let cut = world.shop.clipperCut;
      for (let i = firstHook; i < soundCursor; i++) {
        const hook = engine.sounds[i]!;
        if (hook.id === "clip.cut" && hook.key === "clip.cut") {
          cut = undefined;
          if (handCut?.hook === hook && (hook.action ?? "play") === "play" && hook.tick === safeTick) {
            const thing = handCut.thing;
            const man = workMemory.clipKept.get(thing)?.heard?.man;
            if (man && man === hook.source) cut = { thing, man, since: hook.tick };
          }
        }
        if (hook.id !== "clip.on" && hook.id !== "clip.buzz") continue;
        const id = hook.source?.startsWith(THING_SOURCE) ? hook.source.slice(THING_SOURCE.length) : "";
        if (hook.id === "clip.on") {
          if (hook.tick === safeTick && /^bought\.[1-9]\d*$/.test(id) && workMemory.buzzing.has(id)) motorPairs.add(id);
        } else if (hook.key === "clip.buzz") {
          motor = hook.loop === true && (hook.action ?? "play") === "play" && hook.tick === safeTick && motorPairs.has(id)
            ? { thing: id, since: hook.tick } : undefined;
          if (!motor) motorPairs.clear();
        }
      }
      if (motorPairs.size) {
        for (const id of motorPairs) if (!workMemory.buzzing.has(id)) motorPairs.delete(id);
      }
      if (motor && !motorPairs.has(motor.thing)) {
        const next = motorPairs.values().next().value;
        motor = next ? { thing: next, since: motor.since } : undefined;
      }
      if (motor) world.shop.clipperMotor = motor;
      else if (world.shop.clipperMotor) delete world.shop.clipperMotor;
      // Only accepted cuts enter cuttingVoices. Keep the first contact while
      // it lasts, even if the other pair starts cutting or the Set reorders.
      if (cut) {
        const contacts = workMemory.cuttingVoices;
        const thing = contacts.has(cut.thing) ? cut.thing : contacts.values().next().value;
        const man = thing && workMemory.clipKept.get(thing)?.heard?.man;
        if (!thing || !man) cut = undefined;
        else if (thing !== cut.thing || man !== cut.man) cut = { thing, man, since: cut.since };
      }
      if (cut) world.shop.clipperCut = cut;
      else if (world.shop.clipperCut) delete world.shop.clipperCut;
      stepMountedImpact(world, safeTick, engine.config.clock.tickHz);
      stepHeldImpact(world, safeTick, engine.config.clock.tickHz, ignition);
      // The visible blast starts and ends on the just-published tick (engine.step advanced it).
      stepBlastSources(world, engine.tick, workMemory.squeezing, engine.config);
      stepPropFrost(world, engine.tick, workMemory.squeezing, engine.config);
      // Snapshot only when the table needs to recount. Never expose the shop's mutable map to the world.
      if (world.shop.retireQuarters?.length && pendingPickups) world.shop.reservedQuarters = [...pendingPickups.keys()];
      else if (world.shop.reservedQuarters) delete world.shop.reservedQuarters;
      // The table already stepped. Mirror the hand's id only for a confirmed flame, including its first tick.
      if (world.shop.lighterLit && flameOwner !== undefined) world.shop.lighterThing = flameOwner;
      else if (world.shop.lighterThing !== undefined) delete world.shop.lighterThing;
      // A scripted flame has no hand id. Its first and last ticks must still move the lid.
      if (previous !== world.shop.lighterThing || wasLit !== (world.shop.lighterLit === true)) syncLighterLids(world);
      writeCoins(world.shop, coinMemory);
    },
    async build(stage: Stage, ctx: Ctx): Promise<void> {
      const gen = ++buildGen;
      drawer?.dispose();
      drawer = null;
      const { buildShopScene } = await import("./draw3d");
      const next = buildShopScene(stage, ctx);
      // THE LOBBY'S ONE FRAME (the lead's B8660 and B8920, Dec 16, 2026). A live night draws its first view once
      // and then nothing until "Sit down" (src/capture/api.ts, the frozen tick 0). The card's first draw waits for
      // its two faces (draw3d.ts): BEFORE, with the faces still on their way at that one frame, the card stood
      // shown with a face never drawn, a black rectangle, until the night began. NOW the shop is not built until
      // the faces are in (or cannot be had: the device's type is drawn then), so the page's first frame has them.
      await whenShopFacesIn();
      if (gen !== buildGen) {
        next.dispose();
        return;
      }
      drawer = next;
    },
    draw(world: Readonly<World>, frame: FrameInfo): void {
      if (drawer) {
        // The card is drawn from the world alone: a take is played back by another night's systems, whose
        // own engine never saw the take's presses (src/capture/worldtake.ts holds the world's slices only).
        drawer.draw(world, frame, cardStateOfWorld(world, baseConfig), sanitizeNonNegFinite(world.shop?.card?.dollars, 0));
      }
    },
    dispose(): void {
      buildGen += 1;
      drawer?.dispose();
      drawer = null;
    },
  };
};

// A cuff adjustment already in progress before impact owns the hand until
// actionUntil (a puppet step). On throwTick the dart is no longer held, so
// even an adjustment ending exactly then leaves no step for the catch.
const cuffsThroughThrow = (world: Readonly<World>, caught: number, hz: number): boolean => {
  const v = world.men.Vince;
  return v.action === "shoot his cuffs" && v.actionSince < caught - 1 &&
    v.actionUntil >= caught + Math.max(1, Math.round(CATCH.holdSeconds * hz));
};
