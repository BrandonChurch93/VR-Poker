// The look for a small sound at the tail of a voice cut that is not the row's own (the manager's call M81): the
// head's look of M75 turned round. No call. Made-up sounds, and the report held to the files it was made from.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { tailSound, readAll, readA533, report, filesRead, TAIL_SECONDS, SMALL_SECONDS } from "../pipeline/sound/tailsounds.mjs";

const rate = 44100;
const tone = (hz: number, seconds: number, level = 0.5) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => level * Math.sin((2 * Math.PI * hz * i) / rate));
const join = (...parts: Float32Array[]) => {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const silence = (seconds: number) => new Float32Array(Math.round(seconds * rate));

describe("a small sound at the tail of a voice cut", () => {
  it("names a cut whose last part lies wholly inside the last 0.1 s after a silence, with its start, length, peak and share above 5 kHz", () => {
    const marked = join(tone(300, 0.5), silence(0.3), tone(8000, 0.03, 0.1), silence(0.03));
    const t = tailSound(marked, rate);
    expect(t.strict).toBe(true);
    expect(t.wide).toBe(true);
    expect(t.high).toBe(true);
    expect(t.from).toBeCloseTo(0.8, 2);
    expect(t.seconds).toBeCloseTo(0.03, 2);
    expect(t.silence).toBeGreaterThan(0.25);
    expect(t.peakDb).toBeCloseTo(-20, 0);
    expect(t.underPeakDb).toBeCloseTo(14, 0);
    expect(t.from).toBeGreaterThanOrEqual(marked.length / rate - TAIL_SECONDS);
    // The same part made of a low tone is found and is not high.
    const low = tailSound(join(tone(300, 0.5), silence(0.3), tone(300, 0.03, 0.1), silence(0.03)), rate);
    expect(low.strict).toBe(true);
    expect(low.high).toBe(false);
  });
  it("reads a small last part that ends before the last 0.1 s as WIDE and not STRICT, and a long last part as neither", () => {
    const early = tailSound(join(tone(300, 0.5), silence(0.3), tone(8000, 0.03, 0.1), silence(0.12)), rate);
    expect(early.strict).toBe(false);
    expect(early.wide).toBe(true);
    expect(early.toEnd).toBeCloseTo(0.12, 2);
    const long = tailSound(join(tone(300, 0.5), silence(0.3), tone(300, 0.4), silence(0.12)), rate);
    expect(long.strict).toBe(false);
    expect(long.wide).toBe(false);
    expect(long.seconds).toBeGreaterThan(SMALL_SECONDS);
  });
  it("names nothing where no silence stands before the last sound, or where the sound is too quiet to be read", () => {
    expect(tailSound(join(tone(300, 0.5), silence(0.12)), rate)).toBeNull();
    // A gap shorter than a measured silence (0.05 s) does not part two sounds.
    expect(tailSound(join(tone(300, 0.5), silence(0.03), tone(8000, 0.03, 0.1), silence(0.03)), rate)).toBeNull();
    // More than 40 dB under the file's loudest sample: under the kit's silence line, so not a sounding part.
    expect(tailSound(join(tone(300, 0.5), silence(0.3), tone(8000, 0.03, 0.002), silence(0.03)), rate)).toBeNull();
  });
});

describe("the report pipeline/sound/reports/tails.md", () => {
  const root = path.resolve(__dirname, "..");
  const file = path.join(root, "pipeline/sound/reports/tails.md");
  const rows = readAll();
  it("reads every voice row that ships and says of A5.33 what its take's record says", () => {
    const list = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")).record.voice;
    expect(rows).toHaveLength(list.length);
    const a = readA533(rows);
    expect(a.inputs).toHaveLength(1);
    expect(a.inputs[0]).toContain("Bets are twenty now.");
    expect(a.take).toBe("A5.33.take1.remake.wav");
    // The small sound is the take's first sounding part, and the cut is the take's own samples.
    expect(a.takeHead.from).toBeCloseTo(a.shipped.from + a.takeStart, 2);
    expect(a.gainDb).toBeCloseTo(0, 3);
  }, 120000);
  it("is the text the command writes today, as long as the shipped files are the ones it names", () => {
    const text = fs.readFileSync(file, "utf8");
    const named = /in the list's order: `([0-9a-f]{16})`/.exec(text)?.[1];
    expect(named).toBeTruthy();
    // A report is of the files of its day. If a voice file is shipped again, the report keeps its date and its
    // files' sha256 and this check stands aside; make the report again with `--write` and a new MEASURED_AT.
    if (named !== filesRead(rows)) return;
    expect(report(rows, readA533(rows))).toBe(text);
  }, 120000);
});
