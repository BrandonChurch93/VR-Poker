import { decodeCurve, encodeCurve } from "../../faces/lib/format.mjs";
import { PITCH, voicedFrames } from "./pitch.mjs";

const amplitude = db => 10 ** (db / 20);
const onset = amplitude(-30), quiet = amplitude(-36), release = amplitude(-40);
const dropoutSeconds = .060;
function rms(samples) {
  let sum = 0;
  for (const x of samples) sum += x * x;
  return Math.sqrt(sum / samples.length);
}

// Private pulse alias only. A merged accent can leave Sal's voiced attack
// at rest. The first authored movement takes over permanently, including
// its release and any later rests. No words, phonemes or accents move.
export function voicedAttack(file, voice) {
  if (file.id !== "F1.07" || file.man !== "Sal" || file.kind !== "sound" ||
      file.silent || file.words.length || file.made.route !== "pulses" ||
      file.timing.from !== "pulses" || !voice || file.curves.jawOpen == null) return file;
  const { samples, rate } = voice;
  const width = Math.round(PITCH.frameSeconds * rate);
  const jaw = decodeCurve(file.curves.jawOpen, file.frames);
  let lastPitch = -Infinity, quietCandidate = false, changed = false, clearSince = 0;
  for (let f = 1; f < file.frames - 1 && jaw[f] === 0; f++) {
    const end = Math.round(f * rate / file.hz);
    if (end > samples.length) break;
    // Closure vetoes both visible motion and reuse of pre-closure evidence.
    if (file.marks.some(([kind, first, last]) => kind !== "open" && first <= f && f <= last)) {
      clearSince = end;
      lastPitch = -Infinity;
      quietCandidate = false;
      continue;
    }
    if (end - width < clearSince) continue;
    // A loud click or the tail of the previous vowel is not an onset.
    // Require energy throughout the trailing pitch window, not just its sum.
    const w = samples.subarray(end - width, end);
    const level = rms(w);
    let floor = Infinity;
    for (let i = 0; i < 4; i++) {
      floor = Math.min(floor, rms(w.subarray(Math.floor(width * i / 4), Math.floor(width * (i + 1) / 4))));
    }
    if (floor < release) {
      lastPitch = -Infinity;
      quietCandidate = false;
      continue;
    }
    const held = end - lastPitch <= dropoutSeconds * rate;
    // Pass ONLY prior PCM: voicedFrames otherwise consults the whole cut.
    // A quiet start needs repeated pitch; a held vowel can survive short
    // losses of periodicity but cannot coast through silence or steady noise.
    const pitched = level >= quiet && voicedFrames(w, rate).length > 0;
    if (pitched && (held || level >= onset || quietCandidate)) lastPitch = end;
    quietCandidate = pitched;
    if (end - lastPitch > dropoutSeconds * rate) continue;
    // Soft support below the accent, scaled by measured RMS.
    jaw[f] = Math.min(.04, .6 * level);
    changed = true;
  }
  return changed ? { ...file, curves: { ...file.curves, jawOpen: encodeCurve(jaw) } } : file;
}
