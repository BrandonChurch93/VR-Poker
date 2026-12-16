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
  /**
   * The tick the game took this order's price while the price goes first (`ServeGate.priceFirst`): on that tick
   * the stacks are the house's and still lie before the player, and the table has not yet read the spend (it
   * steps before the game in a tick: SYSTEM_ORDER). Not set: the reach began with the payment.
   */
  paidAtTick?: number;
  /** Its price was asked ahead of its turn, with the price of the order before it (the walk shared, ServeGate.priceRoomStacks). */
  paidAhead?: boolean;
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
  /**
   * The dollars of an ante Sal has called and the player has not yet put in (the game's step in wait is an
   * ante): the game's money already, though it still lies before him. 0 or absent: none. The take-off counts
   * them out of the dollars that cover an order's price, so no thing is taken off for an order the ante then
   * leaves short (MEASURED Dec 16, 2026, seed 9 of tests/shop.takeoff-table: 40 dollars, a camera at 40, the
   * ante called 588 ticks before the naming; two things went by Sal's hand and the order left for want of dollars).
   */
  readonly anteOwedDollars?: number;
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
   * THE KIT'S ORDER (kit/13-SHOP.md, section 4: "Buy takes the price from the player's money on the table, in
   * stacks. Sal reaches over and takes them, breaks a roll and gives change when he has to, reaches under his side
   * of the table ... and slides the thing across the felt"; the lead's B8777, Dec 16, 2026). True where the price
   * is shown on the felt and taken by his hand (the live night: src/scenes/table/owed.ts): an order the game has
   * taken the price of stands `waiting`, paid, with no serve, until his hand has the whole price (every column
   * of it: `salTakesMoney` is false again), and then its reach begins. BEFORE (MEASURED on first table's
   * ceefeb712e, seed 1987, an extinguisher: spent on tick 6144, served 6147 to 6375, his take begun on 6379, the
   * price touched on 6500 and 6800): the thing was across the felt before he took a dollar for it.
   */
  readonly priceFirst?: boolean;
  /**
   * THE WALK SHARED (the lead's B8813, B8838, B8848: "sharing the walk to and back with the adjacent paid order",
   * "make service one walk"). The stacks of a NEW house price that the dealer's coming touch could still take with
   * the price that lies (the table's own count, src/scenes/table/owed.ts priceRoomOf: one column, 0 once his take
   * is on its way or a fine waits). While it is at or over the next queued order's stacks, and the order before it
   * is paid for and waits for his hand, that next order's price is asked too (stepServeQueue): one touch takes
   * both, and the two things are handed over one after the other with no walk for money between them.
   * 0 or absent: no order is paid for ahead of its turn.
   */
  readonly priceRoomStacks?: number;
}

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
/**
 * `ahead`: the items of orders paid for and not yet handed over that come before this one (the shared walk, below):
 * the cap counts their things as standing already, each as an order by the floor that may not go.
 */
export type ServeCap = (itemId: ShopItemId, headHoldsNothing?: boolean, ahead?: readonly ShopItemId[]) => { readonly go: readonly string[]; readonly waits: boolean; readonly floor?: boolean };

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
  /** The orders the cap named to go as a paid-for order's reach began (src/shop/cap.ts). */
  readonly evictedUids?: string[];
  /** True if the order was paid for on this tick and the cap then let nothing go: it is `waiting`, paid. */
  readonly waits?: boolean;
  /** The order that left on this tick because the game did not take its price (with its `buy.short` in `events`; B1537, 3). */
  readonly short?: { readonly orderId: string; readonly uid: string; readonly itemId: ShopItemId }[];
}

/** Names what the cap says goes before an order, on the tick its reach begins: the loose things of those orders leave the list. */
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
    const confirmed = (gate.gameMoneySpent ?? []).some(
      (h) => h.to === "house" && h.what === taking.itemId && h.stacks === taking.paidStacks,
    );
    if (confirmed && gate.nightOver) {
      // The price was taken on the very tick the night ended. It is checked before the night's end, so that it is
      // never forfeited: the order is paid, no reach begins, and it is given back below with the others (B1345, 2).
      taking.paid = true;
    } else if (confirmed && gate.priceFirst === true) {
      // The game took the stacks and they lie before the player, the house's: his hand takes them first
      // (`kit/13-SHOP.md:37`). The order is `waiting`, paid, with no serve (so his body is free for the take: the
      // men begin no take under a serve); its reach begins in stepServeQueue, as any paid order's that waits, on
      // the first tick after this one on which nothing keeps him. The night's end before that gives the price
      // back, once (below).
      // What goes to make room goes NOW, on the tick the price is taken, as it did when the reach began on this
      // tick: the cap let it go unseen on this tick, and the thing is paid for. The cap is asked again as the
      // reach begins and then finds its room. (MEASURED Dec 16, 2026 without this, a press every 300 ticks, seed
      // 1: the ball paid for on tick 5534, its price in his hand by 5836, and the cap, asked only at the reach
      // with the head back at the table, held it until 6362.) If the cap lets nothing go on this tick (the head
      // turned back as the money was taken) the paid order waits for room, as before.
      taking.paid = true;
      taking.phase = "waiting";
      taking.phaseSinceTick = safeTick;
      taking.paidAtTick = safeTick;
      const call = cap ? cap(taking.itemId) : { go: [], waits: false };
      if (call.waits) waits = true;
      else makeRoomFor(buying, call.go, evictedUids);
    } else if (confirmed) {
      // Game took the stacks (`kit/13-SHOP.md:37`): now Sal reaches under.
      // What goes to make room is named now, as the reach begins, and not when the money was asked for: a spend
      // `game` refuses sends nothing away. The cap was asked before the money was (stepServeQueue) and is asked
      // again here; if on this tick it lets nothing go (the head turned back as the money was taken), the order
      // is `waiting`, paid, Sal in his rest, and its reach begins when room is made.
      taking.paid = true;
      const call = cap ? cap(taking.itemId) : { go: [], waits: false };
      taking.phaseSinceTick = safeTick;
      if (call.waits) {
        taking.phase = "waiting";
        waits = true;
      } else {
        makeRoomFor(buying, call.go, evictedUids);
        taking.phase = "reaching_under";
        sounds.push({ id: "shop.under", tick: safeTick, source: "Sal" });
      }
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
  const settled = settleTakingPayment(buying, safeTick, gate, cap);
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
  const salKept = gate.level1TalkActive === true || gate.salDealing === true || gate.salTakesMoney === true || gate.tableWaitsOnSal === true;
  let earlier = false;
  for (const o of buying.queue) {
    if (o.phase === "delivered") continue;
    if (o.phase === "queued" || o.phase === "waiting") {
      const behind = earlier || salKept || (gate.takeOffRuns === true && typeof gate.takeOffFor === "string" && gate.takeOffFor !== o.orderId);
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
  if (!active && !gate.takeOffRuns && !gate.salTakesMoney && !gate.tableWaitsOnSal && !gate.level1TalkActive && !gate.salDealing && !gate.nightOver) {
    while (true) {
      const nextIdx = buying.queue.findIndex((o) => o.phase === "queued" || o.phase === "waiting");
      if (nextIdx < 0) break;
      const next = buying.queue[nextIdx];
      // Paid for on this very tick, the price first (ServeGate.priceFirst): the table has not read the game's
      // spend yet, so `salTakesMoney` cannot say it. No reach on this tick, and no later order passes it.
      if (next.paid && next.paidAtTick === safeTick) break;
      // The cap (B813; B851, 1), asked before the money and before the reach: while no order may go to make
      // room, this order waits: unpaid, no serve, Sal in his rest. No later order passes it. What goes is named
      // on the tick the reach begins, not before: an order he cannot pay for when its wait ends is dropped as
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

  // THE WALK SHARED (ServeGate.priceRoomStacks). The orders first in line are paid for and wait for his hand, their
  // prices lying; the order right behind them is not paid for. Its price is asked now, ahead of its turn, when:
  // his coming touch can still take its stacks with theirs (the table's count); no line of level 1 is said, he
  // does not deal, no thing is being taken off; the player's dollars, less an ante called and not put in, cover
  // it; and the room holds its things with theirs and nothing has to go for it. Any of these not so: it waits its
  // turn as before, nothing lost. One order a tick (the game takes one spend and answers on the next tick).
  // BEFORE (MEASURED Dec 16, 2026, night.later seed 2, a press every 300 ticks, the price first): each order its
  // own take of 300 ticks and its own serve of 228; of the first 3,000 ticks 1,117 in a take, 684 in a serve; the
  // tenth order handed over 6,453 ticks after its press.
  if (
    !active &&
    gate.priceFirst === true &&
    gate.deferSpendToGame === true &&
    (gate.priceRoomStacks ?? 0) > 0 &&
    !gate.nightOver &&
    !gate.takeOffRuns &&
    !gate.level1TalkActive &&
    !gate.salDealing
  ) {
    const firstIdx = buying.queue.findIndex((o) => o.phase === "queued" || o.phase === "waiting");
    let idx = firstIdx;
    const ahead: ShopItemId[] = [];
    while (idx >= 0 && idx < buying.queue.length && buying.queue[idx].paid && buying.queue[idx].phase === "waiting") ahead.push(buying.queue[idx++].itemId);
    const next = idx >= 0 ? buying.queue[idx] : undefined;
    if (
      next &&
      ahead.length > 0 &&
      !next.paid &&
      next.phase === "queued" &&
      next.paidStacks <= (gate.priceRoomStacks ?? 0) &&
      wallet !== undefined &&
      nonPotDollars(wallet, c) - Math.max(0, gate.anteOwedDollars ?? 0) >= next.paidDollars
    ) {
      const call = cap ? cap(next.itemId, false, ahead) : { go: [], waits: false };
      if (!call.waits && call.go.length === 0) {
        spends.push({ stacks: next.paidStacks, to: "house", what: next.itemId });
        next.phase = "taking_payment";
        next.phaseSinceTick = safeTick;
        next.paidAhead = true;
        active = next;
      }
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
    if (active.phase === "reaching_under" && safeTick - active.phaseSinceTick >= reachTicks) {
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
