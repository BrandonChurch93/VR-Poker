import type { ManState, ThingsSlice } from "../../core/world";
import type { ManName } from "../../game/events";

// The free answer already moves him. When a wager owns his arms, the gesture
// waits; only the head reacts on the first puppet step after the impact.
export const HIT_PITCH = -0.13;
export const HIT_ROLL = 0.065;
const steps = [0, 0.72, 1, 0.55, 0.18];

type WagerState = Pick<ManState, "action" | "actionSince" | "startledAt" | "startledBefore" | "gesture"> &
  { replies?: { seen: Record<string, number>; waiting?: NonNullable<ManState["replies"]>["waiting"] } };

export function wagerHit(s: WagerState,
  man: ManName, tick: number, k: number, things?: Readonly<ThingsSlice>): number {
  const hit = s.startledAt;
  // The shop hands the slap to the game on cue+1. That tick's pose
  // already stands; first move on the next puppet step, never on the
  // words. An answered/countered slap has no matching pending stroke.
  const cue = s.replies?.seen["H1.03"];
  if (man === "Donnie" && s.action === "push a bet" && cue != null && cue >= s.actionSince &&
      tick > cue + 1 && tick - (cue + 1) < steps.length * k &&
      (hit == null || hit + steps.length * k <= cue)) {
    const pending = (g: ManState["gesture"]) => g?.id === "H1.03" && g.event === "hands.slap.donnie" &&
      g.cue === cue && !g.done && g.since == null && tick < g.until;
    if (pending(s.gesture) || s.replies?.waiting?.some(pending))
      return steps[Math.floor(tick / k) - Math.floor((cue + 1) / k)] ?? 0;
  }
  if (hit == null || hit < s.actionSince || tick <= hit || tick - hit >= steps.length * k ||
      !things?.list || (s.action !== "push a bet" && s.action !== "raise" && s.action !== "call")) return 0;
  // Only the uncaught ball gets a bounce receipt. Match its impact clock,
  // not the later gesture start. The very next felt bounce can overwrite
  // lastHitOn while his head is still moving.
  if (s.replies?.seen["bounce." + man.toLowerCase()] === hit && things.list.some(t =>
    t?.kind === "ball" && !t.heldBy && t.where !== "man" && t.data.item === "ball" && t.data.bought === t.id &&
    typeof t.data.ballGripTick === "number" && t.data.ballGripTick < hit &&
    typeof t.data.lastHitTick === "number" && (t.data.lastHitTick === hit ? t.data.lastHitOn === man : t.data.lastHitTick > hit)))
    return steps[Math.floor(tick / k) - Math.floor(hit / k)] ?? 0;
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
