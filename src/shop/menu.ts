// House card state machine (kit/13-SHOP.md, section 3).
// Category tabs across the top, square tiles with prices underneath, expanded item view with
// Buy and Back, Buy struck through when non-pot money is below price, and menu.pick / menu.tap hooks.
import { config, type ShowcaseConfig } from "../core/config";
import {
  findShopItem,
  isValidShopCategory,
  itemsInCategory,
  priceInStacks,
  type ShopCategory,
  type ShopItem,
  type ShopItemId,
} from "./catalog";
import { sanitizeSafeDollars } from "./memory";

export type HouseCardView = "grid" | "detail";

export type HouseCardDetailFocus = "buy" | "back";

export interface HouseCardState {
  open: boolean;
  pickedUpTonight: boolean;
  category: ShopCategory;
  view: HouseCardView;
  selectedItemId: ShopItemId | null;
  /** Optional VR pointer / mouse / keyboard-focused item tile in grid view. */
  hoveredItemId?: ShopItemId | null;
  /** Optional keyboard / VR-controller focused button in Detail View ("buy" | "back"). */
  detailFocus?: HouseCardDetailFocus | null;
}

export interface HouseCardTile {
  readonly id: ShopItemId;
  readonly name: string;
  readonly price: number;
  readonly category: ShopCategory;
  readonly affordable: boolean;
}

export interface HouseCardDetailView {
  readonly id: ShopItemId;
  readonly name: string;
  readonly price: number;
  readonly category: ShopCategory;
  readonly canBuy: boolean;
  readonly buyStruckThrough: boolean;
}

export interface HouseCardActionResult {
  readonly sounds: readonly ("menu.pick" | "menu.tap")[];
  readonly events: readonly ("buy.card" | "buy.short")[];
  readonly purchaseRequest?: {
    readonly itemId: ShopItemId;
    readonly priceDollars: number;
    readonly stacksNeeded: number;
  };
  readonly blockedReason?: "not_in_detail_view" | "insufficient_funds";
}

export const createHouseCardState = (c: ShowcaseConfig = config): HouseCardState => ({
  open: false,
  pickedUpTonight: false,
  category: c.shop.categories[0] as ShopCategory,
  view: "grid",
  selectedItemId: null,
  hoveredItemId: null,
  detailFocus: null,
});

export const canAffordItem = (
  itemId: ShopItemId,
  playerNonPotDollars: number,
  c: ShowcaseConfig = config,
): boolean => {
  const item = findShopItem(itemId, c);
  if (!item) return false;
  return sanitizeSafeDollars(playerNonPotDollars) >= item.price;
};

export const getVisibleTiles = (
  state: Readonly<HouseCardState>,
  playerNonPotDollars: number,
  c: ShowcaseConfig = config,
): readonly HouseCardTile[] => {
  const safeDollars = sanitizeSafeDollars(playerNonPotDollars);
  return itemsInCategory(state.category, c).map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    category: item.category,
    affordable: safeDollars >= item.price,
  }));
};

export const getExpandedDetailView = (
  state: Readonly<HouseCardState>,
  playerNonPotDollars: number,
  c: ShowcaseConfig = config,
): HouseCardDetailView | null => {
  if (state.view !== "detail" || !state.selectedItemId) return null;
  const item = (c.shop.items as readonly ShopItem[]).find((it) => it.id === state.selectedItemId);
  if (!item) return null;
  const affordable = sanitizeSafeDollars(playerNonPotDollars) >= item.price;
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    category: item.category,
    canBuy: affordable,
    buyStruckThrough: !affordable,
  };
};

/** Pick up the house card in one hand. Emits menu.pick and raises buy.card the first time tonight. */
export const pickUpHouseCard = (state: HouseCardState): HouseCardActionResult => {
  if (state.open) {
    return {
      sounds: [],
      events: [],
    };
  }
  state.open = true;
  const events: ("buy.card" | "buy.short")[] = [];
  if (!state.pickedUpTonight) {
    state.pickedUpTonight = true;
    events.push("buy.card");
  }
  return {
    sounds: ["menu.pick"],
    events,
  };
};

/** Set the house card back down on the table, clearing any Detail View selection or focus state. */
export const putDownHouseCard = (state: HouseCardState): void => {
  state.open = false;
  state.view = "grid";
  state.selectedItemId = null;
  state.hoveredItemId = null;
  state.detailFocus = null;
};

/** Hover or focus an item tile on the grid (VR pointer / mouse feedback). Pass null/undefined to clear. */
export const hoverItemTile = (
  state: HouseCardState,
  itemId: ShopItemId | null | undefined,
  c: ShowcaseConfig = config,
): void => {
  if (itemId == null) {
    state.hoveredItemId = itemId;
    return;
  }
  if (state.view !== "grid") {
    state.hoveredItemId = null;
    return;
  }
  if (!itemsInCategory(state.category, c).some((it) => it.id === itemId)) {
    return;
  }
  state.hoveredItemId = itemId;
};

/** Tap a category tab across the top of the house card (while held or where it lies). */
export const tapCategoryTab = (
  state: HouseCardState,
  category: ShopCategory,
  c: ShowcaseConfig = config,
): HouseCardActionResult => {
  if (!isValidShopCategory(category, c)) {
    return {
      sounds: [],
      events: [],
    };
  }
  if (
    state.open &&
    state.view === "grid" &&
    state.category === category &&
    state.selectedItemId === null
  ) {
    return {
      sounds: [],
      events: [],
    };
  }
  const events: ("buy.card" | "buy.short")[] = [];
  if (!state.pickedUpTonight) {
    state.pickedUpTonight = true;
    events.push("buy.card");
  }
  state.open = true;
  state.category = category;
  state.view = "grid";
  state.selectedItemId = null;
  state.hoveredItemId = null;
  state.detailFocus = null;
  return {
    sounds: ["menu.tap"],
    events,
  };
};

/** Tap a square item tile to open its expanded detail view (picture, name, price, Buy, Back). */
export const tapItemTile = (
  state: HouseCardState,
  itemId: ShopItemId,
  c: ShowcaseConfig = config,
): HouseCardActionResult => {
  const item = findShopItem(itemId, c);
  if (!item) {
    return {
      sounds: [],
      events: [],
    };
  }
  if (state.open && state.view === "detail" && state.selectedItemId === item.id) {
    return {
      sounds: [],
      events: [],
    };
  }
  const events: ("buy.card" | "buy.short")[] = [];
  if (!state.pickedUpTonight) {
    state.pickedUpTonight = true;
    events.push("buy.card");
  }
  state.open = true;
  state.category = item.category;
  state.view = "detail";
  state.selectedItemId = item.id;
  state.hoveredItemId = null;
  state.detailFocus = null;
  return {
    sounds: ["menu.tap"],
    events,
  };
};

/** Tap Back from the expanded item view to return to the category's tile grid. */
export const tapBackButton = (state: HouseCardState): HouseCardActionResult => {
  if (!state.open || state.view !== "detail") {
    state.view = "grid";
    state.selectedItemId = null;
    state.detailFocus = null;
    return {
      sounds: [],
      events: [],
    };
  }
  state.view = "grid";
  state.selectedItemId = null;
  state.hoveredItemId = null;
  state.detailFocus = null;
  return {
    sounds: ["menu.tap"],
    events: [],
  };
};

/**
 * Tap Buy in the expanded item view.
 * - Uses ONLY playerNonPotDollars (pot money can never be spent).
 * - When playerNonPotDollars < price, Buy is struck through and buy.short is raised.
 */
export const tapBuyButton = (
  state: HouseCardState,
  playerNonPotDollars: number,
  c: ShowcaseConfig = config,
): HouseCardActionResult => {
  if (!state.open || state.view !== "detail" || !state.selectedItemId) {
    return {
      sounds: [],
      events: [],
      blockedReason: "not_in_detail_view",
    };
  }
  const item = (c.shop.items as readonly ShopItem[]).find((it) => it.id === state.selectedItemId);
  if (!item) {
    return {
      sounds: [],
      events: [],
      blockedReason: "not_in_detail_view",
    };
  }
  if (!(sanitizeSafeDollars(playerNonPotDollars) >= item.price)) {
    return {
      sounds: ["menu.tap"],
      events: ["buy.short"],
      blockedReason: "insufficient_funds",
    };
  }
  return {
    sounds: ["menu.tap"],
    events: [],
    purchaseRequest: {
      itemId: item.id,
      priceDollars: item.price,
      stacksNeeded: priceInStacks(item.id, c),
    },
  };
};
