// Made-up nights and a made-up site for the tests of the sound (tests/livesound*.test.ts). Nothing
// here is part of the game. A night is stepped tick by tick by the test; nothing waits on a clock.
import { clockNumbers, config } from "../../core/config";
import { createRandom } from "../../core/random";
import { emptyWorld, stillInputs, type Ctx, type Mode, type SpokenLine, type System, type World } from "../../core/world";
import { SOUND } from "../book";
import { sounding } from "../log";
import type { Manifest, Piece } from "../manifest";
import { radioAt, radioGapSeconds } from "../radio";
import { createSoundSystem, noteWordCut } from "../system";
import { fakeFile, fakeSite } from "./fake-audio";

export const ctxOf = (seed: number): Ctx => ({ config, random: createRandom(seed), clock: clockNumbers(config) });

export interface NightOptions {
  system?: System;
  /** Called after every tick was stepped: where a live test draws its frame. */
  afterTick?(world: World, tick: number): void;
  /** Lines to say: at this tick, this man, this line, for so many ticks; cut at `cut` when given. */
  lines?: { tick: number; speaker: SpokenLine["speaker"]; lineId: string; ticks: number; cut?: number; atWord?: boolean }[];
  /** Leaves out the made-up table sounds. */
  quietTable?: boolean;
}

/**
 * Steps one made-up night: the fan turns, the radio plays its seeded order, cards are dealt and
 * money is pushed at speeds drawn from the night's seed, and the men say the lines asked for.
 */
export const stepNight = (seed: number, mode: Mode, ticks: number, options: NightOptions = {}): World => {
  const ctx = ctxOf(seed);
  const world = emptyWorld(config, seed, mode);
  const system = options.system ?? createSoundSystem();
  const acts = ctx.random.stream("test.acts");
  world.room.fan.speed = 4;
  system.init(world, ctx);
  for (let tick = 1; tick <= ticks; tick++) {
    world.tick = tick;
    world.room.fan.angle += world.room.fan.speed / ctx.clock.tickHz;
    world.room.radio = radioAt(seed, tick, ctx.clock, config);
    // As the room does: in the gap it says when the next piece starts (the static reads it, M57).
    if (world.room.radio.pieceId === null) world.room.radioQueue.nextAt = world.room.radio.since + Math.max(1, Math.round(radioGapSeconds() * ctx.clock.tickHz));
    if (tick === Math.round(ticks / 2)) world.room.lamp.on = false;
    // The talk, as src/talk would leave it this tick.
    world.talk.started = [];
    world.talk.speaking = world.talk.speaking.filter((l) => tick < l.endTick && (l.cutTick === null || tick < l.cutTick));
    for (const l of options.lines ?? []) {
      if (l.tick === tick) {
        const line: SpokenLine = { lineId: l.lineId, speaker: l.speaker, what: "line", startTick: tick, endTick: tick + l.ticks, cutTick: null, momentId: null };
        world.talk.started.push(line);
        world.talk.speaking = [...world.talk.speaking.filter((s) => s.speaker !== l.speaker), line];
      }
      if (l.cut === tick) for (const s of world.talk.speaking) if (s.lineId === l.lineId) {
        s.cutTick = tick;
        // `atWord`: the cut is the talk's own at the end of a word, told to the sound as the talk tells it.
        if (l.atWord) noteWordCut(world, s.speaker, s.lineId);
      }
    }
    // The table, as the game and the things would call it.
    if (!options.quietTable) {
      if (tick % 23 === 0) sounding(world, ctx, { id: "cards.deal", speed: acts.next() * 1.5, source: "hand:right" });
      if (tick % 61 === 0) sounding(world, ctx, { id: "money.push", force: acts.next(), at: [0.1, config.seat.tableHeightM, 0.2] });
    }
    system.step(world, stillInputs(tick, config), tick, ctx);
    options.afterTick?.(world, tick);
  }
  return world;
};

export const SET_FILES = {
  first: { dir: "opus", ext: "ogg", mime: 'audio/ogg; codecs="opus"', probe: "probe", format: "opus" },
  second: { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "probe", format: "mp3" },
} as const;

export interface SiteOptions {
  sounds?: readonly string[];
  lines?: readonly string[];
  music?: readonly string[];
  /** Seconds of every made-up line. */
  lineSeconds?: number;
  /** Addresses left off the site. */
  without?: readonly string[];
  /** Leaves the list itself off the site. */
  noList?: boolean;
  /** What the made-up list says of an id's pieces, piece by piece: its loudness and its peak. A piece
   *  not named here is listed as before: a sound with a peak and no loudness, a line at -23 LUFS
   *  with no peak, music with neither. */
  listed?: Readonly<Record<string, readonly { lufs?: number; peakDb?: number; lufsAfterBand?: number }[]>>;
  /** Sounds and lines the made-up list marks `firstLoad: false`, as it marks all music. */
  afterFirstLoad?: readonly string[];
  /** Bytes each made-up file is padded to, to test the first-load budget. */
  padBytes?: number;
}

const padded = (file: ArrayBuffer, bytes: number): ArrayBuffer => {
  if (bytes <= file.byteLength) return file;
  const out = new Uint8Array(bytes).fill(32);
  out.set(new Uint8Array(file));
  return out.buffer;
};

/**
 * A made-up site in the shape of public/audio/: the list, the two sets' folders with sfx/ and voice/
 * in each, a probe in each. The files are a few bytes of text that only the made-up decoder decodes.
 */
export const madeUpSite = (options: SiteOptions = {}) => {
  const sounds = options.sounds ?? ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street", "bed.radio_static", "fan.tick", "cards.deal", "money.push"];
  const lines = options.lines ?? ["A1.01", "A1.02", "D2.01"];
  const music = options.music ?? config.music.radio.map((p) => p.id);
  const manifest: Manifest = {
    version: 1,
    sets: { first: { dir: SET_FILES.first.dir, ext: SET_FILES.first.ext, mime: SET_FILES.first.mime, probe: SET_FILES.first.probe }, second: { dir: SET_FILES.second.dir, ext: SET_FILES.second.ext, mime: SET_FILES.second.mime, probe: SET_FILES.second.probe } },
    items: {},
  };
  const files: Record<string, ArrayBuffer | string> = {};
  const put = (file: string, seconds: number, channels: number) => {
    for (const set of Object.values(SET_FILES)) files[`audio/${set.dir}/${file}.${set.ext}`] = padded(fakeFile(set.format, seconds, channels), options.padBytes ?? 0);
  };
  put("probe", 0.25, 1);
  for (const id of sounds) {
    const row = SOUND.get(id);
    const loop = row?.loop ?? false;
    const count = row?.pieces ?? 1;
    const pieces: Piece[] = [];
    for (let i = 0; i < count; i++) {
      const file = `sfx/${id}.${i + 1}`;
      const seconds = loop ? 8 : 0.4;
      pieces.push({ file, seconds, loop: loop ? { start: 1, end: 7 } : null, ...(options.listed?.[id]?.[i] ?? { peakDb: -3 - i * 4 }) });
      put(file, seconds, 2);
    }
    manifest.items[id] = { kind: loop ? "loop" : "sound", pieces };
  }
  for (const id of lines) {
    const seconds = options.lineSeconds ?? 1.5;
    manifest.items[id] = { kind: "line", pieces: [{ file: `voice/${id}`, seconds, loop: null, ...(options.listed?.[id]?.[0] ?? { lufs: -23 }) }] };
    put(`voice/${id}`, seconds, 1);
  }
  for (const id of music) {
    const seconds = config.music.radio.find((p) => p.id === id)?.seconds ?? config.music.tape.seconds;
    // As the list ships it: under music/, and never in the first load.
    manifest.items[id] = { kind: "music", firstLoad: false, pieces: [{ file: `music/${id}`, seconds, loop: null, ...(options.listed?.[id]?.[0] ?? {}) }] };
    put(`music/${id}`, seconds, 2);
  }
  for (const id of options.afterFirstLoad ?? []) if (manifest.items[id]) manifest.items[id].firstLoad = false;
  if (!options.noList) files["audio/manifest.json"] = JSON.stringify(manifest);
  for (const url of options.without ?? []) delete files[url];
  return { ...fakeSite(files), manifest };
};
