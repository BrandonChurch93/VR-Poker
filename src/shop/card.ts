// Single shared layout & UV hit-region descriptor for the 3D house card.
// Both the 2D canvas renderer (src/shop/draw3d.ts) and 3D UV raycast hit-tester read the exact
// same normalized [u0, v0, u1, v1] boxes so drawn buttons and clickable hit regions have zero drift.
//
// UV convention matches THREE.BoxGeometry +Y face with THREE.CanvasTexture (flipY = true):
//   u in [0, 1]: left (0) -> right (1)   (canvas x = u * width)
//   v in [0, 1]: bottom (0) -> top (1)   (canvas y = (1 - v) * height)
import { config, type ShowcaseConfig } from "../core/config";
import { itemsInCategory, type ShopCategory, type ShopItemId } from "./catalog";
import type { HouseCardState } from "./menu";

/** Normalized UV rectangle [u0, v0, u1, v1] with 0 <= u0 < u1 <= 1 and 0 <= v0 < v1 <= 1. */
export type UvBox = readonly [u0: number, v0: number, u1: number, v1: number];

export interface CanvasRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export type HouseCardHitKind = "tab" | "tile" | "buy" | "back" | "none";

export interface HouseCardHitRegion {
  readonly kind: Exclude<HouseCardHitKind, "none">;
  readonly id?: ShopCategory | ShopItemId;
  readonly press: string;
  readonly uv: UvBox;
}

export interface HouseCardTabRegion extends HouseCardHitRegion {
  readonly kind: "tab";
  readonly id: ShopCategory;
}

export interface HouseCardTileRegion extends HouseCardHitRegion {
  readonly kind: "tile";
  readonly id: ShopItemId;
  readonly col: number;
  readonly row: number;
}

export interface HouseCardButtonRegion extends HouseCardHitRegion {
  readonly kind: "buy" | "back";
}

export interface HouseCardLayout {
  readonly view: "grid" | "detail";
  readonly cols: number;
  readonly rows: number;
  readonly tabs: readonly HouseCardTabRegion[];
  readonly tiles: readonly HouseCardTileRegion[];
  readonly buy: (HouseCardButtonRegion & { readonly kind: "buy" }) | null;
  readonly back: (HouseCardButtonRegion & { readonly kind: "back" }) | null;
  readonly regions: readonly HouseCardHitRegion[];
}

export interface HouseCardHitResult {
  readonly kind: HouseCardHitKind;
  readonly id?: string;
  readonly press?: string;
  readonly uv?: UvBox;
}

/** Normalized layout constants shared by the 2D canvas renderer and 3D UV hit-tester. */
export const HOUSE_CARD_LAYOUT = {
  tabPadX: 0.055,
  tabGap: 0.02,
  tabY: 0.068,
  tabH: 0.115,
  gridX: 0.055,
  gridY: 0.22,
  gridH: 0.72,
  gridGapX3: 0.022,
  gridGapX4: 0.016,
  gridGapY: 0.032,
  gridRows: 2,
  detailRightX: 0.46,
  detailRightW: 0.48,
  detailBtnH: 0.17,
  detailBuyY: 0.50,
  detailBackY: 0.72,
} as const;

/** Converts a normalized top-left canvas rect (nx, ny, nw, nh) to a Three.js UV box [u0, v0, u1, v1]. */
export const canvasNormRectToUvBox = (
  nx: number,
  ny: number,
  nw: number,
  nh: number,
): UvBox => [nx, 1 - (ny + nh), nx + nw, 1 - ny];

/** Converts a normalized UV box [u0, v0, u1, v1] to 2D canvas pixel coordinates (x, y, w, h). */
export const uvBoxToCanvasRect = (
  box: UvBox,
  canvasWidth: number,
  canvasHeight: number,
): CanvasRect => ({
  x: box[0] * canvasWidth,
  y: (1 - box[3]) * canvasHeight,
  w: (box[2] - box[0]) * canvasWidth,
  h: (box[3] - box[1]) * canvasHeight,
});

/** Computes the exact normalized UV layout & interactive hit regions for the current HouseCardState. */
export const getHouseCardLayout = (
  state: Readonly<HouseCardState>,
  c: ShowcaseConfig = config,
): HouseCardLayout => {
  const L = HOUSE_CARD_LAYOUT;

  if (state.view === "detail" && state.selectedItemId) {
    const buy: HouseCardButtonRegion & { readonly kind: "buy" } = {
      kind: "buy",
      press: "shop.buy",
      uv: canvasNormRectToUvBox(L.detailRightX, L.detailBuyY, L.detailRightW, L.detailBtnH),
    };
    const back: HouseCardButtonRegion & { readonly kind: "back" } = {
      kind: "back",
      press: "shop.back",
      uv: canvasNormRectToUvBox(L.detailRightX, L.detailBackY, L.detailRightW, L.detailBtnH),
    };
    return {
      view: "detail",
      cols: 0,
      rows: 0,
      tabs: [],
      tiles: [],
      buy,
      back,
      regions: [buy, back],
    };
  }

  const cats = c.shop.categories as readonly ShopCategory[];
  const tabW = (1 - L.tabPadX * 2 - L.tabGap * (cats.length - 1)) / cats.length;
  const tabs: HouseCardTabRegion[] = cats.map((cat, idx) => {
    const tx = L.tabPadX + idx * (tabW + L.tabGap);
    return {
      kind: "tab",
      id: cat,
      press: `shop.category:${cat}`,
      uv: canvasNormRectToUvBox(tx, L.tabY, tabW, L.tabH),
    };
  });

  const items = itemsInCategory(state.category, c);
  const cols = items.length > 6 ? 4 : 3;
  const rows = L.gridRows;
  const gridW = 1 - L.gridX * 2;
  const gapX = cols === 4 ? L.gridGapX4 : L.gridGapX3;
  const gapY = L.gridGapY;
  const cellW = (gridW - gapX * (cols - 1)) / cols;
  const cellH = (L.gridH - gapY * (rows - 1)) / rows;

  const tiles: HouseCardTileRegion[] = items.slice(0, cols * rows).map((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const nx = L.gridX + col * (cellW + gapX);
    const ny = L.gridY + row * (cellH + gapY);
    return {
      kind: "tile",
      id: item.id,
      col,
      row,
      press: `shop.tile:${item.id}`,
      uv: canvasNormRectToUvBox(nx, ny, cellW, cellH),
    };
  });

  return {
    view: "grid",
    cols,
    rows,
    tabs,
    tiles,
    buy: null,
    back: null,
    regions: [...tabs, ...tiles],
  };
};

/**
 * Hit-tests a normalized Three.js UV point `(u, v)` on the house card's printed top face
 * against the active view's tabs, item tiles, or Detail View BUY/BACK buttons.
 */
export const hitTestHouseCardUv = (
  u: number,
  v: number,
  state: Readonly<HouseCardState>,
  c: ShowcaseConfig = config,
): HouseCardHitResult => {
  if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 1 || v < 0 || v > 1) {
    return { kind: "none" };
  }
  const layout = getHouseCardLayout(state, c);
  for (const region of layout.regions) {
    const [u0, v0, u1, v1] = region.uv;
    if (u >= u0 && u <= u1 && v >= v0 && v <= v1) {
      return region.id !== undefined
        ? { kind: region.kind, id: region.id, press: region.press, uv: region.uv }
        : { kind: region.kind, press: region.press, uv: region.uv };
    }
  }
  return { kind: "none" };
};

/** Converts a hit-test result into the corresponding `shop.hover:*` press name for shopSystem. */
export const hoverPressFromHit = (hit: HouseCardHitResult): string =>
  hit.kind === "tile" && hit.id ? `shop.hover:${hit.id}` : "shop.hover:none";

/**
 * Updates `state.hoveredItemId` from a hit-test result: sets the hovered tile's ShopItemId when
 * over a grid tile, and clears `hoveredItemId` to `undefined` when leaving tiles.
 */
export const applyHouseCardHoverHit = (
  state: HouseCardState,
  hit: HouseCardHitResult,
): ShopItemId | undefined => {
  const next = hit.kind === "tile" && hit.id ? (hit.id as ShopItemId) : undefined;
  state.hoveredItemId = next;
  return next;
};

/**
 * Updates `state.hoveredItemId` directly from a pointer UV `(u, v)` (or `null` when pointer
 * leaves the card face) and returns the underlying hit-test result.
 */
export const updateHouseCardHoverFromUv = (
  state: HouseCardState,
  u: number | null,
  v: number | null,
  c: ShowcaseConfig = config,
): HouseCardHitResult => {
  if (u === null || v === null) {
    state.hoveredItemId = undefined;
    return { kind: "none" };
  }
  const hit = hitTestHouseCardUv(u, v, state, c);
  applyHouseCardHoverHit(state, hit);
  return hit;
};
