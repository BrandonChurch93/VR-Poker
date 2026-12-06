import { describe, expect, it } from "vitest";
import { config as appConfig } from "../src/core/config";
import {
  createShopEngine,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  type ShopCategory,
} from "../src/shop";

describe("shop.menu — house card state machine", () => {
  it("exposes all 3 categories and all 18 items matching config/showcase.json", () => {
    expect(SHOP_CATEGORIES).toEqual(["Buy it again", "Fun and games", "Bad ideas"]);
    expect(SHOP_ITEMS).toHaveLength(18);
    expect(SHOP_ITEMS.map((i) => i.id)).toEqual(appConfig.shop.items.map((i) => i.id));
    expect(SHOP_ITEMS.map((i) => i.price)).toEqual(appConfig.shop.items.map((i) => i.price));
  });

  it("emits menu.pick and raises buy.card only the first time picked up tonight", () => {
    const shop = createShopEngine();
    expect(shop.menu.open).toBe(false);

    const first = shop.pickUpCard();
    expect(shop.menu.open).toBe(true);
    expect(first.sounds).toEqual(["menu.pick"]);
    expect(first.events).toEqual(["buy.card"]);

    shop.putDownCard();
    expect(shop.menu.open).toBe(false);

    const second = shop.pickUpCard();
    expect(second.sounds).toEqual(["menu.pick"]);
    expect(second.events).toEqual([]);
    expect(shop.raisedEvents.filter((e) => e.event === "buy.card")).toHaveLength(1);
  });

  it("raises buy.card when tapped where it lies before being picked up", () => {
    const shop = createShopEngine();
    const res = shop.tapCategory("Fun and games");
    expect(res.sounds).toEqual(["menu.tap"]);
    expect(res.events).toEqual(["buy.card"]);
    expect(shop.menu.category).toBe("Fun and games");
    expect(shop.menu.view).toBe("grid");
  });

  it("switches category tabs and renders square tiles with prices and affordability", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 2, rolls: 0, potDollars: 0 } }); // $20
    const categories: ShopCategory[] = ["Buy it again", "Fun and games", "Bad ideas"];

    const counts: Record<ShopCategory, number> = {
      "Buy it again": 6,
      "Fun and games": 5,
      "Bad ideas": 7,
    };

    for (const cat of categories) {
      const tap = shop.tapCategory(cat);
      expect(tap.sounds).toEqual(["menu.tap"]);
      const tiles = shop.getVisibleTiles();
      expect(tiles).toHaveLength(counts[cat]);
      for (const tile of tiles) {
        expect(tile.category).toBe(cat);
        expect(tile.price).toBeGreaterThan(0);
        expect(tile.affordable).toBe(tile.price <= 20);
      }
    }
  });

  it("opens expanded detail view on tile tap and returns to grid on Back", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    expect(shop.getDetailView()).toBeNull();

    const tap = shop.tapTile("boombox");
    expect(tap.sounds).toEqual(["menu.tap"]);
    expect(shop.menu.view).toBe("detail");
    expect(shop.menu.selectedItemId).toBe("boombox");

    const detail = shop.getDetailView();
    expect(detail).toEqual({
      id: "boombox",
      name: "Boombox with Donnie's tape",
      price: 50,
      category: "Fun and games",
      canBuy: true,
      buyStruckThrough: false,
    });

    const back = shop.tapBack();
    expect(back.sounds).toEqual(["menu.tap"]);
    expect(shop.menu.view).toBe("grid");
    expect(shop.getDetailView()).toBeNull();
  });

  it("strikes through Buy and raises buy.short when non-pot money is insufficient, ignoring pot money", () => {
    // Player has $10 non-pot, $500 in the pot — pot money can NEVER be spent.
    const shop = createShopEngine({ wallet: { looseStacks: 1, rolls: 0, potDollars: 500 } });
    shop.tapTile("boombox"); // $50

    const detail = shop.getDetailView();
    expect(detail).not.toBeNull();
    expect(detail!.canBuy).toBe(false);
    expect(detail!.buyStruckThrough).toBe(true);

    const outcome = shop.tapBuy();
    expect(outcome.menu.blockedReason).toBe("insufficient_funds");
    expect(outcome.menu.events).toEqual(["buy.short"]);
    expect(outcome.menu.sounds).toEqual(["menu.tap"]);
    expect(outcome.payment).toBeNull();
    expect(outcome.order).toBeNull();
    expect(shop.wallet.looseStacks).toBe(1);
    expect(shop.wallet.potDollars).toBe(500);
    expect(shop.buying.queue).toHaveLength(0);
  });

  it("uses only menu.pick and menu.tap sounds for card interactions", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 0, rolls: 0, potDollars: 100 } });
    shop.pickUpCard();
    shop.tapCategory("Bad ideas");
    shop.tapTile("flare");
    shop.tapBuy();
    shop.tapBack();
    const soundIds = new Set(shop.sounds.map((s) => s.id));
    expect([...soundIds].sort()).toEqual(["menu.pick", "menu.tap"]);
  });
});
