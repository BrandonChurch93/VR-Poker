import type { Vec3 } from "../core/world";
import type { ShopSoundHook } from "./catalog";
import type { HeardStrike } from "./hears";
import type { HandOnManAction } from "./items";

// A physical strike and its own one-shots, never a press or a later reply.
// Leave recorded actions and hooks unchanged; syncWorld consumes the hooks by identity.
type Physical = HeardStrike | HandOnManAction;
const points = new WeakMap<Physical | ShopSoundHook, Vec3>();
export function rememberImpact(row: Physical, at: Vec3): void {
  points.set(row, [...at]);
}
export function placeImpact(row: Physical, hooks: readonly ShopSoundHook[]): void {
  const at = points.get(row);
  if (at) for (const hook of hooks) points.set(hook, at);
}
export const impactAt = (hook: ShopSoundHook) => points.get(hook);
