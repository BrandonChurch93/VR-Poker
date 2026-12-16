// Script directions on the body clock. The player's action, the first spoken
// word, and the first time a hand is free can all have different ticks.
import type { ManState, World } from "../../core/world";
import type { ManName } from "../../game/events";

// Rise, time at the target, recovery in whole puppet steps. Allow enough
// room to come down after a short line, in particular Vince's "We're even."
const spans: Record<string, readonly [number, number, number]> = {
  "B8.01": [11, 3, 11], "B9.07": [9, 6, 9],
  "G3.07": [12, 18, 12], "G3.15": [10, 12, 10], "G3.16": [11, 12, 11],
  "G4.10": [17, 16, 17], "G4.24": [11, 16, 11],
  "G5.03": [17, 12, 17], "G5.05": [12, 19, 12], "G5.07": [12, 12, 12],
  "G5.11": [18, 20, 18], "G5.12": [16, 9, 16],
  "H1.05": [10, 6, 10], "H1.13": [16, 10, 16], "H1.17": [8, 17, 8],
};
const freeActions = new Set([
  "idle", "lean in", "lean back", "turn to the player", "turn to a man", "nod", "laugh",
  "look at the player", "look at another man", "drum the rail", "fix his hair", "smooth his jacket",
]);
export const handFree = (s: ManState, side: "R" | "L") =>
  !(side === "L" && s.cards === "held") && !s.carried?.some(c => c.hand === side);
export const gestureFree = (s: ManState, tick: number) =>
  freeActions.has(s.action) && (s.busyUntil == null || s.busyUntil <= tick) &&
  !s.awaits?.length && !s.queue?.length && handFree(s, "R");

// Short shoulders on each end of a near-linear stroke. A conventional
// smoothstep covers half the distance in its middle third, too abrupt at 15 Hz.
export function stroke(t: number): number {
  const edge = 0.1;
  if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
  if (t > 1 - edge) return 1 - stroke(1 - t);
  return (t < edge ? t * t / (2 * edge) : t - edge / 2) / (1 - edge);
}

export function gestureAt(s: ManState, tick: number, k: number) {
  const g = s.gesture;
  if (!g || g.done || g.since == null || tick < g.since || !spans[g.id]) return null;
  const [rise, hold, fall] = spans[g.id]!;
  const step = Math.floor((tick - g.since) / k);
  const share = stroke(Math.min(step / rise, (rise + hold + fall - step) / fall));
  return { id: g.id, step, rise, hold, fall, share };
}

export function stepGesture(world: Readonly<World>, man: ManName, tick: number, k: number): void {
  const s = world.men[man];
  const id = s.lineId;
  // "Slow" is his verdict, never a second block during the ante.
  if (id && id !== "H1.05" && spans[id] && s.lineSince <= tick &&
      (s.gesture?.id !== id || s.gesture.cue !== s.lineSince) &&
      !(s.gesture?.id === "H1.05" && tick < s.gesture.until)) {
    s.gesture = { id, cue: s.lineSince, until: s.lineUntil };
  }
  const g = s.gesture;
  if (!g) return;
  const posing = gestureAt(s, tick, k);
  if (posing && posing.step >= posing.rise + posing.hold + posing.fall) g.done = true;
  // A cut is not an invitation to play the rest of the line later.
  if (g.id !== "H1.05" && tick < g.until && (s.lineId !== g.id || s.lineSince !== g.cue)) g.done = true;
  if (!g.done) {
    const free = gestureFree(s, tick) && !world.things.peanutActs?.some(a => a.man === man);
    if (g.since == null) {
      if (free && tick < g.until) g.since = tick;
    } else if (!free) g.done = true;
  }
  if (tick >= g.until && (g.done || g.since == null)) delete s.gesture;
}
