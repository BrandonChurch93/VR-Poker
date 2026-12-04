// A take holds the world's slices and nothing else (src/capture/worldtake.ts), and it is played back by
// another night's systems. So everything the shop draws has to be in world.shop: the card's tab, its big
// view, what is pointed at and the money the prices are checked against.
import { describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { cardStateOfWorld } from "../src/shop/system";

describe("the shop in a take", () => {
  it("an empty world has a closed card on the first tab", () => {
    const world = emptyWorld(config, 1);
    expect(world.shop.card).toEqual({ view: "grid", category: config.shop.categories[0], selected: null, hovered: null, focus: null, dollars: 0 });
    expect(cardStateOfWorld(world)).toMatchObject({ open: false, view: "grid", category: config.shop.categories[0], selectedItemId: null });
  });

  it("the take carries the card's tab, big view and money, tick by tick", () => {
    const last = config.shop.categories[config.shop.categories.length - 1];
    const take = makeWorldTake({
      preset: "hand.before-draw",
      seed: config.seed,
      ticks: 40,
      script: [
        { tick: 4, presses: ["shop.card.pick"] },
        { tick: 10, presses: [`shop.category:${last}`] },
        { tick: 20, presses: ["shop.tile:flare"] },
        { tick: 30, presses: ["shop.back"] },
      ],
    });
    const at = (t: number) => worldAt(take, t).shop;
    expect(at(2).cardOpen).toBe(false);
    expect(at(6).cardOpen).toBe(true);
    expect(at(6).card.category).toBe(config.shop.categories[0]);
    expect(at(12).card).toMatchObject({ view: "grid", category: last, selected: null });
    expect(at(22).card).toMatchObject({ view: "detail", category: last, selected: "flare" });
    expect(at(32).card).toMatchObject({ view: "grid", category: last, selected: null });
    // the money on the table that is not in the pot: what the card checks its prices against
    expect(at(22).card.dollars).toBeGreaterThan(0);
    expect(at(22).card.dollars % config.game.stackValue).toBe(0);
    // what a drawing makes of it
    expect(cardStateOfWorld(worldAt(take, 22))).toMatchObject({ open: true, view: "detail", category: last, selectedItemId: "flare" });
    expect(cardStateOfWorld(worldAt(take, 2))).toMatchObject({ open: false, view: "grid" });
  });

  it("a world with no card face (a take made before this) draws a closed first tab and does not throw", () => {
    const world = emptyWorld(config, 1);
    delete (world.shop as unknown as { card?: unknown }).card;
    expect(cardStateOfWorld(world)).toMatchObject({ open: false, view: "grid", category: config.shop.categories[0], selectedItemId: null, hoveredItemId: null, detailFocus: null });
  });
});
