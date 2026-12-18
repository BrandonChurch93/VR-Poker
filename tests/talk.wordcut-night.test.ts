// A HELD WORD'S CUT ON A REAL NIGHT (the lead's mail of 6:59 PM MT, Dec 17, 2026, on B11142: "include a real
// engine-driven integration"). Nothing here writes a row by hand: the night is the game's own (startNight, preset
// night.first, autoplay on), its talk cuts a spoken line at the end of a word, its sound writes the stop row, and
// the real loader and the real player read the log tick by tick.
//
// WHAT IS MADE UP: the audio (FakeAudio, no sample; its clock is set to the night's tick at each read), the files
// (every fetch answers at once with the list's own length), and the decode: every decode lands before the next
// tick, EXCEPT the one line named below, whose decode lands so many ticks after its row is read (the hold). One
// night feeds one loader and one player for each hold; the night does not read the sound, so it is one night.
//
// HELD TO, for every hold, against the player whose line was not held:
//   - the line is the night's own: looked for by its marked stop row (`findCut`), never named here;
//   - the engine's own stop row of the line is marked `atWord`;
//   - the held voice is ended at the end of the word IT is saying when the stop row is read (the lead's B11204,
//     9:11 PM MT, Dec 17, 2026): by the talk's own rule (endOfWordTick) asked at the voice's own place in its file,
//     at once between two words, never past the place the voice that was not held is ended at. Before B11204 it
//     was run on to that same place: MEASURED on the page's route, that put the rest of the line under the next
//     man (tests/talk.pagewire.test.ts, 6). The two expectations marked THE WORD below were changed for that;
//   - the same man's next line never starts before the held voice's ramp begins, and starts at its first sample;
//   - no other man's line moves by a tick; a later line of the same man is late by no more than the hold.
// The night, the men's clocks and the log are the same for all of them: there is one night.
// Times are ticks of the night. Nobody here can hear: these are places on a clock and in a file.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { SoundEvent } from "../src/core/world";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { TUNING } from "../src/sound/tuning";
import { pageWants } from "../src/sound/wants";
import { endOfWordTick, wordTimesOf } from "../src/talk/captions";
import { linesSetOff } from "../src/talk/system";

const clock = clockNumbers(config);
const hz = clock.tickHz;
const FADE_TICKS = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * hz));
const ticksOf = (s: number | null | undefined) => (s === null || s === undefined ? NaN : Math.round(s * hz * 1e6) / 1e6);

type Start = { id: string; key: string | null; seenOn: number; when: number; offset: number; source: { stopped: number | null } };
type Rig = {
  hold: number; audio: FakeAudio; loader: ReturnType<typeof createLoader>; player: ReturnType<typeof createPlayer>;
  pending: { gated: boolean; run: () => void }[]; fileOf: WeakMap<object, string>; starts: Start[]; seen: number; releaseAfter: number;
};

beforeAll(async () => {
  await readTheList();
});

/** One night to `end`, with a player for each hold of the line `id`. */
const nightOf = async (seed: number, id: string, holds: number[], end: number) => {
  const listBytes = readFileSync("public/audio/manifest.json");
  const list = JSON.parse(listBytes.toString("utf8")) as { items: Record<string, { pieces?: { file: string; seconds: number }[] }> };
  const seconds = new Map<string, number>();
  for (const item of Object.values(list.items ?? {})) for (const p of item.pieces ?? []) seconds.set(p.file, p.seconds);
  const enc = new TextEncoder();
  const bytesOf = (text: string) => { const b = enc.encode(text); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
  const rigs: Rig[] = [];
  for (const hold of holds) {
    const audio = new FakeAudio();
    const rig = { hold, audio, pending: [], fileOf: new WeakMap(), starts: [], seen: 0, releaseAfter: Infinity } as unknown as Rig;
    const fetchBytes = async (url: string) => {
      if (url.endsWith("manifest.json")) return listBytes.buffer.slice(listBytes.byteOffset, listBytes.byteOffset + listBytes.byteLength) as ArrayBuffer;
      const file = url.replace(/^.*audio\/(opus|mp3)\//, "").replace(/\.(ogg|mp3)$/, "");
      return bytesOf(`FAKE opus ${seconds.get(file) ?? 0.1} 1 ${file}`);
    };
    const decode = (bytes: ArrayBuffer) => {
      const file = new TextDecoder().decode(new Uint8Array(bytes)).split(" ")[4];
      return new Promise<AudioBuffer>((resolve, reject) =>
        rig.pending.push({
          gated: hold > 0 && file === `voice/${id}`,
          run: () => audio.decodeAudioData(bytes).then((b) => { rig.fileOf.set(b as unknown as object, file); resolve(b as unknown as AudioBuffer); }, reject),
        }),
      );
    };
    rig.loader = createLoader({ fetchBytes, decode: decode as never, log: () => {}, now: () => 0 }, { decodedLineBytesPerSecond: audio.sampleRate * 4 });
    rig.loader.begin();
    await settle();
    // Before the night: everything the loader loads by itself is in (but the held line, which waits for its release).
    for (let i = 0; i < 4000 && rig.pending.some((p) => !p.gated); i++) {
      const run = rig.pending.filter((p) => !p.gated);
      rig.pending = rig.pending.filter((p) => p.gated);
      for (const p of run) p.run();
      await settle();
    }
    rig.player = createPlayer({ audio, loader: rig.loader, config, clock, guard: false });
    await rig.player.resume();
    rigs.push(rig);
  }
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  let seenRows = 0;
  const lineRows: SoundEvent[] = [];
  while (night.engine.world.tick < end) {
    night.engine.step(1);
    const w = night.engine.world;
    const ev = w.sound.events;
    let playOfTheLine = false;
    for (; seenRows < ev.length; seenRows++) {
      const e = ev[seenRows];
      if (e.kind === "line" && (e.action === "play" || e.action === "stop")) {
        lineRows.push(e);
        if (e.action === "play" && e.id === id) playOfTheLine = true;
      }
    }
    for (const rig of rigs) {
      // The page's draw (src/sound/index.ts): its wants, by the page's own helper (src/sound/wants.ts), the
      // first lines of the plays that are set off among them (B11161).
      const wanted = pageWants(w, { fileState: (x) => rig.loader.fileState(x), clock, config, linesSetOff });
      if (wanted.length) rig.loader.want(wanted);
      // The held line's decode lands so that its voice starts `hold` ticks after its row is read.
      if (playOfTheLine && rig.hold > 0) rig.releaseAfter = w.tick + rig.hold - 1;
      rig.audio.currentTime = w.tick / hz;
      rig.player.sync(w);
      for (; rig.seen < rig.audio.starts.length; rig.seen++) {
        const s = rig.audio.starts[rig.seen];
        const file = rig.fileOf.get(s.buffer as unknown as object);
        if (file && file.startsWith("voice/")) rig.starts.push({ id: file.slice(6), key: null, seenOn: w.tick, when: ticksOf(s.started!.when), offset: ticksOf(s.started!.offset), source: s as never });
      }
      // Decodes land between this tick and the next; the held line's on its release.
      const due = (p: { gated: boolean }) => !p.gated || w.tick >= rig.releaseAfter;
      if (rig.pending.some(due)) {
        const run = rig.pending.filter(due);
        rig.pending = rig.pending.filter((p) => !due(p));
        for (const p of run) p.run();
        await settle(60);
      }
    }
  }
  return { rigs, lineRows, lastTick: night.engine.world.tick };
};

/** What one player did with the line and with what came after it. */
const readOf = (rig: Rig, lineRows: SoundEvent[], id: string) => {
  const stop = lineRows.find((e) => e.action === "stop" && e.id === id)!;
  const play = [...lineRows].reverse().find((e) => e.action === "play" && e.id === id && e.tick <= stop.tick)!;
  const mine = rig.starts.find((s) => s.id === id && s.seenOn > play.tick)!;
  const stopped = ticksOf(mine.source.stopped);
  const rampOn = stopped - FADE_TICKS;
  return { play, stop, startedOn: mine.when, heldTicks: mine.when - (play.tick + 1), offset: mine.offset, rampOn, inFile: rampOn - mine.when + mine.offset };
};
/** Every voice start after the cut line's own row, in order: the line, the tick, the place in the file. */
const after = (rig: Rig, fromTick: number) => rig.starts.filter((s) => s.seenOn > fromTick).map((s) => ({ id: s.id, on: s.when, offset: s.offset }));

/**
 * THE LINE IS LOOKED FOR, NOT NAMED. The night says which spoken line its talk cut at a word's end: the first stop
 * row of a line that the sound marked `atWord`, said for the first time that night (so its file is not decoded
 * before), with a line of the same man starting on the cut's tick (`sameMan`) or with none. No line id and no tick
 * is written here; if the night is another night one day, another line is found. A night with no such cut before
 * `bound` fails the test in plain words: it does not pass without the cut.
 */
const findCut = (seed: number, sameMan: boolean, bound: number) => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const rows: SoundEvent[] = [];
  let seen = 0;
  let looked = 0;
  while (night.engine.world.tick < bound) {
    night.engine.step(1);
    const w = night.engine.world;
    const ev = w.sound.events;
    for (; seen < ev.length; seen++) if (ev[seen].kind === "line" && (ev[seen].action === "play" || ev[seen].action === "stop")) rows.push(ev[seen]);
    // A row is looked at once every row of its own tick is in the log.
    for (; looked < rows.length && rows[looked].tick < w.tick - 1; looked++) {
      const stop = rows[looked];
      if (stop.action !== "stop" || stop.atWord !== true) continue;
      const plays = rows.filter((e) => e.action === "play" && e.id === stop.id && e.tick <= stop.tick);
      const next = rows.some((e) => e.action === "play" && e.tick === stop.tick && e.key === stop.key);
      if (plays.length === 1 && next === sameMan) return { id: stop.id, tick: stop.tick };
    }
  }
  return null;
};
/** How far past the cut each night is read on: the lines that come after it are in the reading. */
const READ_ON_TICKS = 11 * hz;
/** The search ends here: past the longest of the nights read so far (seed 1987: 121,276 ticks, MEASURED Dec 17, 2026). */
const BOUND = 130_000;

const CASES = [
  // Another man's line, or none, starts on the cut's tick.
  { seed: 2, holds: [0, 2, 6, 30], sameMan: false },
  // The same man's own next line starts on the cut's tick.
  { seed: 1987, holds: [0, 6, 30], sameMan: true },
] as const;

describe("a held word's cut on a real night: the engine's own stop row, the real loader and the real player", () => {
  for (const c0 of CASES) {
    test(
      `seed ${c0.seed}, the night's first spoken line cut at a word's end with ${c0.sameMan ? "the same man's next line" : "no line of the same man"} on the cut's tick, held ${c0.holds.join(", ")} ticks: ended at the end of the word the held voice is saying; ${c0.sameMan ? "the same man's next line waits for it and no other man's line moves" : "no other line moves"}`,
      async () => {
        const found = findCut(c0.seed, c0.sameMan, BOUND);
        expect(found !== null, `seed ${c0.seed}: the night to tick ${BOUND} has no spoken line, said once, that the talk cut at a word's end (a stop row marked atWord) with ${c0.sameMan ? "a" : "no"} line of the same man on the cut's tick`).toBe(true);
        const c = { ...c0, id: found!.id, end: found!.tick + READ_ON_TICKS };
        const { rigs, lineRows, lastTick } = await nightOf(c.seed, c.id, [...c.holds], c.end);
        const stopRows = lineRows.filter((e) => e.action === "stop" && e.id === c.id);
        // The night itself: the engine cut this line, and the sound marked its stop row. If the night is another
        // night one day, this says so; it does not pass without the cut.
        expect(stopRows.length, `seed ${c.seed}: the night to tick ${lastTick} has no stop row of ${c.id}`).toBe(1);
        expect(stopRows[0].atWord, `seed ${c.seed}: the stop row of ${c.id} carries no mark`).toBe(true);
        const stop = stopRows[0];
        const onTheTick = lineRows.filter((e) => e.action === "play" && e.tick === stop.tick);
        const sameKeyNext = onTheTick.find((e) => e.key === stop.key) ?? null;
        expect(sameKeyNext !== null, `seed ${c.seed}: the same man speaks again on the cut's tick`).toBe(c.sameMan);
        const plain = rigs[0];
        const base = readOf(plain, lineRows, c.id);
        const baseAfter = after(plain, base.play.tick);
        const keyOf = new Map(lineRows.filter((e) => e.action === "play").map((e) => [`${e.id}@${e.tick}`, e.key]));
        const said: string[] = [`seed ${c.seed}: ${c.id} (${stop.key}) said on ${base.play.tick}, cut by the talk on ${stop.tick} (${stop.tick - base.play.tick} ticks in), stop row marked atWord; on that tick also: ${onTheTick.map((e) => `${e.id} (${e.key})`).join(", ") || "nothing"}`];
        for (const rig of rigs) {
          const r = readOf(rig, lineRows, c.id);
          const rows = after(rig, r.play.tick);
          const next = sameKeyNext ? rows.find((x) => x.id === sameKeyNext.id) : null;
          const moved = rows.map((x, i) => ({ ...x, was: baseAfter[i] })).filter((x) => x.id !== c.id && x.was && (x.on !== x.was.on || x.offset !== x.was.offset));
          said.push(
            `  hold ${rig.hold}: started on ${r.startedOn} (${r.heldTicks} behind), ${r.offset} into its file; its ramp begins on ${r.rampOn}, ${r.inFile} ticks into its file` +
              (next ? `; the same man's ${next.id} starts on ${next.on}, ${next.offset} into its file` : "") +
              `; other starts after it ${rows.length - 1}, moved ${moved.length}${moved.length ? `: ${moved.map((x) => `${x.id} ${x.was!.on}->${x.on}`).join(", ")}` : ""}`,
          );
          // The same lines start, in the same order, on every player.
          expect(rows.map((x) => x.id), `hold ${rig.hold}: the lines that start`).toEqual(baseAfter.map((x) => x.id));
          if (rig.hold > 0) expect(r.heldTicks, `hold ${rig.hold}: the hold the rig asked for`).toBe(rig.hold);
          // THE WORD: a held voice is ended at the end of the word IT is saying when the stop row is read: the talk's
          // own rule asked at the voice's own place in its file (where the list has checked times for the line; with
          // none, on the row's tick). Never past the place the voice that was not held is ended at.
          expect(r.offset, `hold ${rig.hold}: from its own first sample`).toBe(base.offset);
          const behind = r.heldTicks - base.heldTicks;
          const place = base.inFile - behind;
          const times = wordTimesOf(c.id);
          const want = behind > 0 && times ? endOfWordTick(c.id, 0, Number.MAX_SAFE_INTEGER, place, times) : place;
          said.push(`    hold ${rig.hold}: the voice is ${place} ticks into its file when the stop row is read; the word it is saying ends by ${want}`);
          expect(r.inFile, `hold ${rig.hold}: the place in the file`).toBeCloseTo(want, 6);
          expect(r.inFile, `hold ${rig.hold}: never past the place the voice that was not held is ended at`).toBeLessThanOrEqual(base.inFile + 1e-6);
          expect(r.rampOn - base.rampOn, `hold ${rig.hold}: later on the clock by the rest of its word alone`).toBeCloseTo(want - place, 6);
          expect(want - place, `hold ${rig.hold}: never on for longer than the hold`).toBeLessThanOrEqual(behind + 1e-6);
          // THE SAME MAN'S NEXT LINE: not before the held word's ramp, at its own first sample.
          if (next) {
            expect(next.on, `hold ${rig.hold}: ${next.id} never beside the held word at level`).toBeGreaterThanOrEqual(r.rampOn - 1e-6);
            expect(next.on, `hold ${rig.hold}: ${next.id} waits no longer than the held word`).toBeCloseTo(r.rampOn, 6);
            expect(next.offset, `hold ${rig.hold}: ${next.id} loses nothing of its head`).toBe(0);
          }
          // NOTHING ELSE MOVES: another man's line starts on its own tick; a later line of the same man is late by
          // no more than the hold (the tail rule that was there before), and loses nothing of its head.
          for (const m of moved) {
            const key = [...keyOf.entries()].filter(([k]) => k.startsWith(`${m.id}@`)).map(([, v]) => v).pop();
            expect(key, `hold ${rig.hold}: ${m.id} moved from ${m.was!.on} to ${m.on} and is not the same man's`).toBe(stop.key);
            expect(m.on - m.was!.on, `hold ${rig.hold}: ${m.id} late by more than the hold`).toBeLessThanOrEqual(rig.hold + 1e-6);
            expect(m.on, `hold ${rig.hold}: ${m.id} early`).toBeGreaterThan(m.was!.on);
            expect(m.offset, `hold ${rig.hold}: ${m.id} loses nothing of its head`).toBe(m.was!.offset);
          }
        }
        console.log("MEASURED " + said.join("\n"));
      },
      240_000,
    );
  }
});
