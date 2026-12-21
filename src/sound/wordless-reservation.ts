import type { WorldTake } from "../capture/worldtake";
import type { ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import type { ManName } from "../game/events";
import { LINE } from "../talk/data";
import type { FirstSpeech } from "../talk/engine";
import { firstSpeech } from "../talk/system";

// Voice starts on simulation tick N reach the draw at N+1. Reserve the
// initial stepped face interval, not the duration of a whole gesture.
// Already due queue entries can still be waiting for the floor.
export function speechReserved(w: Readonly<World>, man: ManName, c: ShowcaseConfig,
  extra: readonly FirstSpeech[] = [], burstEndFrame = 0): boolean {
  const end = w.tick + Math.ceil(c.clock.tickHz / c.faces.stepHz);
  const blocks = ({ lineId, due }: FirstSpeech) => {
    const line = LINE.get(lineId);
    // The published draw, not the simulation stamp, takes the floor.
    // Exact contact with the end of a measured burst leaves it whole.
    return line?.kind === "line" && line.speaker === man && Number.isSafeInteger(due) &&
      (due + 1 <= end || (due + 1 - w.tick) * 48000 < burstEndFrame * c.clock.tickHz);
  };
  return firstSpeech(w).some(blocks) || extra.some(blocks) ||
    w.talk.coming.some(l => l.what === "line" && l.cutTick === null && l.speaker === man &&
      l.startTick >= w.tick && l.endTick > l.startTick && blocks({ lineId: l.lineId, due: l.startTick }));
}

// No file, grant or future gesture comes from a take. These rows can only
// subtract starts. Explicit evidence must cover every state, including
// empty runs. Never reinterpret a damaged private recording as a legacy one.
export function recordedVetoes(take: WorldTake, c: ShowcaseConfig) {
  const ranges = take.speechReservations;
  if (Object.hasOwn(take, "speechReservations")) {
    if (!Array.isArray(ranges)) return null;
    let next = 0;
    for (const span of ranges) {
      if (!Array.isArray(span) || span.length !== 3) return null;
      const [from, to, rows] = span;
      if (from !== next || !Number.isSafeInteger(to) || to < from || to > take.ticks || !Array.isArray(rows)) return null;
      for (const row of rows) {
        if (!row || LINE.get(row.lineId)?.kind !== "line" || !Number.isSafeInteger(row.due)) return null;
      }
      next = to + 1;
    }
    if (next !== take.ticks + 1) return null;
    const at = (t: number): readonly FirstSpeech[] => {
      let lo = 0, hi = ranges.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (ranges[mid]![1] < t) lo = mid + 1;
        else hi = mid;
      }
      return ranges[lo]![2];
    };
    return { legacy: false, at };
  }

  // Historical takes lack a queue snapshot. A line actually published
  // in the first interval can veto; it cannot prove the earlier queue
  // state (including a line that was cancelled). No live lookahead.
  const byTick = new Map<number, FirstSpeech[]>();
  const steps = Math.ceil(c.clock.tickHz / c.faces.stepHz);
  for (const [at, raw] of take.slices.talk) {
    for (const line of (raw as World["talk"]).started) {
      if (line.what !== "line" || line.startTick + 1 !== take.startTick + at ||
          LINE.get(line.lineId)?.speaker !== line.speaker) continue;
      for (let i = Math.max(0, at - steps); i < at; i++) {
        const rows = byTick.get(i) ?? [];
        rows.push({ lineId: line.lineId, due: line.startTick });
        byTick.set(i, rows);
      }
    }
  }
  return { legacy: true, at: (t: number): readonly FirstSpeech[] => byTick.get(t) ?? [] };
}
