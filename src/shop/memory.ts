// Corruption-resistant persistence, sanitization, and state restoration for the Phase 6 Shop
// (kit/13-SHOP.md). Guarantees that malformed, partial, truncated, or type-corrupt payloads never
// throw uncaught exceptions or leave invalid catalog IDs, duplicate bought entries, or non-finite /
// negative counters in ShopEngine or the 3D prop drawer.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import type { Store } from "../core/storage";
import type { Mode } from "../core/world";
import type { ManName } from "../game/events";
import { MEN_NAMES, type ShopCategory, type ShopItem, type ShopItemId } from "./catalog";
import type { HouseCardDetailFocus, HouseCardView } from "./menu";
import type { Hinge } from "./decks";

export const SHOP_STORAGE_KEY = "vr-poker.shop.memory";
export const SHOP_MEMORY_VERSION = 1;
/** Upper bound for valid simulation ticks (well below MAX_SAFE_INTEGER so tick + duration never loses precision). */
export const MAX_SAFE_TICK = 1_000_000_000_000;
/** Upper bound for wallet stack/roll counts so multiplying by rollValue never overflows MAX_SAFE_INTEGER. */
export const MAX_SAFE_WALLET_COUNT = 1_000_000_000;

export interface ShopBoughtEntry {
  readonly item: ShopItemId;
  readonly tick: number;
}

export interface ShopMemorySnapshot {
  readonly version: typeof SHOP_MEMORY_VERSION;
  readonly tick: number;
  readonly wallet: {
    readonly looseStacks: number;
    readonly rolls: number;
    readonly potDollars: number;
  };
  readonly menu: {
    readonly open: boolean;
    readonly pickedUpTonight: boolean;
    readonly category: ShopCategory;
    readonly view: HouseCardView;
    readonly selectedItemId: ShopItemId | null;
    readonly hoveredItemId: ShopItemId | null;
    readonly detailFocus: HouseCardDetailFocus | null;
  };
  readonly bought: readonly ShopBoughtEntry[];
  readonly temper: Record<ManName, number>;
  readonly vinceDodging: boolean;
  readonly boomboxPlaying: boolean;
  readonly tapeDoorOpen: boolean;
  readonly tapeDoorMovedAtTick: number | null;
  readonly tapeDoorOpenAtMove: number;
  readonly tapeEndsAtTick: number | null;
  /** UIDs are not stable across restore. Only a unique boombox receipt can own a hinge. */
  readonly decks?: { focus: number; doors: readonly (Hinge & { boughtAt: number })[] };
  readonly hair: {
    readonly salBald: boolean;
    readonly salSidesMask?: number;
    /** Same night only. A full legacy cut is saved as 7. */
    readonly donnieMulletMask?: number;
    readonly donnieMustacheWhole: boolean;
  };
  readonly nextOrderSeq: number;
  readonly nextItemSeq: number;
}

/** Clamps any unknown value to a finite non-negative number (NaN/Infinity/negative/non-number -> fallback). */
export const sanitizeNonNegFinite = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;

/** Clamps any unknown value to a finite non-negative integer (NaN/Infinity/negative/non-number -> fallback). */
export const sanitizeNonNegInt = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;

/** True when `value` is a finite non-negative number within safe tick bounds `[0, MAX_SAFE_TICK]`. */
export const isValidTick = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= MAX_SAFE_TICK;

/** Sanitizes a tick value (NaN / +/-Infinity / negative / > MAX_SAFE_TICK -> fallback). */
export const sanitizeTick = (value: unknown, fallback = 0): number =>
  isValidTick(value) ? Math.floor(value) : fallback;

/** Sanitizes a wallet stack or roll count to a safe non-negative integer in `[0, MAX_SAFE_WALLET_COUNT]`. */
export const sanitizeWalletCount = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= MAX_SAFE_WALLET_COUNT
    ? Math.floor(value)
    : fallback;

/** Sanitizes a dollar amount to a finite non-negative number within safe JS integer precision (`<= MAX_SAFE_INTEGER`). */
export const sanitizeSafeDollars = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER
    ? value
    : fallback;

const isPlainRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Sanitizes an untrusted `bought` list (e.g. from saved memory or deserialized World):
 * - Drops non-objects, unknown item IDs, and non-finite / negative / non-integer ticks.
 * - Deduplicates identical `(item, tick)` pairs while preserving first-occurrence order
 *   (legitimate repeat purchases of the same item occur on distinct ticks).
 */
export const sanitizeShopBought = (
  raw: unknown,
  c: ShowcaseConfig = defaultConfig,
): ShopBoughtEntry[] => {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set<string>((c.shop.items as readonly ShopItem[]).map((it) => it.id));
  const seen = new Set<string>();
  const out: ShopBoughtEntry[] = [];
  for (const entry of raw) {
    if (!isPlainRecord(entry)) continue;
    const item = entry.item;
    const tick = entry.tick;
    if (typeof item !== "string" || !validIds.has(item)) continue;
    if (typeof tick !== "number" || !Number.isInteger(tick) || tick < 0 || tick > MAX_SAFE_TICK) continue;
    const key = `${item}:${tick}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ item: item as ShopItemId, tick });
  }
  return out;
};

/** Clean default shop memory snapshot for a fresh night. */
export const defaultShopMemory = (c: ShowcaseConfig = defaultConfig): ShopMemorySnapshot => ({
  version: SHOP_MEMORY_VERSION,
  tick: 0,
  wallet: {
    looseStacks: sanitizeNonNegInt(c.game.startStacks, 10),
    rolls: sanitizeNonNegInt(c.game.startRolls, 2),
    potDollars: 0,
  },
  menu: {
    open: false,
    pickedUpTonight: false,
    category: c.shop.categories[0] as ShopCategory,
    view: "grid",
    selectedItemId: null,
    hoveredItemId: null,
    detailFocus: null,
  },
  bought: [],
  temper: { Sal: 0, Vince: 0, Donnie: 0 },
  vinceDodging: false,
  boomboxPlaying: false,
  tapeDoorOpen: false,
  tapeDoorMovedAtTick: null,
  tapeDoorOpenAtMove: 0,
  tapeEndsAtTick: null,
  hair: {
    salBald: true,
    donnieMustacheWhole: true,
  },
  nextOrderSeq: 1,
  nextItemSeq: 1,
});

/**
 * Sanitizes an untrusted/partial/corrupt shop memory object into a valid `ShopMemorySnapshot`.
 * Never throws; invalid or missing fields fall back safely to clean defaults.
 */
export const sanitizeShopMemory = (
  raw: unknown,
  c: ShowcaseConfig = defaultConfig,
): ShopMemorySnapshot => {
  const base = defaultShopMemory(c);
  if (!isPlainRecord(raw)) return base;

  // Reject mismatched explicit version numbers (treat as fresh night).
  if (raw.version !== undefined && raw.version !== SHOP_MEMORY_VERSION) {
    return base;
  }

  const items = c.shop.items as readonly ShopItem[];
  const itemById = new Map<string, ShopItem>(items.map((it) => [it.id, it]));
  const categories = c.shop.categories as readonly ShopCategory[];
  const defaultCategory = categories[0];

  const tick = sanitizeTick(raw.tick, base.tick);

  const rawWallet = isPlainRecord(raw.wallet) ? raw.wallet : null;
  const wallet = {
    looseStacks: rawWallet
      ? sanitizeWalletCount(rawWallet.looseStacks, 0)
      : base.wallet.looseStacks,
    rolls: rawWallet ? sanitizeWalletCount(rawWallet.rolls, 0) : base.wallet.rolls,
    potDollars: rawWallet ? sanitizeNonNegInt(rawWallet.potDollars, 0) : base.wallet.potDollars,
  };

  const rawMenu = isPlainRecord(raw.menu) ? raw.menu : null;
  const open = rawMenu && typeof rawMenu.open === "boolean" ? rawMenu.open : base.menu.open;
  const pickedUpTonight =
    rawMenu && typeof rawMenu.pickedUpTonight === "boolean"
      ? rawMenu.pickedUpTonight
      : base.menu.pickedUpTonight;
  const rawCategory = rawMenu?.category;
  const category: ShopCategory =
    typeof rawCategory === "string" && (categories as readonly string[]).includes(rawCategory)
      ? (rawCategory as ShopCategory)
      : defaultCategory;

  const rawSelected = rawMenu?.selectedItemId;
  const selectedItem =
    typeof rawSelected === "string" ? (itemById.get(rawSelected) ?? null) : null;
  const rawView = rawMenu?.view;
  const view: HouseCardView =
    rawView === "detail" && selectedItem !== null ? "detail" : "grid";
  const selectedItemId: ShopItemId | null = view === "detail" && selectedItem ? selectedItem.id : null;

  const rawHovered = rawMenu?.hoveredItemId;
  const hoveredItem =
    view === "grid" && typeof rawHovered === "string" ? (itemById.get(rawHovered) ?? null) : null;
  const hoveredItemId: ShopItemId | null =
    hoveredItem && hoveredItem.category === category ? hoveredItem.id : null;

  const rawDetailFocus = rawMenu?.detailFocus;
  const detailFocus: HouseCardDetailFocus | null =
    view === "detail" && (rawDetailFocus === "buy" || rawDetailFocus === "back")
      ? rawDetailFocus
      : null;

  const bought = sanitizeShopBought(raw.bought, c);

  const maxTemper = sanitizeNonNegInt(c.shop.tempers.steps, 3);
  const rawTemper = isPlainRecord(raw.temper) ? raw.temper : null;
  const temper: Record<ManName, number> = { Sal: 0, Vince: 0, Donnie: 0 };
  for (const man of MEN_NAMES) {
    const val = rawTemper ? sanitizeNonNegInt(rawTemper[man], 0) : 0;
    temper[man] = Math.min(maxTemper, val);
  }

  const vinceDodging = typeof raw.vinceDodging === "boolean" ? raw.vinceDodging : false;
  const boomboxPlaying = typeof raw.boomboxPlaying === "boolean" ? raw.boomboxPlaying : false;
  // Version 1 memories without hinge data always had the cassette seated.
  // A tape in motion cannot also be ejected. Never accept a future hinge
  // change, or a bad end time that leaves the radio down indefinitely.
  const tapeDoorOpen = !boomboxPlaying && raw.tapeDoorOpen === true;
  const moved = raw.tapeDoorMovedAtTick, end = raw.tapeEndsAtTick;
  const tapeDoorMovedAtTick = isValidTick(moved) && Number.isInteger(moved) && moved <= tick ? moved : null;
  // Where the door stood when it began that move, 0 to 1. A save without it (or with a bad one) had a whole
  // swing: an open door came from shut, a shut one from full open. With no move kept it is not read at all.
  const from = raw.tapeDoorOpenAtMove;
  const tapeDoorOpenAtMove = tapeDoorMovedAtTick === null ? 0
    : typeof from === "number" && from >= 0 && from <= 1 ? from : tapeDoorOpen ? 0 : 1;
  const latestEnd = tick + 1 + Math.round(c.music.tape.seconds * c.clock.tickHz);
  const tapeEndsAtTick = boomboxPlaying && isValidTick(end) && Number.isInteger(end)
    && end > tick && end <= latestEnd ? end : null;
  let decks: ShopMemorySnapshot["decks"];
  const saved = raw.decks;
  if (isPlainRecord(saved) && isValidTick(saved.focus) && Array.isArray(saved.doors)) {
    const eligible = new Set(bought.filter(b => b.item === "boombox" && b.tick <= tick).map(b => b.tick));
    const doors: (Hinge & { boughtAt: number })[] = [];
    for (const d of saved.doors) {
      if (!isPlainRecord(d) || !isValidTick(d.boughtAt) || !eligible.delete(d.boughtAt)) continue;
      if (d.boughtAt === saved.focus) {
        doors.push({ boughtAt: saved.focus, tapeDoorOpen, tapeDoorMovedAtTick, tapeDoorOpenAtMove });
        continue;
      }
      const moved = d.tapeDoorMovedAtTick, from = d.tapeDoorOpenAtMove;
      if (typeof d.tapeDoorOpen !== "boolean" || typeof from !== "number" || !(from >= 0 && from <= 1) ||
          (moved !== null && !(isValidTick(moved) && Number.isInteger(moved) && moved >= d.boughtAt && moved <= tick))) continue;
      doors.push({ boughtAt: d.boughtAt, tapeDoorOpen: d.tapeDoorOpen, tapeDoorMovedAtTick: moved, tapeDoorOpenAtMove: moved === null ? 0 : from });
    }
    if (doors.some(d => d.boughtAt === saved.focus)) decks = { focus: saved.focus, doors };
  }

  const rawHair = isPlainRecord(raw.hair) ? raw.hair : null;
  // Old two-field saves contain no cut. A world hair snapshot can also
  // carry an explicit boolean; only literal true means a legacy haircut.
  const cut = rawHair?.donnieMulletCut;
  const bits = rawHair?.donnieMulletMask;
  const mask = (cut === undefined || cut === true) && typeof bits === "number" && Number.isInteger(bits) && bits >= 1 && bits <= 7
    ? bits : cut === true ? 7 : undefined;
  const salBald = rawHair && typeof rawHair.salBald === "boolean" ? rawHair.salBald : true;
  const sides = rawHair?.salSidesCut;
  const grey = rawHair?.salSidesMask;
  const sideMask = (sides === undefined || sides === true) && (grey === 2 || grey === 4 || grey === 6)
    ? grey : sides === true ? 6 : undefined;
  const hair = {
    salBald,
    ...(salBald && sideMask !== undefined ? { salSidesMask: sideMask } : {}),
    ...(mask !== undefined ? { donnieMulletMask: mask } : {}),
    donnieMustacheWhole:
      rawHair && typeof rawHair.donnieMustacheWhole === "boolean"
        ? rawHair.donnieMustacheWhole
        : true,
  };

  const nextOrderSeq = Math.max(1, sanitizeNonNegInt(raw.nextOrderSeq, 1));
  const nextItemSeq = Math.max(1, sanitizeNonNegInt(raw.nextItemSeq, 1));

  return {
    version: SHOP_MEMORY_VERSION,
    tick,
    wallet,
    menu: {
      open,
      pickedUpTonight,
      category,
      view,
      selectedItemId,
      hoveredItemId,
      detailFocus,
    },
    bought,
    temper,
    vinceDodging,
    boomboxPlaying,
    tapeDoorOpen,
    tapeDoorMovedAtTick,
    tapeDoorOpenAtMove,
    tapeEndsAtTick,
    ...(decks ? { decks } : {}),
    hair,
    nextOrderSeq,
    nextItemSeq,
  };
};

/** Serializes a shop memory snapshot after sanitizing it. */
export const writeShopMemory = (
  snapshot: ShopMemorySnapshot,
  c: ShowcaseConfig = defaultConfig,
): string => JSON.stringify(sanitizeShopMemory(snapshot, c));

/**
 * Parses and sanitizes a serialized shop memory string.
 * Truncated JSON, null, wrong types, or incompatible versions safely fall back to `defaultShopMemory`.
 */
export const readShopMemory = (
  saved: string | null | undefined,
  c: ShowcaseConfig = defaultConfig,
): ShopMemorySnapshot => {
  if (typeof saved !== "string" || saved.trim().length === 0) {
    return defaultShopMemory(c);
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    return sanitizeShopMemory(parsed, c);
  } catch {
    return defaultShopMemory(c);
  }
};

/** Loads shop memory from storage, mirroring `src/core/storage.ts:loadMemory`. Never throws. */
export const loadShopMemory = (
  mode: Mode,
  store: Store | null | undefined,
  c: ShowcaseConfig = defaultConfig,
): ShopMemorySnapshot => {
  if (mode === "capture" || !store) return defaultShopMemory(c);
  try {
    return readShopMemory(store.getItem(SHOP_STORAGE_KEY), c);
  } catch {
    return defaultShopMemory(c);
  }
};

/** Saves shop memory to storage, mirroring `src/core/storage.ts:saveMemory`. Never throws. */
export const saveShopMemory = (
  mode: Mode,
  store: Store | null | undefined,
  snapshot: ShopMemorySnapshot,
  c: ShowcaseConfig = defaultConfig,
): boolean => {
  if (mode === "capture" || !store) return false;
  try {
    store.setItem(SHOP_STORAGE_KEY, writeShopMemory(snapshot, c));
    return true;
  } catch {
    return false;
  }
};
