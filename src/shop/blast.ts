import type { ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import { secondsToTicks } from "./catalog";
import { BLAST_CLOUD_CLEAR_SECONDS } from "./flare";
import type { WorkMemory } from "./hears";

// The two index fingers share one start/stop loop. A second squeeze need not
// cause any event at all, so take its identity from the same grips as prop frost.
// Publish immutable rows: the draw and a replay have no access to hand memory.
export function stepBlastSources(w: World, tick: number, squeezing: WorkMemory["squeezing"], c: ShowcaseConfig) {
  const { blast, blastSources: was } = w.shop;
  const left = squeezing.left?.id, right = squeezing.right?.id;
  if (!blast || (blast.since === tick && !left && !right)) {
    delete w.shop.blastSources;
    return;
  }
  if (!was && !left && !right) return;
  const clear = secondsToTicks(BLAST_CLOUD_CLEAR_SECONDS, c);
  const next: NonNullable<typeof was> = [];
  for (const row of was ?? []) {
    if (blast.until === null && (row.thing === left || row.thing === right)) {
      next.push(row.until === null ? row : { thing: row.thing, since: tick, until: null });
    } else if (row.until === null) {
      next.push({ ...row, until: tick });
    } else if (tick < row.until + clear) next.push(row);
  }
  if (blast.until === null) {
    for (const thing of [left, right]) {
      if (thing && !next.some(row => row.thing === thing)) next.push({ thing, since: tick, until: null });
    }
  }
  if (was?.length !== next.length || next.some((row, i) => was[i] !== row)) w.shop.blastSources = next;
}
