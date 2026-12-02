// The read-back of a shipped file reads each part's level from READBACK.fromHz up (the lead's point 4 of
// Dec 2, 2026, 5:11 AM MT). A slow drift under 10 Hz that an encoder takes out is not lost sound; a part that
// lost sound above 20 Hz still fails by the same 6 dB.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { READBACK, checkReadBack, highPass, rms, db } from "../tools/lib/audiochecks.mjs";

const checks = JSON.parse(fs.readFileSync(path.join(process.cwd(), "config/showcase.json"), "utf8")).elevenlabs.checks;
const rate = 48000;
const NAME = "the shipped file sounds where its source does";
type Line = { name: string; pass: boolean; detail: string };
const lineOf = (lines: Line[]) => lines.find((l) => l.name === NAME)!;

/** One second: a hit of 1 kHz that dies away, with or without a drift of 3 Hz that is louder than its quiet end. */
const made = (drift: number, tailGain = 1) => {
  const out = new Float32Array(rate);
  for (let i = 0; i < rate; i++) {
    const t = i / rate;
    const tone = 0.5 * Math.exp(-t * 6) * Math.sin(2 * Math.PI * 1000 * t) * (t >= 0.6 ? tailGain : 1);
    out[i] = tone + drift * Math.sin(2 * Math.PI * 3 * t);
  }
  return out;
};

describe("the read-back reads a part's level from 20 Hz up", () => {
  it("keeps its numbers: 6 dB a part, 3 dB at the peak, read from 20 Hz", () => {
    expect(READBACK.levelDb).toBe(6);
    expect(READBACK.peakDb).toBe(3);
    expect(READBACK.fromHz).toBe(20);
  });

  it("takes a drift of 3 Hz out and leaves a tone of 1 kHz as it was", () => {
    const drift = new Float32Array(rate * 2).map((_, i) => 0.1 * Math.sin((2 * Math.PI * 3 * i) / rate));
    const tone = new Float32Array(rate * 2).map((_, i) => 0.1 * Math.sin((2 * Math.PI * 1000 * i) / rate));
    expect(db(rms(highPass(drift, rate, READBACK.fromHz), rate, 2 * rate)) - db(rms(drift, rate, 2 * rate))).toBeLessThan(-40);
    expect(Math.abs(db(rms(highPass(tone, rate, READBACK.fromHz), rate, 2 * rate)) - db(rms(tone, rate, 2 * rate)))).toBeLessThan(0.1);
  });

  it("passes a file that lost only a slow drift under its quiet end, and writes the loss over the whole band", () => {
    const line = lineOf(checkReadBack(made(0.01), rate, made(0), rate, checks));
    expect(line.pass).toBe(true);
    expect(line.detail).toContain("from 20 Hz up");
    const whole = Number(/counted too: ([\d.]+) dB/.exec(line.detail)![1]);
    expect(whole).toBeGreaterThan(READBACK.levelDb);
  });

  it("still fails a file whose quiet end lost 8 dB of its sound above 20 Hz", () => {
    const line = lineOf(checkReadBack(made(0), rate, made(0, Math.pow(10, -8 / 20)), rate, checks));
    expect(line.pass).toBe(false);
    expect(line.detail).toContain("SILENT OR TOO QUIET where the source is not");
  });

  it("still fails that file when the drift is in both", () => {
    const line = lineOf(checkReadBack(made(0.01), rate, made(0.01, Math.pow(10, -8 / 20)), rate, checks));
    expect(line.pass).toBe(false);
  });
});
