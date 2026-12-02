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
import { createPlayer } from "../player";
import { fallSeconds } from "../room";
import { TUNING } from "../tuning";

const RATE = 48000;
const clock = clockNumbers(config);

/** The offline context as the player sees a page's context: running from the start. */
const asAudio = (ctx: OfflineAudioContext): AudioLike =>
  ({
    get currentTime() {
      return ctx.currentTime;
    },
    sampleRate: ctx.sampleRate,
    destination: ctx.destination,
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
  listed: { lufs?: number; peakDb?: number };
  shape: Shape;
  /** How long to render. */
  seconds: number;
  /** false: the room's return is shut, the render is the dry mix alone. */
  room: boolean;
  /** false: the player is made without the guard at the master. Not given: with it. */
  guard?: boolean;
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
  const player = createPlayer({ audio: asAudio(ctx), loader, config, clock, guard: job.guard !== false });
  await player.resume();
  // The master is open from the first sample: the fade of the press is not what is measured.
  player.master.gain.cancelScheduledValues(0);
  player.master.gain.setValueAtTime(1, 0);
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

/** The room's tail against the dry sound, for one row: two renders, with the room and without; the tail is their difference. */
export const roomOfRow = async (job: RowJob): Promise<{ tailOverDryDb: number; dryEnergy: number; tailEnergy: number; dryPeakDb: number; fallSeconds: number; leftOverRightDb: number; dryLeftOverRightDb: number }> => {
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
  // The tail's length: the time it takes to fall 60 dB (fallSeconds of src/sound/room.ts), read off the left channel.
  return { tailOverDryDb: 10 * Math.log10(tail / dry.energy), dryEnergy: dry.energy, tailEnergy: tail, dryPeakDb: dry.peakDb, fallSeconds: fallSeconds(left, 48000), leftOverRightDb: 10 * Math.log10(side[0] / side[1]), dryLeftOverRightDb: 10 * Math.log10(drySide[0] / drySide[1]) };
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
  return { startTick: 0, ticks: m.ticks, seed: config.seed, preset: "made-up", slices: { hands: [[0, { head }]], things: [[0, { list: [] }]] }, sound, soundCount };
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
export const renderTake = async (takeUrl: string | MadeUpTake, manifestUrl: string, options: { room?: boolean; guard?: boolean; tailSeconds?: number } = {}): Promise<TakeAnswer> => {
  const take = typeof takeUrl === "string" ? ((await (await fetch(takeUrl)).json()) as Take) : madeUp(takeUrl);
  const { manifest } = readManifest(await (await fetch(manifestUrl)).json()) as { manifest: Manifest };
  const seconds = take.ticks / clock.tickHz + (options.tailSeconds ?? 1);
  const ctx = new OfflineAudioContext(2, Math.round(seconds * RATE), RATE);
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
    const url = urlOfFile(manifest, "first", item.pieces[n].file, manifestUrl);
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
  const player = createPlayer({ audio: asAudio(ctx), loader: held(pieces, buffers), config, clock, guard: options.guard !== false });
  await player.resume();
  player.master.gain.cancelScheduledValues(0);
  player.master.gain.setValueAtTime(1, 0);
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
      void ctx.resume();
    });
  }
  const out = await ctx.startRendering();
  last = [out.getChannelData(0), out.getChannelData(1)];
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
  const peakTick = Math.min(take.ticks, Math.floor((at / RATE) * clock.tickHz));
  return { preset: take.preset, seed: take.seed, ticks: take.ticks, seconds, frames: out.length, rows: take.sound.length, files: buffers.size, notOnList: [...notOnList].sort(), notFetched, stats: player.stats(), samplePeakDb, peakTick, soundingAtPeak: soundingAt[peakTick] ?? [], overFullScale: over };
};

// `tuning` is handed out so that a measure can try another number before it is written into tuning.ts.
Object.assign(globalThis, { soundOffline: { renderRow, roomOfRow, renderTake, chunk, mix: config.mix, tuning: TUNING } });
