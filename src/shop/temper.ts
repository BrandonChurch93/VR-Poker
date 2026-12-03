// Escalating hands-on-men & item-on-men temper reaction state machine
// (kit/13-SHOP.md, section 6; kit/addenda/001-shop-lines.md, sections 4 & 5).
import { config, type ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import { takePayment, type PlayerWallet } from "./buying";
import {
  isAlwaysComeBack,
  lookupShopEvent,
  manKey,
  MEN_NAMES,
  secondsToTicks,
  type ShopSoundHook,
} from "./catalog";

export type ReactionTier = "none" | "surprised_or_amused" | "warn" | "answer_back";

export type AnswerBackAct =
  | { readonly kind: "none" }
  | { readonly kind: "sal_fine"; readonly stacksTaken: number; readonly dollarsTaken: number; readonly ranOut: boolean }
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
export const resolveTemperEvent = (
  state: TemperState,
  wallet: PlayerWallet,
  eventName: string,
  tick: number,
  options: ResolveEventOptions = {},
  c: ShowcaseConfig = config,
): TemperResolution => {
  const row = lookupShopEvent(eventName);
  const man = row.man as ManName | null;
  const maxSteps = c.shop.tempers.steps;
  const debounceTicks = secondsToTicks(c.talk.betweenCausesSeconds, c);

  // Two acts of the same event less than talk.betweenCausesSeconds apart are one act (addendum 001 §4).
  const prevTick = state.lastEventTick.get(eventName);
  if (prevTick !== undefined && tick - prevTick < debounceTicks) {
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
      injured: false,
      playerViewMoved: false,
    };
  }
  state.lastEventTick.set(eventName, tick);

  const sounds: ShopSoundHook[] = [...(options.actSounds ?? [])];
  const raisedEvents: string[] = [eventName];

  // Determine whether the event's own moment gives a line this time (addendum 001 §5 item 6).
  const needsTrue = options.momentNeedsTrue ?? true;
  const ownMomentGivesLine =
    row.moment !== null && needsTrue && !state.spokenMomentsTonight.has(row.moment);
  if (ownMomentGivesLine && row.moment !== null) {
    state.spokenMomentsTonight.add(row.moment);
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
        answerBack = {
          kind: "sal_fine",
          stacksTaken: payment.paidStacks,
          dollarsTaken: payment.paidDollars,
          ranOut: payment.ranOut,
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
        // Nothing takeable (bare hand, thrown/poured, or alwaysComeBack): dodges/blocks, says nothing.
        state.vinceDodgingThisHand = true;
        answerBack = { kind: "vince_dodge_block" };
      }
    } else {
      // Donnie: bare hand -> light slap/pat back; anything else -> throws peanut back.
      if (eventName === "hands.slap.donnie") {
        answerBack = { kind: "donnie_return_slap" };
        sounds.push({ id: "hit.slap", tick, source: "Donnie" });
      } else if (eventName === "hands.pat.donnie") {
        answerBack = { kind: "donnie_return_pat" };
        sounds.push({ id: "hit.pat", tick, source: "Donnie" });
      } else {
        answerBack = { kind: "donnie_throw_peanut" };
        sounds.push({ id: "peanut.land", tick, source: "Donnie" });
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
