// A page of measures, for the build's headless browser only: the real player on the browser's own
// graph, rendered offline (OfflineAudioContext), so that a level is read off the samples the browser
// makes and not off a made-up graph. It is never part of the site. tests/livesound.browser.test.ts
// bundles it and reads the numbers. Nobody in the build can hear: everything here is measured.
//
// Every file is loaded before the render starts, so no row waits for a file: this measures the
// graph and the levels, not the loading.
import { config } from "../../core/config";
import { clockNumbers } from "../../core/config";
import type { SoundEvent, World } from "../../core/world";
import type { AudioLike, BufferLike } from "../audio-types";
import type { Loader } from "../loader";
import { readManifest, urlOfFile, type Manifest, type Piece } from "../manifest";
import { limiterCore } from "../limiter";
import { createPlayer, guardOut } from "../player";
import { fallSeconds } from "./room-measures";
import { limiterCeilingDb, TUNING } from "../tuning";

const RATE = 48000;
const clock = clockNumbers(config);

/** The offline context as the player sees a page's context: running from the start. */
const asAudio = (ctx: OfflineAudioContext, end: AudioNode = ctx.destination): AudioLike =>
  ({
    get currentTime() {
      return ctx.currentTime;
    },
    sampleRate: ctx.sampleRate,
    destination: end,
    listener: ctx.listener,
    state: "running",
    resume: async () => {},
    suspend: async () => {},
    createGain: () => ctx.createGain(),
    createBufferSource: () => ctx.createBufferSource(),
    createPanner: () => ctx.createPanner(),
    createBiquadFilter: () => ctx.createBiquadFilter(),
    createConvolver: () => ctx.createConvolver(),
    createWaveShaper: () => ctx.createWaveShaper(),
    createAnalyser: () => ctx.createAnalyser(),
    createChannelSplitter: (outputs: number) => ctx.createChannelSplitter(outputs),
    // The limiter's program runs on the offline context's own thread, as it does on a page's.
    audioWorklet: ctx.audioWorklet,
    createWorkletNode: (name: string, options: object) => new AudioWorkletNode(ctx, name, options as AudioWorkletNodeOptions),
    createBuffer: (channels: number, length: number, rate: number) => ctx.createBuffer(channels, length, rate),
  }) as unknown as AudioLike;

type Held = Pick<Loader, "buffer" | "pieces" | "want" | "release" | "fileState">;
/** A loader with every file in hand: the pieces as the list has them and the decoded sound of each. */
const held = (pieces: Map<string, readonly Piece[]>, buffers: Map<string, BufferLike>): Held => ({
  pieces: (id) => pieces.get(id) ?? [],
  buffer: (id, n) => buffers.get(`${id}#${n}`),
  want: () => {},
  release: () => {},
  fileState: (id, n) => (buffers.has(`${id}#${n}`) ? "loaded" : pieces.has(id) ? "missing" : "absent"),
});

const head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
/** A world with nothing in it but a tick, a head and a sound log. */
const bare = (tick: number, events: SoundEvent[]): World => ({ tick, hands: { head }, things: { list: [] }, sound: { events } }) as unknown as World;

const row = (r: Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind">): SoundEvent => ({ tick: 0, action: "play", at: null, source: null, gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...r }) as SoundEvent;

export interface Shape {
  /** "tone": a steady sine. "click": a tone of `seconds`, then silence. */
  what: "tone" | "click";
  hz: number;
  db: number;
  seconds: number;
  /** For each channel of the file, how much of the sound it holds: [1, 1] the same in both, [1, 0] the left alone, [1] one channel. */
  channels: number[];
}
export interface RowJob {
  row: Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind">;
  /** What the list says of the piece. */
  listed: { lufs?: number; peakDb?: number; lufsAfterBand?: number };
  shape: Shape;
  /** How long to render. */
  seconds: number;
  /** false: the room's return is shut, the render is the dry mix alone. */
  room: boolean;
  /** false: the player is made without the guard at the master. Not given, or true: with it, as the page has it (the limiter, then the fixed curve). "curve": the fixed curve alone. "limiter": the limiter alone. */
  guard?: boolean | "curve" | "limiter";
  /** The stretch whose level is read, in seconds from the start. */
  window: [number, number];
}
export interface RowAnswer {
  /** The root mean square of the stretch, in dB of full scale, for each channel of the output. */
  rmsDb: number[];
  /** The energy of the whole render: the sum of the squares of both channels. */
  energy: number;
  peakDb: number;
  started: number;
  channelsOfFile: number;
  samples?: number[][];
}

const dbOf = (v: number) => (v > 0 ? 20 * Math.log10(v) : -Infinity);

/** One made-up file through the real player and the browser's own graph. */
export const renderRow = async (job: RowJob, keep = false): Promise<RowAnswer> => {
  const ctx = new OfflineAudioContext(2, Math.round(job.seconds * RATE), RATE);
  const n = Math.round(job.shape.seconds * RATE);
  const file = ctx.createBuffer(job.shape.channels.length, Math.round(job.seconds * RATE), RATE);
  const a = Math.pow(10, job.shape.db / 20);
  job.shape.channels.forEach((share, ch) => {
    const data = file.getChannelData(ch);
    const until = job.shape.what === "tone" ? data.length : Math.min(n, data.length);
    for (let i = 0; i < until; i++) data[i] = share * a * Math.sin((2 * Math.PI * job.shape.hz * i) / RATE);
  });
  const piece: Piece = { file: "made-up", seconds: job.seconds, loop: null, ...job.listed };
  const loader = held(new Map([[job.row.id, [piece]]]), new Map([[`${job.row.id}#0`, file as unknown as BufferLike]]));
  const player = createPlayer({ audio: asAudio(ctx), loader, config, clock, guard: job.guard ?? true });
  // The limiter is in before the first sample, as on a page it is in before "Sit down".
  await player.limiterReady;
  await player.resume();
  // The master is open from the first sample: the fade of the press is not what is measured.
  player.master.gain.cancelScheduledValues(0);
  player.master.gain.setValueAtTime(player.masterLevel, 0);
  if (!job.room) {
    player.room.back.gain.cancelScheduledValues(0);
    player.room.back.gain.setValueAtTime(0, 0);
  }
  player.sync(bare(1, [row(job.row)]));
  const out = await ctx.startRendering();
  const [from, to] = [Math.round(job.window[0] * RATE), Math.round(job.window[1] * RATE)];
  let energy = 0;
  let top = 0;
  const rmsDb: number[] = [];
  const samples: number[][] = [];
  for (let ch = 0; ch < out.numberOfChannels; ch++) {
    const x = out.getChannelData(ch);
    let s = 0;
    for (let i = 0; i < x.length; i++) {
      energy += x[i] * x[i];
      if (Math.abs(x[i]) > top) top = Math.abs(x[i]);
      if (i >= from && i < to) s += x[i] * x[i];
    }
    rmsDb.push(dbOf(Math.sqrt(s / Math.max(1, to - from))));
    if (keep) samples.push(Array.from(x));
  }
  return { rmsDb, energy, peakDb: dbOf(top), started: player.stats().started, channelsOfFile: file.numberOfChannels, ...(keep ? { samples } : {}) };
};

export interface RoomOfRow {
  /** The tail's energy, both sides together, over the energy of the click's own samples before it is placed. M36's point e. */
  tailOverClickDb: number;
  /** The tail's energy over the energy of the dry sound as it leaves the player, both sides together: after the place and the fall with distance. */
  tailOverDryDb: number;
  clickEnergy: number;
  dryEnergy: number;
  tailEnergy: number;
  dryPeakDb: number;
  fallSeconds: number;
  /** The tail's left side over its right, and the dry sound's. */
  leftOverRightDb: number;
  dryLeftOverRightDb: number;
}

// THE TAIL IS MEASURED AGAINST THE CLICK'S OWN SAMPLES BEFORE IT IS PLACED (the lead's word, 2 December
// 2026): the sum of the squares of the file's samples, times the row's own gain. That is the click
// measure of M36's point e, the one the pure function sets its gain by. It is not the dry sound as
// it leaves the player: a sound with no place leaves at 1 on EACH side (3.01 dB more energy than its
// own samples), and a placed sound leaves through the head's shape and its fall with distance.
// `tailOverDryDb` is against the dry sound as it leaves, and is given beside it.
/** The room's tail for one row: two renders, with the room and without; the tail is their difference. */
export const roomOfRow = async (job: RowJob): Promise<RoomOfRow> => {
  const whole = await renderRow({ ...job, room: true }, true);
  const dry = await renderRow({ ...job, room: false }, true);
  const side = [0, 0];
  const left = new Float32Array(dry.samples![0].length);
  for (let ch = 0; ch < 2; ch++)
    for (let i = 0; i < dry.samples![ch].length; i++) {
      const v = whole.samples![ch][i] - dry.samples![ch][i];
      side[ch] += v * v;
      if (ch === 0) left[i] = v;
    }
  const tail = side[0] + side[1];
  const drySide = [0, 1].map((ch) => dry.samples![ch].reduce((e, v) => e + v * v, 0));
  // The click's own samples, as `renderRow` writes them into the file: the room is fed the mean of the file's channels.
  const a = Math.pow(10, job.shape.db / 20) * (job.shape.channels.reduce((sum, share) => sum + share, 0) / job.shape.channels.length);
  const n = job.shape.what === "tone" ? Math.round(job.seconds * RATE) : Math.min(Math.round(job.shape.seconds * RATE), Math.round(job.seconds * RATE));
  let click = 0;
  for (let i = 0; i < n; i++) click += Math.pow(a * (job.row.gain ?? 1) * Math.sin((2 * Math.PI * job.shape.hz * i) / RATE), 2);
  // The tail's length: the time it takes to fall 60 dB (fallSeconds of room-measures.ts), read off the left side.
  return { tailOverClickDb: 10 * Math.log10(tail / click), tailOverDryDb: 10 * Math.log10(tail / dry.energy), clickEnergy: click, dryEnergy: dry.energy, tailEnergy: tail, dryPeakDb: dry.peakDb, fallSeconds: fallSeconds(left, RATE), leftOverRightDb: 10 * Math.log10(side[0] / side[1]), dryLeftOverRightDb: 10 * Math.log10(drySide[0] / drySide[1]) };
};

// ---- a take through the player ----
interface Take {
  startTick: number;
  ticks: number;
  seed: number;
  preset: string;
  slices: Record<string, [number, unknown][]>;
  sound: SoundEvent[];
  soundCount: [number, number][];
}
const latest = <T>(rows: [number, T][], t: number): T => {
  let low = 0;
  let high = rows.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (rows[mid][0] <= t) low = mid;
    else high = mid - 1;
  }
  return rows[low][1];
};

/** Rows made up for a measure, as a take with nothing in it but a head and a sound log. */
export interface MadeUpTake {
  ticks: number;
  /** Where the player's head is, and how it is turned, all take long. Not given: at the seat, facing Sal. */
  head?: { p: number[]; q: number[] };
  rows: (Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind" | "tick">)[];
}
const madeUp = (m: MadeUpTake): Take => {
  const sound = m.rows.map((r) => row(r)).sort((a, b) => a.tick - b.tick);
  const soundCount: [number, number][] = [];
  for (let t = 0; t <= m.ticks; t++) {
    // A row is in the log from the end of its own tick.
    const n = sound.filter((r) => r.tick < t || t === 0 && r.tick === 0).length;
    if (!soundCount.length || soundCount[soundCount.length - 1][1] !== n) soundCount.push([t, n]);
  }
  return { startTick: 0, ticks: m.ticks, seed: config.seed, preset: "made-up", slices: { hands: [[0, { head: m.head ?? head }]], things: [[0, { list: [] }]] }, sound, soundCount };
};

let last: Float32Array[] = [];
/** A stretch of the last take's render, as base64 of 32-bit floats, for a measure outside the page. */
export const chunk = (channel: number, from: number, count: number): string => {
  const bytes = new Uint8Array(last[channel].buffer, last[channel].byteOffset + from * 4, Math.max(0, Math.min(count, last[channel].length - from)) * 4);
  let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
};

export interface TakeAnswer {
  preset: string;
  seed: number;
  ticks: number;
  seconds: number;
  frames: number;
  rows: number;
  files: number;
  notOnList: string[];
  notFetched: string[];
  stats: ReturnType<ReturnType<typeof createPlayer>["stats"]>;
  /** The highest sample of each channel, in dB of full scale, and the tick of the take it falls in. */
  samplePeakDb: number[];
  peakTick: number;
  /** What sounded at the tick of the peak, by the player's own keys. */
  soundingAtPeak: string[];
  overFullScale: number;
}

/** A take's sound rows through the real player, tick by tick, on the browser's own graph. */
/**
 * `tap`: the same render also keeps the master's own sound, as it goes into the guard, on two more
 * channels (`keepAsBefore` and `limiterProof` read them). One render then holds the take with and
 * without the guard. It is needed because two renders of one take are not the same samples in this
 * browser (MEASURED, see the README): only one render can be set against itself bit for bit.
 */
export const renderTake = async (takeUrl: string | MadeUpTake, manifestUrl: string, options: { room?: boolean; guard?: boolean | "curve" | "limiter"; tailSeconds?: number; tap?: boolean; set?: "first" | "second"; rate?: number; standUpAtTick?: number } = {}): Promise<TakeAnswer> => {
  const take = typeof takeUrl === "string" ? ((await (await fetch(takeUrl)).json()) as Take) : madeUp(takeUrl);
  const { manifest } = readManifest(await (await fetch(manifestUrl)).json()) as { manifest: Manifest };
  const seconds = take.ticks / clock.tickHz + (options.tailSeconds ?? 1);
  // `rate`: the render's own rate, for a device that does not run at 48000 Hz (the measure of
  // src/sound/testing/peakplaces.mjs). `set`: which of the list's two sets of files is decoded.
  const rate = options.rate ?? RATE;
  const ctx = new OfflineAudioContext(options.tap ? 4 : 2, Math.round(seconds * rate), rate);
  // With the tap, the player's output is a plain two-channel point that goes to channels 0 and 1.
  let end: AudioNode = ctx.destination;
  let merger: ChannelMergerNode | null = null;
  if (options.tap) {
    ctx.destination.channelInterpretation = "discrete";
    merger = ctx.createChannelMerger(4);
    merger.connect(ctx.destination);
    const point = ctx.createGain();
    point.channelCount = 2;
    point.channelCountMode = "explicit";
    const split = ctx.createChannelSplitter(2);
    point.connect(split);
    split.connect(merger, 0, 0);
    split.connect(merger, 1, 1);
    end = point;
  }
  // Every file the take's rows name, fetched and decoded by the browser before the render starts.
  const pieces = new Map<string, readonly Piece[]>();
  const buffers = new Map<string, BufferLike>();
  const notOnList = new Set<string>();
  const notFetched: string[] = [];
  const asked = new Set<string>();
  const jobs: Promise<void>[] = [];
  for (const r of take.sound) {
    if (r.action !== "play") continue;
    const item = manifest.items[r.id];
    if (!item) {
      notOnList.add(r.id);
      continue;
    }
    pieces.set(r.id, item.pieces);
    const n = ((r.take % item.pieces.length) + item.pieces.length) % item.pieces.length;
    const key = `${r.id}#${n}`;
    if (asked.has(key)) continue;
    asked.add(key);
    const url = urlOfFile(manifest, options.set ?? "first", item.pieces[n].file, manifestUrl);
    jobs.push(
      (async () => {
        const got = url ? await fetch(url) : null;
        if (!got || !got.ok) {
          notFetched.push(key);
          return;
        }
        buffers.set(key, (await ctx.decodeAudioData(await got.arrayBuffer())) as unknown as BufferLike);
      })(),
    );
  }
  await Promise.all(jobs);
  const player = createPlayer({ audio: asAudio(ctx, end), loader: held(pieces, buffers), config, clock, guard: options.guard ?? true });
  await player.limiterReady;
  if (merger) {
    // The master's own sound, before the guard, to channels 2 and 3.
    const own = ctx.createGain();
    own.channelCount = 2;
    own.channelCountMode = "explicit";
    (player.master as unknown as AudioNode).connect(own);
    const split = ctx.createChannelSplitter(2);
    own.connect(split);
    split.connect(merger, 0, 2);
    split.connect(merger, 1, 3);
  }
  await player.resume();
  player.master.gain.cancelScheduledValues(0);
  player.master.gain.setValueAtTime(player.masterLevel, 0);
  if (options.room === false) {
    player.room.back.gain.cancelScheduledValues(0);
    player.room.back.gain.setValueAtTime(0, 0);
  }
  // One log that grows, as the game's does: the player reads on from where it was.
  const events: SoundEvent[] = [];
  const soundingAt: string[][] = [];
  const step = (t: number) => {
    const count = latest(take.soundCount, t);
    while (events.length < count) events.push(take.sound[events.length]);
    const world = { tick: take.startTick + t, hands: latest(take.slices.hands, t), things: latest(take.slices.things, t), sound: { events } } as unknown as World;
    player.sync(world);
    soundingAt[t] = player.sounding();
  };
  step(0);
  for (let t = 1; t <= take.ticks; t++) {
    void ctx.suspend(t / clock.tickHz).then(() => {
      step(t);
      // `standUpAtTick`: the player stands up on this tick, as the page's `sound.standUp()` does (src/main.ts): the
      // master closes over the short fade and no later row plays. For the measure of src/sound/testing/nightend.mjs.
      if (options.standUpAtTick === t) player.standUp();
      void ctx.resume();
    });
  }
  // THE TAIL IS READ TOO (Dec 5, 2026). The render runs `tailSeconds` on after the take's last tick and no
  // tick comes there, so the guard's count (M37), read at a tick, read no frame of it: a one-shot still
  // sounding over the take's end was in the render and in no count. At every tick's time in the tail the
  // player's stats are asked for, which takes a reading and nothing else: no row is played, nothing is
  // moved, the tick does not go on. The stats asked for below, once the render is whole, read its last frames.
  // After `standUpAtTick` the player does not run and reads nothing, as on the page.
  for (let t = take.ticks + 1; (t / clock.tickHz) * rate + 128 < Math.round(seconds * rate); t++) {
    void ctx.suspend(t / clock.tickHz).then(() => {
      player.stats();
      void ctx.resume();
    });
  }
  const out = await ctx.startRendering();
  last = [out.getChannelData(0), out.getChannelData(1)];
  tapped = options.tap ? [out.getChannelData(2), out.getChannelData(3)] : [];
  let top = 0;
  let at = 0;
  let over = 0;
  const samplePeakDb = last.map((x) => {
    let own = 0;
    for (let i = 0; i < x.length; i++) {
      const v = Math.abs(x[i]);
      if (v > own) own = v;
      if (v > top) {
        top = v;
        at = i;
      }
      if (v > 1) over++;
    }
    return dbOf(own);
  });
  const peakTick = Math.min(take.ticks, Math.floor((at / rate) * clock.tickHz));
  return { preset: take.preset, seed: take.seed, ticks: take.ticks, seconds, frames: out.length, rows: take.sound.length, files: buffers.size, notOnList: [...notOnList].sort(), notFetched, stats: player.stats(), samplePeakDb, peakTick, soundingAtPeak: soundingAt[peakTick] ?? [], overFullScale: over };
};

// ---- the guard's table over the last render (decision B83) ----
export interface GuardHold {
  /** The first frame over the threshold, and the last. */
  firstFrame: number;
  lastFrame: number;
  /** How many frames in it have a sample over the threshold on either side: the samples the guard changes. */
  changed: number;
  /** The highest sample in it, in dB of full scale, and what the guard does to that sample, in dB. */
  topDb: number;
  deepestDb: number;
}
export interface GuardTable {
  thresholdDb: number;
  frames: number;
  /** Frames with a sample over the threshold on either side, over the whole render. */
  changed: number;
  deepestDb: number;
  /** Every hold when there are no more than `most`; else the `most` deepest. `holdCount` is all of them. */
  holds: GuardHold[];
  holdCount: number;
}
/**
 * Reads the last render (made with the guard OFF) as the guard would meet it: every frame whose
 * sample on either side is over mix.truePeakMaxDb is a sample the guard changes. Holds are joined
 * as the player's own count joins them (TUNING.guardHoldJoinSeconds). It does not see the guard's
 * finer steps between two samples.
 */
export const guardTable = (most = 200): GuardTable => {
  const threshold = Math.pow(10, config.mix.truePeakMaxDb / 20);
  const ceiling = Math.pow(10, TUNING.guardCeilingDb / 20);
  const join = Math.round(TUNING.guardHoldJoinSeconds * RATE);
  const [l, r] = last;
  const holds: GuardHold[] = [];
  let now: { firstFrame: number; lastFrame: number; changed: number; top: number } | null = null;
  let changed = 0;
  const close = () => {
    if (!now) return;
    holds.push({ firstFrame: now.firstFrame, lastFrame: now.lastFrame, changed: now.changed, topDb: dbOf(now.top), deepestDb: dbOf(guardOut(now.top, threshold, ceiling) / now.top) });
    now = null;
  };
  const n = l ? l.length : 0;
  for (let i = 0; i < n; i++) {
    const v = Math.max(Math.abs(l[i]), Math.abs(r[i]));
    if (!(v > threshold)) continue;
    changed++;
    if (now && i - now.lastFrame >= join) close();
    if (!now) now = { firstFrame: i, lastFrame: i, changed: 0, top: 0 };
    now.lastFrame = i;
    now.changed++;
    if (v > now.top) now.top = v;
  }
  close();
  const deepestDb = holds.reduce((d, h) => Math.min(d, h.deepestDb), 0);
  const kept = holds.length > most ? [...holds].sort((a, b) => a.deepestDb - b.deepestDb).slice(0, most).sort((a, b) => a.firstFrame - b.firstFrame) : holds;
  return { thresholdDb: config.mix.truePeakMaxDb, frames: n, changed, deepestDb, holds: kept, holdCount: holds.length };
};

// ---- the limiter over a take, against the same take without it (the manager's call M41, proof (iii)) ----
let before: Float32Array[] = [];
/** The master's own sound of the last render, where it was made with `tap`. */
let tapped: Float32Array[] = [];
/** What the next measure is set against: the last render's tap (the same render, before its guard), or with `whole` the last render itself, for a second render. */
export const keepAsBefore = (whole = false): number => {
  before = whole ? last : tapped;
  return before[0]?.length ?? 0;
};
/** Puts the tap of the last render in the place of its output, and back: so the measures of `last` can read what went into the guard. */
export const swapTap = (): void => {
  [last, tapped] = [tapped, last];
};
/** Lets the kept render go: a night's render is hundreds of megabytes. */
export const forgetBefore = (): void => {
  before = [];
};
/** The highest sample of each ear of what is kept (`keepAsBefore`), in dB of full scale. */
export const beforeTops = (): number[] =>
  before.map((x) => {
    let top = 0;
    for (let i = 0; i < x.length; i++) {
      const v = Math.abs(x[i]);
      if (v > top) top = v;
    }
    return dbOf(top);
  });
/**
 * The last render: its highest sample in dB, and how many samples of it are over `db`. `where` names
 * the first `most` of them (the frame, the ear, the sample as it is and in dB), so that a count of
 * one can be found in the take (the lead's mail of 11:31 AM MT, Dec 2, 2026, point 2).
 */
export const overLast = (db: number, most = 20): { topDb: number; over: number; where: { frame: number; ear: number; value: number; db: number }[] } => {
  const level = Math.pow(10, db / 20);
  let top = 0;
  let over = 0;
  const where: { frame: number; ear: number; value: number; db: number }[] = [];
  last.forEach((x, ear) => {
    for (let i = 0; i < x.length; i++) {
      const v = Math.abs(x[i]);
      if (v > top) top = v;
      if (v > level) {
        over++;
        if (where.length < most) where.push({ frame: i, ear, value: x[i], db: dbOf(v) });
      }
    }
  });
  return { topDb: dbOf(top), over, where };
};
/** The last render against the kept one, `shift` frames later: how many frames differ, the largest difference, the first and last such frame. */
export const differLast = (shift: number): { frames: number; differ: number; largest: number; largestDb: number; first: number; lastFrame: number } => {
  const n = Math.min(before[0].length, last[0].length);
  let differ = 0;
  let largest = 0;
  let first = -1;
  let lastFrame = -1;
  for (let i = shift; i < n; i++) {
    const d = Math.max(Math.abs(last[0][i] - before[0][i - shift]), Math.abs(last[1][i] - before[1][i - shift]));
    if (d === 0) continue;
    differ++;
    if (first < 0) first = i;
    lastFrame = i;
    if (d > largest) largest = d;
  }
  return { frames: n, differ, largest, largestDb: dbOf(largest), first, lastFrame };
};
export interface LimiterStretch {
  /** The first leaving frame whose gain is under 1, and the last. */
  firstFrame: number;
  lastFrame: number;
  /** The lowest gain in it, in dB. */
  deepestDb: number;
  /** From the last sample over the threshold that leaves in it until the gain is 1 again, in ms. */
  backMs: number;
}
export interface LimiterProof {
  /** The limiter's ceiling: mix.truePeakMaxDb less TUNING.limiterUnderDb. */
  thresholdDb: number;
  /** mix.truePeakMaxDb itself: the line no sample stands over after the page's guard (M41, point 4). */
  takeMaxDb: number;
  frames: number;
  /** The limiter's delay in frames. */
  delay: number;
  /** Samples over the threshold: in the render without the limiter, and in the render with it. */
  overBefore: number;
  overAfter: number;
  topBeforeDb: number;
  topAfterDb: number;
  /** Frames that left with a gain under 1 (the limiter works), and with a gain of exactly 1 (it does not). */
  turnedFrames: number;
  plainFrames: number;
  /** Frames where it does not work whose samples are not, bit for bit, those of the render without it `delay` frames before. */
  differWherePlain: number;
  /** Frames whose samples are not, bit for bit, what src/sound/limiter.ts gives for the render without it. */
  differFromFunction: number;
  deepestDb: number;
  /** The largest step of the gain between two samples: as a plain number, and in dB. */
  largestStep: number;
  largestStepDb: number;
  /** Every stretch when there are no more than `most`; else the `most` deepest. `stretchCount` is all of them. */
  stretches: LimiterStretch[];
  stretchCount: number;
  longestBackMs: number;
}
/**
 * `before` is the take as it goes into the limiter, `last` the same render as it leaves it (one
 * render with `tap`, guard "limiter"). The limiter's own function (src/sound/limiter.ts) is run over `before`: it gives the gain
 * of every leaving frame, so "where the limiter does not work" is every frame whose gain is exactly
 * 1. There the two renders must be the same samples, `delay` frames apart.
 */
export const limiterProof = (most = 200): LimiterProof => {
  // The limiter's own ceiling (B8041 (2)(b)): mix.truePeakMaxDb less TUNING.limiterUnderDb, as the page's player sets it.
  const thresholdDb = limiterCeilingDb(config.mix.truePeakMaxDb);
  const threshold = Math.pow(10, thresholdDb / 20);
  const core = limiterCore(RATE, threshold, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
  const delay = core.delay;
  const [bl, br] = before;
  const [al, ar] = last;
  const n = Math.min(bl.length, al.length);
  const BLOCK = 48000;
  const pl = new Float32Array(BLOCK);
  const pr = new Float32Array(BLOCK);
  const gain = new Float64Array(BLOCK);
  const answer: LimiterProof = { thresholdDb, takeMaxDb: config.mix.truePeakMaxDb, frames: n, delay, overBefore: 0, overAfter: 0, topBeforeDb: 0, topAfterDb: 0, turnedFrames: 0, plainFrames: 0, differWherePlain: 0, differFromFunction: 0, deepestDb: 0, largestStep: 0, largestStepDb: 0, stretches: [], stretchCount: 0, longestBackMs: 0 };
  let topBefore = 0;
  let topAfter = 0;
  let lowest = 1;
  let lastGain = 1;
  const all: LimiterStretch[] = [];
  let now: { firstFrame: number; lowest: number; lastOver: number } | null = null;
  for (let from = 0; from < n; from += BLOCK) {
    const count = Math.min(BLOCK, n - from);
    core.run(bl.subarray(from, from + count), br.subarray(from, from + count), pl, pr, count, gain);
    for (let k = 0; k < count; k++) {
      const i = from + k;
      const b0 = Math.abs(bl[i]);
      const b1 = Math.abs(br[i]);
      if (b0 > threshold) answer.overBefore++;
      if (b1 > threshold) answer.overBefore++;
      if (b0 > topBefore) topBefore = b0;
      if (b1 > topBefore) topBefore = b1;
      const a0 = Math.abs(al[i]);
      const a1 = Math.abs(ar[i]);
      if (a0 > threshold) answer.overAfter++;
      if (a1 > threshold) answer.overAfter++;
      if (a0 > topAfter) topAfter = a0;
      if (a1 > topAfter) topAfter = a1;
      if (al[i] !== pl[k] || ar[i] !== pr[k]) answer.differFromFunction++;
      const g = gain[k];
      const step = Math.abs(g - lastGain);
      if (step > answer.largestStep) answer.largestStep = step;
      const stepDb = Math.abs(dbOf(g / lastGain));
      if (stepDb > answer.largestStepDb) answer.largestStepDb = stepDb;
      lastGain = g;
      // The sample that leaves in frame i came in `delay` frames before.
      const wasL = i >= delay ? bl[i - delay] : 0;
      const wasR = i >= delay ? br[i - delay] : 0;
      if (g < 1) {
        answer.turnedFrames++;
        if (g < lowest) lowest = g;
        if (!now) now = { firstFrame: i, lowest: g, lastOver: i };
        if (g < now.lowest) now.lowest = g;
        if (Math.abs(wasL) > threshold || Math.abs(wasR) > threshold) now.lastOver = i;
      } else {
        answer.plainFrames++;
        if (al[i] !== wasL || ar[i] !== wasR) answer.differWherePlain++;
        if (now) {
          all.push({ firstFrame: now.firstFrame, lastFrame: i - 1, deepestDb: dbOf(now.lowest), backMs: ((i - now.lastOver) / RATE) * 1000 });
          now = null;
        }
      }
    }
  }
  if (now) all.push({ firstFrame: now.firstFrame, lastFrame: n - 1, deepestDb: dbOf(now.lowest), backMs: ((n - now.lastOver) / RATE) * 1000 });
  answer.topBeforeDb = dbOf(topBefore);
  answer.topAfterDb = dbOf(topAfter);
  answer.deepestDb = lowest < 1 ? dbOf(lowest) : 0;
  answer.stretchCount = all.length;
  answer.longestBackMs = all.reduce((m, s) => Math.max(m, s.backMs), 0);
  answer.stretches = all.length > most ? [...all].sort((a, b) => a.deepestDb - b.deepestDb).slice(0, most).sort((a, b) => a.firstFrame - b.firstFrame) : all;
  return answer;
};

// ---- the browser's table of head shapes, loaded before any placed render ----
// A FINDING (2 December 2026, MEASURED in the build's headless browser, 4 cores): the browser loads
// its table of head shapes (HRTF) on a thread of its own the first time a panner asks for it. An
// offline render that starts WHILE the table is still loading sometimes never ends, and after that
// no placed render in that browser ends either: with 6 busy loops beside it, 2 of 12 first renders
// gave no answer in 25 to 40 s; with the table loaded first, 0 of 19. With no load beside it the
// table takes 0.3 s. A render with the panner's other law ("equalpower") never waited.
// So: make one panner, keep it (the table stays loaded while a panner lives), wait, and only then
// render once to see that a placed render ends. The caller starts a fresh browser if it does not.
// This is the offline render's trouble only. A page that plays live never waits; MEASURED below
// (liveFirstPlaced), a placed sound in a live context of this browser loses nothing at its start.
const kept: unknown[] = [];
/** Loads the table of head shapes and proves one placed render. Answers how long the proof took, in ms. */
export const loadPlaces = async (waitMs: number): Promise<number> => {
  const hold = new OfflineAudioContext(2, 128, RATE);
  const first = hold.createPanner();
  first.panningModel = "HRTF";
  kept.push(hold, first);
  await new Promise((done) => setTimeout(done, waitMs));
  const from = performance.now();
  const ctx = new OfflineAudioContext(2, 2400, RATE);
  const source = ctx.createBufferSource();
  const one = ctx.createBuffer(1, 240, RATE);
  one.getChannelData(0).fill(0.25);
  source.buffer = one;
  const panner = ctx.createPanner();
  panner.panningModel = "HRTF";
  panner.positionX.value = 1;
  panner.positionZ.value = -1;
  source.connect(panner);
  panner.connect(ctx.destination);
  source.start();
  await ctx.startRendering();
  return performance.now() - from;
};

// ---- a live context: how long a placed sound gives nothing after the press ----
export interface LivePlaced {
  /** From the press until the context says it runs, in ms of the page's clock. */
  runningMs: number;
  /** From the press until the page saw signal after the place, in ms of the page's clock; null: never in the wait. */
  afterPlaceMs: number | null;
  /** The first sample of the tone before its place, in frames of the context from its start; null: never. */
  beforePlaceFrame: number | null;
  /** The same after its place. */
  afterPlaceFrame: number | null;
  /** The second less the first, in ms of the context's own time: how long the place gave nothing while the tone ran. */
  silentMs: number | null;
  /** true: the player made its panner at load (as built). false: it was told not to, for this measure. */
  tableAtLoad: boolean;
  /** How long the page waited between making the player and the press, in ms. */
  loadToPressMs: number;
  rate: number;
}
// Counts frames on the sound's own thread, so a busy page cannot blur the answer.
const FIRST_SAMPLE = `registerProcessor("first-sample", class extends AudioWorkletProcessor {
  constructor() { super(); this.n = 0; this.first = [-1, -1]; }
  process(inputs) {
    for (let k = 0; k < 2; k++) {
      if (this.first[k] >= 0) continue;
      const ch = inputs[k][0];
      if (!ch) continue;
      for (let i = 0; i < ch.length; i++) if (ch[i] !== 0) { this.first[k] = this.n + i; this.port.postMessage({ k, frame: this.first[k] }); break; }
    }
    this.n += 128;
    return true;
  }
});`;
/**
 * The real player on a LIVE context of the page, made as the page makes it (src/sound/index.ts): the
 * context waits, the press starts it, and on the same tick a voice plays at Sal's mouth. One counter
 * on the sound's own thread reads the first sample of the tone before the place and after it. The
 * counter's own output is shut: it changes nothing the output gets.
 * `tableAtLoad` false: the player is told not to make its panner at load, to set the two side by
 * side. `loadToPressMs`: how long the page waits between making the player and the press.
 */
export const liveFirstPlaced = async (waitMs: number, tableAtLoad = true, loadToPressMs = 0): Promise<LivePlaced> => {
  const ctx = new AudioContext({ sampleRate: RATE, latencyHint: "interactive" });
  await ctx.suspend(); // a browser gives no running context before a press; the build's own browser would
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([FIRST_SAMPLE], { type: "text/javascript" })));
  const counter = new AudioWorkletNode(ctx, "first-sample", { numberOfInputs: 2, numberOfOutputs: 1 });
  const shut = ctx.createGain();
  shut.gain.value = 0;
  counter.connect(shut);
  shut.connect(ctx.destination);
  const first: (number | null)[] = [null, null];
  let seenAt: number | null = null;
  let pressed = 0;
  counter.port.onmessage = (e: MessageEvent<{ k: number; frame: number }>) => {
    first[e.data.k] = e.data.frame;
    if (e.data.k === 1) seenAt = performance.now() - pressed;
  };
  const audio = {
    get currentTime() {
      return ctx.currentTime;
    },
    get state() {
      return ctx.state;
    },
    sampleRate: ctx.sampleRate,
    destination: ctx.destination,
    listener: ctx.listener,
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
    createGain: () => ctx.createGain(),
    createBufferSource: () => {
      const s = ctx.createBufferSource();
      s.connect(counter, 0, 0);
      return s;
    },
    createPanner: () => {
      const p = ctx.createPanner();
      p.connect(counter, 0, 1);
      return p;
    },
    createBiquadFilter: () => ctx.createBiquadFilter(),
    createConvolver: () => ctx.createConvolver(),
    createWaveShaper: () => ctx.createWaveShaper(),
    createAnalyser: () => ctx.createAnalyser(),
    createChannelSplitter: (outputs: number) => ctx.createChannelSplitter(outputs),
    // The limiter's program runs on the offline context's own thread, as it does on a page's.
    audioWorklet: ctx.audioWorklet,
    createWorkletNode: (name: string, options: object) => new AudioWorkletNode(ctx, name, options as AudioWorkletNodeOptions),
    createBuffer: (channels: number, length: number, rate: number) => ctx.createBuffer(channels, length, rate),
  } as unknown as AudioLike;
  const seconds = waitMs / 1000 + 1;
  const file = ctx.createBuffer(1, Math.round(seconds * RATE), RATE);
  const data = file.getChannelData(0);
  // A cosine: the very first sample is not zero.
  for (let i = 0; i < data.length; i++) data[i] = 0.25 * Math.cos((2 * Math.PI * 1000 * i) / RATE);
  const piece: Piece = { file: "made-up", seconds, loop: null, lufs: config.mix.voiceLufs, peakDb: -12 };
  const loader = held(new Map([["made.tone", [piece]]]), new Map([["made.tone#0", file as unknown as BufferLike]]));
  const player = createPlayer({ audio, loader, config, clock, tableAtLoad });
  if (loadToPressMs > 0) await new Promise((done) => setTimeout(done, loadToPressMs));
  kept.push(ctx, player, counter);
  // The press.
  pressed = performance.now();
  let runningMs = -1;
  void player.resume().then(() => (runningMs = performance.now() - pressed));
  player.sync(bare(1, [row({ id: "made.tone", kind: "line", at: [0, 0.926, -0.9], source: "Sal.mouth" })]));
  while (performance.now() - pressed < waitMs && first[1] === null) await new Promise((done) => setTimeout(done, 5));
  await new Promise((done) => setTimeout(done, 50));
  player.standUp();
  const silentMs = first[0] !== null && first[1] !== null ? ((first[1] - first[0]) / ctx.sampleRate) * 1000 : null;
  return { runningMs, afterPlaceMs: seenAt, beforePlaceFrame: first[0], afterPlaceFrame: first[1], silentMs, tableAtLoad, loadToPressMs, rate: ctx.sampleRate };
};

// `tuning` is handed out so that a measure can try another number before it is written into tuning.ts.
Object.assign(globalThis, { soundOffline: { renderRow, roomOfRow, renderTake, guardTable, keepAsBefore, forgetBefore, swapTap, beforeTops, overLast, differLast, limiterProof, loadPlaces, liveFirstPlaced, chunk, mix: config.mix, tuning: TUNING, tickHz: clock.tickHz } });
