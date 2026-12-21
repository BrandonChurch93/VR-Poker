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
import type { Ctx, FrameInfo, HandSide, Inputs, ManState, Stage, System, Thing, Vec3, World } from "../../core/world";
import { HAND_SIDES } from "../../core/world";
import { beforeKeyPush } from "../../core/key-payment";
import type { Card, GameEvent, ManName, SeatName } from "../../game/events";
import { indexOf } from "../../game/cards";
import { paceSeconds } from "../../game/gaps";
import { DEALER_HANDS_WAIT_MOST_TICKS, dealerHandsBusy, dealerHandsWaitForTest } from "../../game/dealerhands";
import { config, type ShowcaseConfig } from "../../core/config";
import { SIM, clampVelocity, groundAt, headsOf, repairTableThings, sanitizeSpin, stepFreeThings, wakeUnsupported } from "./things";
import { qTurn, qUnit, yawOf } from "./kinds";
import { hyp3 } from "./hyp";
import { wholeFreeNear } from "./putplace";
import { DEAL_GAP_SECONDS, beginShowTurn, cancelUnstartedDeals, cardId, cardsAt, cardsOf, dealCard, dealHands, discard, fanCardPose, fanStepOf, gatherCards, handOf, holdPoseOf, holdSalShow, layFanOnItsWay, layPlayerShow, leavesOf, salLaysCardsDown, showRowOnItsWay, startHomeWay, stepSalShow, spotOf, stepFaceDownLines, stepFanWays, takeRowUp, stepPaths, type CardLeave, type DealRecordRow } from "./cards";
import { holdSalSwap, keepSalSwapFan, salGivesUp, stepSalSwap } from "./salswap";
// The dealer's marks and the place of his hand, as the page draws him (the men's slice is the engine's owner's too).
import { CHARACTERS, marksOf } from "../sal/puppet/api";
import { poseOf } from "../sal/puppet/pose";
import { backWhereItLies, breakRoll, bringStacks, isMoney, isPastLineOf, moneySpotOf, potOf, potTo, pushToPot, returnRefusedStacks, stacksWorth, stepPotWaits, takeWhereItLies } from "./money";
import { loseKeys, stakeKeys, stepKeysTaken, winKeys } from "./keysend";
import { FAN_ID, bringBackStrays, carry, fanRowOutline, freePlaceNear, heldPoseOf, gripPointOf, gripPoseOf, hold, homeOf, pastTheLine, pushWith, readKnock, readStruck, release, releaseTo, returnLostPlay, laidAsOne, knockAt, putAtSeat, stepCardThrows, throwOf } from "./queries";
import { sendRefusedHome, stepGoWays, stepLetGoRest } from "./letgo";
import { glassArms } from "../../hands/glass-arms";
import { isBodied } from "../../hands/reach";
import { jointsOf } from "../../hands/skeleton";
import { CURLS } from "../../hands/poses";
import { isOpen } from "../../hands/system";
import { refuseGrip } from "../../hands/release";
import { reservedForDealer } from "./queries";
// The one place of "no second knock from the same hand inside this time" is the hands unit's own number.
import { handsTuning } from "../../hands/tuning";
import { setArrival, setTable, type StartNumbers } from "./setup";
import { warmFreePlace } from "./warm";
import { stepLiquids } from "./glass";
import { carriedGlassesIn } from "./glasshold";
import { forgetRowOwed, rowWaitsForGlass, stepRowsOwedUp } from "./rowwait";
import { lostByLean, stepPours } from "./pour";
import { stepDrinks } from "./drinks";
import { retireLooseQuarters, stepBought } from "./bought";
import { checkRockets, guideRockets, lowerRocket, rocketBottle } from "./rocket-bottle";
import { stepVinceBowl, takeVinceBowl } from "./vincebowl";
import { sayTaken, stepBroken } from "./acts";
import { applyHeldImpact, applyMountedImpact, restoreMountedProps } from "./mounted";
import { carryMate, dieLetGo, dieMateNear, mateToLetGo, stepDice, takeMateAlong } from "./dice";
import { carryQuarters, quartersNear, releaseQuarters, stepQuarters, takeQuarters } from "./quarters";
import { stepTakenOff } from "./takeoff";
import { stepPeanutReplies, stepPeanuts } from "./peanut";
import { keepThrownCash } from "./cashkept";
import { oweOf, stepOwed } from "./owed";
import { stepOwedBack } from "./owedback";
import { stepTerminal } from "./terminal";
import { stepBeers } from "./beer";
import { stepCracks } from "./crack";
import { soundMoneyLanded } from "./moneydrop";
import { endTopUpWaysWithAction } from "./topupways";
import { endChangeWaysWithHand, endRollWaysWithHand, handOffHeldRolls, holdPurchaseBreak, holdRollWaysWhileQueued, revertOwnBreaksWithNoHand } from "./rollways";
import { forgetSteps, stampMen, type HandMoveKind, type MoveBy } from "./handsteps";
import { stampPotShoulder } from "./onmove";

export * from "./layout";
export * from "./kinds";
export * from "./things";
export * from "./cards";
export * from "./money";
export * from "./queries";
export * from "./setup";
export * from "./glass";
export * from "./pour";
export * from "./drinks";
export * from "./landing";
export * from "./bought";
export * from "./letgo";
export * from "./beer";
export { offeredBowlAt, peanutBowlAt } from "./peanut";
export * from "./vincebowl";
export * from "./ahead";
export * from "./takeoff";
export * from "./dice";
export * from "./acts";

type Clock = Ctx["clock"];

/**
 * Whose hand makes a move of the game's (B528): the man himself; a move for the player's seat is the dealer's
 * hand. A pot is the dealer's to give whoever wins it (the lead's B8053, Dec 15, 2026: the dealer answers
 * pot_pushed with his push for every winner, src/scenes/sal/puppet/respond.ts, and a man's own giver has no
 * steps for a pot, so pieces stamped to the winner went alone).
 * A stack that comes back out of the pot is the dealer's to slide to whoever it comes back to, as it was for the
 * player alone (the lead's B8426, Dec 16, 2026: "get real hands under the returned stacks: choose Sal to slide for
 * all seats if the receiver cannot reach"). It lies on the heap, 811 to 882 mm from the receiver's seat and 434 mm
 * past his own pile; his own giver has no steps for it, so stamped to him it went alone. MEASURED before
 * (tests/table.awardride, night.first, three men built): seed 11, stack.Vince.36 sent 35561; seed 5,
 * stack.Donnie.8 sent 31695 and stack.You.0 sent 47765: 3 of 3 with no hand's steps. The dealer plays "slide stacks
 * back" for it (src/scenes/sal/puppet/respond.ts, the men's builder's). Whose the stack is, the count and the
 * tick are as before.
 */
const byOf = (seat: SeatName, kind: HandMoveKind): Pick<MoveBy, "seat" | "kind"> => ({ seat: seat === "You" || kind === "pot" || kind === "take_back" ? (config.game.dealer as ManName) : seat, kind });

/**
 * The seat's cards as the table has them against the cards the game says he holds: give up what he no longer holds, deal what is new.
 * `dealNew` false: only the giving up (the new cards wait in the deck: `swapWaiting`, below).
 */
const matchHand = (world: World, seat: SeatName, tick: number, clock: Clock, dealNew = true) => {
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
    // Sal's own exchange: a card he gives up waits in his left hand for its let go (salswap.ts). It is counted here as it was.
    if (salGivesUp(t)) { t.data.swapNth = n; n++; continue; }
    // A held card loses the support of the fingers now. Stagger only the
    // cards already lying down; don't change when Sal deals replacements.
    const delay = seat === "You" && t.heldBy !== null ? 0 : n * 6;
    discard(things, t, tick, clock, delay, seat === "You" ? undefined : { seat, kind: "discard", nth: n, of: 0 });
    n++;
  }
  const gone = n;
  for (const t of mine) if (!wanted.has(t.id) && t.data.mvKind === "discard") t.data.mvOf = gone;
  if (!dealNew) return;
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

// B16251. A fold clears the game's credit before the table sees it. Keep
// the physical receipt in the table state, not a guess from the next price.
type ShortTable = World["things"] & {
  foldOffer?: { id: string; since: number; prompt: number; hand: number; round: string; bank: number; pot: number; felt?: string };
};

// The table runs after hands but before this tick's reader. Its receipt
// still describes the previous tick; either hand can already have a new grip.
const settledTen = (world: World) => {
  const { hands, things } = world;
  const r = hands.more.reader;
  if (r.toldStacks !== 1 || r.unsettledStacks || r.stacksSince < 0) return;
  const past = pastTheLine(things, "You");
  if (past.keys || past.stacks !== 1 || past.money.length !== 1 || past.money[0] !== r.seenStacks) return;
  const id = past.money[0];
  if (hands.left.holds === id || hands.right.holds === id) return;
  const t = things.list.find(t => t.id === id);
  if (t?.kind !== "stack" || !t.asleep || "goN" in t.data || "homeN" in t.data || typeof t.data.takeSince === "number") return;
  return t.id;
};

// B16267. Before show discards the row, match the reader's slot order
// and its dwell key. This is not an X: never take cards out of a hand.
const settledFoldRow = (world: World, slots: readonly number[], tick: number, clock: Clock) => {
  const { hands, things } = world;
  const r = hands.more.reader;
  if (slots.length !== 5 || r.toldCards.length !== 5 || r.refusedCards !== "" ||
      !Number.isSafeInteger(r.cardsSince) || r.cardsSince < 0 ||
      tick - r.cardsSince < Math.round(config.game.commitSeconds * clock.tickHz)) return false;
  const past = pastTheLine(things, "You");
  const row = handOf(things, "You");
  if (!past.settled || past.cards.length !== 5 || row.length !== 5) return false;
  const ids = row.map(t => t.id);
  if (new Set(ids).size !== 5 || ids.slice().sort().join(",") !== r.seenCards) return false;
  for (const grip of [hands.left.holds, hands.right.holds]) {
    if (grip === FAN_ID || (grip !== null && ids.includes(grip))) return false;
  }
  return row.every((t, i) => spotOf(t) === "row" && t.data.faceUp === false &&
    t.data.slot === i && slots[i] === i && past.cards[i].id === t.id && r.toldCards[i] === t.id);
};

// B16281. One loose card can fold the hand either face up or face down.
// Match the reader to that card alone, and the other four to the actual
// tracked fan. This is evidence for returning the ten, not a fan release.
const settledSplitFold = (world: World, slots: readonly number[], tick: number, clock: Clock) => {
  const { hands, things } = world;
  const r = hands.more.reader;
  if (slots.length !== 1 || r.toldCards.length !== 1 || r.refusedCards !== "" ||
      !Number.isSafeInteger(r.cardsSince) || r.cardsSince < 0 ||
      tick - r.cardsSince < Math.round(config.game.commitSeconds * clock.tickHz)) return false;
  const fan = hands.left.holds === FAN_ID ? "left" : "right";
  const free = fan === "left" ? "right" : "left";
  if (!hands[fan].tracked || hands[fan].holds !== FAN_ID || !hands[free].tracked || hands[free].holds !== null) return false;
  const past = pastTheLine(things, "You");
  if (!past.settled || past.cards.length !== 1) return false;
  const offered = past.cards[0];
  if (offered.place !== slots[0] || offered.id !== r.toldCards[0] || offered.id !== r.seenCards) return false;
  const dealt = world.game.view?.seats.You.cards;
  const mine = handOf(things, "You");
  if (dealt?.length !== 5 || mine.length !== 5 || new Set(mine.map(t => t.id)).size !== 5) return false;
  return mine.every((t, i) => {
    if (t.owner !== "You" || t.data.path || t.data.slot !== i || t.id !== cardId(indexOf(dealt[i]))) return false;
    return i === offered.place
      ? t.id === offered.id && spotOf(t) === "loose" && t.where === "table" && t.asleep && t.heldBy === null
      : spotOf(t) === "fan" && t.where === "hand" && t.heldBy === fan;
  });
};

// B16325. A Tab-latched mouse fan names both holds, including the
// empty hand. Names alone are not evidence: require the desktop eyes,
// the settled mouse grip and both complete skeletons on both ticks.
const desktopFoldHands = (world: World, inputs: Inputs) => {
  const x = inputs.desktopFovXDegrees;
  if (inputs.desktopFovYDegrees !== config.formats.seatFovDegrees ||
      (x !== undefined && (!Number.isFinite(x) || x <= 0 || x >= 180)) ||
      inputs.headsetField !== undefined || inputs.stereoView !== undefined || world.hands.more.bodyWithHead) return false;
  return HAND_SIDES.every(side => {
    const raw = inputs.hands[side], fan = raw.holds === FAN_ID;
    if (raw.holds !== world.hands[side].holds || isBodied(raw) || "releasing" in raw ||
        raw.pinch !== (fan ? 1 : 0) || !Array.isArray(raw.curl) || raw.curl.length !== 5 ||
        !Array.from(raw.curl).every(n => Number.isFinite(n) && n >= 0 && n <= 1) ||
        (fan ? !CURLS.pinchRest.every((n, i) => raw.curl[i] === n) : !isOpen(raw)) ||
        !Array.isArray(raw.joints) || raw.joints.length !== 175) return false;
    const joints = raw.joints;
    return jointsOf(side, raw.wrist, raw.pinch, raw.curl).every((n, i) => Number.isFinite(n) && n === joints[i]);
  });
};

// B16299. A proper subset can cross after the rest was laid down.
// Match both sides of the reader's commit: the pending count on its
// due tick, then the actual fold before show clears the cards. A move:
// press can imitate the output but is visible only on the first tick.
const feltReceipt = (world: World, inputs: Inputs, tick: number, clock: Clock, slots: readonly number[], committed: boolean) => {
  const { hands, things, game } = world;
  const r = hands.more.reader, v = game.view;
  if (!v || v.stage !== v.round || slots.length < 1 || slots.length >= 5 ||
      v.seats.You.dollars !== v.seats.You.stacks * config.game.stackValue || v.potDollars !== v.potStacks * config.game.stackValue ||
      !Number.isSafeInteger(r.cardsSince) || r.cardsSince < 0 || tick - r.cardsSince !== Math.round(config.game.commitSeconds * clock.tickHz) ||
      r.refusedCards !== "" || r.drawRelease || r.toldCards.length !== (committed ? slots.length : 0) ||
      inputs.tick !== tick + Number(committed) || inputs.presses.length || hands.presses.length ||
      inputs.xrHandoverAt !== undefined || inputs.xrWatchBlocked || inputs.xrViewerGap) return;
  // B16309. A single tracked fan can remain when loose cards lie
  // on both sides of the line. Never count held cards as laid down.
  let fan: HandSide | undefined;
  const desktop = HAND_SIDES.some(side => inputs.hands[side].holds !== undefined);
  if (desktop && (slots.length !== 1 || !desktopFoldHands(world, inputs))) return;
  for (const side of HAND_SIDES) {
    const raw = inputs.hands[side], h = hands[side], m = hands.more[side], was = things.handWas[side];
    if (!raw.tracked || raw.pendingPickup !== undefined || raw.sentTo || raw.intoFan ||
        raw.keyboardKnockStep !== undefined || raw.quarterFist || raw.liftStack || raw.keyContact ||
        !h.tracked || h.holds !== was.holds || m.recoveryStep || m.recovering || m.awaitingOpen ||
        m.sentTo || (m.slide && inputs.tick <= m.slide.until)) return;
    if (h.holds === FAN_ID) {
      // A relaxed trigger need not release a squeezed fan. Validate
      // every sample (including holes) before using the hands' release rule.
      const valid = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1;
      if (fan || !was.byGrip || h.grip !== "pinch" || !m.thing || !m.thingInHand ||
          !valid(raw.pinch) || !Array.isArray(raw.curl) || raw.curl.length !== 5 ||
          !Array.from(raw.curl).every(valid) || isOpen(raw)) return;
      fan = side;
    } else if (h.holds !== null || h.grip !== null || m.thing) return;
  }
  const mine = handOf(things, "You"), dealt = v.seats.You.cards;
  if (mine.length !== 5 || dealt.length !== 5 || new Set(mine.map(t => t.id)).size !== 5) return;
  const held = fan ? mine.filter(t => spotOf(t) === "fan") : [];
  if (desktop && held.length !== 3) return;
  if (fan && (!held.length || held.length + slots.length > mine.length ||
      mine.some(t => spotOf(t) !== "fan" && spotOf(t) !== "loose"))) return;
  for (const [i, t] of mine.entries()) {
    if (t.owner !== "You" || t.data.slot !== i || !dealt[i] || t.id !== cardId(indexOf(dealt[i])) ||
        t.data.index !== indexOf(dealt[i]) || t.data.rank !== dealt[i].rank || t.data.suit !== dealt[i].suit ||
        t.data.path || "homeN" in t.data || "goN" in t.data || t.v.some(n => n !== 0) || t.w.some(n => n !== 0)) return;
    if (fan && spotOf(t) === "fan") {
      if (t.heldBy !== fan || t.where !== "hand" || t.asleep || t.data.faceUp !== false) return;
      continue;
    }
    if (t.data.faceUp !== (qTurn(t.q, [0, 1, 0])[1] >= 0) ||
        (spotOf(t) !== "row" && spotOf(t) !== "loose") || t.where !== "table" || !t.asleep || t.heldBy !== null ||
        groundAt(t.p[0], t.p[2]).name !== "felt") return;
  }
  const past = pastTheLine(things, "You");
  if (!past.settled || past.cards.length !== slots.length ||
      past.cards.some((c, i) => c.place !== slots[i] || (committed && c.id !== r.toldCards[i])) ||
      past.cards.map(c => c.id).sort().join(",") !== r.seenCards) return;
  // B16319. With no loose card behind the line, require the other hand
  // to have taken and released one of the crossed cards during this grip,
  // by the start of the count. Bind that history to the confirmation tick.
  let history = "";
  // A named mouse grip needs this same release history even with a
  // parked card. Keep that receipt separate from an unnamed XR grip.
  if (fan && (desktop || held.length + slots.length === mine.length)) {
    const fanGrab = hands.more[fan].grabbedAt;
    const { grabbedAt, letGoAt, lastHeld } = hands.more[fan === "right" ? "left" : "right"];
    if ((desktop ? fanGrab <= r.stacksSince : slots.length < 2) || !Number.isSafeInteger(fanGrab) || !Number.isSafeInteger(grabbedAt) ||
        !Number.isSafeInteger(letGoAt) || fanGrab < 0 || fanGrab >= grabbedAt || grabbedAt >= letGoAt ||
        letGoAt > r.cardsSince || !past.cards.some(c => c.id === lastHeld)) return;
    history = (desktop ? "mouse:" + (inputs.desktopFovXDegrees ?? "") + ":" : "") +
      [fanGrab, grabbedAt, letGoAt, lastHeld].join(",") + ":";
  }
  // The table has not carried this tick's grip yet. Predict that carry
  // only on the due tick; compare to the actual cards before the next one.
  const grip = fan && !committed ? heldPoseOf(things, FAN_ID, hands.more[fan].thing!) : null;
  const poses = mine.map(t => {
    const pose = grip && spotOf(t) === "fan"
      ? fanCardPose({ p: grip.p, q: qUnit(grip.q) }, held.indexOf(t), held.length, fanStepOf("You")) : t;
    return [t.id, spotOf(t), ...pose.p, ...pose.q].join(",");
  });
  const key = [tick, ...poses, r.seenCards].join(":");
  return fan ? key + ":" + history + fan : key;
};

const readFoldOffer = (world: World, inputs: Inputs, tick: number, clock: Clock) => {
  const things: ShortTable = world.things;
  const { game, hands } = world;
  const prior = things.foldOffer;
  const list = game.happenings;
  if (!prior && (!list.length || !list.some(e => e.kind === "move_refused" && e.reason === "too_few"))) return;
  const v = game.view;
  const r = hands.more.reader;
  const only = hands.moves.length === 1 ? hands.moves[0] : undefined;
  if (prior) delete things.foldOffer;
  if (!v || world.mode !== "live" || hands.autoplay || v.keysHand || v.nightOver || v.player.allIn || !v.round) return;
  if (!prior) {
    const refusal = list.find(e => e.kind === "move_refused" && e.tried === "push_stacks" && e.reason === "too_few");
    if (!refusal || refusal.tick !== tick - 1 || refusal.hand !== v.handNumber ||
        refusal.tick - r.stacksSince < Math.round(config.game.commitSeconds * clock.tickHz) ||
        list.some(e => e !== refusal && !NOTICES.has(e.kind)) || only?.do !== "push_stacks" || only.stacks !== 1 ||
        v.turn !== "You" || !v.seats.You.inHand || v.player.stacksPastTheLine !== 1) return;
    const id = settledTen(world);
    if (id) things.foldOffer = { id, since: r.stacksSince, prompt: game.stepNumber, hand: v.handNumber,
      round: v.round, bank: v.seats.You.stacks, pot: v.potStacks };
    return;
  }
  if (prior.hand !== v.handNumber || prior.round !== v.round || prior.bank !== v.seats.You.stacks ||
      prior.pot !== v.potStacks || prior.since !== r.stacksSince || prior.id !== settledTen(world)) return;
  if (game.stepNumber === prior.prompt && v.turn === "You" && v.player.stacksPastTheLine === 1 &&
      list.every(e => NOTICES.has(e.kind))) {
    delete prior.felt;
    const due = hands.reading.length === 1 ? hands.reading[0] : undefined;
    if (due?.input.do === "cards_past_line" && due.commitTick === tick && due.sinceTick === r.cardsSince &&
        !hands.moves.length && v.seats.You.inHand && !v.seats.You.folded && game.pending?.actor === "You" && game.pending.what === "turn") {
      const key = feltReceipt(world, inputs, tick, clock, due.input.cards, false);
      if (key) prior.felt = key;
    }
    things.foldOffer = prior;
    return;
  }
  const fold = list.find(e => e.kind === "move" && e.seat === "You" && e.move === "fold");
  if (fold?.kind !== "move" || fold.tick !== tick - 1 || fold.hand !== prior.hand || fold.round !== prior.round ||
      fold.stacks !== 0 || fold.stacksSlidBack !== 0 || fold.allIn ||
      only?.do !== "cards_past_line" || game.stepNumber !== prior.prompt + 1 ||
      !v.seats.You.folded || v.seats.You.inHand || v.player.stacksPastTheLine !== 0 ||
      list.some(e => e !== fold && e.kind !== "turn_started" && !NOTICES.has(e.kind))) return;
  if (r.shortcutFoldTick !== fold.tick && !settledFoldRow(world, only.cards, fold.tick, clock) &&
      !settledSplitFold(world, only.cards, fold.tick, clock)) {
    const turns = list.filter(e => e.kind === "turn_started");
    if (!prior.felt || fold.dollars !== 0 || hands.reading.length || turns.length !== 1 ||
        !v.turn || v.turn === "You" || !v.seats[v.turn].inHand || v.seats[v.turn].folded ||
        game.pending?.actor !== v.turn || game.pending.what !== "turn" || v.turnStartedTick !== fold.tick ||
        turns[0].tick !== fold.tick || turns[0].hand !== prior.hand || turns[0].seat !== v.turn || turns[0].round !== v.round ||
        prior.felt !== feltReceipt(world, inputs, fold.tick, clock, only.cards, true)) return;
  }
  returnRefusedStacks(things, tick, clock);
};

/** Shows what the game said. The table decides nothing of the game: it moves the things the game names. */
const show = (world: World, e: GameEvent, tick: number, clock: Clock) => {
  const things = world.things;
  const view = world.game.view;
  switch (e.kind) {
    case "line_said": {
      // E1.m02 starts only on hand_started. Sal knocks on the felt for ante_called on that same
      // event pair: gather at his house rules, on the first line clear of that knock, never in a pause.
      // E2's first lesson is the fallback if the house rules are cut.
      // A notice without a spoken moment cannot cue the opening gather.
      const moment = e.line?.momentId;
      if (e.hand !== 1 || (moment !== "E1.m02" && moment !== "E2.m01")) break;
      if (!cardsAt(things, "arrival").length) break;
      const dealer = config.game.dealer as ManName;
      const sal = world.men[dealer];
      if (sal.action === "call the ante" || sal.inbox.some(q => q.action === "call the ante")) break;
      gatherCards(things, tick, clock, dealer);
      break;
    }
    case "ante_paid":
    case "move": {
      if (e.kind === "move" && e.move === "fold") {
        let n = 0;
        if (cardsAt(things, "fan", e.seat).length > 0 && e.seat !== "You") layFanOnItsWay(things, e.seat, false, tick);
        // Only an accepted X asks us to take the cards out of both hands.
        // A physical release still leaves any cards in the other hand alone.
        const whole = e.seat === "You" && e.tick !== undefined && world.hands.more.reader.shortcutFoldTick === e.tick;
        const folded = handOf(things, e.seat).filter((t) => whole || t.heldBy === null);
        for (const t of folded) {
          const delay = whole && t.heldBy !== null ? 0 : n * 4;
          discard(things, t, tick, clock, delay, e.seat === "You" ? undefined : { seat: e.seat, kind: "fold", nth: n, of: folded.length });
          n++;
        }
        break;
      }
      if (e.stacks <= 0) break;
      // The player's own stacks already lie past the line where he pushed them; a man's are pushed for him.
      const there = e.seat === "You" ? takeWhereItLies(things, "You", e.stacks) : 0;
      const how: HandMoveKind = e.kind === "ante_paid" ? "ante" : e.move === "raise" ? "raise" : e.move === "call" ? "call" : "bet";
      if (there < e.stacks) {
        const record = e.seat === "You" && there === 0 && tick === world.tick + 1 ? beforeKeyPush(world, e) : undefined;
        const taken = pushToPot(things, e.seat, e.stacks - there, tick, clock, e.seat === "You" ? undefined : { seat: e.seat, kind: how });
        record?.(taken);
      }
      // Unlike a bet, ante_paid does not report the excess. Only what
      // remains of his settled push is his to get back (a roll, whole).
      if (e.kind === "ante_paid" && e.seat === "You") {
        const excess = pastTheLine(things, "You").stacks;
        if (excess > 0) backWhereItLies(things, "You", excess, tick, clock, { ...byOf("You", "take_back"), to: "You" });
      }
      if (e.kind === "move" && e.stacksSlidBack > 0) {
        // What the player pushed beyond the round's amount still lies past the line and is his: that goes back
        // under the dealer's name. The pot took what the game took and no more, so nothing of the pot's goes to
        // him (before: the pot gave him the count again; his money on the table stood that much over the game's).
        if (e.seat === "You") backWhereItLies(things, "You", e.stacksSlidBack, tick, clock, { ...byOf(e.seat, "take_back"), to: e.seat });
        else potTo(things, e.seat, e.stacksSlidBack, tick, clock, { ...byOf(e.seat, "take_back"), to: e.seat });
      }
      break;
    }
    case "keys_matched":
      pushToPot(things, e.man, e.stacks, tick, clock, { seat: e.man, kind: "call" }, { forKeys: true });
      break;
    case "stacks_returned":
      potTo(things, e.seat, e.stacks, tick, clock, { ...byOf(e.seat, "take_back"), to: e.seat });
      break;
    case "roll_broken": {
      // B14671: playerSpends emits the house debit immediately after its break.
      // An ante or fine can break the roll before a later debit on the same tick.
      const events = world.game.happenings;
      const spend = events[events.indexOf(e) + 1];
      const held = world.shop?.held ?? [];
      const price = spend?.kind === "money_spent" && spend.tick === e.tick && spend.to === "house" &&
        held.find(h => h.item === spend.what && h.stacks === spend.stacks &&
          world.shop.orders.some(o => o.uid === h.uid && o.item === h.item));
      // Only the player's last roll, spent whole on one current order. Never a bet, fine or mixed payment.
      const whole = !!price && e.rollsLeft === 0 && e.looseStacks === config.game.rollValue / config.game.stackValue &&
        events.filter(h => MOVES_MONEY.has(h.kind)).length === 2 &&
        spend.dollars === config.game.rollValue && spend.stacks === e.looseStacks && !things.owed?.length &&
        held.length === 1 && world.shop.orders.length === 1;
      breakRoll(things, "You", tick, clock, undefined, whole);
      if (price) holdPurchaseBreak(things.list, tick, clock);
      break;
    }
    case "man_tops_up":
      bringStacks(things, e.man, e.man, Math.round(e.dollars / config.game.stackValue), tick, clock, { seat: e.man, kind: "top_up" });
      break;
    case "keys_hand_tied":
    case "deal_started":
    case "hand_ended": {
      things.waitingDeal = null;
      things.waitingSwap = null;
      // A tie redeals this same hand without a hand_ended event. Leave the pot and ring
      // untouched. The table alone must finish by the earliest possible shuffle; with
      // the puppets present, the shuffle also waits for the dealer's mandatory sweep.
      const deadline = e.kind === "keys_hand_tied" ? Math.round(paceSeconds.beforeShuffle * clock.tickHz) - 2 : undefined;
      if (cardsOf(things).some((t) => spotOf(t) !== "deck")) {
        gatherCards(things, tick, clock, config.game.dealer as ManName, deadline);
      }
      break;
    }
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
        // Sal's own exchange: the cards he gives up stay in his left hand until it lets them go (salswap.ts; the lead's B8546).
        const held = e.seat === "Sal" && !!view && holdSalSwap(things, new Set(view.seats.Sal.cards.map((c) => cardId(indexOf(c)))), tick);
        if (e.seat !== "You" && cardsAt(things, "fan", e.seat).length > 0) layFanOnItsWay(things, e.seat, false, tick);
        // He has changed cards from a row that waited for his glass: the row lies after an exchange, as any does.
        if (e.seat !== "You") forgetRowOwed(things, e.seat);
        if (held) keepSalSwapFan(things);
        // THE PLAYER'S OWN EXCHANGE WHILE THE DEALER'S HANDS TAKE A PRICE OR SLIDE A THING (the lead's B9290 (b);
        // src/game/dealerhands.ts): what he gave up goes now; his new cards wait in the deck for the dealer's
        // "deal the draw" for him (swapWaiting, below). At any other time, and for every man: as before.
        if (e.seat === "You" && dealerHandsWaitForTest.enabled && dealerHandsBusy(world, config.game.dealer as ManName, tick)) {
          matchHand(world, e.seat, tick, clock, false);
          things.waitingSwap = { seat: e.seat, since: tick, hand: view?.handNumber ?? -1, freeAt: null, dealt: null };
        } else matchHand(world, e.seat, tick, clock);
      }
      break;
    case "turn_started":
      // A man looks at his cards when his turn comes: his row comes up as a fan. (A snap for now: his reach is the men's units' acting.)
      // Not through the glass in his hand: his row waits for it, and goes up on the first tick after (rowwait.ts; the lead's B9312).
      if (e.seat !== "You" && cardsAt(things, "row", e.seat).some((t) => !t.data.path) && !rowWaitsForGlass(things, world, e.seat, tick)) takeRowUp(things, e.seat);
      break;
    case "player_showed_after_win":
    case "hand_shown": {
      const seat = e.kind === "hand_shown" ? e.seat : "You";
      if (seat === "You" && world.hands.more.reader.shortcutShowTick === e.tick && e.tick !== undefined) {
        layPlayerShow(things);
        break;
      }
      // His cards go down face up in his row. The player's are left alone while a hand of his holds them.
      if (cardsAt(things, "fan", seat).every((t) => t.heldBy === null)) {
        // Sal's fan waits in his hold for the step of his show that lays it, where the men have named one (cards.ts, SAL_SHOW).
        if (seat === "Sal" && holdSalShow(things, tick)) break;
        // His row still on its way down from his hand (cards.ts, startHomeWay) comes to lie face up.
        showRowOnItsWay(things, seat);
        const turned: Thing[] = [];
        for (const t of cardsAt(things, "row", seat)) {
          if (t.data.path) continue;
          t.data.spot = "fan";
          // It lies in the row already: it is turned over where it lies, with no way down from the hand.
          if (seat !== "You" && typeof t.data.fanUp !== "number") {
            t.data.fanUp = 0;
            if (t.data.faceUp !== true) turned.push(t);
          }
        }
        layFanOnItsWay(things, seat, true, tick);
        // Turned over where it lies over SHOW_TURN_TICKS ticks, not in one (the lead's B1066, 1).
        for (const t of turned) beginShowTurn(t);
      }
      break;
    }
    case "pot_pushed": {
      // Sal pushes the pot: each winner's even share; what cannot be shared stays in the middle.
      const share = Math.floor(potOf(things).reduce((sum, t) => sum + stacksWorth(t), 0) / Math.max(1, e.to.length));
      for (const seat of e.to) potTo(things, seat, share, tick, clock, byOf(seat, "pot"));
      break;
    }
    case "keys_staked":
      stakeKeys(things, tick, clock);
      break;
    case "keys_won":
      winKeys(things, tick, clock);
      break;
    case "keys_lost":
      loseKeys(things, config.game.dealer as ManName, tick);
      break;
    case "money_spent": {
      // Money thrown at a man that the game took as his (the lead's B8217; cashkept.ts): any other spend is not shown here.
      keepThrownCash(things, e, tick, clock);
      oweOf(things, e, tick);
      // B15549: a settled short offer belongs to the player, not the pot. When
      // this price ends his betting, bring it back where Sal can collect it.
      // The game has cleared the offer; the table still has the debit tick's
      // physical reader, before this step's pot returns, physics and moves.
      if (e.to !== "house") break;
      const events = world.game.happenings;
      // Night.record can append a spoken line synchronously between the two game events.
      let next = events.indexOf(e) + 1;
      while (events[next]?.kind === "line_said" && events[next].tick === e.tick && events[next].hand === e.hand) next++;
      const all = events[next];
      if (all?.kind !== "player_all_in" || all.by !== "spending" || all.tick !== e.tick || all.hand !== e.hand ||
          events.some(h => h.kind === "move" || h.kind === "ante_paid" || h.kind === "keys_matched")) break;
      const held = world.shop.held;
      const price = held[0];
      if (held.length !== 1 || !price || price.item !== e.what || price.stacks !== e.stacks ||
          (world.shop as { priceDue?: string }).priceDue !== price.uid ||
          !world.shop.orders.some(o => o.uid === price.uid && o.item === price.item)) break;
      const reader = world.hands.more.reader;
      if (!reader.toldStacks || reader.unsettledStacks || reader.toldStacks > e.stacks) break;
      const offer = pastTheLine(things, "You");
      // Hands step before things: a new grip can precede the thing's heldBy.
      if (offer.money.some(id => id === world.hands.left.holds || id === world.hands.right.holds ||
          things.list.find(t => t.id === id)?.kind !== "stack")) break;
      if (offer.stacks === reader.toldStacks && offer.money.sort().join(",") === reader.seenStacks)
        returnRefusedStacks(things, tick, clock);
      break;
    }
    case "move_refused":
      // The roll or the keys he put past his line and the game did not take (B1370, 1) go home by the slide
      // (letgo.ts). Too few stacks for the move is not that: they stay there and it is still his turn.
      // Keys that are the middle's (staked and taken, or lost) are not his to take home.
      if (e.tried === "stake_keys" && view?.player.hasKeys !== false) sendRefusedHome(things, "keys");
      if (e.tried === "push_stacks" && e.reason !== "too_few") {
        sendRefusedHome(things, "roll");
        returnRefusedStacks(things, tick, clock);
      }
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

/** The most ticks the swap keeps his hands after its cards are dealt (his "deal the draw" is shorter). */
const SWAP_KEEPS_AT_MOST_TICKS = 240;
/**
 * The player's waiting exchange, each tick (`things.waitingSwap`): his new cards are dealt on the tick the table
 * sees the dealer's "deal the draw" for him begun since the exchange; with his hands free and no such action
 * within DEAL_WAITS_AT_MOST_STEPS puppet steps (no puppet at his seat), or past DEALER_HANDS_WAIT_MOST_TICKS,
 * they are dealt as they were before. It is kept until that deal of his ends, then forgotten.
 * A FOLD OR AN END IN BETWEEN (the lead's B9315: "guard against a legitimate fold with a card in the air being
 * resurrected by the new deal"): when the game no longer has that seat in that hand (he folded, the hand or the
 * night is over, another hand is on), the waiting exchange is forgotten and nothing is dealt to him.
 */
export const swapWaiting = (world: World, tick: number, clock: Clock) => {
  const things = world.things;
  const w = things.waitingSwap;
  if (!w) return;
  const view = world.game.view;
  const seat = view?.seats[w.seat];
  if (!view || !seat || view.nightOver || view.handNumber !== w.hand || !seat.inHand || seat.folded) {
    things.waitingSwap = null;
    return;
  }
  const dealer = config.game.dealer as ManName;
  const sal = world.men[dealer];
  const his = sal.action === "deal the draw" && sal.args[0] === w.seat && sal.actionSince >= w.since;
  if (w.dealt === null) {
    if (!his && tick - w.since < DEALER_HANDS_WAIT_MOST_TICKS) {
      if (dealerHandsBusy(world, dealer, tick)) return;
      if (w.freeAt === null) w.freeAt = tick;
      if (tick - w.freeAt < DEAL_WAITS_AT_MOST_STEPS * (clock.tickHz / clock.puppetStepHz)) return;
    }
    matchHand(world, w.seat, tick, clock);
    w.dealt = tick;
    if (!his) things.waitingSwap = null;
    return;
  }
  if (!his || tick >= sal.actionUntil || tick - w.dealt >= SWAP_KEEPS_AT_MOST_TICKS) things.waitingSwap = null;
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
// Only the head, including any settled payment below. The order shown is the
// game's. Keep any resulting activity for the table's next step, as before.
const manPush = (e: GameEvent): boolean =>
  (e.kind === "ante_paid" && e.seat !== "You" && e.stacks > 0) ||
  (e.kind === "move" && e.move !== "fold" && e.seat !== "You" && e.stacks > 0) ||
  e.kind === "keys_matched" ||
  e.kind === "man_tops_up";

// Test 25, night.later 1987: at the end of tick 1990 the game had taken
// stack.You.12 ($180/$50), but for one tick the table still offered it to
// the player's hand as his own ($190/$40). Show an ACCEPTED physical push
// through the same ordered prefix as a man's. Do not promote a shortcut on
// its own, a short offer, or an unrelated roll break (e.g. a shop spend).
// A nudge or other notice may precede payment. Stop at any other table
// action: never move a debit across it. Leave timing of paths and cues alone.
//
// AN ACCEPTED KEYBOARD PAYMENT ON ITS OWN GOES THE SAME ROAD (the lead's B9543, Dec 16, 2026). MEASURED before,
// 9a1f0cfa71, night.first of seed 96 played by the desktop keys (tests/table.shortcut-tick.test.ts): on each of
// the 10 ticks the game took a keyed ante, bet, call or raise (first tick 3566: the game You 19 and pot 4, the
// table You 20 and pot 3) the table had the stacks his own for that one tick; no other tick of the night.
// Only all of this at once: a `shortcut:` press among this tick's inputs; that push the tick's one move; nothing
// of his told, unsettled or lying past his line (so no physical offer, whole or short, goes with it: that is
// the road above, as it was); and the game's payment is of just the stacks the key asked for. Shown as of the
// tick after, like the rest: every stamp, way, landing and cue is the one it was. A key the hands did not read
// (his money in a hand or moving; moves.ts) is no move, and one the game refused is no payment: neither is shown.
//
// AND SO DOES THE ENGINE'S OWN PAYMENT OF THE PLAYER'S SEAT (autoplay: the film's night; the lead's B9586, Dec 16,
// 2026: "must follow accepted cash on the same tick just as the keyboard"). MEASURED before, 7187d58318, capture
// nights of night.first: seed 96, 17 ticks of 40,000, seed 3, 18, each a payment the engine made for him; on seed
// 3's tick 29797 with a roll broken for it, so the roll's change was made a tick after the dealer began to break
// it (men_builder's seed 3 row of awardride, the pot's part passing through the player's). The same needs, with
// `world.hands.autoplay` where the key's press is. One more thing is the engine's alone: a push it made too short
// is kept by the game as stacks past the line that never lay on the felt (src/game/player.ts takes them off its
// next push), so the payment may be MORE than this tick's push, never less (MEASURED, seed 3 tick 36554: a push
// of 1, a call of 2). A keyed payment is of just the key's count, as above.
const paidThrough = (world: World, from: number, presses: readonly string[]): number => {
  const list = world.game.happenings;
  const r = world.hands.more.reader;
  const moves = world.hands.moves;
  if (r.unsettledStacks || !moves.some(m => m.do === "push_stacks")) return from;
  const only = moves.length === 1 ? moves[0]! : undefined;
  const auto = world.hands.autoplay === true;
  // A payment waiting for the dealer has a reader receipt on this tick, not a second keydown.
  const key = r.shortcutPaymentTick === world.tick || presses.some(p => p.startsWith("shortcut:"));
  const keyed = !r.toldStacks && only && only.do === "push_stacks" && (auto || key) ? only.stacks : 0;
  if (!r.toldStacks && !keyed) return from;
  for (let i = from; i < list.length; i++) {
    const e = list[i]!;
    switch (e.kind) {
      case "roll_broken":
      case "nudge_due":
      case "line_said":
      case "thing_done":
      case "tell_shows":
      case "tell_stops":
        continue;
      case "ante_paid":
      case "move":
        if (e.seat !== "You" || e.stacks <= 0 || (e.kind === "move" && (e.move === "fold" || e.move === "check"))) return from;
        const offer = pastTheLine(world.things, "You");
        if (keyed) return offer.stacks === 0 && offer.money.length === 0 && (e.stacks === keyed || (auto && e.stacks > keyed)) ? i + 1 : from;
        return offer.stacks === r.toldStacks && offer.money.sort().join(",") === r.seenStacks ? i + 1 : from;
      default:
        return from;
    }
  }
  return from;
};

// THE POT AND THE KEYS ARE THE WINNER'S ON THE GAME'S OWN TICK (the lead's B9475 and B9484, Dec 16, 2026:
// "Change the player's cash, pot and key's ownership in the same published step AND preserve the paid-out
// stacks' visual journey/hand path, carry rules and calendar"). MEASURED before, by the mouse on 1ee901f5e2
// (seeds 9, 268 and 299101 of night.later): after the step of `pot_pushed` the game had 27 stacks his and the
// pot 0, the table 17 his and 10 in the pot, for that one tick of the night. The same road as a man's push:
// shown here as of the tick after, so every stamp, way and landing is the one it was. Only when it stands at
// the head of what is left of the list, after notices that move nothing on the table; anything else stops it.
// `keys_won` and `keys_lost` are said by the game right after the push of the keys hand's pot: they go with it,
// in the game's order (on this base the table shows nothing for them; the lead's B9502 gives them their cases).
const NOTICES: ReadonlySet<GameEvent["kind"]> = new Set<GameEvent["kind"]>(["nudge_due", "line_said", "thing_done", "tell_shows", "tell_stops"]);
// A short call caps the round. The excess is already the other seats' money
// when the game publishes that call (seed 96, hand five: 18 in the pot, not
// 19). Keep the next-step paths and stamps by showing the refunds with the
// accepted payment, in game order. Never promote an unrelated return, a
// purchase that emptied the player's pile, or the next turn.
const refundedThrough = (list: readonly GameEvent[], paid: number): number => {
  const move = list[paid - 1]!;
  if (move.kind !== "move" || move.seat !== "You" || !move.allIn || move.move !== "call") return paid;
  let i = paid;
  while (i < list.length && NOTICES.has(list[i]!.kind)) {
    if (list[i]!.tick !== move.tick || list[i]!.hand !== move.hand) return paid;
    i++;
  }
  const all = list[i];
  if (all?.kind !== "player_all_in" || all.by !== move.move || all.tick !== move.tick || all.hand !== move.hand ||
      !Number.isInteger(all.amountStacks) || all.amountStacks < move.stacks) return paid;
  const first = ++i;
  const seats = new Set<ManName>();
  while (i < list.length) {
    const refund = list[i]!;
    if (refund.kind !== "stacks_returned") break;
    if (refund.tick !== move.tick || refund.hand !== move.hand || refund.seat === "You" || seats.has(refund.seat) ||
        !Number.isInteger(refund.stacks) || refund.stacks <= 0) return paid;
    seats.add(refund.seat);
    i++;
  }
  return i > first ? i : paid;
};

const paidOutThrough = (list: readonly GameEvent[], from: number): number => {
  let k = from;
  for (let i = from; i < list.length; i++) {
    const kind = list[i]!.kind;
    if (kind === "pot_pushed" || kind === "keys_staked" || kind === "keys_won" || kind === "keys_lost") k = i + 1;
    else if (!NOTICES.has(kind)) break;
  }
  return k;
};

// NOTICES BEFORE ONE MAN'S PUSH (the lead's B9614, Dec 16, 2026: "implement the narrow fix to let pure notices
// before a single man's push pass. Explicitly exclude changes to ownership/card/stack/game state and competing
// moves"). MEASURED before, 0c2ddfacda, the engine's night of seed 3 with a lighter bought late (awardride's
// LATEBUY): on tick 11124 the game said "thing_done" (the shop's list buying it) and THEN Vince's call of 2, and
// the road above took nothing, its head being no push: for that tick the table had Vince 14 and the pot 9, the
// game 12 and 11. A notice moves nothing on the table (`show` has no case for one), so the push after it is the
// first thing of the tick the table shows, as at the head. Kept narrow:
//   - before the push only notices (NOTICES below: a nudge, a line, a thing done, a tell). A roll broken, money
//     spent, a deal, cards, a turn, a hand begun or ended before it stop it, as they did;
//   - ONE push, and no other thing of that tick that moves money: a second man's push, a payment of the
//     player's, a pot pushed, keys staked, won or lost, stacks returned, a roll broken, a top-up, money spent, a
//     refusal. With one of those anywhere in the tick's list nothing is taken by this road;
//   - nothing after the push is shown early with it, and the two roads below are not asked on such a tick.
// Shown as of the tick after, like the head's: every stamp, way and landing is the one it was.
const MOVES_MONEY: ReadonlySet<GameEvent["kind"]> = new Set<GameEvent["kind"]>(["ante_paid", "move", "keys_matched", "man_tops_up", "pot_pushed", "keys_staked", "keys_won", "keys_lost", "stacks_returned", "roll_broken", "money_spent", "move_refused"]);
const noticedPush = (list: readonly GameEvent[]): number => {
  let i = 0;
  while (i < list.length && NOTICES.has(list[i]!.kind)) i++;
  if (i === 0 || i >= list.length || !manPush(list[i]!)) return 0;
  for (let j = i + 1; j < list.length; j++) {
    const e = list[j]!;
    // (a check or a fold of another seat later in the tick moves no money and is not shown early: it does not compete)
    if (MOVES_MONEY.has(e.kind) && !(e.kind === "move" && e.stacks <= 0)) return 0;
  }
  return i + 1;
};

// A MAN'S TOP-UP, A NOTICE, HIS OWN PAYMENT (the lead's B10970 and B10991, Dec 17, 2026: "confirm where the extra 6
// and 4 come from and send the minimal class-wide product fix"; "Proceed on that narrow basis, including rejecting a
// second transfer elsewhere, wrong person, player money, intervening state events, and a second man_tops_up").
// MEASURED before, 39021f5312 with the lead's patch f20c806a57ee, the engine's night of seed 22 (tests/
// table.awardride): on tick 34074 the game said man_tops_up (Sal, 20 stacks), line_said, move (his raise of 6),
// turn_started; the head above took the top-up and stopped at the line, so for that one tick the table had Sal 21
// and the pot 6 short, the game 15; on 34647 the same with Donnie's call of 4 (21, the game 17). With no line
// between (tick 79877, and both top-ups of seed 3) the table had the game's counts on the tick. A notice moves
// nothing on the table (`show` has no case for one). Kept narrow, all of this at once:
//   - the head is ONE thing, a man's top-up;
//   - after it only notices (NOTICES above), at least one: a turn, a deal, cards, a roll broken stop it;
//   - then THAT man's own ante or move with stacks: not another man's, not the player's;
//   - no other thing of that tick that moves money (MOVES_MONEY above: a second top-up, a second push, a payment
//     of the player's, a pot pushed, keys, stacks returned, a roll broken, money spent, a refusal), anywhere;
//   - nothing after his payment is shown early with it, and the roads below are not asked on such a tick.
// With one of these not so the head goes its old road: the top-up alone, his payment a tick later, as it was.
// Shown as of the tick after, like the head's: every stamp, way and landing is the one it was.
const topUpThenPaid = (list: readonly GameEvent[], head: number): number => {
  if (head !== 1) return 0;
  const up = list[0]!;
  if (up.kind !== "man_tops_up") return 0;
  let i = 1;
  while (i < list.length && NOTICES.has(list[i]!.kind)) i++;
  if (i === 1 || i >= list.length) return 0;
  const e = list[i]!;
  if (!((e.kind === "ante_paid" || e.kind === "move") && e.seat === up.man && manPush(e))) return 0;
  for (let j = 1; j < list.length; j++) {
    const o = list[j]!;
    if (j !== i && MOVES_MONEY.has(o.kind) && !(o.kind === "move" && o.stacks <= 0)) return 0;
  }
  return i + 1;
};

export const showsSystem: System = {
  name: "things.shows",
  slot: "game",
  init() {},
  step(world: World, inputs: Inputs, tick: number, ctx: Ctx) {
    const list = world.game.happenings;
    // The table stepped before the game. Retire the outstanding deal or draw on the
    // exit tick itself, before the men or shop can see it. No event is consumed here:
    // any payment, refund or farewell in the same batch keeps its usual timing.
    if (list.some(e => e.kind === "player_left" || e.kind === "night_ended")) {
      cancelUnstartedDeals(world.things, tick);
    }
    let k = 0;
    while (k < list.length && manPush(list[k]!)) k++;
    const topped = topUpThenPaid(list, k);
    const noticed = k === 0 ? noticedPush(list) : 0;
    if (topped > 0) k = topped;
    else if (noticed > 0) k = noticed;
    else {
      if (k < list.length) {
        const paid = paidThrough(world, k, inputs.presses);
        const refunded = paid > k && paid < list.length ? refundedThrough(list, paid) : paid;
        k = refunded > paid ? refunded : paidOutThrough(list, paid);
      }
    }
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

// The uncommitted part of a two-hand draw. The lost fan already travels
// home via returnLostPlay; a deliberate stand-pat leaves the fan alone.
// Check after both hands: a fresh grip wins, even on the interruption tick.
const returnDrawChoice = (world: World, ids: readonly string[]) => {
  const { things } = world;
  for (const id of ids) {
    const t = things.list.find(t => t.id === id);
    if (!t || t.kind !== "card" || t.owner !== "You" || t.data.seat !== "You" ||
        spotOf(t) !== "loose" || t.heldBy !== null || t.data.path ||
        !isPastLineOf("You", [t.p[0], t.p[2]])) continue;
    const home = homeOf(things, t);
    if (!home) continue;
    t.data.spot = "row";
    t.data.faceUp = false;
    startHomeWay(things, t, home.at, home.q);
  }
};

export const tableSystem = ({ namedMoveReplay = false, startMoney }: {
  namedMoveReplay?: boolean;
  startMoney?: (config: ShowcaseConfig) => StartNumbers;
} = {}): System => ({
  name: "things",
  slot: "things",

  init(world: World, ctx: Ctx) {
    delete (world.things as ShortTable).foldOffer;
    world.things.list = [];
    world.things.made = {};
    world.things.happened = [];
    world.things.shownEarly = undefined;
    world.things.waitingDeal = null;
    delete world.things.waitingSwap;
    delete world.things.terminal;
    delete world.things.mountedReturns;
    delete world.things.mountedReadTick;
    delete world.things.peanutActs;
    delete world.things.owed;
    delete world.things.owedTaken;
    delete world.things.owedTakes;
    // Only the player's split can change; setTable keeps the men's shipped piles.
    setTable(world.things, startMoney?.(ctx.config) ?? ctx.config.game);
    // A transcript of autoplay must start with the same full deck, without enabling the made-up player.
    if ((world.mode === "live" || (world.mode === "capture" && !namedMoveReplay)) && world.preset === "night.first" &&
        !world.hands.autoplay && world.talk.memory.nightsPlayed === 0) {
      setArrival(world.things);
    }
    // A new night: no hand's steps of the night before are kept (handsteps.ts; the lead's B844, 1).
    forgetSteps();
    for (const side of HAND_SIDES) world.things.handWas[side] = { p: safeVec3(handPoint(world, side)), holds: null };
    // The free-place call's first cost is paid here, outside any tick, once in a process (warm.ts, warmFreePlace; B1768, 2).
    warmFreePlace(world.things, ctx.clock);
  },

  step(world: World, inputs: Inputs, tick: number, ctx: Ctx) {
    const things = world.things;
    repairTableThings(things.list);
    const clock = ctx.clock;
    things.happened = [];
    // An unreadable clock is not the first tick of a new night. A repaired
    // pose is safe to draw, but must not trigger an impact, a payment or a
    // card return before the next actual step of the simulation.
    if (!Number.isSafeInteger(tick) || tick < 0) return;
    const safeTick = tick;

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
    readFoldOffer(world, inputs, safeTick, clock);
    for (let i = from; i < world.game.happenings.length; i++) show(world, world.game.happenings[i]!, safeTick, clock);
    dealWaiting(world, safeTick, clock);
    swapWaiting(world, safeTick, clock);
    stepSalShow(things, world.men?.Sal, safeTick, clock.tickHz / clock.puppetStepHz);
    // Sal's own exchange: his left hand lets go of the cards he gives up, one a tick (salswap.ts).
    stepSalSwap(things, world.men?.Sal, safeTick, clock, clock.tickHz / clock.puppetStepHz);
    syncSalFan(world, safeTick);
    // Answer a closing hand on the table clock, a lean on the line alone.
    stepFaceDownLines(things, world.talk?.speaking, safeTick, world.game.happenings, world.men?.Vince);
    // A row that waited for its man's glass goes up on the first tick his hand is free of it (rowwait.ts; the lead's B9312).
    stepRowsOwedUp(things, world, world.game.view, safeTick);
    // The shop's serve of the tick before (the shop steps after the things too): a bought thing is made
    // when it begins to slide, and what the shop sent away is taken away (bought.ts; ruling B357).
    stepBought(world, safeTick, clock);
    applyMountedImpact(world, safeTick);
    applyHeldImpact(world, safeTick);
    // Vince's own bowl, brought up and slid over at his line E4.08 (vincebowl.ts; kit/13, section 5; B8226).
    stepVinceBowl(world, safeTick, clock);
    // The thing the shop named for Sal to take off the table by hand (takeoff.ts; B930, 2): his from the touch, before the hands of this tick.
    stepTakenOff(things, world.shop?.takeOff, safeTick);
    // A push that waited for its seat's top up to be over goes to the pot (money.ts; B8233).
    stepPotWaits(things, safeTick, clock);
    // A booked amount moves only on the collector's verified contact. Stacks
    // already on the way to the pot cannot also pay for an order or fine.
    stepOwed(world, safeTick, clock);
    // A collected price the game has given back comes back onto the player's pile (owedback.ts; B9280).
    stepOwedBack(world, safeTick, clock);
    // The dealer's take is stamped with his action, not the cash winner's.
    stepKeysTaken(world, config.game.dealer as ManName, safeTick, clock);
    // What still stands at the night's end is settled to the game's count, once, in the dark (terminal.ts; B9326).
    stepTerminal(world, safeTick);
    // Whose hand moves what began its way on this tick, and what his action was (B528): handsteps.ts.
    stampMen(things.list, world.men, safeTick, clock.tickHz, clock.tickHz / clock.puppetStepHz);
    // A man's own break that no hand has steps for goes as it did before it was his hand's move (rollways.ts; B9047, B9069).
    revertOwnBreaksWithNoHand(things.list, safeTick, clock);
    // The stacks of a top up lie by the end of the action he brings them with (topupways.ts).
    endTopUpWaysWithAction(things.list, safeTick);
    // A roll the dealer breaks is in the world until his hand lets it go (rollways.ts; B8694).
    holdRollWaysWhileQueued(things.list, safeTick);
    endRollWaysWithHand(things.list, safeTick);
    endChangeWaysWithHand(things.list, safeTick, world);
    handOffHeldRolls(things.list, safeTick, clock, things);

    // 2. The hands.
    // An open grip during XR obscuration (including the first visible sample)
    // is not a play. Keep tracking, the opposite grip and earlier offers.
    const obscuredOpening = (side: HandSide) => {
      if (!inputs.xrWatchBlocked || world.mode !== "live") return false;
      const input = inputs.hands[side];
      return input.tracked && isBodied(input) && input.holds === undefined &&
        input.sentTo === undefined && input.intoFan === undefined;
    };
    // B12073: what each hand lets go on this tick by its own act, and how fast, read before either is let go.
    const letGoNow = (side: HandSide): { id: string; speed: number } | null => {
      const hand = world.hands[side], was = things.handWas[side], more = world.hands.more?.[side];
      if (was.holds === null || hand.holds !== null || !more || hand.tracked === false || !was.byGrip) return null;
      if (obscuredOpening(side)) return null;
      if (more.lastHeld !== was.holds || more.letGoAt !== safeTick || sentPlaceOf(more, was.holds, safeTick)) return null;
      const thrown = throwOf(was.moved, [more.v[0], more.v[1], more.v[2]]);
      if (thrown.record.length === 0) return null;
      const v = clampVelocity(thrown.v, SIM.maxSpeed);
      return { id: was.holds, speed: hyp3(v[0], v[1], v[2]) };
    };
    const leftGo = letGoNow("left"), rightGo = letGoNow("right");
    // The fan can disappear on the very sample the other hand opens,
    // before the reader could have recorded that card.
    const draw = world.game.pending;
    const drawing = draw?.actor === "You" && draw.what === "draw" && world.game.view?.stage === "draw";
    const simultaneous = drawing && !world.hands.left.tracked && things.handWas.left.holds === FAN_ID && isBodied(inputs.hands.right)
      ? rightGo : drawing && !world.hands.right.tracked && things.handWas.right.holds === FAN_ID && isBodied(inputs.hands.left)
        ? leftGo : null;
    const asOne = leftGo !== null && rightGo !== null && laidAsOne(things, leftGo, rightGo);
    const rimPair = !asOne && leftGo !== null && rightGo !== null && laidAsOne(things, leftGo, rightGo, "rim") &&
      HAND_SIDES.every(side => {
        // A flick on the opening sample can hide in the four-tick mean.
        const recent = things.handWas[side].moved, now = world.hands.more?.[side].v;
        return recent?.length && now && [...recent, now].every(v => hyp3(v[0], v[1], v[2]) < 0.35);
      });
    // The card is of the fan for this tick's lay; the fan's own let-go then lays five as it lays a fan
    // (queries.ts, laidAsOne: one tick, within the card's radius of a fan card, none past his line).
    const asOneCard = asOne ? (leftGo!.id === FAN_ID ? rightGo!.id : leftGo!.id) : null;
    if (asOneCard !== null) {
      const c = things.list.find(t => t.id === asOneCard)!;
      c.data.spot = "fan";
      c.heldBy = leftGo!.id === FAN_ID ? "left" : "right";
    }
    for (const side of HAND_SIDES) {
      const hand = world.hands[side];
      const was: typeof things.handWas[HandSide] & { slideClose?: { id: string; closedAt: number } } = things.handWas[side];
      const rawNow = handPoint(world, side);
      const now = safeVec3(rawNow, was.p);
      // The hands unit (src/hands) says where the held thing is and how fast the real hand moves. Until it
      // steps (a stand-in hand, a test that sets a wrist), the stand-in grip point of queries.ts is used.
      const more = world.hands.more?.[side];
      // Hands selected against the previous pile. Recheck this ID after
      // stepOwed, before reading its provisional grip or carrying anything.
      const claim = hand.holds !== null && hand.holds !== was.holds
        ? things.list.find(t => t.id === hand.holds) : undefined;
      let refused = claim && reservedForDealer(things, claim);
      // A physical squeeze reaching Sal's slide can still catch it at the end.
      // Remember only which thing that close was for, never a queued pickup.
      // Hands must find it anew, within reach and the original close window.
      let slideClose;
      if (refused) refuseGrip(hand, more, safeTick);
      else if (hand.tracked && inputs.hands[side]?.holds === undefined && more?.wasClosed &&
               more.closedAt >= 0 && !more.awaitingOpen && was.holds === null) {
        if (was.slideClose?.closedAt === more.closedAt) slideClose = was.slideClose;
        if (hand.holds !== null) {
          const serve = world.shop?.serve;
          if (!slideClose && claim?.data.path === true && serve?.phase === "sliding" &&
              claim.data.bought === serve.uid && claim.data.item === serve.item &&
              !world.shop.bought.some(b => b.uid === serve.uid)) {
            slideClose = { id: claim.id, closedAt: more.closedAt };
          }
          // Things step before the shop. A hold even one step before the
          // receipt would date this grip too early for a paid throw.
          if (slideClose && (slideClose.id !== hand.holds || !claim ||
              !world.shop.bought.some(b => b.uid === claim.data.bought && b.item === claim.data.item))) {
            refused = true;
            refuseGrip(hand, more, safeTick);
            delete more.awaitingOpen; // only the latch just set here; dealer refusals stay spent
          } else slideClose = undefined;
        }
      }
      const held = hand.holds !== null && more?.thing ? more.thing : null;
      const byGrip = held !== null;
      let knockTick = was.knockTick;
      const grip = held && hand.holds !== null ? heldPoseOf(things, hand.holds, held) : gripPoseOf(hand.wrist);
      const rawV: Vec3 = was.byGrip && more ? [more.v[0], more.v[1], more.v[2]] : [(now[0] - was.p[0]) * clock.tickHz, (now[1] - was.p[1]) * clock.tickHz, (now[2] - was.p[2]) * clock.tickHz];
      const rawW: Vec3 = was.byGrip && more ? [more.w[0], more.w[1], more.w[2]] : [0, 0, 0];
      // What is let go leaves with the hand's motion over its last few ticks; a tick in which the hand
      // jumped is no motion at all (queries.ts, throwOf).
      // Don't bank a tracking correction for a quick grab and release. A live
      // grip already measures the source itself, even if the clay lags behind.
      const thrown = more?.recoveryStep && (!was.byGrip || !hand.tracked)
        ? { v: [0, 0, 0] as Vec3, record: [] }
        : throwOf(was.moved, rawV);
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
          // (The die held beside a die is asked before the let-go and let go with it: dice.ts; B8056.)
          const mate = mateToLetGo(things, was.holds, side);
          // (A hand the source has lost throws nothing: what it held is let go with no speed. B8064: "guard
          // against accidental tracking loss". The hands unit says so by `tracked`; a hand nobody steps is not read.)
          const lost = more !== undefined && more !== null && hand.tracked === false;
          const fromHand = !lost && !sent && more?.lastHeld === was.holds && more.letGoAt === safeTick;
          releaseQuarters(things, was.holds, side, lost ? null : sent, lost ? [0, 0, 0] : v, lost ? [0, 0, 0] : w, heads, fromHand ? safeTick : undefined);
          // The rim pair never joins: each grip takes its own eased route back, face down.
          // A loss, recovery jump or direct handoff is never a deliberate insertion.
          const inserted = fromHand && was.byGrip && hand.holds === null && !more.recoveryStep && !more.recovering &&
            thrown.record.length > 0 && hyp3(...v) < SIM.tipSpeed && lowerRocket(world, was.holds, side, rawV, rawW);
          // returnLostPlay marks just the held cards as row before the move
          // reader runs: no loose card to arm drawRelease, even over the line.
          const blocked = fromHand && hand.holds === null && obscuredOpening(side);
          const went = lost || rimPair ? returnLostPlay(things, was.holds, side)
            : was.holds === asOneCard || inserted || Boolean(sent && releaseTo(things, was.holds, sent, heads)) ||
              (blocked && returnLostPlay(things, was.holds, side));
          if (!went) {
            // Read both hands' decisions now, before the table has necessarily
            // stepped the other side. Two hands opening together cannot rejoin.
            const other = world.hands[side === "left" ? "right" : "left"];
            const offered = inputs.hands[side]?.intoFan;
            // A lost grip is not a payment. Zero-speed drops can still slide into
            // the pot. Return only this player's held stake, not played money.
            const stake = (lost || blocked) && things.list.find(t => t.id === was.holds && t.heldBy === side && t.owner === "You" &&
              ((lost && t.kind === "keys") || (isMoney(t) && moneySpotOf(t) === "pile")));
            const home = stake && homeOf(things, stake);
            if (stake && home) {
              // An empty hand may have nudged the other pile into the lost stack's home.
              // Check its whole outline at the turn it will have there, not the wrist's.
              const free = stake.kind === "stack" ? wholeFreeNear(things.list, stake, home.at[0], home.at[1], yawOf(home.q)) : null;
              startHomeWay(things, stake, free?.at ?? home.at, home.q);
            } else release(things, was.holds, lost ? [0, 0, 0] : putAtSeat(things, was.holds, v, thrown.record), lost ? [0, 0, 0] : w,
              heads, fromHand ? safeTick : undefined, {
                glassGuard: () => glassArms(world, side),
                // A tracking correction or rejected jump has no speed sample.
                // It is not a deliberately still wrist, even on a mouse return.
                preventFanJoin: thrown.record.length === 0 || hand.holds !== null || other.holds !== FAN_ID ||
                  !other.tracked || (offered !== undefined && offered !== was.holds),
                faceWithout: was.holds === FAN_ID ? asOneCard : null,
              });
          }
          dieLetGo(things, was.holds, mate, went ? sent : null, lost ? [0, 0, 0] : v, lost ? [0, 0, 0] : w, safeTick);
        }
        if (hand.holds !== null) {
          // (A die's pair's other die lying beside it comes up with it: dice.ts; B8056.)
          const opposite = side === "left" ? "right" : "left";
          const otherWas: typeof was = things.handWas[opposite];
          const otherGrip = world.hands.more?.[opposite];
          const mate = dieMateNear(things, hand.holds,
            claim?.kind === "die" && claim.data.path === true && hand.tracked &&
            more?.grabbedAt === safeTick && inputs.hands[side]?.holds === undefined ? {
              tick: safeTick, shop: world.shop, otherHold: world.hands[opposite].holds,
              otherInput: inputs.hands[opposite],
              otherClose: otherGrip?.wasClosed && otherWas.slideClose?.closedAt === otherGrip.closedAt
                ? otherWas.slideClose?.id : undefined,
            } : undefined);
          const coins = quartersNear(world, side, hand.holds, inputs.hands[side], grip);
          if (hold(things, hand.holds, side, grip)) {
            takeQuarters(things, hand.holds, side, grip, coins);
            if (hand.holds === things.vinceBowl?.id) takeVinceBowl(things, side, safeTick);
            takeMateAlong(things, hand.holds, mate, side, more?.thingFrom?.q);
            // What he took is said once: the pot's money, the whiskey bottle, a capped beer (acts.ts; B8063).
            sayTaken(things, hand.holds, safeTick);
          }
        }
      }
      // A held thing that meets the rail on this tick: one "struck" row (queries.ts, readStruck; B2817 (6)). Read before it is carried there.
      if (hand.holds !== null) readStruck(things, hand.holds, grip, safeTick, clock.tickHz, Math.round(handsTuning.knockAgainSeconds * clock.tickHz), was.holds !== hand.holds);
      // (The hand's own step on this tick goes with it: a hand that jitters at a man's seat's axis, things.ts, HELD_AT_AXIS.)
      if (hand.holds !== null) {
        carry(things, hand.holds, side, grip, headsOf(world.men), Math.sqrt((now[0] - was.p[0]) ** 2 + (now[1] - was.p[1]) ** 2 + (now[2] - was.p[2]) ** 2));
        carryMate(things, hand.holds);
        carryQuarters(things, hand.holds, side);
      }
      else if (was.holds === null && !refused) {
        // A knock the hands unit read from the real knuckles comes first; the stand-in reading of the
        // wrist is for a hand nobody steps. One knock is one knock: none again from the same hand at once.
        const told = world.hands.more?.knocks.find((k) => k.side === side);
        const free = was.knockTick === undefined || !Number.isFinite(was.knockTick) || safeTick < was.knockTick || safeTick - was.knockTick >= Math.round(handsTuning.knockAgainSeconds * clock.tickHz);
        // Still honour a real knuckle strike. An automatically repositioned
        // wrist can't knock or shove, but must become the next starting point.
        if (free && (told ? knockAt(things, side, told.at, told.speed) : !more?.recoveryStep && readKnock(things, side, was.p, now, null, clock.tickHz))) knockTick = safeTick;
        if (!more?.recoveryStep) pushWith(things, was.p, now, null, clock.tickHz, world, safeTick, side,
          inputs.xrViewerGap ? undefined : inputs.hands[side]);
      }
      things.handWas[side] = { p: now, holds: hand.holds, ...(slideClose ? { slideClose } : {}), ...(byGrip ? { byGrip } : {}), ...(knockTick !== undefined ? { knockTick } : {}), ...(thrown.record.length > 0 ? { moved: thrown.record } : {}) };
    }

    const reader = world.hands.more?.reader;
    const choice = reader?.drawRelease;
    if (choice) {
      const fan = choice.side === "left" ? "right" : "left";
      const swap = world.game.happenings.find(e => e.kind === "cards_swapped" && e.seat === "You");
      // The game steps after the reader. Honor its answer first, including a
      // knock that advanced the prompt without taking any offered cards.
      if (swap?.kind === "cards_swapped") {
        if (swap.count === 0) returnDrawChoice(world, choice.ids);
      } else if (drawing && choice.step === world.game.stepNumber &&
          (!world.hands[fan].tracked || world.hands.more.xrHandoverAt === safeTick)) {
        returnDrawChoice(world, choice.ids.filter(id => !reader.toldCards.includes(id)));
      }
    }
    if (simultaneous) returnDrawChoice(world, [simultaneous.id]);

    // Both hands and every coin carried with them are known now. No free object has advanced yet.
    retireLooseQuarters(world, ctx.config.shop.maxLooseOfAKind);

    // 3 and 4. Paths, then the free things.
    // A guide's last skid must first come to rest on the felt. Pick it up
    // on the following tick, after the player's hands had a chance to take it.
    bringBackStrays(things, safeTick, clock, "felt");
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
    stepPeanutReplies(world, safeTick, clock);
    // The men's heads of this tick go to the flight as a list of three (things.ts, HeadSolid; B2950, 1).
    // A glass a man has in his hand is not on the felt for what moves there (glasshold.ts; B8358): for the solver's
    // step it is with him, and stands at its rest again after it. Nothing of it is moved, slept or woken by this.
    const lifted = guideRockets(things, clock.tickHz, carriedGlassesIn(world, things.list, safeTick));
    for (const g of lifted) g.where = "man";
    try {
      stepFreeThings(things, clock, safeTick, headsOf(world.men));
    } finally {
      for (const g of lifted) g.where = "table";
    }
    // A toss is not a fold or trade, even if a card bounces down on the betting line.
    stepCardThrows(things, safeTick, clock, world);
    // What the player let go and has come to lie where it may not stay goes on to its home (letgo.ts; B1295, 3).
    stepLetGoRest(things, homeOf, headsOf(world.men), safeTick);
    // The dice: the pair's name, the face of each that lies, a thrown die's rest said once (dice.ts; B8055).
    stepDice(things, safeTick);
    // A peanut in his hand is cracked once on its way to his mouth, before it is eaten (crack.ts; B8124).
    stepCracks(world, safeTick);
    // Peanuts: one made when an empty hand closes in a bowl; eaten at the mouth; in a glass (peanut.ts; B2817, 3).
    stepPeanuts(world, safeTick, ctx.config.shop.peanutsPerBowl, inputs.hands);
    // The glass step above can retire a quarter on this tick.
    stepQuarters(world);
    stepBeers(world, safeTick, clock);
    // Money that landed on the felt on this tick sounds, once a landing (moneydrop.ts; B3282, B3724 (3)).
    soundMoneyLanded(world, ctx);

    // 5. Liquids and strays.
    stepLiquids(things, lostByLean);
    // What a vessel lost by its lean pours from its mouth: into a glass under it, or wet where it lands (pour.ts; B8051).
    stepPours(things, safeTick, clock.tickHz, world);
    // A glass held up, a clink, a man's sip out of his own glass (drinks.ts; B8051).
    stepDrinks(world, safeTick, clock.tickHz);
    // A fallback head can draw the room but cannot establish it is unseen.
    // The fade can repeat a handover stamp on later ticks. Keep settling and returns running.
    const cleanupHead = inputs?.xrViewerGap || inputs?.xrHandoverAt !== undefined ? undefined : inputs?.head;
    stepBroken(world, cleanupHead, safeTick, clock, inputs?.headsetField ? undefined : inputs?.desktopFovYDegrees, inputs?.hands);
    restoreMountedProps(world, inputs, safeTick);
    bringBackStrays(things, safeTick, clock, "floor", world.men?.Vince, { world, inputs });
    checkRockets(things, lifted);
    stampPotShoulder(world, safeTick + 1);
    wakeUnsupported(things, true, rocketBottle);
  },

  async build(stage: Stage, ctx: Ctx) {
    const { buildTable } = await import("./draw");
    await buildTable(stage, ctx);
  },
  draw(world: Readonly<World>, frame: FrameInfo) {
    drawer?.(world, frame);
  },
});

export const system = tableSystem();

/** Set by draw.ts when the browser has built the stand-ins. Nothing of the state lives here. */
let drawer: ((world: Readonly<World>, frame: FrameInfo) => void) | null = null;
export const setDrawer = (fn: typeof drawer) => {
  drawer = fn;
};
export { FAN_ID, fanRowOutline, freePlaceNear, potOf, stacksWorth };
export { LAY_CLEAR_M } from "./letgo";
