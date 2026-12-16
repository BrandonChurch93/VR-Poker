// VINCE HAS NOT MOVED, IN THE WORKING GAME (the lead's B8183 and B8196, Dec 15, 2026).
//
// The script's directions: G4.09 "sooty, he has not moved", G4.17 "he has not moved" (after the string of
// firecrackers), G4.23 "frosted white, he has not moved", H1.02 "he has not moved" (a slap), H1.11 "dripping,
// he has not moved". His reaction to those things starts nothing (src/scenes/sal/puppet/respond.ts, VINCE_STILL).
// What was still so, MEASURED in the shop's own gag nights on the stage 1276a562 (seed of the gag's preset):
// he picked a business of his own, "lean back", on tick 720 in three of them, and said "Brisk." (G4.23, ticks
// 737 to 787) and "You missed the glass." (H1.11, 737 to 822) inside it.
// Now: from the tick one of those things is done (the four done to him; a bang done to no man) until the line
// of the five that answers it has been said, and while a mark of the shop is on him (soot, frost, wet:
// world.shop.marks.Vince), he begins no business of his own. The longest wait is STILL_CAP_SECONDS (the fire's
// line came 19.6 s after the fire in its gag night; a line that never comes holds him no longer than the cap).
// What the game makes him do (his ante, his bet, his cards) is not held: a required move of the poker is
// never kept back (B8154).
// The tick of the thing is kept by the night's world object, outside the world's state (as the rides'
// memory is, src/scenes/sal/puppet/rides.ts): a world copied in mid-stillness has only its marks to go by.
import type { World } from "../../core/world";

export const STILL_LINES: readonly string[] = ["G4.09", "G4.17", "G4.23", "H1.02", "H1.11"];

export const STILL_CAP_SECONDS = 30;
const SINCE = new WeakMap<object, number>();

/** Called on every tick of his system, before his step: keeps the tick of a thing he sits still for. */
export const noteStill = (world: Readonly<World>, tick: number, still: (event: string, man: string | null) => boolean): void => {
  for (const e of (world.game?.happenings ?? []) as readonly { kind: string; name?: string; man?: string | null }[]) {
    if (e.kind === "thing_done" && typeof e.name === "string" && still(e.name, e.man ?? null)) SINCE.set(world, tick);
  }
};
export const forgetStill = (world: Readonly<World>): void => void SINCE.delete(world);

/** True on puppet step T while Vince is to sit as he sat. */
export const vinceHeldStill = (world: Readonly<World>, T: number, tickHz = 60): boolean => {
  const marks = (world as { shop?: { marks?: Partial<Record<string, { frostUntil: number | null; sootUntil: number | null; wetUntil: number | null }>> } }).shop?.marks?.Vince;
  if (marks) for (const until of [marks.frostUntil, marks.sootUntil, marks.wetUntil]) if (typeof until === "number" && until > T) return true;
  const since = SINCE.get(world);
  if (since === undefined || T < since || T > since + STILL_CAP_SECONDS * tickHz) return false;
  // Over once a line of the five that began after the thing has ended.
  const s = world.men?.Vince;
  const id = s ? (s.lineId ?? s.lastLineId ?? null) : null;
  if (s && id !== null && STILL_LINES.includes(id) && s.lineSince >= since && s.lineUntil <= T) return false;
  return true;
};
