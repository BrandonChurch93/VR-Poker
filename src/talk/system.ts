// THE TALK'S OWN SYSTEM (slot "talk"), and its join with the game's night.
// Until Dec 2, 2026 this was kept for the talk in src/core/standins/talk.ts; it does the same, tick for tick.
//   - `hook`: the game's night takes it. The talk engine hears each happening inside the game's step,
//     exactly as in the night on paper.
//   - `system`: writes what the talk answered with into world.talk as plain data. The caption, the sound's
//     row (world.sound.events) and the man's acting all follow from world.talk, for every line alike.
//   - `say` / `sayLine`: one line on request (the address's `line`, the review menu). It goes to the talk
//     engine, which says it down the same road as any line (src/talk/engine.ts, "one line on request").
import type { ManName, NightHook } from "../game/events";
import type { Ctx, SpokenLine, System, World } from "../core/world";
import { sound as pageSound } from "../sound";
import { lineSecondsFrom, readManifest } from "../sound/manifest";
import { talkForANight, type NightTalk } from "./adapter";
import { LINE } from "./data";
import type { FirstSpeech, SirenRecord, TalkOptions, TalkPicks } from "./engine";
import { isLineId } from "./ids";

let nodeManifestLookup: ((lineId: string) => number | undefined) | null | undefined;
const nodeManifestLineSeconds = (): ((lineId: string) => number | undefined) | null => {
  if (nodeManifestLookup !== undefined) return nodeManifestLookup;
  if (typeof process === "undefined" || !process.versions?.node) {
    nodeManifestLookup = null;
    return null;
  }
  try {
    const getBuiltin = (process as unknown as { getBuiltinModule?: (id: string) => unknown }).getBuiltinModule;
    const fs = getBuiltin?.("node:fs") as { readFileSync: (p: string, enc: string) => string } | undefined;
    const path = getBuiltin?.("node:path") as { resolve: (...p: string[]) => string } | undefined;
    if (!fs || !path) {
      nodeManifestLookup = null;
      return null;
    }
    const raw = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "public/audio/manifest.json"), "utf8"));
    nodeManifestLookup = lineSecondsFrom(readManifest(raw).manifest);
  } catch {
    nodeManifestLookup = null;
  }
  return nodeManifestLookup;
};

const pageSoundHasManifest = (): boolean => {
  const loaderManifest = pageSound.parts().loader?.manifest();
  if (loaderManifest && Object.keys(loaderManifest.items).length > 0) return true;
  for (const id of LINE.keys()) {
    if (pageSound.lineSeconds(id) !== undefined) return true;
  }
  return false;
};

/**
 * Resolves the shipped-list lookup for the B679 (2) wordless-row gate (B922 (1)).
 * On the page and in list-read Node runs, `options.lineSeconds` already reads `public/audio/manifest.json`.
 * In silent-length Node runs where `pageSound` has not loaded the list, reads `public/audio/manifest.json`
 * from disk through the same `readManifest` + `lineSecondsFrom` function so shipped cue rows are kept and
 * only truly unshipped wordless rows are skipped.
 */
const wordlessGateLineSeconds = (
  lineSeconds: ((lineId: string) => number | undefined) | undefined,
): ((lineId: string) => number | undefined) | undefined => {
  if (!lineSeconds) return undefined;
  if (lineSeconds === pageSound.lineSeconds && !pageSoundHasManifest()) {
    return nodeManifestLineSeconds() ?? lineSeconds;
  }
  return lineSeconds;
};

/** What the sound gives the talk. Both may be left out: every line then lasts its silent length and is ready. */
export interface TalkJoinOptions {
  /**
   * Told on the tick a SPOKEN line is cut at the end of the word being said (the engine's stop row that carries
   * `atWord`, src/talk/facts.ts; no reason is read): the sound marks that line's stop row, so a voice that runs
   * behind the night is ended at the word's end in its own file. Never told for a stop at once, a wordless
   * sound, or a line that had not started.
   */
  wordCut?: (world: World, speaker: ManName, lineId: string) => void;
  /** The measured length of a line's voice file in seconds, or undefined for a line with none (the sound's `lineSeconds`). */
  lineSeconds?: (lineId: string) => number | undefined;
  /**
   * May this line be called now (false while either its voice file or its face file is still on the way)?
   * Read once at the row's start; when false, the talk stamps `notLoaded: true` on `world.talk.started` so
   * `src/sound/system.ts` marks the play row `silent: true` and the player never re-reads the flag on a later tick (B2264).
   * Never asked in a capture, whatever is given here: a take never depends on loading.
   * The night's first rows, started while the night is made, are asked once more on the night's first step
   * (`readFirstRows`, below): on the page their files may not be in yet when they start.
   */
  lineReady?: (lineId: string) => boolean;
  /** For the take of a review piece only (src/talk/engine.ts, TalkPicks). Never given in live play: the hook below drops it outside a capture. */
  picks?: TalkPicks;
  /**
   * Where a shipped sound sounds, in seconds from the top of its file (the sound's `soundingSpanOf`). The talk
   * reads how long the siren sounds from it (kit/addenda/014, section 3.5). Left out: no siren starts.
   */
  soundingSpan?: TalkOptions["soundingSpan"];
  /** Talk condition `sal=bald` from the live ShopEngine (Phase 6). */
  salBald?: () => boolean;
  /** Talk condition `donnie_mustache=whole` from the live ShopEngine (Phase 6). */
  donnieMustacheWhole?: () => boolean;
}

export interface TalkJoin {
  system: System;
  /** The hook the game's night takes. */
  hook: (world: World, ctx: Ctx) => NightHook | null;
  talk(): NightTalk | null;
  /**
   * One line on request: the row is said by its own speaker from the next step of the talk's system
   * (the tick the world stands at). A line being said on that tick is stopped for it.
   * Returns false, and does nothing, for an id that is no row of script/lines.json.
   */
  sayLine(world: World, lineId: string): boolean;
  /** The same, under the name and shape the stand-in had. `ctx` is not read. */
  say(world: World, ctx: Ctx, lineId: string): boolean;
  /** A siren is due: see `sirenDue` below. */
  sirenDue(world: World): boolean;
  /** True if `lineId` has a shipped voice file on this join (measured from `lineSeconds` when loaded). */
  hasLineFile(lineId: string): boolean;
  /** The page's combined voice and face gate, also used by standalone wordless starts. */
  readonly lineReady?: TalkJoinOptions["lineReady"];
}

// The join of each world's night, so `sayLine(world, lineId)` can be called with the world alone.
const joins = new WeakMap<World, TalkJoin>();

/**
 * One line on request, for the night this world belongs to (the address's `line`, the review menu).
 * False for an id that is no row of script/lines.json, or for a world no talk system has been started on.
 */
export const sayLine = (world: World, lineId: string): boolean => joins.get(world)?.sayLine(world, lineId) ?? false;
/** True if `lineId` has a shipped voice file on this world's join. */
export const hasLineFile = (world: World, lineId: string): boolean => joins.get(world)?.hasLineFile(lineId) ?? false;
/** Playback only. As for speech, a capture never asks about delivery. */
export const wordlessReadyAtStart = (world: World, lineId: string): boolean =>
  world.mode === "capture" || (joins.get(world)?.lineReady?.(lineId) ?? true);
/** Read only this world's clock. A stand-alone drawing or a saved world has no live queue. */
export const nextLineTick = (world: World, man?: ManName): number | null => {
  let first = joins.get(world)?.talk()?.talk.nextLineTick(man) ?? Infinity;
  for (const l of world.talk.coming) {
    if (l.cutTick === null && (!man || l.speaker === man)) first = Math.min(first, l.startTick);
  }
  return Number.isFinite(first) ? first : null;
};

// ---- THE DOOR BETWEEN THE ROOM AND THE TALK (kit/addenda/014, the manager's call M69) ----
// The room's schedule says from when a siren is due; the talk says when it starts: on the first tick the
// table is calm in a hand where no exchange or story has started. Whoever writes the row of
// `street.siren_pass` calls these two, in a system that steps after the game:
//   sirenDue(world)        on the tick its seeded schedule says a siren is due;
//   sirensOf(world)        each tick: on the one tick a siren's `startTick` equals the world's tick, that siren
//                          starts and the row is written. The talk's clock stands at the world's tick once the
//                          game has stepped. The room's street (src/scenes/room/street.ts) reads this list and
//                          not `sirenStartTick`, which is null again when the quiet ends: the street moves the
//                          sound's place until its file ends, after the quiet.
// From that tick the men are quiet until the siren's sound ends by the shipped file's own numbers
// (`soundingSpanOf`, handed in as `soundingSpan`), or until D1.m15 ends if that is later.

/**
 * The first lines of the plays that are set off and have said nothing yet (B11161): what the sound may decode
 * before the talk says it. Read from the engine through the join; nothing of it is kept in the world.
 */
export const linesSetOff = (world: Readonly<World>): string[] => joins.get(world as World)?.talk()?.talk.linesSetOff() ?? [];
export const firstSpeech = (world: Readonly<World>): FirstSpeech[] =>
  joins.get(world as World)?.talk()?.talk.firstSpeech() ?? [];

/**
 * A siren is due from this tick on. The talk starts it itself at the first calm table. False, and nothing is
 * done, while a siren is already due or passing, outside a night, or for a world no talk has been started on.
 */
export const sirenDue = (world: World): boolean => joins.get(world)?.sirenDue(world) ?? false;
/** The tick the siren that is passing now started on, or null when none is passing. */
export const sirenStartTick = (world: World): number | null => joins.get(world)?.talk()?.talk.siren()?.startTick ?? null;
/** Read the running night's quiet clock only. A saved take has its own stamped reaction, not this join. */
export const ticksToFiller = (world: World): number | null => joins.get(world)?.talk()?.talk.ticksToFiller() ?? null;
/** Every siren of this world's night so far: when it was due, when it started, what its quiet held. */
export const sirensOf = (world: World): readonly SirenRecord[] => joins.get(world)?.talk()?.talk.sirens() ?? [];

export const talkJoin = (options: TalkJoinOptions = {}): TalkJoin => {
  let talk: NightTalk | null = null;
  // Lines asked for since the last step. They are handed to the talk engine inside the system's own step,
  // after the game has stepped the tick, so the talk's clock is never moved from outside the tick order.
  let wanted: string[] = [];
  // The spoken lines the engine cut at the end of a word and whose cut tick has not come: the line and its cut
  // tick. Kept here and not in the world: it is told to the sound on the cut's tick and forgotten.
  let wordCuts: { line: SpokenLine; tick: number }[] = [];
  // THE NIGHT'S FIRST ROW IS READ ONCE MORE ON THE NIGHT'S FIRST STEP (the lead's B2286 (3), road (i)).
  // The game tells the talk of the night's start while the night is made, so the night's first row is started,
  // and its sound asked for, before the first tick is stepped. The page's order is: night made, files in, first
  // tick. Read at the making alone, that row would be silent on every night of the page. So the first thing
  // asked of the talk once the night is made (the game's first call of its step, or this system's own step) asks
  // the engine to read once more the rows it started at the making: a row whose sound is in by then is said with
  // its file's length and is not marked. Once a night, and never in a capture (no question is asked there).
  let made = false;
  let readOnce = false;
  const readFirstRows = () => {
    if (!made || readOnce || !talk) return;
    readOnce = true;
    talk.talk.readAgain();
  };
  const join: TalkJoin = {
    talk: () => talk,
    sayLine: (_world, lineId) => {
      if (!isLineId(lineId)) return false;
      wanted.push(lineId);
      return true;
    },
    say: (world, _ctx, lineId) => join.sayLine(world, lineId),
    sirenDue: () => talk?.sirenDue() ?? false,
    hasLineFile: (lineId) => (options.lineSeconds ? options.lineSeconds(lineId) !== undefined : false),
    lineReady: options.lineReady,
    hook: (world, ctx) => {
      // The game is made before the talk's own init runs (it steps earlier), so the talk is made here, once a night.
      joins.set(world, join);
      made = false;
      readOnce = false;
      const night = talkForANight({
        seed: world.seed,
        memory: { ...world.talk.memory, heard: [...world.talk.memory.heard] },
        config: ctx.config,
        lineSeconds: options.lineSeconds,
        // In a capture everything a take needs is loaded before a frame is drawn (kit/05-ARCHITECTURE.md),
        // and nothing about loading may decide a line: the question is never asked there.
        lineReady: world.mode === "capture" ? undefined : options.lineReady,
        // The picked rows of a review piece are for a take alone: a live night never has them.
        picks: world.mode === "capture" ? options.picks : undefined,
        soundingSpan: options.soundingSpan,
        // The shop publishes this only between counting a price and reaching for that order.
        paidOrderWaits: () => typeof (world.shop as { priceDue?: string } | undefined)?.priceDue === "string",
        boomboxPlaying: () => world.shop?.boomboxPlaying,
        salBald: options.salBald,
        donnieMustacheWhole: options.donnieMustacheWhole,
      });
      talk = night;
      // What the game is handed: the night's talk itself, with the first rows read once more before the first
      // thing the game asks of it after the night is made.
      return {
        ...night,
        tell: (e, v) => {
          readFirstRows();
          return night.tell(e, v);
        },
        step: (tick, v) => {
          readFirstRows();
          return night.step(tick, v);
        },
        mayMove: (seat, tick, v) => {
          readFirstRows();
          return night.mayMove(seat, tick, v);
        },
      };
    },
    system: {
      name: "talk",
      slot: "talk",
      init(world) {
        joins.set(world, join);
        // The game's init runs before this one (it steps earlier): the night is made, and what the talk is asked
        // from here on is asked on a tick.
        made = true;
        world.talk.started = [];
        world.talk.speaking = [];
        world.talk.coming = [];
        world.talk.said = 0;
        wordCuts = [];
      },
      step(world, _inputs, tick, ctx) {
        const t = world.talk;
        t.started = [];
        if (!talk) return;
        readFirstRows();
        for (const lineId of wanted) talk.sayLine(lineId, tick);
        wanted = [];
        for (const said of talk.takeSaid()) {
          if (said.what === "stop") {
            // A line being said is cut off: it and its caption end on this tick.
            const atWord = said.atWord === true;
            for (const line of [...t.speaking, ...t.coming]) {
              if (line.speaker !== said.speaker || line.cutTick !== null || (said.lineId !== null && line.lineId !== said.lineId)) continue;
              line.cutTick = said.tick;
              // Only a spoken line that is being said: a wordless sound has no word to end on, and a line that has not started has no voice.
              if (atWord && line.what === "line" && t.speaking.includes(line)) wordCuts.push({ line, tick: said.tick });
            }
            continue;
          }
          if (said.what === "act" || said.lineId === null) continue;
          let playId = said.lineId;
          let endTick = said.endTick;
          if ((said.what === "cue" || said.what === "sound") && options.lineSeconds) {
            const gateSeconds = wordlessGateLineSeconds(options.lineSeconds)!;
            if (gateSeconds(playId) === undefined) {
              const named = LINE.get(playId)?.sound_id;
              const namedSec = named ? gateSeconds(named) : undefined;
              if (named && namedSec !== undefined) {
                playId = named;
                endTick = said.tick + Math.max(1, Math.round(namedSec * ctx.clock.tickHz));
              } else {
                // B679 (2): A wordless cue/sound row with no shipped voice file emits nothing so no mouth or laugh moves in silence.
                continue;
              }
            }
          }
          const line: SpokenLine = { lineId: playId, speaker: said.speaker as ManName, what: said.what, startTick: said.tick, setOffTick: said.setOffTick, endTick, cutTick: null, momentId: said.moment || null, ...(said.notLoaded ? { notLoaded: true } : {}) };
          t.coming.push(line);
        }
        // Lines whose tick has come start; lines that are over or cut are no longer being said.
        const still: SpokenLine[] = [];
        for (const line of t.coming) {
          if (line.startTick <= tick && line.cutTick === null) {
            t.started.push(line);
            t.speaking.push(line);
            t.said++;
          } else if (line.cutTick === null) still.push(line);
        }
        t.coming = still;
        // A cut at a word's end whose tick has come is told to the sound (it steps after the talk) and forgotten.
        if (wordCuts.length > 0) {
          for (const c of wordCuts) if (c.tick <= tick && c.line.cutTick === c.tick && t.speaking.includes(c.line)) options.wordCut?.(world, c.line.speaker, c.line.lineId);
          wordCuts = wordCuts.filter((c) => c.tick > tick);
        }
        t.speaking = t.speaking.filter((line) => (line.cutTick === null || line.cutTick > tick || t.started.includes(line)) && line.endTick > tick);
        if (world.game.view?.nightOver) {
          // A held order can be refunded when the keys are kept or lost,
          // without player_left. Pagehide may save before night_ended.
          const memory = talk.memory();
          t.memory = world.game.view.seats.You.dollars > 0 ? { ...memory, lastNightBust: false } : memory;
        }
      },
    },
  };
  return join;
};
