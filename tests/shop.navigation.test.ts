import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { TABLE } from "../src/scenes/table/layout";
import {
  applyHouseCardNav,
  createHouseCardState,
  createShopEngine,
  navigateHouseCard,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  shopSystem,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import { buildShopScene, CARD_PALETTE } from "../src/shop/draw3d";

interface RecordedCanvas {
  readonly canvas: HTMLCanvasElement;
  readonly texts: string[];
  readonly fillStyles: string[];
  readonly strokeStyles: string[];
  readonly getDrawPassCount: () => number;
  resetLogs(): void;
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const texts: string[] = [];
  const fillStyles: string[] = [];
  const strokeStyles: string[] = [];
  let drawPassCount = 0;
  let currentFill = "";
  let currentStroke = "";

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
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    globalAlpha: 1,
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
    fillRect: vi.fn((x: number, y: number, w: number, h: number) => {
      if (x === 0 && y === 0 && w === width && h === height) {
        drawPassCount += 1;
      }
    }),
    strokeRect: vi.fn(),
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
    strokeStyles,
    getDrawPassCount: () => drawPassCount,
    resetLogs() {
      texts.length = 0;
      fillStyles.length = 0;
      strokeStyles.length = 0;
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

const emptyInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
    dt: 1 / 60,
  }) as unknown as Inputs;

describe("Phase 6 Pass 13: House Card keyboard & VR-controller focus navigation", () => {
  it("traverses full 3x2 grids on Tabs 1-2 and 4x2 7-item grid on Tab 3 with deterministic wrapping and clamping", () => {
    const state = createHouseCardState(config);
    state.open = true;

    // ---- Tab 1: "Buy it again" (6 items, 3x2) ----
    // Row 0: lighter(0,0), whiskey_bottle(1,0), glass(2,0)
    // Row 1: beer(0,1), dice(1,1), peanuts(2,1)
    expect(state.category).toBe("Buy it again");
    expect(state.hoveredItemId).toBeNull();

    // First directional input focuses top-left tile (lighter)
    const first = navigateHouseCard(state, "right", config);
    expect(first.changed).toBe(true);
    expect(first.focusedItemId).toBe("lighter");
    expect(first.press).toBe("shop.hover:lighter");
    expect(state.hoveredItemId).toBe("lighter");

    // Horizontal wrap across Row 0
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("whiskey_bottle");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("glass");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("lighter");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("glass");

    // Vertical wrap between Row 0 and Row 1 at col 2
    expect(navigateHouseCard(state, "down", config).focusedItemId).toBe("peanuts");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("dice");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("beer");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("peanuts");
    expect(navigateHouseCard(state, "up", config).focusedItemId).toBe("glass");
    expect(navigateHouseCard(state, "up", config).focusedItemId).toBe("peanuts");

    // ---- Tab 2: "Fun and games" (5 items, 3x2 with empty bottom-right (2,1)) ----
    // Row 0: darts(0,0), ball(1,0), quarters(2,0)
    // Row 1: camera(0,1), boombox(1,1)
    const toTab2 = navigateHouseCard(state, "nextTab", config);
    expect(toTab2.changed).toBe(true);
    expect(toTab2.category).toBe("Fun and games");
    expect(toTab2.focusedItemId).toBe("darts");
    expect(state.hoveredItemId).toBe("darts");

    // Move to top-right (quarters at col 2, row 0), then down -> clamps to boombox (col 1, row 1)
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("ball");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("quarters");
    expect(navigateHouseCard(state, "down", config).focusedItemId).toBe("boombox");

    // Partial Row 1 wraps cleanly between camera(0,1) and boombox(1,1)
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("camera");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("boombox");
    expect(navigateHouseCard(state, "up", config).focusedItemId).toBe("ball");

    // ---- Tab 3: "Bad ideas" (7 items, 4x2 with empty bottom-right (3,1)) ----
    // Row 0: hairspray(0,0), flare(1,0), firecrackers(2,0), bottle_rocket(3,0)
    // Row 1: extinguisher(0,1), clippers(1,1), tonic(2,1)
    const toTab3 = navigateHouseCard(state, "nextTab", config);
    expect(toTab3.changed).toBe(true);
    expect(toTab3.category).toBe("Bad ideas");
    expect(toTab3.focusedItemId).toBe("hairspray");

    // Walk full 4-item Row 0 and wrap
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("flare");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("firecrackers");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("bottle_rocket");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("hairspray");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("bottle_rocket");

    // Down from col 3 (bottle_rocket) clamps to col 2 (tonic) on partial Row 1
    expect(navigateHouseCard(state, "down", config).focusedItemId).toBe("tonic");

    // Partial Row 1 wraps across 3 occupied tiles without landing on empty (3,1)
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("extinguisher");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("clippers");
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("tonic");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("clippers");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("extinguisher");
    expect(navigateHouseCard(state, "left", config).focusedItemId).toBe("tonic");

    // Up from col 2 (tonic) lands on col 2 (firecrackers)
    expect(navigateHouseCard(state, "up", config).focusedItemId).toBe("firecrackers");
    // Move to col 3 (bottle_rocket) and press up -> wraps to Row 1 and clamps to tonic
    expect(navigateHouseCard(state, "right", config).focusedItemId).toBe("bottle_rocket");
    expect(navigateHouseCard(state, "up", config).focusedItemId).toBe("tonic");

    // nextTab wraps from Tab 3 back to Tab 1; prevTab wraps back to Tab 3
    expect(navigateHouseCard(state, "nextTab", config).category).toBe("Buy it again");
    expect(state.hoveredItemId).toBe("lighter");
    expect(navigateHouseCard(state, "prevTab", config).category).toBe("Bad ideas");
    expect(state.hoveredItemId).toBe("hairspray");
  });

  it("supports confirm/back flow, Detail View BUY/BACK focus, SHORT bankroll gating, and lazy <=1 redraw per transition", () => {
    // Player has $30 non-pot (3 loose stacks, 0 rolls) and $500 in the pot (unspendable).
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 3, rolls: 0, potDollars: 500 },
    });
    const world = makeWorldWithHouseCard();
    const stage = makeStage("film");
    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });

    let soundCursor = 0;
    let frameNum = 0;
    const syncAndDraw = () => {
      soundCursor = engine.syncWorld(world, soundCursor);
      drawer.draw(world, makeFrame(frameNum++), engine.menu, engine.availableDollars);
    };

    // Initial closed render -> 1 draw pass
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(1);

    // 1. Confirm on closed card opens it, focuses first tile ("lighter"), emits menu.pick + buy.card, <= 1 redraw
    const beforeOpen = drawer.canvasRedrawCount;
    const openRes = applyHouseCardNav(engine, "confirm");
    expect(openRes.open).toBe(true);
    expect(openRes.press).toBe("shop.card.pick");
    expect(engine.menu.open).toBe(true);
    expect(engine.menu.hoveredItemId).toBe("lighter");
    expect(engine.sounds.some((s) => s.id === "menu.pick")).toBe(true);
    expect(engine.raisedEvents.some((e) => e.event === "buy.card")).toBe(true);

    recorded.resetLogs();
    syncAndDraw();
    expect(drawer.canvasRedrawCount - beforeOpen).toBe(1);
    expect(recorded.strokeStyles).toContain(CARD_PALETTE.hoverInnerRing);

    // 2. Switch to Tab 2 ("Fun and games") -> updates hoveredItemId to "darts" in <= 1 redraw
    const beforeTab = drawer.canvasRedrawCount;
    const tabRes = applyHouseCardNav(engine, "nextTab");
    expect(tabRes.category).toBe("Fun and games");
    expect(engine.menu.hoveredItemId).toBe("darts");

    recorded.resetLogs();
    syncAndDraw();
    expect(drawer.canvasRedrawCount - beforeTab).toBe(1);
    expect(recorded.texts).toContain("SHORT"); // camera ($40) & boombox ($50) exceed $30 non-pot

    // 3. Navigate to unaffordable "boombox" ($50 > $30 non-pot despite $500 pot) and open Detail View
    applyHouseCardNav(engine, "right"); // ball
    applyHouseCardNav(engine, "down"); // boombox
    expect(engine.menu.hoveredItemId).toBe("boombox");

    const beforeDetail = drawer.canvasRedrawCount;
    const detailRes = applyHouseCardNav(engine, "confirm");
    expect(detailRes.view).toBe("detail");
    expect(detailRes.detailFocus).toBe("buy");
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("boombox");
    expect(engine.menu.hoveredItemId).toBeNull();
    expect(engine.menu.detailFocus).toBe("buy");

    recorded.resetLogs();
    syncAndDraw();
    expect(drawer.canvasRedrawCount - beforeDetail).toBe(1);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.struckFill);

    // Confirm BUY on unaffordable boombox -> blocked, buy.short raised, zero debit, no order queued
    const shortBefore = engine.raisedEvents.filter((e) => e.event === "buy.short").length;
    const buyShortRes = applyHouseCardNav(engine, "confirm");
    expect(buyShortRes.press).toBe("shop.buy");
    expect(engine.raisedEvents.filter((e) => e.event === "buy.short").length).toBe(shortBefore + 1);
    expect(engine.availableDollars).toBe(30);
    expect(engine.wallet.potDollars).toBe(500);
    expect(engine.buying.queue).toHaveLength(0);

    // Left/right in Detail View are no-ops (0 redraws)
    const beforeNoop = drawer.canvasRedrawCount;
    expect(applyHouseCardNav(engine, "left").changed).toBe(false);
    expect(applyHouseCardNav(engine, "right").changed).toBe(false);
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(beforeNoop);

    // Down in Detail View shifts focus from BUY -> BACK (<= 1 redraw), confirm activates BACK
    const beforeFocusBack = drawer.canvasRedrawCount;
    const focusBackRes = applyHouseCardNav(engine, "down");
    expect(focusBackRes.changed).toBe(true);
    expect(focusBackRes.detailFocus).toBe("back");
    expect(engine.menu.detailFocus).toBe("back");
    syncAndDraw();
    expect(drawer.canvasRedrawCount - beforeFocusBack).toBe(1);

    const beforeBack = drawer.canvasRedrawCount;
    const confirmBackRes = applyHouseCardNav(engine, "confirm");
    expect(confirmBackRes.press).toBe("shop.back");
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();
    expect(engine.menu.detailFocus).toBeNull();
    expect(engine.menu.hoveredItemId).toBe("boombox"); // focus restored to inspected tile
    syncAndDraw();
    expect(drawer.canvasRedrawCount - beforeBack).toBe(1);

    // 4. Navigate to affordable "darts" ($20 <= $30), open Detail View, confirm BUY -> delivers & debits non-pot only
    applyHouseCardNav(engine, "left"); // camera
    applyHouseCardNav(engine, "up"); // darts
    expect(engine.menu.hoveredItemId).toBe("darts");

    applyHouseCardNav(engine, "confirm");
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("darts");
    expect(engine.menu.detailFocus).toBe("buy");

    applyHouseCardNav(engine, "confirm"); // executes BUY
    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS + SLIDE_ACROSS_SECONDS, config) + 6;
    const { delivered } = engine.advanceTicks(serveTicks, {
      level1TalkActive: false,
      salDealing: false,
    });
    expect(delivered).toHaveLength(1);
    expect(delivered[0].itemId).toBe("darts");
    expect(engine.availableDollars).toBe(10);
    expect(engine.wallet.potDollars).toBe(500);

    // 5. Back from Detail View returns to Grid View; second Back closes card & clears hoveredItemId in <= 1 redraw
    const backToGrid = applyHouseCardNav(engine, "back");
    expect(backToGrid.press).toBe("shop.back");
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.hoveredItemId).toBe("darts");
    syncAndDraw();

    const beforeClose = drawer.canvasRedrawCount;
    const closeRes = applyHouseCardNav(engine, "back");
    expect(closeRes.press).toBe("shop.card.put");
    expect(engine.menu.open).toBe(false);
    expect(engine.menu.hoveredItemId).toBeNull();
    expect(engine.menu.detailFocus).toBeNull();
    syncAndDraw();
    expect(drawer.canvasRedrawCount - beforeClose).toBe(1);

    // Repeating back on already-closed card is a no-op with 0 redraws
    const afterClose = drawer.canvasRedrawCount;
    expect(applyHouseCardNav(engine, "back").changed).toBe(false);
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(afterClose);

    drawer.dispose();
  });

  it("handles shop.nav:* presses via live shopSystem and resets cleanly across nightOver and onNewNight", () => {
    const sys = shopSystem({ config });
    const world = makeWorldWithHouseCard();
    const ctx = makeCtx();
    sys.init(world, ctx);

    // Drive shop navigation purely via shop.nav:* press inputs
    sys.step(world, emptyInputs(["shop.nav:confirm"]), 1, ctx);
    expect(sys.engine().menu.open).toBe(true);
    expect(sys.engine().menu.category).toBe("Buy it again");
    expect(sys.engine().menu.hoveredItemId).toBe("lighter");

    sys.step(world, emptyInputs(["shop.nav:prevTab"]), 2, ctx);
    expect(sys.engine().menu.category).toBe("Bad ideas");
    expect(sys.engine().menu.hoveredItemId).toBe("hairspray");

    sys.step(world, emptyInputs(["shop.nav:left"]), 3, ctx);
    expect(sys.engine().menu.hoveredItemId).toBe("bottle_rocket");

    sys.step(world, emptyInputs(["shop.nav:down"]), 4, ctx);
    expect(sys.engine().menu.hoveredItemId).toBe("tonic");

    sys.step(world, emptyInputs(["shop.nav:confirm"]), 5, ctx);
    expect(sys.engine().menu.view).toBe("detail");
    expect(sys.engine().menu.selectedItemId).toBe("tonic");
    expect(sys.engine().menu.detailFocus).toBe("buy");

    // Enqueue purchase right before nightOver
    sys.step(world, emptyInputs(["shop.nav:confirm"]), 6, ctx);
    expect(sys.engine().buying.queue.length).toBeGreaterThan(0);

    // nightOver: closes card, clears focus/selection, drops unpaid queued order without free delivery
    world.game.over = true;
    sys.step(world, emptyInputs(), 7, ctx);
    expect(sys.engine().menu.open).toBe(false);
    expect(sys.engine().menu.view).toBe("grid");
    expect(sys.engine().menu.selectedItemId).toBeNull();
    expect(sys.engine().menu.hoveredItemId).toBeNull();
    expect(sys.engine().menu.detailFocus).toBeNull();
    expect(sys.engine().buying.queue.filter((o) => !o.paid)).toHaveLength(0);
    expect(world.shop.cardOpen).toBe(false);

    // onNewNight (via night_started happening): resets category back to Tab 1 and clears pickedUpTonight
    world.game.over = false;
    world.game.happenings = [{ kind: "night_started" } as unknown as World["game"]["happenings"][number]];
    sys.step(world, emptyInputs(), 8, ctx);
    expect(sys.engine().menu.open).toBe(false);
    expect(sys.engine().menu.pickedUpTonight).toBe(false);
    expect(sys.engine().menu.category).toBe("Buy it again");
    expect(sys.engine().menu.view).toBe("grid");
    expect(sys.engine().menu.selectedItemId).toBeNull();
    expect(sys.engine().menu.hoveredItemId).toBeNull();
    expect(sys.engine().menu.detailFocus).toBeNull();
  });
});
