// A HELD LINE LOSES NO SOUND (the lead's B3745 (2), Dec 8, 2026; a trial on the sound's branch).
//
// The loader keeps 96 MB of decoded lines; a night says more than that. A line whose row is read before its
// file is decoded is HELD and started when the decode lands. Before the trial it started at the place in its
// file the night had come to by then, so the head of the line was not played: on the build machine's own
// decode times 6, 1 and 5 held lines of the three nights lost sound over -45 dB, and 48, 20 and 40 at four
// times those times (pipeline/sound/heldlines.mjs prints it). The trial: a held line starts at its own first
// sample when its decode lands, and runs behind the night by the hold. The night does not move: the mouth,
// the caption and every row stay on the night's ticks.
//
// THE ROW: over the held lines of the three nights (seeds 1987, 2, 3; autoplay to game over; the list read),
// with a decode taking 1, 4 and 10 times the ms measured for each file on the build machine, 0 samples over
// -45 dB of a held line's shipped file lie before the place it started at.
//
// THE SECOND ROW (the lead's B3771 (3)): a held line runs behind the night, and the same man's next line starts
// on the night's tick and ends it: the held line's tail is cut by its lag. Over the same nights and decode
// times, 0 samples over -45 dB of a held line's file lie in the part that the same man's next line cuts (from
// the place the voice is told to end, to the file's end; the voice fades over the player's 0.05 s from that
// place). Before the trial the night itself cut 1.7 to 6.7 ms there, all under -85 dB. A stop row is the
// night's own cut and is not counted.
//
// THE THIRD ROW (the lead's B3771 (2)): a row of the talk (a moment, momentId) says several lines, and its first
// line tells which come after. Of the LATER lines of a row (the same momentId as a line no more than 20 s of
// ticks before them), 0 are held, at x1, x4 and x10: a row's later lines are asked for at the row's start.
// Before: 56, 27 and 51 of the three nights at x1. The first line of a row is not in this count: the talk tells
// of it on the tick it starts (54, 24 and 39 first lines held at x1 on the trial; 60, 27 and 42 with the second
// row's change alone, where a line that waits for the line before it is counted held; 56, 28 and 42 with this
// row's change too. pipeline/sound/heldlines.mjs prints them).
//
// The room for decoded lines (96 MB) is not raised for it (the lead's B3783 (3)(a)): on each night the most
// decoded lines alive stay inside it.
//
// What is real and what is made up in the nights: pipeline/sound/lib/heldnight.mjs. The samples are the
// shipped opus file of the line, decoded by ffmpeg. Nobody here can hear: this is a count of samples.
// A whole night is long: each seed is one row with its own time limit, measured on the build machine.
import { execFileSync } from "node:child_process";
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs module, no types
import { heldNight, laterLines } from "../pipeline/sound/lib/heldnight.mjs";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { TUNING } from "../src/sound/tuning";
import { pageWants } from "../src/sound/wants";
import { linesSetOff } from "../src/talk/system";

const clock = clockNumbers(config);
const FACTORS = [1, 4, 10];
const RATE = 48000;
const LINE = Math.pow(10, -45 / 20);

const cache = new Map<string, Float32Array>();
const samplesOf = (id: string): Float32Array => {
  let s = cache.get(id);
  if (!s) {
    const raw = execFileSync("ffmpeg", ["-v", "error", "-i", `public/audio/opus/voice/${id}.ogg`, "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 1 << 28 });
    s = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    cache.set(id, s);
  }
  return s;
};
/** The samples over -45 dB of the line's file from its row's own start to the place it started at. */
const notPlayed = (h: { id: string; offsetTicks: number; intoSeconds: number }): number => {
  const s = samplesOf(h.id);
  const a = Math.round((h.offsetTicks / clock.tickHz) * RATE);
  const b = Math.min(s.length, Math.round((h.offsetTicks / clock.tickHz + h.intoSeconds) * RATE));
  let over = 0;
  for (let i = a; i < b; i++) if (Math.abs(s[i]) > LINE) over++;
  return over;
};

type Run = { factor: number; mostMb: number; held: Held[]; never: { id: string }[]; rows: { key: string | null; readAt: number; stop?: boolean; id: string }[]; wants?: string; stats?: { notLoaded: number; late: number; skipped: unknown[]; lateRows: unknown[]; waitingForFile: number; waitingForLine: number }; after?: { failed: number; failedAsks: number; undecodable: number; missing: number } };
type Held = { id: string; tick: number; key: string | null; readAt: number; offsetTicks: number; intoSeconds: number; seconds: number | null; when: number; stopAt: number | null; heldTicks: number };
// One night for each seed, run once and read by both rows.
const nights = new Map<number, Promise<Run[]>>();
const nightOf = (seed: number): Promise<Run[]> => {
  let n = nights.get(seed);
  if (!n) {
    n = heldNight({ startNight, createLoader, createPlayer, FakeAudio, settle, config, clock, pageWants, linesSetOff }, seed, FACTORS) as Promise<Run[]>;
    nights.set(seed, n);
  }
  return n;
};
/** The samples over -45 dB of a held line's file in the part the same man's next line cuts; 0 where it plays to its end or a stop row ends it. */
const cutTail = (r: Run, h: Held): { cutMs: number; samplesOver: number; by: string } | null => {
  if (h.seconds === null || h.stopAt === null) return null;
  const left = h.seconds - h.offsetTicks / clock.tickHz - h.intoSeconds - (h.stopAt - TUNING.stopFadeSeconds - h.when);
  if (left <= 1e-9) return null;
  const next = r.rows.find((x) => x.key === h.key && x.readAt > h.readAt);
  if (!next || next.stop) return null;
  const s = samplesOf(h.id);
  let over = 0;
  for (let i = Math.max(0, s.length - Math.round(left * RATE)); i < s.length; i++) if (Math.abs(s[i]) > LINE) over++;
  return { cutMs: Math.round(left * 10000) / 10, samplesOver: over, by: next.id };
};

describe("a held line of a night is played from its own first sample (B3745 (2))", () => {
  beforeAll(async () => {
    await readTheList();
  });
  for (const seed of [1987, 2, 3]) {
    it(
      `seed ${seed}: at decode times x1, x4 and x10 no held line has a sample over -45 dB that is not played`,
      async () => {
        const runs = await nightOf(seed);
        expect(runs.map((r: { factor: number }) => r.factor)).toEqual(FACTORS);
        for (const r of runs) {
          const said = `seed ${seed}, decode x${r.factor}`;
          // The night holds lines: with none held the row would say nothing.
          expect(r.held.length, `${said}: held lines`).toBeGreaterThan(0);
          expect(r.never.map((x: { id: string }) => x.id), `${said}: lines never started`).toEqual([]);
          const lose = r.held
            .map((h: { id: string; tick: number; offsetTicks: number; intoSeconds: number }) => ({ id: h.id, tick: h.tick, startsMsIn: Math.round(h.intoSeconds * 10000) / 10, samplesOver: notPlayed(h) }))
            .filter((h: { samplesOver: number }) => h.samplesOver > 0);
          const total = lose.reduce((n: number, h: { samplesOver: number }) => n + h.samplesOver, 0);
          expect(total, `${said}: ${lose.length} of ${r.held.length} held lines lose samples over -45 dB; the first: ${JSON.stringify(lose.slice(0, 3))}`).toBe(0);
        }
      },
      240_000,
    );
    it(
      `seed ${seed}: at decode times x1, x4 and x10 no later line of a row of the talk is held (B3771 (2))`,
      async () => {
        const runs = await nightOf(seed);
        for (const r of runs) {
          const later = laterLines(r, clock.tickHz) as { id: string; tick: number; momentId: string; heldTicks: number; ticksAfterFirst: number }[];
          expect(later.length, `seed ${seed}, decode x${r.factor}: ${later.length} later lines of a row are held; the first: ${JSON.stringify(later.slice(0, 3))}`).toBe(0);
          // The room is not raised for it (the lead's B3783 (3)(a)): the most decoded lines alive, read after every
          // decode that lands, stay inside the loader's room.
          expect(r.mostMb, `seed ${seed}, decode x${r.factor}: the most MB of decoded lines alive`).toBeLessThanOrEqual(TUNING.decodedLinesMb);
        }
      },
      240_000,
    );
    it(
      `seed ${seed}: at decode times x1, x4 and x10 the same man's next line cuts no sample over -45 dB off a held line's end (B3771 (3))`,
      async () => {
        const runs = await nightOf(seed);
        for (const r of runs) {
          const said = `seed ${seed}, decode x${r.factor}`;
          const cut = r.held.map((h) => ({ id: h.id, tick: h.tick, lagTicks: h.heldTicks, ...cutTail(r, h) })).filter((c) => (c.samplesOver ?? 0) > 0);
          const total = cut.reduce((n, c) => n + (c.samplesOver ?? 0), 0);
          expect(total, `${said}: ${cut.length} held lines lose samples over -45 dB at their end to the same man's next line: ${JSON.stringify(cut.slice(0, 3))}`).toBe(0);
        }
      },
      240_000,
    );
  }
});

// B11430 (the lead, Dec 18, 2026, 4:04 AM MT): the night above asks the loader what the page asks (src/sound/wants.ts,
// pageWants, with the talk's reader of the plays set off), not a copy of it. Two rows say what that rests on.
describe("the held night asks what the page asks (B11430)", () => {
  beforeAll(async () => {
    await readTheList();
  });
  it(
    "NEGATIVE CONTROL, seed 2 at decode time x1: with the older two wants alone the same night holds a later line of a row, and holds lines the page's wants do not",
    async () => {
      const page = (await nightOf(2)).find((r) => r.factor === 1) as Run;
      const [older] = (await heldNight({ startNight, createLoader, createPlayer, FakeAudio, settle, config, clock, pageWants, linesSetOff, olderTwoWants: true }, 2, [1])) as Run[];
      expect(page.wants).toBe("the page's");
      expect(older.wants).toBe("the older two");
      // The check of B3771 (2), word for word, on the control night: it must find what it was written to find.
      const later = laterLines(older, clock.tickHz) as { id: string; tick: number; momentId: string; heldTicks: number }[];
      expect(later.length, "the older two wants: later lines of a row held").toBeGreaterThan(0);
      // By the happening, not by a tick: a line (its id and its row's own tick) held on the control night that the page's night does not hold.
      const key = (h: Held) => `${h.id}@${h.tick}`;
      const pageHeld = new Set(page.held.map(key));
      const onlyOlder = older.held.filter((h) => !pageHeld.has(key(h)));
      expect(onlyOlder.length, "lines held with the older two wants and not with the page's").toBeGreaterThan(0);
      expect(older.never.map((x) => x.id), "the control night: lines never started").toEqual([]);
      console.log(`MEASURE seed 2 x1: the page's wants hold ${page.held.length} lines (most ${Math.max(0, ...page.held.map((h) => h.heldTicks))} ticks), later lines of a row ${(laterLines(page, clock.tickHz) as unknown[]).length}; the older two hold ${older.held.length} (most ${Math.max(0, ...older.held.map((h) => h.heldTicks))} ticks), later lines of a row ${later.length}: ${JSON.stringify(later.slice(0, 3))}; held by the older two alone ${onlyOlder.length}, the first: ${JSON.stringify(onlyOlder.slice(0, 5).map((h) => ({ id: h.id, tick: h.tick, heldTicks: h.heldTicks })))}; held by the page's alone ${page.held.filter((h) => !new Set(older.held.map(key)).has(key(h))).length}`);
    },
    300_000,
  );
  for (const seed of [1987, 2, 3]) {
    it(
      `seed ${seed}: with the page's wants no row is skipped for a file not loaded, no ask of the loader fails and no line is left unstarted, at x1, x4 and x10`,
      async () => {
        for (const r of await nightOf(seed)) {
          const said = `seed ${seed}, decode x${r.factor}`;
          expect(r.wants, said).toBe("the page's");
          console.log(`MEASURE ${said}: held ${r.held.length} (most ${Math.max(0, ...r.held.map((h) => h.heldTicks))} ticks), never started ${r.never.length}; player: notLoaded ${r.stats?.notLoaded}, skipped ${r.stats?.skipped.length}, late ${r.stats?.late}${r.stats?.late ? " " + JSON.stringify(r.stats.lateRows.slice(0, 2)) : ""}, waitingForFile ${r.stats?.waitingForFile}, waitingForLine ${r.stats?.waitingForLine}; loader: failed ${r.after?.failed}, failedAsks ${r.after?.failedAsks}, undecodable ${r.after?.undecodable}, missing ${r.after?.missing}`);
          expect({ notLoaded: r.stats?.notLoaded, skipped: r.stats?.skipped.length }, `${said}: rows skipped for a file not loaded`).toEqual({ notLoaded: 0, skipped: 0 });
          expect({ failed: r.after?.failed, failedAsks: r.after?.failedAsks, undecodable: r.after?.undecodable }, `${said}: the loader's failures`).toEqual({ failed: 0, failedAsks: 0, undecodable: 0 });
          expect(r.never.map((x) => x.id), `${said}: lines never started`).toEqual([]);
        }
      },
      240_000,
    );
  }
});
