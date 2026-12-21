import type { ShowcaseConfig } from "../core/config";
import { gestureAliases } from "../sound/gesture-approval";
import { gesturesAtTick } from "./gesture-cue";
import { isMouthShape } from "./names";
import { valuesAt } from "./performance";
import { shownFrame } from "./step";
import type { Face, FaceWorld, Performance } from "./types";

const aliases = gestureAliases();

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
