import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { TABLE } from "../src/scenes/table/layout";
import {
  createShopEngine,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import { getHouseCardLayout, type UvBox } from "../src/shop/card";
import {
  buildShopScene as buildShopSceneAlone,
  CARD_PALETTE,
  HOUSE_CARD_FACE_MATERIAL_INDEX,
  houseCardUvToWorldPoint,
} from "../src/shop/draw3d";
import { testPlaceOf, withTable } from "./shop.things-helper";

// The scene is given the things of world.shop.bought before each draw, as the table's system gives them in the
// game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
import { applyHouseCardHit } from "../src/shop/system";

interface RecordedCanvas {
  readonly canvas: HTMLCanvasElement;
  readonly texts: string[];
  readonly fillStyles: string[];
  readonly getDrawPassCount: () => number;
  resetLogs(): void;
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const texts: string[] = [];
  const fillStyles: string[] = [];
  let drawPassCount = 0;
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
    globalAlpha: 1,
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
    fillRect: vi.fn((x: number, y: number, w: number, h: number) => {
      // Full-card background clear marks the start of each renderHouseCardCanvas pass.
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
    getDrawPassCount: () => drawPassCount,
    resetLogs() {
      texts.length = 0;
      fillStyles.length = 0;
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

const makeWorldWithHouseCard = (where: "table" | "away" = "table"): World => {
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
    where,
    owner: "You",
    data: {},
  });
  return w;
};

/** Builds a Three.js Raycaster aimed perpendicularly at UV `(u, v)` on the card's printed +Y face. */
const makeFrontFaceRay = (
  cardMesh: THREE.Mesh,
  u: number,
  v: number,
  standoff = 0.25,
): THREE.Raycaster => {
  cardMesh.updateMatrixWorld(true);
  const target = houseCardUvToWorldPoint(cardMesh, u, v);
  const worldNormal = new THREE.Vector3(0, 1, 0)
    .transformDirection(cardMesh.matrixWorld)
    .normalize();
  const origin = target.clone().addScaledVector(worldNormal, standoff);
  const direction = target.clone().sub(origin).normalize();
  return new THREE.Raycaster(origin, direction);
};

const uvCenter = (box: UvBox): readonly [number, number] => [
  (box[0] + box[2]) / 2,
  (box[1] + box[3]) / 2,
];

/** Builds a ray aimed parallel to / completely missing the card mesh. */
const makeMissRay = (cardMesh: THREE.Mesh): THREE.Raycaster => {
  cardMesh.updateMatrixWorld(true);
  const origin = cardMesh.position.clone().add(new THREE.Vector3(1.5, 0.5, 1.5));
  return new THREE.Raycaster(origin, new THREE.Vector3(0, 1, 0));
};

const countDrawCalls = (root: THREE.Object3D): number => {
  let drawCalls = 0;
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      drawCalls += Array.isArray(obj.material)
        ? Math.max(1, obj.geometry.groups.length || obj.material.length)
        : 1;
    }
  });
  return drawCalls;
};

const collectResources = (root: THREE.Object3D) => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        materials.add(m);
        for (const val of Object.values(m)) {
          if (val && typeof val === "object" && "isTexture" in val && val.isTexture) {
            textures.add(val as THREE.Texture);
          }
        }
      }
    }
  });
  return { geometries, materials, textures };
};

describe("Shop Pass 12: end-to-end 3D Raycaster interaction, lazy canvas redraw gating, sound & purchase lifecycle", () => {
  it("drives full 3D house card via live Three.js Raycaster rays from hover through purchase, prop mount, and nightOver teardown", () => {
    const stage = makeStage("film");
    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });

    const faceMat = (drawer.cardMesh.material as THREE.MeshStandardMaterial[])[
      HOUSE_CARD_FACE_MATERIAL_INDEX
    ];
    const cardTex = faceMat.map as THREE.CanvasTexture;
    expect(cardTex).toBeInstanceOf(THREE.CanvasTexture);

    const world = makeWorldWithHouseCard("table");
    // $30 non-pot bankroll + $500 pot: boombox ($50) is unaffordable, the ball ($10) is affordable.
    // (The walk bought the darts until the darts became the table's to draw; the ball is the shop's own model.)
    const engine = createShopEngine({
      config,
      startTick: 0,
      wallet: { looseStacks: 3, rolls: 0, potDollars: 500 },
    });
    expect(engine.availableDollars).toBe(30);
    expect(engine.wallet.potDollars).toBe(500);

    let frameIdx = 0;
    let soundCursor = 0;
    const syncAndDraw = () => {
      soundCursor = engine.syncWorld(world, soundCursor);
      drawer.draw(world, makeFrame(frameIdx++), engine.menu, engine.availableDollars);
    };

    // 1. Open card -> first visible draw triggers exactly 1 canvas redraw
    const pickRes = engine.pickUpCard();
    expect(pickRes.sounds).toContain("menu.pick");
    expect(pickRes.events).toContain("buy.card");
    syncAndDraw();

    expect(drawer.cardMesh.visible).toBe(true);
    expect(drawer.canvasRedrawCount).toBe(1);
    expect(recorded.getDrawPassCount()).toBe(1);
    const texVerAfterOpen = cardTex.version;

    // 2. Hover tile via live Three.js Raycaster -> exactly 1 redraw
    const initialLayout = getHouseCardLayout(engine.menu, config);
    const firstTile = initialLayout.tiles[0];
    const [tileU, tileV] = uvCenter(firstTile.uv);

    const hoverHit = drawer.hoverFromRay(
      makeFrontFaceRay(drawer.cardMesh, tileU, tileV),
      engine.menu,
    );
    expect(hoverHit.hitMesh).toBe(true);
    expect(hoverHit.kind).toBe("tile");
    expect(hoverHit.id).toBe(firstTile.id);
    expect(engine.menu.hoveredItemId).toBe(firstTile.id);

    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(2);
    expect(recorded.getDrawPassCount()).toBe(2);
    expect(cardTex.version).toBe(texVerAfterOpen + 1);
    const texVerAfterHover = cardTex.version;

    // 3. Repeat same hover for 10 frames -> 0 extra redraws & 0 texture uploads
    for (let f = 0; f < 10; f++) {
      const repeatHit = drawer.hoverFromRay(
        makeFrontFaceRay(drawer.cardMesh, tileU, tileV),
        engine.menu,
      );
      expect(repeatHit.kind).toBe("tile");
      expect(repeatHit.id).toBe(firstTile.id);
      syncAndDraw();
    }
    expect(drawer.canvasRedrawCount).toBe(2);
    expect(recorded.getDrawPassCount()).toBe(2);
    expect(cardTex.version).toBe(texVerAfterHover);

    // 4. Leave tile (miss ray) -> clears hover, triggers exactly 1 redraw
    const leaveHit = drawer.hoverFromRay(makeMissRay(drawer.cardMesh), engine.menu);
    expect(leaveHit.hitMesh).toBe(false);
    expect(leaveHit.kind).toBe("none");
    expect(engine.menu.hoveredItemId).toBeUndefined();

    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(3);
    expect(recorded.getDrawPassCount()).toBe(3);
    expect(cardTex.version).toBe(texVerAfterHover + 1);

    // 5. Switch tabs via live Three.js Raycaster -> "Fun and games"
    const funTab = initialLayout.tabs.find((t) => t.id === "Fun and games")!;
    const [tabU, tabV] = uvCenter(funTab.uv);
    const tabClick = drawer.hitTestRay(makeFrontFaceRay(drawer.cardMesh, tabU, tabV), engine.menu);
    expect(tabClick.kind).toBe("tab");
    expect(tabClick.id).toBe("Fun and games");
    expect(applyHouseCardHit(engine, tabClick)).toBe(true);
    expect(engine.menu.category).toBe("Fun and games");

    recorded.resetLogs();
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(4);
    expect(recorded.texts).toContain("SHORT"); // boombox ($50) & camera ($40) are short at $30

    // 6. Click unaffordable item ("boombox", $50 > $30 non-pot, despite $500 pot)
    const funLayout = getHouseCardLayout(engine.menu, config);
    const boomboxTile = funLayout.tiles.find((t) => t.id === "boombox")!;
    const [boomU, boomV] = uvCenter(boomboxTile.uv);
    const boomClick = drawer.hitTestRay(
      makeFrontFaceRay(drawer.cardMesh, boomU, boomV),
      engine.menu,
    );
    expect(boomClick.kind).toBe("tile");
    expect(boomClick.id).toBe("boombox");
    expect(applyHouseCardHit(engine, boomClick)).toBe(true);
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("boombox");

    recorded.resetLogs();
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(5);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.struckFill); // struck-through BUY button

    // Click struck-through BUY via Raycaster -> blocked, zero bankroll/pot debit, no order queued
    const shortDetailLayout = getHouseCardLayout(engine.menu, config);
    const [shortBuyU, shortBuyV] = uvCenter(shortDetailLayout.buy!.uv);
    const shortBuyClick = drawer.hitTestRay(
      makeFrontFaceRay(drawer.cardMesh, shortBuyU, shortBuyV),
      engine.menu,
    );
    expect(shortBuyClick.kind).toBe("buy");
    expect(applyHouseCardHit(engine, shortBuyClick)).toBe(true);
    expect(engine.availableDollars).toBe(30);
    expect(engine.wallet.potDollars).toBe(500);
    expect(engine.buying.queue).toHaveLength(0);
    expect(engine.buying.purchaseHistory).toHaveLength(0);

    // Click BACK via Raycaster to return to "Fun and games" grid
    const [backU, backV] = uvCenter(shortDetailLayout.back!.uv);
    const backClick = drawer.hitTestRay(
      makeFrontFaceRay(drawer.cardMesh, backU, backV),
      engine.menu,
    );
    expect(backClick.kind).toBe("back");
    expect(applyHouseCardHit(engine, backClick)).toBe(true);
    expect(engine.menu.view).toBe("grid");
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(6);

    // 7. Click affordable item ("ball", $10 <= $30) via Raycaster
    const ballTile = getHouseCardLayout(engine.menu, config).tiles.find((t) => t.id === "ball")!;
    const [ballU, ballV] = uvCenter(ballTile.uv);
    const ballClick = drawer.hitTestRay(
      makeFrontFaceRay(drawer.cardMesh, ballU, ballV),
      engine.menu,
    );
    expect(ballClick.kind).toBe("tile");
    expect(ballClick.id).toBe("ball");
    expect(applyHouseCardHit(engine, ballClick)).toBe(true);
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("ball");

    recorded.resetLogs();
    syncAndDraw();
    expect(drawer.canvasRedrawCount).toBe(7);
    expect(recorded.fillStyles).toContain(CARD_PALETTE.crimson); // active BUY button

    // 8. Click BUY via Raycaster -> debits player bankroll only, fires sound cues, mounts 3D prop, updates OWNED badge
    const buyLayout = getHouseCardLayout(engine.menu, config);
    const [buyU, buyV] = uvCenter(buyLayout.buy!.uv);
    const buyClick = drawer.hitTestRay(
      makeFrontFaceRay(drawer.cardMesh, buyU, buyV),
      engine.menu,
    );
    expect(buyClick.kind).toBe("buy");

    world.sound.events.length = 0;
    expect(applyHouseCardHit(engine, buyClick)).toBe(true);

    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS + SLIDE_ACROSS_SECONDS, config) + 6;
    const { delivered } = engine.advanceTicks(serveTicks, {
      level1TalkActive: false,
      salDealing: false,
    });
    expect(delivered).toHaveLength(1);
    expect(delivered[0].itemId).toBe("ball");

    // Debited player non-pot bankroll only ($30 - $10 = $20); pot ($500) completely untouched
    expect(engine.availableDollars).toBe(20);
    expect(engine.wallet.potDollars).toBe(500);

    // Sync sound hooks and draw updated card + mounted 3D prop
    recorded.resetLogs();
    syncAndDraw();

    // Sound cue hooks fired into both engine.sounds and world.sound.events
    const worldSoundIds = world.sound.events.map((e) => e.id);
    expect(worldSoundIds).toContain("menu.tap");
    expect(worldSoundIds).toContain("shop.under");
    expect(worldSoundIds).toContain("shop.slide");

    // 3D prop mounted on valid felt slot and within per-prop draw-call budget (<= 8)
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    const mountedProp = drawer.activePropsGroup.children[0];
    expect(mountedProp.name).toBe("shop.prop.ball");
    // ...where the table put the thing: its middle over the thing's, its foot on the felt.
    const ballThing = world.things.list.find((t) => t.id === world.shop.bought[0].uid)!;
    expect(ballThing.kind).toBe("ball");
    expect(ballThing.p).toEqual(testPlaceOf(0, "ball").p);
    mountedProp.updateMatrixWorld(true);
    const ballBox = new THREE.Box3().setFromObject(mountedProp);
    expect((ballBox.min.x + ballBox.max.x) / 2).toBeCloseTo(ballThing.p[0], 4);
    expect(ballBox.min.y).toBeCloseTo(TABLE.feltY, 4);
    expect((ballBox.min.z + ballBox.max.z) / 2).toBeCloseTo(ballThing.p[2], 4);
    expect(countDrawCalls(mountedProp)).toBeLessThanOrEqual(8);

    // OWNED badge rendered on the updated house card canvas
    expect(recorded.texts).toContain("OWNED");
    expect(drawer.lastRenderKey()).toContain("ball:1");

    // Spy on 100% of prop geometries, materials, and textures before nightOver teardown
    const propRes = collectResources(mountedProp);
    expect(propRes.geometries.size).toBeGreaterThan(0);
    expect(propRes.materials.size).toBeGreaterThan(0);
    const propGeoSpies = [...propRes.geometries].map((g) => vi.spyOn(g, "dispose"));
    const propMatSpies = [...propRes.materials].map((m) => vi.spyOn(m, "dispose"));
    const propTexSpies = [...propRes.textures].map((t) => vi.spyOn(t, "dispose"));

    // 9. nightOver: queued unpaid orders drop without free delivery; night teardown disposes 100% of prop resources
    engine.buyDirect("quarters"); // $20 remaining -> enqueues unpaid order
    expect(engine.buying.queue.length).toBeGreaterThan(0);
    const overOut = engine.advanceTicks(serveTicks, {
      level1TalkActive: false,
      salDealing: false,
      nightOver: true,
    });
    expect(overOut.delivered).toHaveLength(0);
    expect(engine.buying.queue.filter((o) => !o.paid)).toHaveLength(0);

    engine.onNewNight();
    syncAndDraw();

    expect(world.shop.bought).toHaveLength(0);
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    for (const spy of propGeoSpies) expect(spy).toHaveBeenCalledTimes(1);
    for (const spy of propMatSpies) expect(spy).toHaveBeenCalledTimes(1);
    for (const spy of propTexSpies) expect(spy).toHaveBeenCalledTimes(1);

    // Final drawer teardown disposes card mesh resources and CanvasTexture
    const cardRes = collectResources(drawer.group);
    const cardGeoSpies = [...cardRes.geometries].map((g) => vi.spyOn(g, "dispose"));
    const cardMatSpies = [...cardRes.materials].map((m) => vi.spyOn(m, "dispose"));
    const cardTexSpies = [...cardRes.textures].map((t) => vi.spyOn(t, "dispose"));

    drawer.dispose();
    for (const spy of cardGeoSpies) expect(spy).toHaveBeenCalled();
    for (const spy of cardMatSpies) expect(spy).toHaveBeenCalled();
    for (const spy of cardTexSpies) expect(spy).toHaveBeenCalled();
  });

  it("gates 2D canvas redraws strictly on visual state key changes and performs zero redraws across 60 idle frames or while hidden", () => {
    const stage = makeStage("film");
    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });

    const faceMat = (drawer.cardMesh.material as THREE.MeshStandardMaterial[])[
      HOUSE_CARD_FACE_MATERIAL_INDEX
    ];
    const cardTex = faceMat.map as THREE.CanvasTexture;
    const initialTexVersion = cardTex.version;

    const world = makeWorldWithHouseCard("away");
    const engine = createShopEngine({ config, startTick: 0 });

    // Card is hidden (where === "away"): 60 frames + state mutations must trigger 0 canvas redraws
    for (let f = 0; f < 60; f++) {
      if (f === 20) engine.hoverTile("lighter");
      if (f === 40) engine.hoverTile(undefined);
      drawer.draw(world, makeFrame(f), engine.menu, engine.availableDollars);
    }
    expect(drawer.cardMesh.visible).toBe(false);
    expect(drawer.canvasRedrawCount).toBe(0);
    expect(recorded.getDrawPassCount()).toBe(0);
    expect(cardTex.version).toBe(initialTexVersion);

    // Card becomes visible (closed on table) -> 1 redraw
    expect(engine.menu.open).toBe(false);
    world.things.list[0].where = "table";
    drawer.draw(world, makeFrame(60), engine.menu, engine.availableDollars);
    expect(drawer.cardMesh.visible).toBe(true);
    expect(drawer.canvasRedrawCount).toBe(1);
    expect(recorded.getDrawPassCount()).toBe(1);
    expect(cardTex.version).toBe(initialTexVersion + 1);

    // 60 idle frames while closed -> 0 extra redraws
    for (let f = 61; f < 121; f++) {
      drawer.draw(world, makeFrame(f), engine.menu, engine.availableDollars);
    }
    expect(drawer.canvasRedrawCount).toBe(1);
    expect(recorded.getDrawPassCount()).toBe(1);
    expect(cardTex.version).toBe(initialTexVersion + 1);

    // Open state change (closed -> open) -> 1 redraw
    engine.pickUpCard();
    drawer.draw(world, makeFrame(121), engine.menu, engine.availableDollars);
    expect(drawer.canvasRedrawCount).toBe(2);
    expect(recorded.getDrawPassCount()).toBe(2);
    expect(cardTex.version).toBe(initialTexVersion + 2);

    // 60 idle frames while open -> 0 extra redraws
    for (let f = 122; f < 182; f++) {
      drawer.draw(world, makeFrame(f), engine.menu, engine.availableDollars);
    }
    expect(drawer.canvasRedrawCount).toBe(2);
    expect(recorded.getDrawPassCount()).toBe(2);
    expect(cardTex.version).toBe(initialTexVersion + 2);

    // Bankroll change -> 1 redraw
    drawer.draw(world, makeFrame(182), engine.menu, engine.availableDollars - 20);
    expect(drawer.canvasRedrawCount).toBe(3);
    expect(recorded.getDrawPassCount()).toBe(3);
    expect(cardTex.version).toBe(initialTexVersion + 3);

    // Owned counts change -> 1 redraw
    world.shop.bought = [{ uid: "bought.1", item: "lighter", tick: 183 }];
    drawer.draw(world, makeFrame(183), engine.menu, engine.availableDollars - 20);
    expect(drawer.canvasRedrawCount).toBe(4);
    expect(recorded.getDrawPassCount()).toBe(4);
    expect(cardTex.version).toBe(initialTexVersion + 4);

    // 60 idle frames after owned count change -> 0 extra redraws
    for (let f = 184; f < 244; f++) {
      drawer.draw(world, makeFrame(f), engine.menu, engine.availableDollars - 20);
    }
    expect(drawer.canvasRedrawCount).toBe(4);
    expect(recorded.getDrawPassCount()).toBe(4);
    expect(cardTex.version).toBe(initialTexVersion + 4);

    drawer.dispose();
  });
});
