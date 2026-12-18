// Buying flow, roll-breaking/change, Sal serve queue, and maxLooseOfAKind tracking (kit/13-SHOP.md, section 4).
import { config, type ShowcaseConfig } from "../core/config";
import type { ShopSpend } from "../core/world";
import { findShopItem, priceInStacks, secondsToTicks, type ShopItemId, type ShopSoundHook } from "./catalog";
import { sanitizeNonNegFinite, sanitizeTick, sanitizeWalletCount } from "./memory";
import { SHOP_WAIT_LIMIT_SECONDS } from "./cap";

export interface PlayerWallet {
  /** Loose stacks in front of the player (each worth game.stackValue, $10). */
  looseStacks: number;
  /** Bound rolls in front of the player (each worth game.rollValue, $50). */
  rolls: number;
  /** Money currently in the pot — NEVER spendable in the shop. */
  potDollars: number;
}

export interface PaymentSuccess {
  readonly ok: true;
  readonly paidDollars: number;
  readonly paidStacks: number;
  readonly rollsBroken: number;
  readonly changeStacks: number;
  readonly remainingNonPotDollars: number;
}

export interface PaymentFailure {
  readonly ok: false;
  readonly reason: "insufficient_funds" | "invalid_amount";
  readonly remainingNonPotDollars: number;
}

export type PaymentResult = PaymentSuccess | PaymentFailure;

/**
 * `waiting` (the lead's B851, 1): Sal has come to the order, and the cap (src/shop/cap.ts) says no order may go to
 * make room for it. It is unpaid, nothing of it is in Sal's hands, and it is no serve: Sal rests and goes on with
 * the hand. It is asked again on each tick Sal could serve; on the tick room is made it is paid and the reach
 * begins, and runs its own length.
 */
export type ServePhase = "queued" | "waiting" | "taking_payment" | "reaching_under" | "sliding" | "delivered";

export interface PendingServe {
  readonly orderId: string;
  /** The name the order keeps from the Buy tap to the thing on the felt: world.shop.orders, .serve and .bought carry
   *  it, and the table gives it to the thing it makes (the lead's ruling B357). `bought.<n>`, n from 1 tonight. */
  readonly uid: string;
  readonly itemId: ShopItemId;
  readonly orderedAtTick: number;
  readonly paidDollars: number;
  readonly paidStacks: number;
  /** False while queued; becomes true when Sal reaches for the money (kit/13-SHOP.md:37). */
  paid: boolean;
  phase: ServePhase;
  phaseSinceTick: number;
  /**
   * THE GUARD'S CLOCK (the lead's rulings B993, 3 and B1650, 4). The ticks this order has stood in the queue, not
   * begun, BEHIND: an earlier order was still in the queue (waiting, or being served), or Sal's hand was taking a
   * thing off the table for another order, or Sal was not free to come to it (a level-1 line was being said, or he
   * was dealing: he begins no serve then). The guard's clock does not run on those ticks: it counts the ticks in
   * which the order is itself first in line and Sal is free to serve it (`guardClockTicks`).
   */
  behindTicks: number;
  /** The last tick counted into `behindTicks` or passed over as first in line. */
  clockTick: number;
  /** Set when the price was asked before the room was made (ServeGate.priceBeforeRoomFor): the tick it first waited for room. */
  roomWaitSinceTick?: number;
  /** A bet left this waiting order short. Recheck the price at Sal's next gap, even if the table is full. */
  betLeftShort?: boolean;
  /**
   * THE PRICE BEFORE THE REACH (B9264): the tick the game took the price while the dealer's hand could come to it
   * (`ServeGate.handTakes`). The order stays `taking_payment`, paid, until his hand has taken the stacks; absent
   * for an order whose reach began on the debit's own tick, as it always did where no hand takes a price.
   */
  priceDueSince?: number;
  /** The cap already sent an unseen order away during this price's collection. The reach still checks the room. */
  clearedForPrice?: boolean;
  /** A roll was broken for this price: the change has yet to lie free for his hand (B9264). */
  changeDue?: boolean;
  /** The ticks its slide was held at the reach's end for a dated step of the game's (`SERVE_STEP_HOLD_MOST_TICKS`); absent when none. */
  stepHeldTicks?: number;
}

/** The guard's clock of an order on a tick (B993, 3; B1650, 4): the ticks since its press, less those it stood behind or Sal was kept from it. */
export const guardClockTicks = (o: Pick<PendingServe, "orderedAtTick" | "behindTicks">, tick: number): number =>
  Math.max(0, tick - o.orderedAtTick - o.behindTicks);

export interface LooseShopItem {
  readonly uid: string;
  readonly itemId: ShopItemId;
  readonly spawnedAtTick: number;
  inView: boolean;
  onTable: boolean;
  confiscatedByVince: boolean;
  broken: boolean;
  /** Item-specific flags (e.g. fuseLit, pinPulled, switchedOn, capOpen, rollCracked). */
  flags: Record<string, boolean | number>;
}

export interface BuyingState {
  queue: PendingServe[];
  looseItems: LooseShopItem[];
  boughtThisNight: Set<ShopItemId>;
  purchaseHistory: { itemId: ShopItemId; tick: number; priceDollars: number; uid: string }[];
  nextOrderSeq: number;
  nextItemSeq: number;
}

export interface ServeGate {
  /** True while level-1 game talk is actively speaking. Sal waits for a gap. */
  readonly level1TalkActive: boolean;
  /** True while Sal is actively dealing cards. Sal never serves while dealing. */
  readonly salDealing: boolean;
  /** A deal before he could touch a new item, or the committed keys shuffle/deal. Do not begin clearing yet. */
  readonly dealImminent?: boolean;
  /** True when the night is over (`src/game/system.ts:119` skips spends). */
  readonly nightOver?: boolean;
  /**
   * When true (live engine with GameSystem), Sal emits the `ShopSpend` to `game` and waits
   * for `game`'s `money_spent` happening before reaching under (`kit/13-SHOP.md:37`).
   */
  readonly deferSpendToGame?: boolean;
  /** `money_spent` events emitted by `game` on this tick. */
  readonly gameMoneySpent?: readonly { readonly to: string; readonly stacks: number; readonly what: string }[];
  /** True if `game` emitted `move_refused` with `tried === "spend"` on this tick. */
  readonly gameSpendRefused?: boolean;
  /** True while Sal takes a thing off the table by hand (src/shop/takeoff.ts; B930, 2): no serve begins. */
  readonly takeOffRuns?: boolean;
  /** The order the take-off runs for, when one runs (B993, 3: an order behind another's take-off does not age). */
  readonly takeOffFor?: string | null;
  /**
   * True while Sal's body is in an action of the game's (his ante, the shuffle, a fold he takes, his "take the
   * money": the men's `busyUntil`), or a price or fine owed to his hand lies free on the felt, untaken: no serve
   * begins (the lead's B8470, Dec 16, 2026). His hands do one thing at a time, and he takes one price before he
   * sells the next thing. BEFORE (MEASURED, night.later seed 93, the menu pressed every 300 ticks, the list read):
   * the dice were paid for on tick 332 and reached, slid and set down by tick 560 with his body in the take of the
   * beer's price (324 to 624), a serve with no hand; each price's take began on the tick the last ended, and his
   * own ante, due from tick 427, never came: no card dealt, 200 dollars gone in the shop by tick 2732.
   */
  readonly salTakesMoney?: boolean;
  /** Sal's current physical take is for a purchase (not a fine, an ante, or a break for change). */
  readonly collectingPrice?: boolean;
  /**
   * The dollars of an ante Sal has called and the player has not yet put in (the game's step in wait is an
   * ante): the game's money already, though it still lies before him. 0 or absent: none. The take-off counts
   * them out of the dollars that cover an order's price, so no thing is taken off for an order the ante then
   * leaves short (MEASURED Dec 16, 2026, seed 9 of tests/shop.takeoff-table: 40 dollars, a camera at 40, the
   * ante called 588 ticks before the naming; two things went by Sal's hand and the order left for want of dollars).
   */
  readonly anteOwedDollars?: number;
  /** What the player can still put in this round. Only guards a take-off for an unpaid order:
   * it never holds money, changes a price or prevents the player putting his stacks in. */
  readonly clearingBetDollars?: number;
  /** Actual nonzero dollars the player put into the pot with a move this tick, excluding the ante. */
  readonly playerBetDollars?: number;
  /**
   * The order whose price is asked on this tick though the cap has no room for it yet (src/shop/takeoff.ts,
   * "price"; the lead's B8838): a thing would be taken off the table for it now, and a called ante may yet take
   * its dollars. Paid, it waits for room as a paid order does and the take-off runs for it; not paid (too few
   * dollars, or the game refuses), it leaves with `buy.short` and nothing has gone from the table.
   */
  readonly priceBeforeRoomFor?: string | null;
  /**
   * True while the table waits on Sal himself: a step of the game's is his and has come due (his ante, the
   * shuffle, the deal, the round to open, his turn, the pot), or the game has stepped within the last few ticks and
   * his body has yet to begin what it ordered. No serve begins (B8470; kit/13-SHOP.md, section 4: "Sal serves at
   * the next gap in the game's own talk (level 1) and never while he is dealing. Buying never takes or skips the
   * player's turn"). A serve brings a line of his and a take of the price; begun while the table waited on him,
   * each order put its line and its take in front of his step. A wait for another seat, and the game's own pause
   * before a step of his comes due, are gaps, and he serves in them as before.
   */
  readonly tableWaitsOnSal?: boolean;
  /**
   * THE DEALER'S HAND TAKES THE PRICE BEFORE HE REACHES UNDER (the lead's B9264 and B9278, Dec 16, 2026;
   * kit/13-SHOP.md, section 4: "Sal reaches over and takes them, breaks a roll and gives change when he has to,
   * reaches under his side of the table ... and slides the thing across"). Absent: no hand takes a price (a shop
   * stepped alone), and the reach begins on the debit's tick. BEFORE (MEASURED, night.first seed 1987, hairspray
   * pressed on 3940): debit 3942, slide 4091 to 4170, his take begun 4236, his touch 4356, after the thing lay.
   *   owed        money owed to his hand has a stack lying free for it (the table's aim, src/scenes/table/owed.ts).
   *   room        a stack lies free that his next touch could take for a NEW price (the table's priceRoomOf).
   *               Read by no step here: said by the snapshot computeServeGate alone, absent in the gate the
   *               system steps with (B10033: its sum is not made on every tick).
   *   busy        his body is in an action the game waits for, or in his break of a roll, to its own end.
   *   rollBroken  the game broke a roll on this tick: change is on its way to the player's pile.
   */
  readonly handTakes?: { readonly owed: boolean; readonly room?: boolean; readonly busy: boolean; readonly rollBroken: boolean; /** A price owed the dealer has stacks not yet taken, lying or not (B9348). */ readonly priceOwed?: boolean };
  /**
   * HIS HAND AND THIS ORDER (the lead's B9290, Dec 16, 2026: "pair real serve action to order, refuse to make
   * progress without the matching hand"). The uid of the order his body's "serve" is for (the men's own action
   * and its first arg, read, never written; his inbox is not read), or null while his body is in any other
   * action. Absent: no body steps at his seat (a shop stepped alone), and the serve runs on its clock as before.
   * While it is not this order's uid the reach under the table does not go on (`SERVE_HAND_COMES_TICKS`,
   * `SERVE_REGRIP_TICKS`), so no thing comes out with no hand on it. A slide once begun is never held.
   */
  readonly salServes?: string | null;
  /**
   * The ticks to the game's next step that already has its tick (0: due now, or one was taken within the last few
   * ticks and his body has yet to begin what it ordered); null or absent: none is dated. The slide does not begin
   * in front of a step it cannot end before (the men's puppet lets a step of the game's cut "serve" on any tick):
   * the thing stays under the table, his hand on it, and comes out after the step. A step with no tick yet (the
   * player's own) holds nothing, nor does one that stands past its tick (held by the talk: it has no date), and
   * all the holds of one order are `SERVE_STEP_HOLD_MOST_TICKS` at the most: then it slides and the game waits
   * for the slide (src/game/dealerhands.ts), so no order stands under the table for good.
   */
  readonly gameStepDueInTicks?: number | null;
}

/** The ticks his body has to begin "serve" from the tick a reach begins (his body steps every 4th tick; 4, MEASURED: reach 4244, his "serve" 4248). */
export const SERVE_HAND_COMES_TICKS = 4;
/** What is left of the reach when his hand comes back to it: the men's own ease into a serve (src/scenes/sal/built/serve.ts, SERVE_LEAN_EASE_TICKS). */
export const SERVE_REGRIP_TICKS = 16;
/** The most ticks one order's slide is held at the reach's end for dated steps of the game's: 4 s of ticks. */
export const SERVE_STEP_HOLD_MOST_TICKS = 240;

export interface ServeStepOutput {
  readonly sounds: ShopSoundHook[];
  readonly events: string[];
  readonly spends: ShopSpend[];
  readonly delivered: {
    readonly orderId: string;
    readonly itemId: ShopItemId;
    readonly spawnedUids: string[];
    readonly evictedUids: string[];
  }[];
  /** Any additional out-of-view items evicted on this tick after moving out of view past the cap. */
  readonly evictedUids: string[];
  /** The orders the guard dropped on this tick (B907, 2a): not paid for, held by the cap past the limit. */
  readonly full?: { readonly orderId: string; readonly uid: string; readonly itemId: ShopItemId }[];
  /** The orders that left the queue on this tick for want of dollars (each with a `buy.short` in `events`; B1537, 3). */
  readonly short?: { readonly orderId: string; readonly uid: string; readonly itemId: ShopItemId }[];
  /** Set, and true, on a tick the next order may not begin yet (src/shop/cap.ts: nothing may go to make room): it is `waiting`. */
  readonly waits?: boolean;
  /** The prices given back on this tick, the night's end (B1345, 2). */
  readonly givenBack?: GivenBack[];
}

/** Asked before Sal's reach for an order begins: what goes first, or that the order waits (src/shop/cap.ts; B851, 1). */
/** `headHoldsNothing` true: asked for a paid order past the guard's limit; the head's view holds no order back. */
export type ServeCap = (itemId: ShopItemId, headHoldsNothing?: boolean) => { readonly go: readonly string[]; readonly waits: boolean; readonly floor?: boolean };

export const REACH_UNDER_SECONDS = config.shop.reachUnderSeconds;
export const SLIDE_ACROSS_SECONDS = config.shop.slideAcrossSeconds;

export const createBuyingState = (): BuyingState => ({
  queue: [],
  looseItems: [],
  boughtThisNight: new Set(),
  purchaseHistory: [],
  nextOrderSeq: 1,
  nextItemSeq: 1,
});

export const rollStacksValue = (c: ShowcaseConfig = config): number =>
  Math.max(1, Math.round(c.game.rollValue / c.game.stackValue));

export const nonPotDollars = (wallet: Readonly<PlayerWallet>, c: ShowcaseConfig = config): number =>
  sanitizeWalletCount(wallet.looseStacks) * c.game.stackValue +
  sanitizeWalletCount(wallet.rolls) * c.game.rollValue;

export const nonPotStacks = (wallet: Readonly<PlayerWallet>, c: ShowcaseConfig = config): number =>
  sanitizeWalletCount(wallet.looseStacks) +
  sanitizeWalletCount(wallet.rolls) * rollStacksValue(c);

/**
 * Net non-pot money available for the shop: off-pot wallet dollars minus any unpaid queued orders.
 * Shared by both the Buy button display/tap check and `placePurchaseOrder` so the two never disagree.
 */
export const netAvailableDollars = (
  buying: Readonly<BuyingState>,
  wallet: Readonly<PlayerWallet>,
  c: ShowcaseConfig = config,
): number => {
  const queuedUnpaidDollars = buying.queue
    .filter((o) => !o.paid)
    .reduce((sum, o) => sum + sanitizeNonNegFinite(o.paidDollars), 0);
  return Math.max(0, nonPotDollars(wallet, c) - queuedUnpaidDollars);
};

/**
 * Takes `priceDollars` from the player's non-pot money stacks, breaking rolls and returning
 * change in loose stacks when needed. Never touches `wallet.potDollars`.
 */
export const takePayment = (
  wallet: PlayerWallet,
  priceDollars: number,
  c: ShowcaseConfig = config,
): PaymentResult => {
  // Sanitize corrupt/negative/non-finite wallet counters in place so bankroll can never go negative or NaN.
  wallet.looseStacks = sanitizeWalletCount(wallet.looseStacks, 0);
  wallet.rolls = sanitizeWalletCount(wallet.rolls, 0);
  wallet.potDollars = sanitizeNonNegFinite(wallet.potDollars, 0);

  const available = nonPotDollars(wallet, c);
  if (!Number.isFinite(priceDollars) || priceDollars <= 0) {
    return { ok: false, reason: "invalid_amount", remainingNonPotDollars: available };
  }
  const stackVal = c.game.stackValue;
  const stacksNeeded = Math.ceil(priceDollars / stackVal);
  const actualDollars = stacksNeeded * stackVal;

  if (!(available >= actualDollars)) {
    return { ok: false, reason: "insufficient_funds", remainingNonPotDollars: available };
  }

  const perRoll = rollStacksValue(c);
  const initialLoose = wallet.looseStacks;
  let rollsBroken = 0;

  while (wallet.looseStacks < stacksNeeded && wallet.rolls > 0) {
    wallet.rolls -= 1;
    wallet.looseStacks += perRoll;
    rollsBroken += 1;
  }

  const shortfall = Math.max(0, stacksNeeded - initialLoose);
  const changeStacks = rollsBroken > 0 ? Math.max(0, rollsBroken * perRoll - shortfall) : 0;

  wallet.looseStacks -= stacksNeeded;
  const remaining = nonPotDollars(wallet, c);

  return {
    ok: true,
    paidDollars: actualDollars,
    paidStacks: stacksNeeded,
    rollsBroken,
    changeStacks,
    remainingNonPotDollars: remaining,
  };
};

/**
 * Enforces `shop.maxLooseOfAKind`: while more than `maxLoose` items of `itemId` are loose in the
 * room, removes ONLY the oldest one that is out of view (`!inView`). Never evicts an item that is
 * currently in view (kit/13-SHOP.md:41).
 */
export const enforceMaxLooseOfAKind = (
  looseItems: LooseShopItem[],
  itemId: ShopItemId,
  maxLoose: number = config.shop.maxLooseOfAKind,
): string[] => {
  const evicted: string[] = [];
  const cap = Math.max(1, maxLoose);
  while (true) {
    const ofKind = looseItems.filter((item) => item.itemId === itemId);
    if (ofKind.length <= cap) break;
    // Past the cap, only the oldest out-of-view item is gone (kit/13-SHOP.md:41).
    const outOfView = ofKind.filter((item) => !item.inView);
    if (outOfView.length === 0) break;
    const victim = outOfView.reduce((oldest, cur) =>
      cur.spawnedAtTick < oldest.spawnedAtTick ? cur : oldest,
    );
    const idx = looseItems.indexOf(victim);
    if (idx >= 0) {
      looseItems.splice(idx, 1);
      evicted.push(victim.uid);
    } else {
      break;
    }
  }
  return evicted;
};

/** `bought.<n>` for the n-th order of the night. */
export const orderUid = (n: number): string => `bought.${Math.max(1, Math.floor(Number.isFinite(n) ? n : 1))}`;

/** The name of the next order: the first `bought.<n>` no order that waits and no thing bought tonight has. */
export const nextOrderUid = (buying: Readonly<BuyingState>): string => {
  const taken = new Set<string>([...buying.queue.map((o) => o.uid), ...buying.purchaseHistory.map((h) => h.uid)]);
  let n = buying.purchaseHistory.length + buying.queue.length + 1;
  while (taken.has(orderUid(n))) n++;
  return orderUid(n);
};

/** The ids of the things one order is served as: the order's own name, then `<uid>.2`, `<uid>.3` (three darts). */
export const thingIdsOfOrder = (uid: string, count: number): string[] =>
  Array.from({ length: Math.max(1, Math.floor(count)) }, (_, i) => (i === 0 ? uid : `${uid}.${i + 1}`));

/** The order a thing was served for, by the thing's id; null when the id is no bought thing's. */
export const orderUidOfThing = (thingId: string): string | null => {
  const m = /^(bought\.\d+)(?:\.\d+)?$/.exec(typeof thingId === "string" ? thingId : "");
  return m ? m[1] : null;
};

/**
 * Enqueues a purchase order after checking that non-pot money covers this item plus any unpaid
 * orders already queued. Does NOT take payment at the Buy tap — Sal takes the price when he reaches
 * under his seat and reaches for the player's pile (kit/13-SHOP.md:37).
 */
export const placePurchaseOrder = (
  buying: BuyingState,
  wallet: PlayerWallet,
  itemId: ShopItemId,
  tick: number,
  c: ShowcaseConfig = config,
): { readonly payment: PaymentResult; readonly order: PendingServe | null } => {
  const safeTick = sanitizeTick(tick, 0);
  const available = netAvailableDollars(buying, wallet, c);
  const item = findShopItem(itemId, c);
  if (!item) {
    return {
      payment: { ok: false, reason: "invalid_amount", remainingNonPotDollars: available },
      order: null,
    };
  }
  const stackVal = c.game.stackValue;
  const stacksNeeded = priceInStacks(item.id, c);
  const actualDollars = stacksNeeded * stackVal;
  if (!(available >= actualDollars)) {
    return {
      payment: { ok: false, reason: "insufficient_funds", remainingNonPotDollars: available },
      order: null,
    };
  }
  const order: PendingServe = {
    orderId: `order_${buying.nextOrderSeq++}`,
    uid: nextOrderUid(buying),
    itemId: item.id,
    orderedAtTick: safeTick,
    paidDollars: actualDollars,
    paidStacks: stacksNeeded,
    paid: false,
    phase: "queued",
    phaseSinceTick: safeTick,
    behindTicks: 0,
    clockTick: safeTick,
  };
  buying.queue.push(order);
  return {
    payment: {
      ok: true,
      paidDollars: actualDollars,
      paidStacks: stacksNeeded,
      rollsBroken: 0,
      changeStacks: 0,
      remainingNonPotDollars: available - actualDollars,
    },
    order,
  };
};

/**
 * A price given back at the night's end (the lead's ruling B1345, 2): the order was paid for and its thing was not
 * yet the player's (no row in `purchaseHistory`). `phase` is where the order stood: "taking_payment" (the price taken
 * on the very tick the night ended), "waiting" (paid, held by the cap), "reaching_under" or "sliding".
 */
export interface GivenBack {
  readonly orderId: string;
  readonly uid: string;
  readonly itemId: ShopItemId;
  readonly stacks: number;
  readonly dollars: number;
  readonly phase: ServePhase;
}

export interface SettlePaymentOutput {
  readonly sounds: ShopSoundHook[];
  readonly events: string[];
  /** The prices given back on this tick, the night's end (B1345, 2). Each order is given back once: it leaves the queue. */
  readonly givenBack?: GivenBack[];
  /** The orders the cap named to go while collecting a price or beginning a reach (src/shop/cap.ts). */
  readonly evictedUids?: string[];
  /** True if the order was paid for on this tick and the cap then let nothing go: it is `waiting`, paid. */
  readonly waits?: boolean;
  /** The order that left on this tick because the game did not take its price (with its `buy.short` in `events`; B1537, 3). */
  readonly short?: { readonly orderId: string; readonly uid: string; readonly itemId: ShopItemId }[];
}

/** Names what the cap says goes before an order: the loose things of those orders leave the list. */
const makeRoomFor = (buying: BuyingState, go: readonly string[], evictedUids: string[]): void => {
  if (go.length === 0) return;
  evictedUids.push(...go);
  buying.looseItems = buying.looseItems.filter((item) => !go.includes(orderUidOfThing(item.uid) ?? item.uid));
};

/**
 * Settles any `taking_payment` order against `game`'s happenings for this tick (`money_spent` /
 * `move_refused` / `nightOver`). Safe to call before `handlePress` on the same tick so that
 * `netAvailableDollars` never double-deducts an order that `game` just took money for, and
 * idempotent if called again inside `stepServeQueue`.
 */
export const settleTakingPayment = (
  buying: BuyingState,
  tick: number,
  gate: ServeGate,
  cap?: ServeCap,
  c: ShowcaseConfig = config,
): SettlePaymentOutput => {
  const safeTick = sanitizeTick(tick, 0);
  const sounds: ShopSoundHook[] = [];
  const events: string[] = [];
  const evictedUids: string[] = [];
  const short: NonNullable<SettlePaymentOutput["short"]> = [];
  let waits = false;

  const takingIdx = buying.queue.findIndex((o) => o.phase === "taking_payment");
  if (takingIdx >= 0) {
    const taking = buying.queue[takingIdx];
    const confirmed = !taking.paid && (gate.gameMoneySpent ?? []).some(
      (h) => h.to === "house" && h.what === taking.itemId && h.stacks === taking.paidStacks,
    );
    // Its reach, as it always began: the cap asked again, room made, `shop.under`.
    const beginReach = (): void => {
      const call = cap ? cap(taking.itemId) : { go: [], waits: false };
      taking.phaseSinceTick = safeTick;
      if (call.waits) {
        taking.phase = "waiting";
        // Its price asked before its room (ServeGate.priceBeforeRoomFor): it has waited since it first did.
        if (typeof taking.roomWaitSinceTick === "number") taking.phaseSinceTick = taking.roomWaitSinceTick;
        waits = true;
      } else {
        makeRoomFor(buying, call.go, evictedUids);
        taking.phase = "reaching_under";
        sounds.push({ id: "shop.under", tick: safeTick, source: "Sal" });
      }
    };
    if (taking.paid) {
      // THE PRICE BEFORE THE REACH (B9264). Paid, and his hand has yet to take the stacks: no reach. It waits by the
      // table's state, never by a count alone: while his body is in a take or a break (no serve in either, B8526,
      // B9278: an empty row is not a free dealer), while any stack of a price is not yet his (B9348: lying, on its
      // way as change, or kept from him in the player's hand with a spent roll; no count ends this wait, and no
      // thing is served with its price not collected), while other money owed him lies free for his hand (for
      // SHOP_WAIT_LIMIT_SECONDS at the most), and then as any order begins: at a gap, the table's step first.
      // Nothing is asked twice; a night that ends here gives the price back below (it is `paid`), once.
      const h = gate.handTakes;
      const since = taking.priceDueSince ?? safeTick;
      const priceLeft = h?.priceOwed === true;
      if (taking.changeDue && (h?.owed || priceLeft)) taking.changeDue = false;
      const comes = h !== undefined && (priceLeft || taking.changeDue === true || (h.owed && safeTick - since < secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, c)));
      const kept = h?.busy === true || comes || gate.tableWaitsOnSal === true || gate.level1TalkActive === true || gate.salDealing === true;
      if (!gate.nightOver && safeTick > since) {
        if (!kept) beginReach();
        else if (gate.collectingPrice && h?.busy && !taking.clearedForPrice && cap) {
          // B9598. A glance away can end before his take does. Only with this price confirmed and
          // his hand actually taking it can we use that opening. No exception for the head here.
          // Name a whole set once, even when pre-press settlement and the shop run on the same tick.
          // If the room changes before the reach, beginReach asks the table afresh as always.
          const call = cap(taking.itemId);
          if (!call.waits && call.go.length > 0) {
            makeRoomFor(buying, call.go, evictedUids);
            taking.clearedForPrice = true;
          }
        }
      }
    } else if (confirmed && gate.nightOver) {
      // The price was taken on the very tick the night ended. It is checked before the night's end, so that it is
      // never forfeited: the order is paid, no reach begins, and it is given back below with the others (B1345, 2).
      taking.paid = true;
    } else if (confirmed) {
      // Game took the stacks (`kit/13-SHOP.md:37`): now Sal reaches under.
      // What goes to make room is named at collection or reach, not when the money was asked for: a spend
      // `game` refuses sends nothing away. The cap was asked before the money was (stepServeQueue) and is asked
      // again here; if on this tick it lets nothing go (the head turned back as the money was taken), the order
      // is `waiting`, paid, Sal in his rest, and its reach begins when room is made.
      taking.paid = true;
      const h = gate.handTakes;
      if (h) {
        // A table is there (B9353): no reach on the tick of the debit, room for the price or none. The table writes
        // the price's row on the next tick and the wait above reads it (`priceOwed`): the reach begins when no
        // stack of a price is left to take, never before. With no table at all (a bench with no `handTakes`) there
        // is no price to take and the reach begins here, as it did.
        taking.priceDueSince = safeTick;
        if (h.rollBroken) taking.changeDue = true;
      } else beginReach();
    } else if (gate.nightOver) {
      // Night ended before `game` could take the stacks (`src/game/system.ts:119`):
      // dropped below with all other unpaid orders without raising `buy.short`.
    } else if (gate.gameSpendRefused) {
      // Game refused the spend (`src/game/game.ts:1114`): drop order and answer with `buy.short` (`kit/13-SHOP.md:38`).
      buying.queue.splice(takingIdx, 1);
      events.push("buy.short");
      short.push({ orderId: taking.orderId, uid: taking.uid, itemId: taking.itemId });
    } else if (safeTick > taking.phaseSinceTick) {
      // Spend was neither confirmed nor explicitly refused on the tick `game` stepped: never serve unpaid.
      buying.queue.splice(takingIdx, 1);
      events.push("buy.short");
      short.push({ orderId: taking.orderId, uid: taking.uid, itemId: taking.itemId });
    }
  }

  const givenBack: GivenBack[] = [];
  if (gate.nightOver) {
    // THE NIGHT'S END (B1345, 2). An order not paid for (`queued`, `waiting`, or `taking_payment` with the stacks
    // not taken: `src/game/system.ts:119`) is dropped, nothing served or delivered for free. An order paid for whose
    // thing is not yet the player's (no row in `purchaseHistory`: its price just taken, or held by the cap, or in
    // the reach, or in the slide) is not served after the night: its price is given back, once, and it leaves the
    // queue, so no serve is left. A thing in its slide was made by the table on the slide's first tick
    // (src/scenes/table/bought.ts): its order is named to go, and the table takes the thing away.
    buying.queue = buying.queue.filter((o) => {
      if (o.phase === "delivered") return true;
      if (o.paid) {
        givenBack.push({ orderId: o.orderId, uid: o.uid, itemId: o.itemId, stacks: o.paidStacks, dollars: o.paidDollars, phase: o.phase });
        if (o.phase === "sliding") evictedUids.push(o.uid);
      }
      return false;
    });
  }

  return {
    sounds,
    events,
    ...(evictedUids.length > 0 || waits ? { evictedUids, waits } : {}),
    ...(givenBack.length > 0 ? { givenBack } : {}),
    ...(short.length > 0 ? { short } : {}),
  };
};

/**
 * Advances Sal's serve queue by one tick.
 * - Never starts serving while level-1 talk is active or while Sal is dealing.
 * - Before the reach, asks the cap (`cap`): while no order may go to make room the order is `waiting`, unpaid.
 * - When Sal starts reaching (`queued` or `waiting` -> `reaching_under`), takes the price from the player's pile
 *   and emits a `ShopSpend` for `game.ts:1112` (`kit/13-SHOP.md:37,39-40`).
 * - Emits `shop.under` when Sal reaches under the table, and `shop.slide` when he slides it across.
 * - On delivery, spawns loose item(s), enforces `shop.maxLooseOfAKind` (out-of-view only), and
 *   raises `buy.<id>` (first time tonight) or `buy.again` (repeat purchase tonight).
 */
export const stepServeQueue = (
  buying: BuyingState,
  tick: number,
  gate: ServeGate,
  c: ShowcaseConfig = config,
  wallet?: PlayerWallet,
  cap?: ServeCap,
): ServeStepOutput => {
  const safeTick = sanitizeTick(tick, 0);
  let waits = false;
  if (wallet) {
    wallet.looseStacks = sanitizeWalletCount(wallet.looseStacks, 0);
    wallet.rolls = sanitizeWalletCount(wallet.rolls, 0);
    wallet.potDollars = sanitizeNonNegFinite(wallet.potDollars, 0);
  }
  const settled = settleTakingPayment(buying, safeTick, gate, cap, c);
  const sounds: ShopSoundHook[] = [...settled.sounds];
  const events: string[] = [...settled.events];
  // The orders that leave for want of dollars on this tick (B1537, 3): each has its `buy.short` in `events`.
  const short: NonNullable<ServeStepOutput["short"]> = [...(settled.short ?? [])];
  const spends: ShopSpend[] = [];
  const delivered: ServeStepOutput["delivered"] = [];
  const evictedUids: string[] = [...(settled.evictedUids ?? [])];
  if (settled.waits) waits = true;

  const reachTicks = secondsToTicks(c.shop.reachUnderSeconds, c);
  const slideTicks = secondsToTicks(c.shop.slideAcrossSeconds, c);
  const limitTicks = secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, c);
  // The guard's clock (B993, 3): an order not yet begun that stands behind an earlier order still in the queue, or
  // behind a take-off that runs for another order, does not age on this tick. Asked before anything begins or
  // leaves on this tick, so an order is first in line from the tick after the one before it left or was delivered.
  // Nor does it age on a tick Sal is kept from it (B1650, 4): a level-1 line is being said or he deals, the two
  // things on which no serve begins. The guard does not take an order off the player for ticks Sal could not come.
  // HIS HAND HOME FIRST (the lead's B9375; MEASURED in the table's 5c, night.first seed 1987: the third price was
  // asked 2 ticks after the second thing lay, his body still in that "serve" coming home; his "break a roll" was
  // dropped and the roll and its change went with no hand's steps). No order is in hand and his body is still in a
  // "serve": no order is asked and none begun until it is out of it. By his body's state alone, no count: the
  // order stays in the queue, unpaid, and its guard's clock stands (above: he is kept from it).
  const handNotHome = typeof gate.salServes === "string" && !buying.queue.some((o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding");
  const salKept = gate.level1TalkActive === true || gate.salDealing === true || gate.salTakesMoney === true || gate.tableWaitsOnSal === true || handNotHome;
  const bet = gate.playerBetDollars ?? 0;
  let earlier = false;
  for (const o of buying.queue) {
    if (o.phase === "delivered") continue;
    // A confirmed price is not free time for clearing the table. If the head turns back during
    // collection, beginReach can return THIS order to waiting. Don't charge the whole take (and any
    // break for change) to the room guard when it does. The unpaid request tick still counts.
    const collecting = o.phase === "taking_payment" && o.paid && o.priceDueSince !== undefined;
    // Spending at cards takes priority. Only a real bet that crossed the price while
    // this order waited for space can end that wait early, not a predicted bet or ante.
    if (!earlier && !o.paid && o.phase === "waiting" && wallet && bet > 0) {
      const now = nonPotDollars(wallet, c);
      if (now < o.paidDollars && now + bet >= o.paidDollars) o.betLeftShort = true;
    }
    if (o.phase === "queued" || o.phase === "waiting" || collecting) {
      const behind = collecting || earlier || salKept || (gate.takeOffRuns === true && typeof gate.takeOffFor === "string" && gate.takeOffFor !== o.orderId);
      if (behind) o.behindTicks += Math.max(0, safeTick - o.clockTick);
      o.clockTick = Math.max(o.clockTick, safeTick);
    }
    earlier = true;
  }
  const pastLimit = (o: PendingServe): boolean => guardClockTicks(o, safeTick) >= limitTicks;
  const full: NonNullable<ServeStepOutput["full"]> = [];

  // Find active serve in progress, if any.
  let active = buying.queue.find(
    (o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding",
  );

  // Start the next queued serve only at a level-1 talk gap, never while dealing, and never after night over: at
  // the night's end no order is left to begin (settleTakingPayment: the unpaid are dropped, the paid given back).
  // Nor while his hand takes a thing off the table (B930, 2): one thing at a time.
  // Nor while his hand is at money owed him, or a price owed him lies free and untaken (B8470): one price taken
  // before the next thing is sold, so no thing is served with his body elsewhere and no take follows a take.
  // Nor while the table waits on him (B8470): the table's step comes before the next thing sold.
  if (!active && !handNotHome && !gate.takeOffRuns && !gate.salTakesMoney && !gate.tableWaitsOnSal && !gate.level1TalkActive && !gate.salDealing && !gate.nightOver) {
    while (true) {
      const nextIdx = buying.queue.findIndex((o) => o.phase === "queued" || o.phase === "waiting");
      if (nextIdx < 0) break;
      const next = buying.queue[nextIdx];
      if (next.betLeftShort && !next.paid && wallet) {
        delete next.betLeftShort;
        if (nonPotDollars(wallet, c) < next.paidDollars) {
          buying.queue.splice(nextIdx, 1);
          events.push("buy.short");
          short.push({ orderId: next.orderId, uid: next.uid, itemId: next.itemId });
          continue;
        }
      }
      // The cap (B813; B851, 1), asked before the money and before the reach: while no order may go to make
      // room, this order waits: unpaid, no serve, Sal in his rest. No later order passes it. What goes is named
      // only after confirmation: an order he cannot pay for when its wait ends is dropped as
      // any such order is (`buy.short`), and sends nothing away (B870, 2).
      // The guard (B907, 2a): an order paid for and held past the limit comes with the head where it is.
      const call = cap ? cap(next.itemId, next.paid && next.phase === "waiting" && pastLimit(next)) : { go: [], waits: false };
      if (call.waits) {
        if (!next.paid && pastLimit(next)) {
          // The guard: not paid for, no room, the limit past. It leaves; nothing is taken; the next is asked.
          buying.queue.splice(nextIdx, 1);
          full.push({ orderId: next.orderId, uid: next.uid, itemId: next.itemId });
          continue;
        }
        if (!next.paid && typeof gate.priceBeforeRoomFor === "string" && gate.priceBeforeRoomFor === next.orderId) {
          // The price before the room (B8838): asked now, once; the room is made after, for an order paid for.
          if (wallet && nonPotDollars(wallet, c) < next.paidDollars) {
            buying.queue.splice(nextIdx, 1);
            events.push("buy.short");
            short.push({ orderId: next.orderId, uid: next.uid, itemId: next.itemId });
            continue;
          }
          if (gate.deferSpendToGame) {
            spends.push({ stacks: next.paidStacks, to: "house", what: next.itemId });
            // It has waited for room since `phaseSinceTick`: kept, so that paid it is not made to wait anew.
            next.roomWaitSinceTick = next.phaseSinceTick;
            next.phase = "taking_payment";
            next.phaseSinceTick = safeTick;
            active = next;
            break;
          }
          if (wallet && !takePayment(wallet, next.paidDollars, c).ok) {
            buying.queue.splice(nextIdx, 1);
            events.push("buy.short");
            short.push({ orderId: next.orderId, uid: next.uid, itemId: next.itemId });
            continue;
          }
          next.paid = true;
          spends.push({ stacks: next.paidStacks, to: "house", what: next.itemId });
        }
        waits = true;
        if (next.phase !== "waiting") {
          next.phase = "waiting";
          next.phaseSinceTick = safeTick;
        }
        break;
      }
      const makeRoom = (): void => makeRoomFor(buying, call.go, evictedUids);
      if (!next.paid) {
        if (gate.deferSpendToGame) {
          if (wallet && nonPotDollars(wallet, c) < next.paidDollars) {
            // Too little non-pot money when Sal comes to serve: drop and answer with `buy.short` (`kit/13-SHOP.md:38`).
            buying.queue.splice(nextIdx, 1);
            events.push("buy.short");
            short.push({ orderId: next.orderId, uid: next.uid, itemId: next.itemId });
            continue;
          }
          spends.push({ stacks: next.paidStacks, to: "house", what: next.itemId });
          next.phase = "taking_payment";
          next.phaseSinceTick = safeTick;
          active = next;
          break;
        }
        if (wallet) {
          const paid = takePayment(wallet, next.paidDollars, c);
          if (!paid.ok) {
            // Too little non-pot money when Sal comes to serve: drop and answer with `buy.short` (`kit/13-SHOP.md:38`).
            buying.queue.splice(nextIdx, 1);
            events.push("buy.short");
            short.push({ orderId: next.orderId, uid: next.uid, itemId: next.itemId });
            continue;
          }
        }
        next.paid = true;
        spends.push({ stacks: next.paidStacks, to: "house", what: next.itemId });
      }
      makeRoom();
      next.phase = "reaching_under";
      next.phaseSinceTick = safeTick;
      sounds.push({ id: "shop.under", tick: safeTick, source: "Sal" });
      active = next;
      break;
    }
  }

  // The guard on every tick, whatever Sal is doing (a line spoken, a deal, a serve under way): an order not paid
  // for, past the limit, for which the cap has no room on this tick, leaves the queue. An order past the limit
  // that the cap has room for is not held by the table but by Sal's turn, and stays. (Its clock stands while a
  // line is said or he deals, B1650, 4: no order comes to the limit on such a tick.)
  if (cap && !gate.nightOver) {
    for (let i = 0; i < buying.queue.length; ) {
      const o = buying.queue[i];
      if (!o.paid && (o.phase === "queued" || o.phase === "waiting") && pastLimit(o) && cap(o.itemId).waits) {
        buying.queue.splice(i, 1);
        full.push({ orderId: o.orderId, uid: o.uid, itemId: o.itemId });
        continue;
      }
      i++;
    }
  }

  if (active) {
    const reached = safeTick - active.phaseSinceTick;
    const handAway = gate.salServes !== undefined && gate.salServes !== active.uid;
    if (active.phase === "reaching_under" && handAway && reached > SERVE_HAND_COMES_TICKS) {
      // His hand is not at this order (B9290): the reach's clock does not count this tick, and stays at least a
      // re-grip from its end, so that the slide begins with his hand back under the table. The order is paid and
      // stays the one in hand; the night's end gives its price back as it does for any reach.
      active.phaseSinceTick = safeTick - Math.max(0, Math.min(reached - 1, reachTicks - SERVE_REGRIP_TICKS - 1));
    } else if (active.phase === "reaching_under" && reached >= reachTicks && typeof gate.gameStepDueInTicks === "number" && gate.gameStepDueInTicks <= slideTicks && (active.stepHeldTicks ?? 0) < SERVE_STEP_HOLD_MOST_TICKS) {
      // A step of the game's is dated before the slide could end: the thing waits under the table, one tick from
      // the reach's end, his hand on it. Counted, so that step after step holds no order for good.
      active.phaseSinceTick = safeTick - (reachTicks - 1);
      active.stepHeldTicks = (active.stepHeldTicks ?? 0) + 1;
    } else if (active.phase === "reaching_under" && reached >= reachTicks) {
      // The reach runs its own length: the cap was asked before it began (B851, 1).
      active.phase = "sliding";
      active.phaseSinceTick = safeTick;
      sounds.push({ id: "shop.slide", tick: safeTick, source: "Sal" });
    } else if (active.phase === "sliding" && safeTick - active.phaseSinceTick >= slideTicks) {
      active.phase = "delivered";
      active.phaseSinceTick = safeTick;

      const countToSpawn = active.itemId === "darts" ? c.shop.dartsPerBuy : 1;
      const spawnedUids: string[] = [];
      const ids = thingIdsOfOrder(active.uid, countToSpawn);
      for (let i = 0; i < countToSpawn; i++) {
        const uid = ids[i];
        buying.nextItemSeq++;
        buying.looseItems.push({
          uid,
          itemId: active.itemId,
          spawnedAtTick: safeTick,
          inView: true,
          onTable: true,
          confiscatedByVince: false,
          broken: false,
          flags: {},
        });
        spawnedUids.push(uid);
      }

      const deliveredEvicted = enforceMaxLooseOfAKind(
        buying.looseItems,
        active.itemId,
        c.shop.maxLooseOfAKind,
      );

      const firstTime = !buying.boughtThisNight.has(active.itemId);
      buying.boughtThisNight.add(active.itemId);
      buying.purchaseHistory.push({
        itemId: active.itemId,
        tick: safeTick,
        priceDollars: active.paidDollars,
        uid: active.uid,
      });

      events.push(firstTime ? `buy.${active.itemId}` : "buy.again");
      delivered.push({
        orderId: active.orderId,
        itemId: active.itemId,
        spawnedUids,
        evictedUids: deliveredEvicted,
      });
    }
  }

  // Also evict any out-of-view items whose kind is currently above shop.maxLooseOfAKind (kit/13-SHOP.md:41).
  const seenKinds = new Set<ShopItemId>();
  for (const item of buying.looseItems) seenKinds.add(item.itemId);
  for (const kind of seenKinds) {
    const more = enforceMaxLooseOfAKind(buying.looseItems, kind, c.shop.maxLooseOfAKind);
    if (more.length > 0) evictedUids.push(...more);
  }

  // Prune delivered orders from the active queue.
  buying.queue = buying.queue.filter((o) => o.phase !== "delivered");

  const out: ServeStepOutput = waits ? { sounds, events, spends, delivered, evictedUids, waits } : { sounds, events, spends, delivered, evictedUids };
  const withFull: ServeStepOutput = full.length > 0 ? { ...out, full } : out;
  const withShort: ServeStepOutput = short.length > 0 ? { ...withFull, short } : withFull;
  return settled.givenBack ? { ...withShort, givenBack: settled.givenBack } : withShort;
};

/**
 * How far from the middle of the head's view a bought thing still counts as in view, in degrees. The rule of
 * kit/13-SHOP.md, section 4 sends away only a thing the player is not looking at, so the angle is wide: wider
 * than half the headset's view across. A starting number.
 */
export const IN_VIEW_WITHIN_DEGREES = 62;

/** True when a point of the room is inside the head's view (IN_VIEW_WITHIN_DEGREES of straight ahead). */
export const headSees = (head: { p: readonly number[]; q: readonly number[] } | null | undefined, at: readonly number[]): boolean => {
  if (!head || !Array.isArray(head.p) || !Array.isArray(head.q) || !Array.isArray(at)) return true;
  const [x, y, z, w] = head.q as number[];
  // Straight ahead is -z turned by the head's turn.
  const f = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const far = Math.hypot(d[0], d[1], d[2]);
  const len = Math.hypot(f[0], f[1], f[2]);
  if (!Number.isFinite(far) || !Number.isFinite(len) || far < 1e-6 || len < 1e-6) return true;
  return (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / (far * len) >= Math.cos((IN_VIEW_WITHIN_DEGREES * Math.PI) / 180);
};

/** A thing of world.things as the rule below reads it (the table's own Thing fits). */
export interface MadeLooseThing {
  id: string;
  kind: string;
  where: string;
  heldBy: string | null;
  asleep?: boolean;
  p: readonly number[];
  data?: Record<string, unknown>;
}

/**
 * THE RULE OF shop.maxLooseOfAKind FOR WHAT A USE MADE (kit/13-SHOP.md, section 4: "At most `shop.maxLooseOfAKind` of
 * one kind of thing is loose in the room; past that the oldest one that is out of view is gone"; the lead's B11031,
 * Dec 17, 2026: two rolls cracked left 18 loose quarters for 9). The loose quarters of a cracked roll are no order's
 * things (the roll's order leaves `looseItems` at the crack), so `enforceMaxLooseOfAKind` never counted them.
 * LOOSE here: a thing of `kind` made out of a bought one (`data.made`, the table's mark) that lies AT REST on the
 * table or the floor: in no hand, on no man, not in the air, not on a path, asleep, and not one of a handful or a
 * throw the hands still name (`data.quarterWith`, `data.quarterThrow`: the hands' builder's marks). One that is held,
 * thrown and still moving, or on a man is neither counted nor sent away. While more than `maxLoose` are loose, the
 * ones past it are named, oldest first: the lower row of `made` (made.<n>), then the earlier in the table's list, so
 * with all else equal the newest stay. ONLY ones the head does not see (`headSees`; with no head every one is seen):
 * with too few unseen, fewer are named and the rest wait. Pure: nothing is written; the same world gives the same ids.
 */
const NONE_TO_RETIRE: readonly string[] = Object.freeze([]);
/** A thing of `kind` a use made that lies loose at rest (the rule below). */
const isMadeLoose = (t: MadeLooseThing | null | undefined, kind: string): t is MadeLooseThing & { data: { made: string } } =>
  Boolean(t) && t!.kind === kind && typeof t!.id === "string" && typeof t!.data?.made === "string" &&
  (t!.where === "table" || t!.where === "floor") && t!.heldBy === null && t!.asleep === true && t!.data.path !== true &&
  typeof t!.data.quarterWith !== "string" && typeof t!.data.quarterThrow !== "string";
export const madeToRetire = (
  things: readonly MadeLooseThing[] | null | undefined,
  head: { p: readonly number[]; q: readonly number[] } | null | undefined,
  kind: string,
  maxLoose: number = config.shop.maxLooseOfAKind,
): readonly string[] => {
  if (!Array.isArray(things) || !Number.isFinite(maxLoose)) return NONE_TO_RETIRE;
  const cap = Math.max(1, Math.floor(maxLoose));
  // Counted first, with nothing made: on nearly every tick there is none past the cap.
  let loose = 0;
  for (let i = 0; i < things.length; i++) if (isMadeLoose(things[i], kind)) loose++;
  const excess = loose - cap;
  if (excess <= 0) return NONE_TO_RETIRE;
  const unseen: { id: string; row: number; at: number }[] = [];
  for (let i = 0; i < things.length; i++) {
    const t = things[i];
    if (!isMadeLoose(t, kind) || headSees(head, t.p)) continue;
    const n = /^made\.(\d+)$/.exec(t.data.made);
    unseen.push({ id: t.id, row: n ? Number(n[1]) : Number.MAX_SAFE_INTEGER, at: i });
  }
  if (unseen.length === 0) return NONE_TO_RETIRE;
  unseen.sort((a, b) => a.row - b.row || a.at - b.at);
  return unseen.slice(0, excess).map((u) => u.id);
};

/**
 * Reads where tonight's bought things are from the world (the lead's ruling B357: the things are the table's, in
 * world.things, each under the id its order gave it; the head is world.hands.head). A thing the table has put
 * `away` has left the room and is no longer counted. A bought thing that is not in world.things keeps what it had.
 */
export const readLooseFromWorld = (
  buying: BuyingState,
  things: readonly { id: string; p: readonly number[]; where: string }[] | null | undefined,
  head: { p: readonly number[]; q: readonly number[] } | null | undefined,
): void => {
  if (!Array.isArray(things) || things.length === 0 || buying.looseItems.length === 0) return;
  const byId = new Map<string, { id: string; p: readonly number[]; where: string }>();
  for (const t of things) if (t && typeof t.id === "string" && orderUidOfThing(t.id) !== null) byId.set(t.id, t);
  if (byId.size === 0) return;
  buying.looseItems = buying.looseItems.filter((item) => {
    const t = byId.get(item.uid);
    if (!t) return true;
    // Away because Vince has it (src/shop/vincekeeps.ts) is not gone: it is the player's again when the hand is over.
    if (t.where === "away") return item.confiscatedByVince === true;
    item.inView = headSees(head, t.p);
    item.onTable = t.where === "table";
    return true;
  });
};
