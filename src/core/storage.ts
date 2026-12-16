// What is remembered across nights (kit/11-TALK.md, section 5), in the browser's own storage on that
// device: how many nights have been played, whether the last ended bust, which stories and exchanges
// have been heard. One key, with a version number. Missing or broken storage is a first night and never
// stops a visitor. In capture mode storage is not read and not written: the state comes from the preset.
import { firstNightMemory, readMemory, writeMemory, type TalkMemory } from "../talk";
import type { Mode } from "./world";

export const STORAGE_KEY = "vr-poker.memory";
/** The version written today. A saved memory of any other version reads as a first night. */
export const STORAGE_VERSION = 1;

/** The part of the browser's storage that is used. A test hands in its own. */
export interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** The memory a night starts with. `preset` is what a capture uses in place of the storage. */
export const loadMemory = (mode: Mode, store: Store | null | undefined, preset?: TalkMemory): TalkMemory => {
  if (mode === "capture") return preset ? { ...preset, heard: [...preset.heard] } : firstNightMemory();
  if (preset) return { ...preset, heard: [...preset.heard] };
  try {
    return readMemory(store?.getItem(STORAGE_KEY));
  } catch {
    // Storage that throws (turned off, full, private window) is a first night.
    return firstNightMemory();
  }
};

/** Keeps the memory after a night. Returns whether it was written. Never throws. */
export const saveMemory = (mode: Mode, store: Store | null | undefined, memory: TalkMemory): boolean => {
  if (mode === "capture" || !store) return false;
  try {
    store.setItem(STORAGE_KEY, writeMemory(memory));
    return true;
  } catch {
    return false;
  }
};

// Only the build for the embedded preview defines this. The host forbids the storage
// API itself, not just writes. Leave that code out of the bundle altogether. The
// live NightKeeper in capture/remember.ts carries the same memory between seats.
declare const __VR_POKER_EMBEDDED__: boolean;

/** The browser's storage, or null where there is none or it may not be touched. */
export const browserStore = (): Store | null => {
  if (typeof __VR_POKER_EMBEDDED__ !== "undefined" && __VR_POKER_EMBEDDED__) return null;
  try {
    const s = (globalThis as { localStorage?: Store }).localStorage;
    return s ?? null;
  } catch {
    return null;
  }
};
