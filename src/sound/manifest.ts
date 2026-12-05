// The list of the sound files that ship (public/audio/manifest.json, written by the owner of
// pipeline/sound/). Two sets of the same sounds: the first in the format the game loads, the second
// in its second choice (audio/FORMAT.json, `game`; kit/addenda/005, road A). The shape, as the lead
// gave it on Dec 2, 2026:
//   { version,
//     sets:  { first: { dir, ext, mime, probe }, second: { dir, ext, mime, probe } },
//     items: { "<sound id or line id>": { kind: "sound" | "loop" | "line" | "music",
//                pieces: [ { file, seconds, loop: null | { start, end } } ] } } }
// `file` and `probe` are paths inside a set's folder, without the extension. `seconds` is the measured
// length: the game times a line by it and never by the audio clock (kit/12-SOUND.md, section 8).
// A piece may also carry `lufs` (its measured loudness) and `peakDb`; both are optional. A piece that
// plays through a speaker's band carries `lufsAfterBand` too (addendum 011).
// An item may carry `firstLoad: false` (the music does): it is never fetched in the first load, the
// one the player waits for at the button (src/sound/loader.ts).
import { plannedBook, type Book } from "./book";

export type SetName = "first" | "second";
export const SET_NAMES: readonly SetName[] = ["first", "second"];
export interface SoundSet {
  dir: string;
  ext: string;
  mime: string;
  probe: string;
}
export interface Piece {
  file: string;
  seconds: number;
  /** A loop shipped wrapped plays only this stretch round and round, in seconds; null plays the whole file. */
  loop: { start: number; end: number } | null;
  lufs?: number;
  peakDb?: number;
  /** The loudness after the speaker's band the piece plays through (addendum 011); only such a piece has it. */
  lufsAfterBand?: number;
}
/** One word of a line: when it starts and ends, in seconds from the top of the line's file. */
export interface WordTime {
  w: string;
  start: number;
  end: number;
}
/** A wordless sound heard before the first timed word of a line (B856 (6)). */
export interface WordlessStart {
  start: number;
  end: number;
  heard: string;
}
/**
 * The timing of a voice line, as the list carries it (pipeline/sound writes it; nothing is worked out
 * here). `passed`: the list's own word that the times were checked and hold. `sound`: the checked
 * start and end of the voice's sound in the file, in seconds, or null when the list has none.
 */
export interface LineTiming {
  passed: boolean;
  /** The list's own sentence of how the times stand ("timed again", "no words", ...). */
  state: string;
  /** Who made the times ("the forced aligner", ...). */
  by: string;
  sound: { from: number; to: number } | null;
  /** Seconds from the start of the sound to the first word, or null when the list has none. */
  firstWordAfterSound: number | null;
  /** Optional wordless sound before the first word (e.g. a laugh heard over [start, end]). */
  wordlessStart?: WordlessStart;
  /** The words in the order they are said. Empty when the line has none or they could not be placed. */
  words: WordTime[];
}
export type ItemKind = "sound" | "loop" | "line" | "music";
export interface Item {
  kind: ItemKind;
  pieces: Piece[];
  /** False: never fetched in the first load. Not given: the loader's own order decides. */
  firstLoad?: false;
  /** A voice line's word times and checked start and end, when the list carries them. */
  timing?: LineTiming;
}
export interface Manifest {
  version: number;
  sets: Partial<Record<SetName, SoundSet>>;
  items: Record<string, Item>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const KINDS: readonly string[] = ["sound", "loop", "line", "music"];
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** The timing of a line as the list wrote it, or null when it cannot be read. A word that cannot be read is named. */
const readTiming = (id: string, raw: unknown, problems: string[]): LineTiming | null => {
  if (!isObject(raw) || typeof raw.passed !== "boolean") {
    problems.push(`${id}: a timing that cannot be read; the line has none`);
    return null;
  }
  const s = raw.sound;
  const sound = isObject(s) && isNumber(s.from) && isNumber(s.to) && s.to >= s.from ? { from: s.from, to: s.to } : null;
  const words: WordTime[] = [];
  for (const w of Array.isArray(raw.words) ? (raw.words as unknown[]) : []) {
    if (isObject(w) && typeof w.w === "string" && isNumber(w.start) && isNumber(w.end) && w.end >= w.start) words.push({ w: w.w, start: w.start, end: w.end });
    else problems.push(`${id}: a word without its text or its times is left out`);
  }
  let wordlessStart: WordlessStart | undefined;
  if (raw.wordlessStart !== undefined && raw.wordlessStart !== null) {
    const ws = raw.wordlessStart;
    if (isObject(ws) && isNumber(ws.start) && isNumber(ws.end) && ws.end > ws.start && ws.start >= 0 && typeof ws.heard === "string") {
      wordlessStart = { start: ws.start, end: ws.end, heard: ws.heard };
    } else {
      problems.push(`${id}: a wordlessStart without valid start, end and heard is left out`);
    }
  }
  return {
    passed: raw.passed,
    state: typeof raw.state === "string" ? raw.state : "",
    by: typeof raw.by === "string" ? raw.by : "",
    sound,
    firstWordAfterSound: isNumber(raw.firstWordAfterSound) ? raw.firstWordAfterSound : null,
    ...(wordlessStart ? { wordlessStart } : {}),
    words,
  };
};

/**
 * Reads a manifest as it came off the wire. Never throws: what cannot be read is left out and named
 * in `problems`, and the game goes on without that sound.
 */
export const readManifest = (raw: unknown): { manifest: Manifest; problems: string[] } => {
  const problems: string[] = [];
  const manifest: Manifest = { version: 0, sets: {}, items: {} };
  if (!isObject(raw)) return { manifest, problems: ["the sound list is not an object"] };
  manifest.version = typeof raw.version === "number" ? raw.version : 0;
  const sets = isObject(raw.sets) ? raw.sets : {};
  for (const name of SET_NAMES) {
    const s = sets[name];
    if (!isObject(s)) continue;
    if (typeof s.dir !== "string" || typeof s.ext !== "string" || typeof s.probe !== "string") {
      problems.push(`set ${name}: dir, ext and probe must be text`);
      continue;
    }
    manifest.sets[name] = { dir: s.dir, ext: s.ext.replace(/^\./, ""), mime: typeof s.mime === "string" ? s.mime : "", probe: s.probe };
  }
  if (!manifest.sets.first && !manifest.sets.second) problems.push("the sound list names no set");
  const items = isObject(raw.items) ? raw.items : {};
  for (const [id, item] of Object.entries(items)) {
    if (!isObject(item) || !KINDS.includes(item.kind as string) || !Array.isArray(item.pieces)) {
      problems.push(`${id}: not an item with a kind and pieces`);
      continue;
    }
    const pieces: Piece[] = [];
    for (const p of item.pieces as unknown[]) {
      if (!isObject(p) || typeof p.file !== "string" || typeof p.seconds !== "number" || !(p.seconds > 0)) {
        problems.push(`${id}: a piece without a file or a measured length`);
        continue;
      }
      const l = p.loop;
      const loop = isObject(l) && typeof l.start === "number" && typeof l.end === "number" && l.end > l.start && l.start >= 0 ? { start: l.start, end: l.end } : null;
      if (l != null && !loop) problems.push(`${id}: loop points that cannot be read; the whole file loops`);
      const piece: Piece = { file: p.file, seconds: p.seconds, loop };
      if (typeof p.lufs === "number") piece.lufs = p.lufs;
      if (typeof p.peakDb === "number") piece.peakDb = p.peakDb;
      if (typeof p.lufsAfterBand === "number") piece.lufsAfterBand = p.lufsAfterBand;
      pieces.push(piece);
    }
    const timing = item.kind === "line" && item.timing !== undefined ? readTiming(id, item.timing, problems) : null;
    if (pieces.length) manifest.items[id] = { kind: item.kind as ItemKind, pieces, ...(item.firstLoad === false ? { firstLoad: false as const } : {}), ...(timing ? { timing } : {}) };
    else problems.push(`${id}: no piece that can be read`);
  }
  return { manifest, problems };
};

const withExt = (file: string, ext: string) => (file.toLowerCase().endsWith(`.${ext.toLowerCase()}`) ? file : `${file}.${ext}`);
const join = (...parts: string[]) =>
  parts
    .filter((p) => p !== "")
    .map((p, i) => (i === 0 ? p.replace(/\/+$/, "") : p.replace(/^\/+|\/+$/g, "")))
    .join("/");

/**
 * The address of a set's folder. `dir` is read from the folder the manifest lies in ("opus"), or,
 * when it is written from the repo or the site ("public/audio/opus", "audio/opus"), from the site.
 */
export const setFolder = (set: SoundSet, manifestUrl: string): string => {
  const folder = manifestUrl.includes("/") ? manifestUrl.slice(0, manifestUrl.lastIndexOf("/")) : "";
  const dir = set.dir.replace(/^\.\//, "").replace(/^public\//, "");
  if (dir.startsWith("/")) return dir.replace(/\/+$/, "");
  if (dir.startsWith("audio/") || dir === "audio") {
    // The site's own folder is the one the manifest's "audio" folder lies in.
    const site = folder.replace(/\/?audio$/, "");
    return join(site, dir) || dir;
  }
  return join(folder, dir) || dir;
};
export const urlOfFile = (manifest: Manifest, setName: SetName, file: string, manifestUrl: string): string | null => {
  const set = manifest.sets[setName];
  return set ? join(setFolder(set, manifestUrl), withExt(file, set.ext)) : null;
};
export const urlOfProbe = (manifest: Manifest, setName: SetName, manifestUrl: string): string | null => {
  const set = manifest.sets[setName];
  return set ? urlOfFile(manifest, setName, set.probe, manifestUrl) : null;
};

/** A line's measured length, from the list alone. Undefined: the line has no voice file. */
export const lineSecondsFrom = (manifest: Manifest) => (lineId: string): number | undefined => {
  const item = manifest.items[lineId];
  return item && item.kind === "line" ? item.pieces[0]?.seconds : undefined;
};

/** A line's word times and checked start and end, from the list alone. Undefined: the list carries none for it. */
export const lineTimingFrom = (manifest: Manifest) => (lineId: string): LineTiming | undefined => {
  const item = manifest.items[lineId];
  return item && item.kind === "line" ? item.timing : undefined;
};

/**
 * The pieces that ship, for choosing one (src/sound/log.ts, useBook). Where every piece of a sound
 * carries its measured peak (`peakDb`) they run from the lowest peak to the highest; otherwise in the
 * order they were cut. The order is by `peakDb` and by nothing else: a piece's `lufs` sets its level
 * (src/sound/levels.ts) and never its place in this order, so the piece a night chooses, and with it
 * the log of the night, is the same before and after the list gains `lufs` on its pieces
 * (tests/livesound.ranking.test.ts). A sound with no shipped file keeps the planner's count, so the
 * log of a night does not change when a file arrives late.
 */
export const bookFromManifest = (manifest: Manifest): Book => {
  const made = new Map<string, readonly number[]>();
  return {
    ranked(id) {
      let r = made.get(id);
      if (r) return r;
      const item = manifest.items[id];
      if (!item || item.kind === "line" || item.kind === "music") r = plannedBook.ranked(id);
      else {
        const order = item.pieces.map((_, i) => i);
        const level = (i: number) => item.pieces[i].peakDb;
        if (order.every((i) => level(i) !== undefined)) order.sort((a, b) => (level(a) as number) - (level(b) as number) || a - b);
        r = order;
      }
      made.set(id, r);
      return r;
    },
  };
};
