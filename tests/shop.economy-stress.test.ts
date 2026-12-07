// Shop Pass 18: Multi-night economy, mid-hand buy-deferral, 3D prop integrity & determinism stress suite.
// Exercises 20+ hands across 3 nights, mixing immediate purchases, mid-hand deferred purchases via
// settleTakingPayment, nightOver teardown, onNewNight resets, roll-break exact-change purchases,
// $0 bankroll boundary, buying all 18 catalog items, save/reload cycles, GPU disposal, and bit-exact
// determinism across two independent runs of the same event stream.
import * as THREE from "three";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine, stillSource } from "../src/core/engine";
import { loadMemory, saveMemory, STORAGE_KEY, type Store } from "../src/core/storage";
import { makeSystems } from "../src/core/systems";
import {
  emptyWorld,
  stillInputs,
  type Ctx,
  type FrameInfo,
  type Inputs,
  type InputSource,
  type Stage,
  type World,
} from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { readTheList } from "../src/sound/testing/listread";
import { TABLE } from "../src/scenes/table/layout";
import {
  createShopEngine,
  netAvailableDollars,
  nonPotDollars,
  priceInStacks,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  settleTakingPayment,
  SHOP_ITEMS,
  shopSystem,
  SLIDE_ACROSS_SECONDS,
  takePayment,
  type PlayerWallet,
  type ShopItemId,
} from "../src/shop";
import { buildShopScene as buildShopSceneAlone } from "../src/shop/draw3d";
import { MAX_DRAWN_THINGS } from "../src/shop/things";
import { readStands } from "./shop.stand-helper";
import { drawnCountOf, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself). Of the eighteen
// things on the menu the shop draws a model for each thing of all eighteen (B421, point 3; it was eleven).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));

// ---------------------------------------------------------------------------
// Shared test helpers (3D stage, mock canvas, GPU disposal tracker, Store)
// ---------------------------------------------------------------------------

const makeMockCanvas = (width = 256, height = 160): HTMLCanvasElement => {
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
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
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
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };
  return {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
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

const makeInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
    dt: 1 / 60,
  }) as unknown as Inputs;

interface ResourceSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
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
    if (r.geometry) geometries.add(r.geometry);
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

interface DisposeTracker {
  geoCounts: Map<THREE.BufferGeometry, number>;
  matCounts: Map<THREE.Material, number>;
  texCounts: Map<THREE.Texture, number>;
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
    restore() {
      geoSpy.mockRestore();
      matSpy.mockRestore();
      texSpy.mockRestore();
    },
  };
};

const assertAllDisposedOnce = (
  snap: ResourceSnapshot,
  tracker: DisposeTracker,
  label: string,
): void => {
  for (const g of snap.geometries) {
    expect(tracker.geoCounts.get(g) ?? 0, `${label}: BufferGeometry dispose count`).toBe(1);
  }
  for (const m of snap.materials) {
    expect(tracker.matCounts.get(m) ?? 0, `${label}: Material dispose count`).toBe(1);
  }
  for (const t of snap.textures) {
    expect(tracker.texCounts.get(t) ?? 0, `${label}: Texture dispose count`).toBe(1);
  }
};

const assertZeroDuplicateOrOrphanedProps = (
  activePropsGroup: THREE.Group,
  bought: readonly { item: string }[],
  label: string,
): void => {
  // One model for each bought thing that is the shop's to draw, up to the most the shop draws at once.
  const expectedCount = Math.min(drawnCountOf(bought), MAX_DRAWN_THINGS);
  expect(activePropsGroup.children.length, `${label}: activePropsGroup child count`).toBe(
    expectedCount,
  );
  const seenObjects = new Set<THREE.Object3D>();
  const seenPosKeys = new Set<string>();
  for (const child of activePropsGroup.children) {
    expect(seenObjects.has(child), `${label}: duplicate Object3D instance`).toBe(false);
    seenObjects.add(child);
    const posKey = `${child.position.x.toFixed(4)},${child.position.y.toFixed(4)},${child.position.z.toFixed(4)}`;
    expect(seenPosKeys.has(posKey), `${label}: two props at the same place ${posKey}`).toBe(
      false,
    );
    seenPosKeys.add(posKey);
  }
};

const makeMemoryStore = (): Store & { dump(): Record<string, string> } => {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    dump: () => Object.fromEntries(data.entries()),
  };
};

const makeWorldWithHouseCard = (seed = config.seed): World => {
  const w = emptyWorld(config, seed, "capture", "hand.before-draw");
  const leftRest = restPose("left", config);
  const rightRest = restPose("right", config);
  w.hands.left.wrist.p = [...leftRest.p];
  w.hands.right.wrist.p = [...rightRest.p];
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

// ---------------------------------------------------------------------------
// Live multi-night runner (used by both the stress test & determinism test)
// ---------------------------------------------------------------------------

interface NightSummary {
  readonly nightIndex: number;
  readonly seed: number;
  readonly handsPlayed: number;
  readonly finalTick: number;
  readonly boughtItems: readonly { readonly item: string; readonly tick: number }[];
  readonly moneySpentEvents: readonly {
    readonly tick: number;
    readonly to: string;
    readonly stacks: number;
    readonly what: string;
  }[];
  readonly rollBrokenCount: number;
  readonly finalPlayerDollars: number;
  readonly finalTotalDollars: number;
  readonly savedMemoryJson: string | null;
  readonly raisedShopEvents: readonly {
    readonly event: string;
    readonly tick: number;
    readonly moment: string | null;
  }[];
  readonly dispatchedCount: number;
  readonly soundEventCount: number;
}

interface MultiNightResult {
  readonly nights: readonly NightSummary[];
  readonly totalHandsPlayed: number;
  readonly totalDeliveredItems: number;
  readonly totalRollBreaks: number;
  readonly totalMidHandDeferredBuys: number;
  readonly totalNightOverDrops: number;
}

const NIGHT_BUY_PLANS: readonly (readonly {
  readonly hand: number;
  readonly stage: "deal" | "before_draw" | "after_draw";
  readonly item: ShopItemId;
}[] )[] = [
  // Night 1: mix of mid-hand deferred (deal) and immediate (before_draw / after_draw) buys + roll break
  [
    { hand: 1, stage: "before_draw", item: "beer" },
    { hand: 2, stage: "deal", item: "whiskey_bottle" },
    { hand: 3, stage: "after_draw", item: "boombox" },
    { hand: 4, stage: "deal", item: "dice" },
    { hand: 6, stage: "before_draw", item: "camera" },
  ],
  // Night 2: more items + deferred buys
  [
    { hand: 1, stage: "deal", item: "lighter" },
    { hand: 2, stage: "before_draw", item: "darts" },
    { hand: 4, stage: "deal", item: "extinguisher" },
    { hand: 5, stage: "after_draw", item: "peanuts" },
    { hand: 7, stage: "before_draw", item: "clippers" },
  ],
  // Night 3: remaining high-value items + deferred buys
  [
    { hand: 1, stage: "before_draw", item: "tonic" },
    { hand: 2, stage: "deal", item: "flare" },
    { hand: 3, stage: "after_draw", item: "bottle_rocket" },
    { hand: 5, stage: "deal", item: "hairspray" },
    { hand: 7, stage: "before_draw", item: "firecrackers" },
  ],
];

/** A live session of three nights played one night at a time, so that a test need play no more than one night
 * (the lead's B1070, 6). The nights are chained as before by the one memory store; `result()` is what the three
 * nights played in one call gave. */
interface LiveSession {
  nightsPlayed(): number;
  /** Plays the next night whole, with every per-tick invariant and end-of-night check. */
  playNight(): void;
  result(): MultiNightResult;
}

const startLiveSession = (opts: {
  readonly seeds: readonly [number, number, number];
  readonly handsPerNight: number;
  readonly verify3D?: boolean;
}): LiveSession => {
  const store = makeMemoryStore();
  const nights: NightSummary[] = [];
  let totalHandsPlayed = 0;
  let totalDeliveredItems = 0;
  let totalRollBreaks = 0;
  let totalMidHandDeferredBuys = 0;
  let totalNightOverDrops = 0;

  const playNight = (): void => {
    const n = nights.length;
    if (n >= 3) throw new Error("the session has three nights, all played");
    const seed = opts.seeds[n];
    const loadedMemory = loadMemory("autopilot", store);
    expect(loadedMemory.nightsPlayed).toBe(n);

    // Give the player $600 ($100 loose + 10 rolls = $500) so 7+ hands & multiple buys
    // across every night never prematurely bust out while guaranteeing live roll breaks.
    const set = makeSystems({
      numbers: (base) => ({
        ...base,
        startDollars: 600,
        startStacks: 10,
        startRolls: 10,
        startTotalStacks: 60,
      }),
    });

    const pendingPresses: string[] = [];
    const scriptedSource: InputSource = {
      name: "scripted",
      at: (tick) => {
        const base = stillInputs(tick, config);
        if (pendingPresses.length === 0) return base;
        return { ...base, presses: pendingPresses.splice(0, pendingPresses.length) };
      },
    };

    const engine = createEngine({
      seed,
      mode: "autopilot",
      preset: "night.first",
      config,
      systems: set.systems,
      autoplay: true,
      source: scriptedSource,
      before: (w) => {
        w.talk.memory = loadedMemory;
      },
    });

    // Optional 3D scene attachment to verify zero duplicate/orphaned prop meshes & clean disposal
    let stage: Stage | null = null;
    let drawer: ReturnType<typeof buildShopScene> | null = null;
    let disposeTracker: DisposeTracker | null = null;
    if (opts.verify3D) {
      disposeTracker = trackDisposals();
      stage = makeStage("film");
      drawer = buildShopScene(stage, makeCtx());
    }

    const initView = engine.world.game.view!;
    const initialTotalDollars = initView.totalDollars;
    let topUpDollars = 0;
    let houseSpentDollars = 0;
    let rollBrokenCount = 0;
    let handsCompleted = 0;
    let frameIdx = 0;
    let leaveSent = false;
    const plan = NIGHT_BUY_PLANS[n];
    const firedPlanIdx = new Set<number>();
    const moneySpentEvents: {
      tick: number;
      to: string;
      stacks: number;
      what: string;
    }[] = [];

    let lastDrawnBoughtCount = -1;
    let handEndedThisTick = false;

    const maxTicks = 120_000;
    // The longest total stand of an order on this night (B1650, 4): read and printed, no number set on it.
    const stands = readStands(set.shop.engine());
    for (let t = 0; t < maxTicks && !engine.world.game.over; t++) {
      const viewBefore = engine.world.game.view;

      // Trigger scripted immediate and mid-hand deferred purchases
      if (viewBefore && !viewBefore.nightOver) {
        for (let i = 0; i < plan.length; i++) {
          if (firedPlanIdx.has(i)) continue;
          const step = plan[i];
          if (viewBefore.handNumber === step.hand && viewBefore.stage === step.stage) {
            const itemPrice = priceInStacks(step.item, config) * config.game.stackValue;
            if (set.shop.engine().availableDollars >= itemPrice) {
              firedPlanIdx.add(i);
              pendingPresses.push(`shop.buy:${step.item}`);
              if (step.stage === "deal") {
                totalMidHandDeferredBuys += 1;
              }
            }
          }
        }

        // Once we have completed our target hands for this night, queue a final unpaid order right
        // as we leave so nightOver teardown is exercised live on every night!
        if (
          !leaveSent &&
          handsCompleted >= opts.handsPerNight &&
          viewBefore.stage === "none" &&
          set.shop.engine().buying.queue.length === 0
        ) {
          leaveSent = true;
          if (set.shop.engine().availableDollars >= 10) {
            pendingPresses.push("shop.buy:glass");
            totalNightOverDrops += 1;
          }
          pendingPresses.push('move:{"do":"leave"}');
        }
      }

      engine.step(1);
      stands.after(engine.world.tick);

      handEndedThisTick = false;
      // Process happenings for exact conservation accounting
      for (const h of engine.world.game.happenings) {
        if (h.kind === "man_tops_up") {
          topUpDollars += h.dollars;
        } else if (h.kind === "money_spent") {
          if (h.to === "house") {
            houseSpentDollars += h.dollars;
          }
          moneySpentEvents.push({
            tick: h.tick,
            to: h.to,
            stacks: h.stacks,
            what: h.what,
          });
        } else if (h.kind === "roll_broken") {
          rollBrokenCount += 1;
        } else if (h.kind === "hand_ended") {
          handsCompleted += 1;
          handEndedThisTick = true;
        }
      }

      const view = engine.world.game.view!;
      const shopEng = set.shop.engine();

      // Invariant 1: Zero negative bankroll on EVERY tick (fast throw in hot loop)
      if (
        view.seats.You.dollars < 0 ||
        view.player.looseStacks < 0 ||
        view.player.rolls < 0 ||
        shopEng.wallet.looseStacks < 0 ||
        shopEng.wallet.rolls < 0 ||
        shopEng.availableDollars < 0 ||
        nonPotDollars(shopEng.wallet, config) < 0
      ) {
        throw new Error(
          `Negative bankroll at night ${n + 1} tick ${engine.world.tick}: ` +
            `you=${view.seats.You.dollars} loose=${view.player.looseStacks} rolls=${view.player.rolls}`,
        );
      }

      // Invariant 2: Exact player pile decomposition & shop wallet parity on EVERY tick
      const pileDollars =
        view.player.looseStacks * config.game.stackValue +
        view.player.rolls * config.game.rollValue;
      if (pileDollars !== view.seats.You.dollars || nonPotDollars(shopEng.wallet, config) !== view.seats.You.dollars) {
        throw new Error(
          `Wallet mismatch at night ${n + 1} tick ${engine.world.tick}: ` +
            `pile=${pileDollars} you=${view.seats.You.dollars} shop=${nonPotDollars(shopEng.wallet, config)}`,
        );
      }

      // Invariant 3: Exact room-wide bankroll conservation on EVERY tick
      const roomSum =
        view.seats.You.dollars +
        view.seats.Sal.dollars +
        view.seats.Vince.dollars +
        view.seats.Donnie.dollars +
        view.potDollars +
        houseSpentDollars;
      if (view.totalDollars !== initialTotalDollars + topUpDollars || roomSum !== view.totalDollars) {
        throw new Error(
          `Bankroll conservation violated at night ${n + 1} tick ${engine.world.tick}: ` +
            `roomSum=${roomSum} total=${view.totalDollars} expected=${initialTotalDollars + topUpDollars}`,
        );
      }

      // Invariant 4: 3D prop mesh audit on every delivery, hand end, and nightOver
      const boughtCount = engine.world.shop.bought.length;
      if (drawer && (boughtCount !== lastDrawnBoughtCount || handEndedThisTick || engine.world.game.over)) {
        lastDrawnBoughtCount = boughtCount;
        drawer.draw(engine.world, makeFrame(frameIdx++), shopEng.menu, shopEng.availableDollars);
        assertZeroDuplicateOrOrphanedProps(
          drawer.activePropsGroup,
          engine.world.shop.bought,
          `night ${n + 1} tick ${engine.world.tick}`,
        );
      }
    }

    expect(engine.world.game.over, `night ${n + 1} must reach nightOver`).toBe(true);
    expect(handsCompleted, `night ${n + 1} hands completed`).toBeGreaterThanOrEqual(
      opts.handsPerNight,
    );

    // Step 2 more ticks after nightOver to confirm no unpaid order is delivered for free
    // and menu stays closed.
    const boughtAtOver = engine.world.shop.bought.length;
    engine.setSource(stillSource(config));
    engine.step(2);
    expect(set.shop.engine().menu.open).toBe(false);
    expect(set.shop.engine().buying.queue.filter((o) => !o.paid)).toHaveLength(0);
    expect(engine.world.shop.bought.length).toBe(boughtAtOver);

    console.log(stands.say(`night ${n + 1} of the three, seed ${seed} (tests/shop.economy-stress.test.ts)`));

    // Save memory to persistent store (simulating browser save/reload cycle across nights)
    const savedOk = saveMemory("autopilot", store, engine.world.talk.memory);
    expect(savedOk).toBe(true);

    // Teardown 3D scene and verify 100% GPU resource disposal (zero orphaned meshes)
    if (drawer && disposeTracker) {
      const snap = collectResources(drawer.group);
      drawer.dispose();
      assertAllDisposedOnce(snap, disposeTracker, `night ${n + 1} reload teardown`);
      expect(drawer.activePropsGroup.children).toHaveLength(0);
      disposeTracker.restore();
    }

    const finalView = engine.world.game.view!;
    totalHandsPlayed += handsCompleted;
    totalDeliveredItems += engine.world.shop.bought.length;
    totalRollBreaks += rollBrokenCount;

    nights.push({
      nightIndex: n + 1,
      seed,
      handsPlayed: handsCompleted,
      finalTick: engine.world.tick,
      boughtItems: engine.world.shop.bought.map((b) => ({ item: b.item, tick: b.tick })),
      moneySpentEvents,
      rollBrokenCount,
      finalPlayerDollars: finalView.seats.You.dollars,
      finalTotalDollars: finalView.totalDollars,
      savedMemoryJson: store.getItem(STORAGE_KEY),
      raisedShopEvents: set.shop
        .engine()
        .raisedEvents.map((e) => ({ event: e.event, tick: e.tick, moment: e.moment })),
      dispatchedCount: set.shop.dispatchedEvents().length,
      soundEventCount: engine.world.sound.events.length,
    });
  };

  return {
    nightsPlayed: () => nights.length,
    playNight,
    result: () => ({
      nights: [...nights],
      totalHandsPlayed,
      totalDeliveredItems,
      totalRollBreaks,
      totalMidHandDeferredBuys,
      totalNightOverDrops,
    }),
  };
};

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

describe("Shop Pass 18: multi-night economy, mid-hand deferral, 3D prop integrity & determinism stress", () => {
  // The nights of this file are the page's nights: the sound's list is read before the first of them (the lead's
  // rulings B813 and B1635 (2)), so a line with a voice file lasts its file's length and not its silent length.
  beforeAll(async () => {
    const read = await readTheList();
    console.log(`list read: ${read.said}`);
  });

  const originalDocument = (globalThis as { document?: unknown }).document;

  beforeEach(() => {
    (globalThis as { document?: unknown }).document = {
      createElement: (tag: string) => {
        if (tag === "canvas") return makeMockCanvas();
        return {};
      },
    };
  });

  afterEach(() => {
    if (originalDocument === undefined) {
      delete (globalThis as { document?: unknown }).document;
    } else {
      (globalThis as { document?: unknown }).document = originalDocument;
    }
    vi.restoreAllMocks();
  });

  // The live session is played one night to a test (the lead's B1070, 6: each test under half its limit on a quiet
  // machine; no limit is changed). Before, the one test below played the three nights itself: 45.4 s of its 60 s on
  // the shop's machine inside the three-file run. What it asserted it asserts still, on the same session; each
  // night's test asserts that night's hands and its saved memory as well. A test run without the ones before it (a
  // name filter) plays the nights it lacks itself, so only the whole file, or the whole describe, keeps each test
  // to one night.
  let live: LiveSession | null = null;
  const liveThrough = (night: number): MultiNightResult => {
    live ??= startLiveSession({ seeds: [1987, 1988, 1989], handsPerNight: 7, verify3D: true });
    while (live.nightsPlayed() < night) live.playNight();
    return live.result();
  };
  const expectNightPlayed = (result: MultiNightResult, night: number): void => {
    const played = result.nights[night - 1];
    expect(played.nightIndex).toBe(night);
    expect(played.handsPlayed).toBeGreaterThanOrEqual(7);
    expect(played.savedMemoryJson).not.toBeNull();
    expect((JSON.parse(played.savedMemoryJson!) as { nightsPlayed: number }).nightsPlayed).toBe(night);
  };
  for (const night of [1, 2, 3]) {
    it(
      `the live session, night ${night} of 3: 7 or more hands with mid-hand deferred buys, the 3D prop checks and the teardown, and the memory saved with ${night} night${night === 1 ? "" : "s"} played`,
      () => expectNightPlayed(liveThrough(night), night),
      60_000,
    );
  }

  it(
    "simulates 21+ live hands across 3 nights with mid-hand deferred buys, roll breaks, nightOver teardown, 3D prop checks, and save/reload cycles",
    () => {
      const result = liveThrough(3);

      expect(result.nights).toHaveLength(3);
      expect(result.totalHandsPlayed).toBeGreaterThanOrEqual(21);
      expect(result.totalDeliveredItems).toBeGreaterThanOrEqual(6);
      expect(result.totalRollBreaks).toBeGreaterThanOrEqual(1);
      expect(result.totalMidHandDeferredBuys).toBeGreaterThanOrEqual(3);
      expect(result.totalNightOverDrops).toBeGreaterThanOrEqual(1);

      // Every night persisted memory cleanly across save/reload boundaries
      for (let i = 0; i < 3; i++) {
        const raw = result.nights[i].savedMemoryJson;
        expect(raw).not.toBeNull();
        const parsed = JSON.parse(raw!) as { version: number; nightsPlayed: number };
        expect(parsed.nightsPlayed).toBe(i + 1);
      }
    },
    60_000,
  );

  it("buys all 18 catalog items with roll-break exact-change accounting down to exact $0 bankroll, mounts all 18 3D props with zero duplicates, and verifies settleTakingPayment + onNewNight edge cases", () => {
    const totalCatalogDollars = SHOP_ITEMS.reduce((sum, it) => sum + it.price, 0);
    expect(SHOP_ITEMS).toHaveLength(18);
    expect(totalCatalogDollars).toBe(390);

    // Calibrate wallet to exact $390: 4 loose stacks ($40) + 7 rolls ($350) + $100 untouched pot.
    const wallet: PlayerWallet = { looseStacks: 4, rolls: 7, potDollars: 100 };
    const engine = createShopEngine({ config, startTick: 0, wallet });
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx());
    const world = makeWorldWithHouseCard();
    const tracker = trackDisposals();

    const reachTicks = secondsToTicks(REACH_UNDER_SECONDS, config);
    const slideTicks = secondsToTicks(SLIDE_ACROSS_SECONDS, config);
    let expectedRemaining = totalCatalogDollars;
    let totalRollsBroken = 0;
    let frameIdx = 0;

    // 1. Buy all 18 items one by one, exercising roll-break exact change and mid-hand deferral.
    for (let idx = 0; idx < SHOP_ITEMS.length; idx++) {
      const item = SHOP_ITEMS[idx];
      const beforeDollars = nonPotDollars(engine.wallet, config);
      const beforeRolls = engine.wallet.rolls;
      const beforeLoose = engine.wallet.looseStacks;
      expect(beforeDollars).toBe(expectedRemaining);

      // Alternate between immediate buy and mid-hand deferred buy (salDealing -> settleTakingPayment)
      const deferred = idx % 2 === 1;
      const buyOutcome = engine.buyDirect(item.id);
      expect(buyOutcome.payment?.ok, `${item.id} purchase should succeed`).toBe(true);
      expect(buyOutcome.order).not.toBeNull();

      if (deferred) {
        // Hold while Sal is dealing (order stays queued, wallet untouched)
        engine.advanceTicks(5, { level1TalkActive: false, salDealing: true, deferSpendToGame: true });
        expect(engine.buying.queue[0]?.phase).toBe("queued");
        expect(nonPotDollars(engine.wallet, config)).toBe(beforeDollars);

        // Sal opens gap -> emits spend & enters taking_payment
        const takeStep = engine.step({
          level1TalkActive: false,
          salDealing: false,
          deferSpendToGame: true,
        });
        expect(takeStep.serve.spends).toEqual([
          { stacks: priceInStacks(item.id, config), to: "house", what: item.id },
        ]);
        expect(engine.buying.queue[0]?.phase).toBe("taking_payment");

        // Simulate game confirming spend with roll-break exact change
        const payRes = takePayment(engine.wallet, item.price, config);
        expect(payRes.ok).toBe(true);
        if (payRes.ok) {
          totalRollsBroken += payRes.rollsBroken;
          const expectedShortfall = Math.max(0, payRes.paidStacks - beforeLoose);
          const expectedChange =
            payRes.rollsBroken > 0 ? payRes.rollsBroken * 5 - expectedShortfall : 0;
          expect(payRes.changeStacks).toBe(expectedChange);
          expect(engine.wallet.rolls).toBe(beforeRolls - payRes.rollsBroken);
        }

        // Settle via settleTakingPayment on next tick
        engine.step({
          level1TalkActive: false,
          salDealing: false,
          deferSpendToGame: true,
          gameMoneySpent: [
            { to: "house", stacks: priceInStacks(item.id, config), what: item.id },
          ],
        });
        expect(engine.buying.queue[0]?.paid).toBe(true);
        expect(engine.buying.queue[0]?.phase).toBe("reaching_under");
      } else {
        // Immediate non-deferred payment through stepServeQueue -> takePayment
        const stepOut = engine.step({ level1TalkActive: false, salDealing: false });
        expect(stepOut.serve.spends).toHaveLength(1);
        totalRollsBroken += beforeRolls - engine.wallet.rolls;
      }

      // Advance through reach + slide to delivery
      const deliverOut = engine.advanceTicks(reachTicks + slideTicks + 1, {
        level1TalkActive: false,
        salDealing: false,
      });
      expect(deliverOut.delivered).toHaveLength(1);
      expect(deliverOut.delivered[0].itemId).toBe(item.id);

      expectedRemaining -= item.price;
      expect(nonPotDollars(engine.wallet, config)).toBe(expectedRemaining);
      expect(engine.wallet.looseStacks).toBeGreaterThanOrEqual(0);
      expect(engine.wallet.rolls).toBeGreaterThanOrEqual(0);
      expect(engine.wallet.potDollars).toBe(100); // Pot money NEVER touched

      // Sync to world & draw 3D props -> verify zero duplicates / exact count
      engine.syncWorld(world, engine.sounds.length);
      drawer.draw(world, makeFrame(frameIdx++), engine.menu, engine.availableDollars);
      assertZeroDuplicateOrOrphanedProps(
        drawer.activePropsGroup,
        world.shop.bought,
        `after buying #${idx + 1} (${item.id})`,
      );
    }

    // All 7 rolls were broken cleanly and bankroll landed on exact $0
    expect(totalRollsBroken).toBe(7);
    expect(engine.wallet.rolls).toBe(0);
    expect(engine.wallet.looseStacks).toBe(0);
    expect(nonPotDollars(engine.wallet, config)).toBe(0);
    expect(engine.availableDollars).toBe(0);
    expect(engine.wallet.potDollars).toBe(100);
    expect(world.shop.bought).toHaveLength(18);
    expect(drawer.activePropsGroup.children).toHaveLength(drawnCountOf(world.shop.bought));
    // B421, point 3: a model for each thing of the eighteen orders (two dice, three darts), 21; it was 11 when the seven second copies were the table's to draw.
    expect(drawnCountOf(world.shop.bought)).toBe(21);

    // 2. $0 bankroll boundary: every item is unbuyable, potDollars cannot be spent, never negative
    const shortBefore = engine.raisedEvents.filter((e) => e.event === "buy.short").length;
    engine.tapTile("beer");
    const detail = engine.getDetailView();
    expect(detail?.canBuy).toBe(false);
    expect(detail?.buyStruckThrough).toBe(true);
    const failedBuy = engine.tapBuy();
    expect(failedBuy.order).toBeNull();
    expect(failedBuy.menu.events).toContain("buy.short");
    expect(engine.raisedEvents.filter((e) => e.event === "buy.short").length).toBe(
      shortBefore + 1,
    );
    expect(engine.wallet.looseStacks).toBe(0);
    expect(engine.wallet.rolls).toBe(0);
    expect(engine.wallet.potDollars).toBe(100);

    // 3. Edge case: money_spent confirmed on the exact same tick nightOver becomes true!
    // The price is not silently forfeited after game took the money: by the lead's ruling B1345 (2) it is given
    // back on that tick, once, and nothing is served after the night (until that ruling this row held the paid
    // order to its reach, "shop.under" sounding, after the night's end). A second, unpaid queued order is dropped
    // without free delivery and without a giving back.
    const edgeShop = createShopEngine({
      config,
      wallet: { looseStacks: 3, rolls: 0, potDollars: 0 },
    });
    edgeShop.buyDirect("beer"); // order 1 ($10)
    edgeShop.buyDirect("dice"); // order 2 ($10, queued behind order 1)
    edgeShop.step({ level1TalkActive: false, salDealing: false, deferSpendToGame: true });
    expect(edgeShop.buying.queue).toHaveLength(2);
    expect(edgeShop.buying.queue[0].phase).toBe("taking_payment");
    expect(edgeShop.buying.queue[1].phase).toBe("queued");

    const settled = settleTakingPayment(edgeShop.buying, edgeShop.tick + 1, {
      level1TalkActive: false,
      salDealing: false,
      deferSpendToGame: true,
      nightOver: true,
      gameMoneySpent: [{ to: "house", stacks: 1, what: "beer" }],
    });
    expect(settled.sounds.some((s) => s.id === "shop.under")).toBe(false);
    expect(edgeShop.buying.queue).toHaveLength(0);
    expect(settled.givenBack?.map((g) => `${g.itemId} ${g.stacks} stack $${g.dollars} ${g.phase}`)).toEqual(["beer 1 stack $10 taking_payment"]);
    expect(edgeShop.buying.purchaseHistory.map((b) => b.itemId)).not.toContain("beer");
    // once: the same call again gives nothing back
    const again = settleTakingPayment(edgeShop.buying, edgeShop.tick + 2, { level1TalkActive: false, salDealing: false, deferSpendToGame: true, nightOver: true, gameMoneySpent: [{ to: "house", stacks: 1, what: "beer" }] });
    expect(again.givenBack).toBeUndefined();

    // 4. onNewNight tears down all 18 mounted 3D props and disposes 100% of prop GPU resources
    const mountedPropsSnap = collectResources(drawer.activePropsGroup);
    expect(mountedPropsSnap.geometries.size).toBeGreaterThan(0);
    engine.onNewNight();
    engine.syncWorld(world, engine.sounds.length);
    drawer.draw(world, makeFrame(frameIdx++), engine.menu, engine.availableDollars);
    assertZeroDuplicateOrOrphanedProps(drawer.activePropsGroup, [], "after onNewNight");
    assertAllDisposedOnce(mountedPropsSnap, tracker, "18-prop onNewNight teardown");

    drawer.dispose();
    tracker.restore();
  });

  it("preserves exact bankroll conservation, GPU hygiene, and nightOver input blocking across 3 nights & 24 hands in a persistent shopSystem", () => {
    const sys = shopSystem({ config });
    const world = makeWorldWithHouseCard(2026);
    // The cap (B813, src/shop/cap.ts): with eight bought things in the head's view a ninth order waits under the
    // table, unpaid. What is counted here is the money, so the head looks behind the player all three nights
    // and no order waits: the oldest order goes as each new one comes.
    world.hands.head.q = [0, 1, 0, 0];
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx());
    const tracker = trackDisposals();

    sys.init(world, makeCtx());

    const reachTicks = secondsToTicks(REACH_UNDER_SECONDS, config);
    const slideTicks = secondsToTicks(SLIDE_ACROSS_SECONDS, config);
    let tick = 1;
    let frameIdx = 0;

    for (let night = 1; night <= 3; night++) {
      // Fresh night bankroll: $200 = 15 loose ($150) + 1 roll ($50)
      let playerLoose = 15;
      let playerRolls = 1;
      let houseDollars = 0;
      let potDollars = 0;
      const startingBankroll = playerLoose * 10 + playerRolls * 50;
      let expectedNetPokerDelta = 0;

      const syncMockView = (
        handNumber: number,
        stageName: "before_draw" | "deal" | "none",
        nightOver: boolean,
      ) => {
        const dollars = playerLoose * 10 + playerRolls * 50;
        world.game.over = nightOver;
        world.game.view = {
          tick,
          seed: 2026 + night,
          nightNumber: night,
          nightOver,
          nightEndReason: nightOver ? "left" : null,
          handNumber,
          phase: handNumber <= 4 ? "early" : "middle",
          stage: stageName,
          round: stageName === "before_draw" ? "before_draw" : null,
          keysHand: false,
          potStacks: Math.floor(potDollars / 10),
          potDollars,
          turn: null,
          turnStartedTick: null,
          toCallStacks: 0,
          toCallDollars: 0,
          betStacks: 1,
          raisesMadeThisRound: 0,
          raisesLeftThisRound: 2,
          lastBetOrRaiseBy: null,
          betOnPlayerFirstTime: false,
          lastMove: null,
          showdown: null,
          seats: {
            You: { dollars } as unknown as NonNullable<World["game"]["view"]>["seats"]["You"],
          } as unknown as NonNullable<World["game"]["view"]>["seats"],
          order: ["Donnie", "You", "Vince", "Sal"],
          stillIn: ["Donnie", "You", "Vince", "Sal"],
          player: {
            looseStacks: playerLoose,
            rolls: playerRolls,
          } as unknown as NonNullable<World["game"]["view"]>["player"],
          totalDollars: startingBankroll + expectedNetPokerDelta,
        };
      };

      if (night > 1) {
        // Trigger onNewNight via night_started happening (tick > 0)
        const prevPropsSnap = collectResources(drawer.activePropsGroup);
        syncMockView(0, "none", false);
        world.game.happenings = [
          { kind: "night_started", tick, hand: 0, seed: 2026 + night, nightNumber: night, lastNightBust: false, startDollars: 200 },
        ];
        sys.step(world, makeInputs(), tick++, makeCtx());
        world.game.happenings = [];
        drawer.draw(world, makeFrame(frameIdx++), sys.engine().menu, sys.engine().availableDollars);
        assertZeroDuplicateOrOrphanedProps(
          drawer.activePropsGroup,
          [],
          `night ${night} reset`,
        );
        assertAllDisposedOnce(prevPropsSnap, tracker, `night ${night - 1} -> ${night} prop disposal`);
      }

      // Simulate 8 hands in this night (24 hands total across 3 nights)
      const nightItems: ShopItemId[] = [
        "beer",
        "whiskey_bottle",
        "dice",
        "peanuts",
        "darts",
        "ball",
        "quarters",
        "flare",
      ];

      for (let hand = 1; hand <= 8; hand++) {
        // Hand ante ($10 into pot)
        const anteWallet: PlayerWallet = {
          looseStacks: playerLoose,
          rolls: playerRolls,
          potDollars,
        };
        const antePay = takePayment(anteWallet, 10, config);
        expect(antePay.ok).toBe(true);
        playerLoose = anteWallet.looseStacks;
        playerRolls = anteWallet.rolls;
        potDollars += 10;

        // Place a mid-hand deferred buy during "deal" stage on odd hands, immediate on even hands
        const item = nightItems[(hand - 1) % nightItems.length];
        syncMockView(hand, hand % 2 === 1 ? "deal" : "before_draw", false);
        world.game.happenings = [];
        sys.step(world, makeInputs([`shop.buy:${item}`]), tick++, makeCtx());

        // Move to before_draw so Sal can take payment & serve
        syncMockView(hand, "before_draw", false);
        for (let k = 0; k < reachTicks + slideTicks + 4; k++) {
          // Process any emitted world.shop.spends into our mock game bankroll
          const spentHappenings: World["game"]["happenings"] = [];
          for (const sp of world.shop.spends) {
            const wObj: PlayerWallet = {
              looseStacks: playerLoose,
              rolls: playerRolls,
              potDollars,
            };
            const res = takePayment(wObj, sp.stacks * config.game.stackValue, config);
            if (res.ok) {
              playerLoose = wObj.looseStacks;
              playerRolls = wObj.rolls;
              houseDollars += res.paidDollars;
              spentHappenings.push({
                kind: "money_spent",
                tick,
                hand,
                to: sp.to,
                stacks: sp.stacks,
                dollars: res.paidDollars,
                what: sp.what,
              });
            } else {
              spentHappenings.push({
                kind: "move_refused",
                tick,
                hand,
                tried: "spend",
                reason: "not_now",
                words: "Not enough stacks.",
              });
            }
          }
          syncMockView(hand, "before_draw", false);
          world.game.happenings = spentHappenings;
          sys.step(world, makeInputs(), tick++, makeCtx());
        }

        // Hand ends: alternating win (+$20 net) / loss (-$10 ante) to keep bankroll dynamic
        if (hand % 2 === 0) {
          // Player wins pot back + $20 from table
          playerLoose += 3;
          potDollars -= 10;
          expectedNetPokerDelta += 20;
        } else {
          // Player loses ante to table
          potDollars -= 10;
          expectedNetPokerDelta -= 10;
        }

        const handEndDollars = playerLoose * 10 + playerRolls * 50;
        syncMockView(hand, "none", false);
        world.game.happenings = [
          {
            kind: "hand_ended",
            tick,
            hand,
            dollarsAfter: {
              You: handEndDollars,
              Sal: 200,
              Vince: 200,
              Donnie: 200,
            },
          },
        ];
        sys.step(world, makeInputs(), tick++, makeCtx());
        world.game.happenings = [];

        // Assert exact bankroll conservation & zero negative bankroll after every hand
        const currentDollars = playerLoose * 10 + playerRolls * 50;
        expect(playerLoose).toBeGreaterThanOrEqual(0);
        expect(playerRolls).toBeGreaterThanOrEqual(0);
        expect(currentDollars).toBeGreaterThanOrEqual(0);
        expect(currentDollars + houseDollars + potDollars).toBe(
          startingBankroll + expectedNetPokerDelta,
        );
        expect(netAvailableDollars(sys.engine().buying, sys.engine().wallet, config)).toBe(
          currentDollars,
        );

        drawer.draw(world, makeFrame(frameIdx++), sys.engine().menu, sys.engine().availableDollars);
        assertZeroDuplicateOrOrphanedProps(
          drawer.activePropsGroup,
          world.shop.bought,
          `night ${night} hand ${hand}`,
        );
      }

      // End of night: stray shop.buy press while world.game.over === true must be ignored cleanly
      syncMockView(8, "none", true);
      world.game.happenings = [];
      const soundsBefore = sys.engine().sounds.length;
      const boughtBefore = world.shop.bought.length;
      sys.step(world, makeInputs(["shop.buy:boombox"]), tick++, makeCtx());
      expect(sys.engine().menu.open).toBe(false);
      expect(sys.engine().buying.queue).toHaveLength(0);
      expect(sys.engine().sounds.length).toBe(soundsBefore);
      expect(world.shop.bought.length).toBe(boughtBefore);
    }

    drawer.dispose();
    tracker.restore();
  });

  // The two runs of one event stream were made in two tests, one run each (the lead's B851, 5): 40.2 s and 40.0 s
  // of their 90 s on the shop's machine inside the three-file run, and the second, run alone, made both runs. Now
  // each run is played one night to a test (the lead's B1070, 6). What was asserted in the two tests is asserted in
  // them still: the first run plays 21 hands or more; the second run is the first, deeply equal and the same JSON.
  // Each night of the second run is also held equal to that night of the first as it is played. No limit is
  // changed. A test run without the ones before it (a name filter) plays the nights it lacks itself.
  const determinismSeeds: readonly [number, number, number] = [3101, 3102, 3103];
  const determinismRuns: { A: LiveSession | null; B: LiveSession | null } = { A: null, B: null };
  const determinismThrough = (run: "A" | "B", night: number): MultiNightResult => {
    const session = (determinismRuns[run] ??= startLiveSession({ seeds: determinismSeeds, handsPerNight: 7, verify3D: false }));
    while (session.nightsPlayed() < night) session.playNight();
    return session.result();
  };

  for (const night of [1, 2]) {
    it(
      `the first of the two runs, night ${night} of 3: 7 or more hands`,
      () => {
        expect(determinismThrough("A", night).nights[night - 1].handsPlayed).toBeGreaterThanOrEqual(7);
      },
      90_000,
    );
  }

  it(
    "plays the first of two independent 3-night, 21+ hand runs of the same event stream",
    () => {
      expect(determinismThrough("A", 3).totalHandsPlayed).toBeGreaterThanOrEqual(21);
    },
    90_000,
  );

  for (const night of [1, 2]) {
    it(
      `the second of the two runs, night ${night} of 3: the same night as the first run's, deeply equal`,
      () => {
        const first = determinismThrough("A", night).nights[night - 1];
        const second = determinismThrough("B", night).nights[night - 1];
        expect(second).not.toBe(first);
        expect(second).toEqual(first);
      },
      90_000,
    );
  }

  it(
    "achieves bit-exact determinism across two independent 3-night, 21+ hand runs of the same event stream",
    () => {
      const runA = determinismThrough("A", 3);
      const runB = determinismThrough("B", 3);

      expect(runA.totalHandsPlayed).toBeGreaterThanOrEqual(21);
      expect(runB).not.toBe(runA);
      expect(runB).toEqual(runA);
      expect(JSON.stringify(runB)).toBe(JSON.stringify(runA));
    },
    90_000,
  );
});
