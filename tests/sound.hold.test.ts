// The manager's calls M31 and M33 and Decision B59, each on numbers made here. No call, no file of the build is read
// but the list of sounds.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
// @ts-expect-error a plain module of the pipeline
import { holdPeak, PEAK_MARGIN_DB, PEAK_HOLD_NOT, isBed, mixLevel } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error a plain module of the pipeline
import { endAtSound, timeRow, wordsOfTiming } from "../pipeline/sound/lib/retime.mjs";
// @ts-expect-error a plain module of the tools
import { levelLufs, MEASURES } from "../tools/lib/mixer.mjs";

const filesAt = (opus: number, mp3: number) => ({ files: { opus: { peakDb: opus }, mp3: { peakDb: mp3 } } });

describe("a shipped file is held to the peak on the file that ships (Decision B59)", () => {
  it("a file at or under the limit is made once and not turned down", () => {
    let made = 0;
    const r = holdPeak("x.1", -1, () => (made++, filesAt(-1, -1.3)));
    expect(made).toBe(1);
    expect(r.extraDb).toBe(0);
    expect(r.peakHold).toBeNull();
  });
  it("a file over the limit is turned down by the overshoot and the margin, and made again", () => {
    const asked: number[] = [];
    const r = holdPeak("x.1", -1, (x: number) => (asked.push(x), filesAt(-0.6 + x, -1 + x)));
    expect(asked).toEqual([0, -0.5]);
    expect(PEAK_MARGIN_DB).toBe(0.1);
    expect(r.extraDb).toBe(-0.5);
    expect(r.peakHold.before).toEqual({ opus: -0.6, mp3: -1 });
    expect(r.peakHold.after.opus).toBeCloseTo(-1.1, 6);
    expect(r.peakHold.held).toBe(true);
  });
  it("an encoder that gives back less than it was asked is asked again, three times at most, and a file still over says so", () => {
    let n = 0;
    const r = holdPeak("x.1", -1, () => (n++, filesAt(-0.5, -2)));
    expect(n).toBe(4);
    expect(r.peakHold.held).toBe(false);
    expect(r.peakHold.steps).toBe(3);
  });
  it("the two files nobody edits are left as they are and named (M30)", () => {
    expect(PEAK_HOLD_NOT).toEqual(["glass.tip.1", "glass.tip.2"]);
    let made = 0;
    const r = holdPeak("glass.tip.1", -1, () => (made++, filesAt(-0.9, -1.3)));
    expect(made).toBe(1);
    expect(r.extraDb).toBe(0);
    expect(r.peakHold.left).toMatch(/not edited/);
  });
});

describe("a word that ends after the file has stopped sounding ends at that edge (M33)", () => {
  const letters = (word: string, start: number, end: number) => [...word].map((c, i) => ({ c, start: start + ((end - start) * i) / word.length, end: start + ((end - start) * (i + 1)) / word.length }));
  const came = [{ c: " ", start: 0, end: 2.17 }, ...letters("Heh.", 2.17, 2.738)];
  const sound = { from: 0.03, to: 2.42, runs: [[0.03, 2.42]] };
  it("the end moves to the edge, the start stays, and what was moved is written down", () => {
    const r = endAtSound(came, sound);
    const w = wordsOfTiming(r.characters);
    expect(w).toHaveLength(1);
    expect(w[0].start).toBeCloseTo(2.17, 6);
    expect(w[0].end).toBeCloseTo(2.42, 6);
    expect(r.moved).toHaveLength(1);
    expect(r.moved[0].to).toBe(2.42);
    expect(Math.max(...r.characters.map((c: { end: number }) => c.end))).toBeLessThanOrEqual(2.42);
  });
  it("a word that ends inside the sound is not touched, and a word that starts after it is left as it came", () => {
    const inside = [{ c: " ", start: 0, end: 0.2 }, ...letters("One.", 0.2, 0.6)];
    expect(endAtSound(inside, { from: 0.1, to: 0.7 }).characters).toBe(inside);
    const after = [{ c: " ", start: 0, end: 2.5 }, ...letters("Heh.", 2.5, 2.7)];
    expect(endAtSound(after, sound).moved).toEqual([]);
  });
  it("no row ships so since Dec 5, 2026: C6.21, the one row that did, is a laugh with no word in its timing record", () => {
    // Until Dec 5, 2026 C6.21 shipped as the word "Heh." whose letters ended at 2.73 s in a file that stopped
    // sounding at 2.42 s: not passed, its end moved to the sound. The cut that replaced it (Brandon's word on the
    // laugh, kit/notes/brief-sound-ninth-owner.md, Job 1) is a laugh with no word: there is no letter to move.
    const cut = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../audio/voice/cuts/C6.21.json"), "utf8"));
    expect(cut.timing.passed).toBe(true);
    expect(cut.timing.state).toBe("no words");
    expect(cut.wordTimes).toEqual([]);
    expect(cut.characters).toEqual([]);
    expect(cut.words).toBeNull();
    expect(cut.timing.endMovedToTheSound).toBeUndefined();
    expect(cut.charactersAsCame).toBeUndefined();
    // Since Dec 5, 2026, 10:25 AM MT the cut is call 2's (the lead's mail B884 (2)): it ends in a measured silence
    // inside the laugh, so its last sound lies a little before the file's end and never after it.
    expect(cut.timing.sound.to).toBeLessThanOrEqual(cut.seconds);
    expect(cut.seconds - cut.timing.sound.to).toBeLessThan(0.1);
    // The letters of the old cut, as they came, still do not pass against the sound it had.
    expect(timeRow({ kind: "line", characters: came }, null, { from: 0.03, to: 2.42, runs: [] }).passed).toBe(false);
  });
});

describe("a bed's loudness is the mix's own measure on the shipped file (M31)", () => {
  it("the beds are the rows of group beds and no others (Decision B60); a loop done at the table is a plain sound", () => {
    const all = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../sound/sounds.json"), "utf8")).sounds as { id: string; group: string; kind: string; order: number }[];
    const beds = all.filter(isBed).map((s) => s.id);
    // The ten rows the decision names, MEASURED by the lead.
    expect(beds).toEqual(["bed.room_tone", "bed.fan_motor", "fan.tick", "bed.neon", "neon.flicker", "bed.street", "street.car_pass", "street.horn_far", "street.siren_pass", "bed.radio_static"]);
    expect(all.filter((s) => s.group === "beds").map((s) => s.id)).toEqual(beds);
    // The eight loops the old rule took for beds are not beds.
    for (const id of ["pour.stream", "lighter.flame", "tape.hiss", "spray.stream", "flare.burn", "ext.blast", "clip.buzz", "clip.cut"]) {
      const row = all.find((s) => s.id === id)!;
      expect(row.kind).toBe("loop");
      expect(isBed(row)).toBe(false);
    }
    // A row is asked by its id: a made row that is on no list is not a bed, whatever its group says.
    expect(isBed({ id: "made.up", order: 1, kind: "loop", group: "beds" })).toBe(false);
    expect(isBed({ id: "bed.room_tone" })).toBe(true);
  });
  it("the number is levelLufs on the file read as ONE channel, the mean of two, with its own word for the measure, long or short", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sound-level-"));
    const samples = (file: string) => {
      const raw = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-"], { maxBuffer: 1 << 28 }).stdout;
      return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength >> 2).slice();
    };
    for (const [seconds, measure] of [[1.5, MEASURES.gated], [0.2, MEASURES.whole]] as const) {
      const one = path.join(dir, `one-${seconds}.wav`);
      const two = path.join(dir, `two-${seconds}.wav`);
      const tone = ["-v", "error", "-y", "-f", "lavfi", "-i", `sine=frequency=440:sample_rate=48000:duration=${seconds}`];
      expect(spawnSync("ffmpeg", [...tone, "-c:a", "pcm_f32le", one]).status).toBe(0);
      // Two channels: the tone on the left, nothing on the right. Their mean is the tone at half its height, 6.02 dB down.
      expect(spawnSync("ffmpeg", [...tone, "-af", "pan=stereo|c0=c0|c1=0*c0", "-c:a", "pcm_f32le", two]).status).toBe(0);
      const alone = levelLufs([samples(one)]);
      expect(alone.measure).toBe(measure);
      const got = mixLevel(two);
      expect(got.measure).toBe(measure);
      expect(Math.abs(got.lufs - (alone.lufs - 6.02))).toBeLessThanOrEqual(0.1);
      expect(Math.abs(mixLevel(one).lufs - alone.lufs)).toBeLessThanOrEqual(0.05);
    }
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
