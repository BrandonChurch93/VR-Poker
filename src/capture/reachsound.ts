import { liveReach } from "../sound/under";
import { TAKE_SLICES, worldAt, type WorldTake } from "./worldtake";

/** Absolute playback rows only. Neither the take nor its seekable event history is retimed. */
export function reachSound(take: WorldTake) {
  const rows = take.sound ?? [];
  if (!Number.isSafeInteger(take.startTick) || !take.soundCount?.length || !TAKE_SLICES.every(s => take.slices?.[s]?.length)) return rows;

  return rows.flatMap((row, index) => {
    // The effect of tick T first appears in the state at T+1. Never bind an
    // older pre-roll row to a purchase that merely has the same uid.
    const first = row.tick + 1 - take.startTick;
    if (row.source !== "Sal" || row.action !== "play" || row.key !== null || first < 0 || first > take.ticks) return [row];
    const w = worldAt(take, first);
    const serve = w.shop?.serve;
    if (serve?.since !== row.tick + 1 || w.sound.events[index] !== row || !w.men?.Sal?.from?.length) return [row];

    // Only this private view plays live. Give the live reader its original
    // log identity across seeks; worldAt makes a fresh prefix on every call.
    const reach = liveReach();
    if (!reach.take(row, { ...w, mode: "live" })) return [row];
    for (let t = first; t <= take.ticks; t++) {
      const state = t === first ? w : worldAt(take, t);
      if (state.sound.events[index] !== row || state.shop.serve?.uid !== serve.uid || state.shop.serve.phase !== "reaching_under") break;
      const play = reach.ready({ ...state, sound: w.sound });
      if (play) return [play];
    }
    // Cancelled, refunded, or still dealing at the cut: no start in this take.
    return [];
  });
}
