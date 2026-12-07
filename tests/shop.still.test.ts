// The words on a plate that no short take reaches (the lead's B1820, e, and B1845, 9: proofs of NO MONEY and
// TABLE'S FULL). Both stand for seconds only, many seconds after a press (src/shop/plate.ts): a still of them is
// a FIXTURE. The capture tool gives the drawer the plate's words through window.vrPokerShop.plateForStill and
// says so in the still's record. These rows hold what that handle may do: it changes what the open page's plate
// shows and nothing of the world, it is undone by null, and with nothing given the plate is the world's.
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { createShopEngine } from "../src/shop";
import { buildShopScene } from "../src/shop/draw3d";
import type { ShopPlate } from "../src/shop/plate";
import { withTable } from "./shop.things-helper";

type Handle = { plateForStill: (plate: ShopPlate | null) => void };

const PLATE_WORDS = ["BUY", "ORDERED", "NO MONEY", "TABLE'S FULL"];

const openTile = (): { draw: () => string[]; handle: Handle; world: World; dispose: () => void } => {
  const words: string[] = [];
  const now: Record<string, unknown> = { font: "10px monospace" };
  const ctx = new Proxy(now, {
    get: (t, k: string) => {
      if (k === "fillText") return (text: string) => { words.push(text); };
      if (k === "measureText") return (text: string) => ({ width: text.length * 5 });
      if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop: () => undefined });
      return k in t ? t[k] : () => undefined;
    },
    set: (t, k: string, v) => { t[k] = v; return true; },
  });
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = { scene, root, tier: "rough", standIn: vi.fn() } as unknown as Stage;
  const built = buildShopScene(stage, { config } as unknown as Ctx, { createCanvas: (w, h) => ({ width: w, height: h, getContext: () => ctx }) as unknown as HTMLCanvasElement });
  const drawer = withTable(built);
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.things.list.push({ id: "house_card.0", kind: "house_card", p: [0.055, TABLE.feltY, 0.29], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} });
  const engine = createShopEngine({ config, startTick: 0 });
  engine.pickUpCard();
  engine.tapTile(engine.getVisibleTiles()[0].id);
  let cursor = 0;
  let frame = 0;
  return {
    draw: () => {
      words.length = 0;
      cursor = engine.syncWorld(world, cursor);
      frame += 1;
      drawer.draw(world, { frame, dt: 1 / 60, t: frame / 60, diagnostic: "none" } as unknown as FrameInfo, engine.menu, engine.availableDollars);
      return words.filter((w) => PLATE_WORDS.includes(w) || /^ORDERED x\d+$/.test(w));
    },
    handle: (globalThis as unknown as { window: { vrPokerShop: Handle } }).window.vrPokerShop,
    world,
    dispose: () => built.dispose(),
  };
};

describe("a still's plate (B1845, 9): the words no short take reaches are given to the drawer by the tool", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("with nothing given the open page's plate is the world's; a plate given is drawn in its place; null gives the world's back", () => {
    vi.stubGlobal("window", { location: { search: "" } });
    const card = openTile();
    expect(card.draw()).toEqual(["BUY"]);
    card.handle.plateForStill({ word: "NO MONEY", orders: 0 });
    expect(card.draw()).toEqual(["NO MONEY"]);
    card.handle.plateForStill({ word: "TABLE'S FULL", orders: 0 });
    expect(card.draw()).toEqual(["TABLE'S FULL"]);
    card.handle.plateForStill({ word: "ORDERED", orders: 2 });
    expect(card.draw()).toEqual(["ORDERED x2"]);
    card.handle.plateForStill(null);
    expect(card.draw()).toEqual(["BUY"]);
    card.dispose();
  });

  it("the plate given changes nothing of the world: its shop slice is the same before and after, and no order is made", () => {
    vi.stubGlobal("window", { location: { search: "" } });
    const card = openTile();
    card.draw();
    const before = JSON.stringify(card.world.shop);
    const things = JSON.stringify(card.world.things);
    card.handle.plateForStill({ word: "NO MONEY", orders: 0 });
    card.draw();
    card.handle.plateForStill({ word: "TABLE'S FULL", orders: 0 });
    card.draw();
    expect(JSON.stringify(card.world.shop)).toBe(before);
    expect(JSON.stringify(card.world.things)).toBe(things);
    expect(card.world.shop.orders).toEqual([]);
    card.dispose();
  });

  it("a plate with no word is no plate: the world's stands", () => {
    vi.stubGlobal("window", { location: { search: "" } });
    const card = openTile();
    card.handle.plateForStill({} as unknown as ShopPlate);
    expect(card.draw()).toEqual(["BUY"]);
    card.dispose();
  });
});
