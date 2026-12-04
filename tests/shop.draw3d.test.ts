import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { TABLE } from "../src/scenes/table/layout";
import type { ShopItemId } from "../src/shop/catalog";
import {
  buildShopScene,
  CARD_HEIGHT_M,
  CARD_THICKNESS_M,
  CARD_WIDTH_M,
  GRID_PRICE_FONT_RATIO,
  OPEN_CARD_FELT_POSE,
} from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { buildShopPropMesh, disposeObject3D, SHOWCASE_PROP_IDS } from "../src/shop/props3d";

interface RecordedCanvas {
  canvas: HTMLCanvasElement;
  texts: string[];
  fillStyles: string[];
  strokeStyles: string[];
  strokeCalls: number;
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const texts: string[] = [];
  const fillStyles: string[] = [];
  const strokeStyles: string[] = [];
  let strokeCalls = 0;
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
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(() => {
      strokeCalls++;
    }),
    fillRect: vi.fn(),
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
    get strokeCalls() {
      return strokeCalls;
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

const makeCtx = (): Ctx =>
  ({
    config,
  }) as unknown as Ctx;

const makeFrame = (): FrameInfo =>
  ({
    frame: 0,
    dt: 1 / 60,
    t: 0,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeWorldWithHouseCard = (heldBy: "left" | "right" | null = null): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  w.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy,
    where: "table",
    owner: "You",
    data: {},
  });
  return w;
};

describe("Phase 6 3D shop props & house card (draw3d + props3d)", () => {
  it("builds PBR MeshStandardMaterial geometry for all 12 showcase props and fallback items without WebGL", () => {
    expect(SHOWCASE_PROP_IDS).toHaveLength(12);
    const ids: ShopItemId[] = [...SHOWCASE_PROP_IDS, "lighter", "beer"];

    for (const id of ids) {
      const prop = buildShopPropMesh(id);
      expect(prop).toBeInstanceOf(THREE.Group);
      expect(prop.name).toBe(`shop.prop.${id}`);

      const meshes: THREE.Mesh[] = [];
      prop.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) meshes.push(child as THREE.Mesh);
      });
      expect(meshes.length).toBeGreaterThan(0);

      for (const m of meshes) {
        expect(m.castShadow).toBe(true);
        expect(m.receiveShadow).toBe(true);
        expect(m.geometry.attributes.position.count).toBeGreaterThan(0);
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          expect(mat).toBeInstanceOf(THREE.MeshStandardMaterial);
          // Zero emissive so props darken cleanly when the overhead lamp is off (?lamp=0)
          expect((mat as THREE.MeshStandardMaterial).emissive.getHex()).toBe(0x000000);
        }
      }

      const geoSpy = vi.spyOn(meshes[0].geometry, "dispose");
      disposeObject3D(prop);
      expect(geoSpy).toHaveBeenCalledTimes(1);
    }
  });

  it("creates house card mesh with physical dimensions, PBR materials, bumped grid price ratio, and resting-hand clearance", () => {
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });

    expect(stage.root.getObjectByName("shop.scene")).toBe(drawer.group);
    expect(drawer.cardMesh.name).toBe("shop.house-card.lit");

    const geo = drawer.cardMesh.geometry as THREE.BoxGeometry;
    expect(geo.parameters.width).toBeCloseTo(CARD_WIDTH_M, 5);
    expect(geo.parameters.height).toBeCloseTo(CARD_THICKNESS_M, 5);
    expect(geo.parameters.depth).toBeCloseTo(CARD_HEIGHT_M, 5);

    const mats = drawer.cardMesh.material as THREE.MeshStandardMaterial[];
    expect(mats).toHaveLength(6);
    for (const m of mats) {
      expect(m).toBeInstanceOf(THREE.MeshStandardMaterial);
      expect(m.emissive.getHex()).toBe(0x000000);
    }

    // Price text bump (~21% larger than Pass 4's 0.026)
    expect(GRID_PRICE_FONT_RATIO).toBeGreaterThanOrEqual(0.026 * 1.15);

    // Open-on-felt pose stays centered clear of both resting hand wrists (x = +/-0.14) and above feltY
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const halfWidth = (CARD_WIDTH_M * OPEN_CARD_FELT_POSE.scale) / 2;
    expect(OPEN_CARD_FELT_POSE.p[0] - halfWidth).toBeGreaterThan(leftRest.p[0]);
    expect(OPEN_CARD_FELT_POSE.p[0] + halfWidth).toBeLessThan(rightRest.p[0]);
    const bottomEdgeY =
      OPEN_CARD_FELT_POSE.p[1] - ((CARD_HEIGHT_M * OPEN_CARD_FELT_POSE.scale) / 2) * Math.sin(OPEN_CARD_FELT_POSE.rot[0]);
    expect(bottomEdgeY).toBeGreaterThan(TABLE.feltY);

    drawer.dispose();
  });

  it("updates canvas on category switch, affordable vs short-funds detail view, and switches card pose open vs closed/held", () => {
    const stage = makeStage("film");
    // Add stand-in house_card mesh to verify lit card hides it while visible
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

    const world = makeWorldWithHouseCard(null);
    const frame = makeFrame();

    // 1. Open grid view ("Buy it again") -> uses OPEN_CARD_FELT_POSE & hides stand-in
    const gridBuyAgain: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };
    drawer.draw(world, frame, gridBuyAgain, 200);
    expect(drawer.cardMesh.visible).toBe(true);
    expect(standIn.visible).toBe(false);
    expect(drawer.cardMesh.position.x).toBeCloseTo(OPEN_CARD_FELT_POSE.p[0], 5);
    expect(drawer.cardMesh.position.y).toBeCloseTo(OPEN_CARD_FELT_POSE.p[1], 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(OPEN_CARD_FELT_POSE.p[2], 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(OPEN_CARD_FELT_POSE.scale, 5);
    expect(recorded.texts).toContain("Buy it again");
    expect(recorded.texts).toContain("$20");

    // 2. Category switch ("Fun and games") -> updates key & renders new category prices
    recorded.texts.length = 0;
    const gridFun: HouseCardState = { ...gridBuyAgain, category: "Fun and games" };
    drawer.draw(world, frame, gridFun, 200);
    expect(drawer.lastRenderKey()).toContain("Fun and games");
    expect(recorded.texts).toContain("$50");

    // 3. Detail view — affordable BUY (Hair tonic, $30 <= $200)
    recorded.texts.length = 0;
    recorded.fillStyles.length = 0;
    const detailAff: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Bad ideas",
      view: "detail",
      selectedItemId: "tonic",
    };
    drawer.draw(world, frame, detailAff, 200);
    expect(recorded.texts).toContain("Hair tonic");
    expect(recorded.texts).toContain("BUY");
    expect(recorded.texts).toContain("BACK");
    expect(recorded.fillStyles).toContain("#841715"); // active crimson BUY fill

    // 4. Detail view — short-funds struck BUY (Boombox, $50 > $20)
    recorded.texts.length = 0;
    recorded.fillStyles.length = 0;
    const detailShort: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Fun and games",
      view: "detail",
      selectedItemId: "boombox",
    };
    drawer.draw(world, frame, detailShort, 20);
    expect(recorded.texts).toContain("Boombox with Donnie's tape");
    expect(recorded.texts).toContain("BUY");
    expect(recorded.fillStyles).toContain("#a59070"); // muted struck BUY fill
    expect(recorded.fillStyles).not.toContain("#841715"); // no active crimson BUY fill

    // 5. Closed card on felt follows hc.p directly at scale 1
    const closedState: HouseCardState = { ...gridBuyAgain, open: false };
    drawer.draw(world, frame, closedState, 200);
    expect(drawer.cardMesh.position.x).toBeCloseTo(0.055, 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(0.29, 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(1, 5);

    // 6. Held card in hand also follows hc.p directly at scale 1 even when open
    world.things.list[0].heldBy = "right";
    drawer.draw(world, frame, gridBuyAgain, 200);
    expect(drawer.cardMesh.position.x).toBeCloseTo(0.055, 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(1, 5);

    drawer.dispose();
    expect(standIn.visible).toBe(true);
  });

  it("spawns active 3D shop props from world.shop.bought and cleans up all resources on dispose()", () => {
    const stage = makeStage("rough");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });

    const world = makeWorldWithHouseCard(null);
    const frame = makeFrame();
    const state: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };

    // Initially no bought props
    drawer.draw(world, frame, state, 200);
    expect(drawer.activePropsGroup.children).toHaveLength(0);

    // Buying tonic + boombox spawns 2 distinct 3D prop groups at distinct felt positions
    world.shop.bought.push({ item: "tonic", tick: 10 }, { item: "boombox", tick: 42 });
    drawer.draw(world, frame, state, 120);
    expect(drawer.activePropsGroup.children).toHaveLength(2);
    expect(drawer.activePropsGroup.children[0].name).toBe("shop.prop.tonic");
    expect(drawer.activePropsGroup.children[1].name).toBe("shop.prop.boombox");
    expect(drawer.activePropsGroup.children[0].position.x).not.toBeCloseTo(
      drawer.activePropsGroup.children[1].position.x,
      3,
    );

    // Spy on geometry & material disposal before clearing/disposing
    const cardGeoDispose = vi.spyOn(drawer.cardMesh.geometry, "dispose");
    const faceMat = (drawer.cardMesh.material as THREE.MeshStandardMaterial[])[2];
    const texDispose = vi.spyOn(faceMat.map!, "dispose");

    // Clearing bought list (new night) removes spawned props
    world.shop.bought.length = 0;
    drawer.draw(world, frame, state, 200);
    expect(drawer.activePropsGroup.children).toHaveLength(0);

    // Re-spawn one prop and verify full drawer.dispose()
    world.shop.bought.push({ item: "camera", tick: 100 });
    drawer.draw(world, frame, state, 160);
    expect(drawer.activePropsGroup.children).toHaveLength(1);

    drawer.dispose();
    expect(cardGeoDispose).toHaveBeenCalledTimes(1);
    expect(texDispose).toHaveBeenCalled();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();

    // Idempotent second dispose + post-dispose draw is a safe no-op
    expect(() => drawer.dispose()).not.toThrow();
    expect(() => drawer.draw(world, frame, state, 200)).not.toThrow();
  });
});
