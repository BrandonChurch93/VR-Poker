// SCRATCH READERS OF THE MOUTHS' DRAW, made again Dec 7, 2026 (the lead's B2180 (5)); readings, not tools of the
// branch: they set no bar and mend nothing (B2080 (5)). THE JAW'S CHANNEL only (B1981 (5)). The rest band (5 of 255),
// the 0.003 of "the same", the 0.2 / 0.5 / 1.0 mm of the lips are the sound owner's numbers and no bar (B2097 (1)).
// How a mouth looks: UNKNOWN. Shared by the five readers beside this file.
import fs from "node:fs";
export const BAND = 5 / 255;
export const r3 = (x) => (x === null || x === undefined ? null : Math.round(x * 1000) / 1000);
export const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
/** A face file's channel, frame by frame, 0 to 1 (src/faces/performance.ts: a held whole number, or base64 bytes). */
export const curveOf = (face, name) => {
  const c = face.curves?.[name];
  if (c === undefined) return null;
  if (typeof c === "number") return new Array(face.frames).fill(c / 255);
  return [...Buffer.from(c, "base64")].map((b) => b / 255);
};
/** Every channel of a face file at one frame, as weights by name. */
export const weightsAt = (face, frame, curves) => { const w = {}; for (const [n, c] of curves) w[n] = c[Math.max(0, Math.min(face.frames - 1, frame))]; return w; };
/** The drawn jaw, frame by frame: from a clip's state file (done[].mouths) or from a kept cut of it ({ frames: [{ frame, jaw }] }). */
export const drawnJaw = (file) => {
  const j = readJson(file), m = new Map();
  if (Array.isArray(j.frames)) for (const f of j.frames) m.set(f.frame, f.jaw);
  else for (const c of j.done ?? []) for (const x of c.mouths ?? []) m.set(x.frame, x.jaw);
  return m;
};
/** Each man's lowest drawn jaw: his rest. */
export const restOf = (frames) => { const rest = {}; for (const jaw of frames.values()) for (const [man, v] of Object.entries(jaw ?? {})) if (typeof v === "number") rest[man] = Math.min(rest[man] ?? Infinity, v); return rest; };
export const arg = (name, fallback = null) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : fallback; };
