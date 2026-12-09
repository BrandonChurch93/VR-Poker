// The lead's ruling B3641 (1), Dec 8, 2026 (setting (B) of the read asked by B3628 (1)): the check "one sound, no hole"
// was too kind to slivers. The third take of rocket.launch passed it because a stretch of 0.01 s standing 0.5 dB over
// the line of silence cut a silence of 0.90 s in two. The rule: a sounding part counts only if it lasts at least
// 0.05 s (the kit's own number for a blip, M14) or stands within 30 dB of the take's loudest peak. A part that does
// not count is a sliver: it bounds no silence, at the head of the take, at its tail or between two parts.
// Read from the takes on disk and from made-up samples; no call is made.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain .mjs modules, no types
import * as audiochecks from "../tools/lib/audiochecks.mjs";
// @ts-expect-error plain .mjs modules, no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error plain .mjs modules, no types
import { checksFor } from "../pipeline/sound/lib/shape.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { checkOne, checkOneKept, checkSound, PIECE_MIN_SECONDS } = audiochecks;
const config = JSON.parse(readFileSync(join(root, "config", "showcase.json"), "utf8")).elevenlabs.checks;
const sounds: { id: string; kind: string }[] = JSON.parse(readFileSync(join(root, "sound", "sounds.json"), "utf8")).sounds;
const list = JSON.parse(readFileSync(join(root, "public", "audio", "manifest.json"), "utf8"));
const rowOf = (id: string) => sounds.find((s) => s.id === id)!;
const oneOf = (rowId: string, takeFile: string) => {
  const d = decode(join(root, "audio", "sfx", "source", takeFile));
  return { d, checks: checksFor(rowOf(rowId), config, takeFile) };
};

const RATE = 48000;
/** Made-up samples: silence, with a tone at each [from, to, level against full scale]. */
const made = (seconds: number, spans: [number, number, number][]) => {
  const out = new Float32Array(Math.round(seconds * RATE));
  for (const [from, to, level] of spans) for (let i = Math.round(from * RATE); i < Math.round(to * RATE); i++) out[i] = level * Math.sin((2 * Math.PI * 440 * i) / RATE);
  return out;
};
const under = (db: number) => 0.8 * Math.pow(10, -db / 20);
const one = (samples: Float32Array) => checkOne(samples, RATE, config)[0] as { pass: boolean; detail: string };

describe("one sound, no hole: a sliver does not count (the lead's B3641 (1))", () => {
  it("the rule's two numbers: 0.05 s, the kit's own number for a blip, and 30 dB under the take's loudest peak", () => {
    expect(PIECE_MIN_SECONDS).toBe(0.05);
    expect(audiochecks.PART_NEAR_PEAK_DB).toBe(30);
  });

  it("the third take of rocket.launch as it was bought reads a hole and fails, by name: 0.980 s where 0.75 s is allowed", () => {
    const { d, checks } = oneOf("rocket.launch", "rocket.launch.take1.third.wav");
    const line = (checkSound(d.mono, d.rate, rowOf("rocket.launch"), checks) as { name: string; pass: boolean; detail: string }[]).find((x) => x.name === "one sound, no hole")!;
    expect(line.pass, line.detail).toBe(false);
    expect(line.detail).toContain("the longest silence between two that count is 0.980 s (allowed 0.75 s)");
    // No stray tick mends it: the pop after the hole is no tick.
    expect(checkOneKept(d.mono, d.rate, checks)[0].pass).toBe(false);
  });

  it("the words say plainly what is left out and that a sliver bounds no silence", () => {
    const { d, checks } = oneOf("rocket.launch", "rocket.launch.take1.third.wav");
    const detail: string = checkOne(d.mono, d.rate, checks)[0].detail;
    expect(detail).toContain("3 sounding parts count; 8 slivers do not");
    expect(detail).toContain("a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak");
    expect(detail).toContain("a sliver bounds no silence, at the head, at the tail or between two parts");
  });

  it("beer.cap.1 still passes, at 0.550 s: its short part stands within 30 dB of the peak and counts", () => {
    const entry = list.record.sfx.find((e: { id: string }) => e.id === "beer.cap.1");
    const { d, checks } = oneOf(entry.row, entry.take_file);
    const line = checkOne(d.mono, d.rate, checks)[0];
    expect(line.pass, line.detail).toBe(true);
    expect(line.detail).toContain("is 0.550 s (allowed 0.75 s)");
  });

  it("a sliver at the head or at the tail bounds no silence; a sliver between two parts does not cut a silence in two", () => {
    // 0.01 s, 36 dB under the peak, at the head and at the tail of one sound: one part counts, and no silence is read.
    const edges = one(made(3, [[0.0, 0.01, under(36)], [1.0, 1.6, 0.8], [2.9, 2.91, under(36)]]));
    expect(edges.pass, edges.detail).toBe(true);
    expect(edges.detail).toContain("1 sounding part counts; 2 slivers do not");
    expect(edges.detail).toContain("is 0.000 s");
    // The shape of the third take: a sound, a sliver in the middle of a silence of 1.0 s, a sound.
    const between = one(made(3, [[0.1, 0.5, 0.8], [1.0, 1.01, under(36)], [1.5, 2.0, 0.8]]));
    expect(between.pass, between.detail).toBe(false);
    expect(between.detail).toContain("is 1.000 s (allowed 0.75 s)");
  });

  it("a short part near the peak counts, and so does a quiet part of 0.05 s or more", () => {
    const shortLoud = one(made(3, [[0.1, 0.5, 0.8], [1.0, 1.01, under(20)], [1.5, 2.0, 0.8]]));
    expect(shortLoud.pass, shortLoud.detail).toBe(true);
    const longQuiet = one(made(3, [[0.1, 0.5, 0.8], [1.0, 1.06, under(36)], [1.5, 2.0, 0.8]]));
    expect(longQuiet.pass, longQuiet.detail).toBe(true);
    // With no sliver the words are the words of before.
    expect(shortLoud.detail).toBe("3 sounding parts; the longest silence between two is 0.500 s (allowed 0.75 s)");
  });

  it("the trim of stray ticks falls where it fell: dice.floor.1's main sound ends at 0.56 s, the sliver at its tail kept, and its 4 ticks go", () => {
    const entry = list.record.sfx.find((e: { id: string }) => e.id === "dice.floor.1");
    const { d, checks } = oneOf(entry.row, entry.take_file);
    const stray = audiochecks.strayTicks(d.mono, d.rate, checks) as { end: number; hole: number; ticks: unknown[] };
    expect(stray.end).toBeCloseTo(0.56, 6);
    expect(stray.hole).toBeCloseTo(1.16, 6);
    expect(stray.ticks.length).toBe(4);
    expect(checkOneKept(d.mono, d.rate, checks)[0].detail).toContain("the main sound ends at 0.56 s and 1.16 s of silence follow");
  });

  // 54 pieces that ship as their takes (53 until table.fingertap, the lead's B4285 (3), Dec 8, 2026), and since the lead's B3654 B one more that ships as a cut of its take
  // (rocket.launch.1; tests/sound.thirdhold): its take as bought is the one take the rule turns (the row above), so
  // what is read for it here is what ships, its own lossless cut.
  it("no shipped piece of kind one turns: each still passes, whole or with its stray ticks trimmed (the one that ships as a cut is read on its cut)", () => {
    const entries: { id: string; row: string; take_file: string; kind: string; source: string; thirdCut?: unknown }[] = list.record.sfx.filter((e: { kind: string }) => e.kind === "one");
    expect(entries.length).toBe(55);
    expect(entries.filter((e) => e.thirdCut).map((e) => e.id)).toEqual(["rocket.launch.1"]);
    const turned: string[] = [];
    for (const e of entries) {
      const { d, checks } = e.thirdCut ? { d: decode(join(root, e.source)), checks: checksFor(rowOf(e.row), config, e.take_file) } : oneOf(e.row, e.take_file);
      const kept = checkOneKept(d.mono, d.rate, checks)[0];
      if (!kept.pass) turned.push(`${e.id}: ${kept.detail}`);
    }
    expect(turned, turned.join("\n")).toEqual([]);
  });
});
