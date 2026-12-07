import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import {
  createShopEngine,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SHOP_ITEMS,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import {
  buildShopScene as buildShopSceneAlone,
  CARD_PALETTE,
  computeHeldCardPose,
  HELD_CARD_PITCH_RAD,
  HELD_CARD_SCALE,
  OPEN_CARD_FELT_POSE,
} from "../src/shop/draw3d";
import { BOUGHT } from "../src/scenes/table/kinds";
import { drawnCountOf, middleOfModel, SHOP_DRAWN_ITEMS, testPlaceOf, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));

/** A model is on its thing: the middle of its box on the thing's `p`, turned as the thing is turned. */
const expectModelOnThing = (model: THREE.Object3D, thing: { id: string; p: readonly number[]; q: readonly number[] }, label: string): void => {
  expect(model.userData.thing, `${label} thing`).toBe(thing.id);
  const middle = middleOfModel(model);
  for (let k = 0; k < 3; k++) expect(middle[k], `${label} middle[${k}]`).toBeCloseTo(thing.p[k], 5);
  const q = model.quaternion.toArray();
  for (let k = 0; k < 4; k++) expect(q[k], `${label} q[${k}]`).toBeCloseTo(thing.q[k], 5);
};

interface RecordedCanvas {
  canvas: HTMLCanvasElement;
  texts: string[];
  fillStyles: string[];
  strokeStyles: string[];
  globalAlphas: number[];
  strokeRectCalls: number;
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const texts: string[] = [];
  const fillStyles: string[] = [];
  const strokeStyles: string[] = [];
  const globalAlphas: number[] = [];
  let strokeRectCalls = 0;
  let currentFill = "";
  let currentStroke = "";
  let lastRun: { font: string; end: number } | null = null;
  let currentAlpha = 1;

  const ctx2d = {
    get fillStyle() {
      return currentFill;
    },
    set fillStyle(v: string) {
      currentFill = v;
      fillStyles.push(v);
    },
    get strokeStyle() {
      return currentStroke;
    },
    set strokeStyle(v: string) {
      currentStroke = v;
      strokeStyles.push(v);
    },
    get globalAlpha() {
      return currentAlpha;
    },
    set globalAlpha(v: number) {
      currentAlpha = v;
      globalAlphas.push(v);
    },
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(() => {
      strokeRectCalls += 1;
    }),
    // A word drawn in runs is read as the one word it is: a run that begins where the last one ended (by this
    // canvas' own measure), in the same face and from the left, goes on the word before it. The pen's price is
    // drawn so since its 1 and 0 stand upright, each alone on a sheared canvas (the lead's B2343, 4 and B2354, 3,
    // Dec 7, 2026); before that the whole word was one call, and these rows looked for it among the calls.
    fillText: vi.fn((text: string, x: number) => {
      const goesOn = lastRun !== null && lastRun.font === ctx2d.font && ctx2d.textAlign === "left" && Math.abs(x - lastRun.end) < 1e-6;
      if (goesOn) texts[texts.length - 1] += text;
      else texts.push(text);
      lastRun = { font: ctx2d.font, end: x + text.length * 14 };
    }),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };

  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;

  return {
    canvas,
    texts,
    fillStyles,
    strokeStyles,
    globalAlphas,
    get strokeRectCalls() {
      return strokeRectCalls;
    },
  };
};

const makeStage = (tier: Stage["tier"] = "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return {
    scene,
    root,
    tier,
    standIn: vi.fn(),
  } as unknown as Stage;
};

const makeCtx = (): Ctx => ({ config }) as unknown as Ctx;

const makeFrame = (frame = 0): FrameInfo =>
  ({
    frame,
    dt: 1 / 60,
    t: frame / 60,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeWorldWithHouseCard = (): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  w.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy: null,
    where: "table",
    owner: "You",
    data: {},
  });
  return w;
};

describe("Phase 6 end-to-end interactive 3D shop flow (ShopEngine + buildShopScene)", () => {
  it("runs the full lifecycle: open card -> switch all 3 tabs (6, 5, 7 tiles) -> detail (affordable vs short-funds) -> purchase -> spawn 3D prop on valid slot -> close card -> dispose()", () => {
    const stage = makeStage("film");
    const standIn = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.001, 0.125), new THREE.MeshBasicMaterial());
    standIn.name = "every house_card";
    stage.root.add(standIn);

    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });

    const world = makeWorldWithHouseCard();
    const engine = createShopEngine({ config, startTick: 0 });
    expect(engine.availableDollars).toBe(200);

    let soundCursor = 0;
    const syncAndDraw = (frameIdx: number) => {
      soundCursor = engine.syncWorld(world, soundCursor);
      drawer.draw(world, makeFrame(frameIdx), engine.menu, engine.availableDollars);
    };

    // 1. Open house card -> visible on felt, stand-in hidden, defaults to "Buy it again" (6 tiles)
    const pickRes = engine.pickUpCard();
    expect(pickRes.events).toContain("buy.card");
    expect(pickRes.sounds).toContain("menu.pick");
    syncAndDraw(1);

    expect(world.shop.cardOpen).toBe(true);
    expect(drawer.cardMesh.visible).toBe(true);
    expect(standIn.visible).toBe(false);
    expect(drawer.cardMesh.position.x).toBeCloseTo(OPEN_CARD_FELT_POSE.p[0], 5);
    expect(drawer.cardMesh.position.y).toBeCloseTo(OPEN_CARD_FELT_POSE.p[1], 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(OPEN_CARD_FELT_POSE.p[2], 5);

    // Tab 1: "Buy it again" -> 6 items (lighter $10, whiskey $15->$20, glass $10, beer $8->$10, dice $10, peanuts $10)
    expect(engine.getVisibleTiles()).toHaveLength(6);
    expect(recorded.texts).toContain("Buy it again");
    // 6 current prices + 2 struck prices (whiskey_bottle, beer) = 8 "$" labels
    expect(recorded.texts.filter((t) => t.startsWith("$"))).toHaveLength(8);

    // 2. Switch to "Fun and games" -> 5 tiles
    recorded.texts.length = 0;
    engine.tapCategory("Fun and games");
    syncAndDraw(2);

    expect(engine.getVisibleTiles()).toHaveLength(5);
    expect(drawer.lastRenderKey()).toContain("Fun and games");
    expect(recorded.texts).toContain("Fun and games");
    // 5 current prices + 3 struck prices (darts, camera, boombox) = 8 "$" labels
    expect(recorded.texts.filter((t) => t.startsWith("$"))).toHaveLength(8);
    expect(recorded.texts).toContain("$50");

    // 3. Switch to "Bad ideas" -> 7 tiles (4x2 grid including Hair tonic)
    recorded.texts.length = 0;
    engine.tapCategory("Bad ideas");
    syncAndDraw(3);

    expect(engine.getVisibleTiles()).toHaveLength(7);
    expect(drawer.lastRenderKey()).toContain("Bad ideas");
    expect(recorded.texts).toContain("Bad ideas");
    // 7 current prices + 3 struck prices (flare, extinguisher, tonic) = 10 "$" labels
    expect(recorded.texts.filter((t) => t.startsWith("$"))).toHaveLength(10);

    // 4a. Open detail view — affordable (Hair tonic, $30 <= $200)
    recorded.texts.length = 0;
    recorded.fillStyles.length = 0;
    engine.tapTile("tonic");
    syncAndDraw(4);

    const detailAff = engine.getDetailView();
    expect(detailAff).not.toBeNull();
    expect(detailAff?.id).toBe("tonic");
    expect(detailAff?.canBuy).toBe(true);
    expect(detailAff?.buyStruckThrough).toBe(false);
    expect(recorded.texts).toContain("Hair tonic");
    expect(recorded.texts).toContain("BUY");
    expect(recorded.texts).toContain("BACK");
    expect(recorded.fillStyles).toContain("#841715"); // active crimson BUY button

    // 4b. Verify short-funds detail view (Boombox $50 > $20 bankroll)
    const shortEngine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 2, rolls: 0, potDollars: 0 }, // $20 non-pot
    });
    shortEngine.pickUpCard();
    shortEngine.tapCategory("Fun and games");
    shortEngine.tapTile("boombox");
    const detailShort = shortEngine.getDetailView();
    expect(detailShort?.canBuy).toBe(false);
    expect(detailShort?.buyStruckThrough).toBe(true);

    recorded.texts.length = 0;
    recorded.fillStyles.length = 0;
    drawer.draw(world, makeFrame(5), shortEngine.menu, shortEngine.availableDollars);
    expect(recorded.texts).toContain("Boombox with Donnie's tape");
    expect(recorded.texts).toContain("BUY");
    expect(recorded.fillStyles).toContain("#a59070"); // struck muted BUY fill
    expect(recorded.fillStyles).not.toContain("#841715");

    const blockedBuy = shortEngine.tapBuy();
    expect(blockedBuy.menu.blockedReason).toBe("insufficient_funds");
    expect(blockedBuy.order).toBeNull();
    expect(shortEngine.availableDollars).toBe(20);

    // 5. Purchase affordable item (Hair tonic, $30) on main engine
    const buyOutcome = engine.tapBuy();
    expect(buyOutcome.order).not.toBeNull();
    expect(buyOutcome.order?.itemId).toBe("tonic");

    // Advance serve queue so Sal takes payment and delivers the item
    const serveTicks =
      secondsToTicks(REACH_UNDER_SECONDS) + secondsToTicks(SLIDE_ACROSS_SECONDS) + 5;
    const { delivered } = engine.advanceTicks(serveTicks, {
      level1TalkActive: false,
      salDealing: false,
    });
    expect(delivered).toHaveLength(1);
    syncAndDraw(6);

    // Verify bankroll deduction ($200 - $30 = $170)
    expect(engine.availableDollars).toBe(170);
    // Verify world.shop.bought updated
    expect(world.shop.bought).toHaveLength(1);
    expect(world.shop.bought[0].item).toBe("tonic");

    // Verify the bought thing is in the room and the shop's model is drawn on it
    const tonicThing = world.things.list.find((t) => t.id === world.shop.bought[0].uid)!;
    expect(tonicThing.kind).toBe("tonic");
    expect(tonicThing.p).toEqual(testPlaceOf(0, "tonic").p);
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    const spawned = drawer.activePropsGroup.children[0];
    expect(spawned.name).toBe("shop.prop.tonic");
    expectModelOnThing(spawned, tonicThing, "tonic");
    spawned.updateMatrixWorld(true);
    expect(new THREE.Box3().setFromObject(spawned).min.y).toBeCloseTo(TABLE.feltY, 4);

    // Verify held-in-hand pose works while open with active prop on table
    world.things.list[0].heldBy = "right";
    syncAndDraw(7);
    const expectedHeld = computeHeldCardPose("right", world.hands.right.wrist.p, [
      0,
      config.seat.eyeHeightM,
      0.898,
    ]);
    expect(drawer.cardMesh.position.x).toBeCloseTo(expectedHeld.p[0], 5);
    expect(drawer.cardMesh.position.y).toBeCloseTo(expectedHeld.p[1], 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(expectedHeld.p[2], 5);
    expect(drawer.cardMesh.rotation.x).toBeCloseTo(HELD_CARD_PITCH_RAD, 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(HELD_CARD_SCALE, 5);

    // 6. Close and stow house card -> cardMesh hidden, active prop remains on table
    engine.putDownCard();
    world.things.list[0].heldBy = null;
    world.things.list[0].where = "away";
    syncAndDraw(8);

    expect(world.shop.cardOpen).toBe(false);
    expect(drawer.cardMesh.visible).toBe(false);
    expect(standIn.visible).toBe(true);
    expect(drawer.activePropsGroup.visible).toBe(true);
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    expect(drawer.activePropsGroup.children[0].name).toBe("shop.prop.tonic");

    // 7. Dispose -> cleans up card, texture, and active props cleanly
    const cardGeoDispose = vi.spyOn(drawer.cardMesh.geometry, "dispose");
    const faceMat = drawer.cardMesh.material as THREE.MeshStandardMaterial;
    const texDispose = vi.spyOn(faceMat.map!, "dispose");

    drawer.dispose();
    expect(cardGeoDispose).toHaveBeenCalledTimes(1);
    expect(texDispose).toHaveBeenCalled();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();
    expect(() => drawer.dispose()).not.toThrow();
    expect(() => syncAndDraw(9)).not.toThrow();
  });

  it("renders interactive 3-tab house-card states: active/inactive tabs, hover focus highlight, low-bankroll dimming, and owned badges", () => {
    const stage = makeStage("film");
    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });
    const world = makeWorldWithHouseCard();
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 2, rolls: 0, potDollars: 50 }, // $20 non-pot
    });

    const resetLog = () => {
      recorded.texts.length = 0;
      recorded.fillStyles.length = 0;
      recorded.strokeStyles.length = 0;
      recorded.globalAlphas.length = 0;
    };

    // 1. Open on "Buy it again" with hovered item ("whiskey_bottle", $20 affordable) and 1 owned ("beer")
    engine.pickUpCard();
    engine.hoverTile("whiskey_bottle");
    world.shop.bought.push({ uid: "bought.1", item: "beer", tick: 5 });
    resetLog();
    drawer.draw(world, makeFrame(1), engine.menu, engine.availableDollars);

    expect(drawer.lastRenderKey()).toContain("whiskey_bottle");
    expect(drawer.lastRenderKey()).toContain("beer:1");
    expect(recorded.fillStyles).toContain(CARD_PALETTE.activeTabBg);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.activeTabAccent);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.inactiveTabBg);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.hoverTileBg);
    expect(recorded.strokeStyles).toContain(CARD_PALETTE.hoverInnerRing);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.ownedBadgeBg);
    expect(recorded.texts).toContain("OWNED");
    expect(recorded.texts).not.toContain("SHORT");

    // 2. Switch to "Fun and games" with $20 non-pot -> camera ($40) and boombox ($50) are SHORT/dimmed;
    //    hovering "darts" ($20) highlights it; owning 2x "ball" shows "OWNED x2".
    engine.tapCategory("Fun and games");
    expect(engine.menu.hoveredItemId).toBeNull(); // tab switch clears prior hover
    engine.hoverTile("darts");
    world.shop.bought.push({ uid: "bought.1", item: "ball", tick: 10 }, { uid: "bought.2", item: "ball", tick: 15 });
    resetLog();
    drawer.draw(world, makeFrame(2), engine.menu, engine.availableDollars);

    expect(recorded.fillStyles).toContain(CARD_PALETTE.unaffordableBg);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.shortBadgeBg);
    expect(recorded.globalAlphas).toContain(0.45);
    expect(recorded.texts.filter((t) => t === "SHORT")).toHaveLength(2); // camera ($40), boombox ($50)
    expect(recorded.texts).toContain("OWNED x2");
    expect(recorded.fillStyles).toContain(CARD_PALETTE.hoverTileBg);

    // 3. Switch to "Bad ideas" with $20 non-pot -> 4 items > $20 are SHORT (bottle_rocket, extinguisher, clippers, tonic)
    engine.tapCategory("Bad ideas");
    engine.hoverTile("tonic"); // hovered + unaffordable
    world.shop.bought.push({ uid: "bought.1", item: "flare", tick: 20 });
    resetLog();
    drawer.draw(world, makeFrame(3), engine.menu, engine.availableDollars);

    expect(recorded.fillStyles).toContain(CARD_PALETTE.unaffordableHoverBg);
    expect(recorded.texts.filter((t) => t === "SHORT")).toHaveLength(4);
    expect(recorded.texts).toContain("OWNED");

    // 4. Detail view of an owned item ("flare") shows OWNED badge alongside price
    engine.tapTile("flare");
    expect(engine.menu.hoveredItemId).toBeNull();
    resetLog();
    drawer.draw(world, makeFrame(4), engine.menu, engine.availableDollars);
    expect(recorded.texts).toContain("Road flare");
    expect(recorded.texts).toContain("OWNED");
    expect(recorded.fillStyles).toContain(CARD_PALETTE.ownedBadgeBg);

    drawer.dispose();
  });

  it("audits all 18 catalog items: purchase validation (sufficient & insufficient), sound/event hooks, collision-free 3D prop mount, and leak-free nightOver/onNewNight teardown", () => {
    expect(SHOP_ITEMS).toHaveLength(18);
    const serveTicks =
      secondsToTicks(REACH_UNDER_SECONDS) + secondsToTicks(SLIDE_ACROSS_SECONDS) + 5;

    const collectResources = (root: THREE.Object3D) => {
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.geometry) geometries.add(mesh.geometry);
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m) continue;
          materials.add(m);
          const std = m as THREE.MeshStandardMaterial;
          if (std.map) textures.add(std.map);
        }
      });
      return { geometries, materials, textures };
    };

    // Part A: Full per-item lifecycle audit for every single one of the 18 catalog items
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });
    const world = makeWorldWithHouseCard();

    for (let i = 0; i < SHOP_ITEMS.length; i++) {
      const item = SHOP_ITEMS[i];

      // 1. Insufficient funds check (non-pot dollars strictly below price, even with $100 in the pot)
      const shortStacks = Math.max(0, Math.floor((item.price - 1) / config.game.stackValue));
      const shortEngine = createShopEngine({
        config,
        startTick: 0,
        wallet: { looseStacks: shortStacks, rolls: 0, potDollars: 100 },
      });
      shortEngine.pickUpCard();
      shortEngine.tapCategory(item.category);
      shortEngine.tapTile(item.id);
      const shortDetail = shortEngine.getDetailView();
      expect(shortDetail?.canBuy, `${item.id} should not be buyable when short`).toBe(false);
      expect(shortDetail?.buyStruckThrough, `${item.id} BUY should be struck through`).toBe(true);

      const denied = shortEngine.tapBuy();
      expect(denied.menu.blockedReason, `${item.id} denied reason`).toBe("insufficient_funds");
      expect(denied.order, `${item.id} should not enqueue order when short`).toBeNull();
      expect(denied.menu.events, `${item.id} should raise buy.short`).toContain("buy.short");
      expect(denied.menu.sounds, `${item.id} should emit menu.tap`).toContain("menu.tap");
      expect(shortEngine.availableDollars).toBe(shortStacks * config.game.stackValue);

      // 2. Sufficient funds purchase -> sound hooks -> delivery event -> 3D prop mount
      const engine = createShopEngine({
        config,
        startTick: 0,
        wallet: { looseStacks: 10, rolls: 4, potDollars: 0 }, // $300 non-pot
      });
      let soundCursor = 0;
      const startDollars = engine.availableDollars;

      engine.pickUpCard();
      engine.tapCategory(item.category);
      engine.hoverTile(item.id);
      engine.tapTile(item.id);
      const bought = engine.tapBuy();
      expect(bought.order, `${item.id} order should enqueue`).not.toBeNull();
      expect(bought.order?.itemId).toBe(item.id);

      const { delivered } = engine.advanceTicks(serveTicks, {
        level1TalkActive: false,
        salDealing: false,
      });
      expect(delivered, `${item.id} should deliver`).toHaveLength(1);
      expect(delivered[0].itemId).toBe(item.id);
      expect(engine.availableDollars, `${item.id} bankroll deduction`).toBe(startDollars - item.price);

      // Sound hooks & raised buy.<item.id> event
      const soundIds = engine.sounds.map((s) => s.id);
      expect(soundIds, `${item.id} menu.pick`).toContain("menu.pick");
      expect(soundIds, `${item.id} menu.tap`).toContain("menu.tap");
      expect(soundIds, `${item.id} shop.under`).toContain("shop.under");
      expect(soundIds, `${item.id} shop.slide`).toContain("shop.slide");
      const eventNames = engine.raisedEvents.map((e) => e.event);
      expect(eventNames, `${item.id} buy.card`).toContain("buy.card");
      expect(eventNames, `${item.id} buy.${item.id}`).toContain(`buy.${item.id}`);

      // Sync to world and draw the model where the table put the thing
      world.sound.events.length = 0;
      soundCursor = engine.syncWorld(world, soundCursor);
      expect(world.shop.bought).toHaveLength(1);
      expect(world.shop.bought[0].item).toBe(item.id);
      expect(world.sound.events.some((e) => e.id === "shop.under")).toBe(true);
      expect(world.sound.events.some((e) => e.id === "shop.slide")).toBe(true);

      drawer.draw(world, makeFrame(i * 3 + 1), engine.menu, engine.availableDollars);
      // The thing itself (two dice, three darts) is in the room, of the kind its row in the table's list names.
      const itsThings = world.things.list.filter((t) => t.data && t.data.bought === world.shop.bought[0].uid);
      expect(itsThings, `${item.id} things`).toHaveLength(BOUGHT[item.id].count);
      for (const t of itsThings) expect(t.kind, `${item.id} kind`).toBe(BOUGHT[item.id].kind);
      // B421, point 3: every bought thing is the shop's to draw, the seven second copies too (before it the shop
      // drew none for them and this test passed them by): a model for each thing the table made for the order
      // (two dice, three darts), each on its own thing with its foot on the felt.
      expect(SHOP_DRAWN_ITEMS, item.id).toContain(item.id);
      expect(drawer.activePropsGroup.children, `${item.id} mounted prop`).toHaveLength(BOUGHT[item.id].count);
      for (const one of drawer.activePropsGroup.children) {
        expect(one.name).toBe(item.id === "dice" ? "shop.thing.die" : item.id === "darts" ? "shop.thing.dart" : `shop.prop.${item.id}`);
        expectModelOnThing(one, itsThings.find((t) => t.id === one.userData.thing)!, item.id);
        one.updateMatrixWorld(true);
        expect(new THREE.Box3().setFromObject(one).min.y, `${item.id} foot on the felt`).toBeCloseTo(TABLE.feltY, 4);
      }
      expect(new Set(drawer.activePropsGroup.children.map((c) => c.userData.thing)).size, `${item.id}: one model a thing`).toBe(BOUGHT[item.id].count);
      const mounted = drawer.activePropsGroup;

      // Spy on EVERY Three.js geometry, material, and texture owned by this mounted 3D prop
      const res = collectResources(mounted);
      expect(res.geometries.size, `${item.id} geometries`).toBeGreaterThan(0);
      expect(res.materials.size, `${item.id} materials`).toBeGreaterThan(0);
      const geoSpies = [...res.geometries].map((g) => vi.spyOn(g, "dispose"));
      const matSpies = [...res.materials].map((m) => vi.spyOn(m, "dispose"));
      const texSpies = [...res.textures].map((t) => vi.spyOn(t, "dispose"));

      // 3. nightOver drops unpaid queued orders without delivering for free
      engine.buyDirect(item.id);
      expect(engine.buying.queue.length).toBeGreaterThan(0);
      const afterOver = engine.advanceTicks(serveTicks, {
        level1TalkActive: false,
        salDealing: false,
        nightOver: true,
      });
      expect(afterOver.delivered, `${item.id} must not deliver after nightOver`).toHaveLength(0);
      expect(engine.buying.queue.filter((o) => !o.paid)).toHaveLength(0);

      // 4. onNewNight teardown removes prop from scene and disposes 100% of geometries/materials/textures
      engine.onNewNight();
      soundCursor = engine.syncWorld(world, soundCursor);
      drawer.draw(world, makeFrame(i * 3 + 2), engine.menu, engine.availableDollars);

      expect(world.shop.bought, `${item.id} world.shop.bought cleared`).toHaveLength(0);
      expect(drawer.activePropsGroup.children, `${item.id} activePropsGroup cleared`).toHaveLength(0);
      for (const spy of geoSpies) expect(spy, `${item.id} leaked geometry`).toHaveBeenCalledTimes(1);
      for (const spy of matSpies) expect(spy, `${item.id} leaked material`).toHaveBeenCalledTimes(1);
      for (const spy of texSpies) expect(spy, `${item.id} leaked texture`).toHaveBeenCalledTimes(1);
    }

    // Part B: all 18 bought at once: a model for each of the 21 things of the eighteen orders, each on its thing
    // (B421, point 3; it was eleven models when the seven second copies were the table's to draw).
    // (This part also measured that no two models at the shop's fixed places touched. The places are gone: where a
    // bought thing lands is the table's system's to choose and to test.)
    world.shop.bought = SHOP_ITEMS.map((item, idx) => ({ uid: `bought.${idx + 1}`, item: item.id, tick: 100 + idx }));
    drawer.draw(
      world,
      makeFrame(200),
      {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: null,
      },
      200,
    );
    expect(drawnCountOf(world.shop.bought)).toBe(21);
    expect(drawer.activePropsGroup.children).toHaveLength(21);
    for (const model of drawer.activePropsGroup.children) {
      const thing = world.things.list.find((t) => t.id === model.userData.thing)!;
      expect(thing, model.name).toBeDefined();
      // B421, point 3: one die and one dart are models of their own names (the order's model was the pair, the three).
      const item = thing.data.item as string;
      expect(model.name).toBe(item === "dice" ? "shop.thing.die" : item === "darts" ? "shop.thing.dart" : `shop.prop.${item}`);
      expectModelOnThing(model, thing, model.name);
    }

    // Final drawer.dispose() cleans up all remaining mounted props, card geometry/materials, and canvas texture
    const remainingRes = collectResources(drawer.group);
    const finalGeoSpies = [...remainingRes.geometries].map((g) => vi.spyOn(g, "dispose"));
    const finalMatSpies = [...remainingRes.materials].map((m) => vi.spyOn(m, "dispose"));
    const finalTexSpies = [...remainingRes.textures].map((t) => vi.spyOn(t, "dispose"));

    drawer.dispose();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    for (const spy of finalGeoSpies) expect(spy).toHaveBeenCalled();
    for (const spy of finalMatSpies) expect(spy).toHaveBeenCalled();
    for (const spy of finalTexSpies) expect(spy).toHaveBeenCalled();
  });
});
