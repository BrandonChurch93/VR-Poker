import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type ShopBought } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { deckPlaying, deliveredDeck, hingeOf, previewDeck } from "../../src/shop/decks";

it("ignores missing receipts without sharing legacy controls across two real decks", () => {
  const w = emptyWorld(config, 1987);
  const id = "bought.6";
  const deck = makeThing(w.things, "boombox", [0, 0.9, 0], { id, data: { bought: id } });
  const preview = makeThing(w.things, "boombox", [0.3, 0.9, 0], { id: "preview" });
  w.shop.bought = [null as unknown as ShopBought];
  w.shop.boomboxPlaying = true;
  w.shop.tapeDoorOpen = true;
  expect(deliveredDeck(w, deck)).toBe(false);
  expect(previewDeck(w, preview)).toBe(true);

  w.shop.bought.push({ uid: id, item: "boombox", tick: 20 });
  expect(deliveredDeck(w, deck)).toBe(true);
  expect(previewDeck(w, preview)).toBe(false);
  expect(deckPlaying(w.shop, id)).toBe(true);
  expect(hingeOf(w.shop, id).tapeDoorOpen).toBe(true);

  w.shop.bought.push({ uid: "bought.7", item: "boombox", tick: 30 });
  expect(deckPlaying(w.shop, id)).toBe(false);
  expect(hingeOf(w.shop, id).tapeDoorOpen).toBe(false);
});
