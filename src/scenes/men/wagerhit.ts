import type { ManState, ThingsSlice } from "../../core/world";
import type { ManName } from "../../game/events";

// The free answer already moves him. When a wager owns his arms, the brush
// waits; only the head reacts on the first puppet step after the impact.
export const HIT_PITCH = -0.13;
export const HIT_ROLL = 0.065;
const steps = [0, 0.72, 1, 0.55, 0.18];

export function wagerHit(s: Pick<ManState, "action" | "actionSince" | "startledAt" | "startledBefore">,
  man: ManName, tick: number, k: number, things?: Readonly<ThingsSlice>): number {
  const hit = s.startledAt;
  if (hit == null || hit < s.actionSince || tick <= hit || tick - hit >= steps.length * k ||
      !things?.list || (s.action !== "push a bet" && s.action !== "raise" && s.action !== "call")) return 0;
  // A caught object or a generic shop receipt is not a loose paid die.
  const die = things.list.find(t => t?.kind === "die" && !t.heldBy && t.where !== "man" &&
    t.data.bought && t.data.pair === t.data.bought && t.data.lastHitOn === man && t.data.lastHitTick === hit &&
    typeof t.data.throwTick === "number" && t.data.throwTick <= hit);
  if (!die) return 0;
  // Two dice can hit a tick apart across a step boundary. Don't restart
  // the flinch when the second one arrives, even on a seek into recovery.
  const first = s.startledBefore?.find(t => t >= Number(die.data.throwTick) && t <= hit) ?? hit;
  return first < s.actionSince ? 0 : steps[Math.floor(tick / k) - Math.floor(first / k)] ?? 0;
}
