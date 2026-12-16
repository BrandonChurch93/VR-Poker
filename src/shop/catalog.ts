// Config-driven catalog and event table for the buy menu and hands-on-the-men (kit/13-SHOP.md,
// kit/addenda/001-shop-lines.md). Reads config/showcase.json and script/shop_events.json once.
import { config, type ShowcaseConfig } from "../core/config";
import type { ManName, ThingCause } from "../game/events";
import { SHOP_EVENTS, type ShopEvent } from "../talk/data";

export type ShopCategory = "Buy it again" | "Fun and games" | "Bad ideas";

export type ShopItemId =
  | "lighter"
  | "whiskey_bottle"
  | "glass"
  | "beer"
  | "dice"
  | "peanuts"
  | "darts"
  | "ball"
  | "quarters"
  | "camera"
  | "boombox"
  | "hairspray"
  | "flare"
  | "firecrackers"
  | "bottle_rocket"
  | "extinguisher"
  | "clippers"
  | "tonic";

export interface ShopItem {
  readonly id: ShopItemId;
  readonly name: string;
  readonly category: ShopCategory;
  readonly price: number;
}

export type AlwaysComeBackKind = "cards" | "money" | "ranking card" | "car keys" | "house card";

export interface ShopSoundHook {
  readonly id: string;
  readonly tick: number;
  readonly source?: string;
  readonly kind?: "sound" | "music" | "line";
  readonly action?: "play" | "stop" | "set";
  readonly key?: string;
  /** True: it plays round until a "stop" row under the same key (SoundEvent.loop, src/core/world.ts). A looped row carries a key. */
  readonly loop?: boolean;
  /**
   * Why a stop row was written, where the shop says it: "night ended" on the stop rows of the loops that were
   * still running when the night was over (the lead's B3553 (1)). The shop's own; the world's row of the sound's
   * log (SoundEvent, src/core/world.ts) has no place for it and gets the stop row under the key.
   */
  readonly cause?: "night ended";
}

export interface RaisedShopEvent {
  readonly answerTo?: ThingCause;
  readonly event: string;
  readonly tick: number;
  readonly man: ManName | null;
  readonly moment: string | null;
  readonly temperDelta: number;
}

export const MEN_NAMES: readonly ManName[] = ["Sal", "Vince", "Donnie"] as const;

export const SHOP_CATEGORIES: readonly ShopCategory[] = config.shop.categories as readonly ShopCategory[];

export const SHOP_ITEMS: readonly ShopItem[] = config.shop.items as readonly ShopItem[];

export const SHOP_ITEM_BY_ID: ReadonlyMap<ShopItemId, ShopItem> = new Map(
  SHOP_ITEMS.map((item) => [item.id, item]),
);

export const BUY_IT_AGAIN_IDS: readonly ShopItemId[] = SHOP_ITEMS.filter(
  (item) => item.category === "Buy it again",
).map((item) => item.id);

export const FUN_AND_GAMES_IDS: readonly ShopItemId[] = SHOP_ITEMS.filter(
  (item) => item.category === "Fun and games",
).map((item) => item.id);

export const BAD_IDEAS_IDS: readonly ShopItemId[] = SHOP_ITEMS.filter(
  (item) => item.category === "Bad ideas",
).map((item) => item.id);

export const SHOP_EVENT_BY_NAME: ReadonlyMap<string, ShopEvent> = new Map(
  SHOP_EVENTS.map((row) => [row.event, row]),
);

/**
 * The talk's own names (src/talk/facts.ts, TABLE_KINDS) that a use of one of the eighteen things raises, each with
 * the man it is about. They are no rows of script/shop_events.json: no temper is counted for them and their moment
 * is the talk's own row (src/talk/triggers.ts), so `moment` is null on the record. The shop gives each to the game
 * as it gives its own events (src/shop/system.ts, the giver): one event, one happening, one moment.
 *   `peanut.in_glass`: a peanut lands in Sal's glass (row C6.m05).
 *   `peanut.eat`: the player eats a peanut (row C6.m01). It is about no man: its `man` is null. No use of a thing
 *     stands for it; the shop raises it from the table's count of peanuts eaten (ShopEngine.raiseTableName).
 *   `lighter.flick`: the lighter is lit in the player's hand (row C9.m01; the lead's B8051, Dec 15, 2026). About no
 *     man. Raised once for each lighting by a hand that holds a lighter (the table's own or a bought one;
 *     src/shop/hears.ts, the use `flick`), not for a flame a press or a gag raises with no hand on a lighter.
 */
export const TABLE_NAMES_THE_SHOP_RAISES: ReadonlyMap<string, { readonly man: ManName | null }> = new Map<string, { readonly man: ManName | null }>([
  ["peanut.in_glass", { man: "Sal" }],
  ["peanut.eat", { man: null }],
  ["lighter.flick", { man: null }],
  ["cigar.light", { man: null }],
]);

/** Every event name declared in script/shop_events.json (125 events). */
export const ALL_SHOP_EVENT_NAMES: readonly string[] = SHOP_EVENTS.map((row) => row.event);

/** Mapping from physical/table object kind aliases to config.shop.alwaysComeBack entries. */
const COMEBACK_ALIASES: Readonly<Record<string, AlwaysComeBackKind>> = {
  cards: "cards",
  card: "cards",
  money: "money",
  stack: "money",
  roll: "money",
  bill: "money",
  "ranking card": "ranking card",
  ranking_card: "ranking card",
  "car keys": "car keys",
  keys: "car keys",
  "house card": "house card",
  house_card: "house card",
};

export const normalizeComeBackKind = (kind: string): AlwaysComeBackKind | null =>
  typeof kind === "string" && Object.prototype.hasOwnProperty.call(COMEBACK_ALIASES, kind)
    ? COMEBACK_ALIASES[kind]
    : null;

export const isAlwaysComeBack = (kind: string, c: ShowcaseConfig = config): boolean => {
  const normalized = normalizeComeBackKind(kind);
  if (!normalized) return false;
  return c.shop.alwaysComeBack.includes(normalized);
};

export const isManName = (man: unknown): man is ManName =>
  man === "Sal" || man === "Vince" || man === "Donnie";

export const isValidShopCategory = (
  category: unknown,
  c: ShowcaseConfig = config,
): category is ShopCategory =>
  typeof category === "string" && (c.shop.categories as readonly string[]).includes(category);

export const findShopItem = (id: unknown, c: ShowcaseConfig = config): ShopItem | null => {
  if (typeof id !== "string" || id.length === 0) return null;
  return (c.shop.items as readonly ShopItem[]).find((item) => item.id === id) ?? null;
};

export const getShopItem = (id: ShopItemId, c: ShowcaseConfig = config): ShopItem => {
  const found = findShopItem(id, c);
  if (!found) throw new Error(`Unknown shop item id: ${id}`);
  return found;
};

export const itemsInCategory = (
  category: ShopCategory,
  c: ShowcaseConfig = config,
): readonly ShopItem[] =>
  isValidShopCategory(category, c)
    ? (c.shop.items as readonly ShopItem[]).filter((item) => item.category === category)
    : [];

export const priceInStacks = (itemId: ShopItemId, c: ShowcaseConfig = config): number => {
  const item = getShopItem(itemId, c);
  const stackValue = c.game.stackValue;
  return Math.ceil(item.price / stackValue);
};

export const secondsToTicks = (seconds: number, c: ShowcaseConfig = config): number => {
  if (typeof seconds !== "number" || !Number.isFinite(seconds)) return 1;
  const ticks = Math.round(seconds * c.clock.tickHz);
  return Number.isFinite(ticks) ? Math.max(1, ticks) : 1;
};

export const manKey = (man: ManName): "sal" | "vince" | "donnie" =>
  man.toLowerCase() as "sal" | "vince" | "donnie";

export const lookupShopEvent = (eventName: string): ShopEvent => {
  const row = SHOP_EVENT_BY_NAME.get(eventName);
  if (!row) throw new Error(`Unknown shop event name: ${eventName}`);
  return row;
};
