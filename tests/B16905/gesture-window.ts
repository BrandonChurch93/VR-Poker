// Private file/clock diagnostic only. Not imported by the player or capture.
import type { ShowcaseConfig } from "../../src/core/config";
import type { SpokenLine } from "../../src/core/world";
import { valuesAt } from "../../src/faces/performance";
import { shownFrame } from "../../src/faces/step";
import type { Performance } from "../../src/faces/types";
import { gestureAliases, type Acceptance } from "../../src/sound/gesture-approval";

// Only the pulse, not a preset, cigar, brow or held lip shape, counts.
// A supplied baseline must be an observed face before gestureMouth.
type Base = (age: number, phase: number | null, shape: string) => number;
export function probe(a: Acceptance, p: Performance, c: ShowcaseConfig, base: Base = () => 0) {
  const hz = c.clock.tickHz, stepHz = c.faces.stepHz, per = hz / stepHz;
  if (gestureAliases([a]).get(a.id) !== p.id || p.man !== a.man || p.kind !== "sound" ||
      p.silent || p.words.length || p.timing.from !== "pulses" || p.hz !== hz ||
      !Number.isInteger(per) || p.steps.hz !== stepHz || p.steps.per !== per ||
      !Number.isFinite(p.seconds) || p.seconds <= 0 || p.frames !== Math.round(p.seconds * hz) + 1) return;
  const shape = a.id === "F1.38" || a.id === "F1.39" ? "mouthPucker" : "jawOpen";
  const bytes = p.curves[shape];
  if (!(bytes instanceof Uint8Array) || bytes.length !== p.frames || bytes[0] || bytes.at(-1)) return;
  // Phase zero is the actual gestureMouth clock, relative to the act.
  // Other phases show sensitivity to a hypothetical global grid only.
  for (let phase = 0; phase < per; phase++) {
    const picks = p.steps.picks[phase];
    if (!picks || picks.length !== Math.ceil((p.frames + phase) / per) ||
        [...picks].some(d => !/^\d$/.test(d) || Number(d) >= per)) return;
  }
  function first(phase: number | null): number | null {
    for (let age = 0; age / hz < p.seconds; ++age) {
      const elapsed = age / hz;
      const frame = phase === null ? elapsed * p.hz :
        shownFrame(p, phase, phase === 0 ? Math.floor(elapsed * stepHz) : Math.floor((age + phase) / per), stepHz);
      if (valuesAt(p, frame)[shape]! > base(age, phase, shape)) return age;
    }
    return null;
  }
  return { shape, smooth: first(null), stepped: Array.from({ length: per }, (_, i) => first(i)) };
}

type Probe = ReturnType<typeof probe>;
// Exclusive end in *published* ticks, never an inclusive count. A file
// opportunity is not proof that the draw ran, or that the pulse was seen.
export function windowFit(p: Probe, endAge: number | null) {
  if (!p || endAge === null || !Number.isSafeInteger(endAge) || endAge < 0) return "unknown";
  const fits = (age: number | null) => age !== null && age < endAge;
  const smooth = fits(p.smooth), stepped = fits(p.stepped[0] ?? null);
  return smooth && stepped ? "both fit" : smooth || stepped ? "mode dependent" : "neither fits";
}

// At an otherwise eligible onset only. Do not admit a queued trigger,
// a game step or a guessed future action as a speech reservation.
export function bookedWindow(p: Probe, published: number, coming: readonly SpokenLine[]) {
  if (!Number.isSafeInteger(published) || published < 0) return "unknown";
  let first = Infinity;
  for (const line of coming) {
    if (line.cutTick !== null || line.what !== "line" || !line.lineId ||
        !Number.isSafeInteger(line.startTick) || !Number.isSafeInteger(line.endTick) ||
        line.startTick < published || line.endTick <= line.startTick) continue;
    first = Math.min(first, line.startTick + 1); // engine.step publishes N+1
  }
  return windowFit(p, Number.isSafeInteger(first) ? first - published : null);
}
