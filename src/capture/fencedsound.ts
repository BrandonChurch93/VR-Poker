import type { Engine } from "../core/engine";
import type { FrameInfo } from "../core/world";

/**
 * A desktop fence can suppress many pictures in a row. Keep the normal sound
 * system's look-ahead, play cursor and word cuts on the followed world, without
 * stepping anything or running visual draws. A submitted picture already does
 * this through drawSystems, so only call here on the skipped path.
 */
export function syncFencedSound(
  { world, systems }: Pick<Engine, "world" | "systems">,
  followed: number,
  view: Pick<FrameInfo, "tier" | "diagnostic" | "captions">,
) {
  if (followed <= 0 || world.mode !== "live") return;
  const frame: FrameInfo = { tick: world.tick, seed: world.seed, frame: -1, next: null, shutter: 0, ...view };
  for (const system of systems) {
    if (system.slot === "sound") system.draw?.(world, frame);
  }
}
