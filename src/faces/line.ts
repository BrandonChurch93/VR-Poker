// THE LINE A MAN IS SAYING, AT A TICK (kit/14-FACES.md, section 5). Which frame of the row's file the
// face shows, stepped or smooth, and what happens when the line is over, cut off, or has no file.
// It reads world.men[man] (lineId, lineSince, lineUntil), the tick and the file. Nothing else.
import type { ShowcaseConfig } from "../core/config";
import { closedAt, moodAt, valuesAt } from "./performance";
import { liveOf } from "./live";
import { phaseOf, shownFrame } from "./step";
import type { FaceInput, LineState, Performance } from "./types";

export interface LineOut {
  id: string | null;
  state: LineState;
  /** The file the values come from, or null. */
  file: Performance | null;
  /** The frame shown (a whole one when stepped), or -1. */
  frame: number;
  /** The file's shapes at that frame, or null: then the mouth is the live layer's resting mouth. */
  values: Record<string, number> | null;
  /** The frame lies inside a marked closure. */
  closed: boolean;
  /** 0: the face is the line's. 1: the face is the live layer's. Between: on the way out of a line. */
  ease: number;
  /** How many frames into the line the tick is, not stepped: for the accents. */
  at: number;
}

const NONE: LineOut = { id: null, state: "none", file: null, frame: -1, values: null, closed: false, ease: 1, at: -1 };

export const lineAt = (input: Pick<FaceInput, "man" | "world" | "tick" | "performance" | "lastPerformance" | "stepped">, c: ShowcaseConfig): LineOut => {
  const m = input.world.men[input.man];
  if (!m) return NONE;
  const tickHz = c.clock.tickHz;
  const stepHz = c.faces.stepHz;
  const per = tickHz / stepHz;
  const stepped = input.stepped !== false;
  // Stepped, everything is read at the first tick of the step the tick lies in: the face holds for the step.
  const tick = stepped ? Math.floor(input.tick / per) * per : input.tick;
  const since = m.lineSince ?? 0;
  const until = m.lineUntil ?? 0;
  // A stepped face changes only on a line of the step grid. So a line that starts part way through a
  // step is first on the face at the next grid line: the part-step before it is never shown.
  const saying = m.lineId !== null && m.lineId !== undefined && tick >= since && (until <= since || tick < until);
  if (saying) {
    const p = input.performance;
    if (!p || p.id !== m.lineId) return { ...NONE, id: m.lineId, state: "no-file" };
    const at = ((tick - since) * p.hz) / tickHz;
    let frame: number;
    if (stepped) {
      const s = Math.floor(input.tick / per) - Math.floor(since / per);
      frame = shownFrame(p, phaseOf(since, tickHz, stepHz, p.hz), s, stepHz);
    } else frame = Math.min(at, p.frames - 1);
    const over = at > p.frames - 1;
    if (over) frame = p.frames - 1;
    return { id: m.lineId, state: over ? "over" : "playing", file: p, frame, values: valuesAt(p, frame), closed: closedAt(p, Math.round(frame)) !== null, ease: 0, at };
  }
  // Not saying a line. With the file of the line he said last in hand, he leaves it by its last
  // frame (a resting mouth): held until the tick the line would have ended on, then eased away.
  const last = input.lastPerformance;
  if (!last || !(until > since) || tick < since) return NONE;
  const easeTicks = Math.max(1, liveOf(c).lineEaseSeconds * tickHz);
  const k = (tick - until) / easeTicks;
  if (k >= 1) return NONE;
  const cut = tick < until;
  const frame = last.frames - 1;
  return { id: last.id, state: cut ? "cut" : "over", file: last, frame, values: valuesAt(last, frame), closed: false, ease: Math.max(0, k), at: ((tick - since) * last.hz) / tickHz };
};

/** The mood the line is in at its shown frame, or null. For the viewer and the view `shapes`. */
export const lineMood = (line: LineOut): string | null => (line.file && line.frame >= 0 ? (moodAt(line.file, Math.round(line.frame))?.name ?? null) : null);
