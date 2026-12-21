import type { Vec3 } from "../core/world";
import type { ShopSoundHook } from "./catalog";
import type { HeardStrike } from "./hears";
import type { HandOnManAction, ItemUseAction } from "./items";

// A physical strike and its own one-shots, never a press or a later reply.
// Leave recorded actions and hooks unchanged; syncWorld consumes the hooks by identity.
type BallThrow = Extract<ItemUseAction, { item: "ball"; kind: "throw_at_man" }>;
type Physical = HeardStrike | HandOnManAction | BallThrow;
const points = new WeakMap<Physical | ShopSoundHook, Vec3>();
export function rememberImpact(row: Physical, at: Vec3): void {
  points.set(row, [...at]);
}
export function placeImpact(row: Physical, hooks: readonly ShopSoundHook[]): void {
  const at = points.get(row);
  if (at) for (const hook of hooks) points.set(hook, at);
}
export const impactAt = (hook: ShopSoundHook) => points.get(hook);

export function ballImpact(action: BallThrow, at: Vec3, head: boolean): BallThrow {
  const use = head ? { ...action, hitHead: true } : action;
  if (Array.isArray(at) && at.length === 3 && at[1] > 0 &&
      Number.isFinite(at[0]) && Number.isFinite(at[1]) && Number.isFinite(at[2])) rememberImpact(use, at);
  return use;
}

// Only the immediate throw carries the table's point. Catch decisions on
// the next tick use a fresh action; temper replies aren't in this effect.
export function placeBallImpact(action: ItemUseAction, hooks: readonly ShopSoundHook[], tick: number): void {
  if (action.item !== "ball" || action.kind !== "throw_at_man" || action.freeHandInReach || !points.has(action)) return;
  const id = action.hitHead ? "ball.head" : "hit.body";
  const hit = hooks.find(s => s.id === id && s.source === action.man && s.tick === tick);
  if (hit) placeImpact(action, [hit]);
}
