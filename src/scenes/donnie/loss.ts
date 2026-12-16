// F1.41. A different pose of the SAME lost-pot reaction. The ordinary action
// owns its draw, its exact length and both hands. A face or a line never cues it.
import type { ManState, Vec3, World } from "../../core/world";

export const LOSS_ARG = "shown loss";
// Body steps. Leave more of each turn to the live look while he turns to
// the winner. A full return uses these same poses in reverse.
const FULL = [0, .08, .18, .28, .38, .48, .58, .67, .745, .82, .92, 1];
const SHORT = [0, .08, .18, .28, .36, .43, .5];
const SHORT_RETURN = [.45, .37, .27, .17, .07];

/** The first step of a cut is the same one the previous tick predicted.
 * Every following step gives back what is left, never jumping to standing. */
export function lossAt(s: Readonly<ManState>, tick: number, k: number): number {
  const a = s.showdownLoss;
  if (!a) return 0;
  const i = Math.floor((tick - a.since) / k);
  // The second clip raises his right hand to his chest. Let it pass:
  // lower first and be up again before that wrist occupies his collar.
  const path = a.short ? SHORT : FULL;
  const down = path.length - 1, held = a.short ? 0 : 3;
  if (!(i > 0 && i < 2 * down + held)) return 0;
  const back = a.left === undefined ? down + held : Math.min(down + held, Math.floor((a.left - a.since) / k));
  if (back > 1 && back < Math.min(8, down) && i > back) {
    // On an early cut the return adds to the fast part of his live turn
    // toward the winner (through step 8). Take smaller steps there only;
    // later cuts and the one-step return need no extra time. The short
    // clip still clears its raised wrist.
    const atCut = path[back] ?? 0;
    const steps = Math.min(down, Math.ceil(atCut / .072));
    return i - back >= steps ? 0 : atCut * (1 - (i - back) / steps);
  }
  // The second clip brings the fingers up to the zipper on steps 11–12.
  // Leave the peak at step 6 and be completely upright at 12.
  if (a.short && back === down && i > down) return SHORT_RETURN[i - down - 1];
  const j = Math.min(i, down, back) - Math.max(0, i - back);
  return path[j] ?? 0;
}

export function stepLoss(w: World, tick: number, k: number): void {
  const s = w.men.Donnie, a = s.showdownLoss;
  if (!a && (s.actionSince !== tick || s.action !== "lean back" || s.args[0] !== LOSS_ARG)) return;
  const hit = s.startledAt != null && s.startledAt >= tick - k && s.startledAt < tick;
  const occupied = hit || s.dip || s.counter || s.catchMotion || s.gesture?.since != null || (s.busyUntil != null && s.busyUntil > tick) ||
    s.cards === "held" || s.carried?.length || s.homing || s.queue.length || s.awaits.length;
  if (a) {
    if (a.left == null && (s.actionSince !== a.since || occupied)) a.left = tick;
    if (tick > a.since && !lossAt(s, tick, k)) delete s.showdownLoss;
    return;
  }
  // pot_ended knows who lost. Check the public cards as well, on the very
  // first body step after the announcement, not on a later push or a replay.
  const g = w.game, shown = g.view?.showdown;
  if (g.pending?.what !== "push_pot" || g.view?.stage !== "pot" || tick <= g.waitingSince || tick > g.waitingSince + k ||
      shown?.endedBy !== "showdown" || shown.winners.includes("Donnie") || !shown.shown.some(x => x.seat === "Donnie")) return;
  if (occupied) return;
  s.showdownLoss = { since: tick, short: s.variant === 1 };
}

// Room z turns of the hip, chest and neck, each with respect to its parent.
// Both the rig and the head sum use these turns, not a translation of the head.
export const LOSS_TURNS = [0.38, 0.46, 0.49] as const;
export const LOSS_HIP: Vec3 = [0.8544, 0.610, -0.0018];
export function lossPoint(p: Vec3, amount: number, chest: Vec3, neck?: Vec3): Vec3 {
  let x = p[0], y = p[1];
  const about = (joint: Vec3, angle: number) => {
    const c = Math.cos(angle * amount), s = Math.sin(angle * amount);
    const dx = x - joint[0], dy = y - joint[1];
    x = joint[0] + dx * c - dy * s;
    y = joint[1] + dx * s + dy * c;
  };
  if (neck) about(neck, LOSS_TURNS[2]);
  about(chest, LOSS_TURNS[1]);
  about(LOSS_HIP, LOSS_TURNS[0]);
  return [x, y, p[2]];
}
