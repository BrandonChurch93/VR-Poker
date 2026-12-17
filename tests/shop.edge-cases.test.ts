import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { TABLE } from "../src/scenes/table/layout";
import { oweOf } from "../src/scenes/table/owed";
import {
  applyHouseCardHoverHit,
  applyHouseCardNav,
  createHouseCardInputLatch,
  createShopEngine,
  getHouseCardLayout,
  hitTestHouseCardUv,
  REACH_UNDER_SECONDS,
  readHouseCardNavDirections,
  resetHouseCardInputLatch,
  secondsToTicks,
  shopSystem,
  SLIDE_ACROSS_SECONDS,
  updateHouseCardHoverFromUv,
} from "../src/shop";
import { buildShopScene, CARD_PALETTE } from "../src/shop/draw3d";

const makeStage = (): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return {
    scene,
    root,
    tier: "film",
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

const makeMockCanvas = (width: number, height: number) => {
  const fillStyles: string[] = [];
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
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
    fill: vi.fn(() => {
      fillStyles.push(ctx2d.fillStyle);
    }),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 12 })),
  };
  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
  return { canvas, fillStyles };
};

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

const makeInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
    dt: 1 / 60,
  }) as unknown as Inputs;

describe("Shop Pass 16: audio/event wiring & VR/keyboard edge-case regressions", () => {
  it("emits deterministic menu sounds and character reactions without double-firing on redundant or stale states", () => {
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 5, rolls: 0, potDollars: 200 },
    });
    const world = makeWorldWithHouseCard();

    // Closed card: tapBack and tapBuy are silent no-ops
    const closedBack = engine.tapBack();
    expect(closedBack.sounds).toEqual([]);
    expect(closedBack.events).toEqual([]);
    const closedBuy = engine.tapBuy();
    expect(closedBuy.menu.blockedReason).toBe("not_in_detail_view");
    expect(closedBuy.menu.sounds).toEqual([]);
    expect(closedBuy.menu.events).toEqual([]);
    expect(engine.sounds).toHaveLength(0);
    expect(engine.raisedEvents).toHaveLength(0);

    // First pickUpCard emits 1 menu.pick + 1 buy.card
    const pick1 = engine.pickUpCard();
    expect(pick1.sounds).toEqual(["menu.pick"]);
    expect(pick1.events).toEqual(["buy.card"]);

    // Repeated pickUpCard while already open emits 0 sounds and 0 events
    const pick2 = engine.pickUpCard();
    expect(pick2.sounds).toEqual([]);
    expect(pick2.events).toEqual([]);
    expect(engine.sounds.filter((s) => s.id === "menu.pick")).toHaveLength(1);
    expect(engine.raisedEvents.filter((e) => e.event === "buy.card")).toHaveLength(1);

    // Re-tapping already-active tab in open Grid View emits 0 sounds
    const sameTab = engine.tapCategory("Buy it again");
    expect(sameTab.sounds).toEqual([]);
    expect(sameTab.events).toEqual([]);

    // Switching to a new tab emits exactly 1 menu.tap
    const newTab = engine.tapCategory("Fun and games");
    expect(newTab.sounds).toEqual(["menu.tap"]);
    expect(newTab.events).toEqual([]);

    // tapBack and tapBuy while in Grid View emit 0 sounds
    expect(engine.tapBack().sounds).toEqual([]);
    expect(engine.tapBuy().menu.sounds).toEqual([]);

    // Selecting a tile emits 1 menu.tap; re-tapping same already-open Detail View item emits 0
    const tile1 = engine.tapTile("boombox");
    expect(tile1.sounds).toEqual(["menu.tap"]);
    const tile2 = engine.tapTile("boombox");
    expect(tile2.sounds).toEqual([]);

    // putDownCard from Detail View clears view + selectedItemId + focus so reopening starts in Grid View
    engine.putDownCard();
    expect(engine.menu.open).toBe(false);
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();
    expect(engine.menu.hoveredItemId).toBeNull();
    expect(engine.menu.detailFocus).toBeNull();

    // Reopening via applyHouseCardNav("confirm") emits menu.pick (no second buy.card) and starts in Grid View
    const reopen = applyHouseCardNav(engine, "confirm");
    expect(reopen.open).toBe(true);
    expect(reopen.view).toBe("grid");
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();
    expect(engine.menu.hoveredItemId).toBe("darts");
    expect(engine.sounds.filter((s) => s.id === "menu.pick")).toHaveLength(2);
    expect(engine.raisedEvents.filter((e) => e.event === "buy.card")).toHaveLength(1);

    // Spatial placement in syncWorld resolves house_card and Sal sources to live 3D coordinates
    let cursor = engine.syncWorld(world, 0);
    const pickEv = world.sound.events.find((e) => e.id === "menu.pick");
    expect(pickEv?.source).toBe("house_card");
    expect(pickEv?.at).toEqual([0.055, TABLE.feltY, 0.29]);

    engine.buyDirect("darts");
    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS + SLIDE_ACROSS_SECONDS, config) + 4;
    engine.advanceTicks(serveTicks, { level1TalkActive: false, salDealing: false });
    cursor = engine.syncWorld(world, cursor);
    expect(cursor).toBe(engine.sounds.length);
    const underEv = world.sound.events.find((e) => e.id === "shop.under");
    const slideEv = world.sound.events.find((e) => e.id === "shop.slide");
    expect(underEv?.source).toBe("Sal");
    expect(underEv?.at).not.toBeNull();
    expect(slideEv?.source).toBe("Sal");
    expect(slideEv?.at).not.toBeNull();
  });

  it("debounces rapid short-funds BUY taps within talk.betweenCausesSeconds and re-arms after cooldown / new night", () => {
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 1, rolls: 0, potDollars: 500 },
    });
    engine.tapTile("boombox"); // $50 > $10 non-pot

    // Rapid repeat taps across 5 consecutive ticks -> only 1 buy.short reaction raised
    for (let i = 0; i < 5; i++) {
      const outcome = engine.tapBuy();
      expect(outcome.menu.blockedReason).toBe("insufficient_funds");
      expect(outcome.order).toBeNull();
      engine.step({ level1TalkActive: false, salDealing: false });
    }
    expect(engine.raisedEvents.filter((e) => e.event === "buy.short")).toHaveLength(1);

    // After talk.betweenCausesSeconds elapses, a fresh short-funds tap raises buy.short again
    const cooldownTicks = secondsToTicks(config.talk.betweenCausesSeconds, config);
    engine.advanceTicks(cooldownTicks, { level1TalkActive: false, salDealing: false });
    engine.tapBuy();
    expect(engine.raisedEvents.filter((e) => e.event === "buy.short")).toHaveLength(2);

    // onNewNight resets the debounce cleanly
    engine.onNewNight();
    engine.tapTile("boombox");
    engine.tapBuy();
    expect(engine.raisedEvents.filter((e) => e.event === "buy.short")).toHaveLength(3);
  });

  // The lead's B1094, 2. MEASURED before it on seed 2's night with the head looking round: a lighter left the line
  // with the player's dollars at 0 and no event raised, because a tap on a struck Buy had raised `buy.short` 72
  // ticks before and the gap between two is 90 ticks. The gap is for taps; an order that leaves raises its own.
  it("an order that leaves the line for too few dollars raises its own buy.short whatever was raised just before (B1094, 2): a tap on a struck Buy raises one; two orders dropped at the serve on the next tick, inside talk.betweenCausesSeconds, raise one each; a tap right after raises none", () => {
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 3, rolls: 0, potDollars: 500 },
    });
    const shorts = (): number => engine.raisedEvents.filter((e) => e.event === "buy.short").length;
    // two orders pressed while Sal deals: neither begun, neither paid for
    const lighter = engine.buyDirect("lighter").order;
    const glass = engine.buyDirect("glass").order;
    expect(lighter).not.toBeNull();
    expect(glass).not.toBeNull();
    engine.step({ level1TalkActive: false, salDealing: true });
    expect(engine.buying.queue.map((o) => `${o.itemId}:${o.paid}`)).toEqual(["lighter:false", "glass:false"]);
    expect(shorts()).toBe(0);
    // the money goes (lost at cards); a tap on a struck Buy
    engine.wallet.looseStacks = 0;
    engine.tapTile("boombox");
    expect(engine.tapBuy().menu.blockedReason).toBe("insufficient_funds");
    expect(shorts()).toBe(1);
    // Sal comes to serve on the next tick: both orders leave, each with its event
    engine.step({ level1TalkActive: false, salDealing: false });
    expect(engine.buying.queue).toEqual([]);
    expect(shorts()).toBe(3);
    const shortTicks = engine.raisedEvents.filter((e) => e.event === "buy.short").map((e) => e.tick);
    expect(shortTicks.map((t) => t - shortTicks[0]), "the tap's, then the two orders' a tick later").toEqual([0, 1, 1]);
    expect(secondsToTicks(config.talk.betweenCausesSeconds, config)).toBeGreaterThan(1);
    // a tap right after an order's event is still inside the gap
    engine.tapTile("boombox");
    engine.tapBuy();
    expect(shorts()).toBe(3);
  });

  it("prevents held trigger/confirm or back from double-firing across ticks and across card open/close transitions", () => {
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 10, rolls: 0, potDollars: 0 },
    });
    const latch = createHouseCardInputLatch();

    // Hold analog VR trigger across 5 consecutive ticks while card starts closed:
    // Must fire ONLY ONCE on tick 0 (opening card to Grid View), never cascading into Detail View or BUY.
    const triggerSamples = [0.92, 0.9, 0.82, 0.55, 0.4];
    const emittedOnHold: string[] = [];
    for (const trigger of triggerSamples) {
      const dirs = readHouseCardNavDirections(latch, { trigger }, engine.menu.open);
      for (const dir of dirs) {
        emittedOnHold.push(dir);
        applyHouseCardNav(engine, dir);
      }
    }
    expect(emittedOnHold).toEqual(["confirm"]);
    expect(engine.menu.open).toBe(true);
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();
    expect(engine.buying.queue).toHaveLength(0);

    // Physical release below threshold (<= 0.35) re-arms trigger; next press enters Detail View cleanly
    expect(readHouseCardNavDirections(latch, { trigger: 0.2 }, engine.menu.open)).toEqual([]);
    const enterDetailDirs = readHouseCardNavDirections(latch, { trigger: 0.85 }, engine.menu.open);
    expect(enterDetailDirs).toEqual(["confirm"]);
    applyHouseCardNav(engine, enterDetailDirs[0]);
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("lighter");

    // Still holding trigger in Detail View does NOT trigger BUY
    expect(readHouseCardNavDirections(latch, { trigger: 0.85 }, engine.menu.open)).toEqual([]);
    expect(engine.buying.queue).toHaveLength(0);

    // Release trigger, then hold Back across 4 ticks: returns Detail -> Grid ONLY (never closes card on same hold)
    expect(readHouseCardNavDirections(latch, { trigger: 0.0 }, engine.menu.open)).toEqual([]);
    for (let i = 0; i < 4; i++) {
      const dirs = readHouseCardNavDirections(latch, { back: true }, engine.menu.open);
      for (const dir of dirs) applyHouseCardNav(engine, dir);
    }
    expect(engine.menu.open).toBe(true);
    expect(engine.menu.view).toBe("grid");

    // Release Back, press Back again -> closes card cleanly
    expect(readHouseCardNavDirections(latch, { back: false }, engine.menu.open)).toEqual([]);
    const closeDirs = readHouseCardNavDirections(latch, { back: true }, engine.menu.open);
    expect(closeDirs).toEqual(["back"]);
    applyHouseCardNav(engine, closeDirs[0]);
    expect(engine.menu.open).toBe(false);

    // External open/close transition while confirm is pressed on the transition frame is locked out until release
    resetHouseCardInputLatch(latch);
    expect(readHouseCardNavDirections(latch, {}, false)).toEqual([]);
    engine.pickUpCard(); // external open
    expect(readHouseCardNavDirections(latch, { confirm: true }, true)).toEqual([]);
    expect(engine.menu.view).toBe("grid");
    // Release and press confirm again -> now enters Detail View
    expect(readHouseCardNavDirections(latch, { confirm: false }, true)).toEqual([]);
    expect(readHouseCardNavDirections(latch, { confirm: true }, true)).toEqual(["confirm"]);

    // Thumbstick hysteresis around deadzone: 0.60 fires once, 0.35 stays latched, 0.15 releases, 0.60 fires again
    resetHouseCardInputLatch(latch);
    expect(readHouseCardNavDirections(latch, { stickX: 0.6 }, true)).toEqual(["right"]);
    expect(readHouseCardNavDirections(latch, { stickX: 0.35 }, true)).toEqual([]);
    expect(readHouseCardNavDirections(latch, { stickX: 0.65 }, true)).toEqual([]);
    expect(readHouseCardNavDirections(latch, { stickX: 0.15 }, true)).toEqual([]);
    expect(readHouseCardNavDirections(latch, { stickX: 0.6 }, true)).toEqual(["right"]);
  });

  it("handles rapid same-tick duplicate presses and ignores directional nav when card is closed", () => {
    const sys = shopSystem({ config });
    const world = makeWorldWithHouseCard();
    const ctx = makeCtx();
    sys.init(world, ctx);
    const engine = sys.engine();

    // Directional nav while card is closed is a clean no-op
    for (const dir of ["left", "right", "up", "down"] as const) {
      const res = applyHouseCardNav(engine, dir);
      expect(res.changed).toBe(false);
      expect(engine.menu.hoveredItemId).toBeNull();
    }

    // Same-tick duplicate presses across inputs.presses and world.hands.presses execute only once
    world.hands.presses = ["shop.nav:confirm", "shop.card.pick"];
    sys.step(world, makeInputs(["shop.nav:confirm", "shop.nav:confirm"]), 1, ctx);
    world.hands.presses = [];
    expect(engine.menu.open).toBe(true);
    expect(engine.menu.view).toBe("grid");
    expect(engine.sounds.filter((s) => s.id === "menu.pick")).toHaveLength(1);
    expect(engine.raisedEvents.filter((e) => e.event === "buy.card")).toHaveLength(1);
  });

  it("switches tabs cleanly while in Detail View with <= 1 canvas redraw and zero stale selection", () => {
    const engine = createShopEngine({ config, startTick: 0 });
    const world = makeWorldWithHouseCard();
    const stage = makeStage();
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });
    let frameNum = 0;
    const drawNow = () => drawer.draw(world, makeFrame(frameNum++), engine.menu, engine.availableDollars);

    applyHouseCardNav(engine, "confirm"); // open Tab 1
    applyHouseCardNav(engine, "confirm"); // open Detail View for lighter (detailFocus = "buy")
    applyHouseCardNav(engine, "down"); // detailFocus = "back"
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("lighter");
    expect(engine.menu.detailFocus).toBe("back");
    drawNow();

    // Switch tab via nextTab while in Detail View -> Grid View on Tab 2, focused on "darts", 1 menu.tap, 1 redraw
    const tapsBefore = engine.sounds.filter((s) => s.id === "menu.tap").length;
    const redrawsBefore = drawer.canvasRedrawCount;
    const nextRes = applyHouseCardNav(engine, "nextTab");
    expect(nextRes.changed).toBe(true);
    expect(nextRes.category).toBe("Fun and games");
    expect(nextRes.view).toBe("grid");
    expect(nextRes.focusedItemId).toBe("darts");
    expect(nextRes.detailFocus).toBeNull();
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();
    expect(engine.menu.detailFocus).toBeNull();
    expect(engine.menu.hoveredItemId).toBe("darts");
    expect(engine.sounds.filter((s) => s.id === "menu.tap").length).toBe(tapsBefore + 1);
    drawNow();
    expect(drawer.canvasRedrawCount - redrawsBefore).toBe(1);

    // Direct tapCategory on the SAME category while in Detail View returns to Grid View cleanly
    engine.tapTile("boombox");
    expect(engine.menu.view).toBe("detail");
    const sameCatFromDetail = engine.tapCategory("Fun and games");
    expect(sameCatFromDetail.sounds).toEqual(["menu.tap"]);
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();

    drawer.dispose();
  });

  it("hands off focus seamlessly between pointer hover and keyboard/stick navigation in both Grid and Detail Views", () => {
    const engine = createShopEngine({ config, startTick: 0 });
    const world = makeWorldWithHouseCard();
    const stage = makeStage();
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });
    let frameNum = 0;
    const drawNow = () => drawer.draw(world, makeFrame(frameNum++), engine.menu, engine.availableDollars);

    // 1. Grid View handoff: keyboard focuses "lighter" -> pointer hovers "beer" -> keyboard "right" moves to "dice"
    applyHouseCardNav(engine, "confirm");
    expect(engine.menu.hoveredItemId).toBe("lighter");

    const gridLayout = getHouseCardLayout(engine.menu, config);
    const beerTile = gridLayout.tiles.find((t) => t.id === "beer")!;
    updateHouseCardHoverFromUv(
      engine.menu,
      (beerTile.uv[0] + beerTile.uv[2]) / 2,
      (beerTile.uv[1] + beerTile.uv[3]) / 2,
      config,
    );
    expect(engine.menu.hoveredItemId).toBe("beer");

    const afterRight = applyHouseCardNav(engine, "right");
    expect(afterRight.focusedItemId).toBe("dice");
    expect(engine.menu.hoveredItemId).toBe("dice");

    // Stale cross-category hover is ignored and causes 0 redraws
    drawNow();
    const redrawsBeforeStale = drawer.canvasRedrawCount;
    engine.hoverTile("boombox"); // belongs to "Fun and games", not "Buy it again"
    expect(engine.menu.hoveredItemId).toBe("dice");
    drawNow();
    expect(drawer.canvasRedrawCount).toBe(redrawsBeforeStale);

    // Pointer leaves card -> clears hover; next keyboard directional press cleanly focuses first tile ("lighter")
    updateHouseCardHoverFromUv(engine.menu, null, null, config);
    expect(engine.menu.hoveredItemId).toBeUndefined();
    expect(applyHouseCardNav(engine, "right").focusedItemId).toBe("lighter");

    // 2. Detail View handoff: pointer hovers BACK -> keyboard confirm activates BACK and restores tile focus
    applyHouseCardNav(engine, "confirm"); // enters Detail View for "lighter"
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.detailFocus).toBe("buy");

    // Stale tile hover while in Detail View is ignored
    engine.hoverTile("lighter");
    expect(engine.menu.hoveredItemId).toBeNull();

    const detailLayout = getHouseCardLayout(engine.menu, config);
    const backBtn = detailLayout.back!;
    const backHit = hitTestHouseCardUv(
      (backBtn.uv[0] + backBtn.uv[2]) / 2,
      (backBtn.uv[1] + backBtn.uv[3]) / 2,
      engine.menu,
      config,
    );
    expect(backHit.kind).toBe("back");
    applyHouseCardHoverHit(engine.menu, backHit);
    expect(engine.menu.detailFocus).toBe("back");

    const confirmBack = applyHouseCardNav(engine, "confirm");
    expect(confirmBack.press).toBe("shop.back");
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.hoveredItemId).toBe("lighter");

    drawer.dispose();
  });

  it("handles buying an item right as bankroll drops to exact $0 (loose stacks, roll break, and deferred game spend)", () => {
    // Case A: Exact loose-stack budget ($20 non-pot + $500 unspendable pot) buying $20 darts
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 2, rolls: 0, potDollars: 500 },
    });
    const world = makeWorldWithHouseCard();
    const stage = makeStage();
    let mockCanvas!: ReturnType<typeof makeMockCanvas>;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        mockCanvas = makeMockCanvas(w, h);
        return mockCanvas.canvas;
      },
    });
    let frameNum = 0;
    const drawNow = () => drawer.draw(world, makeFrame(frameNum++), engine.menu, engine.availableDollars);

    engine.tapTile("darts"); // $20
    expect(engine.getDetailView()?.canBuy).toBe(true);
    expect(engine.getDetailView()?.buyStruckThrough).toBe(false);
    drawNow();

    const redrawsBeforeBuy = drawer.canvasRedrawCount;
    const buyRes = engine.tapBuy();
    expect(buyRes.payment?.ok).toBe(true);
    expect(buyRes.payment?.remainingNonPotDollars).toBe(0);
    expect(buyRes.order?.itemId).toBe("darts");
    expect(engine.availableDollars).toBe(0);

    // Detail View immediately flips to struck-through BUY, and every tile is now SHORT
    expect(engine.getDetailView()?.canBuy).toBe(false);
    expect(engine.getDetailView()?.buyStruckThrough).toBe(true);
    expect(engine.getVisibleTiles().every((t) => !t.affordable)).toBe(true);

    mockCanvas.fillStyles.length = 0;
    drawNow();
    expect(drawer.canvasRedrawCount - redrawsBeforeBuy).toBe(1);
    expect(mockCanvas.fillStyles).toContain(CARD_PALETTE.struckFill);

    // Immediate second BUY tap at $0 is rejected with buy.short and never touches potDollars
    const shortRes = engine.tapBuy();
    expect(shortRes.menu.blockedReason).toBe("insufficient_funds");
    expect(shortRes.order).toBeNull();
    expect(engine.buying.queue).toHaveLength(1);
    expect(engine.wallet.potDollars).toBe(500);

    // Sal serves the paid order cleanly, wallet hits exact 0 stacks & 0 rolls, pot still $500
    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS + SLIDE_ACROSS_SECONDS, config) + 6;
    const { delivered } = engine.advanceTicks(serveTicks, {
      level1TalkActive: false,
      salDealing: false,
    });
    expect(delivered).toHaveLength(1);
    expect(delivered[0].itemId).toBe("darts");
    expect(delivered[0].spawnedUids).toHaveLength(config.shop.dartsPerBuy);
    expect(engine.wallet.looseStacks).toBe(0);
    expect(engine.wallet.rolls).toBe(0);
    expect(engine.wallet.potDollars).toBe(500);
    expect(engine.availableDollars).toBe(0);
    drawer.dispose();

    // Case B: Exact roll-breaking budget (1 roll = $50, 0 loose stacks) buying $50 boombox -> exact $0
    const rollEngine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 0, rolls: 1, potDollars: 100 },
    });
    const rollBuy = rollEngine.buyDirect("boombox");
    expect(rollBuy.payment?.ok).toBe(true);
    expect(rollEngine.availableDollars).toBe(0);
    const rollDelivered = rollEngine.advanceTicks(serveTicks, {
      level1TalkActive: false,
      salDealing: false,
    }).delivered;
    expect(rollDelivered).toHaveLength(1);
    expect(rollDelivered[0].itemId).toBe("boombox");
    expect(rollEngine.wallet.rolls).toBe(0);
    expect(rollEngine.wallet.looseStacks).toBe(0);
    expect(rollEngine.wallet.potDollars).toBe(100);

    // Case C: Live shopSystem deferred-spend mode dropping to exact $0
    const sys = shopSystem({ config });
    const liveWorld = makeWorldWithHouseCard();
    liveWorld.game.view = {
      handNumber: 1,
      stage: "bet",
      potDollars: 100,
      player: { looseStacks: 1, rolls: 0 },
      seats: { You: { dollars: 10 } },
    } as unknown as World["game"]["view"];
    const ctx = makeCtx();
    sys.init(liveWorld, ctx);

    // Same as core/engine.one: the system reads the old tick and its results
    // belong to the next world. Start at zero; do not skip the first step.
    const stepShop = (presses: string[] = []) => {
      sys.step(liveWorld, makeInputs(presses), liveWorld.tick, ctx);
      liveWorld.tick++;
      expect(sys.engine().tick).toBe(liveWorld.tick);
    };

    // Tick 1: buy $10 lighter -> enqueues spend for game
    stepShop(["shop.buy:lighter"]);
    expect(liveWorld.shop.spends).toEqual([{ stacks: 1, to: "house", what: "lighter" }]);
    expect(sys.engine().availableDollars).toBe(0);
    expect(sys.engine().buying.queue[0]).toMatchObject({ uid: "bought.1", phase: "taking_payment", paid: false });
    expect(liveWorld.shop.held).toEqual([]);
    expect(liveWorld.shop.serve).toBeNull();

    // Tick 2: game confirms money_spent and wallet is now $0 -> settles cleanly without negative balance
    liveWorld.game.view = {
      handNumber: 1,
      stage: "bet",
      potDollars: 100,
      player: { looseStacks: 0, rolls: 0 },
      seats: { You: { dollars: 0 } },
    } as unknown as World["game"]["view"];
    const debit = { kind: "money_spent", tick: 2, hand: 1, to: "house", stacks: 1, dollars: 10, what: "lighter" } as const;
    liveWorld.game.happenings = [debit];
    stepShop();
    liveWorld.game.happenings = [];
    // B10200: the game has debited the stack but the table reports it only on
    // the next tick. No reach on that gap, nor with the price still on the felt.
    const held = [{ uid: "bought.1", item: "lighter", stacks: 1 }];
    const expectCollecting = () => {
      expect(sys.engine().buying.queue[0]).toMatchObject({ paid: true, priceDueSince: 2, phase: "taking_payment" });
      expect(liveWorld.shop.serve).toBeNull();
      expect(liveWorld.shop).toHaveProperty("priceDue", "bought.1");
      expect(liveWorld.shop.held).toEqual(held);
      expect(liveWorld.shop.bought).toEqual([]);
      expect(liveWorld.shop.spends).toEqual([]);
      expect(sys.engine().availableDollars).toBe(0);
    };
    expectCollecting();
    expect(oweOf(liveWorld.things, debit, 3)).toMatchObject({ hand: "Sal", kind: "purchase", stacks: 1 });
    stepShop();
    expectCollecting();

    // The first free tick after collection must start the actual reach. Keep
    // tracking the paid order until delivery, not just until it leaves the queue.
    liveWorld.things.owed = [];
    const reach = 4;
    const slide = reach + secondsToTicks(REACH_UNDER_SECONDS, config);
    const delivery = slide + secondsToTicks(SLIDE_ACROSS_SECONDS, config);
    for (let t = reach; t <= delivery + 1; t++) {
      stepShop();
      expect(liveWorld.tick).toBe(t);
      expect(liveWorld.shop).not.toHaveProperty("priceDue");
      expect(liveWorld.shop.spends, `no second charge at ${t}`).toEqual([]);
      expect(sys.engine().availableDollars).toBe(0);
      expect(sys.engine().wallet.potDollars).toBe(100);
      expect(liveWorld.shop.card.dollars).toBe(0);
      if (t < delivery) {
        const phase = t < slide ? "reaching_under" : "sliding";
        expect(liveWorld.shop.serve).toEqual({ uid: "bought.1", item: "lighter", phase, since: t < slide ? reach : slide });
        expect(liveWorld.shop.held).toEqual(held);
        expect(liveWorld.shop.bought).toEqual([]);
      } else {
        expect(liveWorld.shop.serve).toBeNull();
        expect(liveWorld.shop.held).toEqual([]);
        expect(sys.engine().buying.queue).toEqual([]);
        expect(liveWorld.shop.bought).toEqual([{ uid: "bought.1", item: "lighter", tick: delivery }]);
      }
    }
    expect(sys.engine().sounds.filter((e) => e.id === "shop.under" || e.id === "shop.slide")
      .map((e) => [e.id, e.tick])).toEqual([["shop.under", reach], ["shop.slide", slide]]);
  });
});
