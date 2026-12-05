import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { Game } from "../src/game/game";
import {
  createShopEngine,
  nonPotDollars,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SHOP_ITEMS,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";

describe("shop.buying — payment, roll breaking, Sal serve queue, and maxLooseOfAKind", () => {
  it("buys all 18 items, raises buy.<id> first time and buy.again on repeat", () => {
    // Plenty of non-pot funds ($2,000) + $100 in pot (must stay untouched).
    const shop = createShopEngine({ wallet: { looseStacks: 50, rolls: 30, potDollars: 100 } });
    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS) + secondsToTicks(SLIDE_ACROSS_SECONDS) + 5;

    for (const item of SHOP_ITEMS) {
      const beforeDollars = shop.availableDollars;
      const buy = shop.buyDirect(item.id);
      expect(buy.payment?.ok).toBe(true);
      expect(buy.order).not.toBeNull();
      // Money is NOT taken from the wallet at the Buy tap; Sal takes it when he reaches for the money (kit/13-SHOP.md:37).
      // The net available sum (availableDollars) immediately reserves the unpaid queued order so the Buy button and order check agree.
      expect(nonPotDollars(shop.wallet)).toBe(beforeDollars);
      expect(shop.availableDollars).toBe(beforeDollars - item.price);
      expect(shop.wallet.potDollars).toBe(100);

      const { delivered } = shop.advanceTicks(serveTicks);
      expect(shop.availableDollars).toBe(beforeDollars - item.price);
      expect(shop.wallet.potDollars).toBe(100);
      expect(delivered).toHaveLength(1);
      expect(delivered[0].itemId).toBe(item.id);
      if (item.id === "darts") {
        expect(delivered[0].spawnedUids).toHaveLength(config.shop.dartsPerBuy);
      } else {
        expect(delivered[0].spawnedUids).toHaveLength(1);
      }
      expect(shop.raisedEvents.some((e) => e.event === `buy.${item.id}`)).toBe(true);
    }

    // Repeat purchase of an already-bought item raises buy.again instead of buy.<id>.
    const prevBuyCount = shop.raisedEvents.filter((e) => e.event === "buy.lighter").length;
    shop.buyDirect("lighter");
    shop.advanceTicks(serveTicks);
    expect(shop.raisedEvents.filter((e) => e.event === "buy.lighter")).toHaveLength(prevBuyCount);
    expect(shop.raisedEvents.some((e) => e.event === "buy.again")).toBe(true);
  });

  it("takes payment when Sal reaches for the money (not at Buy tap) and breaks rolls without touching the pot", () => {
    // 1 loose stack ($10) + 1 roll ($50) = $60 non-pot; $40 in pot.
    const shop = createShopEngine({ wallet: { looseStacks: 1, rolls: 1, potDollars: 40 } });
    const outcome = shop.buyDirect("tonic"); // $30 = 3 stacks
    expect(outcome.payment?.ok).toBe(true);
    // At the Buy tap, money is NOT taken yet (kit/13-SHOP.md:37).
    expect(shop.wallet.rolls).toBe(1);
    expect(shop.wallet.looseStacks).toBe(1);
    expect(shop.pendingSpends).toHaveLength(0);

    // While Sal is dealing, still no spend.
    shop.step({ level1TalkActive: false, salDealing: true });
    expect(shop.wallet.rolls).toBe(1);
    expect(shop.wallet.looseStacks).toBe(1);
    expect(shop.pendingSpends).toHaveLength(0);

    // Gap opens: Sal reaches under and reaches for the price from the player's pile.
    const { serve } = shop.step({ level1TalkActive: false, salDealing: false });
    expect(serve.spends).toEqual([{ stacks: 3, to: "house", what: "tonic" }]);
    expect(shop.pendingSpends).toEqual([{ stacks: 3, to: "house", what: "tonic" }]);
    expect(shop.wallet.rolls).toBe(0);
    expect(shop.wallet.looseStacks).toBe(3);
    expect(shop.wallet.potDollars).toBe(40);
  });

  it("emits exact spend stacks for the game's own running-out rule without touching pot money", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 2, rolls: 0, potDollars: 60 } });
    const outcome = shop.buyDirect("whiskey_bottle"); // $20 = 2 stacks
    expect(outcome.payment?.ok).toBe(true);
    const { serve } = shop.step({ level1TalkActive: false, salDealing: false });
    expect(serve.spends).toEqual([{ stacks: 2, to: "house", what: "whiskey_bottle" }]);
    expect(shop.wallet.looseStacks).toBe(0);
    expect(shop.wallet.potDollars).toBe(60);
  });

  it("queues Sal's serve until level-1 talk gap and never serves while dealing", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    shop.buyDirect("beer"); // $10

    // Held while Sal is dealing.
    shop.advanceTicks(120, { level1TalkActive: false, salDealing: true });
    expect(shop.buying.queue).toHaveLength(1);
    expect(shop.buying.queue[0].phase).toBe("queued");
    expect(shop.sounds.filter((s) => s.id === "shop.under" || s.id === "shop.slide")).toHaveLength(0);

    // Held while level-1 game talk is active.
    shop.advanceTicks(120, { level1TalkActive: true, salDealing: false });
    expect(shop.buying.queue).toHaveLength(1);
    expect(shop.buying.queue[0].phase).toBe("queued");

    // Gap opens: Sal reaches under (shop.under), then slides (shop.slide), then delivers.
    shop.step({ level1TalkActive: false, salDealing: false });
    expect(shop.buying.queue[0].phase).toBe("reaching_under");
    expect(shop.sounds.some((s) => s.id === "shop.under")).toBe(true);

    const reachTicks = secondsToTicks(REACH_UNDER_SECONDS);
    shop.advanceTicks(reachTicks, { level1TalkActive: false, salDealing: false });
    expect(shop.buying.queue[0].phase).toBe("sliding");
    expect(shop.sounds.some((s) => s.id === "shop.slide")).toBe(true);

    const slideTicks = secondsToTicks(SLIDE_ACROSS_SECONDS);
    const { delivered } = shop.advanceTicks(slideTicks, { level1TalkActive: false, salDealing: false });
    expect(delivered).toHaveLength(1);
    expect(delivered[0].itemId).toBe("beer");
    expect(shop.buying.queue).toHaveLength(0);
  });

  it("never skips the player's turn in an active poker hand", () => {
    const game = new Game({ seed: 42 });
    game.startNight();
    // Advance until it is the player's ante, pay ante, then advance to player's betting turn.
    while (game.pending()?.what !== "ante" || game.pending()?.actor !== "You") {
      game.advance();
    }
    game.player({ do: "push_stacks", stacks: 1 });
    while (!(game.pending()?.what === "turn" && game.pending()?.actor === "You")) {
      game.advance();
    }

    const beforeView = game.view();
    expect(game.pending()?.actor).toBe("You");
    expect(game.pending()?.what).toBe("turn");

    // Buy an item during the player's turn and spend in the game too.
    const shop = createShopEngine({
      wallet: { looseStacks: beforeView.seats.You.stacks, rolls: 0, potDollars: beforeView.potDollars },
    });
    const outcome = shop.buyDirect("beer");
    expect(outcome.payment?.ok).toBe(true);
    if (outcome.payment?.ok) {
      game.player({ do: "spend", stacks: outcome.payment.paidStacks, to: "house", what: "beer" });
    }

    // Still the player's turn (not skipped), and pot is unchanged.
    expect(game.pending()?.actor).toBe("You");
    expect(game.pending()?.what).toBe("turn");
    expect(game.view().potDollars).toBe(beforeView.potDollars);
  });

  it("respects shop.maxLooseOfAKind: never evicts inView items, evicts oldest out-of-view item once out of view", () => {
    const cap = config.shop.maxLooseOfAKind; // 9
    const shop = createShopEngine({ wallet: { looseStacks: 50, rolls: 10, potDollars: 0 } });
    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS) + secondsToTicks(SLIDE_ACROSS_SECONDS) + 2;

    // Spawn `cap` balls — all inView.
    for (let i = 0; i < cap; i++) {
      shop.buyDirect("ball");
      shop.advanceTicks(serveTicks);
    }
    expect(shop.buying.looseItems.filter((l) => l.itemId === "ball")).toHaveLength(cap);

    // Buy one more ball while ALL existing balls are inView -> NEVER evicts an inView item (kit/13-SHOP.md:41).
    shop.buyDirect("ball");
    const overCapDelivery = shop.advanceTicks(serveTicks);
    expect(overCapDelivery.delivered[0].evictedUids).toEqual([]);
    expect(shop.buying.looseItems.filter((l) => l.itemId === "ball")).toHaveLength(cap + 1);

    // Mark the 3rd ball (index 2) as out of view -> next step evicts thirdBallUid (oldest out-of-view).
    const thirdBallUid = shop.buying.looseItems[2].uid;
    shop.buying.looseItems[2].inView = false;
    const { serve } = shop.step();
    expect(serve.evictedUids).toEqual([thirdBallUid]);
    expect(shop.buying.looseItems.filter((l) => l.itemId === "ball")).toHaveLength(cap);
    expect(shop.buying.looseItems.some((l) => l.uid === thirdBallUid)).toBe(false);
  });
});
