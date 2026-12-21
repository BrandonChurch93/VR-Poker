// THE EVENT LOG, the one truth of the game's sound (kit/12-SOUND.md, section 8). Every sound and
// line the game asks for becomes a row of world.sound.events, in live and in capture alike: the tick,
// the id, the piece chosen, the place and the level. Live playing (src/sound/player.ts) and
// `npm run mix` both read these rows and nothing else.
//
// A system that sees a thing happen calls `sounding(world, ctx, { id, ... })` with how hard or how
// fast it happened. Which piece plays and at what level then follow by rule and by the seeded
// streams "sound.piece.<id>" and "sound.level.<id>": never Math.random, never a wall clock, never the
// audio clock. Nothing reads the log to decide anything in the game.
import { addSound, type Ctx, type SoundEvent, type Vec3, type World } from "../core/world";
import { plannedBook, SOUND, type Book } from "./book";
import { trimDbOf } from "./levels";
import { placeOf } from "./places";
import { TUNING } from "./tuning";

/** What the log itself says is sounding now: rebuilt from the rows alone, so it is no state of its own. */
export interface LogIndex {
  upTo: number;
  /** The piece each id played last. */
  lastPiece: Map<string, number>;
  /** Keyed loops and music that were started and not stopped: the row that started each, with its gain now. */
  open: Map<string, { id: string; tick: number; gain: number; loop: boolean; kind: SoundEvent["kind"] }>;
  /** The tick each key was last stopped on. */
  stoppedAt: Map<string, number>;
  /** The tick each id was last started on. */
  playedAt: Map<string, number>;
  /** The tick a piece of music was last stopped on; -1 when none was. */
  musicStoppedAt: number;
}
const indexes = new WeakMap<SoundEvent[], LogIndex>();

/** Reads the rows added since it was last asked. */
export const indexOf = (world: Readonly<World>): LogIndex => {
  const events = world.sound.events;
  let ix = indexes.get(events);
  if (!ix || ix.upTo > events.length) {
    ix = { upTo: 0, lastPiece: new Map(), open: new Map(), stoppedAt: new Map(), playedAt: new Map(), musicStoppedAt: -1 };
    indexes.set(events, ix);
  }
  for (; ix.upTo < events.length; ix.upTo++) {
    const e = events[ix.upTo];
    if (e.action === "play") {
      ix.playedAt.set(e.id, e.tick);
      if (e.kind === "sound") ix.lastPiece.set(e.id, e.take);
      // A line ends by itself and is stopped only by the talk (src/sound/system.ts): it is never "open" here.
      if (e.key !== null && e.kind !== "line") ix.open.set(e.key, { id: e.id, tick: e.tick, gain: e.gain, loop: e.loop, kind: e.kind });
    } else if (e.key !== null) {
      if (e.action === "stop") {
        ix.open.delete(e.key);
        ix.stoppedAt.set(e.key, e.tick);
        if (e.kind === "music") ix.musicStoppedAt = e.tick;
      } else {
        const o = ix.open.get(e.key);
        if (o) o.gain = e.gain;
      }
    }
  }
  return ix;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A speed in metres a second as a force from 0 to 1, by the id's own full speed (src/sound/tuning.ts). */
export const forceOfSpeed = (id: string, speed: number): number => {
  const table = TUNING.speedAtFullForce;
  const full = table[id] ?? table[id.split(".")[0]] ?? table.plain;
  return clamp01(Math.abs(speed) / full);
};

/** The level of a force, before the seeded spread: softestGain at 0, 1 at 1, even in decibels between. */
export const gainOfForce = (force: number): number => Math.pow(TUNING.softestGain, 1 - clamp01(force));

/**
 * Which piece a force asks for. The pieces run from soft to hard; the force names one, and the seeded
 * draw may move it one place to either side. The piece that played last is never taken again while
 * the sound has another (kit/12-SOUND.md, section 4).
 * `poolOfForce` is the pieces the draw is made among (the likeliest twice); `pieceOfForce` draws one.
 */
export const poolOfForce = (ranked: readonly number[], force: number, last: number | undefined): number[] => {
  const n = ranked.length;
  const pool: number[] = [];
  if (n <= 1) return pool;
  const target = Math.round(clamp01(force) * (n - 1));
  // The target counts twice, so it is the likeliest; its neighbours once each.
  for (const [place, weight] of [[target, 2], [target - 1, 1], [target + 1, 1]] as const) {
    if (place < 0 || place >= n || ranked[place] === last) continue;
    for (let i = 0; i < weight; i++) pool.push(ranked[place]);
  }
  return pool;
};

export const pieceOfForce = (ranked: readonly number[], force: number, last: number | undefined, draw: () => number): number => {
  const n = ranked.length;
  if (n <= 1) return ranked[0] ?? 0;
  const pool = poolOfForce(ranked, force, last);
  if (!pool.length) return ranked.find((p) => p !== last) ?? ranked[0];
  return pool[Math.floor(draw() * pool.length)];
};

export interface Sounding {
  /** A sound id of sound/sounds.json. */
  id: string;
  /** How hard it happened, 0 to 1. Left out with `speed` left out too: the middle. */
  force?: number;
  /** Or how fast, in metres a second: turned into a force by the id's full speed. */
  speed?: number;
  /** The point it sounds from, in room space. Left out: the place of `source` at this tick. */
  at?: Vec3 | null;
  /** A named source (src/core/CONTRACT.md, section E), so the mix can follow it. */
  source?: string | null;
  /** Names it for a later `quiet` or `resound`. A loop must have one; left out, a loop's key is its id. */
  key?: string | null;
  rate?: number;
  offsetTicks?: number;
  fadeTicks?: number;
  /**
   * This many decibels under the level the row would have (0 or more; left out: 0). It is laid on
   * after the level is held at 1, so the row stands exactly this far under a plain row of the same
   * force. The one caller is `peanutOnHead` (src/sound/peanut.ts, the manager's call M60).
   */
  underDb?: number;
  /** Already chosen on an earlier tick (the deal, src/sound/deal.ts). */
  take?: number;
  allPieces?: true;
}

const unknown = new Set<string>();
/** Ids the game asked for that are not on the list: silent until the manager writes the row (kit/12, section 3). */
export const unknownSoundIds = (): string[] => [...unknown].sort();

let book: Book = plannedBook;
/** The pieces that ship (src/sound/manifest.ts, bookFromManifest). Set once before a night starts, the
 *  same in every mode: the piece chosen is written into the log. */
export const useBook = (b: Book | null): void => {
  book = b ?? plannedBook;
};
/** The pieces of a sound from soft to hard, by the book in use. */
export const rankedOf = (id: string): readonly number[] => book.ranked(id);

/**
 * A thing made a sound. Adds the row and returns it, or null when the id is not on the list.
 * Call it from the system that saw it happen, on the tick it happened.
 */
export const sounding = (world: World, ctx: Ctx, s: Sounding): SoundEvent | null => {
  const row = SOUND.get(s.id);
  const ranked = book.ranked(s.id);
  if (!row || !ranked.length) {
    unknown.add(s.id);
    return null;
  }
  const ix = indexOf(world);
  const force = s.force !== undefined ? clamp01(s.force) : s.speed !== undefined ? forceOfSpeed(s.id, s.speed) : TUNING.plainForce;
  const take = selectTake(ctx, s, ranked, force, ix.lastPiece.get(s.id));
  const spreadDb = (ctx.random.stream(`sound.level.${s.id}`).next() * 2 - 1) * TUNING.levelSpreadDb;
  // The sound's own trim (config mix.trimDb, by id; M58) is laid on here, so every row of the log holds it.
  // `underDb` never lifts a row: a number under 0, or no number, is 0.
  const under = typeof s.underDb === "number" && s.underDb > 0 && Number.isFinite(s.underDb) ? Math.pow(10, -s.underDb / 20) : 1;
  const gain = Math.min(1, gainOfForce(force) * Math.pow(10, (spreadDb + trimDbOf(s.id, ctx.config.mix)) / 20)) * under;
  const source = s.source ?? null;
  const event = addSound(world, {
    id: s.id,
    kind: "sound",
    at: s.at !== undefined ? s.at : placeOf(source, world, ctx.config),
    source,
    // Six places are plenty for a level and keep the log short to read.
    gain: Math.round(gain * 1e6) / 1e6,
    take,
    rate: s.rate ?? 1,
    loop: row.loop,
    key: s.key ?? (row.loop ? s.id : null),
    offsetTicks: s.offsetTicks ?? 0,
    fadeTicks: s.fadeTicks ?? 0,
  });
  indexOf(world);
  return event;
};

/** Is a keyed sound sounding now, by the log. */
export const isSounding = (world: Readonly<World>, key: string): boolean => indexOf(world).open.has(key);

/** Ends a keyed sound (a loop, a line, a piece of music). Nothing is added when it is not sounding. */
export const quiet = (world: World, ctx: Ctx, key: string, fadeSeconds: number = TUNING.stopFadeSeconds): SoundEvent | null => {
  const o = indexOf(world).open.get(key);
  if (!o) return null;
  const event = addSound(world, { id: o.id, kind: o.kind, action: "stop", key, gain: 0, fadeTicks: Math.max(1, Math.round(fadeSeconds * ctx.clock.tickHz)) });
  indexOf(world);
  return event;
};

/** Changes the level, the speed or the place of a keyed sound that is sounding: the pour as the glass
 *  fills, a loop carried in a hand. Nothing is added when it is not sounding. */
export const resound = (
  world: World,
  ctx: Ctx,
  key: string,
  to: { force?: number; gain?: number; rate?: number; at?: Vec3 | null; source?: string | null; fadeSeconds?: number },
): SoundEvent | null => {
  const o = indexOf(world).open.get(key);
  if (!o) return null;
  const gain = to.gain !== undefined ? clamp01(to.gain) : to.force !== undefined ? gainOfForce(to.force) : o.gain;
  const source = to.source ?? null;
  const event = addSound(world, {
    id: o.id,
    kind: o.kind,
    action: "set",
    key,
    gain: Math.round(gain * 1e6) / 1e6,
    rate: to.rate ?? 1,
    at: to.at !== undefined ? to.at : placeOf(source, world, ctx.config),
    source,
    loop: o.loop,
    fadeTicks: Math.max(1, Math.round((to.fadeSeconds ?? TUNING.stopFadeSeconds) * ctx.clock.tickHz)),
  });
  indexOf(world);
  return event;
};

// A nominal level isn't a measured impact. For cues that opt in, let every
// recording compete rather than confining every draw to the middle ranks.
function selectTake(ctx: Ctx, s: Sounding, ranked: readonly number[], force: number, last?: number): number {
  if (s.take !== undefined && ranked.includes(s.take)) return s.take;
  if (s.allPieces && s.force === undefined && s.speed === undefined && ranked.length > 1) {
    return ctx.random.stream(`sound.piece.${s.id}`).pick(ranked.filter(piece => piece !== last));
  }
  return pieceOfForce(ranked, force, last, () => ctx.random.stream(`sound.piece.${s.id}`).next());
}
