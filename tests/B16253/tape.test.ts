import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { TUNING } from "../../src/sound/tuning";
// @ts-expect-error plain JavaScript helper command
import { mixTake, soundLogOf } from "../../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../../tools/lib/mixer.mjs";

const startTick = 612, ticks = 42, stride = RATE / config.clock.tickHz;
const a = "bought.2", b = "bought.3";
const left = [-.5, 1, -.5], right = [.5, 1, -.5], far = [1, 1, -1.5];
const deck = (p: number[], id = a, where = "hand") => ({
  id, kind: "boombox", data: { bought: id }, p, where, heldBy: where === "hand" ? "left" : null,
});
const slice = (t: number, ...list: object[]) => [t, { list }];
const press = { action: "play", tick: startTick - 240, source: "thing:" + a, at: left };
const music = { ...press, id: "tape.donnie", key: "boombox.tape", loop: false, kind: "music" };
const hiss = { ...press, id: "tape.hiss", key: "boombox.hiss", loop: true, kind: "sound" };
const stop = (r: typeof hiss, t: number) => ({ ...r, action: "stop", tick: startTick + t, fadeTicks: 3 });
const take = (things: unknown[], sound: object[]) => ({
  format: "vr-poker-world-take", ticks, startTick, clock: config.clock, sound,
  slices: { things, hands: [[0, { head: { p: [0,1,.5], q: [0,0,0,1] } }]] },
});
const mix = (t: ReturnType<typeof take>, clip = {}) => mixTake(t, config, { shipped: true, reverb: false, ...clip });
type Pair = { left: Float32Array; right: Float32Array };
const hash = (m: Pair) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const energy = (a: Float32Array, t: number) => a.slice(t * stride, (t + 1) * stride).reduce((s, v) => s + v * v, 0);
const total = (m: Pair, t: number) => energy(m.left, t) + energy(m.right, t);
const side = (m: Pair, t: number) => (energy(m.right, t) - energy(m.left, t)) / total(m, t);

for (const row of [music, hiss]) {
  it(row.id + ": follows the purchased deck through carry, release and stop, respecting its own distance law", () => {
    const sound = [row, stop(row, 34)];
    const t = take([slice(0, deck(left)), slice(6, deck(left, b), deck(right)),
      slice(11, deck(left, a, "table")), slice(16, deck(far, a, "table")), slice(25, deck(right)),
      slice(34, deck(left))], sound);
    const original = structuredClone(t);
    const m = mix(t), fixed = mix(take([], sound));
    const shares = [3, 8, 13, 22, 30, 35].map(i => side(m, i));
    // Normalize by an unmoved tick to cancel any overall file gain.
    const ratio = (i: number) => total(m, i) / total(fixed, i);
    const scale = Math.sqrt(ratio(22) / ratio(3));
    console.log(row.id, "R-L shares 3,8,13,22,30,35", shares, "distance ratio", scale, "fixed SHA256", hash(fixed));
    expect(t).toEqual(original);
    expect(soundLogOf(t).map((e: {tick: number}) => e.tick)).toEqual([-240, 34]);
    expect(m.used[row.kind + "|" + row.id + "|0"].road).toBe("shipped");
    expect(m.stats.truePeakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
    expect(m.played).toHaveLength(1);
    expect(m.played[0].bandHz).toEqual(TUNING.tapeBandHz);
    expect(total(m, 35)).toBeGreaterThan(0);
    expect(total(m, 37)).toBe(0);
    expect(shares.map(Math.sign)).toEqual([-1, 1, -1, 1, 1, 1]);
    expect(scale).toBeCloseTo(row === music ? 1 : .5, 3);
  });
}

it("keeps both attacks behind the radio static and uses the position at the deferred start", () => {
  const noise = { id: "bed.radio_static", key: "bed.radio_static", kind: "sound", source: "radio",
    tick: startTick, loop: true, at: left };
  const rows = [noise, ...[music, hiss].map(r => ({ ...r, tick: startTick + 6 }))];
  const m = mix(take([slice(0, deck(left)), slice(8, deck(right)), slice(23, deck(left))], rows));
  const starts = m.played.slice(1).map((r: {startSample: number}) => r.startSample);
  console.log("deferred sample starts", starts, "shares", side(m, 12), side(m, 28));
  expect(starts).toEqual([9 * stride, 9 * stride]);
  expect(side(m, 12)).toBeGreaterThan(.4);
  expect(side(m, 28)).toBeLessThan(-.4);
});

it("seeks the current deck in pre-roll, rebinds on replacement only and keeps the clip interior", () => {
  const other = { ...hiss, tick: startTick + 15, source: "thing:" + b, at: right };
  const t = take([slice(0, deck(right), deck(left, b)), slice(15, deck(left), deck(right, b)),
    slice(21, deck(right), deck(left, b, "table"))], [hiss, stop(hiss, 12), other, stop(other, 33)]);
  const m = mix(t), cut = mix(t, { fromTick: 6, ticks: 28 });
  for (const ear of ["left", "right"] as const)
    expect(cut[ear].slice(stride, -stride)).toEqual(m[ear].slice(7 * stride, 33 * stride));
  expect([3, 18, 25].map(i => Math.sign(side(m, i)))).toEqual([1, 1, -1]);
});

it("keeps stationary stereo exactly, ignoring ambiguous, broken, absent and mismatched purchases", () => {
  const rows = [music, hiss];
  const t = take([slice(0, deck(left)), slice(3, deck(right, b)), slice(6, deck(right), deck(left)),
    slice(9, { ...deck(right), data: { bought: b } }), slice(12, { ...deck(right), kind: "flare" }),
    slice(15, deck(right, a, "away")), slice(18, { ...deck(right), data: { bought: a, broken: true } }),
    slice(21, deck([0, 0, NaN])), slice(24, deck(left, a, "table"))], rows);
  const fixed = hash(mix(take([], rows)));
  console.log("stationary pair SHA256", fixed);
  expect(hash(mix(t))).toBe(fixed);
});

it("never borrows a trajectory for a button, generic source, wrong key or one-shot", () => {
  const rows = [{ ...hiss, key: "other" }, { ...hiss, source: "boombox" },
    { ...hiss, tick: startTick + 10, loop: false },
    { ...hiss, tick: startTick + 20, id: "tape.buttons", loop: false, key: null }];
  expect(hash(mix(take([slice(0, deck(right))], rows)))).toBe(hash(mix(take([], rows))));
});
