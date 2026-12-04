import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { TABLE } from "../src/scenes/table/layout";
import {
  getHouseCardLayout,
  hitTestHouseCardUv,
  hoverPressFromHit,
  updateHouseCardHoverFromUv,
  uvBoxToCanvasRect,
  type UvBox,
} from "../src/shop/card";
import {
  itemsInCategory,
  SHOP_CATEGORIES,
  SHOP_ITEMS,
  type ShopItemId,
} from "../src/shop/catalog";
import {
  buildShopScene,
  HOUSE_CARD_FACE_MATERIAL_INDEX,
  houseCardUvToWorldPoint,
  raycastHouseCard,
  renderHouseCardCanvas,
} from "../src/shop/draw3d";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import { applyHouseCardHit, shopSystem } from "../src/shop/system";

const INSET = 1e-4;

const insetTestPoints = (uv: UvBox): readonly (readonly [number, number, string])[] => {
  const [u0, v0, u1, v1] = uv;
  const du = Math.min(INSET, (u1 - u0) * 0.1);
  const dv = Math.min(INSET, (v1 - v0) * 0.1);
  return [
    [(u0 + u1) / 2, (v0 + v1) / 2, "center"],
    [u0 + du, v0 + dv, "bottom-left"],
    [u1 - du, v0 + dv, "bottom-right"],
    [u0 + du, v1 - dv, "top-left"],
    [u1 - du, v1 - dv, "top-right"],
  ];
};

const boxesOverlap = (a: UvBox, b: UvBox): boolean =>
  a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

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

const makeFrame = (): FrameInfo =>
  ({
    frame: 0,
    dt: 1 / 60,
    t: 0,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeWorldWithHouseCard = (heldBy: "left" | "right" | null = null): World => {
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
    heldBy,
    where: "table",
    owner: "You",
    data: {},
  });
  return w;
};

/** Builds a Three.js Raycaster aimed perpendicularly at UV `(u, v)` on the card's front (+Y) face. */
const makeFrontFaceRaycaster = (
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

interface DrawnPathBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const recordCanvasRoundedRects = (
  width: number,
  height: number,
  state: Readonly<HouseCardState>,
  dollars: number,
): DrawnPathBounds[] => {
  const rects: DrawnPathBounds[] = [];
  let cur: DrawnPathBounds | null = null;
  const track = (x: number, y: number) => {
    if (!cur) {
      cur = { minX: x, minY: y, maxX: x, maxY: y };
    } else {
      cur.minX = Math.min(cur.minX, x);
      cur.minY = Math.min(cur.minY, y);
      cur.maxX = Math.max(cur.maxX, x);
      cur.maxY = Math.max(cur.maxY, y);
    }
  };
  let quadCount = 0;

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
    beginPath: vi.fn(() => {
      cur = null;
      quadCount = 0;
    }),
    closePath: vi.fn(() => {
      if (cur && quadCount === 4) {
        rects.push({ ...cur });
      }
    }),
    moveTo: vi.fn((x: number, y: number) => track(x, y)),
    lineTo: vi.fn((x: number, y: number) => track(x, y)),
    quadraticCurveTo: vi.fn((cpx: number, cpy: number, x: number, y: number) => {
      quadCount++;
      track(cpx, cpy);
      track(x, y);
    }),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn((t: string) => ({ width: t.length * 12 })),
  };

  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;

  renderHouseCardCanvas(canvas, state, dollars, config);
  return rects;
};

describe("Shop Pass 11: 3D house-card UV raycast hit-map parity", () => {
  it("achieves 100% center-point and inset-corner UV hit accuracy across all 3 tabs and all 18 item tiles", () => {
    const seenItems = new Set<ShopItemId>();

    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = {
        ...createHouseCardState(config),
        open: true,
        category,
        view: "grid",
        selectedItemId: null,
      };
      const layout = getHouseCardLayout(state, config);
      const expectedItems = itemsInCategory(category, config);

      expect(layout.view).toBe("grid");
      expect(layout.tabs).toHaveLength(3);
      expect(layout.tiles).toHaveLength(expectedItems.length);
      expect(layout.cols).toBe(expectedItems.length > 6 ? 4 : 3);
      expect(layout.rows).toBe(2);

      // All 3 category tabs hit accurately at center and all 4 inset corners
      for (const tab of layout.tabs) {
        for (const [u, v, label] of insetTestPoints(tab.uv)) {
          const hit = hitTestHouseCardUv(u, v, state, config);
          expect(hit.kind, `${category} tab ${tab.id} (${label})`).toBe("tab");
          expect(hit.id).toBe(tab.id);
          expect(hit.press).toBe(`shop.category:${tab.id}`);
        }
      }

      // Every item tile in this category hits accurately at center and all 4 inset corners
      for (const tile of layout.tiles) {
        seenItems.add(tile.id);
        for (const [u, v, label] of insetTestPoints(tile.uv)) {
          const hit = hitTestHouseCardUv(u, v, state, config);
          expect(hit.kind, `${category} tile ${tile.id} (${label})`).toBe("tile");
          expect(hit.id).toBe(tile.id);
          expect(hit.press).toBe(`shop.tile:${tile.id}`);
        }
      }
    }

    // All 18 catalog items covered across the 3 tabs
    expect(seenItems.size).toBe(18);
    expect(seenItems).toEqual(new Set(SHOP_ITEMS.map((i) => i.id)));
  });

  it("achieves 100% center-point and inset-corner UV hit accuracy for Detail View BUY and BACK buttons", () => {
    for (const item of SHOP_ITEMS) {
      const state: HouseCardState = {
        ...createHouseCardState(config),
        open: true,
        category: item.category,
        view: "detail",
        selectedItemId: item.id,
      };
      const layout = getHouseCardLayout(state, config);
      expect(layout.view).toBe("detail");
      expect(layout.tabs).toHaveLength(0);
      expect(layout.tiles).toHaveLength(0);
      expect(layout.buy).not.toBeNull();
      expect(layout.back).not.toBeNull();

      for (const [u, v, label] of insetTestPoints(layout.buy!.uv)) {
        const hit = hitTestHouseCardUv(u, v, state, config);
        expect(hit.kind, `${item.id} BUY (${label})`).toBe("buy");
        expect(hit.press).toBe("shop.buy");
      }

      for (const [u, v, label] of insetTestPoints(layout.back!.uv)) {
        const hit = hitTestHouseCardUv(u, v, state, config);
        expect(hit.kind, `${item.id} BACK (${label})`).toBe("back");
        expect(hit.press).toBe("shop.back");
      }
    }
  });

  it("guarantees zero overlapping hit boxes and returns 'none' in all gutters, margins, and empty slots", () => {
    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = {
        ...createHouseCardState(config),
        open: true,
        category,
        view: "grid",
        selectedItemId: null,
      };
      const layout = getHouseCardLayout(state, config);

      // Pairwise non-overlap across every hit region in the view
      for (let i = 0; i < layout.regions.length; i++) {
        const a = layout.regions[i].uv;
        expect(a[0]).toBeGreaterThanOrEqual(0);
        expect(a[1]).toBeGreaterThanOrEqual(0);
        expect(a[2]).toBeLessThanOrEqual(1);
        expect(a[3]).toBeLessThanOrEqual(1);
        expect(a[2]).toBeGreaterThan(a[0]);
        expect(a[3]).toBeGreaterThan(a[1]);

        for (let j = i + 1; j < layout.regions.length; j++) {
          const b = layout.regions[j].uv;
          expect(
            boxesOverlap(a, b),
            `Overlap on ${category} between ${layout.regions[i].press} and ${layout.regions[j].press}`,
          ).toBe(false);
        }
      }

      // Outer border margins
      const outerMarginPoints: readonly [number, number][] = [
        [0.01, 0.5],
        [0.99, 0.5],
        [0.5, 0.01],
        [0.5, 0.99],
        [0.02, 0.98],
        [0.98, 0.02],
      ];
      for (const [u, v] of outerMarginPoints) {
        expect(hitTestHouseCardUv(u, v, state, config).kind).toBe("none");
      }

      // Horizontal gutters between adjacent tabs
      for (let i = 0; i < layout.tabs.length - 1; i++) {
        const midU = (layout.tabs[i].uv[2] + layout.tabs[i + 1].uv[0]) / 2;
        const midV = (layout.tabs[i].uv[1] + layout.tabs[i].uv[3]) / 2;
        expect(hitTestHouseCardUv(midU, midV, state, config).kind).toBe("none");
      }

      // Vertical gutter between tabs and top tile row
      const tabBottomV = layout.tabs[0].uv[1];
      const topTileTopV = layout.tiles[0].uv[3];
      expect(tabBottomV).toBeGreaterThan(topTileTopV);
      expect(hitTestHouseCardUv(0.5, (tabBottomV + topTileTopV) / 2, state, config).kind).toBe("none");

      // Horizontal gutters between adjacent tiles in row 0
      const row0 = layout.tiles.filter((t) => t.row === 0);
      for (let i = 0; i < row0.length - 1; i++) {
        const midU = (row0[i].uv[2] + row0[i + 1].uv[0]) / 2;
        const midV = (row0[i].uv[1] + row0[i].uv[3]) / 2;
        expect(hitTestHouseCardUv(midU, midV, state, config).kind).toBe("none");
      }

      // Vertical gutter between row 0 and row 1
      const row1 = layout.tiles.filter((t) => t.row === 1);
      const midRowV = (row0[0].uv[1] + row1[0].uv[3]) / 2;
      expect(hitTestHouseCardUv(0.5, midRowV, state, config).kind).toBe("none");

      // Empty trailing slot on Tab 2 (5 items in 3x2) and Tab 3 (7 items in 4x2)
      if (layout.tiles.length < layout.cols * layout.rows) {
        const lastCol = layout.cols - 1;
        const sampleColTile = layout.tiles.find((t) => t.col === lastCol && t.row === 0)!;
        const sampleRowTile = row1[0];
        const emptyU = (sampleColTile.uv[0] + sampleColTile.uv[2]) / 2;
        const emptyV = (sampleRowTile.uv[1] + sampleRowTile.uv[3]) / 2;
        expect(hitTestHouseCardUv(emptyU, emptyV, state, config).kind).toBe("none");
      }
    }

    // Detail View non-overlap & dead zones (left item panel, gap between BUY & BACK, out-of-range UVs)
    const detailState: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Buy it again",
      view: "detail",
      selectedItemId: "whiskey_bottle",
    };
    const detailLayout = getHouseCardLayout(detailState, config);
    expect(boxesOverlap(detailLayout.buy!.uv, detailLayout.back!.uv)).toBe(false);
    // Left item preview area
    expect(hitTestHouseCardUv(0.24, 0.5, detailState, config).kind).toBe("none");
    // Gap between BUY and BACK buttons
    const betweenBuyBackV = (detailLayout.buy!.uv[1] + detailLayout.back!.uv[3]) / 2;
    expect(hitTestHouseCardUv(0.7, betweenBuyBackV, detailState, config).kind).toBe("none");
    // Out-of-range & NaN UV coordinates
    expect(hitTestHouseCardUv(-0.01, 0.5, detailState, config).kind).toBe("none");
    expect(hitTestHouseCardUv(1.01, 0.5, detailState, config).kind).toBe("none");
    expect(hitTestHouseCardUv(0.5, -0.01, detailState, config).kind).toBe("none");
    expect(hitTestHouseCardUv(0.5, 1.01, detailState, config).kind).toBe("none");
    expect(hitTestHouseCardUv(Number.NaN, 0.5, detailState, config).kind).toBe("none");
  });

  it("maintains exact zero-drift parity between rendered 2D canvas rects and shared UV hit boxes", () => {
    const W = 1024;
    const H = 674;

    const matchDrawnRect = (drawn: DrawnPathBounds[], uv: UvBox) => {
      const expected = uvBoxToCanvasRect(uv, W, H);
      return drawn.some(
        (r) =>
          Math.abs(r.minX - expected.x) < 0.01 &&
          Math.abs(r.minY - expected.y) < 0.01 &&
          Math.abs(r.maxX - (expected.x + expected.w)) < 0.01 &&
          Math.abs(r.maxY - (expected.y + expected.h)) < 0.01,
      );
    };

    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = {
        ...createHouseCardState(config),
        open: true,
        category,
        view: "grid",
        selectedItemId: null,
      };
      const drawn = recordCanvasRoundedRects(W, H, state, 200);
      const layout = getHouseCardLayout(state, config);
      for (const region of layout.regions) {
        expect(
          matchDrawnRect(drawn, region.uv),
          `Canvas rect mismatch on ${category} for ${region.press}`,
        ).toBe(true);
      }
    }

    const detailState: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Bad ideas",
      view: "detail",
      selectedItemId: "tonic",
    };
    const drawnDetail = recordCanvasRoundedRects(W, H, detailState, 200);
    const detailLayout = getHouseCardLayout(detailState, config);
    expect(matchDrawnRect(drawnDetail, detailLayout.buy!.uv)).toBe(true);
    expect(matchDrawnRect(drawnDetail, detailLayout.back!.uv)).toBe(true);
  });

  it("raycasts the live 3D house card mesh accurately in felt-rest (closed & open) and held-in-hand (left & right) poses", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
    const frame = makeFrame();

    const poses: readonly {
      label: string;
      heldBy: "left" | "right" | null;
      open: boolean;
    }[] = [
      { label: "felt-rest (closed)", heldBy: null, open: false },
      { label: "felt-rest (open)", heldBy: null, open: true },
      { label: "held-in-hand (left)", heldBy: "left", open: true },
      { label: "held-in-hand (right)", heldBy: "right", open: true },
    ];

    for (const pose of poses) {
      const world = makeWorldWithHouseCard(pose.heldBy);

      // Grid view across all 3 categories (all 3 tabs + all 18 item tiles)
      for (const category of SHOP_CATEGORIES) {
        const state: HouseCardState = {
          ...createHouseCardState(config),
          open: pose.open,
          category,
          view: "grid",
          selectedItemId: null,
        };
        drawer.draw(world, frame, state, 200);
        expect(drawer.cardMesh.visible).toBe(true);

        const layout = getHouseCardLayout(state, config);
        for (const region of layout.regions) {
          const u = (region.uv[0] + region.uv[2]) / 2;
          const v = (region.uv[1] + region.uv[3]) / 2;
          const raycaster = makeFrontFaceRaycaster(drawer.cardMesh, u, v);
          const res = drawer.hitTestRay(raycaster, state);

          expect(res.hitMesh, `${pose.label} ${category} ${region.press}`).toBe(true);
          expect(res.kind, `${pose.label} ${category} ${region.press}`).toBe(region.kind);
          expect(res.id).toBe(region.id);
          expect(res.press).toBe(region.press);
          expect(res.hitUv?.[0]).toBeCloseTo(u, 4);
          expect(res.hitUv?.[1]).toBeCloseTo(v, 4);
        }

        // Gutter dead-zone via live 3D raycast
        const gutterRay = makeFrontFaceRaycaster(drawer.cardMesh, 0.02, 0.5);
        const gutterRes = drawer.hitTestRay(gutterRay, state);
        expect(gutterRes.hitMesh).toBe(true);
        expect(gutterRes.kind).toBe("none");
      }

      // Detail View BUY & BACK buttons via live 3D raycast
      const detailState: HouseCardState = {
        ...createHouseCardState(config),
        open: pose.open,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
      };
      drawer.draw(world, frame, detailState, 200);
      const detailLayout = getHouseCardLayout(detailState, config);

      for (const btn of [detailLayout.buy!, detailLayout.back!]) {
        const u = (btn.uv[0] + btn.uv[2]) / 2;
        const v = (btn.uv[1] + btn.uv[3]) / 2;
        const res = raycastHouseCard(
          makeFrontFaceRaycaster(drawer.cardMesh, u, v),
          drawer.cardMesh,
          detailState,
          config,
        );
        expect(res.hitMesh, `${pose.label} detail ${btn.kind}`).toBe(true);
        expect(res.kind).toBe(btn.kind);
        expect(res.press).toBe(btn.press);
      }

      // Ray hitting the back (-Y) face of the card returns "none" (not a printed UI face hit)
      const backOrigin = houseCardUvToWorldPoint(drawer.cardMesh, 0.7, 0.4).addScaledVector(
        new THREE.Vector3(0, -1, 0).transformDirection(drawer.cardMesh.matrixWorld).normalize(),
        0.25,
      );
      const backTarget = houseCardUvToWorldPoint(drawer.cardMesh, 0.7, 0.4);
      const backRay = new THREE.Raycaster(backOrigin, backTarget.clone().sub(backOrigin).normalize());
      const backHits = backRay.intersectObject(drawer.cardMesh, false);
      expect(backHits[0]?.face?.materialIndex).not.toBe(HOUSE_CARD_FACE_MATERIAL_INDEX);
      expect(drawer.hitTestRay(backRay, detailState).kind).toBe("none");

      // Ray missing the card completely returns hitMesh: false, kind: "none"
      const missRay = new THREE.Raycaster(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 1, 0));
      const missRes = drawer.hitTestRay(missRay, detailState);
      expect(missRes.hitMesh).toBe(false);
      expect(missRes.kind).toBe("none");
    }

    drawer.dispose();
  });

  it("updates hoveredItemId cleanly across tile hover transitions and clears to undefined when leaving tiles", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
    const frame = makeFrame();
    const world = makeWorldWithHouseCard("right");

    const state: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };
    drawer.draw(world, frame, state, 200);
    const layout = getHouseCardLayout(state, config);

    // Sweep pointer across every tile in Buy it again
    for (const tile of layout.tiles) {
      const u = (tile.uv[0] + tile.uv[2]) / 2;
      const v = (tile.uv[1] + tile.uv[3]) / 2;
      const res = drawer.hoverFromRay(makeFrontFaceRaycaster(drawer.cardMesh, u, v), state);
      expect(res.kind).toBe("tile");
      expect(state.hoveredItemId).toBe(tile.id);
    }

    // Moving pointer onto a tab clears hoveredItemId to undefined
    const tab0 = layout.tabs[0];
    const tabRes = drawer.hoverFromRay(
      makeFrontFaceRaycaster(drawer.cardMesh, (tab0.uv[0] + tab0.uv[2]) / 2, (tab0.uv[1] + tab0.uv[3]) / 2),
      state,
    );
    expect(tabRes.kind).toBe("tab");
    expect(state.hoveredItemId).toBeUndefined();

    // Hover a tile again, then move into the gutter -> clears to undefined
    const firstTile = layout.tiles[0];
    updateHouseCardHoverFromUv(
      state,
      (firstTile.uv[0] + firstTile.uv[2]) / 2,
      (firstTile.uv[1] + firstTile.uv[3]) / 2,
      config,
    );
    expect(state.hoveredItemId).toBe(firstTile.id);

    const gutterHit = updateHouseCardHoverFromUv(state, 0.02, 0.5, config);
    expect(gutterHit.kind).toBe("none");
    expect(state.hoveredItemId).toBeUndefined();

    // Hover a tile again, then move pointer off the card mesh completely -> clears to undefined
    drawer.hoverFromRay(
      makeFrontFaceRaycaster(
        drawer.cardMesh,
        (firstTile.uv[0] + firstTile.uv[2]) / 2,
        (firstTile.uv[1] + firstTile.uv[3]) / 2,
      ),
      state,
    );
    expect(state.hoveredItemId).toBe(firstTile.id);

    const missRay = new THREE.Raycaster(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 1, 0));
    const missRes = drawer.hoverFromRay(missRay, state);
    expect(missRes.kind).toBe("none");
    expect(state.hoveredItemId).toBeUndefined();

    // Verify end-to-end press dispatch into live shopSystem (hover, tab switch, tile open, BACK)
    const sys = shopSystem({ config });
    const ctx = makeCtx();
    sys.init(world, ctx);
    const engine = sys.engine();

    const tileHit = hitTestHouseCardUv(
      (firstTile.uv[0] + firstTile.uv[2]) / 2,
      (firstTile.uv[1] + firstTile.uv[3]) / 2,
      engine.menu,
      config,
    );
    sys.step(world, { presses: [hoverPressFromHit(tileHit)] } as never, 1, ctx);
    expect(engine.menu.hoveredItemId).toBe(firstTile.id);

    sys.step(world, { presses: [hoverPressFromHit({ kind: "none" })] } as never, 2, ctx);
    expect(engine.menu.hoveredItemId).toBeUndefined();

    // Tap Tab 3 -> tap tonic -> tap BACK via applyHouseCardHit
    const tab3 = getHouseCardLayout(engine.menu, config).tabs[2];
    const tab3Hit = hitTestHouseCardUv(
      (tab3.uv[0] + tab3.uv[2]) / 2,
      (tab3.uv[1] + tab3.uv[3]) / 2,
      engine.menu,
      config,
    );
    expect(applyHouseCardHit(engine, tab3Hit)).toBe(true);
    expect(engine.menu.category).toBe("Bad ideas");

    const tonicTile = getHouseCardLayout(engine.menu, config).tiles.find((t) => t.id === "tonic")!;
    const tonicHit = hitTestHouseCardUv(
      (tonicTile.uv[0] + tonicTile.uv[2]) / 2,
      (tonicTile.uv[1] + tonicTile.uv[3]) / 2,
      engine.menu,
      config,
    );
    expect(applyHouseCardHit(engine, tonicHit)).toBe(true);
    expect(engine.menu.view).toBe("detail");
    expect(engine.menu.selectedItemId).toBe("tonic");

    const backBtn = getHouseCardLayout(engine.menu, config).back!;
    const backHit = hitTestHouseCardUv(
      (backBtn.uv[0] + backBtn.uv[2]) / 2,
      (backBtn.uv[1] + backBtn.uv[3]) / 2,
      engine.menu,
      config,
    );
    expect(applyHouseCardHit(engine, backHit)).toBe(true);
    expect(engine.menu.view).toBe("grid");
    expect(engine.menu.selectedItemId).toBeNull();

    drawer.dispose();
  });
});
