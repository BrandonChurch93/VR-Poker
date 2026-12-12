// THE TABLE UNIT: the system that owns world.things (src/core/CONTRACT.md). Phase 2: a blockout. Every shape
// is a plain unlit stand-in that flags itself (draw.ts); the layout, the rules and the timing are real.
//
// One tick, always in this order, so the same seed and the same inputs give the same things:
//   1. what the game said a tick ago is shown (cards dealt, a man's stacks pushed, the pot pushed), and
//      what the shop said: a bought thing is made as it begins to slide, a thing sent away is taken away
//   2. the player's two hands, left then right: let go, take, carry, knock, push
//   3. things on a computed path move to where the path is at this tick
//   4. the free things take clock.physicsSubsteps steps of the same length
//   5. glasses lose what they lean past; strays of shop.alwaysComeBack are put back
import type { Ctx, FrameInfo, HandSide, Inputs, ManState, Stage, System, Thing, Vec3, WaitingPay, World } from "../../core/world";
import { HAND_SIDES } from "../../core/world";
import type { Card, GameEvent, ManName, SeatName } from "../../game/events";
import { indexOf } from "../../game/cards";
import { config, type ShowcaseConfig } from "../../core/config";
import { SIM, clampVelocity, headsOf, sanitizeSpin, stepFreeThings } from "./things";
import { DEAL_GAP_SECONDS, beginShowTurn, cardId, cardsAt, cardsOf, dealCard, dealHands, discard, gatherCards, handOf, holdPoseOf, layFanOnItsWay, leavesOf, salLaysCardsDown, showRowOnItsWay, spotOf, stepFanWays, takeRowUp, stepPaths, type CardLeave, type DealRecordRow } from "./cards";
// The dealer's marks and the place of his hand, as the page draws him (the men's slice is the engine's owner's too).
import { CHARACTERS, marksOf } from "../sal/puppet/api";
import { poseOf } from "../sal/puppet/pose";
import { breakRoll, bringStacks, potOf, potTo, pushToPot, stacksWorth, takeWhereItLies, toPot } from "./money";
import { FAN_ID, bringBackStrays, carry, fanRowOutline, freePlaceNear, heldPoseOf, gripPointOf, gripPoseOf, hold, homeOf, pastTheLine, pushWith, readKnock, readStruck, release, releaseTo, knockAt, putAtSeat, throwOf } from "./queries";
import { sendRefusedHome, stepGoWays, stepLetGoRest } from "./letgo";
// The one place of "no second knock from the same hand inside this time" is the hands unit's own number.
import { handsTuning } from "../../hands/tuning";
import { setTable } from "./setup";
import { warmFreePlace } from "./warm";
import { stepLiquids } from "./glass";
import { stepBought } from "./bought";
import { stepTakenOff } from "./takeoff";
import { stepPeanuts } from "./peanut";
import { soundMoneyLanded } from "./moneydrop";
import { forgetSteps, stampActionNow, stampMen, type HandMoveKind, type MoveBy } from "./handsteps";
import { drawnOnMove } from "./onmove";

export * from "./layout";
export * from "./kinds";
export * from "./things";
export * from "./cards";
export * from "./money";
export * from "./queries";
export * from "./setup";
export * from "./glass";
export * from "./landing";
export * from "./bought";
export * from "./letgo";
export * from "./ahead";
export * from "./takeoff";

type Clock = Ctx["clock"];

/** Whose hand makes a move of the game's (B528): the man himself; a move for the player's seat is the dealer's hand. */
const byOf = (seat: SeatName, kind: HandMoveKind): Pick<MoveBy, "seat" | "kind"> => ({ seat: seat === "You" ? (config.game.dealer as ManName) : seat, kind });

/** The seat's cards as the table has them against the cards the game says he holds: give up what he no longer holds, deal what is new. */
const matchHand = (world: World, seat: SeatName, tick: number, clock: Clock) => {
  const view = world.game.view;
  if (!view) return;
  const things = world.things;
  const held = view.seats[seat].cards as readonly Card[];
  const wanted = new Set(held.map((c) => cardId(indexOf(c))));
  const mine = handOf(things, seat);
  const free: number[] = [];
  let n = 0;
  for (const t of mine) {
    if (wanted.has(t.id)) continue;
    free.push(Number(t.data.slot));
    discard(things, t, tick, clock, n * 6, seat === "You" ? undefined : { seat, kind: "discard", nth: n, of: 0 });
    n++;
  }
  const gone = n;
  for (const t of mine) if (!wanted.has(t.id) && t.data.mvKind === "discard") t.data.mvOf = gone;
  const have = new Set(mine.map((t) => t.id));
  const used = new Set(mine.filter((t) => wanted.has(t.id)).map((t) => Number(t.data.slot)));
  const fresh = held.filter((c) => !have.has(cardId(indexOf(c)))).length;
  for (const card of held) {
    if (have.has(cardId(indexOf(card)))) continue;
    let slot = free.shift();
    if (slot === undefined) for (slot = 0; used.has(slot); slot++);
    used.add(slot);
    const t = things.list.find((x) => x.id === cardId(indexOf(card)));
    if (t && spotOf(t) !== "deck") { t.data.spot = "deck"; t.data.seat = ""; }
    dealCard(things, card, seat, slot, tick, clock, (n + 2) * 6, undefined, true, { seat: config.game.dealer as ManName, kind: "deal", nth: n - gone, of: fresh });
    n++;
  }
};

// A MAN'S PAYMENT BESIDE HIS TOP-UP WAITS FOR HIS PAYING ACTION (a trial on scratch; the lead's B6728 (5) and
// B6759, Dec 11, 2026). The game says his top-up and his payment on one tick, and his hand tops up first and
// pays after. Pushed on that tick, the payment took the top-up's first stacks at his hand's stand-in point and
// they went to the pot before his paying action began. So such a payment is kept in the world
// (`things.waitingPay`, as `waitingDeal` keeps a deal) and pushed on the first tick on which his paying action
// has begun and as many of his stacks as it needs lie at rest on his piles, drawn where the world has them; or
// after `PAY_WAITS_AT_MOST_STEPS`; or at once when the game says something that reads the pot or his money.
/** STAND-IN number: how many puppet steps a held payment waits at the most before it is pushed as it was before. */
export const PAY_WAITS_AT_MOST_STEPS = 30;
/** A man's actions that pay: the ante's, the call's, the raise's and the bet's. */
const PAYING_ACTIONS: readonly string[] = ["ante", "call", "raise", "push a bet"];
/** A stack that lies at rest on a pile and is drawn where the world has it. */
const restsAsDrawn = (world: World, t: Thing, tick: number): boolean => !t.data.path && t.where === "table" && t.heldBy === null && drawnOnMove(world, t, tick) === null;
/** True when a top-up of this man's was shown on this tick and he is a puppet (a man with no body is paid for as before). */
const toppingUp = (world: World, seat: ManName, tick: number): boolean =>
  world.men[seat].from.length > 0 && world.things.list.some((t) => t.kind === "stack" && t.owner === seat && t.data.mvKind === "top_up" && t.data.mvFirst === tick && t.data.path === true);
const holdPay = (things: World["things"], seat: ManName, stacks: number, kind: WaitingPay["kind"], tick: number) => {
  (things.waitingPay ?? (things.waitingPay = [])).push({ seat, stacks, kind, since: tick });
};
/** The held payments (of one man, or all) are pushed at once, as a payment was before: `stampMen` writes their action. */
const payNow = (world: World, tick: number, clock: Clock, seat?: ManName) => {
  const list = world.things.waitingPay;
  if (!list || list.length === 0) return;
  for (let i = 0; i < list.length; ) {
    const w = list[i]!;
    if (seat !== undefined && w.seat !== seat) { i++; continue; }
    list.splice(i, 1);
    pushToPot(world.things, w.seat, w.stacks, tick, clock, { seat: w.seat, kind: w.kind }, (t) => restsAsDrawn(world, t, tick));
  }
};
/** Each tick: a held payment whose man's paying action has begun, with its stacks at rest on his piles, is pushed, and his action is written on its stamps at once. */
const payWaiting = (world: World, tick: number, clock: Clock) => {
  const list = world.things.waitingPay;
  if (!list || list.length === 0) return;
  const k = clock.tickHz / clock.puppetStepHz;
  for (let i = 0; i < list.length; ) {
    const w = list[i]!;
    const man = world.men[w.seat];
    const pays = PAYING_ACTIONS.includes(man.action) && man.actionSince >= w.since - 1;
    let resting = 0;
    if (pays) for (const t of world.things.list) if (t.kind === "stack" && t.owner === w.seat && t.data.spot === "pile" && restsAsDrawn(world, t, tick)) resting++;
    const ready = pays && resting >= w.stacks;
    if (!ready && tick - w.since < PAY_WAITS_AT_MOST_STEPS * k) { i++; continue; }
    list.splice(i, 1);
    const took = pushToPot(world.things, w.seat, w.stacks, tick, clock, { seat: w.seat, kind: w.kind }, (t) => restsAsDrawn(world, t, tick));
    if (ready) for (const t of took) stampActionNow(t, man, tick);
  }
};

/** Shows what the game said. The table decides nothing of the game: it moves the things the game names. */
const show = (world: World, e: GameEvent, tick: number, clock: Clock) => {
  const things = world.things;
  const view = world.game.view;
  switch (e.kind) {
    case "ante_paid":
    case "move": {
      // A payment of his that still waits goes first, at once: the order shown is the game's.
      if (e.seat !== "You") payNow(world, tick, clock, e.seat);
      if (e.kind === "move" && e.move === "fold") {
        let n = 0;
        if (cardsAt(things, "fan", e.seat).length > 0 && e.seat !== "You") layFanOnItsWay(things, e.seat, false, tick);
        const folded = handOf(things, e.seat).filter((t) => t.heldBy === null);
        for (const t of folded) {
          discard(things, t, tick, clock, n * 4, e.seat === "You" ? undefined : { seat: e.seat, kind: "fold", nth: n, of: folded.length });
          n++;
        }
        break;
      }
      if (e.stacks <= 0) break;
      // The player's own stacks already lie past the line where he pushed them; a man's are pushed for him.
      const there = e.seat === "You" ? takeWhereItLies(things, "You", e.stacks) : 0;
      const how = e.kind === "ante_paid" ? "ante" : e.move === "raise" ? "raise" : e.move === "call" ? "call" : "bet";
      if (there < e.stacks) {
        // A man's payment on the tick of his top-up is held until his paying action (payWaiting, below; B6759).
        if (e.seat !== "You" && !(e.kind === "move" && e.stacksSlidBack > 0) && toppingUp(world, e.seat, tick)) holdPay(things, e.seat, e.stacks - there, how, tick);
        else pushToPot(things, e.seat, e.stacks - there, tick, clock, e.seat === "You" ? undefined : { seat: e.seat, kind: how });
      }
      if (e.kind === "move" && e.stacksSlidBack > 0) potTo(things, e.seat, e.stacksSlidBack, tick, clock, byOf(e.seat, "take_back"));
      break;
    }
    case "keys_matched":
      payNow(world, tick, clock, e.man);
      if (toppingUp(world, e.man, tick)) holdPay(things, e.man, e.stacks, "call", tick);
      else pushToPot(things, e.man, e.stacks, tick, clock, { seat: e.man, kind: "call" });
      break;
    case "stacks_returned":
      payNow(world, tick, clock);
      potTo(things, e.seat, e.stacks, tick, clock, byOf(e.seat, "take_back"));
      break;
    case "roll_broken":
      breakRoll(things, "You", tick, clock);
      break;
    case "man_tops_up":
      bringStacks(things, e.man, e.man, Math.round(e.dollars / config.game.stackValue), tick, clock, { seat: e.man, kind: "top_up" });
      break;
    case "deal_started":
    case "hand_ended":
      payNow(world, tick, clock);
      things.waitingDeal = null;
      if (cardsOf(things).some((t) => spotOf(t) !== "deck")) gatherCards(things, tick, clock, config.game.dealer as ManName);
      break;
    case "deal_done": {
      if (!view) break;
      // The cards have their names now (rulings B112 and B133). They do not fly yet: the deal waits in the
      // world for the dealer's hands (dealWaiting, below), and is dealt in the game's own order.
      const hands: Partial<Record<SeatName, Card[]>> = {};
      for (const seat of e.seatsDealt) hands[seat] = view.seats[seat].cards.map((c) => ({ ...c }));
      things.waitingDeal = { hands, order: view.order.filter((s) => e.seatsDealt.includes(s)), since: tick };
      break;
    }
    case "cards_swapped":
      if (e.count > 0) {
        if (e.seat !== "You" && cardsAt(things, "fan", e.seat).length > 0) layFanOnItsWay(things, e.seat, false, tick);
        matchHand(world, e.seat, tick, clock);
      }
      break;
    case "turn_started":
      // A man looks at his cards when his turn comes: his row comes up as a fan. (A snap for now: his reach is the men's units' acting.)
      if (e.seat !== "You" && cardsAt(things, "row", e.seat).some((t) => !t.data.path)) takeRowUp(things, e.seat);
      break;
    case "hand_shown":
      // His cards go down face up in his row. The player's are left alone while a hand of his holds them.
      if (cardsAt(things, "fan", e.seat).every((t) => t.heldBy === null)) {
        // His row still on its way down from his hand (cards.ts, startHomeWay) comes to lie face up.
        showRowOnItsWay(things, e.seat);
        const turned: Thing[] = [];
        for (const t of cardsAt(things, "row", e.seat)) {
          if (t.data.path) continue;
          t.data.spot = "fan";
          // It lies in the row already: it is turned over where it lies, with no way down from the hand.
          if (e.seat !== "You" && typeof t.data.fanUp !== "number") {
            t.data.fanUp = 0;
            if (t.data.faceUp !== true) turned.push(t);
          }
        }
        layFanOnItsWay(things, e.seat, true, tick);
        // Turned over where it lies over SHOW_TURN_TICKS ticks, not in one (the lead's B1066, 1).
        for (const t of turned) beginShowTurn(t);
      }
      break;
    case "pot_pushed": {
      payNow(world, tick, clock);
      // Sal pushes the pot: each winner's even share; what cannot be shared stays in the middle.
      const share = Math.floor(potOf(things).reduce((sum, t) => sum + stacksWorth(t), 0) / Math.max(1, e.to.length));
      for (const seat of e.to) potTo(things, seat, share, tick, clock, byOf(seat, "pot"));
      break;
    }
    case "keys_staked": {
      const keys = things.list.find((t) => t.kind === "keys");
      if (keys && keys.heldBy === null && !pastTheLine(things, "You").keys) toPot(things, keys, tick, clock);
      break;
    }
    case "move_refused":
      // The roll or the keys he put past his line and the game did not take (B1370, 1) go home by the slide
      // (letgo.ts). Too few stacks for the move is not that: they stay there and it is still his turn.
      // Keys that are the middle's (staked and taken, or lost) are not his to take home.
      if (e.tried === "stake_keys" && view?.player.hasKeys !== false) sendRefusedHome(things, "keys");
      if (e.tried === "push_stacks" && e.reason !== "too_few") sendRefusedHome(things, "roll");
      break;
    default:
      break;
  }
};

/**
 * STAND-IN number: how many puppet steps the table waits for the dealer's "deal" to begin before it deals
 * from the deck's place as it did before B112. His deal begins on the first puppet step after `deal_done`
 * (one step at most); two steps is the safety for a night whose dealer answers nothing.
 */
export const DEAL_WAITS_AT_MOST_STEPS = 2;

/**
 * The leaves of the dealer's deal (rulings B112 and B133): one a card, in the order dealt. The k-th card
 * that goes to a seat leaves at the k-th `card:<seat>` mark of his action, from the place of his right
 * hand at that mark, as the page draws him (the stand-in puppet: poseOf). A card with no mark gets null
 * and starts at the deck. `tick` is the things' tick the cards are dealt on: a card whose mark is at tick M
 * lies in the deck while the world's tick is M or less, and is one tick's way from his hand at M + 1.
 */
export const dealLeavesOf = (sal: Readonly<ManState>, dealer: ManName, order: readonly SeatName[], hands: Partial<Record<SeatName, readonly Card[]>>, tick: number, seed: number, c: ShowcaseConfig = config): (CardLeave | null)[] => {
  const seats: SeatName[] = [];
  for (let slot = 0; slot < 5; slot++) for (const seat of order) if (hands[seat]?.[slot]) seats.push(seat);
  const rows: DealRecordRow[] = marksOf(sal, dealer)
    .filter((m) => m.action === "deal" && m.mark.startsWith("card:"))
    .map((m, card) => ({ card, step: m.tick, node: "handR", to: m.mark.slice("card:".length) }));
  return leavesOf(rows, seats, (_node, markTick) => poseOf(sal as ManState, markTick, seed, CHARACTERS[dealer], c).handR, 1).map((l) =>
    l ? { afterTicks: Math.max(0, l.afterTicks - 1 - tick), from: l.from } : null,
  );
};

/**
 * The waiting deal, each tick: dealt when the dealer's hands begin his "deal". With no puppet at the
 * dealer's seat (a stand-in man with no body) the cards are dealt on the tick the table was told, from the
 * deck's place, as before.
 */
const dealWaiting = (world: World, tick: number, clock: Clock) => {
  const things = world.things;
  const w = things.waitingDeal;
  if (!w) return;
  const dealer = config.game.dealer as ManName;
  const sal = world.men[dealer];
  const puppet = sal.from.length > 0;
  const k = clock.tickHz / clock.puppetStepHz;
  if (puppet && sal.action === "deal" && sal.actionSince >= w.since) {
    dealHands(things, w.hands, w.order, tick, clock, DEAL_GAP_SECONDS, dealLeavesOf(sal, dealer, w.order, w.hands, tick, world.seed), dealer);
  } else if (!puppet || tick - w.since >= DEAL_WAITS_AT_MOST_STEPS * k) {
    dealHands(things, w.hands, w.order, tick, clock, DEAL_GAP_SECONDS, undefined, dealer);
  } else return;
  things.waitingDeal = null;
};

const safeVec3 = (v: Vec3, fallback: Vec3 = [0, 0, 0]): Vec3 =>
  v.every(Number.isFinite) ? [v[0], v[1], v[2]] : [fallback[0], fallback[1], fallback[2]];

/** Test toggle for proving `syncSalFan` leaves gameplay (hands dealt, bets, pots) identical (M194 3g). */
export const syncSalFanForTest = { enabled: true };

/** Keeps Sal's cards in a fan while his puppet holds them (e.g. "look at his cards"), and laid down while both hands work the deck or he lifts his left hand to sip. */
const syncSalFan = (world: World, tick: number) => {
  if (!syncSalFanForTest.enabled) return;
  const sal = world.men.Sal;
  if (!sal) return;
  const things = world.things;
  if (salLaysCardsDown(sal, tick)) {
    if (cardsAt(things, "fan", "Sal").length > 0) layFanOnItsWay(things, "Sal", false, tick);
    return;
  }
  if (sal.cards === "held") {
    const row = cardsAt(things, "row", "Sal");
    if (row.length > 0 && row.every((t) => !t.data.path && t.data.faceUp !== true)) {
      takeRowUp(things, "Sal");
    }
  }
};

const handPoint = (world: World, side: HandSide): Vec3 => gripPointOf(world.hands[side].wrist);
/**
 * The place a hand names for the thing `id` it lets go on the tick `tick` (the hands' system writes
 * `world.hands.more[side].sentTo = { id, at: [x, z], tick }` on that tick only; B1909, 5), read as plain
 * data; null when it names none for this thing on this tick.
 */
const sentPlaceOf = (more: unknown, id: string, tick: number): [number, number] | null => {
  const sent = (more as { sentTo?: unknown } | null | undefined)?.sentTo as { id?: unknown; at?: unknown; tick?: unknown } | null | undefined;
  if (!sent || typeof sent !== "object" || sent.id !== id || sent.tick !== tick) return null;
  const at: unknown = sent.at;
  if (!Array.isArray(at) || at.length < 2 || typeof at[0] !== "number" || typeof at[1] !== "number" || !Number.isFinite(at[0]) || !Number.isFinite(at[1])) return null;
  return [at[0], at[1]];
};

// A MAN'S PUSH SHOWN ON THE GAME'S OWN TICK (the lead's B3421 (2), B3483 (2), Dec 8, 2026). The table steps
// before the game, so it shows what the game said a tick later; a man's scene steps after the game and begins
// his push on the game's tick, with no stamp yet on his stacks, and the way's first share was drawn a tick late.
// This second system stands in the game's slot after the game. It shows, as of the tick after (the tick the
// table has always shown them on, so every stamp and every landing is the one it was), the pushes of a man
// that stand at the head of the tick's list: his ante, his bet, call or raise, the keys matched, his top-up.
// Only the head: a push behind another happening waits for the table's own step, so the order shown is the
// game's. What the showing makes happen to the things is kept back and said on the tick after, as before.
const manPush = (e: GameEvent): boolean =>
  (e.kind === "ante_paid" && e.seat !== "You" && e.stacks > 0) ||
  (e.kind === "move" && e.move !== "fold" && e.seat !== "You" && e.stacks > 0) ||
  e.kind === "keys_matched" ||
  e.kind === "man_tops_up";
export const showsSystem: System = {
  name: "things.shows",
  slot: "game",
  init() {},
  step(world: World, _inputs: Inputs, tick: number, ctx: Ctx) {
    const list = world.game.happenings;
    let k = 0;
    while (k < list.length && manPush(list[k]!)) k++;
    if (k === 0) return;
    const things = world.things;
    const next = (Number.isFinite(tick) ? tick : 0) + 1;
    const n = things.happened.length;
    for (let i = 0; i < k; i++) show(world, list[i]!, next, ctx.clock);
    const early = things.shownEarly ?? (things.shownEarly = { tick: -1, n: 0, happened: [] });
    early.tick = next;
    early.n = k;
    early.happened.length = 0;
    for (let i = n; i < things.happened.length; i++) early.happened.push(things.happened[i]!);
    things.happened.length = n;
  },
};

export const system: System = {
  name: "things",
  slot: "things",

  init(world: World, ctx: Ctx) {
    world.things.list = [];
    world.things.made = {};
    world.things.happened = [];
    world.things.shownEarly = undefined;
    world.things.waitingDeal = null;
    world.things.waitingPay = undefined;
    setTable(world.things);
    // A new night: no hand's steps of the night before are kept (handsteps.ts; the lead's B844, 1).
    forgetSteps();
    for (const side of HAND_SIDES) world.things.handWas[side] = { p: safeVec3(handPoint(world, side)), holds: null };
    // The free-place call's first cost is paid here, outside any tick, once in a process (warm.ts, warmFreePlace; B1768, 2).
    warmFreePlace(world.things, ctx.clock);
  },

  step(world: World, _inputs: Inputs, tick: number, ctx: Ctx) {
    const things = world.things;
    const clock = ctx.clock;
    const safeTick = Number.isFinite(tick) ? tick : 0;
    things.happened = [];

    // 1. The game's happenings of the tick before (the game steps after the things).
    // The head of the list that was shown on the game's own tick (showsSystem, above) is not shown again;
    // what it made happen is said now.
    const early = things.shownEarly;
    let from = 0;
    if (early) {
      if (early.tick === safeTick) {
        for (let i = 0; i < early.happened.length; i++) things.happened.push(early.happened[i]!);
        from = early.n;
      }
      early.tick = -1;
      early.n = 0;
      early.happened.length = 0;
    }
    for (let i = from; i < world.game.happenings.length; i++) show(world, world.game.happenings[i]!, safeTick, clock);
    dealWaiting(world, safeTick, clock);
    payWaiting(world, safeTick, clock);
    syncSalFan(world, safeTick);
    // The shop's serve of the tick before (the shop steps after the things too): a bought thing is made
    // when it begins to slide, and what the shop sent away is taken away (bought.ts; ruling B357).
    stepBought(world, safeTick, clock);
    // The thing the shop named for Sal to take off the table by hand (takeoff.ts; B930, 2): his from the touch, before the hands of this tick.
    stepTakenOff(things, world.shop?.takeOff, safeTick);
    // Whose hand moves what began its way on this tick, and what his action was (B528): handsteps.ts.
    stampMen(things.list, world.men, safeTick, clock.tickHz, clock.tickHz / clock.puppetStepHz);

    // 2. The hands.
    for (const side of HAND_SIDES) {
      const hand = world.hands[side];
      const was = things.handWas[side];
      const rawNow = handPoint(world, side);
      const now = safeVec3(rawNow, was.p);
      // The hands unit (src/hands) says where the held thing is and how fast the real hand moves. Until it
      // steps (a stand-in hand, a test that sets a wrist), the stand-in grip point of queries.ts is used.
      const more = world.hands.more?.[side];
      const held = hand.holds !== null && more?.thing ? more.thing : null;
      const byGrip = held !== null;
      let knockTick = was.knockTick;
      const grip = held && hand.holds !== null ? heldPoseOf(things, hand.holds, held) : gripPoseOf(hand.wrist);
      const rawV: Vec3 = was.byGrip && more ? [more.v[0], more.v[1], more.v[2]] : [(now[0] - was.p[0]) * clock.tickHz, (now[1] - was.p[1]) * clock.tickHz, (now[2] - was.p[2]) * clock.tickHz];
      const rawW: Vec3 = was.byGrip && more ? [more.w[0], more.w[1], more.w[2]] : [0, 0, 0];
      // What is let go leaves with the hand's motion over its last few ticks; a tick in which the hand
      // jumped is no motion at all (queries.ts, throwOf).
      const thrown = throwOf(was.moved, rawV);
      const v = clampVelocity(thrown.v, SIM.maxSpeed);
      const w = thrown.record.length > 0 ? sanitizeSpin(rawW) : ([0, 0, 0] as Vec3);
      if (was.holds !== hand.holds) {
        if (was.holds !== null) {
          // A hand that names the place of what it lets go on this tick (src/hands: more[side].sentTo; the lead's
          // B1908 (2) and B1909 (5), (7)): the thing is brought there. With no place named, or none that can be
          // taken, it is let go with the hand's motion as ever.
          const sent = sentPlaceOf(more, was.holds, safeTick);
          // (The men's drawn heads go with it: the way it is sent on does not pass through a head.)
          const heads = headsOf(world.men);
          // (The bowl of peanuts let go over its seat by a hand that stood until this tick is put, not thrown: queries.ts, putAtSeat.)
          if (!sent || !releaseTo(things, was.holds, sent, heads)) release(things, was.holds, putAtSeat(things, was.holds, v, thrown.record), w, heads);
        }
        if (hand.holds !== null) hold(things, hand.holds, side, grip);
      }
      // A held thing that meets the rail on this tick: one "struck" row (queries.ts, readStruck; B2817 (6)). Read before it is carried there.
      if (hand.holds !== null) readStruck(things, hand.holds, grip, safeTick, clock.tickHz, Math.round(handsTuning.knockAgainSeconds * clock.tickHz), was.holds !== hand.holds);
      // (The hand's own step on this tick goes with it: a hand that jitters at a man's seat's axis, things.ts, HELD_AT_AXIS.)
      if (hand.holds !== null) carry(things, hand.holds, side, grip, headsOf(world.men), Math.sqrt((now[0] - was.p[0]) ** 2 + (now[1] - was.p[1]) ** 2 + (now[2] - was.p[2]) ** 2));
      else if (was.holds === null) {
        // A knock the hands unit read from the real knuckles comes first; the stand-in reading of the
        // wrist is for a hand nobody steps. One knock is one knock: none again from the same hand at once.
        const told = world.hands.more?.knocks.find((k) => k.side === side);
        const free = was.knockTick === undefined || !Number.isFinite(was.knockTick) || safeTick < was.knockTick || safeTick - was.knockTick >= Math.round(handsTuning.knockAgainSeconds * clock.tickHz);
        if (free && (told ? knockAt(things, side, told.at, told.speed) : readKnock(things, side, was.p, now, null, clock.tickHz))) knockTick = safeTick;
        pushWith(things, was.p, now, null, clock.tickHz);
      }
      things.handWas[side] = { p: now, holds: hand.holds, ...(byGrip ? { byGrip } : {}), ...(knockTick !== undefined ? { knockTick } : {}), ...(thrown.record.length > 0 ? { moved: thrown.record } : {}) };
    }

    // 3 and 4. Paths, then the free things.
    stepPaths(things, safeTick);
    stepGoWays(things);
    // A man's body steps on the ticks that are whole puppet steps from his action's start (src/scenes/men/drawn.ts).
    // This step makes the state of `safeTick + 1`, which is the tick it is drawn at.
    const perStep = clock.tickHz / clock.puppetStepHz;
    stepFanWays(
      things,
      (seat) => {
        const man = world.men?.[seat as ManName];
        return man && Number.isFinite(man.actionSince) ? (((safeTick + 1 - man.actionSince) % perStep) + perStep) % perStep === 0 : null;
      },
      perStep,
    );
    // The men's heads of this tick go to the flight as a list of three (things.ts, HeadSolid; B2950, 1).
    stepFreeThings(things, clock, safeTick, headsOf(world.men));
    // What the player let go and has come to lie where it may not stay goes on to its home (letgo.ts; B1295, 3).
    stepLetGoRest(things, homeOf, headsOf(world.men));
    // Peanuts: one made when an empty hand closes in a bowl; eaten at the mouth; in a glass (peanut.ts; B2817, 3).
    stepPeanuts(world, safeTick);
    // Money that landed on the felt on this tick sounds, once a landing (moneydrop.ts; B3282, B3724 (3)).
    soundMoneyLanded(world, ctx);

    // 5. Liquids and strays.
    stepLiquids(things);
    bringBackStrays(things, safeTick, clock);
  },

  async build(stage: Stage, ctx: Ctx) {
    const { buildTable } = await import("./draw");
    await buildTable(stage, ctx);
  },
  draw(world: Readonly<World>, frame: FrameInfo) {
    drawer?.(world, frame);
  },
};

/** Set by draw.ts when the browser has built the stand-ins. Nothing of the state lives here. */
let drawer: ((world: Readonly<World>, frame: FrameInfo) => void) | null = null;
export const setDrawer = (fn: typeof drawer) => {
  drawer = fn;
};
export { FAN_ID, fanRowOutline, freePlaceNear, potOf, stacksWorth };
export { LAY_CLEAR_M } from "./letgo";
