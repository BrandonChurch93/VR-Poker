// Writes and reads a row's performance file (FORMAT.md) and works out which frame each step shows.
export const FORMAT_VERSION = 1;
const RANK = ["closed", "teeth", "open", "rest"];

/** Which frame each step shows, for one place the line can start on the step grid (FORMAT.md, section 4). */
export function picksFor(marks, frames, per, phase) {
  const steps = Math.ceil((frames + phase) / per);
  const last = frames - 1;
  const lo = (s) => Math.max(0, s * per - phase), hi = (s) => Math.min(last, s * per - phase + per - 1);
  const shown = new Array(steps).fill(null);
  for (const kind of RANK) {
    for (const [k, first, lastFrame, best] of marks) {
      if (k !== kind) continue;
      for (let s = Math.floor((first + phase) / per); s <= Math.floor((lastFrame + phase) / per) && s < steps; s++) {
        if (s < 0 || shown[s] !== null) continue;
        const a = Math.max(first, lo(s)), b = Math.min(lastFrame, hi(s));
        if (a > b) continue;
        shown[s] = Math.max(a, Math.min(b, best));
        break;
      }
    }
  }
  for (let s = 0; s < steps; s++) if (shown[s] === null) shown[s] = Math.max(lo(s), Math.min(hi(s), s * per - phase + Math.floor(per / 2)));
  shown[steps - 1] = last; // the last step always shows the resting mouth
  return shown.map((f, s) => String(f - (s * per - phase))).join("");
}

/** The frame a step shows, read from a file. The same sum the player makes. */
export function shownFrame(file, phase, step) {
  const d = Number(file.steps.picks[phase][step]);
  return Math.max(0, Math.min(file.frames - 1, step * file.steps.per - phase + d));
}

/** Every closure must have a step of its own that shows a frame inside it. Returns the faults (none: []). */
export function closuresKeptAfterStepping(file) {
  const faults = [];
  for (let phase = 0; phase < file.steps.per; phase++) {
    const picks = file.steps.picks[phase];
    const taken = new Set();
    for (const [kind, first, last] of file.marks) {
      if (kind !== "closed") continue;
      let found = -1;
      for (let s = 0; s < picks.length; s++) { if (taken.has(s)) continue; const f = shownFrame(file, phase, s); if (f >= first && f <= last) { found = s; break; } }
      if (found < 0) faults.push({ phase, closure: [first, last] }); else taken.add(found);
    }
  }
  return faults;
}

export function encodeCurve(values) {
  const bytes = Buffer.alloc(values.length);
  for (let i = 0; i < values.length; i++) bytes[i] = Math.max(0, Math.min(255, Math.round(values[i] * 255)));
  const first = bytes[0];
  if (bytes.every((b) => b === first)) return first;
  return bytes.toString("base64");
}

/** A curve of a file as numbers 0 to 1, one a frame. */
export function decodeCurve(value, frames) {
  if (typeof value === "number") return new Float64Array(frames).fill(value / 255);
  const bytes = Buffer.from(value, "base64");
  if (bytes.length !== frames) throw new Error(`a curve holds ${bytes.length} frames, the file says ${frames}`);
  return Float64Array.from(bytes, (b) => b / 255);
}

/** The text of a file: one line, keys in the order of FORMAT.md, so the same input gives the same bytes. */
export function fileText(file) {
  const order = ["v", "id", "man", "kind", "silent", "seconds", "hz", "frames", "timing", "made", "curves", "words", "marks", "steps", "accents", "mood", "looks"];
  const out = {};
  for (const k of order) { if (!(k in file)) throw new Error(`the file lacks ${k}`); out[k] = file[k]; }
  return JSON.stringify(out) + "\n";
}
