import type { ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import { gesturesAt, type Gesture } from "./gesture-cue";
import { laughSoundAt } from "./laugh-sound";
import { isMouthShape } from "./names";
import { valuesAt } from "./performance";
import type { Face, FaceWorld, Performance } from "./types";

// Private playback only: nothing enters World, faceAt, a pose lookup or a capture.
interface Pulse {
  world: Readonly<World>;
  act: Gesture;
  alias: string;
  onset: number;
  audible: () => boolean;
}
const attached = new WeakMap<Readonly<FaceWorld>, Pulse>();

export function attachPulse(pulse: Pulse) {
  const { world } = pulse;
  attached.set(world, pulse);
  return () => {
    if (attached.get(world) === pulse) attached.delete(world);
  };
}

/** Final live draw only. The private voice starts on the draw that attached
 * it, not necessarily the act's first tick (notably a raw F1.42 impact). */
export function gestureMouth(world: Readonly<FaceWorld>, tick: number, face: Face, c: ShowcaseConfig,
  lines?: { get(id: string): Performance | null }): Face {
  const pulse = attached.get(world);
  if (!pulse || pulse.act.man !== face.man || !lines || face.layers.mouth !== "live") return face;
  const { world: w, act, alias, onset } = pulse;
  const s = w.men[act.man];
  if (tick !== w.tick || tick < onset || w.mode !== "live" || w.ui.screen !== "seated" ||
      !w.game.started || w.game.over || w.game.view?.nightOver || s.lineId || s.faceLineId ||
      w.talk.speaking.length || w.talk.started.length || !pulse.audible() ||
      !gesturesAt(w, act.man, c).some(g => g.id === act.id && g.since === act.since)) return face;
  const file = lines.get(alias);
  const t = (tick - onset) / c.clock.tickHz;
  if (!file?.sound || file.id !== alias || file.man !== act.man || file.silent ||
      file.timing.from !== "pulses" || file.words.length || !(t < file.seconds && t < file.sound.seconds)) return face;
  const weight = laughSoundAt(file.sound, t).jaw;
  if (!(weight > 0)) return face;
  // Scale only the cut's own mouth channels. A whistle need not have
  // jawOpen, and a quiet gap must not become a generic talking pose.
  const shapes = { ...face.shapes };
  for (const [name, value] of Object.entries(valuesAt(file, t * file.hz))) {
    if (isMouthShape(name, act.man, c)) shapes[name] = Math.max(shapes[name] ?? 0, value * weight);
  }
  return { ...face, shapes };
}
