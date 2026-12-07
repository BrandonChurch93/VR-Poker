// WHAT MOVED IN THIS FILE ON DEC 6, 2026, AND WHY (the lead's B1820, 4b and 4c; B1828, 4; B1835; B1845).
// Three fresh readers read stills of the card in the hand at 25 px a degree (fr1 2:10 PM, fr2 2:44 PM, fr3). They
// read the tabs, the names and the unstruck prices right at the stills' own size, and: guessed at four struck
// digits of the grid (a 6 not ruled out of a struck 5: the strike crossed its lower bowl), read OWNED on a tile
// only just (capitals 5 px), named no bottle, bowl or tool of the grid from its picture alone, and took the nought
// of a plain price for an 8. The lead's bar from the first reading: a capital or digit 12 px high and strokes of
// 3 px. The mends he ordered change what this file held of a tile:
//   - the picture's place: it was one middle and one size (0.462 of the tile's height, 0.6 of its shorter side);
//     it is now the whole of what is left over the price (`tilePicture`), no smaller than it was, and the badges
//     lie over its upper part (B1820, 4b and 4c; B1845, 2 and 5);
//   - the strike of a struck price is one thin pen line across the whole old figure from its lower left to its
//     upper right (B1845, 4; B1202 held it level through the middle); on a sale tile of the grid it is, since the
//     lead's B2190 (1), 0.13 of the type thick, beneath the figure's ink, its ends past the figure on both sides
//     (tests/shop.print holds it from the seat);
//   - the struck price in the grid is the size of a price alone (it was 0.88 of it);
//   - the badges OWNED and SHORT are in the bar's type (OWNED's was 0.020 of the width on the big view, and its box
//     0.046 of the height in the grid);
//   - the longest name on the big view runs on two lines.
// A tile carries no name: B1239's pin stands as it was (B1845, 2). The rows of the print itself are tests/shop.print.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { TABLE } from "../src/scenes/table/layout";
import {
  CARD_PALETTE,
  getHouseCardLayout,
  HOUSE_CARD_LAYOUT,
  hitTestHouseCardUv,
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
  buildHouseCardRenderKey,
  buildShopScene,
  CARD_HEIGHT_M,
  CARD_WIDTH_M,
  formatShopDollars,
  GRID_PRICE_FONT_RATIO,
  houseCardUvToWorldPoint,
  raycastHouseCard,
  OWNED_LOOK,
  PLATE_LOOK,
  renderHouseCardCanvas,
  TILE_PRINT,
  tilePicture,
  PICTURE_REACH,
  STRIKE,
  SALE_STRIKE,
} from "../src/shop/draw3d";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import type { ShopPlate } from "../src/shop/plate";
import { shopSystem } from "../src/shop/system";

interface TextDrawRecord {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly fontPx: number;
  readonly maxWidth?: number;
  readonly isLocalTransformed: boolean;
}

/** The lines a thing's name is drawn in on its big view: the whole name, or its two parts one over the other. */
const nameOnPage = (texts: readonly TextDrawRecord[], name: string): TextDrawRecord[] => {
  const whole = texts.filter((t) => t.text === name);
  if (whole.length > 0) return whole;
  const parts = texts.filter((t) => t.text.length > 0 && (name.startsWith(`${t.text} `) || name.endsWith(` ${t.text}`)));
  return [...parts].sort((a, b) => a.y - b.y);
};

interface RectDrawRecord {
  readonly kind: "roundRect" | "fillRect";
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly fillStyle: string;
  readonly isLocalTransformed: boolean;
}

interface StrokeSegmentRecord {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
  readonly strokeStyle: string;
}

interface CanvasAuditCapture {
  readonly width: number;
  readonly height: number;
  readonly texts: TextDrawRecord[];
  readonly rects: RectDrawRecord[];
  readonly strokeSegments: StrokeSegmentRecord[];
  readonly canvas: HTMLCanvasElement;
}

const parseFontPx = (font: string): number => {
  const m = /(\d+(?:\.\d+)?)px/.exec(font);
  return m ? Number(m[1]) : 16;
};

/** A width estimator for the typewriter's face and the pen's (as it was for Courier New and Georgia: 0.61 and 0.58 of the size a character). */
const estimateTextWidth = (text: string, font: string): number => {
  const px = parseFontPx(font);
  const ratio = font.includes("Shop Pen") ? 0.58 : 0.61;
  return text.length * px * ratio;
};

const makeAuditCanvas = (width: number, height: number): CanvasAuditCapture => {
  const texts: TextDrawRecord[] = [];
  const rects: RectDrawRecord[] = [];
  const strokeSegments: StrokeSegmentRecord[] = [];

  interface TransformState {
    tx: number;
    ty: number;
    rotated: boolean;
    /** How many times as wide the canvas draws (a nought of a price drawn on its own: TYPED_NOUGHT of the drawer). */
    sx: number;
  }
  const stack: TransformState[] = [];
  let tf: TransformState = { tx: 0, ty: 0, rotated: false, sx: 1 };

  let curPathMinX = Infinity;
  let curPathMinY = Infinity;
  let curPathMaxX = -Infinity;
  let curPathMaxY = -Infinity;
  let quadCount = 0;
  let movePt: [number, number] | null = null;
  let linePt: [number, number] | null = null;

  const trackPathPt = (x: number, y: number) => {
    curPathMinX = Math.min(curPathMinX, x);
    curPathMinY = Math.min(curPathMinY, y);
    curPathMaxX = Math.max(curPathMaxX, x);
    curPathMaxY = Math.max(curPathMaxY, y);
  };

  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "16px 'Courier New', monospace",
    textAlign: "left" as CanvasTextAlign,
    textBaseline: "middle" as CanvasTextBaseline,
    globalAlpha: 1,
    save: vi.fn(() => {
      stack.push({ ...tf });
    }),
    restore: vi.fn(() => {
      tf = stack.pop() ?? { tx: 0, ty: 0, rotated: false, sx: 1 };
    }),
    translate: vi.fn((dx: number, dy: number) => {
      tf = { tx: tf.tx + dx, ty: tf.ty + dy, rotated: tf.rotated, sx: tf.sx };
    }),
    rotate: vi.fn(() => {
      tf = { ...tf, rotated: true };
    }),
    scale: vi.fn((sx: number, sy: number) => {
      tf = { ...tf, sx: tf.sx * sx, rotated: tf.rotated || sy !== 1 };
    }),
    beginPath: vi.fn(() => {
      curPathMinX = Infinity;
      curPathMinY = Infinity;
      curPathMaxX = -Infinity;
      curPathMaxY = -Infinity;
      quadCount = 0;
      movePt = null;
      linePt = null;
    }),
    closePath: vi.fn(() => {
      if (quadCount === 4 && Number.isFinite(curPathMinX)) {
        rects.push({
          kind: "roundRect",
          x: curPathMinX + tf.tx,
          y: curPathMinY + tf.ty,
          w: curPathMaxX - curPathMinX,
          h: curPathMaxY - curPathMinY,
          fillStyle: ctx2d.fillStyle,
          isLocalTransformed: tf.tx !== 0 || tf.ty !== 0 || tf.rotated,
        });
      }
    }),
    moveTo: vi.fn((x: number, y: number) => {
      trackPathPt(x, y);
      movePt = [x + tf.tx, y + tf.ty];
    }),
    lineTo: vi.fn((x: number, y: number) => {
      trackPathPt(x, y);
      linePt = [x + tf.tx, y + tf.ty];
    }),
    quadraticCurveTo: vi.fn((cpx: number, cpy: number, x: number, y: number) => {
      quadCount++;
      trackPathPt(cpx, cpy);
      trackPathPt(x, y);
    }),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(() => {
      if (quadCount === 0 && movePt && linePt) {
        strokeSegments.push({
          x0: movePt[0],
          y0: movePt[1],
          x1: linePt[0],
          y1: linePt[1],
          strokeStyle: ctx2d.strokeStyle,
        });
      }
    }),
    fillRect: vi.fn((x: number, y: number, w: number, h: number) => {
      rects.push({
        kind: "fillRect",
        x: x + tf.tx,
        y: y + tf.ty,
        w,
        h,
        fillStyle: ctx2d.fillStyle,
        isLocalTransformed: tf.tx !== 0 || tf.ty !== 0 || tf.rotated,
      });
    }),
    strokeRect: vi.fn(),
    measureText: vi.fn((text: string) => ({
      width: estimateTextWidth(text, ctx2d.font),
    })),
    fillText: vi.fn((text: string, x: number, y: number, maxWidth?: number) => {
      const fontPx = parseFontPx(ctx2d.font);
      const rawW = estimateTextWidth(text, ctx2d.font);
      const renderedW = (maxWidth !== undefined ? Math.min(rawW, maxWidth) : rawW) * tf.sx;
      const absX = x * tf.sx + tf.tx;
      const absY = y + tf.ty;
      let left = absX;
      if (ctx2d.textAlign === "center") left = absX - renderedW / 2;
      else if (ctx2d.textAlign === "right" || ctx2d.textAlign === "end") left = absX - renderedW;
      texts.push({
        text,
        x: absX,
        y: absY,
        left,
        right: left + renderedW,
        top: absY - fontPx * 0.5,
        bottom: absY + fontPx * 0.5,
        fontPx,
        maxWidth,
        isLocalTransformed: tf.tx !== 0 || tf.ty !== 0 || tf.rotated || tf.sx !== 1,
      });
    }),
    strokeText: vi.fn(),
  };

  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;

  return { width, height, texts, rects, strokeSegments, canvas };
};

const uvBoxesOverlap = (a: UvBox, b: UvBox): boolean =>
  a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

const rectsOverlap2D = (
  a: { left: number; right: number; top: number; bottom: number },
  b: { left: number; right: number; top: number; bottom: number },
): boolean => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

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

const RESOLUTIONS: readonly { label: string; w: number; h: number }[] = [
  { label: "film (1024x674)", w: 1024, h: Math.round(1024 * (CARD_HEIGHT_M / CARD_WIDTH_M)) },
  { label: "rough (512x337)", w: 512, h: Math.round(512 * (CARD_HEIGHT_M / CARD_WIDTH_M)) },
];

// Where the holding hand's skin lies on the card's face, MEASURED on the two card-in-hand pictures of the
// scratch merge d9ae8b82 (take shop.card.in-hand, tick 230, the left hand holds; the read lens and the eyes'
// lens, the higher of the two): by strips of u (from the card's left edge), the highest v (up from the card's
// lower edge) the skin reaches. The hands' unit read the same two pictures with its own tool and differs by
// 0.008 at most (pipeline/look/bench/shop_pass52/MEASURES.md). The right hand is the left one's mirror.
const LEFT_HAND_FINGERS: readonly (readonly [u0: number, u1: number, vTop: number])[] = [
  [0.45, 0.5, 0.075],
  [0.55, 0.6, 0.255],
  [0.6, 0.65, 0.263],
  [0.65, 0.7, 0.207],
  [0.7, 0.75, 0.188],
  [0.75, 0.8, 0.163],
];
const RIGHT_HAND_FINGERS = LEFT_HAND_FINGERS.map(([u0, u1, vTop]) => [1 - u1, 1 - u0, vTop] as const);
const HIGHEST_FINGERTIP = Math.max(...LEFT_HAND_FINGERS.map((f) => f[2]));

type FingerBox = { left: number; right: number; top: number; bottom: number };
/** A canvas box lies under a finger when it reaches into one of the strips below the strip's top. */
const underFinger = (box: FingerBox, fingers: readonly (readonly [number, number, number])[], w: number, h: number): boolean =>
  fingers.some(([u0, u1, vTop]) => box.right / w > u0 && box.left / w < u1 && 1 - box.bottom / h < vTop);

describe("Shop Pass 21: House Card Layout, Typography Overflow, Extreme Bankroll & Hitbox Integrity", () => {
  it("verifies every interactive hitbox across all 3 tabs and all 18 Detail views lies inside [0,1]x[0,1] and inner border safe margins with positive area and zero sibling overlap", () => {
    const innerPadU = 0.035;
    const innerPadV = 0.052;

    // 1. Grid View across all 3 tabs
    const seenTileIds = new Set<ShopItemId>();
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
      expect(layout.regions).toHaveLength(3 + expectedItems.length);

      for (let i = 0; i < layout.regions.length; i++) {
        const reg = layout.regions[i];
        const [u0, v0, u1, v1] = reg.uv;
        expect(u0, `${category} ${reg.press} u0`).toBeGreaterThanOrEqual(innerPadU);
        expect(u1, `${category} ${reg.press} u1`).toBeLessThanOrEqual(1 - innerPadU);
        expect(v0, `${category} ${reg.press} v0`).toBeGreaterThanOrEqual(innerPadV);
        expect(v1, `${category} ${reg.press} v1`).toBeLessThanOrEqual(1 - innerPadV);

        const area = (u1 - u0) * (v1 - v0);
        expect(area, `${category} ${reg.press} positive area`).toBeGreaterThan(0.01);

        for (let j = i + 1; j < layout.regions.length; j++) {
          expect(
            uvBoxesOverlap(reg.uv, layout.regions[j].uv),
            `Sibling overlap on ${category}: ${reg.press} vs ${layout.regions[j].press}`,
          ).toBe(false);
        }
      }

      for (const tile of layout.tiles) seenTileIds.add(tile.id);
    }
    expect(seenTileIds.size).toBe(18);

    // 2. Detail View across all 18 items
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
      expect(layout.regions).toHaveLength(2);
      expect(layout.buy).not.toBeNull();
      expect(layout.back).not.toBeNull();

      for (const reg of layout.regions) {
        const [u0, v0, u1, v1] = reg.uv;
        expect(u0).toBeGreaterThanOrEqual(innerPadU);
        expect(u1).toBeLessThanOrEqual(1 - innerPadU);
        expect(v0).toBeGreaterThanOrEqual(innerPadV);
        expect(v1).toBeLessThanOrEqual(1 - innerPadV);
        expect((u1 - u0) * (v1 - v0)).toBeGreaterThan(0.05);
      }
      expect(uvBoxesOverlap(layout.buy!.uv, layout.back!.uv)).toBe(false);
    }

    // 3. Invalid selectedItemId in detail view falls back cleanly to Grid View (no blank-card / ghost-hitbox drift)
    const corruptDetailState: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Buy it again",
      view: "detail",
      selectedItemId: "nonexistent_item" as ShopItemId,
    };
    const fallbackLayout = getHouseCardLayout(corruptDetailState, config);
    expect(fallbackLayout.view).toBe("grid");
    expect(fallbackLayout.tabs).toHaveLength(3);
    expect(fallbackLayout.tiles).toHaveLength(6);
    expect(fallbackLayout.buy).toBeNull();
    expect(fallbackLayout.back).toBeNull();
  });

  it("verifies Grid View text, badges (SHORT + OWNED x99), icons, and repriced prices stay inside safe margins with zero collisions across all 3 tabs and both film/rough tiers", () => {
    const scenarios: readonly {
      label: string;
      dollars: number;
      ownedCount: number;
      hoverFirst: boolean;
    }[] = [
      { label: "short + unowned ($0)", dollars: 0, ownedCount: 0, hoverFirst: true },
      { label: "short + owned x1 ($5)", dollars: 5, ownedCount: 1, hoverFirst: false },
      { label: "exact/partial + owned x99 ($20)", dollars: 20, ownedCount: 99, hoverFirst: true },
      { label: "affordable + owned x2 ($999)", dollars: 999, ownedCount: 2, hoverFirst: false },
      { label: "extreme rich + owned x12 ($99,999)", dollars: 99_999, ownedCount: 12, hoverFirst: true },
    ];

    for (const res of RESOLUTIONS) {
      const padIn = Math.round(res.w * 0.032);
      const safeLeft = padIn;
      const safeRight = res.w - padIn;
      const safeTop = padIn;
      const safeBottom = res.h - padIn;

      for (const category of SHOP_CATEGORIES) {
        const items = itemsInCategory(category, config);
        for (const sc of scenarios) {
          const ownedCounts: Partial<Record<ShopItemId, number>> = {};
          for (const it of items) ownedCounts[it.id] = sc.ownedCount;

          const state: HouseCardState = {
            ...createHouseCardState(config),
            open: true,
            category,
            view: "grid",
            selectedItemId: null,
            hoveredItemId: sc.hoverFirst ? items[0].id : null,
          };

          const cap = makeAuditCanvas(res.w, res.h);
          renderHouseCardCanvas(cap.canvas, state, sc.dollars, config, { ownedCounts });

          const layout = getHouseCardLayout(state, config);

          // Every top-level text draw must stay inside card inner safe margins and have no NaN/negative/Infinity
          const uiTexts = cap.texts.filter((t) => !t.isLocalTransformed);
          expect(uiTexts.length).toBeGreaterThan(0);
          for (const t of uiTexts) {
            expect(t.text, `${res.label} ${category} ${sc.label}`).not.toMatch(/NaN|Infinity|^-\$/);
            expect(t.left, `${res.label} "${t.text}" left overflow`).toBeGreaterThanOrEqual(safeLeft);
            expect(t.right, `${res.label} "${t.text}" right overflow`).toBeLessThanOrEqual(safeRight);
            expect(t.top, `${res.label} "${t.text}" top overflow`).toBeGreaterThanOrEqual(safeTop);
            expect(t.bottom, `${res.label} "${t.text}" bottom overflow`).toBeLessThanOrEqual(safeBottom);
          }

          // Tab labels stay inside their tab rect and clear the active brass underline
          for (const tab of layout.tabs) {
            const tabRect = uvBoxToCanvasRect(tab.uv, res.w, res.h);
            const tabText = uiTexts.find((t) => t.text === tab.id);
            expect(tabText, `Missing tab label ${tab.id}`).toBeDefined();
            expect(tabText!.left).toBeGreaterThanOrEqual(tabRect.x + 1);
            expect(tabText!.right).toBeLessThanOrEqual(tabRect.x + tabRect.w - 1);
            expect(tabText!.top).toBeGreaterThanOrEqual(tabRect.y + 1);
            expect(tabText!.bottom).toBeLessThanOrEqual(tabRect.y + tabRect.h - 1);
            // the tabs' type is 0.034 of the canvas's width (B1202; it was 0.025)
            expect(tabText!.fontPx, `${res.label} tab "${tab.id}" type`).toBe(Math.round(res.w * 0.034));

            if (tab.id === category) {
              const accentH = Math.max(3, tabRect.h * 0.11);
              const accentTop = tabRect.y + tabRect.h - accentH - Math.max(2, tabRect.h * 0.06);
              expect(
                tabText!.bottom,
                `${res.label} active tab "${tab.id}" collides with brass underline`,
              ).toBeLessThan(accentTop);
            }
          }

          // Per-tile geometry: badges, icon zone, and prices stay inside tile and never collide
          for (const tile of layout.tiles) {
            const rect = uvBoxToCanvasRect(tile.uv, res.w, res.h);
            const tileTexts = uiTexts.filter(
              (t) =>
                t.x >= rect.x &&
                t.x <= rect.x + rect.w &&
                t.y >= rect.y &&
                t.y <= rect.y + rect.h,
            );

            // Every text inside this tile stays strictly inside the tile's bounds
            for (const tt of tileTexts) {
              expect(tt.left, `${res.label} ${tile.id} "${tt.text}" left`).toBeGreaterThanOrEqual(rect.x + 1);
              expect(tt.right, `${res.label} ${tile.id} "${tt.text}" right`).toBeLessThanOrEqual(rect.x + rect.w - 1);
              expect(tt.top, `${res.label} ${tile.id} "${tt.text}" top`).toBeGreaterThanOrEqual(rect.y + 1);
              expect(tt.bottom, `${res.label} ${tile.id} "${tt.text}" bottom`).toBeLessThanOrEqual(rect.y + rect.h - 1);
            }

            // SHORT and OWNED badges (when both present) must not overlap horizontally
            const badgeRects = cap.rects.filter(
              (r) =>
                r.kind === "roundRect" &&
                !r.isLocalTransformed &&
                (r.fillStyle === "#5f110f" || r.fillStyle === OWNED_LOOK.fill) &&
                r.x >= rect.x - 0.5 &&
                r.x + r.w <= rect.x + rect.w + 0.5 &&
                r.y >= rect.y - 0.5 &&
                r.y + r.h <= rect.y + rect.h + 0.5,
            );
            for (let a = 0; a < badgeRects.length; a++) {
              const br = badgeRects[a];
              expect(br.x).toBeGreaterThanOrEqual(rect.x + 1);
              expect(br.x + br.w).toBeLessThanOrEqual(rect.x + rect.w - 1);
              for (let b = a + 1; b < badgeRects.length; b++) {
                const br2 = badgeRects[b];
                expect(
                  rectsOverlap2D(
                    { left: br.x, right: br.x + br.w, top: br.y, bottom: br.y + br.h },
                    { left: br2.x, right: br2.x + br2.w, top: br2.y, bottom: br2.y + br2.h },
                  ),
                  `${res.label} ${tile.id} SHORT/OWNED badges overlap (${sc.label})`,
                ).toBe(false);
              }
            }

            // The picture's place (the head of this file): the whole of what is left over the price, from the
            // tile's upper edge down, and no smaller than it was (0.6 of the tile's shorter side). The badges lie
            // in it, over the picture's upper part (the lead's B1820, 4b; B1845, 5), inside the tile and above
            // the price.
            // (a sale tile's picture ends higher, over its larger figures: the row after this one)
            const pic = tilePicture(rect, res.w, res.h, tileTexts.filter((t) => t.text.startsWith("$")).length === 2);
            const iconTop = pic.cy - pic.size * PICTURE_REACH.over;
            const iconBottom = pic.cy + pic.size * PICTURE_REACH.under;
            expect(iconTop, `${res.label} ${tile.id} picture over the tile's edge`).toBeGreaterThanOrEqual(rect.y + 1);
            expect(pic.size, `${res.label} ${tile.id} picture's size`).toBeGreaterThanOrEqual(Math.min(rect.w, rect.h) * 0.6);
            expect(pic.size, `${res.label} ${tile.id} picture inside the tile's sides`).toBeLessThanOrEqual(rect.w * 0.9);
            for (const br of badgeRects) {
              expect(br.y, `${res.label} ${tile.id} badge over the tile's edge`).toBeGreaterThanOrEqual(rect.y + 1);
              expect(br.y + br.h, `${res.label} ${tile.id} badge on the price`).toBeLessThanOrEqual(iconBottom);
            }
            const priceTexts = tileTexts.filter((t) => t.text.startsWith("$"));
            expect(priceTexts.length).toBeGreaterThanOrEqual(1);
            for (const pt of priceTexts) {
              expect(pt.top, `${res.label} ${tile.id} price collides with icon`).toBeGreaterThan(iconBottom);
            }
            // If repriced (2 price strings), old price and new price do not overlap horizontally
            if (priceTexts.length === 2) {
              expect(
                rectsOverlap2D(priceTexts[0], priceTexts[1]),
                `${res.label} ${tile.id} old/new price collision`,
              ).toBe(false);
            }

            // A tile carries the picture and the price and no name (kit/13-SHOP.md section 3; the lead's
            // B1239): the thing's name is nowhere on the grid. And no price is made smaller than its size: the
            // struck one is the price's own size (the head of this file), the new one beside it 1.04, the one
            // price alone the whole of it.
            const itemOfTile = items.find((it) => it.id === tile.id)!;
            expect(
              uiTexts.filter((t) => t.text === itemOfTile.name),
              `${res.label} ${tile.id} name on the grid (${sc.label})`,
            ).toEqual([]);
            expect(
              tileTexts.filter((t) => !t.text.startsWith("$") && t.text !== "SHORT" && !t.text.startsWith("OWNED")).map((t) => t.text),
              `${res.label} ${tile.id} other text on the tile (${sc.label})`,
            ).toEqual([]);
            // The struck price's line is the pen's (the head of this file; B1845, 4): ONE line across the whole
            // old figure, from its lower left to its upper right, no thicker than half a digit's stroke; none on a
            // tile with one price. The digits' foot and head are the bundled typewriter's face's (src/shop/type/):
            // its line lies 0.25 of the type's size under the middle the drawer aims at and its lowest digit
            // stands 0.635 high. The width's bound is kept at half of 0.135, the 1's stem in the device's type
            // this row was first written against; the bundled face's 1 with its outline is 0.159.
            //
            // On a sale tile of the grid B1845 (4) is lifted (the lead's B2190, 1, Dec 6, 2026): the line is 0.13
            // of the type thick, beneath the figure's ink, and its ends stand past the figure on both sides: here
            // 0.18 of the type's size. It rises from 0.66 of the digits' height at the figure's left edge to 0.74
            // at its right (set again by the lead's B2256, 3: it rose from 0.41 to 0.55, on the 8's waist, where
            // a fresh reader could not tell the struck 8 from a struck 0; tests/shop.print: why, and what it is
            // from the seat). The numbers are written out here. STRIKE, the opened tile's, keeps its bound.
            const penLines = cap.strokeSegments.filter(
              (sg) => sg.strokeStyle === "#041038" && sg.x0 >= rect.x && sg.x1 <= rect.x + rect.w && sg.y0 >= rect.y && sg.y0 <= rect.y + rect.h,
            );
            expect(penLines.length, `${res.label} ${tile.id} pen lines (${sc.label})`).toBe(priceTexts.length === 2 ? 1 : 0);
            if (priceTexts.length === 2) {
              const struck = priceTexts[0];
              const foot = struck.y + struck.fontPx * 0.25;
              const head = struck.y - struck.fontPx * 0.385;
              const past = struck.fontPx * 0.18;
              const rise = ((head - foot) * (0.74 - 0.66)) / (struck.right - struck.left);
              expect(penLines[0].x0, `${res.label} ${tile.id} the strike begins 0.18 of the type before the figure's left`).toBeCloseTo(struck.left - past, 6);
              expect(penLines[0].x1, `${res.label} ${tile.id} the strike ends 0.18 of the type after the figure's right`).toBeCloseTo(struck.right + past, 6);
              expect(penLines[0].y0, `${res.label} ${tile.id} the strike's height where it begins`).toBeCloseTo(foot + (head - foot) * 0.66 - rise * past, 6);
              expect(penLines[0].y1, `${res.label} ${tile.id} the strike's height where it ends`).toBeCloseTo(foot + (head - foot) * 0.74 + rise * past, 6);
              expect(SALE_STRIKE.width, "the sale tile's strike's width, of the struck type's size").toBe(0.13);
              expect(STRIKE.width, "the opened tile's strike's width, of the struck type's size").toBeLessThanOrEqual(0.135 / 2);
            }
            // A sale tile's two figures are 1.4 times that (the lead's B2147, 5; the row after this one); until
            // then the struck one was the price's own size.
            const priceFontPx = Math.round(res.w * GRID_PRICE_FONT_RATIO);
            const saleFontPx = Math.round(res.w * GRID_PRICE_FONT_RATIO * 1.4);
            expect(
              priceTexts.map((pt) => pt.fontPx),
              `${res.label} ${tile.id} price type made smaller (${sc.label})`,
            ).toEqual(priceTexts.length === 2 ? [saleFontPx, Math.round(saleFontPx * 1.04)] : [priceFontPx]);
          }
        }
      }
    }
  });

  // THE SALE TILES' FIGURES (the lead's B2147, 5, Dec 6, 2026). Two readers of the card as it lies on the table,
  // seen from the seat at 25 px a degree (the rough still of scratch 68bd3d5f), did not read the first figure of
  // the beer's tile, and one of them not the second figure of the whiskey's; the digits stood 4 to 5 px high there
  // with strokes of 1 px. The mend chosen: on a tile that carries a struck price both figures are 1.4 times the
  // size of a price that stands alone (the pen's 1.04 of that, as it was), and the tile's picture ends that much
  // higher over them. A price that stands alone keeps GRID_PRICE_FONT_RATIO (B1871). The 1.4 is written out here.
  it("a sale tile's two figures are 1.4 times the size of a price that stands alone, the pen's 1.04 of that, and no tile's width presses them smaller; the tile's picture ends over them; a price alone keeps its size: the eight sale tiles and the ten others, on the three tabs, at both canvas sizes", () => {
    const seen: string[] = [];
    for (const res of RESOLUTIONS) {
      const alone = Math.round(res.w * GRID_PRICE_FONT_RATIO);
      const sale = Math.round(res.w * GRID_PRICE_FONT_RATIO * 1.4);
      for (const category of SHOP_CATEGORIES) {
        const state: HouseCardState = { ...createHouseCardState(config), open: true, category, view: "grid", selectedItemId: null, hoveredItemId: null };
        const cap = makeAuditCanvas(res.w, res.h);
        renderHouseCardCanvas(cap.canvas, state, 999, config, { ownedCounts: {} });
        for (const tile of getHouseCardLayout(state, config).tiles) {
          const rect = uvBoxToCanvasRect(tile.uv, res.w, res.h);
          const prices = cap.texts.filter((t) => !t.isLocalTransformed && t.text.startsWith("$") && t.x >= rect.x && t.x <= rect.x + rect.w && t.y >= rect.y && t.y <= rect.y + rect.h);
          const isSale = prices.length === 2;
          seen.push(`${res.label} ${tile.id}${isSale ? " sale" : ""}`);
          expect(prices.map((t) => t.fontPx), `${res.label} ${tile.id}: the type of its ${isSale ? "two figures" : "price"}`).toEqual(isSale ? [sale, Math.round(sale * 1.04)] : [alone]);
          const pic = tilePicture(rect, res.w, res.h, isSale);
          const pictureBottom = pic.cy + pic.size * PICTURE_REACH.under;
          for (const t of prices) {
            expect(t.top, `${res.label} ${tile.id}: "${t.text}" under the picture`).toBeGreaterThan(pictureBottom);
            expect(t.left, `${res.label} ${tile.id}: "${t.text}" inside the tile's left side`).toBeGreaterThanOrEqual(rect.x);
            // the line the digits stand on: 0.25 of the type's size under the middle it is set by (the typewriter's face)
            expect(t.y + t.fontPx * 0.25, `${res.label} ${tile.id}: the line "${t.text}" stands on, over the tile's lower edge`).toBeLessThan(rect.y + rect.h - res.w * 0.005);
          }
          expect(pic.size, `${res.label} ${tile.id}: the picture's size`).toBeGreaterThanOrEqual(Math.min(rect.w, rect.h) * 0.6);
        }
      }
    }
    expect(seen.length).toBe(2 * 18);
    expect(seen.filter((x) => x.endsWith(" sale")).length).toBe(2 * 8);
  });

  it("no tile's picture or price lies under a finger of the hand that holds the card (B1260, 2): the seventh tile of the tab as it was seen first, then every tile of the three tabs under either hand, at both canvas sizes; the grid ends where the band free of tiles begins", () => {
    expect(HIGHEST_FINGERTIP).toBe(0.263);

    /** What of each tile lies under the hand's fingers: "<tab> tile <n> <id> <what>", in the tiles' order. */
    const hidden = (
      category: (typeof SHOP_CATEGORIES)[number],
      fingers: readonly (readonly [number, number, number])[],
      res: { w: number; h: number },
    ): string[] => {
      const state: HouseCardState = { ...createHouseCardState(config), open: true, category, view: "grid", selectedItemId: null, hoveredItemId: null };
      const cap = makeAuditCanvas(res.w, res.h);
      // the prices as the catalog has them: the struck pair where a thing has an old price, one price elsewhere
      renderHouseCardCanvas(cap.canvas, state, 20, config, { ownedCounts: {} });
      const layout = getHouseCardLayout(state, config);
      const out: string[] = [];
      layout.tiles.forEach((tile, n) => {
        const rect = uvBoxToCanvasRect(tile.uv, res.w, res.h);
        const { cx, cy, size } = tilePicture(rect, res.w, res.h);
        // the picture's whole square, wider than what is drawn in it
        const picture: FingerBox = { left: cx - size / 2, right: cx + size / 2, top: cy - size / 2, bottom: cy + size / 2 };
        if (underFinger(picture, fingers, res.w, res.h)) out.push(`${category} tile ${n + 1} ${tile.id} picture`);
        const prices = cap.texts.filter(
          (t) => !t.isLocalTransformed && t.text.startsWith("$") && t.x >= rect.x && t.x <= rect.x + rect.w && t.y >= rect.y && t.y <= rect.y + rect.h,
        );
        expect(prices.length, `${category} tile ${n + 1} ${tile.id} has a price`).toBeGreaterThanOrEqual(1);
        if (prices.some((pt) => underFinger(pt, fingers, res.w, res.h))) out.push(`${category} tile ${n + 1} ${tile.id} price`);
      });
      return out;
    };

    // First what was seen (the lead's eye, B1260, 1): the tab "Bad ideas", the left hand, the read lens' picture
    // is of the rough canvas. Its seventh tile is the tonic.
    const seenTab = SHOP_CATEGORIES.find((cat) => itemsInCategory(cat, config).length > 6)!;
    expect(itemsInCategory(seenTab, config)[6].id).toBe("tonic");
    for (const res of RESOLUTIONS) {
      expect(hidden(seenTab, LEFT_HAND_FINGERS, res), `${res.label}: under the left hand's fingers on the tab as it was seen`).toEqual([]);
    }

    // Then every tile of every tab, under either hand, at both canvas sizes
    for (const res of RESOLUTIONS) {
      for (const category of SHOP_CATEGORIES) {
        expect(hidden(category, LEFT_HAND_FINGERS, res), `${res.label} ${category}: under the left hand's fingers`).toEqual([]);
        expect(hidden(category, RIGHT_HAND_FINGERS, res), `${res.label} ${category}: under the right hand's fingers`).toEqual([]);
      }
    }

    // The rule the layout holds, wider than the fingers as measured: a band the whole width of the card, at its
    // lower edge, that no tile reaches into, higher than the highest fingertip by 0.015 of the card's height or
    // more (1.9 mm of 125), and the grid ends where it begins.
    expect(HOUSE_CARD_LAYOUT.heldFingersBand).toBeGreaterThanOrEqual(HIGHEST_FINGERTIP + 0.015);
    expect(HOUSE_CARD_LAYOUT.gridY + HOUSE_CARD_LAYOUT.gridH).toBeCloseTo(1 - HOUSE_CARD_LAYOUT.heldFingersBand, 9);
    for (const category of SHOP_CATEGORIES) {
      const state: HouseCardState = { ...createHouseCardState(config), open: true, category, view: "grid", selectedItemId: null, hoveredItemId: null };
      const layout = getHouseCardLayout(state, config);
      expect(layout.tiles.length).toBe(itemsInCategory(category, config).length);
      for (const tile of layout.tiles) {
        expect(tile.uv[1], `${category} ${tile.id}: the tile's lower edge in the band`).toBeGreaterThanOrEqual(HOUSE_CARD_LAYOUT.heldFingersBand - 1e-9);
      }
    }
  });

  it("no plate and no price of the thing's big view lies under a finger of the hand that holds the card (B1282, 2): the road flare's page as it was seen first, then the 18 pages under either hand, at both canvas sizes, with the name, the OWNED badge and the picture's square as well", () => {
    /** What of a thing's big view lies under the hand's fingers: "<thing> <what>", in the order drawn below. */
    const hidden = (
      id: ShopItemId,
      fingers: readonly (readonly [number, number, number])[],
      res: { w: number; h: number },
      dollars: number,
    ): string[] => {
      const item = SHOP_ITEMS.find((it) => it.id === id)!;
      const state: HouseCardState = { ...createHouseCardState(config), open: true, category: item.category, view: "detail", selectedItemId: id, detailFocus: "buy" };
      const cap = makeAuditCanvas(res.w, res.h);
      renderHouseCardCanvas(cap.canvas, state, dollars, config, { ownedCounts: { [id]: 99 } });
      const layout = getHouseCardLayout(state, config);
      const out: string[] = [];
      const box = (r: { x: number; y: number; w: number; h: number }): FingerBox => ({ left: r.x, right: r.x + r.w, top: r.y, bottom: r.y + r.h });
      const texts = cap.texts.filter((t) => !t.isLocalTransformed);
      // the name: whole on one line, or on two where it does not go into the column (the head of this file)
      const name = nameOnPage(texts, item.name);
      expect(name.map((t) => t.text).join(" "), `${id}: the name is on the page`).toBe(item.name);
      if (name.some((line) => underFinger(line, fingers, res.w, res.h))) out.push(`${id} name`);
      const prices = texts.filter((t) => t.text.startsWith("$"));
      expect(prices.length, `${id}: a price is on the page`).toBeGreaterThanOrEqual(1);
      if (prices.some((pt) => underFinger(pt, fingers, res.w, res.h))) out.push(`${id} price`);
      const badges = cap.rects.filter((r) => r.kind === "roundRect" && !r.isLocalTransformed && r.fillStyle === OWNED_LOOK.fill);
      expect(badges.length, `${id}: the OWNED badge is on the page`).toBe(1);
      if (underFinger(box(badges[0]), fingers, res.w, res.h)) out.push(`${id} OWNED badge`);
      // the picture's whole square in the left tile, as the drawer places it: the tile is 0.06 to 0.42 of the
      // width and 0.10 to 0.90 of the height, the picture 0.78 of its shorter side, in its middle
      const size = Math.min(res.w * 0.36, res.h * 0.8) * 0.78;
      const picture: FingerBox = { left: res.w * 0.24 - size / 2, right: res.w * 0.24 + size / 2, top: res.h * 0.5 - size / 2, bottom: res.h * 0.5 + size / 2 };
      if (underFinger(picture, fingers, res.w, res.h)) out.push(`${id} picture`);
      if (underFinger(box(uvBoxToCanvasRect(layout.buy!.uv, res.w, res.h)), fingers, res.w, res.h)) out.push(`${id} BUY plate`);
      if (underFinger(box(uvBoxToCanvasRect(layout.back!.uv, res.w, res.h)), fingers, res.w, res.h)) out.push(`${id} BACK plate`);
      return out;
    };

    // First what was seen (the take shop.card.in-hand: the road flare's page, the left hand holds)
    for (const res of RESOLUTIONS) {
      expect(hidden("flare", LEFT_HAND_FINGERS, res, 200), `${res.label}: under the left hand's fingers on the page as it was seen`).toEqual([]);
    }
    // Then the 18 pages, under either hand, at both canvas sizes, with money for the thing and with none
    for (const res of RESOLUTIONS) {
      for (const item of SHOP_ITEMS) {
        for (const dollars of [0, 99_999]) {
          expect(hidden(item.id, LEFT_HAND_FINGERS, res, dollars), `${res.label} ${item.id} $${dollars}: under the left hand's fingers`).toEqual([]);
          expect(hidden(item.id, RIGHT_HAND_FINGERS, res, dollars), `${res.label} ${item.id} $${dollars}: under the right hand's fingers`).toEqual([]);
        }
      }
    }
    // The rule the layout holds, wider than the fingers as measured: the two plates end where the band begins,
    // BUY over BACK, neither lower than the band free of tiles on the grid.
    const L = HOUSE_CARD_LAYOUT;
    expect(L.detailBackY + L.detailBtnH).toBeLessThanOrEqual(1 - L.heldFingersBand + 1e-9);
    expect(L.detailBuyY + L.detailBtnH).toBeLessThan(L.detailBackY);
    for (const item of SHOP_ITEMS) {
      const state: HouseCardState = { ...createHouseCardState(config), open: true, category: item.category, view: "detail", selectedItemId: item.id };
      const layout = getHouseCardLayout(state, config);
      expect(layout.buy!.uv[1], `${item.id}: the BUY plate's lower edge`).toBeGreaterThanOrEqual(L.heldFingersBand - 1e-9);
      expect(layout.back!.uv[1], `${item.id}: the BACK plate's lower edge`).toBeGreaterThanOrEqual(L.heldFingersBand - 1e-9);
    }
  });

  // B1315 (6): the card's lower band (the 0.28 of its height where the holding hand's fingers lie) carried nothing
  // in the first view, and the coffee ring lay under the tiles there (and under the picture's frame in the big
  // view, at another place). The ring is one stain at one place in both views, in the band and clear of every
  // tile; one rule in the border's ink closes the grid; no word, no plate, no price and nothing else is there.
  it("the card's lower band carries the coffee ring and, under the grid, one rule in the border's ink, and nothing else (B1315, 6): on the three tabs and the 18 pages, at both canvas sizes", () => {
    const L = HOUSE_CARD_LAYOUT;
    /** One drawing, with every arc and every straight line as it was stroked. */
    const draw = (res: { w: number; h: number }, state: HouseCardState, dollars: number, owned: Partial<Record<string, number>>) => {
      const cap = makeAuditCanvas(res.w, res.h);
      const ctx2d = cap.canvas.getContext("2d") as unknown as { beginPath: () => void; arc: (x: number, y: number, r: number, a0: number, a1: number) => void; stroke: () => void; strokeStyle: string; lineWidth: number };
      const arcs: { x: number; y: number; r: number; style: string; width: number }[] = [];
      const lineWidths: number[] = [];
      let inPath: { x: number; y: number; r: number }[] = [];
      const beginPath = ctx2d.beginPath.bind(ctx2d);
      ctx2d.beginPath = () => { inPath = []; beginPath(); };
      ctx2d.arc = (x, y, r) => { inPath.push({ x, y, r }); };
      const stroke = ctx2d.stroke.bind(ctx2d);
      ctx2d.stroke = () => {
        for (const a of inPath) arcs.push({ ...a, style: ctx2d.strokeStyle, width: ctx2d.lineWidth });
        const before = cap.strokeSegments.length;
        stroke();
        for (let i = before; i < cap.strokeSegments.length; i++) lineWidths.push(ctx2d.lineWidth);
      };
      renderHouseCardCanvas(cap.canvas, state, dollars, config, { ownedCounts: owned });
      expect(lineWidths.length).toBe(cap.strokeSegments.length);
      return { cap, arcs, lines: cap.strokeSegments.map((sg, i) => ({ ...sg, width: lineWidths[i] })) };
    };
    const allOwned = Object.fromEntries(SHOP_ITEMS.map((it) => [it.id, 2]));
    let grids = 0;
    let pages = 0;
    const ringsSeen = new Set<string>();
    for (const res of RESOLUTIONS) {
      const bandTop = (1 - L.heldFingersBand) * res.h;
      const innerBorderPx = Math.max(1.5, res.w * 0.0024);
      /** The ring as it was drawn, and its box with the stroke's own width. */
      const ringOf = (arcs: { x: number; y: number; r: number; style: string; width: number }[], where: string) => {
        const rings = arcs.filter((a) => a.style === CARD_PALETTE.coffeeRing);
        expect(rings.length, `${where}: one coffee ring`).toBe(1);
        const ring = rings[0];
        const out = ring.r + ring.width / 2;
        return { ring, box: { left: ring.x - out, right: ring.x + out, top: ring.y - out, bottom: ring.y + out } };
      };
      /** What is drawn in the band besides the ring: words, grounds and straight lines (the border's two frames and the paper's grain apart). */
      const inBand = (cap: CanvasAuditCapture, lines: { x0: number; y0: number; x1: number; y1: number; strokeStyle: string; width: number }[]) => ({
        words: cap.texts.filter((t) => t.bottom > bandTop + 0.5).map((t) => t.text),
        grounds: cap.rects.filter((r) => r.y + r.h > bandTop + 0.5 && !(r.w <= 2 && r.h <= 2) && r.h < res.h * 0.9).map((r) => `${r.kind} ${r.x.toFixed(1)},${r.y.toFixed(1)} ${r.w.toFixed(1)}x${r.h.toFixed(1)}`),
        lines: lines.filter((sg) => Math.max(sg.y0, sg.y1) > bandTop + 0.5),
      });

      // THE FIRST VIEW: every tab, with nothing owned and money for all, and with all owned and no money (the badges out)
      for (const category of SHOP_CATEGORIES) {
        for (const c of [{ dollars: 99_999, owned: {} }, { dollars: 0, owned: allOwned }]) {
          const where = `${res.label} ${category} $${c.dollars}`;
          const state: HouseCardState = { ...createHouseCardState(config), open: true, category, view: "grid", selectedItemId: null, hoveredItemId: null };
          const { cap, arcs, lines } = draw(res, state, c.dollars, c.owned);
          const layout = getHouseCardLayout(state, config);
          const { ring, box } = ringOf(arcs, where);
          ringsSeen.add(`${(ring.x / res.w).toFixed(4)},${(ring.y / res.h).toFixed(4)},${(ring.r / res.w).toFixed(4)}`);
          // in the band, on the card, clear of every tile and tag
          expect(box.top, `${where}: the ring's top in the band`).toBeGreaterThan(bandTop);
          expect(box.bottom, `${where}: the ring on the card`).toBeLessThan(res.h);
          expect(box.left, `${where}: the ring on the card`).toBeGreaterThan(0);
          expect(box.right, `${where}: the ring on the card`).toBeLessThan(res.w);
          for (const region of [...layout.tiles, ...layout.tabs]) {
            const r = uvBoxToCanvasRect(region.uv, res.w, res.h);
            expect(rectsOverlap2D(box, { left: r.x, right: r.x + r.w, top: r.y, bottom: r.y + r.h }), `${where}: the ring clear of ${region.press}`).toBe(false);
          }
          // one rule in the border's ink under the grid, the grid's own width, the inner border's weight, above the ring
          const band = inBand(cap, lines);
          expect(band.lines.length, `${where}: one line in the band`).toBe(1);
          const rule = band.lines[0];
          expect(rule.strokeStyle, `${where}: the rule's ink`).toBe(CARD_PALETTE.crimson);
          expect(rule.width, `${where}: the rule's weight`).toBe(innerBorderPx);
          expect(rule.y0, `${where}: the rule lies level`).toBe(rule.y1);
          expect(Math.min(rule.x0, rule.x1), `${where}: the rule's left end`).toBeCloseTo(L.gridX * res.w, 6);
          expect(Math.max(rule.x0, rule.x1), `${where}: the rule's right end`).toBeCloseTo((1 - L.gridX) * res.w, 6);
          expect(rule.y0 - rule.width / 2, `${where}: the rule under the tiles`).toBeGreaterThan(bandTop);
          expect(box.top, `${where}: the ring under the rule`).toBeGreaterThan(rule.y0 + rule.width / 2);
          // nothing else: no word, no ground (no tile, no plate, no badge)
          expect(band.words, `${where}: no word in the band`).toEqual([]);
          expect(band.grounds, `${where}: no ground in the band`).toEqual([]);
          // the layout's own numbers are what was drawn
          expect(rule.y0, `${where}: bandRuleY`).toBeCloseTo(L.bandRuleY * res.h, 6);
          expect(ring.x, `${where}: bandRingX`).toBeCloseTo(L.bandRingX * res.w, 6);
          expect(ring.y, `${where}: bandRingY`).toBeCloseTo(L.bandRingY * res.h, 6);
          expect(ring.r, `${where}: bandRingR`).toBeCloseTo(L.bandRingR * res.w, 6);
          grids += 1;
        }
      }

      // THE BIG VIEW: every thing's page; the same stain at the same place, clear of the picture's frame and of the plates; no rule (there is no grid)
      for (const item of SHOP_ITEMS) {
        for (const c of [{ dollars: 99_999, owned: {} }, { dollars: 0, owned: allOwned }]) {
          const where = `${res.label} ${item.id} $${c.dollars}`;
          const state: HouseCardState = { ...createHouseCardState(config), open: true, category: item.category, view: "detail", selectedItemId: item.id, detailFocus: "buy" };
          const { cap, arcs, lines } = draw(res, state, c.dollars, c.owned);
          const layout = getHouseCardLayout(state, config);
          const { ring, box } = ringOf(arcs, where);
          ringsSeen.add(`${(ring.x / res.w).toFixed(4)},${(ring.y / res.h).toFixed(4)},${(ring.r / res.w).toFixed(4)}`);
          expect(box.top, `${where}: the ring's top in the band`).toBeGreaterThan(bandTop);
          expect(box.bottom, `${where}: the ring on the card`).toBeLessThan(res.h);
          for (const plate of [layout.buy!, layout.back!]) {
            const r = uvBoxToCanvasRect(plate.uv, res.w, res.h);
            expect(rectsOverlap2D(box, { left: r.x, right: r.x + r.w, top: r.y, bottom: r.y + r.h }), `${where}: the ring clear of ${plate.press}`).toBe(false);
          }
          // the picture's frame is the one ground that reaches into the band (taken as it stands, B1305, 4); the ring is clear of it
          const band = inBand(cap, lines);
          expect(band.grounds.length, `${where}: the picture's frame and no other ground`).toBe(1);
          const frame = cap.rects.find((r) => r.kind === "roundRect" && r.y + r.h > bandTop + 0.5 && r.h < res.h * 0.9)!;
          expect(frame.x + frame.w, `${where}: the frame is the left one`).toBeLessThan(res.w * 0.45);
          expect(rectsOverlap2D(box, { left: frame.x, right: frame.x + frame.w, top: frame.y, bottom: frame.y + frame.h }), `${where}: the ring clear of the picture's frame`).toBe(false);
          expect(band.words, `${where}: no word in the band`).toEqual([]);
          expect(band.lines, `${where}: no line in the band`).toEqual([]);
          pages += 1;
        }
      }
    }
    expect(grids).toBe(2 * 3 * 2);
    expect(pages).toBe(2 * 18 * 2);
    // one stain: the same place and size, as parts of the card, in every drawing
    expect(ringsSeen.size).toBe(1);
  });

  it("verifies Detail View typography, repriced prices, OWNED badges, and BUY/BACK buttons across all 18 items, affordability states, and both film/rough tiers", () => {
    for (const res of RESOLUTIONS) {
      const padIn = Math.round(res.w * 0.032);
      const safeLeft = padIn;
      const safeRight = res.w - padIn;
      const safeTop = padIn;
      const safeBottom = res.h - padIn;

      for (const item of SHOP_ITEMS) {
        const cases = [
          { label: "short ($0)", dollars: 0, owned: 0, focus: "buy" as const, canBuy: false },
          { label: "short ($price-1)", dollars: item.price - 1, owned: 1, focus: "back" as const, canBuy: false },
          { label: "exact ($price)", dollars: item.price, owned: 2, focus: "buy" as const, canBuy: true },
          { label: "rich ($99,999 + owned x99)", dollars: 99_999, owned: 99, focus: "back" as const, canBuy: true },
        ];

        for (const c of cases) {
          const state: HouseCardState = {
            ...createHouseCardState(config),
            open: true,
            category: item.category,
            view: "detail",
            selectedItemId: item.id,
            detailFocus: c.focus,
          };
          const cap = makeAuditCanvas(res.w, res.h);
          renderHouseCardCanvas(cap.canvas, state, c.dollars, config, {
            ownedCounts: c.owned > 0 ? { [item.id]: c.owned } : {},
          });

          const layout = getHouseCardLayout(state, config);
          const buyRect = uvBoxToCanvasRect(layout.buy!.uv, res.w, res.h);
          const backRect = uvBoxToCanvasRect(layout.back!.uv, res.w, res.h);
          const colLeft = buyRect.x;
          const colRight = buyRect.x + buyRect.w;

          const uiTexts = cap.texts.filter((t) => !t.isLocalTransformed);
          for (const t of uiTexts) {
            expect(t.text).not.toMatch(/NaN|Infinity|^-\$/);
            expect(t.left).toBeGreaterThanOrEqual(safeLeft);
            expect(t.right).toBeLessThanOrEqual(safeRight);
            expect(t.top).toBeGreaterThanOrEqual(safeTop);
            expect(t.bottom).toBeLessThanOrEqual(safeBottom);
          }

          // Item name stays strictly inside right column and above divider (h * 0.27)
          // (whole on one line, or on two where it does not go into the column: the head of this file)
          const nameLinesOnPage = nameOnPage(uiTexts, item.name);
          expect(nameLinesOnPage.map((t) => t.text).join(" "), `${res.label} ${item.id} missing name`).toBe(item.name);
          for (const line of nameLinesOnPage) {
            expect(line.left).toBeGreaterThanOrEqual(colLeft - 0.5);
            expect(line.right).toBeLessThanOrEqual(colRight + 0.5);
            expect(line.bottom).toBeLessThan(res.h * 0.27);
          }
          const nameText = nameLinesOnPage[0];

          // Price texts stay below divider, above BUY button, and inside right column
          const priceTexts = uiTexts.filter((t) => t.text.startsWith("$"));
          expect(priceTexts.length).toBeGreaterThanOrEqual(1);
          for (const pt of priceTexts) {
            expect(pt.left).toBeGreaterThanOrEqual(colLeft - 0.5);
            expect(pt.right).toBeLessThanOrEqual(colRight + 0.5);
            expect(pt.top).toBeGreaterThan(res.h * 0.27);
            expect(pt.bottom).toBeLessThan(buyRect.y);
          }
          if (priceTexts.length === 2) {
            expect(rectsOverlap2D(priceTexts[0], priceTexts[1])).toBe(false);
          }

          // OWNED badge (when present) never overlaps any price text and stays inside right column
          if (c.owned > 0) {
            const ownedBadge = cap.rects.find(
              (r) => r.kind === "roundRect" && !r.isLocalTransformed && r.fillStyle === OWNED_LOOK.fill,
            );
            expect(ownedBadge, `${res.label} ${item.id} missing OWNED badge`).toBeDefined();
            expect(ownedBadge!.x).toBeGreaterThanOrEqual(colLeft);
            expect(ownedBadge!.x + ownedBadge!.w).toBeLessThanOrEqual(colRight + 0.5);
            for (const pt of priceTexts) {
              expect(
                rectsOverlap2D(pt, {
                  left: ownedBadge!.x,
                  right: ownedBadge!.x + ownedBadge!.w,
                  top: ownedBadge!.y,
                  bottom: ownedBadge!.y + ownedBadge!.h,
                }),
                `${res.label} ${item.id} price collides with OWNED badge`,
              ).toBe(false);
            }
          }

          // BUY & BACK button text centered inside their button rects
          const buyText = uiTexts.find((t) => t.text === "BUY");
          const backText = uiTexts.find((t) => t.text === "BACK");
          expect(buyText).toBeDefined();
          expect(backText).toBeDefined();
          expect(buyText!.left).toBeGreaterThan(buyRect.x);
          expect(buyText!.right).toBeLessThan(buyRect.x + buyRect.w);
          expect(buyText!.top).toBeGreaterThan(buyRect.y);
          expect(buyText!.bottom).toBeLessThan(buyRect.y + buyRect.h);
          expect(backText!.left).toBeGreaterThan(backRect.x);
          expect(backText!.right).toBeLessThan(backRect.x + backRect.w);
          expect(backText!.top).toBeGreaterThan(backRect.y);
          expect(backText!.bottom).toBeLessThan(backRect.y + backRect.h);

          // Short-funds crimson strikethrough stays strictly inside BUY button rect
          const strikeLines = cap.strokeSegments.filter(
            (s) =>
              s.strokeStyle === "#841715" &&
              s.y0 >= buyRect.y &&
              s.y0 <= buyRect.y + buyRect.h,
          );
          if (!c.canBuy) {
            expect(strikeLines.length).toBeGreaterThanOrEqual(1);
            for (const sl of strikeLines) {
              expect(sl.x0).toBeGreaterThan(buyRect.x);
              expect(sl.x1).toBeLessThan(buyRect.x + buyRect.w);
            }
          } else {
            expect(strikeLines).toHaveLength(0);
          }
        }
      }
    }
  });

  it("formats extreme & corrupt bankroll/dollar values ($0, $5, $999, $99,999, negative, NaN, Infinity) cleanly without NaN, negative signs, or layout breakage", () => {
    expect(formatShopDollars(0)).toBe("$0");
    expect(formatShopDollars(5)).toBe("$5");
    expect(formatShopDollars(10)).toBe("$10");
    expect(formatShopDollars(999)).toBe("$999");
    expect(formatShopDollars(1000)).toBe("$1,000");
    expect(formatShopDollars(99_999)).toBe("$99,999");

    // Corrupt / negative / non-finite inputs clamp safely to "$0"
    expect(formatShopDollars(-1)).toBe("$0");
    expect(formatShopDollars(-99_999)).toBe("$0");
    expect(formatShopDollars(Number.NaN)).toBe("$0");
    expect(formatShopDollars(Number.POSITIVE_INFINITY)).toBe("$0");
    expect(formatShopDollars(Number.NEGATIVE_INFINITY)).toBe("$0");

    const state: HouseCardState = {
      ...createHouseCardState(config),
      open: true,
      category: "Bad ideas",
      view: "grid",
      selectedItemId: null,
    };

    // buildHouseCardRenderKey sanitizes corrupt bankroll & owned counts (zero NaN / negative strings)
    const corruptKey = buildHouseCardRenderKey(state, Number.NaN, {
      tonic: Number.NaN,
      flare: -3,
      clippers: Number.POSITIVE_INFINITY,
      hairspray: 2.9,
    });
    expect(corruptKey).not.toContain("NaN");
    expect(corruptKey).not.toContain("Infinity");
    expect(corruptKey).not.toContain("-3");
    expect(corruptKey).toContain("|0|hairspray:2");

    // Extreme bankroll sweep renders cleanly with zero NaN/negative text and accurate SHORT counts
    const bankrolls = [0, 5, 10, 20, 30, 40, 50, 999, 99_999, -50, Number.NaN, Number.POSITIVE_INFINITY];
    for (const dollars of bankrolls) {
      const cap = makeAuditCanvas(1024, 674);
      expect(() =>
        renderHouseCardCanvas(cap.canvas, state, dollars, config, {
          ownedCounts: {
            tonic: 3,
            flare: -2,
            clippers: Number.NaN,
            hairspray: 1.8,
          },
        }),
      ).not.toThrow();

      for (const t of cap.texts) {
        expect(t.text).not.toContain("NaN");
        expect(t.text).not.toContain("Infinity");
        expect(t.text).not.toMatch(/^-/);
      }

      const safeDollars = Number.isFinite(dollars) && dollars >= 0 ? dollars : 0;
      const expectedShort = itemsInCategory("Bad ideas", config).filter((i) => safeDollars < i.price).length;
      const shortLabels = cap.texts.filter((t) => t.text === "SHORT");
      expect(shortLabels).toHaveLength(expectedShort);

      // Corrupt owned counts (-2, NaN) never produce badges; 1.8 floors cleanly to 1 ("OWNED")
      expect(cap.texts.filter((t) => t.text === "OWNED x3")).toHaveLength(1);
      expect(cap.texts.filter((t) => t.text === "OWNED")).toHaveLength(1);
    }
  });

  it("handles pending payment and night-over UI states cleanly in live shopSystem + 3D card drawer", () => {
    const stage = makeStage("film");
    let latestCapture!: CanvasAuditCapture;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        latestCapture = makeAuditCanvas(w, h);
        return latestCapture.canvas;
      },
    });

    const sys = shopSystem({ config });
    const ctx = makeCtx();
    const world = makeWorldWithHouseCard(null);
    world.game.view = {
      handNumber: 1,
      stage: "bet",
      potDollars: 40,
      player: { looseStacks: 3, rolls: 0 }, // $30 off-pot
      seats: { You: { dollars: 30 } },
    } as never;

    sys.init(world, ctx);
    const engine = sys.engine();
    const frame = makeFrame();

    // While Sal is dealing, a purchase stays queued (pending payment) across ticks.
    world.men.Sal.action = "deal";

    // Open Buy it again -> open whiskey_bottle ($20) -> tap BUY (pending payment: $30 - $20 = $10 available)
    sys.step(world, { presses: ["shop.card.pick", "shop.tile:whiskey_bottle", "shop.buy"] } as never, 1, ctx);
    expect(engine.buying.queue.length).toBe(1);
    expect(engine.buying.queue[0].phase).toBe("queued");
    expect(engine.availableDollars).toBe(10);

    // While payment is pending, the whiskey's own page says what its order does (the lead's B907, 3): its plate
    // reads ORDERED, not BUY, and is not struck. (Before B907 this test held "BUY", struck, on this page.)
    latestCapture.texts.length = 0;
    latestCapture.strokeSegments.length = 0;
    drawer.draw(world, frame, engine.menu, engine.availableDollars);
    expect(latestCapture.texts.some((t) => t.text === "Bottle of whiskey")).toBe(true);
    expect(latestCapture.texts.some((t) => t.text === "ORDERED")).toBe(true);
    expect(latestCapture.texts.some((t) => t.text === "BUY")).toBe(false);
    expect(latestCapture.strokeSegments.some((s) => s.strokeStyle === "#841715"), "an ORDERED plate is not struck").toBe(false);
    // What the test held before is held on a $20 thing with no order of its own: with $10 net left while the
    // whiskey's payment is pending, the darts' page ($20) shows BUY struck through.
    latestCapture.texts.length = 0;
    latestCapture.strokeSegments.length = 0;
    drawer.draw(world, frame, { ...engine.menu, category: "Fun and games", selectedItemId: "darts" }, engine.availableDollars);
    expect(latestCapture.texts.some((t) => t.text === "Three darts")).toBe(true);
    expect(latestCapture.texts.some((t) => t.text === "BUY")).toBe(true);
    expect(
      latestCapture.strokeSegments.some((s) => s.strokeStyle === "#841715"),
      "Pending payment should strike BUY for $20 item when only $10 net remains",
    ).toBe(true);

    // Switch back to Grid View during pending payment: only whiskey_bottle ($20) shows SHORT; five $10 items stay affordable
    sys.step(world, { presses: ["shop.back"] } as never, 2, ctx);
    latestCapture.texts.length = 0;
    drawer.draw(world, frame, engine.menu, engine.availableDollars);
    expect(latestCapture.texts.filter((t) => t.text === "SHORT")).toHaveLength(1);

    // Night over: shopSystem ignores new shop presses, cancels unpaid queue, and drawer renders cleanly
    world.game.over = true;
    sys.step(world, { presses: ["shop.category:Bad ideas", "shop.tile:tonic", "shop.buy"] } as never, 3, ctx);
    expect(engine.menu.category).toBe("Buy it again");
    expect(engine.menu.view).toBe("grid");
    expect(engine.buying.queue).toHaveLength(0);

    expect(() => drawer.draw(world, frame, engine.menu, engine.availableDollars)).not.toThrow();
    for (const t of latestCapture.texts) {
      expect(t.text).not.toMatch(/NaN|Infinity/);
    }

    drawer.dispose();
  });

  it("the BUY plate says what the thing's order does (B907, 3; B930, 3): ORDERED, ORDERED x2, TABLE'S FULL in the words' builder's numbers, inside the plate, never struck, on all 18 pages and both canvas sizes; BUY as before with no plate", () => {
    const plates: readonly ShopPlate[] = [
      { word: "ORDERED", orders: 1 },
      { word: "ORDERED", orders: 2 },
      { word: "ORDERED", orders: 12 },
      { word: "TABLE'S FULL", orders: 0 },
      { word: "TABLE'S FULL", orders: 1 },
      // NO MONEY (B1537, 3): of TABLE'S FULL's look
      { word: "NO MONEY", orders: 0 },
      { word: "NO MONEY", orders: 1 },
    ];
    expect(PLATE_LOOK).toEqual({ orderedFill: "#1e1712", fullFill: "#2a1814", border: "#9c7b43", borderFocus: "#c8a564", ink: "#f8efda", borderPxAt1024: 2, typeOfWidth: 0.04 });
    let drawn = 0;
    for (const res of RESOLUTIONS) {
      for (const item of SHOP_ITEMS) {
        for (const plate of plates) {
          for (const c of [
            { dollars: 0, focus: "buy" as const },
            { dollars: 99_999, focus: "buy" as const },
            { dollars: 99_999, focus: "back" as const },
          ]) {
            const state: HouseCardState = { ...createHouseCardState(config), open: true, category: item.category, view: "detail", selectedItemId: item.id, detailFocus: c.focus };
            const cap = makeAuditCanvas(res.w, res.h);
            const strokes: { style: string; width: number }[] = [];
            const ctx2d = cap.canvas.getContext("2d") as unknown as { stroke: () => void; strokeStyle: string; lineWidth: number };
            const stroke = ctx2d.stroke.bind(ctx2d);
            ctx2d.stroke = () => { strokes.push({ style: ctx2d.strokeStyle, width: ctx2d.lineWidth }); stroke(); };
            renderHouseCardCanvas(cap.canvas, state, c.dollars, config, { ownedCounts: {}, plate });
            const buyRect = uvBoxToCanvasRect(getHouseCardLayout(state, config).buy!.uv, res.w, res.h);
            const said = plate.word === "ORDERED" && plate.orders > 1 ? `ORDERED x${plate.orders}` : plate.word;
            const where = `${res.label} ${item.id} ${said} $${c.dollars} focus ${c.focus}`;
            const words = cap.texts.filter((t) => !t.isLocalTransformed && t.top >= buyRect.y && t.bottom <= buyRect.y + buyRect.h);
            expect(words.map((t) => t.text), `${where}: the words on the plate`).toEqual([said]);
            expect(cap.texts.some((t) => t.text === "BUY"), `${where}: no BUY`).toBe(false);
            expect(words[0].fontPx, `${where}: the type`).toBe(Math.round(res.w * 0.04));
            expect(words[0].left, `${where}: inside the plate, left`).toBeGreaterThan(buyRect.x);
            expect(words[0].right, `${where}: inside the plate, right`).toBeLessThan(buyRect.x + buyRect.w);
            const ground = cap.rects.filter((r) => r.kind === "roundRect" && Math.abs(r.x - buyRect.x) < 0.5 && Math.abs(r.y - buyRect.y) < 0.5 && Math.abs(r.w - buyRect.w) < 0.5);
            expect(ground.map((r) => r.fillStyle), `${where}: the plate's ground`).toEqual([plate.word === "ORDERED" ? "#1e1712" : "#2a1814"]);
            // never struck: no line drawn across the plate
            expect(cap.strokeSegments.filter((sg) => sg.y0 > buyRect.y && sg.y0 < buyRect.y + buyRect.h && sg.x0 >= buyRect.x), `${where}: no line through it`).toEqual([]);
            // the border: brass, 2 px of 1024 and 1 px of 512; the lighter brass only for ORDERED in focus while he can pay
            const lighter = plate.word === "ORDERED" && c.focus === "buy" && c.dollars >= item.price;
            expect(strokes.filter((k) => k.style === "#9c7b43" || k.style === "#c8a564"), `${where}: the border`).toEqual([{ style: lighter ? "#c8a564" : "#9c7b43", width: res.w === 1024 ? 2 : 1 }]);
            // the key the drawer redraws by tells the states apart
            expect(buildHouseCardRenderKey(state, c.dollars, {}, plate)).toBe(`${buildHouseCardRenderKey(state, c.dollars, {})}|${said}`);
            drawn += 1;
          }
        }
        // With no plate, or one that says BUY, the page is drawn as before: BUY on the plate, and the same key.
        const state: HouseCardState = { ...createHouseCardState(config), open: true, category: item.category, view: "detail", selectedItemId: item.id, detailFocus: "buy" };
        const none = makeAuditCanvas(res.w, res.h);
        renderHouseCardCanvas(none.canvas, state, 99_999, config, { ownedCounts: {} });
        const buy = makeAuditCanvas(res.w, res.h);
        renderHouseCardCanvas(buy.canvas, state, 99_999, config, { ownedCounts: {}, plate: { word: "BUY", orders: 0 } });
        expect(buy.texts.map((t) => `${t.text}@${t.left.toFixed(1)},${t.top.toFixed(1)}`)).toEqual(none.texts.map((t) => `${t.text}@${t.left.toFixed(1)},${t.top.toFixed(1)}`));
        expect(buy.rects.map((r) => r.fillStyle)).toEqual(none.rects.map((r) => r.fillStyle));
        expect(none.texts.some((t) => t.text === "BUY")).toBe(true);
        expect(buildHouseCardRenderKey(state, 99_999, {}, { word: "BUY", orders: 0 })).toBe(buildHouseCardRenderKey(state, 99_999, {}));
      }
    }
    expect(drawn).toBe(2 * 18 * 7 * 3);
  });

  it("the OWNED badge is of the plates' family (B980, 2a): the ORDERED plate's ground and border, the ink #d0c0a2, its own box and its own type kept, the same hovered, in focus or neither, on the 18 pages and the 18 tiles and both canvas sizes", () => {
    expect(OWNED_LOOK).toEqual({ fill: "#1e1712", border: "#9c7b43", ink: "#d0c0a2", borderPxAt1024: 2 });
    expect(OWNED_LOOK.fill).toBe(PLATE_LOOK.orderedFill);
    expect(OWNED_LOOK.border).toBe(PLATE_LOOK.border);
    expect(OWNED_LOOK.borderPxAt1024).toBe(PLATE_LOOK.borderPxAt1024);
    // the ink on its ground, by the same sum as the audit's (WCAG): the words must be read
    const lum = (hex: string): number => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    expect((lum(OWNED_LOOK.ink) + 0.05) / (lum(OWNED_LOOK.fill) + 0.05)).toBeGreaterThanOrEqual(7.0);

    // one drawing, with what the ink and the border were on each word and each stroke
    const draw = (res: { w: number; h: number }, state: HouseCardState, dollars: number, owned: Partial<Record<string, number>>) => {
      const cap = makeAuditCanvas(res.w, res.h);
      const inks = new Map<string, string[]>();
      const strokes: { style: string; width: number }[] = [];
      const ctx2d = cap.canvas.getContext("2d") as unknown as { stroke: () => void; fillText: (t: string, x: number, y: number, m?: number) => void; strokeStyle: string; fillStyle: string; lineWidth: number };
      const stroke = ctx2d.stroke.bind(ctx2d);
      ctx2d.stroke = () => { strokes.push({ style: ctx2d.strokeStyle, width: ctx2d.lineWidth }); stroke(); };
      const fillText = ctx2d.fillText.bind(ctx2d);
      ctx2d.fillText = (t, x, y, m) => { inks.set(t, [...(inks.get(t) ?? []), ctx2d.fillStyle]); fillText(t, x, y, m); };
      renderHouseCardCanvas(cap.canvas, state, dollars, config, { ownedCounts: owned });
      return { cap, inks, strokes };
    };

    let pages = 0;
    let tiles = 0;
    for (const res of RESOLUTIONS) {
      const borderPx = res.w === 1024 ? 2 : 1;
      // THE THING'S PAGE: the badge right of the price
      for (const item of SHOP_ITEMS) {
        for (const owned of [1, 2]) {
          const label = owned > 1 ? `OWNED x${owned}` : "OWNED";
          const seen = new Set<string>();
          for (const c of [
            { dollars: 99_999, focus: "buy" as const },
            { dollars: 99_999, focus: "back" as const },
            { dollars: 99_999, focus: null },
            { dollars: 0, focus: "buy" as const },
          ]) {
            const state: HouseCardState = { ...createHouseCardState(config), open: true, category: item.category, view: "detail", selectedItemId: item.id, detailFocus: c.focus };
            const { cap, inks, strokes } = draw(res, state, c.dollars, { [item.id]: owned });
            const where = `${res.label} ${item.id} ${label} $${c.dollars} focus ${c.focus}`;
            const buyRect = uvBoxToCanvasRect(getHouseCardLayout(state, config).buy!.uv, res.w, res.h);
            const badges = cap.rects.filter((r) => r.kind === "roundRect" && !r.isLocalTransformed && r.fillStyle === OWNED_LOOK.fill);
            expect(badges, where).toHaveLength(1);
            const badge = badges[0];
            // its own box kept: 0.064 of the card's height, at most 0.42 of the plate's width, right edge on the plate's
            expect(badge.h, where).toBeCloseTo(res.h * 0.064, 6);
            expect(badge.w, where).toBeLessThanOrEqual(buyRect.w * 0.42 + 1e-6);
            expect(badge.x + badge.w, where).toBeCloseTo(buyRect.x + buyRect.w, 6);
            // its own type kept, in the ink, inside the box
            const words = cap.texts.filter((t) => t.text === label && !t.isLocalTransformed);
            expect(words, where).toHaveLength(1);
            // (the bar's type since Dec 6, 2026, the head of this file: it was 0.020 of the width)
            expect(words[0].fontPx, where).toBe(Math.round(res.w * 0.034));
            expect(words[0].left, where).toBeGreaterThanOrEqual(badge.x);
            expect(words[0].right, where).toBeLessThanOrEqual(badge.x + badge.w);
            expect(words[0].top, where).toBeGreaterThanOrEqual(badge.y);
            expect(words[0].bottom, where).toBeLessThanOrEqual(badge.y + badge.h + 0.5);
            expect(inks.get(label), where).toEqual([OWNED_LOOK.ink]);
            // the border: the plates' brass, 2 px on 1024 and 1 px on 512, once (no plate is drawn here)
            expect(strokes.filter((k) => k.style === OWNED_LOOK.border), where).toEqual([{ style: OWNED_LOOK.border, width: borderPx }]);
            // the old green is nowhere
            expect(cap.rects.some((r) => r.fillStyle === "#1b4b2c"), where).toBe(false);
            seen.add(JSON.stringify([badge.x, badge.y, badge.w, badge.h, inks.get(label), words[0].fontPx]));
            pages += 1;
          }
          // no hover: one look for every focus and both purses
          expect(seen.size, `${res.label} ${item.id} ${label}`).toBe(1);
        }
      }
      // THE GRID'S TILES: every tile owned, each hovered in turn and none
      for (const category of config.shop.categories) {
        const base: HouseCardState = { ...createHouseCardState(config), open: true, category: category as HouseCardState["category"], view: "grid" };
        const layout = getHouseCardLayout(base, config);
        const owned: Partial<Record<string, number>> = {};
        layout.tiles.forEach((t, i) => { owned[t.id] = i % 2 === 0 ? 1 : 2; });
        const looks = new Set<string>();
        for (const hovered of [null, ...layout.tiles.map((t) => t.id)]) {
          const state: HouseCardState = { ...base, hoveredItemId: hovered as HouseCardState["hoveredItemId"] };
          const { cap, inks, strokes } = draw(res, state, 99_999, owned);
          const where = `${res.label} ${category} hovered ${hovered}`;
          const badges = cap.rects.filter((r) => r.kind === "roundRect" && !r.isLocalTransformed && r.fillStyle === OWNED_LOOK.fill);
          expect(badges, where).toHaveLength(layout.tiles.length);
          for (const tile of layout.tiles) {
            const rect = uvBoxToCanvasRect(tile.uv, res.w, res.h);
            const mine = badges.filter((b) => b.x >= rect.x && b.x + b.w <= rect.x + rect.w && b.y >= rect.y && b.y + b.h <= rect.y + rect.h);
            expect(mine, `${where} ${tile.id}`).toHaveLength(1);
            // (the box of the bar's type since Dec 6, 2026, the head of this file: it was 0.046 of the height)
            expect(mine[0].h, `${where} ${tile.id}`).toBe(Math.round(res.w * TILE_PRINT.badgeH));
            if (hovered === null) tiles += 1;
          }
          for (const label of ["OWNED", "OWNED x2"]) for (const ink of inks.get(label) ?? []) expect(ink, `${where} ${label}`).toBe(OWNED_LOOK.ink);
          expect((inks.get("OWNED") ?? []).length + (inks.get("OWNED x2") ?? []).length, where).toBe(layout.tiles.length);
          expect(strokes.filter((k) => k.style === OWNED_LOOK.border), where).toEqual(layout.tiles.map(() => ({ style: OWNED_LOOK.border, width: borderPx })));
          expect(cap.rects.some((r) => r.fillStyle === "#1b4b2c"), where).toBe(false);
          looks.add(JSON.stringify(badges.map((b) => [b.x, b.y, b.w, b.h])));
        }
        expect(looks.size, `${res.label} ${category}`).toBe(1);
      }
    }
    expect(pages).toBe(2 * 18 * 2 * 4);
    expect(tiles).toBe(2 * 18);
  });

  it("the drawer reads the plate from the world alone: ORDERED while world.shop.orders or world.shop.serve holds the thing, TABLE'S FULL while world.shop.full holds it, BUY otherwise; one redraw for each change and none between", () => {
    let cap!: CanvasAuditCapture;
    const drawer = buildShopScene(makeStage("film"), makeCtx(), { createCanvas: (w, h) => { cap = makeAuditCanvas(w, h); return cap.canvas; } });
    const world = makeWorldWithHouseCard(null);
    const state: HouseCardState = { ...createHouseCardState(config), open: true, category: "Fun and games", view: "detail", selectedItemId: "camera", detailFocus: "buy" };
    const frame = makeFrame();
    const plateSays = (): string[] => {
      cap.texts.length = 0;
      drawer.draw(world, frame, state, 500);
      return cap.texts.filter((t) => ["BUY", "TABLE'S FULL", "NO MONEY"].includes(t.text) || t.text.startsWith("ORDERED")).map((t) => t.text);
    };
    expect(plateSays()).toEqual(["BUY"]);
    expect(plateSays(), "nothing changed: no redraw").toEqual([]);
    world.shop.orders = [{ uid: "bought.9", item: "camera", tick: 10 }];
    expect(plateSays()).toEqual(["ORDERED"]);
    expect(plateSays(), "nothing changed: no redraw").toEqual([]);
    world.shop.orders = [{ uid: "bought.9", item: "camera", tick: 10 }, { uid: "bought.10", item: "camera", tick: 40 }, { uid: "bought.11", item: "flare", tick: 50 }];
    expect(plateSays()).toEqual(["ORDERED x2"]);
    world.shop.orders = [{ uid: "bought.10", item: "camera", tick: 40 }, { uid: "bought.11", item: "flare", tick: 50 }];
    world.shop.serve = { uid: "bought.9", item: "camera", phase: "reaching_under", since: 60 };
    expect(plateSays(), "one waits and one is under way: still two").toEqual([]);
    world.shop.orders = [{ uid: "bought.11", item: "flare", tick: 50 }];
    expect(plateSays()).toEqual(["ORDERED"]);
    world.shop.serve = null;
    expect(plateSays()).toEqual(["BUY"]);
    world.shop.full = [{ item: "camera", tick: 70 }];
    expect(plateSays()).toEqual(["TABLE'S FULL"]);
    world.shop.orders = [{ uid: "bought.11", item: "flare", tick: 50 }, { uid: "bought.12", item: "camera", tick: 90 }];
    expect(plateSays(), "the world still holds the dropped order: TABLE'S FULL says no count, so one more in the queue is no redraw").toEqual([]);
    world.shop.full = [];
    expect(plateSays()).toEqual(["ORDERED"]);
    // another thing's order or drop does not change this page
    world.shop.full = [{ item: "flare", tick: 95 }];
    expect(plateSays()).toEqual([]);
    // NO MONEY while world.shop.short holds the thing (B1537, 3); another thing's does not change this page
    world.shop.short = [{ item: "flare", tick: 96 }];
    expect(plateSays()).toEqual([]);
    world.shop.short = [{ item: "flare", tick: 96 }, { item: "camera", tick: 97 }];
    expect(plateSays()).toEqual(["NO MONEY"]);
    expect(plateSays(), "nothing changed: no redraw").toEqual([]);
    world.shop.short = [];
    expect(plateSays()).toEqual(["ORDERED"]);
    drawer.dispose();
  });

  it("maps every hitbox center across all 3 tabs, all 18 Grid tiles, and all 18 Detail views back to the exact same action via Three.js Raycaster UV hit-testing", () => {
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), { createCanvas: () => null });
    const frame = makeFrame();

    const poses: readonly { label: string; heldBy: "left" | "right" | null; open: boolean }[] = [
      { label: "felt-closed", heldBy: null, open: false },
      { label: "felt-open", heldBy: null, open: true },
      { label: "held-left", heldBy: "left", open: true },
      { label: "held-right", heldBy: "right", open: true },
    ];

    for (const pose of poses) {
      const world = makeWorldWithHouseCard(pose.heldBy);

      // All 3 tabs + all 18 tiles in Grid View
      for (const category of SHOP_CATEGORIES) {
        const state: HouseCardState = {
          ...createHouseCardState(config),
          open: pose.open,
          category,
          view: "grid",
          selectedItemId: null,
        };
        drawer.draw(world, frame, state, 99_999);
        const layout = getHouseCardLayout(state, config);

        for (const region of layout.regions) {
          const u = (region.uv[0] + region.uv[2]) / 2;
          const v = (region.uv[1] + region.uv[3]) / 2;

          const directHit = hitTestHouseCardUv(u, v, state, config);
          const rayHit = raycastHouseCard(
            makeFrontFaceRaycaster(drawer.cardMesh, u, v),
            drawer.cardMesh,
            state,
            config,
          );

          expect(rayHit.hitMesh, `${pose.label} ${category} ${region.press}`).toBe(true);
          expect(rayHit.kind).toBe(region.kind);
          expect(rayHit.id).toBe(region.id);
          expect(rayHit.press).toBe(region.press);
          expect(rayHit.kind).toBe(directHit.kind);
          expect(rayHit.press).toBe(directHit.press);
          expect(rayHit.hitUv?.[0]).toBeCloseTo(u, 4);
          expect(rayHit.hitUv?.[1]).toBeCloseTo(v, 4);
        }
      }

      // All 18 items in Detail View (BUY + BACK)
      for (const item of SHOP_ITEMS) {
        const state: HouseCardState = {
          ...createHouseCardState(config),
          open: pose.open,
          category: item.category,
          view: "detail",
          selectedItemId: item.id,
        };
        drawer.draw(world, frame, state, 0);
        const layout = getHouseCardLayout(state, config);

        for (const btn of [layout.buy!, layout.back!]) {
          const u = (btn.uv[0] + btn.uv[2]) / 2;
          const v = (btn.uv[1] + btn.uv[3]) / 2;

          const directHit = hitTestHouseCardUv(u, v, state, config);
          const rayHit = drawer.hitTestRay(makeFrontFaceRaycaster(drawer.cardMesh, u, v), state);

          expect(rayHit.hitMesh, `${pose.label} detail:${item.id} ${btn.press}`).toBe(true);
          expect(rayHit.kind).toBe(btn.kind);
          expect(rayHit.press).toBe(btn.press);
          expect(rayHit.kind).toBe(directHit.kind);
          expect(rayHit.press).toBe(directHit.press);
          expect(rayHit.hitUv?.[0]).toBeCloseTo(u, 4);
          expect(rayHit.hitUv?.[1]).toBeCloseTo(v, 4);
        }
      }
    }

    drawer.dispose();
  });
});
