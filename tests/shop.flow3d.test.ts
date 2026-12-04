import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import {
  createShopEngine,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import {
  ACTIVE_PROP_SLOTS,
  buildShopScene,
  computeHeldCardPose,
  HELD_CARD_PITCH_RAD,
  HELD_CARD_SCALE,
  OPEN_CARD_FELT_POSE,
} from "../src/shop/draw3d";

interface RecordedCanvas {
  canvas: HTMLCanvasElement;
  texts: string[];
  fillStyles: string[];
  strokeRectCalls: number;
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const texts: string[] = [];
  const fillStyles: string[] = [];
  let strokeRectCalls = 0;
  let currentFill = "";

  const ctx2d = {
    get fillStyle() {
      return currentFill;
    },
    set fillStyle(v: string) {
      currentFill = v;
      fillStyles.push(v);
    },
    strokeStyle: "",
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
    fillText: vi.fn((text: string) => {
      texts.push(text);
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

    // Verify live 3D prop spawned on ACTIVE_PROP_SLOTS[0]
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    const spawned = drawer.activePropsGroup.children[0];
    expect(spawned.name).toBe("shop.prop.tonic");
    expect(spawned.position.x).toBeCloseTo(ACTIVE_PROP_SLOTS[0].x, 5);
    expect(spawned.position.y).toBeCloseTo(TABLE.feltY, 5);
    expect(spawned.position.z).toBeCloseTo(ACTIVE_PROP_SLOTS[0].z, 5);
    expect(spawned.rotation.y).toBeCloseTo(ACTIVE_PROP_SLOTS[0].yaw, 5);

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
    const faceMat = (drawer.cardMesh.material as THREE.MeshStandardMaterial[])[2];
    const texDispose = vi.spyOn(faceMat.map!, "dispose");

    drawer.dispose();
    expect(cardGeoDispose).toHaveBeenCalledTimes(1);
    expect(texDispose).toHaveBeenCalled();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();
    expect(() => drawer.dispose()).not.toThrow();
    expect(() => syncAndDraw(9)).not.toThrow();
  });
});
