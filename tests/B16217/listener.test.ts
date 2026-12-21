// One constant sample value isolates gain and pan from the waveform. No files are decoded or written.
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import cfg from "../../config/showcase.json";
import sal from "../../src/scenes/sal/built/places.json";
// @ts-expect-error plain JavaScript helper command
import { RATE, renderMix } from "../../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { listenerOf } from "../../tools/mix.mjs";

const hz = cfg.clock.tickHz, stride = RATE / hz, ticks = 16;
const [x, y, z] = sal.mouth;
const left = [x - 0.5, y, z + 1], right = [x + 0.5, y, z + 1];
const point = (tick: number, p: number[]) => [tick, { head: { p } }];
const head = listenerOf({ slices: { hands: [point(0, left), point(5, right)] } }, cfg);
const line = { id: "E2.04", tick: 0, key: "sal", kind: "line", source: "Sal.mouth", at: sal.mouth };
const loop = [
  { tick: 0, id: "placed", key: "k", at: [0, 0, 0], loop: true },
  { tick: 7, id: "placed", key: "k", action: "set", gain: 0.5 },
  { tick: 11, id: "placed", key: "k", action: "stop", fadeTicks: 2 },
];
type Head = (tick: number) => number[];
const render = (events: object[], listener?: Head, noPlace = "page") => renderMix({
  events, ticks, tickHz: hz, listener, mix: cfg.mix, noPlace, referenceDistanceM: 1,
  load: () => new Float32Array(ticks * stride).fill(0.125), reverb: false,
  listed: () => ({ lufs: cfg.mix.voiceLufs, peakDb: -12 }), bedIds: new Set(["bed.room_tone"]),
});
function digest(m: {left: Float32Array; right: Float32Array}) {
  return createHash("sha256").update(m.left).update(m.right).digest("hex");
}

it("moves a sustained Sal line across the ears with constant power and no step at a slice boundary", () => {
  const calls: number[] = [];
  const m = render([line], t => { calls.push(t); return head(t); });
  const a = 4 * stride, b = 5 * stride;
  const power = (i: number) => Math.hypot(m.left[i], m.right[i]);
  let jump = 0, error = 0;
  for (let i = a; i <= b + 1; i++) {
    error = Math.max(error, Math.abs(power(i) / power(a) - 1));
    for (const channel of [m.left, m.right]) jump = Math.max(jump, Math.abs(channel[i] - channel[i - 1]) / power(a));
  }
  console.log("Sal L-R before/after, max relative jump, power error, head reads",
    m.left[a] - m.right[a], m.left[b] - m.right[b], jump, error, calls.length);
  expect(m.right[a]).toBeGreaterThan(m.left[a]);
  expect(m.left[b]).toBeGreaterThan(m.right[b]);
  expect(m.left[a + stride / 2]).toBeCloseTo(m.right[a + stride / 2], 6);
  expect(error).toBeLessThan(1e-6);
  expect(jump).toBeLessThan(2 / stride);
  expect(calls.length).toBeLessThanOrEqual(ticks + 2);
  expect(calls.every(t => Number.isInteger(t) && t >= 0 && t <= ticks)).toBe(true);
  expect(m.stats.truePeakDb).toBeLessThanOrEqual(cfg.mix.truePeakMaxDb);
  expect(digest(m)).toBe(digest(render([line], head)));
});

it("tracks distance independently of a keyed loop's gain change and stop fade", () => {
  const track = Array.from({ length: ticks + 1 }, (_, t) => [0, 0, t < 4 || t >= 9 ? 1 : 2]).flat();
  const m = render(loop, listenerOf({ ticks, tracks: { head: { width: 3, rows: track } } }, cfg));
  const level = (t: number) => m.left[t * stride] / m.left[2 * stride];
  console.log("loop relative gains", [2, 3.5, 4, 7, 9, 11, 12, 13].map(level));
  expect(level(4)).toBeCloseTo(0.5, 6);
  expect(level(3.5)).toBeCloseTo(0.75, 6);
  expect(level(7)).toBeCloseTo(0.25, 6);
  expect(level(9)).toBeCloseTo(0.5, 6);
  expect(level(11)).toBeCloseTo(0.5, 6);
  expect(level(12)).toBeCloseTo(0.25, 6);
  expect(level(13)).toBe(0);
});

it("moves the surviving part of a pre-roll line without restarting it or extending a cut", () => {
  const m = render([{ ...line, tick: -3 }, { ...line, tick: 8, action: "stop", fadeTicks: 1 }], head);
  expect(m.right[0]).toBeGreaterThan(m.left[0]);
  expect(m.left[6 * stride]).toBeGreaterThan(m.right[6 * stride]);
  expect(m.left[8 * stride]).toBeGreaterThan(0);
  expect(m.left[9 * stride]).toBe(0);
});

it("keeps room tone centered and independent of motion in either no-place mode", () => {
  const tone = [{ id: "bed.room_tone", tick: 0, loop: true }];
  for (const mode of ["page", "middle"]) {
    const m = render(tone, head, mode);
    expect(m.left[5 * stride]).toBeGreaterThan(0);
    expect(m.left.every((v: number, i: number) => v === m.right[i])).toBe(true);
    expect(digest(m)).toBe(digest(render(tone, undefined, mode)));
  }
});

it("keeps a stationary mix byte-identical including same-key replacement, set and stop", () => {
  const events = [line, ...loop, { ...line, tick: 6, id: "A5.26" }].sort((a,b) => a.tick - b.tick);
  const m = render(events, () => left);
  console.log("stationary Float32 pair SHA256", digest(m));
  expect(digest(m)).toBe(digest(render(events, () => [...left])));
  expect(m.stats.played).toBe(3);
});
