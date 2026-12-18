import type { World } from "../../core/world";
import { MOMENT } from "../../talk/data";

/** Maximum time the "Sit down" button waits for opening lines to finish decoding before handing off to the player's standing rule (B2309 (3)). */
export const BUTTON_DECODE_BOUND_MS = 2000;

/**
 * Unique line IDs that stand started or coming at the button (B2309 (3)-(4)):
 * - any line already on `world.talk.started` or `world.talk.coming`;
 * - at tick 0 (before `talk.system.step` drains the opening `night.start` row into `world.talk`),
 *   the opening line(s) of the `night.start` moment selected by `world.talk.memory`.
 */
export const openingLineIds = (world: Readonly<World>): string[] => {
  const seen = new Set<string>();
  for (const row of world.talk.started) {
    if (row.what === "line" && row.lineId) seen.add(row.lineId);
  }
  for (const row of world.talk.coming ?? []) {
    if (row.lineId) seen.add(row.lineId);
  }
  if (world.tick === 0) {
    const firstNight = world.talk.memory.nightsPlayed === 0;
    const momentId = firstNight ? "E1.m01" : world.talk.memory.lastNightBust ? "B12.m06" : "E3.m01";
    const moment = MOMENT.get(momentId);
    if (moment) {
      const lineEntries = moment.entries.filter((e) => e.kind === "line");
      // E1.m01 is a fixed sequence starting at its first line (E1.01); E3.m01 (some) and B12.m06 (pick) may start any of their entries.
      const opening = momentId === "E1.m01" ? lineEntries.slice(0, 1) : lineEntries;
      for (const entry of opening) seen.add(entry.id);
    }
  }
  return [...seen];
};

export interface ButtonDecodeSound {
  want(ids: readonly string[]): void;
  isLineLoaded(lineId: string): boolean;
  lineSeconds?(lineId: string): number | undefined;
}

/**
 * Waits for the decode of the rows that stand started or coming at the button, inside `boundMs` (B2309 (3)-(4)).
 * Past the bound it resolves cleanly without marking any row silent, so the player's standing rule holds.
 */
export const waitForButtonLines = async (
  world: Readonly<World>,
  sound: ButtonDecodeSound,
  options: { boundMs?: number; pollMs?: number; signal?: AbortSignal } = {},
): Promise<{ wanted: string[]; timedOut: boolean }> => {
  const { signal } = options;
  signal?.throwIfAborted();
  const ids = openingLineIds(world);
  const pending = ids.filter((id) => {
    if (sound.isLineLoaded(id)) return false;
    if (sound.lineSeconds && sound.lineSeconds(id) === undefined) return false;
    return true;
  });
  if (!pending.length) return { wanted: [], timedOut: false };

  sound.want(pending);

  // Fast path: let already-resolved / microtask decodes finish without scheduling a timer.
  for (let i = 0; i < 8; i++) {
    signal?.throwIfAborted();
    if (pending.every((id) => sound.isLineLoaded(id))) return { wanted: pending, timedOut: false };
    await Promise.resolve();
  }
  signal?.throwIfAborted();
  if (pending.every((id) => sound.isLineLoaded(id))) return { wanted: pending, timedOut: false };

  const boundMs = Math.max(0, options.boundMs ?? BUTTON_DECODE_BOUND_MS);
  const pollMs = Math.max(1, options.pollMs ?? 5);
  const deadline = Date.now() + boundMs;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let wake: (() => void) | undefined;
  const stop = () => {
    clearTimeout(timer);
    wake?.();
  };
  signal?.addEventListener("abort", stop);
  try {
    while (Date.now() < deadline) {
      signal?.throwIfAborted();
      await new Promise<void>((resolve) => {
        wake = resolve;
        timer = setTimeout(resolve, pollMs);
      });
      signal?.throwIfAborted();
      const stillPending = pending.filter((id) => !sound.isLineLoaded(id));
      if (!stillPending.length) return { wanted: pending, timedOut: false };
      // B2359 (6): re-want still-pending ids on every poll so a line fetched after the 96 MB decoded budget is full decodes inside the bound.
      sound.want(stillPending);
    }
    return { wanted: pending, timedOut: !pending.every((id) => sound.isLineLoaded(id)) };
  } finally {
    signal?.removeEventListener("abort", stop);
  }
};
