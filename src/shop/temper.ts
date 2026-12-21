// Escalating hands-on-men & item-on-men temper reaction state machine
// (kit/13-SHOP.md, section 6; kit/addenda/001-shop-lines.md, sections 4 & 5).
import { config, type ShowcaseConfig } from "../core/config";
import type { ShopSlice, ShopSpend } from "../core/world";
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
  /** A named use in a scripted gag stands for the hand holding the thing. */
  readonly scripted?: boolean;
}

export interface TemperState {
  temper: Record<ManName, number>;
  /** Transient performance cues only. Restoring the temper number must not replay a look. */
  ownWarning: NonNullable<ShopSlice["ownWarning"]>;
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
  /** A joined night asks for the physical reply only when the original moment is over. */
  readonly deferAnswer?: (step: LastStep) => void;
  /** Whether the player is currently holding a takeable item (used when Vince reaches step 3). */
  readonly heldItem?: HeldItemContext | null;
  /** Whether the event's own moment conditions (`needs`) are currently satisfied. Defaults to true. */
  readonly momentNeedsTrue?: boolean;
  /** Optional sound hooks produced by the physical act itself. */
  readonly actSounds?: readonly ShopSoundHook[];
}

export interface LastStep {
  readonly event: string;
  readonly tick: number;
  readonly man: ManName;
  readonly heldItem: HeldItemContext | null;
}

/**
 * Choose the act and pay for it ONCE, at the time it can be done. This does not
 * count another incident, replay its sounds, or pretend the act has finished.
 */
export function answerLastStep(state: TemperState, wallet: PlayerWallet, step: LastStep, c: ShowcaseConfig):
    Pick<TemperResolution, "answerBack" | "spend"> {
  const { man, heldItem, event } = step;
  if (man === "Sal") {
    const payment = takePayment(wallet, c.shop.fineStacks * c.game.stackValue, c);
    if (!payment.ok) return { answerBack: { kind: "sal_bare_felt" }, spend: null };
    return {
      answerBack: { kind: "sal_fine", stacksTaken: payment.paidStacks, dollarsTaken: payment.paidDollars },
      spend: { stacks: payment.paidStacks, to: "Sal", what: "fine" },
    };
  }
  if (man === "Vince") {
    if (heldItem && !isAlwaysComeBack(heldItem.kind, c)) {
      state.vinceConfiscatedUids.push(heldItem.uid);
      return { answerBack: { kind: "vince_take_item", itemUid: heldItem.uid }, spend: null };
    }
    state.vinceDodgingThisHand = true;
    return { answerBack: { kind: "vince_dodge_block" }, spend: null };
  }
  const kind = event === "hands.slap.donnie" || event === "hands.fist.donnie" ? "donnie_return_slap"
    : event === "hands.pat.donnie" ? "donnie_return_pat" : "donnie_throw_peanut";
  return { answerBack: { kind }, spend: null };
}

export function answeredEvent(state: TemperState, man: ManName): string {
  const name = `temper.${manKey(man)}.3`;
  const { moment } = lookupShopEvent(name);
  if (moment) state.spokenMomentsTonight.add(moment);
  return name;
}

// C6.m03 has three distinct nth replies in one moment. Count accepted causes
// for this night, independently of hand cooling and the table's catch counter.
const vincePeanutsTonight = new WeakMap<TemperState, number>();

export const createTemperState = (): TemperState => ({
  temper: { Sal: 0, Vince: 0, Donnie: 0 },
  ownWarning: {},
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
  let ownMomentGivesLine =
    row.moment !== null && needsTrue && !state.spokenMomentsTonight.has(row.moment);
  if (eventName === "hands.peanut.vince" && row.moment === "C6.m03") {
    // Debounced contacts and silent throws during a dodge returned above.
    const nth = (vincePeanutsTonight.get(state) ?? 0) + 1;
    vincePeanutsTonight.set(state, nth);
    ownMomentGivesLine = needsTrue && nth <= 3;
  }
  if (ownMomentGivesLine && row.moment !== null) {
    state.spokenMomentsTonight.add(row.moment);
    // C6.m04 ("1st time; he throws one back at you") plays Donnie's returned peanut landing in front
    // of the player at any temper step (kit/addenda/001-shop-lines.md:129; kit/13-SHOP.md:106,108).
    if (eventName === "hands.peanut.donnie" && !(options.deferAnswer && state.temper.Donnie + row.temper >= maxSteps)) {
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

  // Only a counted, accepted incident gets here. A repeated contact inside the lockout or a gift
  // must neither reissue a warning nor erase one whose line is still waiting to be spoken.
  if (tier === "warn" && ownMomentGivesLine) {
    state.ownWarning[man] = Object.freeze({ event: eventName, tick: safeTick });
  } else {
    delete state.ownWarning[man];
  }
  if (tier === "warn") {
    // Temper rule 6: warning line temper.<man>.2 is added ONLY when the event's own moment gave no line.
    if (!ownMomentGivesLine) {
      const warnEvent = `temper.${manKey(man)}.2`;
      raisedEvents.push(warnEvent);
      const warnRow = lookupShopEvent(warnEvent);
      if (warnRow.moment) state.spokenMomentsTonight.add(warnRow.moment);
    }
  } else if (tier === "answer_back") {
    const step: LastStep = { man, event: eventName, tick: safeTick, heldItem: options.heldItem ?? null };
    if (options.deferAnswer) {
      options.deferAnswer(step);
    } else {
      // Standalone temper and shop: no room, scheduler or puppet to report a later completion.
      ({ answerBack, spend } = answerLastStep(state, wallet, step, c));
      if (answerBack.kind !== "sal_bare_felt" && answerBack.kind !== "vince_dodge_block") {
        raisedEvents.push(answeredEvent(state, man));
      }
      if (answerBack.kind === "donnie_return_slap") sounds.push({ id: "hit.slap", tick: safeTick, source: "player.cheek" });
      else if (answerBack.kind === "donnie_return_pat") sounds.push({ id: "hit.pat", tick: safeTick, source: "player.shoulder" });
      else if (answerBack.kind === "donnie_throw_peanut" && !(eventName === "hands.peanut.donnie" && ownMomentGivesLine)) {
        sounds.push({ id: "peanut.land", tick: safeTick, source: "seat:You" });
      }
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
        delete state.ownWarning[man];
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
    delete state.ownWarning[man];
    state.botheredThisHand[man] = false;
    state.handsUnbothered[man] = 0;
  }
  state.vinceDodgingThisHand = false;
  state.vinceConfiscatedUids = [];
  state.lastEventTick.clear();
  state.spokenMomentsTonight.clear();
  vincePeanutsTonight.delete(state);
};
