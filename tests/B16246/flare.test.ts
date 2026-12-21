import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { mixTake, soundLogOf } from "../../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../../tools/lib/mixer.mjs";

const startTick = 470, ticks = 32, stride = RATE / config.clock.tickHz;
const left = [-.5, 1, -.5], right = [.5, 1, -.5];
const id = "flare.burn", first = "bought.2", spare = "bought.7";
const play = { id, key: id, kind: "sound", tick: startTick - 5, action: "play",
  loop: true, source: "thing:" + first, at: left };
const stop = (t: number) => ({ id, key: id, kind: "sound", action: "stop", tick: startTick + t, fadeTicks: 3 });
const flare = (p: number[], where = "hand", uid = first) => ({
  id: uid, p, kind: "flare", where, heldBy: where === "hand" ? "left" : null, data: { bought: uid },
});
const at = (t: number, ...list: object[]) => [t, { list }];
const take = (things: unknown[], sound: object[] = [play, stop(24)]) => ({
  format: "vr-poker-world-take", ticks, startTick, clock: config.clock, sound,
  slices: { things, hands: [[0, { head: { p: [0,1,.5], q: [0,0,0,1] } }]] },
});
const mix = (t: ReturnType<typeof take>, clip = {}) => mixTake(t, config, { shipped: true, reverb: false, ...clip });
type Pair = { left: Float32Array; right: Float32Array };
const hash = (m: Pair) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const energy = (a: Float32Array, t: number) => a.slice(t * stride, (t + 1) * stride).reduce((s, v) => s + v * v, 0);
const side = (m: Pair, t: number) => {
  const l = energy(m.left, t), r = energy(m.right, t);
  return (r - l) / (r + l);
};

it("tracks the named flare through release and rolling, not another order, away pose or stop fade", () => {
  const other = flare(left, "hand", spare);
  const t = take([at(0, flare(left)), at(5, other, flare(right)), at(9, flare(left, "table")),
    at(13, other, flare(right, "table")), at(16, other), at(18, flare([NaN, 1, 0])),
    at(20, flare(left, "away")), at(24, flare(left))]);
  const original = structuredClone(t);
  const m = mix(t), clip = mix(t, { fromTick: 6, ticks: 19 });
  const shares = [2, 6, 10, 14, 17, 19, 21, 25].map(i => side(m, i));
  console.log("shipped flare", m.used, "R-L shares 2,6,10,14,17,19,21,25", shares);
  expect(t).toEqual(original);
  expect(soundLogOf(t).map((r: {tick: number}) => r.tick)).toEqual([-5, 24]);
  expect(m.stats.played).toBe(1);
  expect(m.used["sound|flare.burn|0"].road).toBe("shipped");
  expect(m.stats.truePeakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
  for (const ear of ["left", "right"] as const) {
    expect(energy(m[ear], 27)).toBe(0);
    expect(clip[ear].slice(stride, -stride)).toEqual(m[ear].slice(7 * stride, 24 * stride));
  }
  expect(shares.map(Math.sign)).toEqual([-1, 1, -1, 1, 1, 1, 1, 1]);
});

it("seeks from pre-roll and follows a new purchase only on a new keyed play", () => {
  const again = { ...play, source: "thing:" + spare, at: right, tick: startTick + 14 };
  const m = mix(take([at(0, flare(right), flare(left, "hand", spare)), at(14, flare(left), flare(right, "hand", spare)),
    at(19, flare(right), flare(left, "table", spare))], [play, stop(8), again, stop(26)]));
  const shares = [2, 16, 22].map(i => side(m, i));
  console.log("separate plays R-L shares 2,16,22", shares);
  expect(m.stats.played).toBe(2);
  expect(energy(m.right, 12)).toBe(0);
  expect(shares.map(Math.sign)).toEqual([1, 1, -1]);
});

it("leaves stationary, wrong thing, wrong key and anonymous controls byte-identical", () => {
  const fixed = hash(mix(take([])));
  console.log("fixed stereo SHA256", fixed);
  for (const item of [flare(left, "table"), flare(right, "table", spare), { ...flare(right), kind: "lighter" }])
    expect(hash(mix(take([at(0, item)])))).toBe(fixed);
  for (const row of [{ ...play, key: "other" }, { ...play, source: "flare" }, { ...play, loop: false }])
    expect(hash(mix(take([at(0, flare(right))], [row])))).toBe(hash(mix(take([], [row]))));
});
