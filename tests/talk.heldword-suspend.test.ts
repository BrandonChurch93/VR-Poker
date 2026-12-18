// A HELD VOICE STOPPED AT A WORD, THE SAME MAN'S NEXT LINE, AND AN AUDIO CLOCK THAT STANDS OR RUNS OUT OF STEP WITH
// THE NIGHT (the lead's B11240, 10:18 and 10:21 PM MT, Dec 17, 2026: "Test actual resumption separately from a clock
// that never returns ... Guard against stale starts after superseding stop/next/replay/leave, lost lines, or
// overlap"; "check unaligned start/stop times (fractional audio time) as well as suspended context, including an
// explicit second stop during the wait, clearing the key on stand up, and never letting any one pending man delay
// other men or a new night").
//
// The harness is that of tests/talk.heldword-stall.test.ts: the real loader and player on a made-up AudioContext,
// every timed line of the list with its own length and word times, every frame given to the real TickClock. What
// is checked is read off the made-up audio clock and the calls written on each voice's own gain. Nobody here can
// hear; what the ear makes of it: UNKNOWN.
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
  | { kind: "the audio clock stands after the read"; ticks: number }
  /** For the `ticks` frames up to and with the one the stop row is read in, the night goes on and the audio clock stands: the voice is that far short of where the night takes it to be. */
  | { kind: "the audio clock stands before the read"; ticks: number }
  /** From the stop row's frame to the end of the run the night goes on and the audio clock stands. */
  | { kind: "the audio clock never comes back"; ticks: number };
/** Something that happens while the audio clock stands: before the next line's tick has come ("in the wait"), or after it ("put off"). */
type During = { what: "the next line is stopped" | "the held line is stopped again, marked" | "the held line is stopped again, no mark" | "another man speaks" | "the log is replaced" | "stand up, then a new night"; when: "in the wait" | "put off" };
type Opts = { l: Timed; shape: Shape; next: "same man" | "other man" | "nobody"; times: boolean; third?: boolean; then?: "the log is replaced" | "stand up"; during?: During; /** In one frame after the line has started the audio clock goes on by a tick and this part of a tick (the two clocks out of step by a part of a tick from there on). */ drift?: number; /** The audio clock ALSO stands for this many frames up to and with the one the stop row is read in (with a shape that stands after the read: both sides). */ before?: number; /** The stop row carries no mark: a line stopped at once (a forced interruption). */ unmarked?: boolean };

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
  let released = false, afterDone = false, framesAfter = 0, drifted = false;
  let duringAt: number | null = null;
  /** One drawn frame, `long` ticks of the wall long. `audioRuns`: the sound's own clock goes on through it. */
  const frame = async (long: number, audioRuns = true) => {
    let extra = 0;
    if (released && !drifted && o.drift) { extra = o.drift; drifted = true; }
    if (audioRuns) audio.advance((long + extra) / hz);
    const from = night.tick;
    night.advance(night.owed((long * 1000) / hz));
    (world as { tick: number }).tick = night.tick;
    if (!released && from < 1 + l.held && night.tick >= 1 + l.held) { release(); released = true; await settle(); }
    if (!reads.length && night.tick >= 1 + l.stop) {
      events.push({ ...row(l.id, "line:Sal", "Sal.mouth"), tick: l.stop, action: "stop", gain: 0, fadeTicks: FADE_TICKS, ...(o.unmarked ? {} : { atWord: true }) } as SoundEvent);
      if (o.next === "same man") events.push({ ...row(NEXT, "line:Sal", "Sal.mouth"), tick: l.stop, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
      if (o.next === "other man") events.push({ ...row(NEXT, "line:Vince", "Vince.mouth"), tick: l.stop, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
      reads.push({ audio: audio.currentTime, tick: night.tick });
    }
    player.sync(world);
    await settle();
  };
  const stoodBefore = o.shape.kind === "the audio clock stands before the read" ? o.shape.ticks : (o.before ?? 0);
  for (let guard = 0; !reads.length; guard++) {
    if (guard > l.stop + 8) throw new Error(`${l.id}: the stop row was never read (the night at tick ${night.tick})`);
    await frame(o.shape.kind === "a long frame at the read" && night.tick === l.stop ? o.shape.ticks : 1, !(stoodBefore > 0 && night.tick >= l.stop - stoodBefore + 1));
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
    if (!afterDone && (o.shape.kind === "the audio clock stands after the read" || o.shape.kind === "the audio clock never comes back")) {
      afterDone = true;
      const never = o.shape.kind === "the audio clock never comes back";
      const frames = never ? o.shape.ticks + tail : o.shape.ticks;
      const duringK = o.during ? (o.during.when === "in the wait" ? 0 : l.rest + 1) : -1;
      for (let k = 0; k < frames; k++) {
        if (k === duringK && o.during) {
          const what = o.during.what;
          if (what === "the next line is stopped") events.push({ ...row(NEXT, "line:Sal", "Sal.mouth"), tick: night.tick, action: "stop", gain: 0, fadeTicks: FADE_TICKS } as SoundEvent);
          else if (what === "the held line is stopped again, marked" || what === "the held line is stopped again, no mark") events.push({ ...row(l.id, "line:Sal", "Sal.mouth"), tick: night.tick, action: "stop", gain: 0, fadeTicks: FADE_TICKS, ...(what === "the held line is stopped again, marked" ? { atWord: true } : {}) } as SoundEvent);
          else if (what === "another man speaks") events.push({ ...row(THIRD, "line:Dom", "Dom.mouth"), tick: night.tick, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
          else {
            if (what === "stand up, then a new night") { player.standUp(); await player.resume(); }
            // A new log, and in it the same man's key with another line on this tick.
            events = [{ ...row(THIRD, "line:Sal", "Sal.mouth"), tick: night.tick, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent];
            (world as unknown as { sound: { events: SoundEvent[] } }).sound = { events };
          }
          duringAt = audio.currentTime;
        }
        await frame(1, false);
      }
      if (never) break;
      continue;
    }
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
  return { olds, old, nexts: of(NEXT), thirds: of(THIRD), atRead, readTick: read.tick, place, fall, thenAt: thenAt === null ? null : t(thenAt), duringAt: duringAt === null ? null : t(duringAt), endAudio: t(audio.currentTime), endTick: night.tick, starts: audio.starts.length, stats: player.stats() };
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

const stands = (l: Timed): Shape => ({ kind: "the audio clock stands after the read", ticks: l.rest + CATCH_UP + 1 });
const neverBack = (l: Timed): Shape => ({ kind: "the audio clock never comes back", ticks: l.rest + CATCH_UP + 1 });
/** A voice that was never heard: it never started, or it was stopped no later than its own start on the audio clock. */
const neverSounded = (v: { when: number; stopped: number } | undefined) => v === undefined || v.stopped <= v.when + 1e-6;
const first = (bad: string[]) => `${bad.length}${bad.length ? ` [the first: ${bad[0]}]` : ""}`;

test("THE CLOCK COMES BACK, the same man's next line on the stop row: the held voice says its word out, the next line starts as its level begins to fall, once, from its first sample", async () => {
  const bad: string[] = [];
  for (const l of timed) {
    const r = await run({ l, shape: stands(l), next: "same man", times: true });
    const said = `${l.id} "${l.word}"`;
    const want = wanted(l, r.place);
    if (r.olds.length !== 1) { bad.push(`${said}: the held line started ${r.olds.length} times`); continue; }
    if (Math.abs(r.fall - want) > 1e-6) { bad.push(`${said}: the held voice's fall begins ${r.fall} ticks into its file, its word ends by ${want}`); continue; }
    if (r.nexts.length !== 1) { bad.push(`${said}: the next line started ${r.nexts.length} times`); continue; }
    if (r.nexts[0].offset !== 0) bad.push(`${said}: the next line starts ${r.nexts[0].offset} ticks into its file`);
    if (Math.abs(r.nexts[0].when - r.old.fallAt) > 1e-6) bad.push(`${said}: the next line starts at ${r.nexts[0].when} on the audio clock, the held voice's fall begins at ${r.old.fallAt}`);
    if (!Number.isNaN(r.nexts[0].stopped)) bad.push(`${said}: the next line was stopped at ${r.nexts[0].stopped}`);
  }
  console.log(`RECEIPT suspended, the clock comes back, the same man's next line: runs ${timed.length}; wrong ${first(bad)}`);
  expect(bad).toEqual([]);
});

test("THE CLOCK NEVER COMES BACK, the same man's next line: nothing of the held word is cut and nothing new has sounded; the night goes on and nothing waits for a tick", async () => {
  const bad: string[] = [];
  for (const l of timed) {
    const r = await run({ l, shape: neverBack(l), next: "same man", times: true });
    const said = `${l.id} "${l.word}"`;
    expect(r.endAudio, `${said}: the audio clock stood from the read`).toBeCloseTo(r.atRead, 6);
    expect(r.endTick, `${said}: the night went on`).toBeGreaterThan(r.readTick + l.rest + CATCH_UP);
    if (!(r.old.fallAt > r.endAudio + 1e-6)) bad.push(`${said}: the held voice's fall is written for ${r.old.fallAt}, the audio clock stands at ${r.endAudio} (cut where it stands)`);
    else if (Math.abs(r.fall - wanted(l, r.place)) > 1e-6) bad.push(`${said}: the fall is written ${r.fall} ticks into the file, the word ends by ${wanted(l, r.place)}`);
    if (r.nexts.length > 1) bad.push(`${said}: the next line started ${r.nexts.length} times`);
    if (r.nexts.length === 1 && !(r.nexts[0].when > r.endAudio + 1e-6)) bad.push(`${said}: the next line was started at ${r.nexts[0].when} with the audio clock standing at ${r.endAudio}, beside the held word`);
    if (r.nexts.length === 1 && Math.abs(r.nexts[0].when - r.old.fallAt) > 1e-6) bad.push(`${said}: the next line is set for ${r.nexts[0].when}, the held voice's fall for ${r.old.fallAt}`);
    if (r.stats.waitingForLine !== 0) bad.push(`${said}: ${r.stats.waitingForLine} line(s) still wait for a tick at the end`);
  }
  console.log(`RECEIPT suspended, the clock never comes back, the same man's next line: runs ${timed.length}; wrong ${first(bad)}`);
  expect(bad).toEqual([]);
});

test("ANOTHER MAN SPEAKS while the clock stands (in the wait, and once the next line is put off; the clock comes back, and never): his line is started in the frame its row is read and is never stopped", async () => {
  const bad: string[] = [];
  let runs = 0;
  for (const l of timed) {
    for (const when of ["in the wait", "put off"] as const) {
      for (const shape of [stands(l), neverBack(l)]) {
        const r = await run({ l, shape, next: "same man", times: true, during: { what: "another man speaks", when } });
        runs++;
        const said = `${l.id} "${l.word}", ${when}, ${shape.kind}`;
        if (r.thirds.length !== 1) { bad.push(`${said}: the other man's line started ${r.thirds.length} times`); continue; }
        if (Math.abs(r.thirds[0].when - r.duringAt!) > 1e-6 || r.thirds[0].offset !== 0) bad.push(`${said}: the other man's line is started for ${r.thirds[0].when}, ${r.thirds[0].offset} ticks in; the audio clock stood at ${r.duringAt} when his row was read`);
        if (!Number.isNaN(r.thirds[0].stopped)) bad.push(`${said}: the other man's line was stopped at ${r.thirds[0].stopped}`);
        if (shape.kind === "the audio clock stands after the read") {
          if (Math.abs(r.fall - wanted(l, r.place)) > 1e-6) bad.push(`${said}: the held voice's fall begins ${r.fall} ticks in, its word ends by ${wanted(l, r.place)}`);
          else if (r.nexts.length !== 1 || Math.abs(r.nexts[0].when - r.old.fallAt) > 1e-6) bad.push(`${said}: the next line started ${r.nexts.length} times${r.nexts.length ? `, at ${r.nexts[0].when}; the fall begins at ${r.old.fallAt}` : ""}`);
        }
      }
    }
  }
  console.log(`RECEIPT suspended, another man speaks meanwhile: runs ${runs}; wrong ${first(bad)}`);
  expect(bad).toEqual([]);
});

test("A STOP ROW FOR THE NEXT LINE while the clock stands (in the wait, and once it is put off): the next line never sounds, and the held voice still says its word out when the clock comes back", async () => {
  const bad: string[] = [];
  let runs = 0, takenBack = 0;
  for (const l of timed) {
    for (const when of ["in the wait", "put off"] as const) {
      const r = await run({ l, shape: stands(l), next: "same man", times: true, during: { what: "the next line is stopped", when } });
      runs++;
      if (r.nexts.length === 1 && neverSounded(r.nexts[0])) takenBack++;
      const said = `${l.id} "${l.word}", ${when}`;
      if (!neverSounded(r.nexts[0]) || r.nexts.length > 1) bad.push(`${said}: the stopped next line sounded (started ${r.nexts.length} times${r.nexts.length ? `, at ${r.nexts[0].when}, stopped at ${r.nexts[0].stopped}` : ""})`);
      if (Math.abs(r.fall - wanted(l, r.place)) > 1e-6) bad.push(`${said}: the held voice's fall begins ${r.fall} ticks in, its word ends by ${wanted(l, r.place)}`);
    }
  }
  console.log(`RECEIPT suspended, the next line stopped meanwhile: runs ${runs}; wrong ${first(bad)}; runs in which a source set for a later time was taken back before it sounded: ${takenBack}`);
  expect(bad).toEqual([]);
});

test("THE LOG REPLACED, AND STAND UP THEN A NEW NIGHT, while the next line is put off: the key is free (the same man's new line starts in the frame its row is read), the line put off never sounds, the held voice is ended there", async () => {
  const bad: string[] = [];
  let runs = 0, takenBack = 0;
  for (const l of timed) {
    for (const what of ["the log is replaced", "stand up, then a new night"] as const) {
      const r = await run({ l, shape: stands(l), next: "same man", times: true, during: { what, when: "put off" } });
      runs++;
      if (r.nexts.length === 1 && neverSounded(r.nexts[0])) takenBack++;
      const said = `${l.id} "${l.word}", ${what}`;
      if (r.thirds.length !== 1) { bad.push(`${said}: the new night's line started ${r.thirds.length} times`); continue; }
      if (Math.abs(r.thirds[0].when - r.duringAt!) > 1e-6 || r.thirds[0].offset !== 0) bad.push(`${said}: the new night's line is started for ${r.thirds[0].when}, ${r.thirds[0].offset} ticks in; the audio clock stood at ${r.duringAt}`);
      if (!Number.isNaN(r.thirds[0].stopped)) bad.push(`${said}: the new night's line was stopped at ${r.thirds[0].stopped}`);
      if (!neverSounded(r.nexts[0]) || r.nexts.length > 1) bad.push(`${said}: the line put off sounded (started ${r.nexts.length} times${r.nexts.length ? `, at ${r.nexts[0].when}, stopped at ${r.nexts[0].stopped}` : ""})`);
      const least = TUNING.stopFadeSeconds * hz;
      if (!(r.old.stopped <= r.duringAt! + (what === "the log is replaced" ? 0 : least) + 1e-6)) bad.push(`${said}: the held voice goes on to ${r.old.stopped}; the audio clock stood at ${r.duringAt}`);
      if (r.starts > 3) bad.push(`${said}: ${r.starts} sources were started in all`);
    }
  }
  console.log(`RECEIPT suspended, the log replaced / stand up and a new night, the next line put off: runs ${runs}; wrong ${first(bad)}; runs in which a source set for a later time was taken back before it sounded: ${takenBack}`);
  expect(bad).toEqual([]);
});

test("OUT OF STEP BY A PART OF A TICK (the audio clock a part of a tick ahead of the night, and behind it): the held voice's fall begins at its word's end in the file to the part of a tick, and the same man's next line never starts before it", async () => {
  const bad: string[] = [];
  let runs = 0, mostAfter = 0;
  for (const l of timed) {
    for (const drift of [0.37, -0.37]) {
      for (const shape of [{ kind: "in step" }, { kind: "a long frame after the read", ticks: CATCH_UP + 1 }] as Shape[]) {
        for (const next of ["other man", "same man"] as const) {
          const r = await run({ l, shape, next, times: true, drift });
          runs++;
          const said = `${l.id} "${l.word}", the audio clock ${drift > 0 ? "ahead" : "behind"} by ${Math.abs(drift)} of a tick, ${shape.kind}, ${next}`;
          expect(Math.abs(r.place - Math.round(r.place)), `${said}: the voice stands a part of a tick off the night when the row is read`).toBeGreaterThan(0.3);
          const want = wanted(l, r.place);
          if (Math.abs(r.fall - want) > 1e-6) { bad.push(`${said}: the fall begins ${r.fall} ticks into the file, the word ends by ${want}`); continue; }
          if (r.nexts.length !== 1 || r.nexts[0].offset !== 0) { bad.push(`${said}: the next line started ${r.nexts.length} times`); continue; }
          if (next === "same man") {
            if (r.nexts[0].when < r.old.fallAt - 1e-6) bad.push(`${said}: the next line starts at ${r.nexts[0].when}, before the fall begins at ${r.old.fallAt}`);
            if (shape.kind === "in step") mostAfter = Math.max(mostAfter, r.nexts[0].when - r.old.fallAt);
          }
        }
      }
    }
  }
  console.log(`RECEIPT out of step by a part of a tick: runs ${runs}; wrong ${first(bad)}; in step, the same man's next line starts at the most ${mostAfter} ticks after the fall begins`);
  expect(mostAfter).toBeLessThan(1);
  expect(bad).toEqual([]);
});

test("THE CLOCK STOOD BEFORE THE STOP ROW WAS READ (the voice short of where the night takes it to be), another man's line on the stop row: the held voice goes on no further than the end of the word it is really saying", async () => {
  const bad: string[] = [];
  let runs = 0, lines = 0, most = 0, mostOf = "";
  for (const l of timed) {
    const onTime = l.stop - l.held;
    const stood = [...new Set([3, onTime - 1])].filter((n) => n >= 1 && n <= onTime - 1);
    if (stood.length) lines++;
    for (const n of stood) {
      const r = await run({ l, shape: { kind: "the audio clock stands before the read", ticks: n }, next: "other man", times: true });
      runs++;
      const said = `${l.id}, the clock stood ${n} ticks`;
      expect(r.place, `${said}: the voice stands that far short when the row is read`).toBeCloseTo(onTime - n, 6);
      // By the voice's REAL place: the rest of the word it is saying there, never past the stop row's own place in the line; at once between two words.
      const want = r.place + Math.min(l.stop - r.place, restAt(l, r.place));
      if (Number.isNaN(r.old.fallAt)) { bad.push(`${said}: the held voice was never ended`); continue; }
      if (Math.abs(r.fall - want) > 1e-6) bad.push(`${said}: the voice ${r.place} ticks into its file when the row is read; its fall begins ${r.fall} ticks in (${r.fall - r.place} ticks on); the word it is saying ends by ${want}`);
      if (r.fall - r.place > most) { most = r.fall - r.place; mostOf = said; }
      if (r.nexts.length !== 1 || Math.abs(r.nexts[0].when - r.atRead) > 1e-6) bad.push(`${said}: the other man's line started ${r.nexts.length} times${r.nexts.length ? `, at ${r.nexts[0].when}; his row was read at ${r.atRead}` : ""}`);
    }
  }
  console.log(`RECEIPT the clock stood before the read, another man beside: lines ${lines}, runs ${runs}; wrong ${first(bad)}; the longest a held voice went on after its stop row was read: ${most} ticks [${mostOf}]`);
  expect(bad).toEqual([]);
});

test("A SECOND STOP ROW FOR THE HELD LINE while the clock stands (marked and with no mark; in the wait, and once the next line is put off): the held voice goes on no further than its word's end, nothing of it comes back, and the next line, where it sounds, starts once, from its first sample, no sooner than the fall begins", async () => {
  const bad: string[] = [];
  let runs = 0;
  const count: Record<string, { atOnce: number; wordOut: number; nextSounded: number; nextNever: number }> = {};
  for (const l of timed) {
    for (const what of ["the held line is stopped again, marked", "the held line is stopped again, no mark"] as const) {
      for (const when of ["in the wait", "put off"] as const) {
        const r = await run({ l, shape: stands(l), next: "same man", times: true, during: { what, when } });
        runs++;
        const said = `${l.id} "${l.word}", ${what}, ${when}`;
        const c = (count[`${what}, ${when}`] ??= { atOnce: 0, wordOut: 0, nextSounded: 0, nextNever: 0 });
        const want = wanted(l, r.place);
        if (r.olds.length !== 1) { bad.push(`${said}: the held line started ${r.olds.length} times`); continue; }
        if (Number.isNaN(r.old.fallAt)) { bad.push(`${said}: the held voice was never ended`); continue; }
        if (r.fall > want + 1e-6 || r.fall < r.place - 1e-6) bad.push(`${said}: the held voice's fall begins ${r.fall} ticks into its file; it stood at ${r.place} when the first stop row was read and its word ends by ${want}`);
        if (Math.abs(r.fall - want) <= 1e-6) c.wordOut++;
        else if (Math.abs(r.fall - r.place) <= 1e-6) c.atOnce++;
        const sounded = r.nexts.filter((n) => !neverSounded(n));
        if (sounded.length > 1) bad.push(`${said}: the next line sounded ${sounded.length} times`);
        if (sounded.length === 1) {
          c.nextSounded++;
          if (sounded[0].offset !== 0) bad.push(`${said}: the next line starts ${sounded[0].offset} ticks into its file`);
          if (sounded[0].when < r.old.fallAt - 1e-6) bad.push(`${said}: the next line starts at ${sounded[0].when} on the audio clock, before the held voice's fall begins at ${r.old.fallAt}`);
          if (!Number.isNaN(sounded[0].stopped)) bad.push(`${said}: the next line was stopped at ${sounded[0].stopped}`);
        } else c.nextNever++;
        // ONCE THE NEXT LINE HAS THE KEY (put off) a stop row for the line before it is not for it: as in step, where the next line sounds by then.
        if (when === "put off" && sounded.length !== 1) bad.push(`${said}: the next line, put off already, never sounded (a stop row for the line before it took it away)`);
        if (when === "put off" && Math.abs(r.fall - want) > 1e-6) bad.push(`${said}: the held voice's fall begins ${r.fall} ticks in, its word ends by ${want}`);
      }
    }
  }
  console.log(`RECEIPT suspended, a second stop row for the held line: runs ${runs}; wrong ${first(bad)}; ${Object.entries(count).map(([k, c]) => `[${k}: held voice ended at once ${c.atOnce}, at its word's end ${c.wordOut}; the next line sounded ${c.nextSounded}, never sounded ${c.nextNever}]`).join(" ")}`);
  expect(bad).toEqual([]);
});

test("THE CLOCK STOOD BEFORE THE READ, the same man's next line; and THE CLOCK STANDS ON BOTH SIDES OF THE READ (same man, other man): the held voice ends at the end of the word it is really saying, the same man's next line starts once, from its first sample, no sooner than the fall begins, another man's line in the frame its row is read", async () => {
  const bad: string[] = [];
  let runs = 0, lines = 0, putOff = 0, inWord = 0, inEarlierWord = 0;
  const CASES = [
    { name: "stood before the read, then runs; same man", both: false, next: "same man" },
    { name: "stands on both sides; same man", both: true, next: "same man" },
    { name: "stands on both sides; other man", both: true, next: "other man" },
  ] as const;
  for (const l of timed) {
    const onTime = l.stop - l.held;
    // How long the clock stood: 3 ticks, as long as the line allows, 1 tick, and the least that leaves the voice inside an EARLIER word than the night's.
    const wordOf = (place: number) => endOfWordTick(l.id, 0, MAX, place, l.times);
    let earlier = 0;
    for (let n = 1; n <= onTime - 1 && !earlier; n++) if (restAt(l, onTime - n) > 0 && wordOf(onTime - n) !== wordOf(onTime)) earlier = n;
    const stood = [...new Set([3, onTime - 1, 1, earlier])].filter((n) => n >= 1 && n <= onTime - 1);
    if (stood.length) lines++;
    for (const n of stood) {
      for (const c of CASES) {
        const shape: Shape = c.both ? { kind: "the audio clock stands after the read", ticks: l.held + n + CATCH_UP + 1 } : { kind: "the audio clock stands before the read", ticks: n };
        const r = await run({ l, shape, next: c.next, times: true, ...(c.both ? { before: n } : {}) });
        runs++;
        const said = `${l.id}, the clock stood ${n} ticks before the read, ${c.name}`;
        expect(r.place, `${said}: the voice stands that far short when the row is read`).toBeCloseTo(onTime - n, 6);
        // By the voice's REAL place: the rest of the word it is saying there, never past the stop row's own place in the line; at once between two words.
        const want = r.place + Math.min(l.stop - r.place, restAt(l, r.place));
        if (want > r.place + 1e-6) { inWord++; if (wordOf(r.place) !== wordOf(onTime)) inEarlierWord++; }
        if (r.olds.length !== 1) { bad.push(`${said}: the held line started ${r.olds.length} times`); continue; }
        if (Number.isNaN(r.old.fallAt)) { bad.push(`${said}: the held voice was never ended`); continue; }
        if (Math.abs(r.fall - want) > 1e-6) { bad.push(`${said}: the voice ${r.place} ticks into its file when the row is read; its fall begins ${r.fall} ticks in; the word it is saying ends by ${want}`); continue; }
        const sounded = r.nexts.filter((x) => !neverSounded(x));
        if (sounded.length !== 1 || r.nexts.length !== 1) { bad.push(`${said}: the next line started ${r.nexts.length} times, sounded ${sounded.length} times`); continue; }
        const next = sounded[0];
        if (next.offset !== 0) bad.push(`${said}: the next line starts ${next.offset} ticks into its file`);
        if (!Number.isNaN(next.stopped)) bad.push(`${said}: the next line was stopped at ${next.stopped}`);
        if (c.next === "other man") {
          if (Math.abs(next.when - r.atRead) > 1e-6) bad.push(`${said}: the other man's line starts at ${next.when}; his row was read at ${r.atRead}`);
        } else {
          if (next.when < r.old.fallAt - 1e-6) bad.push(`${said}: the next line starts at ${next.when} on the audio clock, before the held voice's fall begins at ${r.old.fallAt}`);
          // Where the clock stands after the read too, the next line's tick comes with the sound where it was: it starts as the fall begins.
          if (c.both && Math.abs(next.when - r.old.fallAt) > 1e-6) bad.push(`${said}: the next line starts at ${next.when} on the audio clock, the held voice's fall begins at ${r.old.fallAt}`);
          if (next.when > r.atRead + 1e-6 && Math.abs(next.when - r.old.fallAt) <= 1e-6) putOff++;
        }
      }
    }
  }
  console.log(`RECEIPT the clock stood before the read (same man), and on both sides (same man, other man): lines ${lines}, runs ${runs}; wrong ${first(bad)}; runs in which the voice stands inside a word when the row is read (it goes on to that word's end; in the others it ends at once): ${inWord}, of them inside an earlier word than the night's: ${inEarlierWord}; runs in which the same man's next line starts after the read, as the fall begins: ${putOff}`);
  expect(inWord, "no run had the voice inside a word").toBeGreaterThan(0);
  expect(inEarlierWord, "no run had the voice inside an earlier word than the night's").toBeGreaterThan(0);
  expect(bad).toEqual([]);
  // Some 6,500 runs: more than the 30 s a test is given unasked (MEASURED Dec 17, 2026: timed out at 30 s).
}, 180_000);

test("A FORCED INTERRUPTION (the one stop row, no mark) with the clocks in step, the clock standing after the read, and standing on both sides: the held voice is ended where it stands when the row is read; the same man's next line sounds once, from its first sample, no sooner; another man's line in the frame its row is read", async () => {
  const bad: string[] = [];
  let runs = 0;
  for (const l of timed) {
    const onTime = l.stop - l.held;
    const n = Math.min(3, onTime - 1);
    const SHAPES: { name: string; shape: Shape; before?: number }[] = [
      { name: "in step", shape: { kind: "in step" } },
      { name: "the clock stands after the read", shape: stands(l) },
      ...(n >= 1 ? [{ name: `the clock stands on both sides (${n} ticks before)`, shape: { kind: "the audio clock stands after the read", ticks: l.held + n + CATCH_UP + 1 } as Shape, before: n }] : []),
    ];
    for (const c of SHAPES) {
      for (const next of ["same man", "other man"] as const) {
        const r = await run({ l, shape: c.shape, next, times: true, unmarked: true, ...(c.before ? { before: c.before } : {}) });
        runs++;
        const said = `${l.id} "${l.word}", ${c.name}, ${next}`;
        if (r.olds.length !== 1) { bad.push(`${said}: the held line started ${r.olds.length} times`); continue; }
        if (Number.isNaN(r.old.fallAt)) { bad.push(`${said}: the held voice was never ended`); continue; }
        if (Math.abs(r.fall - r.place) > 1e-6) { bad.push(`${said}: the voice ${r.place} ticks into its file when the row is read; its fall begins ${r.fall} ticks in`); continue; }
        const sounded = r.nexts.filter((x) => !neverSounded(x));
        if (sounded.length !== 1 || r.nexts.length !== 1) { bad.push(`${said}: the next line started ${r.nexts.length} times, sounded ${sounded.length} times`); continue; }
        if (sounded[0].offset !== 0) bad.push(`${said}: the next line starts ${sounded[0].offset} ticks into its file`);
        if (!Number.isNaN(sounded[0].stopped)) bad.push(`${said}: the next line was stopped at ${sounded[0].stopped}`);
        if (next === "other man" && Math.abs(sounded[0].when - r.atRead) > 1e-6) bad.push(`${said}: the other man's line starts at ${sounded[0].when}; his row was read at ${r.atRead}`);
        if (next === "same man" && sounded[0].when < r.old.fallAt - 1e-6) bad.push(`${said}: the next line starts at ${sounded[0].when} on the audio clock, before the held voice's fall begins at ${r.old.fallAt}`);
      }
    }
  }
  console.log(`RECEIPT a forced interruption (one stop row, no mark), in step, the clock standing after the read, and on both sides: runs ${runs}; wrong ${first(bad)}`);
  expect(bad).toEqual([]);
});
