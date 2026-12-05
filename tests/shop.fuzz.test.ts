// Pass 19: Shop Memory Save/Load Corruption Guards & Rapid-Input Fuzz Audit.
// Verifies:
// 1. Malformed, partial, truncated, wrong-type, NaN/Infinity/negative, unknown-ID, and duplicate
//    saved memory payloads sanitize safely with zero uncaught exceptions and zero corrupt
//    catalog/menu/wallet/3D-prop state.
// 2. Direct buying/menu corruption guards (NaN/Infinity/negative bankroll never approves a buy
//    or produces negative/NaN wallet counters).
// 3. 500-tick deterministic rapid-input fuzz stream mixing tab switches, open/close toggles,
//    buy/cancel spam, simultaneous VR + keyboard inputs, mid-hand transitions, and night rollovers:
//    zero uncaught exceptions, zero negative bankroll, zero duplicate active 3D props, zero leaked
//    GPU resources after dispose(), and bit-exact two-run determinism.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { loadMemory, saveMemory, STORAGE_KEY, type Store } from "../src/core/storage";
import {
  emptyWorld,
  type Ctx,
  type FrameInfo,
  type HandInput,
  type Inputs,
  type Stage,
  type World,
} from "../src/core/world";
import {
  buildShopScene as buildShopSceneAlone,
  type ShopSceneDrawer,
} from "../src/shop/draw3d";
import { makeThing } from "../src/scenes/table/things";
import { MAX_DRAWN_THINGS } from "../src/shop/things";
import { boughtThingsInRoom, drawnCountOf, modelNameOf, withTable } from "./shop.things-helper";
import {
  applyHouseCardHit,
  applyHouseCardNav,
  createBuyingState,
  createHouseCardState,
  createShopEngine,
  defaultShopMemory,
  getExpandedDetailView,
  getHouseCardLayout,
  hitTestHouseCardUv,
  HOUSE_CARD_NAV_DIRECTIONS,
  loadShopMemory,
  nonPotDollars,
  placePurchaseOrder,
  readShopMemory,
  sanitizeShopBought,
  sanitizeShopMemory,
  saveShopMemory,
  SHOP_CATEGORIES,
  SHOP_ITEM_BY_ID,
  SHOP_ITEMS,
  SHOP_STORAGE_KEY,
  shopSystem,
  takePayment,
  tapBuyButton,
  writeShopMemory,
  type HouseCardState,
  type PlayerWallet,
  type ShopCategory,
  type ShopItemId,
} from "../src/shop";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));

// ---- Deterministic PRNG (mulberry32) ----

const makeRng = (seed: number): (() => number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---- Minimal headless 2D canvas & GPU disposal tracker ----

const makeMockCanvas = (w = 512, h = 640): HTMLCanvasElement => {
  const noop = (): void => {};
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    lineCap: "butt",
    lineJoin: "miter",
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    save: noop,
    restore: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    ellipse: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    rect: noop,
    roundRect: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    strokeRect: noop,
    clearRect: noop,
    clip: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    fillText: noop,
    strokeText: noop,
    measureText: (text: string) => ({ width: text.length * 7 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
  };
  return {
    width: w,
    height: h,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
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
  const visitMaterial = (mat: THREE.Material): void => {
    materials.add(mat);
    const rec = mat as unknown as Record<string, unknown>;
    for (const val of Object.values(rec)) {
      if (val && typeof val === "object" && (val as THREE.Texture).isTexture) {
        textures.add(val as THREE.Texture);
      }
    }
  };
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && (mesh.geometry as THREE.BufferGeometry).isBufferGeometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) visitMaterial(m);
      } else {
        visitMaterial(mesh.material);
      }
    }
  });
  return { geometries, materials, textures };
};

interface DisposeTracker {
  readonly geoCounts: Map<THREE.BufferGeometry, number>;
  readonly matCounts: Map<THREE.Material, number>;
  readonly texCounts: Map<THREE.Texture, number>;
  restore(): void;
}

const trackDisposals = (): DisposeTracker => {
  const geoCounts = new Map<THREE.BufferGeometry, number>();
  const matCounts = new Map<THREE.Material, number>();
  const texCounts = new Map<THREE.Texture, number>();

  const origGeo = THREE.BufferGeometry.prototype.dispose;
  const origMat = THREE.Material.prototype.dispose;
  const origTex = THREE.Texture.prototype.dispose;

  const geoSpy = vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (
    this: THREE.BufferGeometry,
  ) {
    geoCounts.set(this, (geoCounts.get(this) ?? 0) + 1);
    return origGeo.call(this);
  });
  const matSpy = vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (
    this: THREE.Material,
  ) {
    matCounts.set(this, (matCounts.get(this) ?? 0) + 1);
    return origMat.call(this);
  });
  const texSpy = vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (
    this: THREE.Texture,
  ) {
    texCounts.set(this, (texCounts.get(this) ?? 0) + 1);
    return origTex.call(this);
  });

  return {
    geoCounts,
    matCounts,
    texCounts,
    restore(): void {
      geoSpy.mockRestore();
      matSpy.mockRestore();
      texSpy.mockRestore();
    },
  };
};

const makeStage = (tier: Stage["tier"] = "rough"): Stage => {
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

const makeCtx = (): Ctx =>
  ({
    config,
  }) as unknown as Ctx;

const makeFrame = (tick: number): FrameInfo =>
  ({
    frame: tick,
    dt: 1 / 60,
    t: tick / 60,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeWorldWithCard = (seed = 19): World => {
  const world = emptyWorld(config, seed, "autopilot", "fuzz");
  world.things.list.push({
    id: "house_card",
    kind: "house_card",
    where: "table",
    heldBy: null,
    p: [0, config.seat.tableHeightM + 0.002, 0.3],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    owner: null,
    data: {},
  });
  return world;
};

const idleHand = (): HandInput => ({
  tracked: true,
  wrist: { p: [0, 0.9, 0.4], q: [0, 0, 0, 1] },
  pinch: 0,
  curl: [0, 0, 0, 0, 0],
  joints: null,
});

const makeInputs = (tick: number, presses: string[] = []): Inputs => ({
  tick,
  head: { p: [0, config.seat.eyeHeightM, 0.72], q: [0, 0, 0, 1] },
  hands: { left: idleHand(), right: idleHand() },
  presses,
});

const makeMemoryStore = (): Store & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
};

// ============================================================================
// 1. Saved Memory & State Restoration Corruption Guards
// ============================================================================

describe("Pass 19 — Shop memory save/load corruption guards", () => {
  it("sanitizes truncated JSON, wrong versions, primitives, and throwing stores with zero exceptions", () => {
    const clean = defaultShopMemory(config);
    const badPayloads: (string | null | undefined)[] = [
      null,
      undefined,
      "",
      "   ",
      "{",
      '{"version":1,"bought":[{"item":"beer"',
      "null",
      "42",
      '"just a string"',
      "[1,2,3]",
      JSON.stringify({ version: 2, tick: 99, bought: [{ item: "beer", tick: 5 }] }),
      JSON.stringify({ version: "1", tick: 99 }),
      JSON.stringify({ version: -1 }),
    ];

    for (const payload of badPayloads) {
      expect(() => readShopMemory(payload, config)).not.toThrow();
      const restored = readShopMemory(payload, config);
      expect(restored).toEqual(clean);

      // Core TalkMemory loader must also safely fall back on the same corrupt payloads.
      const store = makeMemoryStore();
      if (typeof payload === "string") store.setItem(STORAGE_KEY, payload);
      expect(() => loadMemory("live", store)).not.toThrow();
      const talkMem = loadMemory("live", store);
      expect(talkMem.nightsPlayed).toBe(0);
      expect(talkMem.lastNightBust).toBe(false);
      expect(talkMem.heard).toEqual([]);
    }

    // Throwing storage (private browsing / quota exceeded) never throws.
    const throwingStore: Store = {
      getItem: () => {
        throw new Error("storage disabled");
      },
      setItem: () => {
        throw new Error("quota exceeded");
      },
    };
    expect(() => loadShopMemory("live", throwingStore, config)).not.toThrow();
    expect(loadShopMemory("live", throwingStore, config)).toEqual(clean);
    expect(saveShopMemory("live", throwingStore, clean, config)).toBe(false);
    expect(saveMemory("live", throwingStore, { nightsPlayed: 1, lastNightBust: false, heard: [] })).toBe(
      false,
    );
  });

  it("strips unknown item IDs, deduplicates identical (item, tick) bought entries, and clamps negative/NaN/Infinity/wrong-type counters", () => {
    const corruptRaw = {
      version: 1,
      tick: -99,
      wallet: {
        looseStacks: Number.NaN,
        rolls: Number.POSITIVE_INFINITY,
        potDollars: -500,
      },
      menu: {
        open: "yes",
        pickedUpTonight: 1,
        category: "Illegal Category",
        view: "detail",
        selectedItemId: "plasma_rifle",
        hoveredItemId: "not_an_item",
        detailFocus: "explode",
      },
      bought: [
        null,
        undefined,
        "beer",
        { item: "unknown_prop_99", tick: 10 },
        { item: "beer", tick: -5 },
        { item: "beer", tick: Number.NaN },
        { item: "beer", tick: Number.POSITIVE_INFINITY },
        { item: "beer", tick: 12.5 },
        { item: "beer", tick: "12" },
        { item: "beer", tick: 15 },
        { item: "beer", tick: 15 }, // duplicate (item, tick) -> must be dropped
        { item: "beer", tick: 30 }, // legitimate second beer on a later tick -> kept
        { item: "tonic", tick: 40 },
        { item: "tonic", tick: 40 }, // duplicate -> dropped
      ],
      temper: {
        Sal: 999,
        Vince: -4,
        Donnie: Number.NaN,
      },
      vinceDodging: "true",
      boomboxPlaying: 1,
      hair: {
        salBald: "nope",
        donnieMustacheWhole: null,
      },
      nextOrderSeq: 0,
      nextItemSeq: -10,
    };

    const snap = sanitizeShopMemory(corruptRaw, config);
    expect(snap.tick).toBe(0);
    expect(snap.wallet).toEqual({ looseStacks: 0, rolls: 0, potDollars: 0 });
    expect(snap.menu).toEqual({
      open: false,
      pickedUpTonight: false,
      category: SHOP_CATEGORIES[0],
      view: "grid",
      selectedItemId: null,
      hoveredItemId: null,
      detailFocus: null,
    });
    expect(snap.bought).toEqual([
      { item: "beer", tick: 15 },
      { item: "beer", tick: 30 },
      { item: "tonic", tick: 40 },
    ]);
    expect(snap.temper).toEqual({
      Sal: config.shop.tempers.steps,
      Vince: 0,
      Donnie: 0,
    });
    expect(snap.vinceDodging).toBe(false);
    expect(snap.boomboxPlaying).toBe(false);
    expect(snap.hair).toEqual({ salBald: true, donnieMustacheWhole: true });
    expect(snap.nextOrderSeq).toBe(1);
    expect(snap.nextItemSeq).toBe(1);

    // Restoring into a live ShopEngine and syncing to World + 3D drawer produces zero errors and zero duplicate/unknown props.
    const engine = createShopEngine({ config });
    const restored = engine.restoreMemory(corruptRaw);
    expect(restored).toEqual(snap);
    expect(engine.availableDollars).toBe(0);
    expect(engine.buying.purchaseHistory.map((h) => ({ item: h.itemId, tick: h.tick }))).toEqual([
      { item: "beer", tick: 15 },
      { item: "beer", tick: 30 },
      { item: "tonic", tick: 40 },
    ]);

    // Round-trip save -> store -> load preserves the sanitized snapshot cleanly.
    const store = makeMemoryStore();
    expect(saveShopMemory("live", store, engine.exportMemory(), config)).toBe(true);
    expect(store.getItem(SHOP_STORAGE_KEY)).toBe(writeShopMemory(snap, config));
    const reloaded = loadShopMemory("live", store, config);
    expect(reloaded).toEqual(snap);
  });

  it("guards 3D drawer and house-card menu against corrupt world.shop.bought, corrupt rows in world.things, unknown selectedItemId, and NaN/Infinity bankroll", () => {
    const tracker = trackDisposals();
    const stage = makeStage();
    // No stand-in for the table here: the things are hand-made below, the broken ones among them.
    const drawer = buildShopSceneAlone(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h),
    });

    try {
      const world = makeWorldWithCard(19);
      // Inject corrupt bought entries directly into world.shop.bought (simulating tampered deserialized state).
      world.shop.bought = [
        { uid: "bought.1", item: "bogus_widget", tick: 5 },
        { uid: "bought.2", item: "tonic", tick: 10 },
        { uid: "bought.3", item: "tonic", tick: 10 }, // duplicate
        { uid: "bought.4", item: "beer", tick: Number.NaN },
        { uid: "bought.5", item: "flare", tick: -1 },
        { uid: "bought.6", item: "boombox", tick: 20 },
        null as unknown as { uid: string; item: string; tick: number },
      ];
      // The models are drawn from world.things, not from the bought rows (the lead's ruling B357). The same kinds
      // of damage in the things themselves: no row, a kind nobody has, a place that is no number, a thing put away.
      const at = (x: number): [number, number, number] => [x, 0.9, -0.1];
      world.things.list.push(null as unknown as World["things"]["list"][number]);
      makeThing(world.things, "tonic", at(-0.2), { id: "bought.1", owner: "You", data: { bought: "bought.1" } }).kind = "bogus_widget";
      makeThing(world.things, "tonic", at(-0.1), { id: "bought.2", owner: "You", data: { bought: "bought.2" } });
      makeThing(world.things, "tonic", at(0), { id: "bought.3", owner: "You", data: { bought: "bought.3" } }).p = [Number.NaN, 0.9, 0];
      makeThing(world.things, "flare", at(0.1), { id: "bought.5", owner: "You", data: { bought: "bought.5" }, where: "away" });
      makeThing(world.things, "boombox", at(0.2), { id: "bought.6", owner: "You", data: { bought: "bought.6" } });
      world.things.list.push({ ...world.things.list[world.things.list.length - 1], id: 7 as unknown as string });

      const corruptMenu: HouseCardState = {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "detail",
        selectedItemId: "nonexistent_item" as ShopItemId,
        hoveredItemId: "nonexistent_hover" as ShopItemId,
        detailFocus: "buy",
      };

      // Neither getExpandedDetailView, tapBuyButton, nor drawer.draw may throw.
      expect(getExpandedDetailView(corruptMenu, Number.NaN, config)).toBeNull();
      const buyRes = tapBuyButton(corruptMenu, Number.NaN, config);
      expect(buyRes.purchaseRequest).toBeUndefined();
      expect(buyRes.blockedReason).toBe("not_in_detail_view");

      expect(() => drawer.draw(world, makeFrame(1), corruptMenu, Number.NaN)).not.toThrow();
      expect(() =>
        drawer.draw(world, makeFrame(2), corruptMenu, Number.POSITIVE_INFINITY),
      ).not.toThrow();
      expect(() => drawer.draw(world, makeFrame(3), corruptMenu, -999)).not.toThrow();

      // Only the 2 whole things in the room (the tonic "bought.2" and the boombox "bought.6") are drawn.
      expect(drawer.activePropsGroup.children.map((c) => c.name)).toEqual([
        "shop.prop.tonic",
        "shop.prop.boombox",
      ]);

      // Verify sanitizeShopBought directly on non-array input.
      expect(sanitizeShopBought(null, config)).toEqual([]);
      expect(sanitizeShopBought("not-an-array", config)).toEqual([]);

      const snap = collectResources(drawer.group);
      drawer.dispose();
      for (const g of snap.geometries) expect(tracker.geoCounts.get(g) ?? 0).toBe(1);
      for (const m of snap.materials) expect(tracker.matCounts.get(m) ?? 0).toBe(1);
      for (const t of snap.textures) expect(tracker.texCounts.get(t) ?? 0).toBe(1);
    } finally {
      tracker.restore();
    }
  });

  it("rejects NaN, Infinity, and negative bankrolls in takePayment, placePurchaseOrder, and tapBuyButton", () => {
    const badWallets: PlayerWallet[] = [
      { looseStacks: Number.NaN, rolls: 0, potDollars: 0 },
      { looseStacks: 0, rolls: Number.NaN, potDollars: 0 },
      { looseStacks: Number.POSITIVE_INFINITY, rolls: 0, potDollars: 0 },
      { looseStacks: -5, rolls: 0, potDollars: 500 },
      { looseStacks: -5, rolls: 2, potDollars: 0 },
    ];

    for (const w of badWallets) {
      const wallet = { ...w };
      const buying = createBuyingState();
      const menu = createHouseCardState(config);
      menu.open = true;
      menu.view = "detail";
      menu.selectedItemId = "beer";

      // NaN / Infinity / negative dollars must never approve a buy button tap.
      const dollars = nonPotDollars(wallet, config);
      expect(Number.isFinite(dollars)).toBe(true);
      expect(dollars).toBeGreaterThanOrEqual(0);

      if (w.looseStacks === -5 && w.rolls === 2) {
        // 2 rolls = $100 valid non-pot money; taking $100 must clamp negative looseStacks to 0 first
        // so wallet.looseStacks ends at 0, NEVER negative (-5).
        const pay = takePayment(wallet, 100, config);
        expect(pay.ok).toBe(true);
        expect(wallet.looseStacks).toBe(0);
        expect(wallet.rolls).toBe(0);
      } else {
        const buyBtn = tapBuyButton(menu, Number.NaN, config);
        expect(buyBtn.purchaseRequest).toBeUndefined();
        expect(buyBtn.blockedReason).toBe("insufficient_funds");

        const order = placePurchaseOrder(buying, wallet, "beer", 1, config);
        expect(order.payment.ok).toBe(false);
        expect(order.order).toBeNull();

        const pay = takePayment(wallet, 20, config);
        expect(pay.ok).toBe(false);
        expect(wallet.looseStacks).toBeGreaterThanOrEqual(0);
        expect(wallet.rolls).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(wallet.looseStacks)).toBe(true);
        expect(Number.isFinite(wallet.rolls)).toBe(true);
      }
    }
  });
});

// ============================================================================
// 2. 500-Tick Rapid Deterministic Fuzz Stream + GPU Disposal + Two-Run Determinism
// ============================================================================

interface FuzzRunResult {
  readonly ticksStepped: number;
  readonly nightRollovers: number;
  readonly handsEnded: number;
  readonly totalBoughtDeliveries: number;
  readonly maxActivePropsSeen: number;
  readonly canvasRedrawCount: number;
  readonly perTickDigest: readonly string[];
  readonly finalMemoryJson: string;
  readonly finalWorldShopJson: string;
  readonly finalEventsCount: number;
  readonly finalSoundsCount: number;
  readonly finalPropPoses: readonly {
    readonly name: string;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly yaw: number;
  }[];
  readonly disposedResourceCounts: {
    readonly geometries: number;
    readonly materials: number;
    readonly textures: number;
  };
}

const runDeterministicFuzz = (
  seed: number,
  totalTicks = 500,
  options: { readonly fastServe?: boolean } = {},
): FuzzRunResult => {
  const fuzzConfig = options.fastServe
    ? {
        ...config,
        shop: {
          ...config.shop,
          reachUnderSeconds: 0.05,
          slideAcrossSeconds: 0.05,
        },
      }
    : config;
  const rng = makeRng(seed);
  const tracker = trackDisposals();
  const stage = makeStage();
  const ctx = { config: fuzzConfig } as unknown as Ctx;
  const world = makeWorldWithCard(seed);
  const sys = shopSystem({ config: fuzzConfig });
  sys.init(world, ctx);

  const drawer: ShopSceneDrawer = buildShopScene(stage, ctx, {
    createCanvas: (w, h) => makeMockCanvas(w, h),
  });

  // Track every GPU resource ever created across the 500-tick run (including props evicted on night rollovers).
  const allSeenGeos = new Set<THREE.BufferGeometry>();
  const allSeenMats = new Set<THREE.Material>();
  const allSeenTexs = new Set<THREE.Texture>();
  const recordSeenResources = (): void => {
    const snap = collectResources(drawer.group);
    for (const g of snap.geometries) allSeenGeos.add(g);
    for (const m of snap.materials) allSeenMats.add(m);
    for (const t of snap.textures) allSeenTexs.add(t);
  };
  recordSeenResources();

  const allItemIds = SHOP_ITEMS.map((it) => it.id);
  const allCategories: readonly ShopCategory[] = SHOP_CATEGORIES;
  const validItemSet = new Set<string>(allItemIds);

  // Simulated game bankroll in loose stacks + rolls, updated by spends & hand payouts.
  let gameLooseStacks = 20;
  let gameRolls = 6;
  let potDollars = 0;
  let handNumber = 1;
  let nightRollovers = 0;
  let handsEnded = 0;
  let totalBoughtDeliveries = 0;
  let maxActivePropsSeen = 0;
  const perTickDigest: string[] = [];

  const syncGameView = (stageName: "deal" | "bet" | "show"): void => {
    const dollars = gameLooseStacks * config.game.stackValue + gameRolls * config.game.rollValue;
    world.game.started = true;
    world.game.view = {
      night: nightRollovers + 1,
      handNumber,
      stage: stageName,
      potDollars,
      player: {
        looseStacks: gameLooseStacks,
        rolls: gameRolls,
        dollars,
      },
      seats: {
        You: { dollars, folded: false, allIn: false },
        Sal: { dollars: 200, folded: false, allIn: false },
        Vince: { dollars: 200, folded: false, allIn: false },
        Donnie: { dollars: 200, folded: false, allIn: false },
      },
    } as unknown as World["game"]["view"];
  };

  syncGameView("bet");

  const randomPress = (): string => {
    const roll = rng();
    if (roll < 0.14) {
      return `shop.category:${allCategories[Math.floor(rng() * allCategories.length)]}`;
    }
    if (roll < 0.28) {
      return rng() < 0.5 ? "shop.card.pick" : "shop.card.put";
    }
    if (roll < 0.44) {
      return `shop.nav:${HOUSE_CARD_NAV_DIRECTIONS[Math.floor(rng() * HOUSE_CARD_NAV_DIRECTIONS.length)]}`;
    }
    if (roll < 0.58) {
      return `shop.tile:${allItemIds[Math.floor(rng() * allItemIds.length)]}`;
    }
    if (roll < 0.72) {
      return rng() < 0.5 ? "shop.buy" : "shop.back";
    }
    if (roll < 0.84) {
      return `shop.buy:${allItemIds[Math.floor(rng() * allItemIds.length)]}`;
    }
    if (roll < 0.92) {
      return rng() < 0.3
        ? "shop.hover:none"
        : `shop.hover:${allItemIds[Math.floor(rng() * allItemIds.length)]}`;
    }
    // Deliberate malformed / unknown presses mixed into the stream
    const bad = [
      "shop.buy:invalid_item_xyz",
      "shop.tile:not_real",
      "shop.category:FakeTab",
      "shop.nav:diagonal",
      "shop.hover:ghost",
      "shop.unknown",
    ];
    return bad[Math.floor(rng() * bad.length)];
  };

  try {
    for (let tick = 1; tick <= totalTicks; tick++) {
      world.tick = tick;
      world.game.happenings = [];

      // Settle any pending spends emitted on the previous tick against the simulated game bankroll.
      for (const sp of world.shop.spends) {
        const stacksAvailable = gameLooseStacks + gameRolls * 5;
        if (!world.game.over && stacksAvailable >= sp.stacks) {
          while (gameLooseStacks < sp.stacks && gameRolls > 0) {
            gameRolls -= 1;
            gameLooseStacks += 5;
          }
          gameLooseStacks -= sp.stacks;
          world.game.happenings.push({
            kind: "money_spent",
            to: sp.to,
            stacks: sp.stacks,
            what: sp.what,
          } as unknown as World["game"]["happenings"][number]);
        } else {
          world.game.happenings.push({
            kind: "move_refused",
            tried: "spend",
          } as unknown as World["game"]["happenings"][number]);
        }
      }

      // Periodic mid-hand state transitions, night-over pauses, and night rollovers.
      const isNightOverWindow = options.fastServe
        ? tick % 165 === 160 || tick % 165 === 161
        : tick === 248 || tick === 249;
      const isNewNightTick = options.fastServe ? tick % 165 === 162 : tick === 250;

      if (isNightOverWindow) {
        world.game.over = true;
      } else if (isNewNightTick) {
        world.game.over = false;
        nightRollovers += 1;
        gameLooseStacks = 20;
        gameRolls = 6;
        potDollars = 0;
        handNumber = 1;
        world.game.happenings.push({
          kind: "night_started",
        } as unknown as World["game"]["happenings"][number]);
      } else {
        world.game.over = false;
        if (tick % 37 === 0) {
          handsEnded += 1;
          handNumber += 1;
          potDollars = 0;
          // Top up modestly on some hands so buying stays active across all 500 ticks.
          if (gameLooseStacks + gameRolls * 5 < 8) {
            gameLooseStacks += 10;
          }
          world.game.happenings.push({
            kind: "hand_ended",
          } as unknown as World["game"]["happenings"][number]);
        } else if (tick % 37 === 2) {
          world.game.happenings.push({
            kind: "shuffle_started",
          } as unknown as World["game"]["happenings"][number]);
        } else {
          potDollars = (tick % 5) * 10;
        }
      }

      const salDealing = !world.game.over && tick % 29 < 3;
      world.men.Sal.action = salDealing ? "deal" : "idle";
      syncGameView(salDealing ? "deal" : "bet");

      // Simultaneous keyboard presses (inputs.presses) + VR hand/pointer presses (world.hands.presses).
      const kbCount = Math.floor(rng() * 4);
      const vrCount = Math.floor(rng() * 4);
      const kbPresses: string[] = [];
      const vrPresses: string[] = [];
      for (let i = 0; i < kbCount; i++) kbPresses.push(randomPress());
      for (let i = 0; i < vrCount; i++) vrPresses.push(randomPress());

      // Also exercise direct UV hit-test + applyHouseCardHit + applyHouseCardNav on every 5th tick.
      if (!world.game.over && tick % 5 === 0) {
        const eng = sys.engine();
        const layout = getHouseCardLayout(eng.menu, config);
        if (layout.regions.length > 0) {
          const region = layout.regions[Math.floor(rng() * layout.regions.length)];
          const u = (region.uv[0] + region.uv[2]) * 0.5;
          const v = (region.uv[1] + region.uv[3]) * 0.5;
          const hit = hitTestHouseCardUv(u, v, eng.menu, config);
          applyHouseCardHit(eng, hit);
        }
        const navDir =
          HOUSE_CARD_NAV_DIRECTIONS[Math.floor(rng() * HOUSE_CARD_NAV_DIRECTIONS.length)];
        applyHouseCardNav(eng, navDir);
      }

      world.hands.presses = vrPresses;
      const prevBoughtLen = world.shop.bought.length;

      expect(() => sys.step(world, makeInputs(tick, kbPresses), tick, ctx)).not.toThrow();

      const eng = sys.engine();
      if (world.shop.bought.length > prevBoughtLen) {
        totalBoughtDeliveries += world.shop.bought.length - prevBoughtLen;
      }

      // Draw 3D scene every tick & verify invariants.
      expect(() =>
        drawer.draw(world, makeFrame(tick), eng.menu, eng.availableDollars),
      ).not.toThrow();
      recordSeenResources();

      // Invariant 1: Zero negative or non-finite bankroll.
      expect(Number.isFinite(eng.wallet.looseStacks)).toBe(true);
      expect(Number.isFinite(eng.wallet.rolls)).toBe(true);
      expect(Number.isFinite(eng.wallet.potDollars)).toBe(true);
      expect(eng.wallet.looseStacks).toBeGreaterThanOrEqual(0);
      expect(eng.wallet.rolls).toBeGreaterThanOrEqual(0);
      expect(eng.availableDollars).toBeGreaterThanOrEqual(0);
      expect(gameLooseStacks).toBeGreaterThanOrEqual(0);
      expect(gameRolls).toBeGreaterThanOrEqual(0);

      // Invariant 2: Menu state is always valid against catalog.
      expect((SHOP_CATEGORIES as readonly string[]).includes(eng.menu.category)).toBe(true);
      if (eng.menu.view === "detail") {
        expect(eng.menu.selectedItemId).not.toBeNull();
        expect(SHOP_ITEM_BY_ID.has(eng.menu.selectedItemId!)).toBe(true);
      }

      // Invariant 3: Zero duplicate active 3D props; every mounted prop matches a unique (item, tick).
      // B421, point 3: a model for each bought THING in the room (two dice, three darts for one row), found by the
      // thing and not by the row; it was one model a row of the eleven items the shop drew.
      const drawnRows = boughtThingsInRoom(world);
      expect(drawnRows.length).toBe(drawnCountOf(world.shop.bought.filter((b) => !world.shop.gone.includes(b.uid))));
      const expectedPropCount = Math.min(drawnRows.length, MAX_DRAWN_THINGS);
      expect(drawer.activePropsGroup.children.length).toBe(expectedPropCount);
      maxActivePropsSeen = Math.max(maxActivePropsSeen, expectedPropCount);

      const seenBoughtPairs = new Set<string>();
      for (const b of world.shop.bought) {
        expect(validItemSet.has(b.item)).toBe(true);
        const pair = `${b.item}:${b.tick}`;
        expect(seenBoughtPairs.has(pair)).toBe(false);
        seenBoughtPairs.add(pair);
      }
      for (let i = 0; i < expectedPropCount; i++) {
        const child = drawer.activePropsGroup.children[i];
        expect(child.name).toBe(modelNameOf(drawnRows[i].data.item as string));
        expect(child.userData.thing).toBe(drawnRows[i].id);
        expect(child.userData.boughtUid).toBe(drawnRows[i].data.bought);
        expect(Number.isFinite(child.position.x)).toBe(true);
        expect(Number.isFinite(child.position.y)).toBe(true);
        expect(Number.isFinite(child.position.z)).toBe(true);
      }

      // Compact deterministic per-tick digest for bit-exact two-run comparison.
      perTickDigest.push(
        `${tick}|${eng.menu.open ? 1 : 0}|${eng.menu.category}|${eng.menu.view}|${eng.menu.selectedItemId ?? ""}|${eng.menu.hoveredItemId ?? ""}|${eng.availableDollars}|${world.shop.bought.length}|${drawer.activePropsGroup.children.length}`,
      );
    }

    const finalPropPoses = drawer.activePropsGroup.children.map((m) => ({
      name: m.name,
      x: m.position.x,
      y: m.position.y,
      z: m.position.z,
      yaw: m.rotation.y,
    }));

    const finalMemoryJson = writeShopMemory(sys.engine().exportMemory(), config);
    const finalWorldShopJson = JSON.stringify(world.shop);
    const finalEventsCount = sys.engine().raisedEvents.length;
    const finalSoundsCount = sys.engine().sounds.length;
    const canvasRedrawCount = drawer.canvasRedrawCount;

    // Dispose drawer and verify ZERO leaked GPU resources across the entire 500-tick run.
    drawer.dispose();
    // Idempotent second dispose must not double-dispose anything.
    drawer.dispose();

    for (const g of allSeenGeos) {
      expect(tracker.geoCounts.get(g) ?? 0, "BufferGeometry dispose count").toBe(1);
    }
    for (const m of allSeenMats) {
      expect(tracker.matCounts.get(m) ?? 0, "Material dispose count").toBe(1);
    }
    for (const t of allSeenTexs) {
      expect(tracker.texCounts.get(t) ?? 0, "Texture dispose count").toBe(1);
    }

    return {
      ticksStepped: totalTicks,
      nightRollovers,
      handsEnded,
      totalBoughtDeliveries,
      maxActivePropsSeen,
      canvasRedrawCount,
      perTickDigest,
      finalMemoryJson,
      finalWorldShopJson,
      finalEventsCount,
      finalSoundsCount,
      finalPropPoses,
      disposedResourceCounts: {
        geometries: allSeenGeos.size,
        materials: allSeenMats.size,
        textures: allSeenTexs.size,
      },
    };
  } finally {
    sys.dispose();
    tracker.restore();
  }
};

describe("Pass 19 — 500-tick rapid deterministic fuzz & two-run determinism", () => {
  it("survives 500 ticks of rapid tab/toggle/buy/VR+keyboard/hand/night fuzz with zero leaks and bit-exact determinism", () => {
    const runA = runDeterministicFuzz(0x5f3759df, 500);
    const runB = runDeterministicFuzz(0x5f3759df, 500);

    // Ensure the fuzz stream genuinely exercised rollovers, hands, purchases, and 3D props.
    expect(runA.ticksStepped).toBe(500);
    expect(runA.nightRollovers).toBe(1);
    expect(runA.handsEnded).toBeGreaterThanOrEqual(10);
    expect(runA.totalBoughtDeliveries).toBeGreaterThanOrEqual(2);
    expect(runA.maxActivePropsSeen).toBeGreaterThanOrEqual(1);
    expect(runA.disposedResourceCounts.geometries).toBeGreaterThan(0);
    expect(runA.disposedResourceCounts.materials).toBeGreaterThan(0);

    // Bit-exact two-run determinism across every tick, final state, and 3D prop pose.
    expect(runB.perTickDigest).toEqual(runA.perTickDigest);
    expect(runB.finalMemoryJson).toBe(runA.finalMemoryJson);
    expect(runB.finalWorldShopJson).toBe(runA.finalWorldShopJson);
    expect(runB.finalEventsCount).toBe(runA.finalEventsCount);
    expect(runB.finalSoundsCount).toBe(runA.finalSoundsCount);
    expect(runB.canvasRedrawCount).toBe(runA.canvasRedrawCount);
    expect(runB.finalPropPoses).toEqual(runA.finalPropPoses);
    expect(runB.disposedResourceCounts).toEqual(runA.disposedResourceCounts);
  });

  it("handles high-throughput 500-tick multi-prop spawning across 3 night rollovers with zero duplicates, zero leaks, and bit-exact determinism", () => {
    const runA = runDeterministicFuzz(0x13579bdf, 500, { fastServe: true });
    const runB = runDeterministicFuzz(0x13579bdf, 500, { fastServe: true });

    expect(runA.ticksStepped).toBe(500);
    expect(runA.nightRollovers).toBe(3);
    expect(runA.totalBoughtDeliveries).toBeGreaterThanOrEqual(20);
    expect(runA.maxActivePropsSeen).toBeGreaterThanOrEqual(8);

    expect(runB.perTickDigest).toEqual(runA.perTickDigest);
    expect(runB.finalMemoryJson).toBe(runA.finalMemoryJson);
    expect(runB.finalWorldShopJson).toBe(runA.finalWorldShopJson);
    expect(runB.finalPropPoses).toEqual(runA.finalPropPoses);
    expect(runB.disposedResourceCounts).toEqual(runA.disposedResourceCounts);
  });
});
