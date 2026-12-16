// C11. The activity reader decides whom the player sees. Talk owns the two
// spoken answers. A silent look, including a cancelled one, still has a face.
import type { ManName, ThingDone } from "../game/events";
import type { ShowcaseConfig } from "./config";
import type { ManState } from "./world";

export function noteStare(m: ManState, event: ThingDone, hold: number): void {
  const at = event.happenedTick ?? event.tick;
  const w = m.watched;
  if (event.name === "stare.start") {
    if (w?.since == null) m.watched = { since: at, completed: w?.completed ?? 0 };
  } else if (event.name === "stare.end" && w?.since != null && at >= w.since) {
    // Count once, at release. A ten-second hold does not buy two answers.
    if (at - w.since >= hold) w.completed++;
    w.since = null;
  }
}

/** Never use a voice's repeat count as a timer: it may still be queued.
 * Sal holds the challenge through the scripted pause, not past his losing
 * blink. Bound the gap even if another event has cancelled the answer. */
export function staringBack(man: ManName, m: Readonly<ManState>, tick: number, c: ShowcaseConfig): boolean {
  if (man === "Vince") {
    if (m.lineId === "C11.08" && tick >= m.lineSince && tick < m.lineUntil) return true;
    return m.watched?.completed === 1 && m.watched.since !== null && tick >= m.watched.since;
  }
  if (man !== "Sal") return false;
  if (m.lineId === "C11.04") return tick >= m.lineSince;
  if (m.lineId !== null || m.lastLineId !== "C11.04" || tick < m.lineUntil) return false;
  return tick < m.lineUntil + Math.round(c.talk.gapSeconds["long pause"] * c.clock.tickHz) + c.clock.tickHz / c.clock.puppetStepHz;
}

const ease = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** A deliberate look raises Vince's left eyebrow before "Help you?". The
 * voice file owns it once he speaks. Looking away drops the whole cue. */
export function watchingBrow(m: Readonly<ManState>, tick: number, c: ShowcaseConfig): number {
  const w = m.watched;
  if (w?.since == null || w.completed !== 0 || m.lineId === "C11.06") return 0;
  const seconds = (tick - w.since) / c.clock.tickHz;
  return 0.85 * ease((seconds - c.talk.lookWithinSeconds) / 0.30) *
    ease((c.game.stareSeconds - seconds) / 0.24);
}
