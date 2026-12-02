// The watch button's level (kit/addenda/012, section 3.2, (2); the lead, Dec 2, 2026, 2:07 PM MT): "in the game a
// piece plays 14 dB lower than the pieces do now (a shipped peak of about -20 dBFS)". The 14 dB is taken in the
// ship step, as one fixed loudness for the row, so a piece bought later lands on the same number and shipping
// again turns nothing down twice. Nothing is bought; the shipped files are decoded and measured.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { ROW_LEVEL, rowLevelGains, levelGains } from "../pipeline/sound/lib/pieces.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module with no types
import { peak, db } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const config = read("config/showcase.json");
type Piece = { loudDb: number; peakDb: number };
type Entry = { id: string; row: string; gainDb: number; loudDb: number; source: string; files: Record<string, { file: string; readBack: { pass: boolean } }> };
/** The three pieces as their takes lie on disk (MEASURED by the ship step, in audio/records/watch.button.md). */
const TODAY: Piece[] = [{ loudDb: -25.6, peakDb: -7.6 }, { loudDb: -24.6, peakDb: -10.2 }, { loudDb: -23.3, peakDb: -7.0 }];
/** What the encoders may add to a peak (MEASURED on these six files: 0.2 dB at most; the read-back's own rule allows more). */
const ENCODER_DB = 1;

describe("the watch button plays 14 dB lower, and the 14 dB is taken once, in the ship step", () => {
  const level = ROW_LEVEL["watch.button"];
  it("the row's number is the loudness the pieces shipped at, less 14 dB, and its peak is the addendum's -20 dBFS; no other row has one", () => {
    expect(Object.keys(ROW_LEVEL)).toEqual(["watch.button"]);
    expect(level.downDb).toBe(14);
    expect(level.wasDb).toBe(levelGains(TODAY, config.mix.truePeakMaxDb - 1).targetDb);
    expect(level.loudDb).toBeCloseTo(level.wasDb - 14, 9);
    expect(level.peakMaxDb).toBe(-20);
  });
  it("each of today's three pieces gets its old gain less 14 dB, exactly", () => {
    const was = levelGains(TODAY, config.mix.truePeakMaxDb - 1).gains as number[];
    const now = rowLevelGains(TODAY, level).gains as number[];
    expect(was).toEqual([1, 0, -1.3]);
    expect(now).toEqual([-13, -14, -15.3]);
    now.forEach((g, i) => expect(g - was[i]).toBeCloseTo(-14, 9));
    TODAY.forEach((p, i) => expect(p.peakDb + now[i]).toBeLessThanOrEqual(level.peakMaxDb));
  });
  it("a piece bought later lands on the same loudness whatever its take's level, and the others do not move", () => {
    for (const take of [{ loudDb: -9.4, peakDb: -3.1 }, { loudDb: -31.2, peakDb: -16.7 }, { loudDb: -44, peakDb: -30 }]) {
      const got = rowLevelGains([take, TODAY[1], TODAY[2]], level).gains as number[];
      expect(take.loudDb + got[0]).toBeCloseTo(level.loudDb, 9);
      expect(got.slice(1)).toEqual([-14, -15.3]);
    }
    // The old rule moved every piece when one changed: that is what would turn a piece down twice.
    expect((levelGains([{ loudDb: -9.4, peakDb: -3.1 }, TODAY[1], TODAY[2]], -2).gains as number[]).slice(1)).not.toEqual([0, -1.3]);
  });
  it("a piece whose peak would pass -20 dBFS comes down alone to it", () => {
    const sharp = { loudDb: -30, peakDb: -5 };
    const got = rowLevelGains([sharp, TODAY[1], TODAY[2]], level).gains as number[];
    expect(got[0]).toBe(-15);
    expect(sharp.peakDb + got[0]).toBeLessThanOrEqual(level.peakMaxDb);
    expect(got.slice(1)).toEqual([-14, -15.3]);
  });
  it("the gain reads only the take: the same pieces give the same gains again, with no memory of the last ship", () => {
    expect(rowLevelGains(TODAY, level)).toEqual(rowLevelGains(TODAY, level));
    expect(rowLevelGains(TODAY, level).targetDb).toBe(level.loudDb);
  });
  it("on disk: the list's three pieces carry those gains, and every shipped file and every cut peaks at or under -20 dBFS as it is decoded", () => {
    const entries = (read("public/audio/manifest.json").record.sfx as Entry[]).filter((e) => e.row === "watch.button");
    expect(entries.map((e) => e.id)).toEqual(["watch.button.1", "watch.button.2", "watch.button.3"]);
    for (const e of entries) {
      expect(e.gainDb, e.id).toBe((rowLevelGains([{ loudDb: e.loudDb, peakDb: -99 }], level).gains as number[])[0]);
      const cut = decode(join(root, e.source));
      expect(db(peak(cut.mono)), `${e.id} cut`).toBeLessThanOrEqual(level.peakMaxDb);
      expect(db(peak(cut.mono)), `${e.id} cut`).toBeGreaterThan(level.peakMaxDb - 5);
      expect(Object.keys(e.files).sort()).toEqual(["mp3", "opus"]);
      for (const [set, f] of Object.entries(e.files)) {
        const d = decode(join(root, f.file));
        expect(db(peak(d.mono)), `${e.id} ${set}`).toBeLessThanOrEqual(level.peakMaxDb + ENCODER_DB);
        expect(db(peak(d.mono)), `${e.id} ${set}`).toBeGreaterThan(level.peakMaxDb - 5 - ENCODER_DB);
        expect(f.readBack.pass, `${e.id} ${set}`).toBe(true);
      }
    }
  });
});
