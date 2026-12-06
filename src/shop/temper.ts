// Escalating hands-on-men & item-on-men temper reaction state machine
// (kit/13-SHOP.md, section 6; kit/addenda/001-shop-lines.md, sections 4 & 5).
import { config, type ShowcaseConfig } from "../core/config";
import type { ShopSpend } from "../core/world";
import type { ManName } from "../game/events";
import { takePayment, type PlayerWallet } from "./buying";
import {
  isAlwaysComeBack,
  lookupShopEvent,
  manKey,
  MEN_NAMES,
  secondsToTicks,
  SHOP_EVENT_BY_NAME,
  type ShopSoundHook,
} from "./catalog";
import { sanitizeTick } from "./memory";

export type ReactionTier = "none" | "surprised_or_amused" | "warn" | "answer_back";

export type AnswerBackAct =
  | { readonly kind: "none" }
  | { readonly kind: "sal_fine"; readonly stacksTaken: number; readonly dollarsTaken: number }
  | { readonly kind: "sal_bare_felt" }
  | { readonly kind: "vince_take_item"; readonly itemUid: string }
  | { readonly kind: "vince_dodge_block" }
  | { readonly kind: "donnie_return_slap" }
  | { readonly kind: "donnie_return_pat" }
  | { readonly kind: "donnie_throw_peanut" };

export interface HeldItemContext {
  readonly uid: string;
  readonly kind: string;
}

export interface TemperState {
  temper: Record<ManName, number>;
  botheredThisHand: Record<ManName, boolean>;
  handsUnbothered: Record<ManName, number>;
  vinceDodgingThisHand: boolean;
  vinceConfiscatedUids: string[];
  lastEventTick: Map<string, number>;
  /** Tracks which moments have already been spoken tonight (for temper rule 6). */
  spokenMomentsTonight: Set<string>;
}

export interface TemperResolution {
  readonly debounced: boolean;
  readonly event: string;
  readonly man: ManName | null;
  readonly previousTemper: number;
  readonly newTemper: number;
  readonly tier: ReactionTier;
  readonly raisedEvents: readonly string[];
  readonly sounds: readonly ShopSoundHook[];
  readonly answerBack: AnswerBackAct;
  /** Spend emitted when Sal fines the player (routed to game.ts:1112; kit/13-SHOP.md:40,102). */
  readonly spend: ShopSpend | null;
  /** True when Vince dodged or blocked a reach while in his rest-of-hand dodge stance (kit/13-SHOP.md:104). */
  readonly dodgedByVince: boolean;
  /** Invariant: men are never injured and player's view never moves. */
  readonly injured: false;
  readonly playerViewMoved: false;
}

export interface ResolveEventOptions {
  /** Whether the player is currently holding a takeable item (used when Vince reaches step 3). */
  readonly heldItem?: HeldItemContext | null;
  /** Whether the event's own moment conditions (`needs`) are currently satisfied. Defaults to true. */
  readonly momentNeedsTrue?: boolean;
  /** Optional sound hooks produced by the physical act itself. */
  readonly actSounds?: readonly ShopSoundHook[];
}

export const createTemperState = (): TemperState => ({
  temper: { Sal: 0, Vince: 0, Donnie: 0 },
  botheredThisHand: { Sal: false, Vince: false, Donnie: false },
  handsUnbothered: { Sal: 0, Vince: 0, Donnie: 0 },
  vinceDodgingThisHand: false,
  vinceConfiscatedUids: [],
  lastEventTick: new Map(),
  spokenMomentsTonight: new Set(),
});

export const tierForStep = (step: number, maxSteps: number = config.shop.tempers.steps): ReactionTier => {
  if (step <= 0) return "none";
  if (step === 1) return "surprised_or_amused";
  if (step < maxSteps) return "warn";
  return "answer_back";
};

/**
 * Resolves a shop/hands event against the target man's temper state machine.
 * Enforces:
 * - `talk.betweenCausesSeconds` deduplication for identical events.
 * - Temper step bounds `0..shop.tempers.steps` (3).
 * - Temper 0 events never increment temper or mark bothered.
 * - Step 1: surprised/amused (event moment only).
 * - Step 2: warn (`temper.<man>.2` raised ONLY when event's own moment gave no line this time).
 * - Step 3: answer back (Sal fines `shop.fineStacks`, Vince confiscates or dodges/blocks, Donnie
 *   returns light slap/pat or throws peanut). `temper.<man>.3` raised ONLY when the act succeeded.
 * - Zero violence/injury; player's view never moves.
 */
/**
 * Exact set of events in `script/shop_events.json` that are a direct reach toward Vince
 * (the player's hand going to him, bare or holding a thing — `kit/13-SHOP.md:104`).
 * Anything thrown, poured, sprayed, or photographed from the seat is NOT in this set.
 */
export const VINCE_REACH_EVENTS: ReadonlySet<string> = new Set([
  "use.lighter.flame.vince",
  "use.clippers.hair.vince",
  "use.clippers.skin.vince",
  "hands.slap.vince",
  "hands.fist.vince",
  "hands.pat.vince",
  "hands.hair.vince",
  "hands.jacket.vince",
  "hands.cutter.vince",
  "hands.grab.toothpick.vince",
  "hands.grab.glass.vince",
  "hands.grab.cards.vince",
  "hands.grab.money.vince",
]);

/** True when the event is a direct reach toward Vince, decided strictly by the act (not `heldItem !== null`). */
export const isReachTowardVince = (eventName: string): boolean => VINCE_REACH_EVENTS.has(eventName);

export const resolveTemperEvent = (
  state: TemperState,
  wallet: PlayerWallet,
  eventName: string,
  tick: number,
  options: ResolveEventOptions = {},
  c: ShowcaseConfig = config,
): TemperResolution => {
  const safeTick = sanitizeTick(tick, 0);
  const row = typeof eventName === "string" ? SHOP_EVENT_BY_NAME.get(eventName) : undefined;
  if (!row) {
    return {
      debounced: false,
      event: typeof eventName === "string" ? eventName : "",
      man: null,
      previousTemper: 0,
      newTemper: 0,
      tier: "none",
      raisedEvents: [],
      sounds: [],
      answerBack: { kind: "none" },
      spend: null,
      dodgedByVince: false,
      injured: false,
      playerViewMoved: false,
    };
  }
  const man = row.man as ManName | null;
  const maxSteps = c.shop.tempers.steps;
  const debounceTicks = secondsToTicks(c.talk.betweenCausesSeconds, c);

  // Two acts of the same event less than talk.betweenCausesSeconds apart are one act (addendum 001 §4).
  const prevTick = state.lastEventTick.get(eventName);
  if (prevTick !== undefined && safeTick - prevTick < debounceTicks) {
    const cur = man ? state.temper[man] : 0;
    return {
      debounced: true,
      event: eventName,
      man,
      previousTemper: cur,
      newTemper: cur,
      tier: "none",
      raisedEvents: [],
      sounds: [],
      answerBack: { kind: "none" },
      spend: null,
      dodgedByVince: false,
      injured: false,
      playerViewMoved: false,
    };
  }
  state.lastEventTick.set(eventName, safeTick);

  // Vince in rest-of-hand dodge/block stance (kit/13-SHOP.md:104):
  // - Every direct reach toward him is dodged/blocked: nothing lands on him and he says nothing.
  // - Anything thrown, poured, sprayed, or photographed from the seat is NOT a reach: it lands as
  //   on any other hand (its physical effects and actSounds apply), and "He says nothing" still
  //   holds until the hand is over.
  if (man === "Vince" && state.vinceDodgingThisHand) {
    const cur = state.temper.Vince;
    const isReach = isReachTowardVince(eventName);
    if (isReach || row.temper > 0) {
      state.botheredThisHand.Vince = true;
      state.handsUnbothered.Vince = 0;
    }
    return {
      debounced: false,
      event: eventName,
      man: "Vince",
      previousTemper: cur,
      newTemper: cur,
      tier: tierForStep(cur, maxSteps),
      raisedEvents: [],
      sounds: isReach ? [] : [...(options.actSounds ?? [])],
      answerBack: isReach ? { kind: "vince_dodge_block" } : { kind: "none" },
      spend: null,
      dodgedByVince: isReach,
      injured: false,
      playerViewMoved: false,
    };
  }

  const sounds: ShopSoundHook[] = [...(options.actSounds ?? [])];
  const raisedEvents: string[] = [eventName];

  // Determine whether the event's own moment gives a line this time (addendum 001 §5 item 6).
  const needsTrue = options.momentNeedsTrue ?? true;
  const ownMomentGivesLine =
    row.moment !== null && needsTrue && !state.spokenMomentsTonight.has(row.moment);
  if (ownMomentGivesLine && row.moment !== null) {
    state.spokenMomentsTonight.add(row.moment);
    // C6.m04 ("1st time; he throws one back at you") plays Donnie's returned peanut landing in front
    // of the player at any temper step (kit/addenda/001-shop-lines.md:129; kit/13-SHOP.md:106,108).
    if (eventName === "hands.peanut.donnie") {
      sounds.push({ id: "peanut.land", tick: safeTick, source: "seat:You" });
    }
  }

  // Events with no target man or temper 0 do not bother the man (temper rule 3).
  if (!man || row.temper <= 0) {
    const cur = man ? state.temper[man] : 0;
    return {
      debounced: false,
      event: eventName,
      man,
      previousTemper: cur,
      newTemper: cur,
      tier: "none",
      raisedEvents,
      sounds,
      answerBack: { kind: "none" },
      spend: null,
      dodgedByVince: false,
      injured: false,
      playerViewMoved: false,
    };
  }

  const previousTemper = state.temper[man];
  const newTemper = Math.min(maxSteps, previousTemper + row.temper);
  state.temper[man] = newTemper;
  state.botheredThisHand[man] = true;
  state.handsUnbothered[man] = 0;

  const tier = tierForStep(newTemper, maxSteps);
  let answerBack: AnswerBackAct = { kind: "none" };
  let spend: ShopSpend | null = null;

  if (tier === "warn") {
    // Temper rule 6: warning line temper.<man>.2 is added ONLY when the event's own moment gave no line.
    if (!ownMomentGivesLine) {
      const warnEvent = `temper.${manKey(man)}.2`;
      raisedEvents.push(warnEvent);
      const warnRow = lookupShopEvent(warnEvent);
      if (warnRow.moment) state.spokenMomentsTonight.add(warnRow.moment);
    }
  } else if (tier === "answer_back") {
    // Temper rules 7 & 8: each man answers back in his own way.
    if (man === "Sal") {
      const fineDollars = c.shop.fineStacks * c.game.stackValue;
      const payment = takePayment(wallet, fineDollars, c);
      if (payment.ok) {
        spend = { stacks: payment.paidStacks, to: "Sal", what: "fine" };
        answerBack = {
          kind: "sal_fine",
          stacksTaken: payment.paidStacks,
          dollarsTaken: payment.paidDollars,
        };
        const t3 = "temper.sal.3";
        raisedEvents.push(t3);
        const t3Row = lookupShopEvent(t3);
        if (t3Row.moment) state.spokenMomentsTonight.add(t3Row.moment);
      } else {
        // Less than shop.fineStacks in front of the player: Sal looks at the bare felt and lets it go.
        answerBack = { kind: "sal_bare_felt" };
      }
    } else if (man === "Vince") {
      const held = options.heldItem ?? null;
      const canConfiscate = held !== null && !isAlwaysComeBack(held.kind, c);
      if (canConfiscate && held) {
        state.vinceConfiscatedUids.push(held.uid);
        answerBack = { kind: "vince_take_item", itemUid: held.uid };
        const t3 = "temper.vince.3";
        raisedEvents.push(t3);
        const t3Row = lookupShopEvent(t3);
        if (t3Row.moment) state.spokenMomentsTonight.add(t3Row.moment);
      } else {
        // Nothing takeable (bare hand, thrown/poured, or alwaysComeBack): dodges/blocks every reach
        // toward him until the hand is over, and says nothing (kit/13-SHOP.md:104).
        state.vinceDodgingThisHand = true;
        answerBack = { kind: "vince_dodge_block" };
      }
    } else {
      // Donnie (kit/13-SHOP.md:105-108):
      // - Bare hand (slap, fast fist, pat): gives it back lightly (hit.slap or hit.pat); view never moves.
      // - Thrown thing (kit/13:106) or anything that cannot be done back — drink, bought thing,
      //   grabbing his things, his hair (kit/13:107): throws a peanut back (peanut.land).
      // - C6.m04 (first peanut hit tonight) already includes the peanut throw once (kit/13:108; addendum 001:129).
      if (eventName === "hands.slap.donnie" || eventName === "hands.fist.donnie") {
        answerBack = { kind: "donnie_return_slap" };
        // kit/13-SHOP.md:105: plays at the player's cheek (resolved in ShopEngine.syncWorld).
        sounds.push({ id: "hit.slap", tick: safeTick, source: "player.cheek" });
      } else if (eventName === "hands.pat.donnie") {
        answerBack = { kind: "donnie_return_pat" };
        // kit/13-SHOP.md:105: plays at the player's shoulder (resolved in ShopEngine.syncWorld).
        sounds.push({ id: "hit.pat", tick: safeTick, source: "player.shoulder" });
      } else {
        answerBack = { kind: "donnie_throw_peanut" };
        const alreadyDoneByC6 = eventName === "hands.peanut.donnie" && ownMomentGivesLine;
        if (!alreadyDoneByC6) {
          // kit/13-SHOP.md:106: peanut flies past the player or lands in front of him on the felt.
          sounds.push({ id: "peanut.land", tick: safeTick, source: "seat:You" });
        }
      }
      const t3 = "temper.donnie.3";
      raisedEvents.push(t3);
      const t3Row = lookupShopEvent(t3);
      if (t3Row.moment) state.spokenMomentsTonight.add(t3Row.moment);
    }
  }

  return {
    debounced: false,
    event: eventName,
    man,
    previousTemper,
    newTemper,
    tier,
    raisedEvents,
    sounds,
    answerBack,
    spend,
    dodgedByVince: false,
    injured: false,
    playerViewMoved: false,
  };
};

/**
 * Called at the end of each hand: cools each unbothered man's temper by 1 step after
 * `shop.tempers.coolAfterHands` unbothered hand(s), returns Vince's confiscated items, and clears
 * Vince's dodge-block stance.
 */
export const coolTempersOnHandEnd = (
  state: TemperState,
  c: ShowcaseConfig = config,
): { readonly returnedVinceUids: string[]; readonly cooledMen: ManName[] } => {
  const cooledMen: ManName[] = [];
  const coolAfter = Math.max(1, c.shop.tempers.coolAfterHands);

  for (const man of MEN_NAMES) {
    if (!state.botheredThisHand[man]) {
      state.handsUnbothered[man] += 1;
      if (state.handsUnbothered[man] >= coolAfter && state.temper[man] > 0) {
        state.temper[man] = Math.max(0, state.temper[man] - 1);
        state.handsUnbothered[man] = 0;
        cooledMen.push(man);
      }
    } else {
      state.handsUnbothered[man] = 0;
    }
    state.botheredThisHand[man] = false;
  }

  const returnedVinceUids = [...state.vinceConfiscatedUids];
  state.vinceConfiscatedUids = [];
  state.vinceDodgingThisHand = false;

  return { returnedVinceUids, cooledMen };
};

export const resetTemperForNewNight = (state: TemperState): void => {
  for (const man of MEN_NAMES) {
    state.temper[man] = 0;
    state.botheredThisHand[man] = false;
    state.handsUnbothered[man] = 0;
  }
  state.vinceDodgingThisHand = false;
  state.vinceConfiscatedUids = [];
  state.lastEventTick.clear();
  state.spokenMomentsTonight.clear();
};
