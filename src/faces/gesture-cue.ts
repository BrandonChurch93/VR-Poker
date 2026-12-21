import type { ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import type { ManName } from "../game/events";
import { ACT_SECONDS, ALL_ACTS, actFileOf, faceActsAt, firstRowSince, hitsKnown } from "./acts";
import { bodyActClock } from "./body-act";
import type { FaceWorld } from "./types";

export interface Gesture { id: string; man: ManName; since: number }

// F1.17 already belongs to the reactive pool. Never sound a second copy
// on its silent fallback, or borrow the story's D2.r04. F1.44 already
// sounds six physical taps at the hands' marks and has no voice.
export const gestureOwners: ReadonlyMap<string, ManName> =
  new Map(ALL_ACTS.filter(a => a.id !== "F1.17" && a.id !== "F1.44").map(a => [a.id, a.man]));

// A snapshot reader for live or captured worlds. No new gesture, random
// stream, cue window or animation sampling. Witness and physical files
// can have a neutral first frame: use their actual clocks, not frame values.
export function gesturesAt(w: Readonly<World>, man: ManName, c: ShowcaseConfig): Gesture[] {
  return gesturesAtTick(w, man, c, w.tick);
}

export function gesturesAtTick(w: Readonly<FaceWorld>, man: ManName, c: ShowcaseConfig, t: number): Gesture[] {
  const s = w.men[man], a = s.witness;
  const out: Gesture[] = [];
  const add = (id: string, since: number) => {
    if (gestureOwners.get(id) === man && actFileOf(id)?.man === man &&
        Number.isSafeInteger(since) && since >= 0 && since <= t &&
        firstRowSince(w, man, since - 1, t) === null) out.push({ id, man, since });
  };
  for (const f of faceActsAt(w, man, t, c)) if (f.fadeFrom === undefined) add(f.id, f.since);
  const span = Math.round(ACT_SECONDS * c.clock.tickHz);
  if (a && a.cut == null && t < a.since + span && !hitsKnown(w, man, t, span).length)
    add(a.id, a.since);
  const b = bodyActClock(w, man, t, c);
  if (b && b.weight > 0 && b.phase >= 0 && b.phase < 1 && (b.cut ?? Infinity) > t) add(b.id, b.since);
  return out;
}
