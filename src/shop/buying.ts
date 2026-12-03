// Buying flow, roll-breaking/change, Sal serve queue, and maxLooseOfAKind tracking (kit/13-SHOP.md, section 4).
import { config, type ShowcaseConfig } from "../core/config";
import { getShopItem, priceInStacks, secondsToTicks, type ShopItemId, type ShopSoundHook } from "./catalog";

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
  readonly ranOut: boolean;
}

export interface PaymentFailure {
  readonly ok: false;
  readonly reason: "insufficient_funds" | "invalid_amount";
  readonly remainingNonPotDollars: number;
}

export type PaymentResult = PaymentSuccess | PaymentFailure;

export type ServePhase = "queued" | "reaching_under" | "sliding" | "delivered";

export interface PendingServe {
  readonly orderId: string;
  readonly itemId: ShopItemId;
  readonly orderedAtTick: number;
  readonly paidDollars: number;
  readonly paidStacks: number;
  phase: ServePhase;
  phaseSinceTick: number;
}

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
  purchaseHistory: { itemId: ShopItemId; tick: number; priceDollars: number }[];
  nextOrderSeq: number;
  nextItemSeq: number;
}

export interface ServeGate {
  /** True while level-1 game talk is actively speaking. Sal waits for a gap. */
  readonly level1TalkActive: boolean;
  /** True while Sal is actively dealing cards. Sal never serves while dealing. */
  readonly salDealing: boolean;
}

export interface ServeStepOutput {
  readonly sounds: ShopSoundHook[];
  readonly events: string[];
  readonly delivered: {
    readonly orderId: string;
    readonly itemId: ShopItemId;
    readonly spawnedUids: string[];
    readonly evictedUids: string[];
  }[];
}

export const REACH_UNDER_SECONDS = 0.6;
export const SLIDE_ACROSS_SECONDS = 0.7;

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
  Math.max(0, wallet.looseStacks) * c.game.stackValue + Math.max(0, wallet.rolls) * c.game.rollValue;

export const nonPotStacks = (wallet: Readonly<PlayerWallet>, c: ShowcaseConfig = config): number =>
  Math.max(0, wallet.looseStacks) + Math.max(0, wallet.rolls) * rollStacksValue(c);

/**
 * Takes `priceDollars` from the player's non-pot money stacks, breaking rolls and returning
 * change in loose stacks when needed. Never touches `wallet.potDollars`.
 */
export const takePayment = (
  wallet: PlayerWallet,
  priceDollars: number,
  c: ShowcaseConfig = config,
): PaymentResult => {
  const available = nonPotDollars(wallet, c);
  if (!Number.isFinite(priceDollars) || priceDollars <= 0) {
    return { ok: false, reason: "invalid_amount", remainingNonPotDollars: available };
  }
  const stackVal = c.game.stackValue;
  const stacksNeeded = Math.ceil(priceDollars / stackVal);
  const actualDollars = stacksNeeded * stackVal;

  if (available < actualDollars) {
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
    ranOut: remaining === 0,
  };
};

/**
 * Enforces `shop.maxLooseOfAKind`: while more than `maxLoose` items of `itemId` are loose in the
 * room, removes the oldest one that is out of view (falling back to the oldest overall if all are in view).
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
    // Prefer oldest out-of-view item (kit/13-SHOP.md, section 4).
    const outOfView = ofKind.filter((item) => !item.inView);
    const victim = (outOfView.length > 0 ? outOfView : ofKind).reduce((oldest, cur) =>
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

/**
 * Purchases an item: takes payment from non-pot money and enqueues Sal's serve.
 * Buying is allowed at any time and never skips the player's turn.
 */
export const placePurchaseOrder = (
  buying: BuyingState,
  wallet: PlayerWallet,
  itemId: ShopItemId,
  tick: number,
  c: ShowcaseConfig = config,
): { readonly payment: PaymentResult; readonly order: PendingServe | null } => {
  const item = getShopItem(itemId, c);
  const payment = takePayment(wallet, item.price, c);
  if (!payment.ok) {
    return { payment, order: null };
  }
  const order: PendingServe = {
    orderId: `order_${buying.nextOrderSeq++}`,
    itemId: item.id,
    orderedAtTick: tick,
    paidDollars: payment.paidDollars,
    paidStacks: priceInStacks(item.id, c),
    phase: "queued",
    phaseSinceTick: tick,
  };
  buying.queue.push(order);
  return { payment, order };
};

/**
 * Advances Sal's serve queue by one tick.
 * - Never starts serving while level-1 talk is active or while Sal is dealing.
 * - Emits `shop.under` when Sal reaches under the table, and `shop.slide` when he slides it across.
 * - On delivery, spawns loose item(s), enforces `shop.maxLooseOfAKind`, and raises `buy.<id>` (first
 *   time tonight) or `buy.again` (repeat purchase tonight).
 */
export const stepServeQueue = (
  buying: BuyingState,
  tick: number,
  gate: ServeGate,
  c: ShowcaseConfig = config,
): ServeStepOutput => {
  const sounds: ShopSoundHook[] = [];
  const events: string[] = [];
  const delivered: ServeStepOutput["delivered"] = [];

  const reachTicks = secondsToTicks(REACH_UNDER_SECONDS, c);
  const slideTicks = secondsToTicks(SLIDE_ACROSS_SECONDS, c);

  // Find active serve in progress, if any.
  let active = buying.queue.find((o) => o.phase === "reaching_under" || o.phase === "sliding");

  // Start the next queued serve only at a level-1 talk gap and never while dealing.
  if (!active && !gate.level1TalkActive && !gate.salDealing) {
    const next = buying.queue.find((o) => o.phase === "queued");
    if (next) {
      next.phase = "reaching_under";
      next.phaseSinceTick = tick;
      sounds.push({ id: "shop.under", tick, source: "Sal" });
      active = next;
    }
  }

  if (active) {
    if (active.phase === "reaching_under" && tick - active.phaseSinceTick >= reachTicks) {
      active.phase = "sliding";
      active.phaseSinceTick = tick;
      sounds.push({ id: "shop.slide", tick, source: "Sal" });
    } else if (active.phase === "sliding" && tick - active.phaseSinceTick >= slideTicks) {
      active.phase = "delivered";
      active.phaseSinceTick = tick;

      const countToSpawn = active.itemId === "darts" ? c.shop.dartsPerBuy : 1;
      const spawnedUids: string[] = [];
      for (let i = 0; i < countToSpawn; i++) {
        const uid = `${active.itemId}_${buying.nextItemSeq++}`;
        buying.looseItems.push({
          uid,
          itemId: active.itemId,
          spawnedAtTick: tick,
          inView: true,
          onTable: true,
          confiscatedByVince: false,
          broken: false,
          flags: {},
        });
        spawnedUids.push(uid);
      }

      const evictedUids = enforceMaxLooseOfAKind(
        buying.looseItems,
        active.itemId,
        c.shop.maxLooseOfAKind,
      );

      const firstTime = !buying.boughtThisNight.has(active.itemId);
      buying.boughtThisNight.add(active.itemId);
      buying.purchaseHistory.push({
        itemId: active.itemId,
        tick,
        priceDollars: active.paidDollars,
      });

      events.push(firstTime ? `buy.${active.itemId}` : "buy.again");
      delivered.push({
        orderId: active.orderId,
        itemId: active.itemId,
        spawnedUids,
        evictedUids,
      });
    }
  }

  // Prune delivered orders from the active queue.
  buying.queue = buying.queue.filter((o) => o.phase !== "delivered");

  return { sounds, events, delivered };
};
