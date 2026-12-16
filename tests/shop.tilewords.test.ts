// THE GRID SAYS WHAT A THING'S ORDER DOES (the lead's B8920, B8954 (i) and B8962; Dec 16, 2026).
//
// BEFORE: ORDERED, TABLE'S FULL and NO MONEY stood on the thing's own page alone (src/shop/plate.ts). With the
// grid up, or another thing's page, an order that waited, was dropped by the guard or left for want of dollars
// showed nothing on the card. NOW the thing's tile on the grid says the plate's own words for as long as its page
// says them, read from the same list of the world (`world.shop`), so the two views cannot say different things.
//
// The whiskey glass (`glass`, $10) is the only thing ordered in these rows. By ticks only. What they hold:
//   - the words go into a tile at the bar's size, by the face's own advance, in three columns and in four
//   - an order that waits while Sal deals: ORDERED on the tile and on the page on every tick, the price printed
//     as before, nothing OWNED, the card's dollars less the price it will ask, no dollar asked of the game
//   - a second press: ORDERED x2 on both
//   - Sal free: the price asked once, the thing owned once, the tile says OWNED and no order's word
//   - no dollars when the waiting order comes up (B8962): the order leaves once with `buy.short`, NO MONEY on the
//     tile and on the page for 180 ticks, then neither; nothing owned, nothing asked of the game, SHORT on the tile
//   - the guard's drop: TABLE'S FULL on the tile, in one badge in three columns and two in four
//   - a tile with no order says what it said before, and the key of the card's picture is the old key
// What is NOT here: the drawn pixels of the badge (the picture's builder's), a night, a headset.
import { describe, expect, it } from "vitest";
import { config, type ShowcaseConfig } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import type { ServeGate } from "../src/shop/buying";
import { getHouseCardLayout, uvBoxToCanvasRect } from "../src/shop/card";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { BAR_TYPE_RATIO, buildHouseCardRenderKey, renderHouseCardCanvas, TILE_PRINT, TILE_WORD_LETTERS, tilePlatesFromWorld, tileWordsOf, TYPEWRITER_WEIGHT } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { plateFromWorld, plateText, type ShopPlate } from "../src/shop/plate";

const ITEM = "glass" as const;
const PRICE = SHOP_ITEMS.find((i) => i.id === ITEM)!.price;
const CATEGORY = SHOP_ITEMS.find((i) => i.id === ITEM)!.category;
const STACKS = PRICE / config.game.stackValue;
const PLATE_TICKS = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
const quiet: ServeGate = { level1TalkActive: false, salDealing: false, deferSpendToGame: true, gameMoneySpent: [], gameSpendRefused: false };
const dealing: ServeGate = { ...quiet, salDealing: true };
const ORDER_WORDS = /^(ORDERED( x\d+)?|TABLE'S|FULL|TABLE'S FULL|NO MONEY|x\d+)$/;

interface Word { readonly text: string; readonly x: number; readonly y: number }

/** A canvas that keeps every word filled on it, with its place. */
const canvasOf = (w: number, h: number): { canvas: HTMLCanvasElement; words: Word[] } => {
  const words: Word[] = [];
  const now: Record<string, unknown> = { font: "10px monospace" };
  const ctx = new Proxy(now, {
    get: (t, k: string) => {
      if (k === "fillText") return (text: string, x: number, y: number) => { words.push({ text, x, y }); };
      if (k === "measureText") return (text: string) => ({ width: text.length * 5 });
      if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop: () => undefined });
      return k in t ? t[k] : () => undefined;
    },
    set: (t, k: string, v) => { t[k] = v; return true; },
  });
  return { canvas: { width: w, height: h, getContext: () => ctx } as unknown as HTMLCanvasElement, words };
};

const W = 512;
const H = 337;
const gridOf = (category: string): HouseCardState => ({ open: true, pickedUpTonight: true, category: category as HouseCardState["category"], view: "grid", selectedItemId: null, hoveredItemId: null, detailFocus: null });
const pageOf = (category: string): HouseCardState => ({ ...gridOf(category), view: "detail", selectedItemId: ITEM, detailFocus: "buy" });

/** What the card says of the glass on one tick, in both views, read from the world alone as the drawer reads it. */
const cardOf = (world: World, dollars: number, cfg: ShowcaseConfig = config, category: string = CATEGORY) => {
  const owned: Partial<Record<ShopItemId, number>> = {};
  for (const b of world.shop.bought) owned[b.item as ShopItemId] = (owned[b.item as ShopItemId] ?? 0) + 1;
  const tilePlates = tilePlatesFromWorld(world.shop, cfg.shop.items);
  const grid = canvasOf(W, H);
  renderHouseCardCanvas(grid.canvas, gridOf(category), dollars, cfg, tilePlates ? { ownedCounts: owned, tilePlates } : { ownedCounts: owned });
  const layout = getHouseCardLayout(gridOf(category), cfg);
  const inTile = (id: string): string[] => {
    const tile = layout.tiles.find((t) => t.id === id)!;
    const r = uvBoxToCanvasRect(tile.uv, W, H);
    return grid.words.filter((wd) => wd.x >= r.x && wd.x <= r.x + r.w && wd.y >= r.y && wd.y <= r.y + r.h).map((wd) => wd.text);
  };
  const plate = plateFromWorld(world.shop, ITEM);
  const page = canvasOf(W, H);
  renderHouseCardCanvas(page.canvas, pageOf(category), dollars, cfg, { ownedCounts: owned, plate });
  const pageWords = page.words.map((wd) => wd.text);
  return {
    cols: layout.cols,
    /** The tile's words that are not an order's: its price, OWNED, SHORT. */
    tile: inTile(ITEM).filter((t) => !ORDER_WORDS.test(t)),
    tileOrder: inTile(ITEM).filter((t) => ORDER_WORDS.test(t)),
    others: layout.tiles.filter((t) => t.id !== ITEM).flatMap((t) => inTile(t.id).filter((x) => ORDER_WORDS.test(x))),
    page: pageWords.filter((t) => ORDER_WORDS.test(t) || t === "BUY"),
    pageOwned: pageWords.filter((t) => t.startsWith("OWNED")),
    plate: plateText(plate),
    gridKey: buildHouseCardRenderKey(gridOf(category), dollars, owned, undefined, tilePlates),
    oldGridKey: buildHouseCardRenderKey(gridOf(category), dollars, owned),
  };
};

const start = (stacks: number) => {
  const shop = createShopEngine({ wallet: { looseStacks: stacks, rolls: 0, potDollars: 0 } });
  const world = emptyWorld(config, 1, "capture", "night.first");
  const see = () => { shop.syncWorld(world); return cardOf(world, shop.availableDollars); };
  return { shop, world, see };
};

describe("the grid says what a thing's order does (B8954, i)", () => {
  it("the words go into a tile at the bar's size: 9 letters in four columns, 12 in three, by the face's advance; longer words break at their last space", () => {
    // Lekton Bold: every glyph's advance is half the size (MEASURED from src/shop/type/Lekton-Bold.ttf: ORDERED 3.5, NO MONEY 4.0, TABLE'S FULL 6.0 of the size).
    const ADVANCE = 0.5;
    const BADGE_WEIGHT = 0.045 + TYPEWRITER_WEIGHT;
    const PAD_PX = 3;
    for (const [category, cols] of [[CATEGORY, 3], ["Bad ideas", 4]] as const) {
      const layout = getHouseCardLayout(gridOf(category), config);
      expect(layout.cols, category).toBe(cols);
      for (const w of [512, 1024]) {
        const h = Math.round(w * (H / W));
        const span = uvBoxToCanvasRect(layout.tiles[0]!.uv, w, h).w - 2 * w * TILE_PRINT.badgeInsetX;
        const widthOf = (letters: number): number => letters * Math.round(w * BAR_TYPE_RATIO) * (ADVANCE + BADGE_WEIGHT) + 2 * PAD_PX;
        expect(widthOf(TILE_WORD_LETTERS[cols]), `${cols} columns at ${w} px`).toBeLessThanOrEqual(span);
      }
    }
    const texts = ["ORDERED", ...[2, 3, 9, 12].map((n) => `ORDERED x${n}`), "TABLE'S FULL", "NO MONEY"];
    for (const cols of [3, 4] as const) for (const text of texts) {
      const lines = tileWordsOf(text, cols);
      expect(lines.join(" "), `${text}, ${cols}`).toBe(text);
      for (const line of lines) expect(line.length, `${text}, ${cols}: ${line}`).toBeLessThanOrEqual(TILE_WORD_LETTERS[cols]);
    }
    expect(texts.map((t) => tileWordsOf(t, 3).length)).toEqual([1, 1, 1, 1, 1, 1, 1]);
    expect(texts.map((t) => tileWordsOf(t, 4).length)).toEqual([1, 2, 2, 2, 2, 2, 1]);
  });

  it("a tile with no order says what it said before: no order's word anywhere on the grid, and the key of the card's picture is the old key", () => {
    const { see, world } = start(10);
    const card = see();
    expect(tilePlatesFromWorld(world.shop, config.shop.items)).toBeNull();
    expect([card.tileOrder, card.others, card.page, card.plate]).toEqual([[], [], ["BUY"], "BUY"]);
    expect(card.tile[0]).toBe(`$${PRICE}`);
    expect(card.tile.filter((t) => t === "OWNED" || t === "SHORT")).toEqual([]);
    expect(card.gridKey).toBe(card.oldGridKey);
  });

  it("the glass ordered while Sal deals: ORDERED on its tile and on its page on every tick of the wait, the price printed as before, nothing OWNED, no dollar asked of the game; pressed again: ORDERED x2 on both; no other tile says a word", () => {
    const { shop, see } = start(10);
    const before = shop.availableDollars;
    const plain = see().tile;
    expect(shop.buyDirect(ITEM).order).not.toBeNull();
    const seen: ReturnType<typeof see>[] = [];
    for (let i = 0; i < 400; i++) {
      shop.step(dealing);
      seen.push(see());
    }
    expect([...new Set(seen.map((c) => JSON.stringify([c.tileOrder, c.page, c.plate, c.others, c.pageOwned])))]).toEqual([JSON.stringify([["ORDERED"], ["ORDERED"], "ORDERED", [], []])]);
    // The tile's own print (its price) is what it was with no order.
    expect(seen.at(-1)!.tile).toEqual(plain);
    expect(seen.at(-1)!.gridKey).toBe(`${seen.at(-1)!.oldGridKey}|${ITEM}=ORDERED`);
    expect([shop.buying.queue.length, shop.buying.queue[0]?.paid, shop.buying.purchaseHistory.length]).toEqual([1, false, 0]);
    // The card's dollars: what he has, less the price of the order that waits; none is taken yet.
    expect([before, shop.availableDollars, shop.wallet.looseStacks * config.game.stackValue]).toEqual([100, 100 - PRICE, 100]);
    expect(shop.buyDirect(ITEM).order).not.toBeNull();
    shop.step(dealing);
    const twice = see();
    expect([twice.tileOrder, twice.page, twice.plate, twice.others]).toEqual([["ORDERED x2"], ["ORDERED x2"], "ORDERED x2", []]);
  });

  it("Sal free after the wait: the price is asked once, the thing is owned once, and from the tick the serve ends the tile says OWNED and no order's word, the page BUY and OWNED", () => {
    const { shop, see } = start(10);
    const plain = see().tile;
    shop.buyDirect(ITEM);
    for (let i = 0; i < 300; i++) shop.step(dealing);
    let asked = 0;
    let answer: ServeGate = quiet;
    const words: string[] = [];
    for (let i = 0; i < 400 && shop.buying.queue.length > 0; i++) {
      const out = shop.step(answer);
      asked += out.serve.spends.length;
      answer = out.serve.spends.length > 0 ? { ...quiet, gameMoneySpent: [{ to: "house", stacks: STACKS, what: ITEM }] } : quiet;
      const card = see();
      words.push(JSON.stringify([card.tileOrder, card.page]));
    }
    expect(asked).toBe(1);
    expect(shop.buying.purchaseHistory.map((p) => p.itemId)).toEqual([ITEM]);
    // ORDERED on both to the serve's end, the same on every tick of it.
    expect([...new Set(words.slice(0, -1))]).toEqual([JSON.stringify([["ORDERED"], ["ORDERED"]])]);
    shop.step(quiet);
    const after = see();
    expect([after.tileOrder, after.page, after.plate, after.pageOwned]).toEqual([[], ["BUY"], "BUY", ["OWNED"]]);
    expect(after.tile.filter((t) => !plain.includes(t))).toEqual(["OWNED"]);
  });

  it(`no dollars when the waiting order comes up (B8962): it leaves once with buy.short, NO MONEY on the tile and on the page for ${PLATE_TICKS} ticks and then neither; nothing owned, nothing asked of the game, the tile says SHORT, the price as before`, () => {
    const { shop, see } = start(1);
    const plain = see().tile;
    expect(shop.buyDirect(ITEM).order).not.toBeNull();
    for (let i = 0; i < 300; i++) shop.step(dealing);
    const waiting = see();
    expect([waiting.tileOrder, waiting.page]).toEqual([["ORDERED"], ["ORDERED"]]);
    // The dollars go to the pot at cards while the order waits.
    shop.mirrorWallet({ looseStacks: 0, rolls: 0, potDollars: 10 });
    let asked = 0;
    const out = shop.step(quiet);
    asked += out.serve.spends.length;
    const leftOn = shop.tick;
    expect([shop.buying.queue.length, out.serve.events, (out.serve.short ?? []).map((s) => s.itemId)]).toEqual([0, ["buy.short"], [ITEM]]);
    const said: string[] = [];
    for (let i = 0; i <= PLATE_TICKS + 1; i++) {
      if (i > 0) {
        shop.mirrorWallet({ looseStacks: 0, rolls: 0, potDollars: 10 });
        asked += shop.step(quiet).serve.spends.length;
      }
      const card = see();
      expect(card.tileOrder, `tick ${shop.tick}`).toEqual(card.page.filter((t) => t !== "BUY"));
      said.push(card.plate);
      if (i === 0) expect([card.tileOrder, card.tile.filter((t) => !plain.includes(t))]).toEqual([["NO MONEY"], ["SHORT"]]);
    }
    expect(said.slice(0, PLATE_TICKS).every((t) => t === "NO MONEY")).toBe(true);
    expect(said.slice(PLATE_TICKS)).toEqual(["BUY", "BUY"]);
    expect([asked, shop.buying.purchaseHistory.length, shop.buying.looseItems.length, shop.tick - leftOn]).toEqual([0, 0, 0, PLATE_TICKS + 1]);
    const last = see();
    expect([last.tileOrder, last.tile.filter((t) => !plain.includes(t)), last.tile.includes(`$${PRICE}`)]).toEqual([[], ["SHORT"], true]);
  });

  it("the guard's drop: TABLE'S FULL on the tile for as long as the list keeps it, in one badge in three columns; in four columns TABLE'S over FULL and ORDERED over x2, each word inside the tile", () => {
    const world = emptyWorld(config, 1, "capture", "night.first");
    world.shop.full = [{ item: ITEM, tick: 40 }];
    const three = cardOf(world, 100);
    expect([three.cols, three.tileOrder, three.page, three.plate, three.others]).toEqual([3, ["TABLE'S FULL"], ["TABLE'S FULL"], "TABLE'S FULL", []]);
    // The same thing on a card whose glass stands with the seven of the last tab: eight tiles, four columns.
    const four: ShowcaseConfig = { ...config, shop: { ...config.shop, items: config.shop.items.map((i) => (i.id === ITEM ? { ...i, category: "Bad ideas" } : i)) } } as ShowcaseConfig;
    const dropped = cardOf(world, 100, four, "Bad ideas");
    expect([dropped.cols, dropped.tileOrder, dropped.others]).toEqual([4, ["TABLE'S", "FULL"], []]);
    world.shop.full = [];
    world.shop.orders = [{ item: ITEM }, { item: ITEM }] as unknown as World["shop"]["orders"];
    const two = cardOf(world, 100, four, "Bad ideas");
    expect([two.tileOrder, two.plate]).toEqual([["ORDERED", "x2"], "ORDERED x2"]);
    const none: ShopPlate = plateFromWorld({ orders: [], serve: null, full: [] }, ITEM);
    expect(none.word).toBe("BUY");
  });
});
