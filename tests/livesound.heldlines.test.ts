// A HELD LINE LOSES NO SOUND (the lead's B3745 (2), Dec 8, 2026; a trial on the sound's branch).
//
// The loader keeps 96 MB of decoded lines; a night says more than that. A line whose row is read before its
// file is decoded is HELD and started when the decode lands. Before the trial it started at the place in its
// file the night had come to by then, so the head of the line was not played: on the build machine's own
// decode times 7, 1 and 5 held lines of the three nights lost sound over -45 dB, and 48, 20 and 39 at four
// times those times (pipeline/sound/heldlines.mjs prints it). The trial: a held line starts at its own first
// sample when its decode lands, and runs behind the night by the hold. The night does not move: the mouth,
// the caption and every row stay on the night's ticks.
//
// THE ROW: over the held lines of the three nights (seeds 1987, 2, 3; autoplay to game over; the list read),
// with a decode taking 1, 4 and 10 times the ms measured for each file on the build machine, 0 samples over
// -45 dB of a held line's shipped file lie before the place it started at.
//
// What is real and what is made up in the nights: pipeline/sound/lib/heldnight.mjs. The samples are the
// shipped opus file of the line, decoded by ffmpeg. Nobody here can hear: this is a count of samples.
// A whole night is long: each seed is one row with its own time limit, measured on the build machine.
import { execFileSync } from "node:child_process";
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs module, no types
import { heldNight } from "../pipeline/sound/lib/heldnight.mjs";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { radioAt } from "../src/sound/radio";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { TUNING } from "../src/sound/tuning";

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

describe("a held line of a night is played from its own first sample (B3745 (2))", () => {
  beforeAll(async () => {
    await readTheList();
  });
  for (const seed of [1987, 2, 3]) {
    it(
      `seed ${seed}: at decode times x1, x4 and x10 no held line has a sample over -45 dB that is not played`,
      async () => {
        const runs = await heldNight({ startNight, createLoader, createPlayer, FakeAudio, settle, config, clock, TUNING, radioAt }, seed, FACTORS);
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
  }
});
