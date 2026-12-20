// B8396, B8399: what one page keeps from night to night (kit/11-TALK.md, section 5). A night that is over
// (world.game.over: the farewell is said) is kept once, whichever way its last tick was stepped: followed
// in real time, stepped by a tool, or found over on standing up. It goes to the browser's storage; where
// the storage refuses (an embedded preview, a private window, a full store) the page keeps it itself, so
// "Sit down" pressed again in that page is still the next night. Storage is never needed to play.
import { loadMemory, saveMemory, type Store } from "../core/storage";
import type { Mode, World } from "../core/world";
import { readMemory, writeMemory, type TalkMemory } from "../talk";

export interface NightKeeper {
  /** A night starts: the memory it starts with (the page's own where the storage refused the last save, else the storage's). */
  start(): TalkMemory;
  /** Normally wait for the farewell to finish. If the page goes away during
   * the farewell, keep the already settled result on that last opportunity. */
  keep(world: Readonly<World>, reason?: "pagehide"): boolean;
  /** Where the last night that ended was kept: the browser's storage, this page alone, or null when none has ended (or in capture). */
  kept(): "storage" | "page" | null;
}

// A stepped finish and "Sit down" can be one synchronous operation. Reuse
// the bytes just written only for that restart, never for a later task or
// for the read at completion. A different keeper's write supersedes them.
let justSaved: { store: Store; text: string } | null = null;

export const nightKeeper = (mode: Mode, store: () => Store | null): NightKeeper => {
  let done = false;
  let carried: TalkMemory | null = null;
  let unsaved = 0;
  let where: "storage" | "page" | null = null;
  return {
    start: () => {
      const again = done;
      done = false;
      if (carried) return carried;
      const target = store();
      if (mode === "live" && again && justSaved?.store === target) return readMemory(justSaved.text);
      return loadMemory(mode, target);
    },
    keep: (world, reason) => {
      const departing = reason === "pagehide" && mode === "live" && world.game.view?.nightOver;
      if (done || !(world.game.over || departing)) return false;
      done = true;
      if (mode === "capture") return true;
      const memory = world.talk.memory;
      const target = store();
      // Talk counted this finish and every earlier one kept only on this
      // page. Add those to storage only if it advanced past their common
      // starting count. A missing or older record adds nothing.
      // The last finish supplies bust. Never rewrite the world's snapshot.
      const latest = mode === "live" && target ? loadMemory(mode, target) : null;
      const finishes = unsaved + 1;
      const next = latest && latest.nightsPlayed > memory.nightsPlayed - finishes ? {
        nightsPlayed: latest.nightsPlayed + finishes,
        lastNightBust: memory.lastNightBust,
        heard: [...new Set([...latest.heard, ...memory.heard])].sort(),
      } : memory;
      const stored = saveMemory(mode, target, next);
      if (mode === "live" && stored && target) {
        const saved = { store: target, text: writeMemory(next) };
        justSaved = saved;
        queueMicrotask(() => { if (justSaved === saved) justSaved = null; });
      }
      // Kept as the storage would have given it back: the same text, read the same way.
      carried = stored ? null : readMemory(writeMemory(next));
      unsaved = stored ? 0 : finishes;
      where = stored ? "storage" : "page";
      return true;
    },
    kept: () => where,
  };
};

/**
 * "Sit down" starts a fresh night only after one that is over. A night in progress is never started again:
 * a headset session or the WebGL context lost and found again goes on at the tick it stopped on.
 */
export const startsAgain = (world: Readonly<World> | null): boolean => !!world && world.game.over;

/**
 * The farewell settles the night immediately, but the last frame of a live
 * night is the end of the room's lamp fade. A tool may stop advancing the
 * clock at game.over. Waiting for another tick there would strand the seat.
 */
export const readyForLobby = (world: Readonly<World>, stepped: boolean): boolean =>
  world.game.over && (stepped || world.room.lamp.on || world.room.lamp.level === 0);
