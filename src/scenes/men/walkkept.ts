// THE WALK KEPT (a TRIAL; the lead's B6137 (3), Dec 11, 2026: "one scratch trial in your own files alone that lowers
// the cost of the walk ... each of the 16 rows ends inside its own clock and the wrists' prints stay word for word").
//
// The pace made a pace on the step (B6106 (2), (4); `pacedTo` in src/scenes/vince/built/man.ts,
// src/scenes/donnie/built/man.ts and src/scenes/men/headsum.ts) hands each step the paced turn of the step before,
// and a drawing got that turn by walking every step of the pace from its first, each time it was drawn: MEASURED on
// 6604b2ff, 25 to 83 readings of the look a drawing where there were 8 to 17, and 16 rows red on their own clocks
// (tests/men.wrists60, tests/men.sipcuts) with no wrist step over 60 mm in any print.
//
// Here the walk is walked ONCE for the same question. What it stood at after each walked step (the paced turn of
// both readings and the turns before read so far) is kept under a KEY, and a later walk with the same key starts at
// the step after the furthest kept one. The numbers handed on are the ones the walk made the first time; nothing is
// eased, rounded or guessed, and the step being drawn is never kept.
//
// THE KEY is everything the walked steps read, BY READING THE CODE (said as reading, not as proof; the measure is
// the sums of three whole nights before and after, WORDS.B6137.3.md on the builder's holds branch):
//   - of the world: its seed; HIS OWN slice, every enumerable field but `head`, `mouth`, `handL`, `handR` (the places
//     of his stand-in, written each puppet step for captions, sound and the table: src/core/world.ts; no file of
//     src/faces or src/scenes/men and neither drawer reads them; `headDrawn` is a read that is not enumerable and is
//     never asked here); world.talk.speaking whole; of world.things.list, in its order, the stamps of every thing
//     that carries `mvSeat` (what `onMove` of reach.ts and of latestep.ts read); world.tick where a number of his
//     slice equals it (both `onMove` ask whether this is the action's first tick);
//   - what the caller adds (`walkIdOf` of the whole): the body's share handed to the faces' reader on this drawing
//     WHERE THE TURN READS IT (`walkShareKey` below; the second trial, B6170), stepped or smooth, which reach is on
//     him, which files of his lines the reader is handed, where his root stands, the config;
//   - the walk's own: the state walked, how he came in, its first step, how deep.
// Numbers are written exactly (a number that is not finite, an undefined and a minus zero each by their own mark).
//
// WHAT HOLDS THE KEY, beside the reading (the lead's B6189 (3), Dec 11, 2026): tests/men.walkempty.test.ts, for the
// reader the game calls (src/scenes/men/headsum.ts): every answer of a whole night the same with the stores of walks
// emptied before each asking; the four fields of his slice stay out of the key on the strength of that row, and it
// stays in the suite. tests/men.walkshare.test.ts, for the body's share. The drawers' stores (the men's
// built/man.ts) have no row of their own; the trials' sums of whole nights are their measure.
//
// NOT IN THE KEY, and so NOT KNOWN to be safe: a config, a table or a file of a line changed in place between two
// drawings of the same world.

import { LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN } from "../../faces/live";

/** The fields of his slice the walk does not read (see above). */
const NOT_READ: ReadonlySet<string> = new Set(["head", "mouth", "handL", "handR"]);
/** The stamps of a move on a thing of the table, as `onMove` reads them (src/scenes/men/reach.ts, src/scenes/men/latestep.ts). */
const STAMPS = ["mvSeat", "mvKind", "mvSince", "mvFirst", "mvNth", "mvOf", "mvFx", "mvFy", "mvFz", "mvTx", "mvTy", "mvTz"] as const;
/** The most keys a store holds (the oldest goes first) and the most steps kept under one key. */
export const WALK_KEYS_MOST = 24;
export const WALK_STEPS_KEPT = 3;
/** The most worlds' keys that hold a number at once; the table is emptied when full, and no number is given twice. */
const WORLDS_MOST = 64;

const exact = (_name: string, v: unknown): unknown =>
  typeof v === "number" ? (Number.isFinite(v) ? (Object.is(v, -0) ? "#-0" : v) : `#${v}`) : v === undefined ? "#u" : v;

/** A number as the key writes it: exactly. */
export const walkNum = (v: number | null | undefined): string => (typeof v !== "number" ? `#${v}` : Object.is(v, -0) ? "-0" : String(v));

/**
 * THE BODY'S SHARE IN THE KEY (the second trial; the lead's B6170 (3), (4), Dec 11, 2026; WORDS.B6170.md on the
 * builder's holds branch). The first trial wrote the four numbers of the body's share (puff, smile, brow and, in a
 * laugh, the mouth's opening) into every key. Through a laugh they differ on every drawing, so no walk of a laugh
 * was ever found again: MEASURED on e9fbd4a3, the five "then laugh" rows of tests/men.sipcuts 35.0 to 43.6 s on
 * clocks of 30 s.
 *
 * A walked step reads of the face the head's turn, the shoulders' turn and the breath, and nothing else. BY READING
 * (said as reading; held by tests/men.walkshare.test.ts and by the sums of the trial, not trusted): in
 * src/faces/live.ts `addsAt` the four numbers go into the shapes of the face alone; the one road from a shape to the
 * head's turn is the jaw in the cap on the head's downward pitch (`downHeadPitchCapDeg`), and that reads the jaw
 * only for a man with a rule in `LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN`. The laugh's first and last tick, which the
 * head's shake and the cap's ease do read, are of his slice and stay in the key.
 *
 * So the share is written for a man WITH a rule (Sal alone today, whom no walk of these files draws) and left out
 * for a man without one. Give Vince or Donnie a rule and his key takes the share again by itself.
 */
export const walkReadsShare = (man: string): boolean => (LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN as Partial<Record<string, unknown>>)[man] !== undefined;
/** The share's part of a key. `share` is asked only where the turn reads it. */
export const walkShareKey = (man: string, laugh: boolean, share: () => { readonly puff: number; readonly smile: number; readonly brow: number; readonly mouthOpen: number }): string => {
  if (!walkReadsShare(man)) return "-";
  const b = share();
  return `${walkNum(b.puff)},${walkNum(b.smile)},${walkNum(b.brow)},${laugh ? walkNum(b.mouthOpen) : "-"}`;
};

/** A man's state as the key writes it: every enumerable field but the four the walk does not read. */
export const walkStateKey = (s: object): string => {
  let out = "";
  for (const name of Object.keys(s)) {
    if (NOT_READ.has(name)) continue;
    out += `${name}=${JSON.stringify((s as Record<string, unknown>)[name], exact)};`;
  }
  return out;
};

/** The world's part of the key for the walks of `man` (see above). */
export const walkWorldKey = (world: { readonly seed: number; readonly men: object; readonly talk?: object }, man: string): string => {
  const w = world as unknown as {
    seed: number;
    men: Record<string, object>;
    talk?: { speaking?: unknown };
    things?: { list?: readonly ({ data?: Record<string, unknown> } | null | undefined)[] };
    tick?: unknown;
  };
  const state = walkStateKey(w.men[man]!);
  const t = w.tick;
  const first = typeof t === "number" && (state.includes(`=${t};`) || state.includes(`:${t},`) || state.includes(`:${t}}`));
  let stamps = "";
  for (const thing of w.things?.list ?? []) {
    const d = thing?.data;
    if (!d || d.mvSeat === undefined) continue;
    for (const name of STAMPS) {
      const v = d[name];
      stamps += `${typeof v}:${typeof v === "number" ? walkNum(v) : String(v)},`;
    }
    stamps += ";";
  }
  return `${walkNum(w.seed)}|${first ? walkNum(t as number) : "-"}|${state}|${JSON.stringify(w.talk?.speaking, exact)}|${stamps}`;
};

let given = 0;
const worlds = new Map<string, number>();
/** A small number for a long key: the same key, the same number, while the table holds it. */
export const walkIdOf = (key: string): number => {
  let id = worlds.get(key);
  if (id === undefined) {
    if (worlds.size >= WORLDS_MOST) worlds.clear();
    id = ++given;
    worlds.set(key, id);
  }
  return id;
};

const things = new WeakMap<object, number>();
/** A number for an object by what it IS, not by what it holds; 0 for none. */
export const walkObjId = (o: object | null | undefined): number => {
  if (!o) return 0;
  let id = things.get(o);
  if (id === undefined) {
    id = ++given;
    things.set(o, id);
  }
  return id;
};

/** A thing that stands somewhere under its parents (a three.js Object3D is one). */
export interface WalkPlaced {
  readonly position: { readonly x: number; readonly y: number; readonly z: number };
  readonly quaternion: { readonly x: number; readonly y: number; readonly z: number; readonly w: number };
  readonly scale: { readonly x: number; readonly y: number; readonly z: number };
  readonly parent: WalkPlaced | null;
}
/** Where a man's root stands, as the key writes it: its own place, turn and size and those of every parent over it. Nothing is written. */
export const walkPlaceKey = (root: WalkPlaced): string => {
  let out = "";
  for (let at: WalkPlaced | null = root; at; at = at.parent) {
    const p = at.position, q = at.quaternion, z = at.scale;
    out += `${walkNum(p.x)},${walkNum(p.y)},${walkNum(p.z)},${walkNum(q.x)},${walkNum(q.y)},${walkNum(q.z)},${walkNum(q.w)},${walkNum(z.x)},${walkNum(z.y)},${walkNum(z.z)};`;
  }
  return out;
};

/** What a walk stood at after step `m`: the paced turn of the second and of the first reading, and the turns before read so far. */
export interface WalkStood {
  readonly m: number;
  readonly was: number | undefined;
  readonly was1: number | undefined;
  readonly befores: readonly (readonly [string, number])[];
}

export interface WalkKept {
  /** The furthest kept step of `key` that is no later than `most`; null: none. */
  from(key: string, most: number): WalkStood | null;
  /** Keeps what the walk of `key` stands at after step `m`. */
  keep(key: string, m: number, was: number | undefined, was1: number | undefined, befores: ReadonlyMap<string, number>): void;
  clear(): void;
}

/** One man's store of walks. */
export const makeWalkKept = (): WalkKept => {
  const kept = new Map<string, WalkStood[]>();
  return {
    from: (key, most) => {
      const list = kept.get(key);
      if (!list) return null;
      let best: WalkStood | null = null;
      for (const e of list) if (e.m <= most && (!best || e.m > best.m)) best = e;
      return best;
    },
    keep: (key, m, was, was1, befores) => {
      let list = kept.get(key);
      if (!list) {
        if (kept.size >= WALK_KEYS_MOST) kept.delete(kept.keys().next().value as string);
        list = [];
        kept.set(key, list);
      }
      const at = list.findIndex((e) => e.m === m);
      if (at >= 0) list.splice(at, 1);
      list.push({ m, was, was1, befores: [...befores] });
      if (list.length > WALK_STEPS_KEPT) list.shift();
    },
    clear: () => kept.clear(),
  };
};
