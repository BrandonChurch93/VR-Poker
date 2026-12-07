// Pass 26 — Shop Corrupt-Input, Prototype-Key, Negative/NaN Bankroll & Rapid-Spam Resilience Audit.
// Stress-tests ShopEngine, ShopSystem, buildShopScene (buildShop3D), buildShopPropMesh, and HouseCard
// across both `film` and `rough` tiers against corrupt ticks/positions, corrupt bankrolls, unknown &
// prototype-key IDs, and 1,000-tick rapid churn with exact recovery on the next valid tick.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, Inputs, Stage, Vec3, World } from "../src/core/world";
import { emptyWorld } from "../src/core/world";
import type { ManName, TableView } from "../src/game/events";
import { shell as roomShell } from "../src/scenes/room/index";
import { SEATS, TABLE } from "../src/scenes/table/layout";
import {
  nonPotDollars,
  nonPotStacks,
  placePurchaseOrder,
  takePayment,
  type PlayerWallet,
} from "../src/shop/buying";
import {
  applyHouseCardHoverHit,
  getHouseCardLayout,
  hitTestHouseCardUv,
  navigateHouseCard,
  updateHouseCardHoverFromUv,
} from "../src/shop/card";
import {
  findShopItem,
  isAlwaysComeBack,
  isValidShopCategory,
  itemsInCategory,
  normalizeComeBackKind,
  secondsToTicks,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  type ShopCategory,
  type ShopItemId,
} from "../src/shop/catalog";
import {
  applyFrost,
  applySoot,
  applyWet,
  createRecoveryState,
  isManFrosted,
  isManSooty,
  isManWet,
  registerDisplacedObject,
  stepRecovery,
} from "../src/shop/comeback";
import {
  buildHouseCardRenderKey,
  buildShopScene,
  CARD_HEIGHT_M,
  CARD_THICKNESS_M,
  CARD_WIDTH_M,
  computeHeldCardPose,
  OPEN_CARD_FELT_POSE,
  raycastHouseCard,
  renderHouseCardCanvas,
  type ShopSceneDrawer,
} from "../src/shop/draw3d";
import {
  canAffordItem,
  createHouseCardState,
  getExpandedDetailView,
  getVisibleTiles,
  hoverItemTile,
  tapBuyButton,
  tapCategoryTab,
  tapItemTile,
} from "../src/shop/menu";
import { buildShopPropMesh } from "../src/shop/props3d";
import { shopSystem } from "../src/shop/system";

const TIERS: readonly Stage["tier"][] = ["film", "rough"] as const;
const CORRUPT_NUMBERS: readonly number[] = [
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  1e18,
  -1e18,
  -1,
  -999_999,
];
const PROTOTYPE_AND_BAD_KEYS: readonly string[] = [
  "__proto__",
  "constructor",
  "toString",
  "valueOf",
  "hasOwnProperty",
  "",
  "unknown_shop_item_xyz",
];

const emptyInputs = (presses: readonly string[] = []): Inputs =>
  ({
    presses: [...presses],
  }) as unknown as Inputs;

const makeFrame = (frame = 0): FrameInfo =>
  ({
    frame,
    dt: 1 / 60,
    t: frame / 60,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeView = (opts: {
  looseStacks?: number;
  rolls?: number;
  potDollars?: number;
  youDollars?: number;
  bankroll?: unknown;
  omitPlayer?: boolean;
} = {}): TableView => {
  const looseStacks = opts.looseStacks ?? 10;
  const rolls = opts.rolls ?? 2;
  const youDollars =
    opts.youDollars ?? looseStacks * config.game.stackValue + rolls * config.game.rollValue;
  const base = {
    hand: 1,
    stage: "idle",
    potDollars: opts.potDollars ?? 0,
    toCallDollars: 0,
    minRaiseDollars: 10,
    turn: null,
    dealer: "Sal",
    board: [],
    seats: {
      You: { dollars: youDollars, inPot: 0, folded: false, allIn: false, cards: [] },
      Sal: { dollars: 200, inPot: 0, folded: false, allIn: false, cards: [] },
      Vince: { dollars: 200, inPot: 0, folded: false, allIn: false, cards: [] },
      Donnie: { dollars: 200, inPot: 0, folded: false, allIn: false, cards: [] },
    },
    player: {
      looseStacks,
      rolls,
      legal: [],
    },
  } as unknown as TableView;
  if (opts.omitPlayer) {
    (base as unknown as Record<string, unknown>).player = null;
  }
  if ("bankroll" in opts) {
    (base as unknown as Record<string, unknown>).bankroll = opts.bankroll;
  }
  return base;
};

const makeStageAndCtx = (tier: Stage["tier"]): { stage: Stage; ctx: Ctx } => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = {
    scene,
    root,
    tier,
    standIn: vi.fn(),
  } as unknown as Stage;
  const ctx = { config } as unknown as Ctx;
  return { stage, ctx };
};

const makeMockCanvasFactory = () => {
  const noop = () => {};
  const ctx2d = {
    save: noop,
    restore: noop,
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    fill: noop,
    stroke: noop,
    clip: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    fillText: noop,
    strokeText: noop,
    setLineDash: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
    measureText: (t: string) => ({ width: String(t).length * 8 }),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
  } as unknown as CanvasRenderingContext2D;
  return (width: number, height: number): HTMLCanvasElement =>
    ({
      width,
      height,
      getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
    }) as unknown as HTMLCanvasElement;
};

const makeWorldWithHouseCard = (view?: TableView): World => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.game.view = view ?? makeView();
  world.things.list.push({
    id: "house_card_0",
    kind: "house_card",
    where: "table",
    heldBy: null,
    p: [0.16, TABLE.feltY, 0.28],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    owner: "You",
    data: {},
  });
  return world;
};

const assertNoNaNInScene = (root: THREE.Object3D): void => {
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    expect(Number.isFinite(obj.position.x)).toBe(true);
    expect(Number.isFinite(obj.position.y)).toBe(true);
    expect(Number.isFinite(obj.position.z)).toBe(true);
    expect(Number.isFinite(obj.quaternion.x)).toBe(true);
    expect(Number.isFinite(obj.quaternion.y)).toBe(true);
    expect(Number.isFinite(obj.quaternion.z)).toBe(true);
    expect(Number.isFinite(obj.quaternion.w)).toBe(true);
    expect(Number.isFinite(obj.scale.x)).toBe(true);
    expect(Number.isFinite(obj.scale.y)).toBe(true);
    expect(Number.isFinite(obj.scale.z)).toBe(true);
    for (const el of obj.matrixWorld.elements) {
      expect(Number.isFinite(el)).toBe(true);
    }
  });
};

const assertFiniteVec3InRoom = (at: readonly number[] | null): void => {
  if (at === null) return;
  expect(at.length).toBe(3);
  for (const c of at) expect(Number.isFinite(c)).toBe(true);
  expect(at[0]).toBeGreaterThanOrEqual(roomShell.xLeft - 1e-6);
  expect(at[0]).toBeLessThanOrEqual(roomShell.xRight + 1e-6);
  expect(at[1]).toBeGreaterThanOrEqual(-1e-6);
  expect(at[1]).toBeLessThanOrEqual(roomShell.ceiling + 1e-6);
  expect(at[2]).toBeGreaterThanOrEqual(roomShell.zBack - 1e-6);
  expect(at[2]).toBeLessThanOrEqual(roomShell.zOutside + 1e-6);
};

const makeRayToCardUv = (
  cardMesh: THREE.Mesh,
  u: number,
  v: number,
): THREE.Raycaster => {
  cardMesh.updateMatrixWorld(true);
  // The card's rectangle, by its own numbers: the plate is no box since its corners are round (B1978, 3).
  const w = CARD_WIDTH_M;
  const d = CARD_HEIGHT_M;
  const localHit = new THREE.Vector3(
    (u - 0.5) * w,
    CARD_THICKNESS_M * 0.5,
    (0.5 - v) * d,
  );
  const worldHit = localHit.clone().applyMatrix4(cardMesh.matrixWorld);
  const worldNormal = new THREE.Vector3(0, 1, 0)
    .transformDirection(cardMesh.matrixWorld)
    .normalize();
  const origin = worldHit.clone().addScaledVector(worldNormal, 0.35);
  const dir = worldHit.clone().sub(origin).normalize();
  return new THREE.Raycaster(origin, dir);
};

describe("Pass 26 — Shop Corrupt-Input, Prototype-Key, Negative/NaN Bankroll & Rapid-Spam Resilience", () => {
  describe.each(TIERS)("corrupt ticks and player/head/wrist/card positions [%s tier]", (tier) => {
    it("survives NaN, +/-Infinity, 1e18, and negative ticks & positions across ShopEngine, ShopSystem, buildShopScene, and HouseCard, and recovers cleanly on the next valid tick", () => {
      const { stage, ctx } = makeStageAndCtx(tier);
      const drawer: ShopSceneDrawer = buildShopScene(stage, ctx, {
        createCanvas: makeMockCanvasFactory(),
      });
      const system = shopSystem();
      const world = makeWorldWithHouseCard(makeView({ looseStacks: 10, rolls: 2 }));
      system.init(world, ctx);
      const engine = system.engine();

      // Advance to a known valid tick first.
      system.step(world, emptyInputs(["shop.card.pick"]), 10, ctx);
      expect(engine.tick).toBe(11);

      const frame = makeFrame(11);
      const corruptPosList: readonly Vec3[] = [
        [Number.NaN, Number.NaN, Number.NaN],
        [Number.POSITIVE_INFINITY, 1.2, 0.5],
        [Number.NEGATIVE_INFINITY, -1e18, 1e18],
        [1e18, 1e18, 1e18],
        [-1e18, -50, -1e18],
      ];

      // 1. Corrupt ticks in ShopSystem.step and direct ShopEngine mutation.
      for (const badTick of CORRUPT_NUMBERS) {
        expect(() => system.step(world, emptyInputs(["shop.tile:beer"]), badTick, ctx)).not.toThrow();
        expect(Number.isFinite(engine.tick)).toBe(true);
        expect(engine.tick).toBeGreaterThanOrEqual(0);
        expect(engine.tick).toBeLessThanOrEqual(1_000_000_000_000);

        engine.tick = badTick;
        expect(() => engine.step()).not.toThrow();
        expect(() => engine.advanceTicks(badTick)).not.toThrow();
        expect(() => engine.displaceObject("cards_0", "cards")).not.toThrow();
        expect(Number.isFinite(engine.tick)).toBe(true);
        expect(engine.tick).toBeGreaterThanOrEqual(0);
      }

      // 2. Corrupt head, wrist, and house_card positions/quaternions in draw3d & HouseCard.
      const hc = world.things.list.find((t) => t.kind === "house_card")!;
      for (const badPos of corruptPosList) {
        // Held in left & right hands with corrupt wrist + head.
        world.hands.head.p = [...badPos];
        world.hands.left.wrist.p = [...badPos];
        world.hands.right.wrist.p = [...badPos];

        hc.heldBy = "left";
        expect(() => drawer.draw(world, frame, engine.menu, engine.availableDollars)).not.toThrow();
        assertNoNaNInScene(drawer.group);

        hc.heldBy = "right";
        expect(() => drawer.draw(world, frame, engine.menu, engine.availableDollars)).not.toThrow();
        assertNoNaNInScene(drawer.group);

        // Resting on felt with corrupt card position & corrupt/zero quaternion.
        hc.heldBy = null;
        engine.menu.open = false;
        hc.p = [...badPos];
        hc.q = [Number.NaN, Number.POSITIVE_INFINITY, 0, 0];
        expect(() => drawer.draw(world, frame, engine.menu, engine.availableDollars)).not.toThrow();
        assertNoNaNInScene(drawer.group);

        // Direct computeHeldCardPose + raycastHouseCard with corrupt inputs.
        const poseL = computeHeldCardPose("left", badPos, badPos);
        const poseR = computeHeldCardPose("right", badPos, badPos);
        for (const v of [...poseL.p, ...poseL.rot, poseL.scale, ...poseR.p, ...poseR.rot, poseR.scale]) {
          expect(Number.isFinite(v)).toBe(true);
        }

        const badRay = new THREE.Raycaster(
          new THREE.Vector3(badPos[0], badPos[1], badPos[2]),
          new THREE.Vector3(Number.NaN, -1, 0),
        );
        expect(drawer.hitTestRay(badRay, engine.menu).kind).toBe("none");
        expect(drawer.hoverFromRay(badRay, engine.menu).kind).toBe("none");

        // Trigger a sound positioned from player head (Donnie's cheek/shoulder) with corrupt head.
        engine.handOnMan({ kind: "slap", man: "Donnie" });
        engine.syncWorld(world);
        for (const ev of world.sound.events) {
          assertFiniteVec3InRoom(ev.at);
        }
      }

      // 3. Corrupt UVs on HouseCard hit-test helpers.
      for (const badU of CORRUPT_NUMBERS) {
        expect(hitTestHouseCardUv(badU, 0.5, engine.menu).kind).toBe("none");
        expect(hitTestHouseCardUv(0.5, badU, engine.menu).kind).toBe("none");
        expect(updateHouseCardHoverFromUv(engine.menu, badU, badU).kind).toBe("none");
      }

      // 4. Exact recovery on the next valid tick and valid head/wrist/card pose.
      world.hands.head.p = [0, config.seat.eyeHeightM, SEATS.You.at[1]];
      world.hands.left.wrist.p = [-0.14, TABLE.feltY + 0.08, 0.52];
      world.hands.right.wrist.p = [0.14, TABLE.feltY + 0.08, 0.52];
      hc.p = [0.16, TABLE.feltY, 0.28];
      hc.q = [0, 0, 0, 1];
      hc.heldBy = null;

      system.step(world, emptyInputs(["shop.category:Buy it again"]), 500, ctx);
      expect(engine.tick).toBe(501);
      expect(engine.menu.open).toBe(true);
      expect(engine.menu.category).toBe("Buy it again");

      drawer.draw(world, makeFrame(501), engine.menu, engine.availableDollars);
      assertNoNaNInScene(drawer.group);
      expect(drawer.cardMesh.position.x).toBeCloseTo(OPEN_CARD_FELT_POSE.p[0], 5);
      expect(drawer.cardMesh.position.y).toBeCloseTo(OPEN_CARD_FELT_POSE.p[1], 5);
      expect(drawer.cardMesh.position.z).toBeCloseTo(OPEN_CARD_FELT_POSE.p[2], 5);

      // Raycast recovers cleanly on the first tile of the active grid.
      const layout = getHouseCardLayout(engine.menu, config);
      const firstTile = layout.tiles[0];
      const cx = (firstTile.uv[0] + firstTile.uv[2]) * 0.5;
      const cy = (firstTile.uv[1] + firstTile.uv[3]) * 0.5;
      const ray = makeRayToCardUv(drawer.cardMesh, cx, cy);
      const hit = raycastHouseCard(ray, drawer.cardMesh, engine.menu, config);
      expect(hit.kind).toBe("tile");
      expect(hit.id).toBe(firstTile.id);

      drawer.dispose();
    });
  });

  describe.each(TIERS)("NaN, Infinity, and negative bankroll resilience [%s tier]", (tier) => {
    it("produces zero ghost purchases and zero NaN bankroll corruption, then recovers cleanly on the next valid bankroll tick", () => {
      const { stage, ctx } = makeStageAndCtx(tier);
      const drawer = buildShopScene(stage, ctx, { createCanvas: makeMockCanvasFactory() });
      const system = shopSystem();
      const world = makeWorldWithHouseCard(makeView({ looseStacks: 10, rolls: 2 }));
      system.init(world, ctx);
      const engine = system.engine();
      const frame = makeFrame(1);

      const corruptBankrolls: readonly number[] = [
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
        -10,
        -999_999,
        1e308,
      ];

      let tick = 1;
      for (const badVal of corruptBankrolls) {
        // Case A: corrupt world.game.view.bankroll while player piles look positive -> must block purchase.
        world.game.view = makeView({ looseStacks: 10, rolls: 2, bankroll: badVal });
        system.step(world, emptyInputs(["shop.buy:lighter"]), tick++, ctx);
        expect(engine.buying.queue.length).toBe(0);
        expect(engine.buying.purchaseHistory.length).toBe(0);
        expect(world.shop.spends.length).toBe(0);
        expect(world.shop.bought.length).toBe(0);
        expect(Number.isFinite(engine.availableDollars)).toBe(true);
        expect(engine.availableDollars).toBe(0);

        // Case B: corrupt view.player.looseStacks / rolls / potDollars.
        world.game.view = makeView({
          looseStacks: badVal,
          rolls: badVal,
          potDollars: badVal,
        });
        system.step(world, emptyInputs(["shop.buy:beer"]), tick++, ctx);
        expect(engine.buying.queue.length).toBe(0);
        expect(engine.buying.purchaseHistory.length).toBe(0);
        expect(world.shop.spends.length).toBe(0);
        expect(Number.isFinite(engine.wallet.looseStacks)).toBe(true);
        expect(Number.isFinite(engine.wallet.rolls)).toBe(true);
        expect(Number.isFinite(engine.wallet.potDollars)).toBe(true);
        expect(engine.wallet.looseStacks).toBeGreaterThanOrEqual(0);
        expect(engine.wallet.rolls).toBeGreaterThanOrEqual(0);
        expect(engine.wallet.potDollars).toBeGreaterThanOrEqual(0);

        // Case C: missing view.player with corrupt seats.You.dollars.
        world.game.view = makeView({ omitPlayer: true, youDollars: badVal, potDollars: badVal });
        system.step(world, emptyInputs(["shop.buy:glass"]), tick++, ctx);
        expect(engine.buying.queue.length).toBe(0);
        expect(world.shop.spends.length).toBe(0);
        expect(Number.isFinite(engine.availableDollars)).toBe(true);

        // Case D: direct buying / menu / HouseCard calls with corrupt bankroll.
        const wallet: PlayerWallet = { looseStacks: badVal, rolls: badVal, potDollars: badVal };
        expect(Number.isFinite(nonPotDollars(wallet))).toBe(true);
        expect(Number.isFinite(nonPotStacks(wallet))).toBe(true);
        const payRes = takePayment(wallet, 10);
        expect(payRes.ok).toBe(false);
        expect(Number.isFinite(wallet.looseStacks)).toBe(true);
        expect(Number.isFinite(wallet.rolls)).toBe(true);
        expect(Number.isFinite(wallet.potDollars)).toBe(true);

        expect(canAffordItem("lighter", badVal)).toBe(false);
        const card = createHouseCardState();
        tapItemTile(card, "lighter");
        const detail = getExpandedDetailView(card, badVal);
        expect(detail?.canBuy).toBe(false);
        expect(detail?.buyStruckThrough).toBe(true);
        const tapRes = tapBuyButton(card, badVal);
        expect(tapRes.purchaseRequest).toBeUndefined();
        expect(tapRes.blockedReason).toBe("insufficient_funds");

        for (const tile of getVisibleTiles(card, badVal)) {
          expect(tile.affordable).toBe(false);
        }

        // Rendering the house card with corrupt bankroll produces finite canvas & 3D scene.
        const canvas = makeMockCanvasFactory()(512, 320);
        expect(() => renderHouseCardCanvas(canvas, engine.menu, badVal, config)).not.toThrow();
        expect(() => drawer.draw(world, frame, engine.menu, badVal)).not.toThrow();
        assertNoNaNInScene(drawer.group);
      }

      // Recovery on the next valid bankroll tick: purchase succeeds cleanly.
      world.game.view = makeView({ looseStacks: 5, rolls: 1, potDollars: 20 });
      system.step(world, emptyInputs(["shop.buy:lighter"]), tick++, ctx);
      expect(engine.availableDollars).toBeGreaterThanOrEqual(0);
      expect(engine.buying.queue.length).toBe(1);
      expect(engine.buying.queue[0].itemId).toBe("lighter");

      drawer.dispose();
    });
  });

  describe.each(TIERS)("unknown and prototype-key item IDs, tabs, men, and events [%s tier]", (tier) => {
    it("rejects __proto__, constructor, toString, and empty keys safely with zero prototype pollution and zero ghost purchases", () => {
      const { stage, ctx } = makeStageAndCtx(tier);
      const drawer = buildShopScene(stage, ctx, { createCanvas: makeMockCanvasFactory() });
      const system = shopSystem();
      const world = makeWorldWithHouseCard(makeView({ looseStacks: 10, rolls: 2 }));
      system.init(world, ctx);
      const engine = system.engine();
      const frame = makeFrame(1);

      // Pre-select a valid item in detail view so we also prove buyDirect("__proto__") never ghost-buys it!
      engine.tapTile("lighter");
      expect(engine.menu.view).toBe("detail");
      expect(engine.menu.selectedItemId).toBe("lighter");

      const rec = createRecoveryState();

      for (const badKey of PROTOTYPE_AND_BAD_KEYS) {
        // Catalog helpers.
        expect(normalizeComeBackKind(badKey)).toBeNull();
        expect(isAlwaysComeBack(badKey)).toBe(false);
        expect(findShopItem(badKey)).toBeNull();
        expect(isValidShopCategory(badKey)).toBe(false);
        expect(itemsInCategory(badKey as ShopCategory)).toEqual([]);

        // Menu / HouseCard helpers.
        expect(canAffordItem(badKey as ShopItemId, 500)).toBe(false);
        expect(tapCategoryTab(engine.menu, badKey as ShopCategory).sounds).toEqual([]);
        expect(tapItemTile(engine.menu, badKey as ShopItemId).sounds).toEqual([]);
        expect(() => hoverItemTile(engine.menu, badKey as ShopItemId)).not.toThrow();
        expect(
          applyHouseCardHoverHit(engine.menu, { kind: "tile", id: badKey }),
        ).toBeUndefined();
        expect(
          navigateHouseCard(engine.menu, badKey as never).changed,
        ).toBe(false);

        // Buying & ShopEngine direct methods.
        const orderRes = placePurchaseOrder(
          engine.buying,
          engine.wallet,
          badKey as ShopItemId,
          engine.tick,
        );
        expect(orderRes.payment.ok).toBe(false);
        expect(orderRes.order).toBeNull();

        const directRes = engine.buyDirect(badKey as ShopItemId);
        expect(directRes.order).toBeNull();
        expect(directRes.payment).toBeNull();
        expect(engine.buying.queue.length).toBe(0);

        expect(() => engine.tapCategory(badKey as ShopCategory)).not.toThrow();
        expect(() => engine.tapTile(badKey as ShopItemId)).not.toThrow();
        expect(() => engine.hoverTile(badKey as ShopItemId)).not.toThrow();
        expect(() => engine.displaceObject(badKey, badKey)).not.toThrow();

        // Hands-on-men & item use triggers with unknown/prototype-key kinds, items, and men.
        expect(() =>
          engine.handOnMan({ kind: badKey as never, man: badKey as ManName }),
        ).not.toThrow();
        expect(() =>
          engine.handOnMan({ kind: "slap", man: badKey as ManName }),
        ).not.toThrow();
        expect(() =>
          engine.useItem({ item: badKey as never, kind: badKey as never } as never),
        ).not.toThrow();
        expect(() =>
          engine.useItem({ item: "tonic", kind: "shake_on_man", man: badKey as ManName }),
        ).not.toThrow();
        expect(() =>
          engine.useItem({
            item: "hairspray",
            kind: "spray",
            stream: false,
            men: [badKey as ManName],
          }),
        ).not.toThrow();
        expect(() =>
          engine.useItem({
            item: "extinguisher",
            kind: "blast",
            men: [badKey as ManName],
          }),
        ).not.toThrow();
        expect(() =>
          engine.useItem({
            item: "camera",
            kind: "snap",
            centerMan: badKey as ManName,
          }),
        ).not.toThrow();

        // Comeback man-state helpers.
        expect(() => applyFrost(rec, badKey as ManName, 10)).not.toThrow();
        expect(() => applySoot(rec, badKey as ManName, 10)).not.toThrow();
        expect(() => applyWet(rec, badKey as ManName, 10)).not.toThrow();
        expect(isManFrosted(rec, badKey as ManName, 10)).toBe(false);
        expect(isManSooty(rec, badKey as ManName, 10)).toBe(false);
        expect(isManWet(rec, badKey as ManName, 10)).toBe(false);
        expect(registerDisplacedObject(rec, badKey, badKey, 10)).toBeNull();
        expect(() => stepRecovery(rec, 11)).not.toThrow();

        // ShopSystem presses with prototype/unknown keys.
        system.step(
          world,
          emptyInputs([
            `shop.category:${badKey}`,
            `shop.tile:${badKey}`,
            `shop.buy:${badKey}`,
            `shop.nav:${badKey}`,
          ]),
          engine.tick + 1,
          ctx,
        );
        expect(engine.buying.queue.length).toBe(0);
        expect(world.shop.spends.length).toBe(0);

        // 3D prop builder & draw3d with corrupt/prototype-key bought list and menu state.
        const prop = buildShopPropMesh(badKey as ShopItemId);
        expect(prop).toBeInstanceOf(THREE.Group);
        assertNoNaNInScene(prop);

        world.shop.bought = [{ uid: "bought.1", item: badKey, tick: 1 }];
        const corruptCardState = {
          ...createHouseCardState(),
          open: true,
          category: badKey as ShopCategory,
          selectedItemId: badKey as ShopItemId,
          hoveredItemId: badKey as ShopItemId,
        };
        const canvas = makeMockCanvasFactory()(512, 320);
        expect(() =>
          renderHouseCardCanvas(canvas, corruptCardState, 100, config, {
            ownedCounts: { [badKey]: 2 } as Partial<Record<ShopItemId, number>>,
          }),
        ).not.toThrow();
        expect(
          typeof buildHouseCardRenderKey(corruptCardState, 100, {
            [badKey]: 2,
          } as Partial<Record<ShopItemId, number>>),
        ).toBe("string");
        expect(() => drawer.draw(world, frame, corruptCardState, 100)).not.toThrow();
        assertNoNaNInScene(drawer.group);
      }

      // Verify Object.prototype was never polluted.
      expect(({} as Record<string, unknown>).frostedUntilTick).toBeUndefined();
      expect(({} as Record<string, unknown>).sootyUntilTick).toBeUndefined();
      expect(({} as Record<string, unknown>).wetUntilTick).toBeUndefined();

      // Verify secondsToTicks guards corrupt inputs.
      expect(secondsToTicks(Number.NaN)).toBe(1);
      expect(secondsToTicks(Number.POSITIVE_INFINITY)).toBe(1);
      expect(secondsToTicks(Number.NEGATIVE_INFINITY)).toBe(1);

      drawer.dispose();
    });
  });

  describe.each(TIERS)("rapid 1,000-tick spam & exact recovery [%s tier]", (tier) => {
    it("handles 1,000 ticks of rapid tab switches, buy attempts, use triggers, and hover/raycast churn with 0 exceptions, 0 NaN matrices/coords, and exact recovery", () => {
      const { stage, ctx } = makeStageAndCtx(tier);
      const drawer = buildShopScene(stage, ctx, { createCanvas: makeMockCanvasFactory() });
      const system = shopSystem();
      const world = makeWorldWithHouseCard(makeView({ looseStacks: 10, rolls: 2 }));
      system.init(world, ctx);
      const engine = system.engine();
      const hc = world.things.list.find((t) => t.kind === "house_card")!;

      const itemIds = SHOP_ITEMS.map((it) => it.id);
      const men: readonly ManName[] = ["Sal", "Vince", "Donnie"];
      let exceptions = 0;

      for (let i = 0; i < 1000; i++) {
        try {
          const isCorruptBankrollTick = i % 37 === 0;
          const isCorruptTick = i % 53 === 0;
          const isCorruptPoseTick = i % 41 === 0;

          if (isCorruptBankrollTick) {
            const badMoney = CORRUPT_NUMBERS[i % CORRUPT_NUMBERS.length];
            world.game.view = makeView({
              looseStacks: badMoney,
              rolls: badMoney,
              potDollars: badMoney,
              bankroll: badMoney,
            });
          } else {
            world.game.view = makeView({ looseStacks: 10, rolls: 2, potDollars: 30 });
          }

          if (isCorruptPoseTick) {
            const bad = CORRUPT_NUMBERS[i % CORRUPT_NUMBERS.length];
            world.hands.head.p = [bad, bad, bad];
            world.hands.left.wrist.p = [bad, 0.8, 0.5];
            world.hands.right.wrist.p = [0.14, bad, 0.5];
            hc.p = [bad, TABLE.feltY, 0.28];
            hc.q = [bad, 0, 0, 0];
          } else {
            world.hands.head.p = [0, config.seat.eyeHeightM, SEATS.You.at[1]];
            world.hands.left.wrist.p = [-0.14, TABLE.feltY + 0.08, 0.52];
            world.hands.right.wrist.p = [0.14, TABLE.feltY + 0.08, 0.52];
            hc.p = [0.16, TABLE.feltY, 0.28];
            hc.q = [0, 0, 0, 1];
          }

          hc.heldBy = i % 3 === 0 ? "left" : i % 3 === 1 ? "right" : null;

          // Build mixed valid + prototype-key presses every tick.
          const presses: string[] = [];
          const cat = SHOP_CATEGORIES[i % SHOP_CATEGORIES.length];
          const item = itemIds[i % itemIds.length];
          const badKey = PROTOTYPE_AND_BAD_KEYS[i % PROTOTYPE_AND_BAD_KEYS.length];

          if (i % 2 === 0) presses.push(`shop.category:${cat}`);
          if (i % 5 === 0) presses.push(`shop.category:${badKey}`);
          if (i % 3 === 0) presses.push(`shop.tile:${item}`);
          if (i % 7 === 0) presses.push(`shop.buy:${badKey}`);
          if (i % 11 === 0) presses.push(`shop.buy:${item}`);
          if (i % 13 === 0) presses.push("shop.back");

          const tickArg = isCorruptTick ? CORRUPT_NUMBERS[i % CORRUPT_NUMBERS.length] : i + 1;
          const prevQueueLen = engine.buying.queue.length;
          system.step(world, emptyInputs(presses), tickArg, ctx);

          // During corrupt bankroll ticks, zero new orders may be queued.
          if (isCorruptBankrollTick) {
            expect(engine.buying.queue.length).toBeLessThanOrEqual(prevQueueLen);
          }

          // Rapid item use & hands-on-men triggers.
          const targetMan = men[i % men.length];
          if (i % 4 === 0) {
            engine.useItem({ item: "lighter", kind: "flick" });
          } else if (i % 4 === 1) {
            engine.useItem({ item: "boombox", kind: i % 8 === 1 ? "play" : "stop" });
          } else if (i % 4 === 2) {
            engine.handOnMan({ kind: "pat", man: targetMan });
          } else {
            engine.useItem({ item: badKey as never, kind: badKey as never } as never);
          }

          // Draw 3D scene & churn raycast/hover.
          drawer.draw(world, makeFrame(i), engine.menu, engine.availableDollars);

          if (i % 10 === 0) {
            const u = ((i * 17) % 100) / 100;
            const v = ((i * 31) % 100) / 100;
            const ray = isCorruptPoseTick
              ? new THREE.Raycaster(
                  new THREE.Vector3(Number.NaN, 1, 0),
                  new THREE.Vector3(0, -1, 0),
                )
              : makeRayToCardUv(drawer.cardMesh, u, v);
            drawer.hoverFromRay(ray, engine.menu);
          }

          // Spot-check matrix & spatial sound finiteness every 25 ticks (and on all corrupt ticks).
          if (isCorruptPoseTick || isCorruptTick || i % 25 === 0) {
            assertNoNaNInScene(drawer.group);
          }
        } catch {
          exceptions += 1;
        }
      }

      expect(exceptions).toBe(0);
      assertNoNaNInScene(drawer.group);
      expect(Number.isFinite(engine.tick)).toBe(true);
      expect(Number.isFinite(engine.availableDollars)).toBe(true);
      expect(engine.availableDollars).toBeGreaterThanOrEqual(0);
      for (const ev of world.sound.events) {
        assertFiniteVec3InRoom(ev.at);
      }

      // Exact recovery on the next valid tick after 1,000-tick spam:
      // Reset to a clean valid world state, open card, switch tab, raycast, and buy & deliver an item.
      engine.buying.queue.length = 0;
      world.game.view = makeView({ looseStacks: 10, rolls: 2, potDollars: 0 });
      world.hands.head.p = [0, config.seat.eyeHeightM, SEATS.You.at[1]];
      world.hands.left.wrist.p = [-0.14, TABLE.feltY + 0.08, 0.52];
      world.hands.right.wrist.p = [0.14, TABLE.feltY + 0.08, 0.52];
      hc.p = [0.16, TABLE.feltY, 0.28];
      hc.q = [0, 0, 0, 1];
      hc.heldBy = null;

      const recoveryTick = 2000;
      system.step(world, emptyInputs(["shop.category:Fun and games"]), recoveryTick, ctx);
      expect(engine.tick).toBe(recoveryTick + 1);
      expect(engine.menu.open).toBe(true);
      expect(engine.menu.category).toBe("Fun and games");
      expect(engine.menu.view).toBe("grid");

      drawer.draw(world, makeFrame(recoveryTick), engine.menu, engine.availableDollars);
      assertNoNaNInScene(drawer.group);
      expect(drawer.cardMesh.position.x).toBeCloseTo(OPEN_CARD_FELT_POSE.p[0], 5);
      expect(drawer.cardMesh.position.y).toBeCloseTo(OPEN_CARD_FELT_POSE.p[1], 5);
      expect(drawer.cardMesh.position.z).toBeCloseTo(OPEN_CARD_FELT_POSE.p[2], 5);

      // Raycast hits the first tile in "Fun and games".
      const layout = getHouseCardLayout(engine.menu, config);
      const tile0 = layout.tiles[0];
      const hit = drawer.hitTestRay(
        makeRayToCardUv(
          drawer.cardMesh,
          (tile0.uv[0] + tile0.uv[2]) * 0.5,
          (tile0.uv[1] + tile0.uv[3]) * 0.5,
        ),
        engine.menu,
      );
      expect(hit.kind).toBe("tile");
      expect(hit.id).toBe(tile0.id);

      // Buy "dice" cleanly and verify Sal emits the spend and delivers it once game confirms money_spent.
      const beforeBought = engine.buying.purchaseHistory.length;
      system.step(world, emptyInputs(["shop.buy:dice"]), recoveryTick + 1, ctx);
      expect(engine.buying.queue.length).toBe(1);
      expect(world.shop.spends.length).toBe(1);
      expect(world.shop.spends[0].what).toBe("dice");

      const confirmedSpend = world.shop.spends[0];
      const serveTicks =
        secondsToTicks(config.shop.reachUnderSeconds) +
        secondsToTicks(config.shop.slideAcrossSeconds) +
        4;
      for (let t = 0; t < serveTicks; t++) {
        world.game.happenings =
          t === 0
            ? [
                {
                  kind: "money_spent",
                  to: confirmedSpend.to,
                  stacks: confirmedSpend.stacks,
                  what: confirmedSpend.what,
                } as never,
              ]
            : [];
        system.step(world, emptyInputs(), recoveryTick + 2 + t, ctx);
      }
      expect(engine.buying.purchaseHistory.length).toBe(beforeBought + 1);
      expect(engine.buying.purchaseHistory[engine.buying.purchaseHistory.length - 1].itemId).toBe(
        "dice",
      );

      drawer.dispose();
    });
  });
});
