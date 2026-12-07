// Single shared layout & UV hit-region descriptor for the 3D house card.
// Both the 2D canvas renderer (src/shop/draw3d.ts) and 3D UV raycast hit-tester read the exact
// same normalized [u0, v0, u1, v1] boxes so drawn buttons and clickable hit regions have zero drift.
//
// UV convention matches THREE.BoxGeometry +Y face with THREE.CanvasTexture (flipY = true):
//   u in [0, 1]: left (0) -> right (1)   (canvas x = u * width)
//   v in [0, 1]: bottom (0) -> top (1)   (canvas y = (1 - v) * height)
import { config, type ShowcaseConfig } from "../core/config";
import {
  itemsInCategory,
  SHOP_ITEM_BY_ID,
  type ShopCategory,
  type ShopItem,
  type ShopItemId,
} from "./catalog";
import type { HouseCardDetailFocus, HouseCardState } from "./menu";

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
  gridY: 0.205,
  gridH: 0.515,
  gridGapX3: 0.022,
  gridGapX4: 0.016,
  gridGapY: 0.026,
  gridRows: 2,
  /**
   * The band at the card's lower edge that carries no tile, as a part of the card's height (the lead's B1260, 2):
   * the fingers of the hand that holds the card come up over its lower edge and lie on the face. Measured on the
   * take `shop.card.in-hand`, from the eyes, the skin reaches 0.257 to 0.263 of the height (32 to 33 mm of 125)
   * between 0.56 and 0.80 of the width with the left hand; the right hand is its mirror, so the band is the whole
   * width. The grid ends where the band begins: gridY + gridH = 1 - heldFingersBand.
   */
  heldFingersBand: 0.28,
  /**
   * What is printed in that band (the lead's B1315, 6), and nothing else is: no word, no plate, no price.
   * One rule in the border's ink closes the grid, a row's gap under the tiles (of the card's height); the big view
   * has no grid and no rule. The coffee ring is one stain at one place in both views: its middle (x of the width,
   * y of the height) and its radius (of the width), under the rule, right of the big view's picture frame, whole
   * on the card. It lies over the border's two lines at the lower edge; the band is 0.28 of the height and the
   * ring that stood under the tiles (radius 0.11 of the width) does not fit in it.
   */
  bandRuleY: 0.746,
  bandRingX: 0.8,
  bandRingY: 0.875,
  bandRingR: 0.072,
  detailRightX: 0.46,
  detailRightW: 0.48,
  // The thing's big view: BUY over BACK, both above the band the holding hand's fingers lie in (the lead's
  // B1282, 2). They were 0.17 high at 0.50 and 0.72, and BACK then lay under the fingers (25% of its box).
  detailBtnH: 0.135,
  detailBuyY: 0.43,
  detailBackY: 0.585,
} as const;

/**
 * House card palette tokens calibrated for Join 37's overhead lamp + G3 [1.13, 0.93, 0.93] + ACES:
 * keeps red channel < 245 even when the card lies flat (N.L = 1.0) directly under the lamp.
 */
export const CARD_PALETTE = {
  cardBg: "#c4b28d",
  tileBg: "#c2b08b",
  tileBorder: "#8c7654",
  crimson: "#841715",
  crimsonDark: "#62100e",
  activeTabBg: "#6c100e",
  activeTabAccent: "#d8a848",
  inactiveTabBg: "#b9a580",
  hoverTileBg: "#cfbc94",
  hoverInnerRing: "#e4d8be",
  unaffordableBg: "#a18c6b",
  unaffordableHoverBg: "#ad9876",
  shortBadgeBg: "#5f110f",
  /** The OWNED badge's ground: the ORDERED plate's (the lead's B980, 2a). Its border and ink are OWNED_LOOK's in draw3d.ts. */
  ownedBadgeBg: "#1e1712",
  ink: "#0d0805",
  inkMuted: "#3e2e20",
  penBlue: "#041038",
  struckFill: "#a59070",
  struckBorder: "#705a3e",
  struckText: "#3a2c1d",
  backFill: "#bca985",
  creamText: "#e4d8be",
  coffeeRing: "rgba(116, 76, 38, 0.16)",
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

  const hasValidSelectedItem =
    state.view === "detail" &&
    state.selectedItemId !== null &&
    (c.shop.items as readonly ShopItem[]).some((it) => it.id === state.selectedItemId);

  if (hasValidSelectedItem) {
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
 * The hit regions of the card the hit test was last asked about, kept from one hit test to the next. The shop's
 * touch asks on every tick for each fingertip over the face, and the card is nearly always the one it asked about
 * the tick before; the card was laid out anew for every point (15.05 MB of `getHouseCardLayout` and 3.55 MB of its
 * tabs and tiles over a night of 7,200 ticks, MEASURED by HeapProfiler sampling on the scratch merge c832752d).
 *
 * The regions are kept by everything `getHouseCardLayout` reads, by value and not by which list it is: the card's
 * view, category and selected thing; every thing's name and category, and how many; every tab's name, and how
 * many. All of it is read again at every hit test, so a card or a config changed in place is laid out again
 * (tests/shop.hit-alloc.test.ts drops each of the five in a copy and sees the old answer come back). What is not
 * in the key: HOUSE_CARD_LAYOUT's own numbers, which nothing writes after the file is loaded. The boxes of the
 * kept regions are frozen: an answer gives out the region's own box. `getHouseCardLayout` itself is as it was:
 * whoever asks it gets a new layout.
 *
 * The answers are kept with the regions, one for each, made when the card is laid out and frozen: a hit test of
 * the card asked about before makes nothing (it made its answer anew, 1 object, where a fingertip was over a
 * region). A kept answer is never written again: a card laid out anew gets new answers, and one given out before
 * stands as it was given. Whoever is handed an answer reads it and cannot write to it.
 */
let hitKept: {
  view: unknown;
  category: unknown;
  selectedItemId: unknown;
  thingIds: unknown[];
  thingCategories: unknown[];
  tabs: unknown[];
  regions: readonly HouseCardHitRegion[];
  answers: readonly HouseCardHitResult[];
} | null = null;
/** The answer where there is nothing: off the face, or between the regions. One, and it cannot be written to. */
const NOTHING_HIT: HouseCardHitResult = Object.freeze({ kind: "none" });
const answerOf = (region: HouseCardHitRegion): HouseCardHitResult =>
  Object.freeze(
    region.id !== undefined
      ? { kind: region.kind, id: region.id, press: region.press, uv: region.uv }
      : { kind: region.kind, press: region.press, uv: region.uv },
  );
const sameThings = (k: { thingIds: unknown[]; thingCategories: unknown[] }, items: readonly ShopItem[]): boolean => {
  if (k.thingIds.length !== items.length) return false;
  for (let i = 0; i < items.length; i++) if (k.thingIds[i] !== items[i].id || k.thingCategories[i] !== items[i].category) return false;
  return true;
};
const sameTabs = (k: { tabs: unknown[] }, categories: readonly ShopCategory[]): boolean => {
  if (k.tabs.length !== categories.length) return false;
  for (let i = 0; i < categories.length; i++) if (k.tabs[i] !== categories[i]) return false;
  return true;
};
const hitKeptOf = (state: Readonly<HouseCardState>, c: ShowcaseConfig): NonNullable<typeof hitKept> => {
  const items = c.shop.items as readonly ShopItem[];
  const categories = c.shop.categories as readonly ShopCategory[];
  const k = hitKept;
  if (k !== null && k.view === state.view && k.category === state.category && k.selectedItemId === state.selectedItemId && sameThings(k, items) && sameTabs(k, categories)) {
    return k;
  }
  const regions = getHouseCardLayout(state, c).regions;
  for (const region of regions) Object.freeze(region.uv);
  return (hitKept = {
    view: state.view,
    category: state.category,
    selectedItemId: state.selectedItemId,
    thingIds: items.map((it) => it.id),
    thingCategories: items.map((it) => it.category),
    tabs: categories.slice(),
    regions,
    answers: regions.map(answerOf),
  });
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
    return NOTHING_HIT;
  }
  const kept = hitKeptOf(state, c);
  const regions = kept.regions;
  for (let i = 0; i < regions.length; i++) {
    const box = regions[i].uv;
    if (u >= box[0] && u <= box[2] && v >= box[1] && v <= box[3]) return kept.answers[i];
  }
  return NOTHING_HIT;
};

/** Converts a hit-test result into the corresponding `shop.hover:*` press name for shopSystem. */
export const hoverPressFromHit = (hit: HouseCardHitResult): string =>
  hit.kind === "tile" && hit.id ? `shop.hover:${hit.id}` : "shop.hover:none";

/**
 * Updates `state.hoveredItemId` (Grid View) or `state.detailFocus` (Detail View) from a hit-test
 * result so pointer hover hands off cleanly to keyboard / VR-controller focus navigation.
 */
export const applyHouseCardHoverHit = (
  state: HouseCardState,
  hit: HouseCardHitResult,
): ShopItemId | undefined => {
  if (!state.open) {
    state.hoveredItemId = undefined;
    state.detailFocus = null;
    return undefined;
  }
  if (state.view === "detail") {
    state.hoveredItemId = undefined;
    if (hit.kind === "buy" || hit.kind === "back") {
      state.detailFocus = hit.kind;
    }
    return undefined;
  }
  const next =
    hit.kind === "tile" && typeof hit.id === "string" && SHOP_ITEM_BY_ID.has(hit.id as ShopItemId)
      ? (hit.id as ShopItemId)
      : undefined;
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
    if (!state.open) state.detailFocus = null;
    return { kind: "none" };
  }
  const hit = hitTestHouseCardUv(u, v, state, c);
  applyHouseCardHoverHit(state, hit);
  return hit;
};

export type HouseCardNavDirection =
  | "left"
  | "right"
  | "up"
  | "down"
  | "nextTab"
  | "prevTab"
  | "confirm"
  | "back";

export const HOUSE_CARD_NAV_DIRECTIONS: readonly HouseCardNavDirection[] = [
  "left",
  "right",
  "up",
  "down",
  "nextTab",
  "prevTab",
  "confirm",
  "back",
] as const;

export interface HouseCardNavResult {
  readonly changed: boolean;
  readonly press?: string;
  readonly focusedItemId: ShopItemId | null;
  readonly detailFocus: HouseCardDetailFocus | null;
  readonly category: ShopCategory;
  readonly view: "grid" | "detail";
  readonly open: boolean;
}

/**
 * Deterministic keyboard / VR-controller (thumbstick / d-pad) focus navigation for the house card.
 * Shares the exact `getHouseCardLayout` grid geometry (3x2 on Tabs 1–2, 4x2 on Tab 3),
 * `hoveredItemId` highlight ring, and Detail View `BUY`/`BACK` controls with 3D raycast pointer input.
 *
 * - `"left"` / `"right"`: wraps horizontally across occupied tiles in the current row (Grid View).
 * - `"up"` / `"down"`: wraps vertically across occupied rows, clamping column to the last occupied
 *   tile in the destination row (e.g. Tab 2's 5-item 3x2 and Tab 3's 7-item 4x2 grids), or cycles
 *   Detail View `BUY` <-> `BACK`.
 * - `"nextTab"` / `"prevTab"`: cycles category tabs, returns to Grid View, and focuses the new tab's
 *   first tile cleanly in one atomic transition (at most 1 canvas redraw).
 * - `"confirm"`: opens the card if closed, opens Detail View (`detailFocus = "buy"`) from Grid View,
 *   or activates the focused `BUY` (`shop.buy`) / `BACK` (`shop.back`) button in Detail View.
 * - `"back"`: returns from Detail View to Grid View (restoring tile focus), or closes the card and
 *   clears `hoveredItemId` / `detailFocus` from Grid View.
 */
export const navigateHouseCard = (
  state: HouseCardState,
  dir: HouseCardNavDirection,
  c: ShowcaseConfig = config,
): HouseCardNavResult => {
  if (!(HOUSE_CARD_NAV_DIRECTIONS as readonly string[]).includes(dir)) {
    return {
      changed: false,
      focusedItemId: state.hoveredItemId ?? null,
      detailFocus: state.detailFocus ?? null,
      category: state.category,
      view: state.view,
      open: state.open,
    };
  }
  if (dir === "nextTab" || dir === "prevTab") {
    const cats = c.shop.categories as readonly ShopCategory[];
    if (cats.length === 0) {
      return {
        changed: false,
        focusedItemId: state.hoveredItemId ?? null,
        detailFocus: state.detailFocus ?? null,
        category: state.category,
        view: state.view,
        open: state.open,
      };
    }
    const curIdx = Math.max(0, cats.indexOf(state.category));
    const delta = dir === "nextTab" ? 1 : -1;
    const nextCat = cats[(curIdx + delta + cats.length) % cats.length];
    const nextItems = itemsInCategory(nextCat, c);
    const nextHovered = nextItems[0]?.id ?? null;
    const changed =
      !state.open ||
      state.category !== nextCat ||
      state.view !== "grid" ||
      state.selectedItemId !== null ||
      (state.hoveredItemId ?? null) !== nextHovered ||
      (state.detailFocus ?? null) !== null;
    state.open = true;
    state.category = nextCat;
    state.view = "grid";
    state.selectedItemId = null;
    state.hoveredItemId = nextHovered;
    state.detailFocus = null;
    return {
      changed,
      press: `shop.category:${nextCat}`,
      focusedItemId: nextHovered,
      detailFocus: null,
      category: nextCat,
      view: "grid",
      open: true,
    };
  }

  if (dir === "back") {
    if (!state.open) {
      state.hoveredItemId = null;
      state.detailFocus = null;
      return {
        changed: false,
        focusedItemId: null,
        detailFocus: null,
        category: state.category,
        view: state.view,
        open: false,
      };
    }
    if (state.view === "detail") {
      const prevSelected = state.selectedItemId;
      const catItems = itemsInCategory(state.category, c);
      const restoredHover =
        prevSelected && catItems.some((it) => it.id === prevSelected)
          ? prevSelected
          : (catItems[0]?.id ?? null);
      state.view = "grid";
      state.selectedItemId = null;
      state.hoveredItemId = restoredHover;
      state.detailFocus = null;
      return {
        changed: true,
        press: "shop.back",
        focusedItemId: restoredHover,
        detailFocus: null,
        category: state.category,
        view: "grid",
        open: state.open,
      };
    }
    state.open = false;
    state.selectedItemId = null;
    state.hoveredItemId = null;
    state.detailFocus = null;
    return {
      changed: true,
      press: "shop.card.put",
      focusedItemId: null,
      detailFocus: null,
      category: state.category,
      view: "grid",
      open: false,
    };
  }

  if (dir === "confirm") {
    if (!state.open) {
      const items = itemsInCategory(state.category, c);
      const firstId = items[0]?.id ?? null;
      state.open = true;
      state.view = "grid";
      state.selectedItemId = null;
      state.hoveredItemId = firstId;
      state.detailFocus = null;
      return {
        changed: true,
        press: "shop.card.pick",
        focusedItemId: firstId,
        detailFocus: null,
        category: state.category,
        view: "grid",
        open: true,
      };
    }
    if (state.view === "detail" && state.selectedItemId) {
      const focus: HouseCardDetailFocus = state.detailFocus ?? "buy";
      if (focus === "back") {
        const prevSelected = state.selectedItemId;
        const catItems = itemsInCategory(state.category, c);
        const restoredHover =
          prevSelected && catItems.some((it) => it.id === prevSelected)
            ? prevSelected
            : (catItems[0]?.id ?? null);
        state.view = "grid";
        state.selectedItemId = null;
        state.hoveredItemId = restoredHover;
        state.detailFocus = null;
        return {
          changed: true,
          press: "shop.back",
          focusedItemId: restoredHover,
          detailFocus: null,
          category: state.category,
          view: "grid",
          open: state.open,
        };
      }
      state.detailFocus = "buy";
      return {
        changed: true,
        press: "shop.buy",
        focusedItemId: null,
        detailFocus: "buy",
        category: state.category,
        view: "detail",
        open: state.open,
      };
    }
    const layout = getHouseCardLayout(state, c);
    const targetId =
      state.hoveredItemId && layout.tiles.some((t) => t.id === state.hoveredItemId)
        ? state.hoveredItemId
        : (layout.tiles[0]?.id ?? null);
    if (!targetId) {
      return {
        changed: false,
        focusedItemId: null,
        detailFocus: null,
        category: state.category,
        view: "grid",
        open: state.open,
      };
    }
    state.view = "detail";
    state.selectedItemId = targetId;
    state.hoveredItemId = null;
    state.detailFocus = "buy";
    return {
      changed: true,
      press: `shop.tile:${targetId}`,
      focusedItemId: null,
      detailFocus: "buy",
      category: state.category,
      view: "detail",
      open: state.open,
    };
  }

  // Directional navigation: "left" | "right" | "up" | "down"
  if (!state.open) {
    return {
      changed: false,
      focusedItemId: null,
      detailFocus: null,
      category: state.category,
      view: state.view,
      open: false,
    };
  }
  if (state.view === "detail" && state.selectedItemId) {
    if (dir === "left" || dir === "right") {
      return {
        changed: false,
        focusedItemId: null,
        detailFocus: state.detailFocus ?? null,
        category: state.category,
        view: "detail",
        open: state.open,
      };
    }
    const cur = state.detailFocus ?? null;
    const next: HouseCardDetailFocus =
      cur === null ? (dir === "down" ? "back" : "buy") : cur === "buy" ? "back" : "buy";
    const changed = next !== cur;
    state.detailFocus = next;
    return {
      changed,
      press: `shop.detailFocus:${next}`,
      focusedItemId: null,
      detailFocus: next,
      category: state.category,
      view: "detail",
      open: state.open,
    };
  }

  const layout = getHouseCardLayout(state, c);
  if (layout.tiles.length === 0) {
    return {
      changed: false,
      focusedItemId: null,
      detailFocus: null,
      category: state.category,
      view: "grid",
      open: state.open,
    };
  }

  const curTile = state.hoveredItemId
    ? (layout.tiles.find((t) => t.id === state.hoveredItemId) ?? null)
    : null;

  let nextTile: HouseCardTileRegion;
  if (!curTile) {
    nextTile = layout.tiles[0];
  } else if (dir === "left" || dir === "right") {
    const rowTiles = layout.tiles
      .filter((t) => t.row === curTile.row)
      .sort((a, b) => a.col - b.col);
    const idxInRow = rowTiles.findIndex((t) => t.id === curTile.id);
    const delta = dir === "right" ? 1 : -1;
    nextTile = rowTiles[(idxInRow + delta + rowTiles.length) % rowTiles.length];
  } else {
    const occupiedRows = Array.from(new Set(layout.tiles.map((t) => t.row))).sort((a, b) => a - b);
    const rowIdx = occupiedRows.indexOf(curTile.row);
    const delta = dir === "down" ? 1 : -1;
    const targetRow = occupiedRows[(rowIdx + delta + occupiedRows.length) % occupiedRows.length];
    const targetRowTiles = layout.tiles
      .filter((t) => t.row === targetRow)
      .sort((a, b) => a.col - b.col);
    nextTile =
      targetRowTiles.find((t) => t.col === curTile.col) ??
      targetRowTiles[targetRowTiles.length - 1];
  }

  const changed = state.hoveredItemId !== nextTile.id;
  state.hoveredItemId = nextTile.id;
  state.detailFocus = null;
  return {
    changed,
    press: `shop.hover:${nextTile.id}`,
    focusedItemId: nextTile.id,
    detailFocus: null,
    category: state.category,
    view: "grid",
    open: state.open,
  };
};

/** Raw per-tick VR controller / keyboard input snapshot for edge-triggered house-card navigation. */
export interface HouseCardRawInput {
  readonly confirm?: boolean;
  readonly back?: boolean;
  readonly left?: boolean;
  readonly right?: boolean;
  readonly up?: boolean;
  readonly down?: boolean;
  readonly nextTab?: boolean;
  readonly prevTab?: boolean;
  /** Analog VR controller trigger in [0, 1] (Schmitt-trigger: press >= 0.75, release <= 0.35). */
  readonly trigger?: number;
  /** Analog VR thumbstick X in [-1, 1] (-1 left, +1 right; press >= 0.55, release <= 0.25). */
  readonly stickX?: number;
  /** Analog VR thumbstick Y in [-1, 1] (+1 up, -1 down; press >= 0.55, release <= 0.25). */
  readonly stickY?: number;
}

export interface HouseCardInputLatch {
  readonly held: Record<HouseCardNavDirection, boolean>;
  triggerLatched: boolean;
  stickXLatched: -1 | 0 | 1;
  stickYLatched: -1 | 0 | 1;
  lastCardOpen: boolean | null;
}

const TRIGGER_PRESS_THRESHOLD = 0.75;
const TRIGGER_RELEASE_THRESHOLD = 0.35;
const STICK_PRESS_THRESHOLD = 0.55;
const STICK_RELEASE_THRESHOLD = 0.25;

export const createHouseCardInputLatch = (): HouseCardInputLatch => ({
  held: {
    left: false,
    right: false,
    up: false,
    down: false,
    nextTab: false,
    prevTab: false,
    confirm: false,
    back: false,
  },
  triggerLatched: false,
  stickXLatched: 0,
  stickYLatched: 0,
  lastCardOpen: null,
});

export const resetHouseCardInputLatch = (latch: HouseCardInputLatch): void => {
  for (const dir of HOUSE_CARD_NAV_DIRECTIONS) {
    latch.held[dir] = false;
  }
  latch.triggerLatched = false;
  latch.stickXLatched = 0;
  latch.stickYLatched = 0;
  latch.lastCardOpen = null;
};

/**
 * Edge-triggered decoder for raw VR controller (trigger + thumbstick + buttons) and keyboard
 * inputs. Emits each `HouseCardNavDirection` strictly on the rising edge (press) and requires
 * physical release before re-arming, preventing double-fires when holding trigger/confirm or
 * directional inputs across ticks or across card open/close transitions.
 */
export const readHouseCardNavDirections = (
  latch: HouseCardInputLatch,
  raw: Readonly<HouseCardRawInput>,
  cardOpen?: boolean,
): HouseCardNavDirection[] => {
  const triggerVal = typeof raw.trigger === "number" && Number.isFinite(raw.trigger) ? raw.trigger : 0;
  if (latch.triggerLatched) {
    if (triggerVal <= TRIGGER_RELEASE_THRESHOLD) latch.triggerLatched = false;
  } else if (triggerVal >= TRIGGER_PRESS_THRESHOLD) {
    latch.triggerLatched = true;
  }

  const sx = typeof raw.stickX === "number" && Number.isFinite(raw.stickX) ? raw.stickX : 0;
  if (latch.stickXLatched === 1) {
    if (sx <= STICK_RELEASE_THRESHOLD) latch.stickXLatched = 0;
  } else if (latch.stickXLatched === -1) {
    if (sx >= -STICK_RELEASE_THRESHOLD) latch.stickXLatched = 0;
  }
  if (latch.stickXLatched === 0) {
    if (sx >= STICK_PRESS_THRESHOLD) latch.stickXLatched = 1;
    else if (sx <= -STICK_PRESS_THRESHOLD) latch.stickXLatched = -1;
  }

  const sy = typeof raw.stickY === "number" && Number.isFinite(raw.stickY) ? raw.stickY : 0;
  if (latch.stickYLatched === 1) {
    if (sy <= STICK_RELEASE_THRESHOLD) latch.stickYLatched = 0;
  } else if (latch.stickYLatched === -1) {
    if (sy >= -STICK_RELEASE_THRESHOLD) latch.stickYLatched = 0;
  }
  if (latch.stickYLatched === 0) {
    if (sy >= STICK_PRESS_THRESHOLD) latch.stickYLatched = 1;
    else if (sy <= -STICK_PRESS_THRESHOLD) latch.stickYLatched = -1;
  }

  const activeNow: Record<HouseCardNavDirection, boolean> = {
    left: Boolean(raw.left) || latch.stickXLatched === -1,
    right: Boolean(raw.right) || latch.stickXLatched === 1,
    up: Boolean(raw.up) || latch.stickYLatched === 1,
    down: Boolean(raw.down) || latch.stickYLatched === -1,
    nextTab: Boolean(raw.nextTab),
    prevTab: Boolean(raw.prevTab),
    confirm: Boolean(raw.confirm) || latch.triggerLatched,
    back: Boolean(raw.back),
  };

  // If the card's open/closed state changed externally while confirm/back was already held,
  // keep it latched so it cannot immediately fire across the transition until released.
  const openChanged =
    cardOpen !== undefined && latch.lastCardOpen !== null && latch.lastCardOpen !== cardOpen;
  if (cardOpen !== undefined) {
    latch.lastCardOpen = cardOpen;
  }

  const emitted: HouseCardNavDirection[] = [];
  for (const dir of HOUSE_CARD_NAV_DIRECTIONS) {
    const now = activeNow[dir];
    const prev = latch.held[dir];
    latch.held[dir] = now;
    if (now && !prev) {
      if (openChanged && (dir === "confirm" || dir === "back")) {
        continue;
      }
      emitted.push(dir);
    }
  }
  return emitted;
};
