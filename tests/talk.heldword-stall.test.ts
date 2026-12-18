// A HELD VOICE STOPPED AT A WORD WHEN THE PAGE'S UPDATES AND THE SOUND'S OWN CLOCK DO NOT RUN IN STEP (the lead's
// B11204, 9:47 PM MT, Dec 17, 2026: "The game must actually follow the line's own timing without ... assuming
// updates can never stall"; B11221: "prove a genuine stall with a still advancing audio clock; also check paused
// or suspended context, delayed batched rows, ... replay, teardown, and an unrelated overlapping man. Keep real
// timing versus loader with no timings clearly separate").
//
// THE STALL IS THE GAME'S OWN. The night's ticks are counted by src/core/tick.ts (TickClock.owed): a frame owes
// at most clock.maxCatchUpTicks ticks and the rest of a longer frame is dropped. The sound runs on through a long
// frame. So after any frame longer than maxCatchUpTicks the voices stand further on in their files than the
// night's ticks say. Every frame here is given to the real TickClock; no tick of the night is written by hand.
//
// Each timed line of the list goes through the real loader and the real player on a made-up AudioContext with
// its own length and the list's own word times. One word of each line is run: the word with the most still to
// say when the stop row is read (found from the list). The lengths of the long frames are found too: the
// shortest frame that drops a tick (maxCatchUpTicks + 1), and a frame that outlasts the rest of the word.
//
// WHAT IS CHECKED is read off the made-up audio clock alone: the place in its own file at which the held voice's
// level begins to fall. Nobody here can hear; what the ear makes of it: UNKNOWN.
import { beforeAll, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { TickClock } from "../src/core/tick";
import type { SoundEvent, World } from "../src/core/world";
import { sound as shipped } from "../src/sound";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
import { endOfWordTick, wordTimesOf, type WordTime } from "../src/talk/captions";
import { LINES } from "../src/talk/data";

const hz = config.clock.tickHz;
const FADE_TICKS = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * hz));
const CATCH_UP = clockNumbers(config).maxCatchUpTicks;
const inTicks = (seconds: number) => Math.round(seconds * hz * 1e6) / 1e6;
const MAX = Number.MAX_SAFE_INTEGER;

interface Timed { id: string; seconds: number; len: number; times: readonly WordTime[]; stop: number; held: number; rest: number; word: string }
let timed: Timed[];
const restAt = (l: { id: string; times: readonly WordTime[] }, place: number) => endOfWordTick(l.id, 0, MAX, place, l.times) - place;
beforeAll(async () => {
  await readTheList();
  timed = [];
  for (const row of LINES) {
    if (row.kind !== "line") continue;
    const seconds = shipped.lineSeconds(row.id), times = wordTimesOf(row.id);
    if (seconds === undefined || !times) continue;
    const len = Math.max(1, Math.round(seconds * hz));
    // The word of the line with the most still to say from its first tick; the talk's own stop tick for the line
    // come due in the middle of that word; the hold that puts the voice on the word's first tick when the row is read.
    let best: Timed | null = null;
    for (const w of times) {
      const due = Math.floor((inTicks(w.start) + inTicks(w.end)) / 2);
      const stop = endOfWordTick(row.id, 0, len, due, times);
      const place = Math.floor(inTicks(w.start)) + 1;
      const rest = restAt({ id: row.id, times }, place);
      if (!(stop < len - 1 && stop >= 2 && place >= 1 && place < stop && rest > 0)) continue;
      if (!best || rest > best.rest) best = { id: row.id, seconds, len, times, stop, held: stop - place, rest, word: w.w };
    }
    if (best) timed.push(best);
  }
});

type Shape =
  | { kind: "in step" }
  /** The frame right after the stop row's is `ticks` long: the sound runs on, the night gets what the TickClock owes. */
  | { kind: "a long frame after the read"; ticks: number }
  /** The frame the stop row is read in is `ticks` long. */
  | { kind: "a long frame at the read"; ticks: number }
  /** For `ticks` frames after the stop row's the night goes on and the audio clock stands (a suspended context). */
  | { kind: "the audio clock stands after the read"; ticks: number };
type Opts = { l: Timed; shape: Shape; next: "same man" | "other man" | "nobody"; times: boolean; third?: boolean; then?: "the log is replaced" | "stand up" };

const run = async (o: Opts) => {
  const { l } = o;
  const NEXT: string = l.id === "E1.01" ? "D4.05" : "E1.01";
  const THIRD: string = l.id === "A1.01" ? "A1.02" : "A1.01";
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [l.id, NEXT, THIRD], music: [], lineSeconds: l.seconds });
  const audio = new FakeAudio();
  // Each voice's own gain, kept from the moment its source starts (the player takes the two apart when the voice ends).
  type Calls = { kind: string; value: number; time: number }[];
  const gainCalls = new Map<object, Calls>();
  const pushStart = audio.starts.push.bind(audio.starts);
  (audio.starts as unknown as { push: (...s: (typeof audio.starts)[number][]) => number }).push = (...s) => {
    for (const one of s) gainCalls.set(one, (one.outputs[0] as unknown as { gain: { calls: Calls } }).gain.calls);
    return pushStart(...s);
  };
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  // Every line of the made-up site has the one length: all line decodes are held until the release. The other
  // lines' rows come after the release, so the line itself is the only one held for its file.
  const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(l.seconds);
  const loader = createLoader(
    { fetchBytes: site.fetchBytes, decode: async (b) => { if (isALine(b)) await gate; return audio.decodeAudioData(b); }, log: () => {}, now: () => 0 },
    { decodedLineBytesPerSecond: audio.sampleRate * 4 },
  );
  loader.begin();
  await settle();
  // REAL TIMING: the list's own checked word times, as the page's loader hands them. NO TIMINGS: the loader hands none.
  const player = createPlayer({ audio, loader: o.times ? { ...loader, lineTiming: (id: string) => shipped.lineTiming(id) } : { ...loader, lineTiming: () => undefined }, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  let events: SoundEvent[] = [];
  const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (id: string, key: string, source: string) => ({ id, kind: "line", take: 0, key, source, at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 }) as const;
  events.push({ ...row(l.id, "line:Sal", "Sal.mouth"), tick: 0, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
  // An unrelated man's line under his own key, on the same tick: held for its file too, it starts with the line
  // and sounds through everything below. No stop row is written for it.
  if (o.third) events.push({ ...row(THIRD, "line:Dom", "Dom.mouth"), tick: 0, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
  player.sync(world);
  await settle();
  const night = new TickClock(clockNumbers(config));
  night.tick = 1;
  const reads: { audio: number; tick: number }[] = [];
  let thenAt: number | null = null;
  let released = false, afterDone = false, framesAfter = 0;
  /** One drawn frame, `long` ticks of the wall long. `audioRuns`: the sound's own clock goes on through it. */
  const frame = async (long: number, audioRuns = true) => {
    if (audioRuns) audio.advance(long / hz);
    const from = night.tick;
    night.advance(night.owed((long * 1000) / hz));
    (world as { tick: number }).tick = night.tick;
    if (!released && from < 1 + l.held && night.tick >= 1 + l.held) { release(); released = true; await settle(); }
    if (!reads.length && night.tick >= 1 + l.stop) {
      events.push({ ...row(l.id, "line:Sal", "Sal.mouth"), tick: l.stop, action: "stop", gain: 0, fadeTicks: FADE_TICKS, atWord: true } as SoundEvent);
      if (o.next === "same man") events.push({ ...row(NEXT, "line:Sal", "Sal.mouth"), tick: l.stop, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
      if (o.next === "other man") events.push({ ...row(NEXT, "line:Vince", "Vince.mouth"), tick: l.stop, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
      reads.push({ audio: audio.currentTime, tick: night.tick });
    }
    player.sync(world);
    await settle();
  };
  for (let guard = 0; !reads.length; guard++) {
    if (guard > l.stop + 8) throw new Error(`${l.id}: the stop row was never read (the night at tick ${night.tick})`);
    await frame(o.shape.kind === "a long frame at the read" && night.tick === l.stop ? o.shape.ticks : 1);
  }
  const tail = l.held + l.rest + FADE_TICKS + 2 * CATCH_UP + 8;
  for (let i = 0; i < tail + (o.shape.kind === "in step" ? 0 : o.shape.ticks); i++) {
    if (o.then && framesAfter === 1 && thenAt === null) {
      if (o.then === "stand up") { thenAt = audio.currentTime; player.standUp(); }
      else {
        // The player sees a new log in its next frame: that frame's time is the one written down.
        events = [];
        (world as unknown as { sound: { events: SoundEvent[] } }).sound = { events };
        framesAfter++;
        await frame(1);
        thenAt = audio.currentTime;
        continue;
      }
    }
    framesAfter++;
    if (!afterDone && o.shape.kind === "a long frame after the read") { afterDone = true; await frame(o.shape.ticks); continue; }
    if (!afterDone && o.shape.kind === "the audio clock stands after the read") { afterDone = true; for (let k = 0; k < o.shape.ticks; k++) await frame(1, false); continue; }
    await frame(1);
  }
  // In ticks of the made-up AUDIO clock.
  const t = (s: number | null | undefined) => (s === null || s === undefined ? NaN : Math.round(s * hz * 1e6) / 1e6);
  // When a voice's level begins its fall to nothing, read off what was written on its own gain (the made-up param
  // keeps every call): the earliest fall that still stands, one written ahead and then taken back not counted.
  const fallOf = (s: (typeof audio.starts)[number]) => {
    const calls = gainCalls.get(s) ?? [];
    let falls: number[] = [];
    for (let i = 0; i < calls.length; i++) {
      if (calls[i].kind === "cancel") falls = falls.filter((at) => at < calls[i].time - 1e-9);
      else if (calls[i].kind === "ramp" && calls[i].value === 0 && i > 0 && calls[i - 1].kind === "set") falls.push(calls[i - 1].time);
    }
    return falls.length ? t(Math.min(...falls)) : NaN;
  };
  const of = (id: string) => audio.starts.filter((s) => s.buffer !== null && s.buffer === loader.buffer(id)).map((s) => ({ when: t(s.started?.when), offset: t(s.started?.offset), stopped: t(s.stopped as number | null), fallAt: fallOf(s) }));
  const olds = of(l.id);
  const old = olds[0];
  const read = reads[0];
  const atRead = t(read.audio);
  // The held voice's REAL place in its file when the stop row is read, by the audio clock; the place its level begins to fall.
  const place = atRead - old.when + old.offset;
  const fall = old.fallAt - old.when + old.offset;
  return { olds, old, nexts: of(NEXT), thirds: of(THIRD), atRead, readTick: read.tick, place, fall, thenAt: thenAt === null ? null : t(thenAt) };
};

/**
 * Where the voice should end, by the line's own times (the rule of B11204, as tests/talk.wordcut-late.test.ts holds
 * it): at the end of the word it is saying where it stands when the stop row is read ON TIME (the row's place less
 * the hold), never more than the hold on; and at its real place when the row is read, where that is already at or
 * past that end.
 */
const wanted = (l: Timed, place: number) => {
  const onTime = l.stop - l.held;
  return Math.max(place, onTime + Math.min(l.held, restAt(l, onTime)));
};
const shapesOf = (l: Timed): Shape[] => [
  { kind: "in step" },
  { kind: "a long frame after the read", ticks: CATCH_UP + 1 },
  { kind: "a long frame after the read", ticks: l.rest + CATCH_UP + 1 },
  { kind: "a long frame at the read", ticks: CATCH_UP + 1 },
  { kind: "the audio clock stands after the read", ticks: l.rest + CATCH_UP + 1 },
];
const nameOf = (s: Shape, i: number) => `${i}. ${s.kind}${s.kind === "in step" ? "" : i === 1 || i === 3 ? " (the shortest frame that drops a tick)" : " (longer than the rest of the word)"}`;

test("REAL TIMING, another man's line on the stop row: the held voice's level begins to fall at the end of the word it is really saying, in step and out of step; he starts in the frame his row is read", async () => {
  const names: string[] = [];
  const bad = new Map<string, { n: number; first: string; most: number }>();
  const ran = new Map<string, number>();
  let ahead = 0, neverEnded = 0;
  for (const l of timed) {
    const shapes = shapesOf(l);
    for (let i = 0; i < shapes.length; i++) {
      const name = nameOf(shapes[i], i);
      if (!names.includes(name)) names.push(name);
      const r = await run({ l, shape: shapes[i], next: "other man", times: true });
      ran.set(name, (ran.get(name) ?? 0) + 1);
      const said = `${l.id} "${l.word}" (stop ${l.stop}, held ${l.held}, rest ${l.rest}), ${name}`;
      expect(r.olds.length, `${said}: the line sounded once`).toBe(1);
      expect(r.old.offset, `${said}: from its first sample`).toBe(0);
      expect(r.old.when, `${said}: the line was held: its voice started when its decode landed`).toBeCloseTo(l.held, 6);
      expect(r.nexts.length, `${said}: the other man sounded once`).toBe(1);
      expect(r.nexts[0].when, `${said}: the other man starts in the frame his row is read`).toBeCloseTo(r.atRead, 6);
      expect(r.nexts[0].offset, `${said}: the other man loses nothing of his head`).toBe(0);
      if (r.place >= l.stop) ahead++;
      const want = wanted(l, r.place);
      // A voice that was never ended ran on to its file's own end: that is where its sound stopped.
      const never = Number.isNaN(r.old.stopped);
      const fall = never ? l.len : r.fall;
      if (never) neverEnded++;
      if (Math.abs(fall - want) > 1e-6) {
        const b = bad.get(name) ?? { n: 0, first: "", most: 0 };
        b.n++;
        if (!b.first) b.first = `${said}: the voice ${r.place} ticks into its file when the row is read; ${never ? `it was never ended and ran to its file's end, ${l.len} ticks in` : `its level begins to fall ${r.fall} ticks in`}, the word it is saying ends by ${want}`;
        b.most = Math.max(b.most, Math.abs(fall - want));
        bad.set(name, b);
      }
    }
  }
  console.log(
    `RECEIPT stall, real timing, another man beside: lines ${timed.length}; the night owes at most ${CATCH_UP} ticks a frame (clock.maxCatchUpTicks)\n` +
      names.map((n) => { const b = bad.get(n); return `  ${n}: runs ${ran.get(n)}; the fall begins off the end of the word in ${b?.n ?? 0}${b ? `, by ${b.most} ticks at the most [${b.first}]` : ""}`; }).join("\n") +
      `\n  runs in which the voice stands at or past the stop row's own place when the row is read (ended in that frame, as a voice that was not held): ${ahead}; runs in which the held voice was never ended and ran to its file's end: ${neverEnded}`,
  );
  expect([...bad].map(([n, b]) => `${n}: ${b.n} runs, the first ${b.first}`)).toEqual([]);
}, 900_000);

// The same man's next line starts on a tick of the night, as every voice does. Where the audio clock runs, the
// held voice's fall has begun by then, at its word's end. Where the audio clock STANDS (shape 4) the night comes
// to the next line's tick with the held word not yet over: the next line then ends the held voice where it
// stands. That is counted and printed below, not hidden: it is the one case here in which a word can be cut.
test("REAL TIMING, the same man's next line on the stop row: it never starts before the held voice's level begins to fall, and the fall is never later than the word's end, in step and out of step", async () => {
  const bad: string[] = [];
  let runs = 0, mostGap = 0, cutByNext = 0, cutByNextFirst = "";
  for (const l of timed) {
    const shapes = shapesOf(l);
    for (let i = 0; i < shapes.length; i++) {
      const r = await run({ l, shape: shapes[i], next: "same man", times: true });
      runs++;
      const said = `${l.id} "${l.word}", ${nameOf(shapes[i], i)}`;
      expect(r.olds.length, said).toBe(1);
      expect(r.old.when, `${said}: the line was held`).toBeCloseTo(l.held, 6);
      expect(r.nexts.length, `${said}: the next line sounded once`).toBe(1);
      expect(r.nexts[0].offset, `${said}: nothing of the next line's head is lost`).toBe(0);
      if (Number.isNaN(r.old.stopped)) { bad.push(`${said}: the held voice was never ended`); continue; }
      const fallOnClock = r.old.fallAt;
      const want = wanted(l, r.place);
      const stands = shapes[i].kind === "the audio clock stands after the read";
      // Ended by the next line's own start (a key names one playing sound): the fall begins the moment that line starts.
      const byNext = Math.abs(r.nexts[0].when - fallOnClock) <= 1e-6;
      const fall = r.fall;
      if (fall > want + 1e-6) bad.push(`${said}: the fall begins ${fall} ticks in, later than the word's end at ${want}`);
      else if (fall < want - 1e-6) {
        if (!stands || !byNext) bad.push(`${said}: the held voice was ended ${fall} ticks in, before its word's end at ${want}${stands ? ", and not by the next line's start" : ""}`);
        else {
          cutByNext++;
          if (!cutByNextFirst) cutByNextFirst = `${said}: ended ${fall} ticks in, its word ends by ${want}`;
        }
      }
      if (r.nexts[0].when < fallOnClock - 1e-6) bad.push(`${said}: the next line starts ${fallOnClock - r.nexts[0].when} ticks before the held voice's level begins to fall`);
      mostGap = Math.max(mostGap, r.nexts[0].when - fallOnClock);
    }
  }
  console.log(`RECEIPT stall, real timing, the same man's next line: runs ${runs}; wrong ${bad.length}${bad.length ? ` [the first: ${bad[0]}]` : ""}; the longest wait of the next line past the fall's beginning ${mostGap} ticks of the audio clock; while the audio clock stood, the next line's start on its own tick ended the held voice before its word's end in ${cutByNext} runs${cutByNextFirst ? ` [the first: ${cutByNextFirst}]` : ""}`);
  expect(bad.slice(0, 5)).toEqual([]);
}, 900_000);

test("NO TIMINGS (the loader hands the player none): the held voice is ended in the frame its stop row is read, in step and out of step, and the other man starts in that frame", async () => {
  let runs = 0;
  for (const l of timed) {
    const shapes = shapesOf(l);
    for (let i = 0; i < shapes.length; i++) {
      const r = await run({ l, shape: shapes[i], next: "other man", times: false });
      runs++;
      const said = `${l.id}, no timings, ${nameOf(shapes[i], i)}`;
      expect(r.old.when, `${said}: the line was held`).toBeCloseTo(l.held, 6);
      expect(r.old.stopped - FADE_TICKS, `${said}: ended in the frame the row is read`).toBeCloseTo(r.atRead, 6);
      expect(r.nexts[0].when, `${said}: the other man in that frame`).toBeCloseTo(r.atRead, 6);
    }
  }
  console.log(`RECEIPT stall, no timings: runs ${runs}; every held voice ended in the frame its stop row was read`);
  expect(runs).toBeGreaterThan(0);
}, 900_000);

test("REAL TIMING, an unrelated man's line sounding through it all: it is never stopped, and the held voice ends with its word as without him", async () => {
  let runs = 0;
  for (const l of timed) {
    const shapes = shapesOf(l);
    for (let i = 0; i < shapes.length; i++) {
      const said = `${l.id}, ${nameOf(shapes[i], i)}`;
      const r = await run({ l, shape: shapes[i], next: "other man", times: true, third: true });
      runs++;
      expect(r.old.when, `${said}: the line was held`).toBeCloseTo(l.held, 6);
      expect(r.thirds.length, `${said}: the unrelated man's line sounded once`).toBe(1);
      expect(r.thirds[0].when, `${said}: the unrelated man's voice starts with the line, before the stop row is read`).toBeCloseTo(l.held, 6);
      expect(Math.abs(r.fall - wanted(l, r.place)), `${said}: with him sounding, the held voice's fall begins ${r.fall} ticks in, the word ends by ${wanted(l, r.place)}`).toBeLessThanOrEqual(1e-6);
      expect(Number.isNaN(r.thirds[0].stopped), `${said}: the unrelated man's voice was stopped at ${r.thirds[0].stopped}`).toBe(true);
      expect(r.thirds[0].offset, said).toBe(0);
    }
  }
  console.log(`RECEIPT stall, an unrelated man sounding through: runs ${runs}; his voice never stopped; the held voice's fall began at the end of its word in all`);
  expect(runs).toBeGreaterThan(0);
}, 900_000);

test("the log replaced, and the player stood up, one frame after the stop row while the held word still sounds: the held voice ends then, and nothing of it later", async () => {
  let replaced = 0, stood = 0;
  for (const l of timed) {
    // THE LOG IS REPLACED (the player left the night and came back) one frame after the stop row, in step: every
    // voice is ended at once, the held one too, and nothing of it is ended later.
    {
      const r = await run({ l, shape: { kind: "in step" }, next: "other man", times: true, then: "the log is replaced" });
      replaced++;
      expect(r.thenAt, l.id).not.toBeNull();
      expect(r.old.stopped, `${l.id}, the log replaced: the held voice ended no later than that frame`).toBeLessThanOrEqual(r.thenAt! + 1e-6);
      expect(r.olds.length, `${l.id}, the log replaced: the line did not sound again`).toBe(1);
    }
    // STAND UP one frame after the stop row: the held voice ends with the master's close, no later.
    {
      const r = await run({ l, shape: { kind: "in step" }, next: "other man", times: true, then: "stand up" });
      stood++;
      expect(r.old.stopped, `${l.id}, stood up: the held voice ended with the master's close`).toBeLessThanOrEqual(r.thenAt! + TUNING.stopFadeSeconds * hz + 1e-6);
    }
  }
  console.log(`RECEIPT stall, the log replaced one frame after the stop row: ${replaced} runs, the held voice ended in that frame at the latest and did not sound again; stood up one frame after: ${stood} runs, ended with the master's close at the latest`);
  expect(replaced + stood).toBeGreaterThan(0);
}, 900_000);
