import * as THREE from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import {
  emptyWorld,
  type Ctx,
  type FrameInfo,
  type Inputs,
  type Stage,
  type World,
} from "../src/core/world";
import { BOUGHT } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { thingIdsOfOrder } from "../src/shop/buying";
import {
  createShopEngine,
  HOUSE_CARD_NAV_DIRECTIONS,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  shopSystem,
  SLIDE_ACROSS_SECONDS,
  type ShopItemId,
} from "../src/shop";
import {
  buildHouseCardRenderKey,
  buildShopScene as buildShopSceneAlone,
  CARD_HEIGHT_M,
  CARD_WIDTH_M,
  navigateHouseCard,
} from "../src/shop/draw3d";
import { MAX_DRAWN_THINGS } from "../src/shop/things";
import { drawnCountOf, SHOP_DRAWN_ITEMS, tableStandIn, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven). The most
// models at once was the eighteen fixed places; it is now MAX_DRAWN_THINGS, however many things the table keeps.
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));

interface MockCanvasHandle {
  readonly canvas: HTMLCanvasElement;
  readonly getDrawOpCount: () => number;
  readonly resetDrawOpCount: () => void;
}

const makeTrackedMockCanvas = (width = 256, height = 160): MockCanvasHandle => {
  let drawOps = 0;
  const countOp = () => {
    drawOps += 1;
  };
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    save: vi.fn(countOp),
    restore: vi.fn(countOp),
    translate: vi.fn(countOp),
    scale: vi.fn(countOp),
    rotate: vi.fn(countOp),
    beginPath: vi.fn(countOp),
    closePath: vi.fn(countOp),
    moveTo: vi.fn(countOp),
    lineTo: vi.fn(countOp),
    quadraticCurveTo: vi.fn(countOp),
    arc: vi.fn(countOp),
    ellipse: vi.fn(countOp),
    fill: vi.fn(countOp),
    stroke: vi.fn(countOp),
    fillRect: vi.fn(countOp),
    strokeRect: vi.fn(countOp),
    fillText: vi.fn(countOp),
    strokeText: vi.fn(countOp),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };

  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;

  return {
    canvas,
    getDrawOpCount: () => drawOps,
    resetDrawOpCount: () => {
      drawOps = 0;
    },
  };
};

const makeStage = (tier: Stage["tier"]): Stage => {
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

const makeInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
  }) as unknown as Inputs;

const makeWorldWithHouseCard = (): World => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    where: "table",
    heldBy: null,
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    owner: "You",
    data: {},
  });
  return world;
};

const countDrawCalls = (root: THREE.Object3D): number => {
  let calls = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    if (Array.isArray(mesh.material)) {
      const groupCount = mesh.geometry?.groups?.length ?? 0;
      calls += Math.max(1, groupCount || mesh.material.length);
    } else {
      calls += 1;
    }
  });
  return calls;
};

interface ResourceSnapshot {
  readonly geometries: Set<THREE.BufferGeometry>;
  readonly materials: Set<THREE.Material>;
  readonly textures: Set<THREE.Texture>;
}

const collectResources = (root: THREE.Object3D): ResourceSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const r = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (r.geometry && r.geometry.isBufferGeometry) geometries.add(r.geometry);
    if (!r.material) return;
    const mats = Array.isArray(r.material) ? r.material : [r.material];
    for (const m of mats) {
      if (!m) continue;
      materials.add(m);
      for (const value of Object.values(m)) {
        if (value && typeof value === "object" && (value as THREE.Texture).isTexture) {
          textures.add(value as THREE.Texture);
        }
      }
    }
  });

  return { geometries, materials, textures };
};

interface GpuAuditTracker {
  readonly geoDisposals: Map<THREE.BufferGeometry, number>;
  readonly matDisposals: Map<THREE.Material, number>;
  readonly texDisposals: Map<THREE.Texture, number>;
  readonly startGeoId: number;
  readonly startMatId: number;
  readonly startTexId: number;
  /** Returns exact count of newly allocated BufferGeometry / Material / Texture instances since tracker creation. */
  readonly allocatedSinceStart: () => {
    readonly geometries: number;
    readonly materials: number;
    readonly textures: number;
  };
  /** Returns count of unique resources disposed since tracker creation (excluding internal sentinels). */
  readonly disposedSinceStart: () => {
    readonly geometries: number;
    readonly materials: number;
    readonly textures: number;
  };
  readonly restore: () => void;
}

const startGpuAuditTracker = (): GpuAuditTracker => {
  const sentinelGeos = new Set<THREE.BufferGeometry>();
  const sentinelMats = new Set<THREE.Material>();
  const sentinelTexs = new Set<THREE.Texture>();

  const nextSentinelIds = () => {
    const g = new THREE.BufferGeometry();
    const m = new THREE.MeshStandardMaterial();
    const t = new THREE.Texture();
    sentinelGeos.add(g);
    sentinelMats.add(m);
    sentinelTexs.add(t);
    const ids = {
      geoId: g.id,
      matId: (m as unknown as { id: number }).id,
      texId: t.id,
    };
    g.dispose();
    m.dispose();
    t.dispose();
    return ids;
  };

  const geoDisposals = new Map<THREE.BufferGeometry, number>();
  const matDisposals = new Map<THREE.Material, number>();
  const texDisposals = new Map<THREE.Texture, number>();

  const start = nextSentinelIds();

  const origGeoDispose = THREE.BufferGeometry.prototype.dispose;
  const origMatDispose = THREE.Material.prototype.dispose;
  const origTexDispose = THREE.Texture.prototype.dispose;

  const geoSpy = vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (
    this: THREE.BufferGeometry,
  ) {
    if (!sentinelGeos.has(this)) {
      geoDisposals.set(this, (geoDisposals.get(this) ?? 0) + 1);
    }
    return origGeoDispose.call(this);
  });
  const matSpy = vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (
    this: THREE.Material,
  ) {
    if (!sentinelMats.has(this)) {
      matDisposals.set(this, (matDisposals.get(this) ?? 0) + 1);
    }
    return origMatDispose.call(this);
  });
  const texSpy = vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (
    this: THREE.Texture,
  ) {
    if (!sentinelTexs.has(this)) {
      texDisposals.set(this, (texDisposals.get(this) ?? 0) + 1);
    }
    return origTexDispose.call(this);
  });

  // Track how many sentinels have been created after `start` so we subtract them from ID deltas.
  let extraSentinels = 0;

  return {
    geoDisposals,
    matDisposals,
    texDisposals,
    startGeoId: start.geoId,
    startMatId: start.matId,
    startTexId: start.texId,
    allocatedSinceStart() {
      extraSentinels += 1;
      const now = nextSentinelIds();
      return {
        geometries: now.geoId - start.geoId - extraSentinels,
        materials: now.matId - start.matId - extraSentinels,
        textures: now.texId - start.texId - extraSentinels,
      };
    },
    disposedSinceStart() {
      return {
        geometries: geoDisposals.size,
        materials: matDisposals.size,
        textures: texDisposals.size,
      };
    },
    restore() {
      geoSpy.mockRestore();
      matSpy.mockRestore();
      texSpy.mockRestore();
    },
  };
};

const getCardCanvasTexture = (cardMesh: THREE.Mesh): THREE.CanvasTexture => {
  // One material for the whole card since the lead's ruling B373 (one draw).
  expect(Array.isArray(cardMesh.material)).toBe(false);
  const faceMat = cardMesh.material as THREE.MeshStandardMaterial;
  expect(faceMat).toBeDefined();
  expect(faceMat.map).toBeInstanceOf(THREE.CanvasTexture);
  return faceMat.map as THREE.CanvasTexture;
};

const TIERS: readonly Stage["tier"][] = ["film", "rough"];

describe("Shop Pass 22: 1,000-Tick Zero-GPU-Allocation, Dirty-Key Caching & Rapid UI/Prop Churn Audit", () => {
  const originalDocument = globalThis.document;
  let tracker: GpuAuditTracker;

  beforeEach(() => {
    (globalThis as unknown as { document: unknown }).document = {
      createElement: (tag: string) => (tag === "canvas" ? makeTrackedMockCanvas().canvas : {}),
    };
    tracker = startGpuAuditTracker();
  });

  afterEach(() => {
    tracker.restore();
    (globalThis as unknown as { document: unknown }).document = originalDocument;
  });

  for (const tier of TIERS) {
    it(`[${tier}] steady-state 1,000-tick idle loop triggers ZERO redundant canvas repaints, ZERO texture uploads, and ZERO GPU allocations`, () => {
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const cardCanvas = makeTrackedMockCanvas(
        tier === "rough" ? 512 : 1024,
        Math.round((tier === "rough" ? 512 : 1024) * (CARD_HEIGHT_M / CARD_WIDTH_M)),
      );
      const drawer = buildShopScene(stage, ctx, {
        createCanvas: (w, h) => {
          expect(w).toBe(tier === "rough" ? 512 : 1024);
          expect(h).toBe(Math.round(w * (CARD_HEIGHT_M / CARD_WIDTH_M)));
          return cardCanvas.canvas;
        },
      });
      const engine = createShopEngine({ config, wallet: { looseStacks: 10, rolls: 2, potDollars: 0 } });
      const world = makeWorldWithHouseCard();

      // Seed 6 active bought props + open Grid View with an active hover tile so steady-state covers
      // both the printed house card and live mounted 3D props.
      world.shop.bought = SHOP_ITEMS.filter((item) => SHOP_DRAWN_ITEMS.includes(item.id)).slice(0, 6).map((item, idx) => ({
        uid: `bought.${idx + 1}`,
        item: item.id,
        tick: 10 + idx,
      }));
      engine.pickUpCard();
      engine.hoverTile("lighter");
      drawer.draw(world, makeFrame(0), engine.menu, engine.availableDollars);

      const cardTex = getCardCanvasTexture(drawer.cardMesh);
      const baseRedraws = drawer.canvasRedrawCount;
      const baseTexVersion = cardTex.version;
      const baseDrawCalls = countDrawCalls(drawer.group);
      expect(baseRedraws).toBe(1);
      expect(cardCanvas.getDrawOpCount()).toBeGreaterThan(0);
      // B421, point 3: the first six things of the menu are now all the shop's to draw and one of them is the
      // dice, two models: seven models for six rows (it was six, the first six of the eleven the shop drew).
      expect(drawnCountOf(world.shop.bought)).toBe(7);
      expect(drawer.activePropsGroup.children.length).toBe(7);

      // Reset canvas op counter and capture baseline GPU allocation counts right before the 1,000-tick idle loop.
      cardCanvas.resetDrawOpCount();
      const allocBeforeIdle = tracker.allocatedSinceStart();
      const disposedBeforeIdle = tracker.disposedSinceStart();

      let needsUpdateSetterCalls = 0;
      const origDesc = Object.getOwnPropertyDescriptor(THREE.Texture.prototype, "needsUpdate")!;
      const needsUpdateSpy = vi
        .spyOn(THREE.Texture.prototype, "needsUpdate", "set")
        .mockImplementation(function (this: THREE.Texture, value: boolean) {
          if (this === cardTex && value) needsUpdateSetterCalls += 1;
          origDesc.set!.call(this, value);
        });

      try {
        for (let tick = 1; tick <= 1000; tick++) {
          engine.step();
          // Non-card-affecting room/man effects (boombox & extinguisher) must not dirty the house card.
          if (tick === 250) {
            engine.useItem({ item: "boombox", kind: "play" });
          } else if (tick === 500) {
            engine.useItem({ item: "extinguisher", kind: "blast", men: ["Donnie"] });
          } else if (tick === 750) {
            engine.useItem({ item: "boombox", kind: "stop" });
          }
          drawer.draw(world, makeFrame(tick), engine.menu, engine.availableDollars);
          expect(countDrawCalls(drawer.group)).toBe(baseDrawCalls);
        }
      } finally {
        needsUpdateSpy.mockRestore();
      }

      const allocAfterIdle = tracker.allocatedSinceStart();
      const disposedAfterIdle = tracker.disposedSinceStart();

      // Zero redundant repaints, zero texture uploads, zero GPU allocations or disposals during steady-state idle.
      expect(drawer.canvasRedrawCount).toBe(baseRedraws);
      expect(cardCanvas.getDrawOpCount()).toBe(0);
      expect(cardTex.version).toBe(baseTexVersion);
      expect(needsUpdateSetterCalls).toBe(0);
      expect(allocAfterIdle.geometries - allocBeforeIdle.geometries).toBe(0);
      expect(allocAfterIdle.materials - allocBeforeIdle.materials).toBe(0);
      expect(allocAfterIdle.textures - allocBeforeIdle.textures).toBe(0);
      expect(disposedAfterIdle.geometries - disposedBeforeIdle.geometries).toBe(0);
      expect(disposedAfterIdle.materials - disposedBeforeIdle.materials).toBe(0);
      expect(disposedAfterIdle.textures - disposedBeforeIdle.textures).toBe(0);

      // Full teardown leaves zero leaked GPU resources.
      drawer.dispose();
      const finalAlloc = tracker.allocatedSinceStart();
      const finalDisposed = tracker.disposedSinceStart();
      expect(finalDisposed.geometries).toBe(finalAlloc.geometries);
      expect(finalDisposed.materials).toBe(finalAlloc.materials);
      expect(finalDisposed.textures).toBe(finalAlloc.textures);
    });

    it(`[${tier}] dirty-key caching prevents redundant redraws on no-op actions and repaints exactly once per visual state change`, () => {
      const stage = makeStage(tier);
      const cardCanvas = makeTrackedMockCanvas(tier === "rough" ? 512 : 1024, 337);
      const drawer = buildShopScene(stage, makeCtx(), {
        createCanvas: () => cardCanvas.canvas,
      });
      const engine = createShopEngine({ config, wallet: { looseStacks: 10, rolls: 2, potDollars: 0 } });
      const world = makeWorldWithHouseCard();
      const cardTex = getCardCanvasTexture(drawer.cardMesh);

      // Initial render (closed card) -> 1 redraw, 1 upload.
      const v0 = cardTex.version;
      drawer.draw(world, makeFrame(0), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(1);
      expect(cardTex.version).toBe(v0 + 1);

      // 50 identical closed draws -> 0 additional redraws or uploads.
      cardCanvas.resetDrawOpCount();
      for (let i = 1; i <= 50; i++) {
        drawer.draw(world, makeFrame(i), engine.menu, engine.availableDollars);
      }
      expect(drawer.canvasRedrawCount).toBe(1);
      expect(cardCanvas.getDrawOpCount()).toBe(0);
      expect(cardTex.version).toBe(v0 + 1);

      // Open card -> +1 redraw, +1 upload.
      engine.pickUpCard();
      drawer.draw(world, makeFrame(51), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(2);
      expect(cardTex.version).toBe(v0 + 2);

      // Re-hovering the same tile & re-tapping the already active category -> 0 extra redraws.
      engine.hoverTile("lighter");
      drawer.draw(world, makeFrame(52), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(3);
      const vAfterHover = cardTex.version;
      cardCanvas.resetDrawOpCount();
      for (let i = 0; i < 25; i++) {
        engine.hoverTile("lighter");
        engine.tapCategory(SHOP_CATEGORIES[0]);
        drawer.draw(world, makeFrame(53 + i), engine.menu, engine.availableDollars);
      }
      expect(drawer.canvasRedrawCount).toBe(3);
      expect(cardCanvas.getDrawOpCount()).toBe(0);
      expect(cardTex.version).toBe(vAfterHover);

      // Switch tab -> +1 redraw.
      engine.tapCategory(SHOP_CATEGORIES[1]);
      drawer.draw(world, makeFrame(80), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(4);
      expect(cardTex.version).toBe(vAfterHover + 1);

      // Open Detail View -> +1 redraw.
      engine.tapTile("boombox");
      drawer.draw(world, makeFrame(81), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(5);
      expect(cardTex.version).toBe(vAfterHover + 2);

      // No-op left/right in Detail View -> 0 redraws.
      cardCanvas.resetDrawOpCount();
      navigateHouseCard(engine.menu, "left", config);
      navigateHouseCard(engine.menu, "right", config);
      drawer.draw(world, makeFrame(82), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(5);
      expect(cardCanvas.getDrawOpCount()).toBe(0);

      // Toggle Detail View focus BUY -> BACK -> +1 redraw.
      navigateHouseCard(engine.menu, "down", config);
      drawer.draw(world, makeFrame(83), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(6);

      // Owned count change -> +1 redraw; cloned equivalent world.shop.bought -> 0 redraws.
      world.shop.bought = [{ uid: "bought.1", item: "boombox", tick: 83 }];
      drawer.draw(world, makeFrame(84), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(7);

      cardCanvas.resetDrawOpCount();
      world.shop.bought = [{ uid: "bought.1", item: "boombox", tick: 83 }];
      drawer.draw(world, makeFrame(85), engine.menu, engine.availableDollars);
      expect(drawer.canvasRedrawCount).toBe(7);
      expect(cardCanvas.getDrawOpCount()).toBe(0);

      // Verify buildHouseCardRenderKey is deterministic regardless of key insertion order.
      const k1 = buildHouseCardRenderKey(engine.menu, 150, { tonic: 2, beer: 1 });
      const k2 = buildHouseCardRenderKey(engine.menu, 150, { beer: 1, tonic: 2 });
      expect(k1).toBe(k2);

      drawer.dispose();
      const finalAlloc = tracker.allocatedSinceStart();
      const finalDisposed = tracker.disposedSinceStart();
      expect(finalDisposed.geometries).toBe(finalAlloc.geometries);
      expect(finalDisposed.materials).toBe(finalAlloc.materials);
      expect(finalDisposed.textures).toBe(finalAlloc.textures);
    });

    it(`[${tier}] 1,000-tick rapid tab/hover/detail/purchase/extinguisher/boombox/night-rollover churn leaks ZERO GPU resources and bounds draw calls & state`, () => {
      const stage = makeStage(tier);
      const cardCanvas = makeTrackedMockCanvas(tier === "rough" ? 512 : 1024, 337);
      const drawer = buildShopScene(stage, makeCtx(), {
        createCanvas: () => cardCanvas.canvas,
      });

      const engine = createShopEngine({
        config,
        wallet: { looseStacks: 20, rolls: 20, potDollars: 50 },
      });
      const world = makeWorldWithHouseCard();

      const allSeenGeos = new Set<THREE.BufferGeometry>();
      const allSeenMats = new Set<THREE.Material>();
      const allSeenTexs = new Set<THREE.Texture>();
      const men = ["Sal", "Vince", "Donnie"] as const;
      const navCycle = HOUSE_CARD_NAV_DIRECTIONS;

      // Upper bound: house card (6 BoxGeometry face groups) + max 8 draw calls for each model drawn on this tick.
      const maxDrawCallsFor = (models: number): number => 6 + models * 8;
      let peakDrawCalls = 0;
      let peakActiveProps = 0;
      let totalPurchasesAttempted = 0;
      let totalExtinguisherSprays = 0;
      let totalBoomboxToggles = 0;
      let totalNightRollovers = 0;

      const recordSceneSnap = () => {
        const snap = collectResources(drawer.group);
        for (const g of snap.geometries) allSeenGeos.add(g);
        for (const m of snap.materials) allSeenMats.add(m);
        for (const t of snap.textures) allSeenTexs.add(t);
      };

      const serveWaitTicks =
        secondsToTicks(REACH_UNDER_SECONDS, config) +
        secondsToTicks(SLIDE_ACROSS_SECONDS, config);

      for (let tick = 1; tick <= 1000; tick++) {
        // 1) Rapid UI churn: tab switches, focus/hover cycling, Detail View open/close, card toggle.
        if (tick % 3 === 0) {
          const cat = SHOP_CATEGORIES[(tick / 3) % SHOP_CATEGORIES.length];
          engine.tapCategory(cat);
        } else if (tick % 5 === 0) {
          const item = SHOP_ITEMS[tick % SHOP_ITEMS.length];
          engine.tapTile(item.id);
        } else if (tick % 7 === 0) {
          engine.tapBack();
        } else if (tick % 11 === 0) {
          const item = SHOP_ITEMS[(tick * 3) % SHOP_ITEMS.length];
          engine.hoverTile(item.id);
        } else if (tick % 13 === 0) {
          if (engine.menu.open) engine.putDownCard();
          else engine.pickUpCard();
        } else {
          const dir = navCycle[tick % navCycle.length];
          navigateHouseCard(engine.menu, dir, config);
        }

        // 2) Rapid purchases across all 18 catalog items (and beyond 18 to test slot capping).
        if (tick % 19 === 0) {
          // Keep bankroll topped up before rollover so purchases continue across all 4 nights.
          if (engine.availableDollars < 80) {
            engine.wallet.rolls += 10;
          }
          const item = SHOP_ITEMS[totalPurchasesAttempted % SHOP_ITEMS.length];
          engine.buyDirect(item.id);
          totalPurchasesAttempted += 1;
          // Mark older loose items out-of-view so enforceMaxLooseOfAKind actively evicts excess items.
          for (const loose of engine.buying.looseItems) {
            loose.inView = false;
          }
        }

        // 3) Extinguisher spray & release cycling.
        if (tick % 23 === 0) {
          engine.useItem({ item: "extinguisher", kind: "pull_pin" });
          engine.useItem({
            item: "extinguisher",
            kind: "blast",
            men: [men[totalExtinguisherSprays % men.length]],
          });
          totalExtinguisherSprays += 1;
        } else if (tick % 23 === 3) {
          engine.useItem({ item: "extinguisher", kind: "release" });
        }

        // 4) Boombox playback cycling (play / stop / eject / tape_end).
        if (tick % 29 === 0) {
          const mode = totalBoomboxToggles % 4;
          if (mode === 0) engine.useItem({ item: "boombox", kind: "play" });
          else if (mode === 1) engine.useItem({ item: "boombox", kind: "stop" });
          else if (mode === 2) engine.useItem({ item: "boombox", kind: "play" });
          else engine.useItem({ item: "boombox", kind: "eject" });
          totalBoomboxToggles += 1;
        }

        // 5) Camera prints (bounded by config.shop.printsKept) & hand end cooling.
        if (tick % 41 === 0) {
          engine.useItem({ item: "camera", kind: "snap", centerMan: men[tick % men.length] });
        }
        if (tick % 80 === 0) {
          engine.onHandEnd();
        }

        // 6) Full night rollovers at ticks 250, 500, 750, 1000.
        if (tick % 250 === 0) {
          engine.onNewNight();
          engine.wallet.looseStacks = 20;
          engine.wallet.rolls = 20;
          totalNightRollovers += 1;
        }

        // Step simulation, sync world, and render 3D scene.
        engine.step();
        engine.syncWorld(world);
        drawer.draw(world, makeFrame(tick), engine.menu, engine.availableDollars);
        recordSceneSnap();

        // Per-tick strict bounds checks:
        const activeProps = drawer.activePropsGroup.children.length;
        const drawCalls = countDrawCalls(drawer.group);
        peakActiveProps = Math.max(peakActiveProps, activeProps);
        peakDrawCalls = Math.max(peakDrawCalls, drawCalls);

        expect(activeProps, `tick ${tick} one model for each bought thing that is the shop's to draw`).toBe(
          Math.min(drawnCountOf(world.shop.bought), MAX_DRAWN_THINGS),
        );
        expect(drawCalls, `tick ${tick} draw calls bound`).toBeLessThanOrEqual(maxDrawCallsFor(activeProps));
        expect(engine.recovery.room.prints.length, `tick ${tick} prints cap`).toBeLessThanOrEqual(
          config.shop.printsKept,
        );
        expect(engine.pendingSpends.length, `tick ${tick} pendingSpends drained`).toBe(0);
        expect(engine.buying.queue.length, `tick ${tick} serve queue bound`).toBeLessThanOrEqual(
          Math.ceil(250 / 19) + 1,
        );

        // Immediately after a night rollover, all active 3D props and night-scoped collections must be cleared.
        if (tick % 250 === 0) {
          expect(activeProps, `tick ${tick} props cleared on night rollover`).toBe(0);
          expect(engine.buying.purchaseHistory.length).toBe(0);
          expect(engine.buying.looseItems.length).toBe(0);
          expect(engine.buying.queue.length).toBe(0);
          expect(engine.recovery.displaced.length).toBe(0);
          expect(engine.recovery.returnedLog.length).toBe(0);
          expect(engine.recovery.room.prints.length).toBe(0);
          expect(engine.recovery.room.boomboxPlaying).toBe(false);
        }
      }

      expect(totalPurchasesAttempted).toBeGreaterThanOrEqual(50);
      expect(totalExtinguisherSprays).toBeGreaterThanOrEqual(40);
      expect(totalBoomboxToggles).toBeGreaterThanOrEqual(30);
      expect(totalNightRollovers).toBe(4);
      expect(peakActiveProps).toBeGreaterThan(0);
      expect(peakDrawCalls).toBeLessThanOrEqual(maxDrawCallsFor(peakActiveProps));
      expect(serveWaitTicks).toBeGreaterThan(0);

      // Final teardown + idempotent second dispose must release 100% of every GPU resource ever
      // allocated during the entire 1,000-tick churn run (including intermediate merged geometries).
      drawer.dispose();
      drawer.dispose();

      for (const g of allSeenGeos) {
        expect(tracker.geoDisposals.get(g) ?? 0, "seen BufferGeometry dispose count").toBe(1);
      }
      for (const m of allSeenMats) {
        expect(tracker.matDisposals.get(m) ?? 0, "seen Material dispose count").toBe(1);
      }
      for (const t of allSeenTexs) {
        expect(tracker.texDisposals.get(t) ?? 0, "seen Texture dispose count").toBe(1);
      }

      const finalAlloc = tracker.allocatedSinceStart();
      const finalDisposed = tracker.disposedSinceStart();
      expect(finalDisposed.geometries, "zero leaked BufferGeometries").toBe(finalAlloc.geometries);
      expect(finalDisposed.materials, "zero leaked Materials").toBe(finalAlloc.materials);
      expect(finalDisposed.textures, "zero leaked Textures").toBe(finalAlloc.textures);
      expect(stage.root.children.length).toBe(0);
    });
  }

  it("handles rapid prop replacement, more things than the menu has (24), and rough <-> film live shopSystem rebuilds with zero GPU leaks", async () => {
    const sys = shopSystem({ config });
    const ctx = makeCtx();
    const world = makeWorldWithHouseCard();
    sys.init(world, ctx);

    const stage = makeStage("film");
    await sys.build!(stage, ctx);

    // 1) 24 bought things at once, then all 24 replaced by 24 others, 40 times over. An order's name is one
    //    thing for good, so each round's orders have names of their own.
    for (let round = 0; round < 40; round++) {
      const shifted: { uid: string; item: ShopItemId; tick: number }[] = [];
      for (let i = 0; i < 24; i++) {
        const item = SHOP_ITEMS[(round + i) % SHOP_ITEMS.length];
        shifted.push({ uid: `bought.${round * 24 + i + 1}`, item: item.id, tick: 100 + round * 30 + i });
      }
      world.shop.bought = shifted;
      sys.step(world, makeInputs(round % 2 === 0 ? ["shop.nav:nextTab"] : ["shop.nav:right"]), round + 1, ctx);
      // Restore bought list because syncWorld overwrites world.shop.bought from engine.purchaseHistory.
      world.shop.bought = shifted;
      tableStandIn(world);
      sys.draw!(world, makeFrame(round));

      const shopGroup = stage.root.getObjectByName("shop.scene") as THREE.Group;
      expect(shopGroup).toBeDefined();
      const activeProps = shopGroup.getObjectByName("shop.active.props") as THREE.Group;
      expect(drawnCountOf(shifted)).toBeGreaterThanOrEqual(11);
      expect(activeProps.children.length).toBe(drawnCountOf(shifted));
      // B421, point 3: a model for each thing of each row, in the rows' order (it was one model for a row of the eleven items the shop drew).
      expect(activeProps.children.map((c) => c.userData.thing)).toEqual(shifted.flatMap((b) => thingIdsOfOrder(b.uid, BOUGHT[b.item].count)));
      expect(activeProps.children.map((c) => c.userData.boughtUid)).toEqual(shifted.flatMap((b) => thingIdsOfOrder(b.uid, BOUGHT[b.item].count).map(() => b.uid)));
      expect(countDrawCalls(shopGroup)).toBeLessThanOrEqual(6 + activeProps.children.length * 8);
    }

    // 2) Rebuild across rough <-> film tiers while 18 props are mounted.
    for (const nextTier of ["rough", "film", "rough", "film"] as const) {
      (stage as { tier: Stage["tier"] }).tier = nextTier;
      await sys.build!(stage, ctx);
      tableStandIn(world);
      sys.draw!(world, makeFrame(100));
      const shopGroups = stage.root.children.filter((c) => c.name === "shop.scene");
      expect(shopGroups.length).toBe(1);
      const props = shopGroups[0].getObjectByName("shop.active.props") as THREE.Group;
      expect(props.children.length).toBe(drawnCountOf(world.shop.bought));
    }

    // 3) Clear props and dispose live shopSystem cleanly (idempotent).
    world.shop.bought = [];
    tableStandIn(world);
    sys.draw!(world, makeFrame(101));
    expect((stage.root.getObjectByName("shop.active.props") as THREE.Group).children.length).toBe(0);
    sys.dispose();
    sys.dispose();

    const finalAlloc = tracker.allocatedSinceStart();
    const finalDisposed = tracker.disposedSinceStart();
    expect(finalDisposed.geometries, "zero leaked BufferGeometries after prop churn + tier rebuilds").toBe(
      finalAlloc.geometries,
    );
    expect(finalDisposed.materials, "zero leaked Materials after prop churn + tier rebuilds").toBe(
      finalAlloc.materials,
    );
    expect(finalDisposed.textures, "zero leaked Textures after prop churn + tier rebuilds").toBe(
      finalAlloc.textures,
    );
    expect(stage.root.children.filter((c) => c.name === "shop.scene").length).toBe(0);
  });
});
