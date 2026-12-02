// READING A PERFORMANCE FILE (pipeline/faces/FORMAT.md, format 1). The file is the pipeline's; this
// only reads it. Nothing here reads a letter time or a word time: `words` is passed through.
import type { ManName } from "../game/events";
import type { Accent, Mark, MoodSpan, Performance } from "./types";

export const FORMAT_VERSION = 1;

const bytesOf = (text: string): Uint8Array => {
  const raw = atob(text);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
};

const MARKS = ["closed", "teeth", "open", "rest"];
const ACCENTS = ["nod", "lift", "beat", "brow"];

/**
 * The file's JSON as a Performance, or null (with a note) when it is not format 1 or does not hold
 * together. A row whose file is refused plays as a row with no file: a resting mouth.
 */
export const readPerformance = (json: unknown, note: (words: string) => void = (w) => console.warn(w)): Performance | null => {
  const j = json as Record<string, any> | null;
  if (!j || typeof j !== "object") return null;
  const id = String(j.id ?? "?");
  const refuse = (why: string): null => {
    note(`faces: the performance file of ${id} is not played: ${why}`);
    return null;
  };
  if (j.v !== FORMAT_VERSION) return refuse(`format ${String(j.v)}, this player reads ${FORMAT_VERSION}`);
  const frames = Number(j.frames);
  const hz = Number(j.hz);
  if (!Number.isInteger(frames) || frames < 1 || !(hz > 0)) return refuse("no frames or no rate");
  const curves: Record<string, Uint8Array | number> = {};
  for (const [name, value] of Object.entries((j.curves ?? {}) as Record<string, unknown>)) {
    if (typeof value === "number") {
      if (!Number.isInteger(value) || value < 0 || value > 255) return refuse(`the held value of ${name} is not a whole number 0 to 255`);
      curves[name] = value;
    } else if (typeof value === "string") {
      let bytes: Uint8Array;
      try {
        bytes = bytesOf(value);
      } catch {
        return refuse(`the curve of ${name} is not base64`);
      }
      if (bytes.length !== frames) return refuse(`the curve of ${name} has ${bytes.length} frames, the file says ${frames}`);
      curves[name] = bytes;
    } else return refuse(`the curve of ${name} is neither a string nor a number`);
  }
  const marks: Mark[] = [];
  for (const m of (j.marks ?? []) as unknown[][]) {
    if (!MARKS.includes(String(m[0]))) continue; // a kind this player does not know is left alone
    marks.push({ kind: m[0] as Mark["kind"], first: Number(m[1]), last: Number(m[2]), best: Number(m[3]) });
  }
  const accents: Accent[] = [];
  for (const a of (j.accents ?? []) as unknown[][]) {
    if (!ACCENTS.includes(String(a[0]))) continue;
    accents.push({ kind: a[0] as Accent["kind"], frame: Number(a[1]), amount: Number(a[2]), rise: Number(a[3]), fall: Number(a[4]) });
  }
  const mood: MoodSpan[] = ((j.mood ?? []) as unknown[][]).map((m) => ({ frame: Number(m[0]), name: String(m[1]), strength: Number(m[2]) }));
  const steps = j.steps ?? {};
  return {
    v: 1,
    id,
    man: j.man as ManName,
    kind: String(j.kind ?? "line"),
    silent: j.silent === true,
    seconds: Number(j.seconds),
    hz,
    frames,
    timing: { from: String(j.timing?.from ?? "unknown"), checked: j.timing?.checked === true },
    curves,
    words: ((j.words ?? []) as [number, number, string][]).map((w) => [Number(w[0]), Number(w[1]), String(w[2])]),
    marks,
    steps: { hz: Number(steps.hz ?? 0), per: Number(steps.per ?? 0), picks: Array.isArray(steps.picks) ? steps.picks.map(String) : [] },
    accents,
    mood,
    looks: ((j.looks ?? []) as number[][]).map((l) => [Number(l[0]), Number(l[1])]),
  };
};

/** The value of one shape at a whole frame, 0 to 1. A shape the file does not list gives undefined. */
export const curveAt = (p: Performance, name: string, frame: number): number | undefined => {
  const c = p.curves[name];
  if (c === undefined) return undefined;
  if (typeof c === "number") return c / 255;
  return c[Math.max(0, Math.min(p.frames - 1, frame))]! / 255;
};

/** Every shape the file lists, at a frame. A frame between two whole ones gives a straight blend (smooth play). */
export const valuesAt = (p: Performance, frame: number): Record<string, number> => {
  const f = Math.max(0, Math.min(p.frames - 1, frame));
  const a = Math.floor(f);
  const b = Math.min(p.frames - 1, a + 1);
  const k = f - a;
  const out: Record<string, number> = {};
  for (const name in p.curves) {
    const c = p.curves[name]!;
    out[name] = typeof c === "number" ? c / 255 : (c[a]! * (1 - k) + c[b]! * k) / 255;
  }
  return out;
};

/** The marked closure a frame lies in, or null. */
export const closedAt = (p: Performance, frame: number): Mark | null => {
  for (const m of p.marks) if (m.kind === "closed" && frame >= m.first && frame <= m.last) return m;
  return null;
};

/** The mood at a frame, or null. */
export const moodAt = (p: Performance, frame: number): MoodSpan | null => {
  let found: MoodSpan | null = null;
  for (const m of p.mood) if (m.frame <= frame) found = m;
  return found;
};

/** True when the line marks a look on this frame: the file's lids win there (kit/14, section 6, last point). */
export const lookMarkedAt = (p: Performance, frame: number): boolean => p.looks.some(([a, b]) => frame >= a && frame <= b);
