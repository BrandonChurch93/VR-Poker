import { firstRowSince } from "../../../faces/acts";
import type { FaceWorld } from "../../../faces/types";

/** The finger pads and their facial accents must agree about a missed tap.
 * No timer of their own, and no resuming after an intervening line. */
export function drummingAt(world: Readonly<FaceWorld>, tick: number): boolean {
  const s = world.men.Donnie;
  return s.action === "drum the rail" && tick >= s.actionSince && tick < s.actionUntil &&
    !s.counter && !s.catchMotion && !s.dip && !s.showdownLoss && !s.carried?.some(c => c.hand === "R") &&
    !s.lineId && !s.faceLineId && !(s.lineUntil > s.actionSince && s.lineSince <= tick) &&
    firstRowSince(world, "Donnie", s.actionSince, tick) === null;
}
