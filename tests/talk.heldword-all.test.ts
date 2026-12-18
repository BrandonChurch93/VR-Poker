// A HELD VOICE STOPPED AT A WORD, FOR EVERY LINE THE LIST HAS CHECKED TIMES FOR (the lead's B11204, 9:37 PM MT,
// Dec 17, 2026: "Respect the interrupted word, never the whole decode delay ... Verify against ALL actual timings
// plus no-times, same-man and hard-stop controls, and identify any audible foreign-speaker overlap beyond that
// single word").
//
// Each line goes through the real loader and the real player on a made-up AudioContext, with its own length and
// the list's own word times, read from disk as the page reads them. The stop tick is the talk's own
// (endOfWordTick) for the line come due in the middle of a word, and that is done for EVERY word of the line in
// turn. The line's decode is held so that, when the stop row is read, its voice stands: (a) on the first tick
// inside that same word (it has the most of the word still to say: the worst case for that word); (b) in the
// middle of the word before; (c) between two words, or before the first. All three holds are found from the
// list's times. No tick is written by hand. No device and no wall time.
//
// Nobody here can hear. "Sounds beside the other man" below means: the held voice is at its level on the made-up
// clock. What the ear makes of it: UNKNOWN.
import { beforeAll, expect, test } from "vitest";
import { config } from "../src/core/config";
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
const inTicks = (seconds: number) => Math.round(seconds * hz * 1e6) / 1e6;
const MAX = Number.MAX_SAFE_INTEGER;

interface Timed { id: string; seconds: number; len: number; times: readonly WordTime[] }
let timed: Timed[];
/** Lines with a length in the list and no checked word times that passed. */
let untimed: { id: string; seconds: number; len: number }[];
beforeAll(async () => {
  await readTheList();
  timed = [];
  untimed = [];
  for (const row of LINES) {
    if (row.kind !== "line") continue;
    const seconds = shipped.lineSeconds(row.id), times = wordTimesOf(row.id);
    if (seconds === undefined) continue;
    const len = Math.max(1, Math.round(seconds * hz));
    if (times) timed.push({ id: row.id, seconds, len, times });
    else untimed.push({ id: row.id, seconds, len });
  }
});

type Opts = { id: string; seconds: number; stop: number; held: number; next: "same man" | "other man"; unmarked?: boolean };
/** One line said on tick 1, its decode landing `held` ticks later, its stop row and the next line's play row on tick 1 + stop. */
const run = async (o: Opts) => {
  const NEXT = o.id === "E1.01" ? "D4.05" : "E1.01";
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [o.id, NEXT], music: [], lineSeconds: o.seconds });
  const audio = new FakeAudio();
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  // Every line of the made-up site has the one length: all line decodes are held until the release. The next
  // line is first asked for after the release, so it is never the one held for its file.
  const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(o.seconds);
  const loader = createLoader(
    { fetchBytes: site.fetchBytes, decode: async (b) => { if (o.held > 0 && isALine(b)) await gate; return audio.decodeAudioData(b); }, log: () => {}, now: () => 0 },
    { decodedLineBytesPerSecond: audio.sampleRate * 4 },
  );
  loader.begin();
  await settle();
  // The player is handed the list's own checked word times, as the page's loader hands them (loader.lineTiming).
  const player = createPlayer({ audio, loader: { ...loader, lineTiming: (id: string) => shipped.lineTiming(id) }, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (id: string, key: string, source: string) => ({ id, kind: "line", take: 0, key, source, at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 }) as const;
  events.push({ ...row(o.id, "line:Sal", "Sal.mouth"), tick: 0, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
  player.sync(world);
  await settle();
  let released = false;
  const last = 1 + o.stop + o.held + FADE_TICKS + 6;
  for (let tick = 2; tick <= last; tick++) {
    audio.advance(1 / hz);
    if (!released && o.held > 0 && tick === 1 + o.held) { release(); released = true; await settle(); }
    if (tick === 1 + o.stop) {
      events.push({ ...row(o.id, "line:Sal", "Sal.mouth"), tick: o.stop, action: "stop", gain: 0, fadeTicks: FADE_TICKS, ...(o.unmarked ? {} : { atWord: true }) } as SoundEvent);
      if (o.next === "same man") events.push({ ...row(NEXT, "line:Sal", "Sal.mouth"), tick: o.stop, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
      else events.push({ ...row(NEXT, "line:Vince", "Vince.mouth"), tick: o.stop, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
    }
    (world as { tick: number }).tick = tick;
    player.sync(world);
    await settle();
  }
  // In ticks of the made-up clock, counted from the reading of the play row (tick 1 is 0).
  const t = (s: number | null | undefined) => (s === null || s === undefined ? NaN : Math.round(s * hz * 1e6) / 1e6);
  return audio.starts.map((s) => ({ when: t(s.started?.when), offset: t(s.started?.offset), stopped: t(s.stopped as number | null) }));
};

type Kind = "just inside the word" | "in the word before" | "between words";
/** The talk's own stop tick for the line come due in the middle of word `k`, and the three holds, all from the list's times. */
const planOf = (l: Timed, k: number) => {
  const w = l.times[k];
  const due = Math.floor((inTicks(w.start) + inTicks(w.end)) / 2);
  const stop = endOfWordTick(l.id, 0, l.len, due, l.times);
  const rest = (place: number) => endOfWordTick(l.id, 0, MAX, place, l.times) - place;
  const holds: { kind: Kind; held: number }[] = [];
  {
    const place = Math.floor(inTicks(w.start)) + 1;
    if (place >= 1 && place < stop && rest(place) > 0) holds.push({ kind: "just inside the word", held: stop - place });
  }
  if (k >= 1) {
    const b = l.times[k - 1];
    const place = Math.floor((inTicks(b.start) + inTicks(b.end)) / 2);
    if (place >= 1 && place < stop && rest(place) > 0) holds.push({ kind: "in the word before", held: stop - place });
  }
  for (let place = Math.ceil(inTicks(w.start)) - 1; place >= 1; place--) if (rest(place) === 0) { holds.push({ kind: "between words", held: stop - place }); break; }
  // A line whose stop would be its own end has no stop row: it runs out. Such a word is not run.
  const runs = stop < l.len - 1 && stop >= 2 && holds.length > 0;
  return { k, w, stop, rest, holds, runs };
};
/** The first word of the line after the one the voice is saying at `place` (after `place`, where it is between words), or null. */
const wordAfter = (l: Timed, place: number) => {
  const cur = l.times.findIndex((x) => inTicks(x.start) < place && inTicks(x.end) > place);
  const i = cur >= 0 ? cur + 1 : l.times.findIndex((x) => inTicks(x.start) >= place);
  return i >= 0 && i < l.times.length ? l.times[i] : null;
};

test("every word of every timed line, another man's line on the stop row's tick: he starts on his own tick; the held voice goes on for the rest of the word it is saying and no more, then the ramp", async () => {
  let lines = 0, words = 0, wordsNotRun = 0, runs = 0, most = 0, mostOf = "", nextWordAtLevel = 0, shortWords = 0, shortRuns = 0;
  const kinds: Kind[] = ["just inside the word", "in the word before", "between words"];
  const byKind = new Map(kinds.map((k) => [k, { runs: 0, sum: 0, most: 0, over12: 0, over30: 0, nextInRamp: 0, nextUnderATick: 0 }]));
  for (const l of timed) {
    let ran = false;
    for (let k = 0; k < l.times.length; k++) {
      const p = planOf(l, k);
      if (!p.runs) { wordsNotRun++; continue; }
      words++;
      ran = true;
      // A short word: shorter than the ramp itself. Counted for the receipt; it is held to every check below like any other.
      const short = inTicks(p.w.end) - inTicks(p.w.start) < FADE_TICKS;
      if (short) shortWords++;
      for (const h of p.holds) {
        runs++;
        if (short) shortRuns++;
        const place = p.stop - h.held;
        const want = p.rest(place);
        const starts = await run({ id: l.id, seconds: l.seconds, stop: p.stop, held: h.held, next: "other man" });
        const said = `${l.id} word ${k + 1} "${p.w.w}", held ${h.held} (${h.kind}; the voice ${place} ticks into its file on the stop row, stop ${p.stop})`;
        expect(starts.length, said).toBe(2);
        const [old, next] = starts;
        expect(old.offset, `${said}: the held voice from its first sample`).toBe(0);
        expect(old.when, `${said}: started when its decode landed`).toBeCloseTo(h.held, 6);
        expect(next.when, `${said}: the other man is not made to wait`).toBeCloseTo(p.stop, 6);
        expect(next.offset, `${said}: the other man loses nothing of his head`).toBe(0);
        const besideHim = old.stopped - FADE_TICKS - next.when;
        expect(besideHim, `${said}: beside the other man at its level for the rest of its word, no more`).toBeCloseTo(want, 6);
        expect(besideHim, `${said}: never for longer than the hold`).toBeLessThanOrEqual(h.held + 1e-6);
        if (h.kind === "between words") expect(besideHim, `${said}: between two words it is ended on the row's tick`).toBeCloseTo(0, 6);
        else expect(besideHim, `${said}: inside a word it is not cut in the word`).toBeGreaterThan(0);
        // One word and no second: the ramp begins before the next word of its own line has gone a tick.
        const rampFrom = place + besideHim;
        const after = wordAfter(l, place);
        const c = byKind.get(h.kind)!;
        if (after && inTicks(after.start) <= rampFrom - 1) nextWordAtLevel++;
        else if (after && inTicks(after.start) < rampFrom) c.nextUnderATick++;
        else if (after && inTicks(after.start) < rampFrom + FADE_TICKS) c.nextInRamp++;
        c.runs++;
        c.sum += besideHim;
        c.most = Math.max(c.most, besideHim);
        if (besideHim > 12) c.over12++;
        if (besideHim > 30) c.over30++;
        if (besideHim > most) { most = besideHim; mostOf = said; }
      }
    }
    if (ran) lines++;
  }
  console.log(
    `RECEIPT all words, another man beside: timed lines ${timed.length}, with a word run ${lines}; words run ${words}, not run (the stop would be the line's own end) ${wordsNotRun}; runs ${runs}; the ramp after the word ${FADE_TICKS} ticks in every run\n` +
      kinds.map((k) => { const c = byKind.get(k)!; return `  ${k}: runs ${c.runs}; ticks at its level beside the other man: mean ${(c.sum / Math.max(1, c.runs)).toFixed(1)}, the most ${c.most}, more than 12 in ${c.over12} runs, more than 30 in ${c.over30}; the next word of its own line begins inside the ramp (falling level) in ${c.nextInRamp}, under a tick before the ramp in ${c.nextUnderATick}`; }).join("\n") +
      `\n  the most of all ${most} [${mostOf}]\n  words shorter than the ramp (${FADE_TICKS} ticks): ${shortWords}, in ${shortRuns} runs, held to the same checks\n  the next word of its own line begins a tick or more before the ramp (at level) in ${nextWordAtLevel} runs`,
  );
  expect(lines).toBeGreaterThan(0);
  for (const k of kinds) expect(byKind.get(k)!.runs, k).toBeGreaterThan(0);
  // Nothing of a second word at its level under the other man.
  expect(nextWordAtLevel).toBe(0);
}, 900_000);

test("the controls, every word of every timed line: not held; the same man's next line; a stop row with no mark", async () => {
  let words = 0, sameWaited = 0, mostWait = 0, plainNextWordInRamp = 0;
  for (const l of timed) {
    for (let k = 0; k < l.times.length; k++) {
      const p = planOf(l, k);
      if (!p.runs) continue;
      words++;
      // NOT HELD (a session on time): the voice is ended on the stop row's tick and the other man starts on it. Nothing slides.
      {
        const [old, next] = await run({ id: l.id, seconds: l.seconds, stop: p.stop, held: 0, next: "other man" });
        expect(old.when, `${l.id} word ${k + 1}, not held: on its own tick`).toBeCloseTo(0, 6);
        expect(old.offset, `${l.id} word ${k + 1}, not held`).toBe(0);
        expect(old.stopped - FADE_TICKS, `${l.id} word ${k + 1}, not held: ended on the row's tick`).toBeCloseTo(p.stop, 6);
        expect(next.when, `${l.id} word ${k + 1}, not held: the other man on his own tick`).toBeCloseTo(p.stop, 6);
        // For the comparison in the receipt: the same count as for the held voice, where nothing is held.
        const after = wordAfter(l, p.stop);
        if (after && inTicks(after.start) < p.stop + FADE_TICKS) plainNextWordInRamp++;
      }
      const h = p.holds[0];
      const want = p.rest(p.stop - h.held);
      // THE SAME MAN'S NEXT LINE: never beside the held word at its level; it waits for that word's end and no longer.
      {
        const starts = await run({ id: l.id, seconds: l.seconds, stop: p.stop, held: h.held, next: "same man" });
        const said = `${l.id} word ${k + 1}, same man, held ${h.held} (${h.kind})`;
        expect(starts.length, said).toBe(2);
        const [old, next] = starts;
        expect(next.offset, `${said}: nothing of the next line's head is lost`).toBe(0);
        expect(next.when - p.stop, `${said}: waits for the held word's end, no longer`).toBeCloseTo(want, 6);
        expect(old.stopped - next.when, `${said}: together for the ramp only`).toBeCloseTo(FADE_TICKS, 6);
        expect(next.when - p.stop, `${said}: never longer than the hold`).toBeLessThanOrEqual(h.held + 1e-6);
        if (want > 0) sameWaited++;
        mostWait = Math.max(mostWait, next.when - p.stop);
      }
      // A STOP ROW WITH NO MARK (a line stopped at once, a dropped line): ended on the row's tick, held or not.
      {
        const [old, next] = await run({ id: l.id, seconds: l.seconds, stop: p.stop, held: h.held, next: "other man", unmarked: true });
        expect(old.stopped - FADE_TICKS, `${l.id} word ${k + 1}, no mark, held ${h.held}: ended on the row's tick`).toBeCloseTo(p.stop, 6);
        expect(next.when, `${l.id} word ${k + 1}, no mark, held ${h.held}: the other man on his own tick`).toBeCloseTo(p.stop, 6);
      }
    }
  }
  console.log(`RECEIPT all words, controls: words run ${words}; not held: every voice ended on its stop row's tick and every next voice started on its own tick (the next word of the line begins inside the ramp in ${plainNextWordInRamp}); the same man's next line waited for a word's end in ${sameWaited}, the longest wait ${mostWait} ticks, and was never beside the held voice at its level; a stop row with no mark ended the held voice on the row's tick in all ${words}`);
  expect(words).toBeGreaterThan(0);
  expect(sameWaited).toBeGreaterThan(0);
}, 900_000);

test("the control with no checked times: a held voice of such a line is ended on the stop row's tick, and the other man starts on his own tick", async () => {
  expect(untimed.length, "the list has no line with a length and no checked word times").toBeGreaterThan(0);
  let runs = 0;
  for (const l of untimed) {
    const stop = Math.floor(l.len / 2);
    const held = Math.min(6, stop - 1);
    if (stop < 3 || held < 1) continue;
    runs++;
    const starts = await run({ id: l.id, seconds: l.seconds, stop, held, next: "other man" });
    expect(starts.length, l.id).toBe(2);
    const [old, next] = starts;
    expect(old.stopped - FADE_TICKS, `${l.id}: ended on the row's tick`).toBeCloseTo(stop, 6);
    expect(next.when, `${l.id}: the other man on his own tick`).toBeCloseTo(stop, 6);
  }
  console.log(`RECEIPT all lines, no checked times: lines of the list with a length and no checked word times ${untimed.length} [${untimed.slice(0, 8).map((l) => l.id).join(" ")}${untimed.length > 8 ? " ..." : ""}]; run ${runs}: every held voice ended on its stop row's tick`);
  expect(runs).toBeGreaterThan(0);
}, 900_000);
