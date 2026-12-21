// Read the shipped loop through mixTake. No output file, browser, room return or
// invented waveform: compare the dry ears over the same part of the same file.
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { mixTake, soundLogOf } from "../../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../../tools/lib/mixer.mjs";

const startTick = 731, ticks = 22, stride = RATE / config.clock.tickHz;
const left = [-.45, 1, -.5], right = [.45, 1, -.5];
const id = "lighter.flame", key = id;
const play = { tick: startTick - 4, id, key, kind: "sound", action: "play", source: "thing:stock", at: left, loop: true };
const stop = { tick: startTick + 15, id, key, kind: "sound", action: "stop", fadeTicks: 3 };
const lighter = (p: number[], id = "stock") => ({ id, kind: "lighter", p, where: "hand", heldBy: "right" });
const slice = (t: number, ...list: object[]) => [t, { list }];
const take = (things: unknown[], sound: object[] = [play, stop]) => ({
  format: "vr-poker-world-take", startTick, ticks, clock: config.clock, sound,
  slices: { things, hands: [[0, { head: { p: [0,1,.5] } }]] },
});
const mix = (t: ReturnType<typeof take>, span = {}) => mixTake(t, config, { shipped: true, reverb: false, ...span });
type Pair = { left: Float32Array; right: Float32Array };
const hash = (m: Pair) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const energy = (a: Float32Array, t: number) => {
  let sum = 0;
  for (let i = t * stride; i < (t + 1) * stride; i++) sum += a[i] ** 2;
  return sum;
};
const side = (m: Pair, t: number) => {
  const l = energy(m.left, t), r = energy(m.right, t);
  return (r - l) / (r + l);
};

it("follows only the lit lighter in local time, holds missing positions and freezes the release fade", () => {
  const spare = lighter(left, "bought.3");
  const t = take([
    slice(0, lighter(left)), slice(6, spare, lighter(right)),
    slice(9, spare), slice(11, spare, lighter([NaN, 1, -.5])),
    slice(15, { ...lighter(left), heldBy: null, where: "table" }), slice(16, lighter(left)),
  ]);
  const original = structuredClone(t);
  const m = mix(t);
  const clip = mix(t, { fromTick: 7, ticks: 12 });
  const positions = [3, 7, 10, 12, 16].map(tick => side(m, tick));
  console.log("shipped", m.used, "R-L energy shares at 3,7,10,12,16", positions);
  expect(t).toEqual(original);
  expect(soundLogOf(t).map((r: { tick: number }) => r.tick)).toEqual([-4, 15]);
  expect(m.missing).toEqual({});
  expect(m.used["sound|lighter.flame|0"].road).toBe("shipped");
  expect(m.stats.played).toBe(1);
  expect(m.stats.truePeakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
  expect(positions[0]).toBeLessThan(-.4);
  for (const s of positions.slice(1)) expect(s).toBeGreaterThan(.4);
  // On this symmetric move the ears should meet near the middle of the tick,
  // even though no midpoint was recorded. Avoid relying on a nonzero sample.
  const middle = 5.5 * stride;
  const rms = (a: Float32Array) => Math.sqrt(a.slice(middle - 8, middle + 8).reduce((n, x) => n + x * x, 0));
  expect(Math.abs(rms(m.left) / rms(m.right) - 1)).toBeLessThan(.02);
  for (const ear of ["left", "right"] as const) {
    expect(energy(m[ear], 18)).toBe(0);
    // Only the cut edges have the short clip fade.
    expect(clip[ear].slice(stride, 11 * stride)).toEqual(m[ear].slice(8 * stride, 18 * stride));
  }
});

it("keeps gain-only sets on the active ID, accepts an explicit handoff, and respects a fixed source", () => {
  const set = (t: number, change: object) => ({ tick: startTick + t, id, key, action: "set", ...change });
  const t = take([
    slice(0, lighter(left), lighter(right, "bought.3")),
    slice(4, lighter(right), lighter(left, "bought.3")),
    slice(11, lighter(right), lighter(right, "bought.3")),
    slice(16, lighter(left), lighter(right, "bought.3")),
  ], [{ ...play, tick: startTick + 1 }, set(5, { gain: .5 }),
    set(8, { source: "thing:bought.3", at: left }),
    set(14, { source: "table", at: left }), { ...stop, tick: startTick + 19 }]);
  const m = mix(t);
  const shares = [2, 6, 9, 12, 17].map(tick => side(m, tick));
  console.log("set path R-L energy shares", shares);
  expect(shares.map(Math.sign)).toEqual([-1, 1, -1, 1, -1]);
  expect(m.stats.played).toBe(1);
  expect(m.notes).toEqual([]);
});

it("uses the current local pose when ignition predates the take, without looking ahead to the first slice", () => {
  const started = mix(take([slice(0, lighter(right))]));
  const later = mix(take([slice(6, lighter(right))]));
  expect(side(started, 1)).toBeGreaterThan(.4);
  expect(side(later, 2)).toBeLessThan(-.4);
  expect(side(later, 7)).toBeGreaterThan(.4);
});

it("keeps stationary, unrelated, unkeyed and one-shot paths byte-identical to no trajectory", () => {
  const plain = mix(take([]));
  const stationary = mix(take([slice(0, lighter(left)), slice(8, lighter(left))]));
  console.log("stationary stereo Float32 SHA256", hash(stationary), "without slices", hash(plain));
  expect(hash(stationary)).toBe(hash(plain));
  expect(hash(mix(take([slice(0, lighter(right, "other"))])))).toBe(hash(plain));
  for (const row of [{ ...play, key: null }, { ...play, id: "lighter.close", loop: false, tick: startTick }]) {
    const noPath = mix(take([], [row]));
    expect(noPath.stats.played).toBe(1);
    expect(hash(mix(take([slice(0, lighter(right))], [row])))).toBe(hash(noPath));
  }
});
