import { decodeCurve, encodeCurve } from "../../faces/lib/format.mjs";
import { PITCH, voicedFrames } from "./pitch.mjs";

// Sal's wordless "bah": merging adjacent accent peaks can discard the vowel's
// attack. Keep the accent and all its frames; give only the preceding rest
// a small opening when the PCM already contains a voiced, audible signal.
export function supportAttack(file, { samples, rate }) {
  if (file.id !== "F1.07" || file.man !== "Sal" || file.kind !== "sound" || file.silent ||
      file.words.length || file.made.route !== "pulses" || file.curves.jawOpen == null) return file;
  const jaw = decodeCurve(file.curves.jawOpen, file.frames);
  const width = Math.round(PITCH.frameSeconds * rate);
  const hop = Math.round(rate / file.hz);
  let changed = false;
  for (let f = 1; f < file.frames - 1 && !jaw[f]; f++) {
    const end = Math.round(f * rate / file.hz);
    if (end > samples.length) break;
    if (end < width || file.marks.some(([kind, first, last]) =>
      kind !== "open" && first <= f && f <= last)) continue;
    // Gate on the latest frame as well as pitch: a trailing 40 ms window
    // alone could still carry a vowel across a stop. No whole-cut median.
    let power = 0;
    for (let i = end - hop; i < end; i++) power += samples[i] ** 2;
    const rms = Math.sqrt(power / hop);
    if (rms < 10 ** (-30 / 20) || !voicedFrames(samples.subarray(end - width, end), rate).length) continue;
    // Cap at the soft leading edge of Sal's pulse, not its accent height.
    jaw[f] = Math.min(.04, .4 * rms);
    changed = true;
  }
  return changed ? { ...file, curves: { ...file.curves, jawOpen: encodeCurve(jaw) } } : file;
}
