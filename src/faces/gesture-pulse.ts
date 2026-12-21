import type { ShowcaseConfig } from "../core/config";
import { gestureAliases } from "../sound/gesture-approval";
import { actFileOf } from "./acts";
import { gesturesAtTick } from "./gesture-cue";
import { isMouthShape } from "./names";
import { valuesAt } from "./performance";
import { shownFrame } from "./step";
import type { Face, FaceWorld, Performance } from "./types";

const aliases = gestureAliases();

// Audio may follow an already installed visual pair, never the reverse.
// A fresh canonical file cannot inherit readiness from an earlier pack.
const ready = new Map<string, { act: Performance; seconds: number }>();
export function installGesturePairs(rows?: ReadonlyMap<string, Performance | null>) {
  if (!rows) return ready.clear();
  for (const [id, alias] of aliases) {
    if (!rows.has(id) && !rows.has(alias)) continue; // another man's bundle
    const act = rows.get(id), pulse = rows.get(alias);
    if (act?.silent && act.id === id && pulse?.id === alias && pulse.man === act.man &&
        !pulse.silent && pulse.timing.from === "pulses" && !pulse.words.length &&
        Number.isFinite(pulse.seconds) && pulse.seconds > 0) ready.set(id, { act, seconds: pulse.seconds });
    else ready.delete(id);
  }
}

export function gesturePairReady(id: string): boolean {
  return gestureSeconds(id) !== undefined;
}

export function gestureSeconds(id: string): number | undefined {
  const pair = ready.get(id);
  return pair && actFileOf(id) === pair.act ? pair.seconds : undefined;
}

/** Read only the cut's baked mouth curves on the original act clock.
 * The same draw works without a player, on a seek, or in a capture. */
export function gestureMouth(world: Readonly<FaceWorld>, tick: number, face: Face, c: ShowcaseConfig,
  lines?: { get(id: string): Performance | null }, stepped = true): Face {
  if (!aliases.size || !lines || face.layers.mouth !== "live") return face;
  const man = face.man, s = world.men[man];
  if (s.lineId || s.faceLineId) return face;
  // Use the same priority as the visible act; a neutral frame can still
  // have a clock. On repeated impacts the older act is reported first.
  const acts = gesturesAtTick(world, man, c, tick);
  const act = face.act ? acts.find(a => a.id === face.act!.id) : acts[0];
  if (!act) return face;
  const alias = aliases.get(act.id);
  if (!alias) return face;
  const silent = lines.get(act.id), file = lines.get(alias);
  if (!silent?.silent || silent.id !== act.id || silent.man !== man ||
      !file || file.id !== alias || file.man !== man || file.silent || file.kind !== "sound" ||
      file.timing.from !== "pulses" || file.words.length) return face;
  const elapsed = (tick - act.since) / c.clock.tickHz;
  if (!(elapsed >= 0 && elapsed < file.seconds)) return face;
  const frame = stepped ? shownFrame(file, 0, Math.floor(elapsed * c.faces.stepHz), c.faces.stepHz)
    : elapsed * file.hz;
  if (!Number.isFinite(frame)) return face;
  let shapes: Face["shapes"] | undefined;
  for (const [name, value] of Object.entries(valuesAt(file, frame))) {
    if (isMouthShape(name, man, c) && value > (face.shapes[name] ?? 0)) {
      shapes ??= { ...face.shapes };
      shapes[name] = value;
    }
  }
  return shapes ? { ...face, shapes } : face;
}
