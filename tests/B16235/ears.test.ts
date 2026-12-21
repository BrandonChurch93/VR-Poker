import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import sal from "../../src/scenes/sal/built/places.json";
// @ts-expect-error plain JavaScript helper command
import { listenerOf, mixTake } from "../../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { placeOf, RATE } from "../../tools/lib/mixer.mjs";

const stride = RATE / config.clock.tickHz, startTick = 731, ticks = 22;
const [x, y, z] = sal.mouth, p = [x, y, z + 1];
const yaw = [0, 1, 0, 1], back = [0, -1, 0, 1];
const head = (t: number, q?: number[]) => [t, { head: { p, q } }];
const turn = [head(0, yaw), head(7, back), head(15, yaw)];
const line = { id: "E2.04", kind: "line", tick: startTick - 60, at: sal.mouth, source: "Sal.mouth" };
const take = (hands: unknown[], row: object = line, things: unknown[] = []) => ({
  format: "vr-poker-world-take", clock: config.clock, ticks, startTick, sound: [row], slices: { hands, things },
});
const mix = (t: ReturnType<typeof take>, cut = {}) => mixTake(t, config, { shipped: true, reverb: false, ...cut });
type Pair = { left: Float32Array; right: Float32Array };
const hash = (m: Pair) => createHash("sha256").update(m.left).update(m.right).digest("hex");
function side(m: Pair, tick: number) {
  const energy = (a: Float32Array) => a.slice(tick * stride, (tick + 1) * stride).reduce((s, v) => s + v * v, 0);
  const l = energy(m.left), r = energy(m.right);
  return (r - l) / (r + l);
}

it("turns a sustained shipped line at the local ticks and preserves clip timing", () => {
  const t = take(turn), original = structuredClone(t);
  const m = mix(t), clip = mix(t, { fromTick: 4, ticks: 14 });
  const shares = [3, 8, 16].map(i => side(m, i));
  console.log("E2.04 R-L shares at 3,8,16", shares, "peak dB", m.stats.truePeakDb);
  expect(t).toEqual(original);
  expect(listenerOf(t, config)(7)).toEqual(p);
  expect(m.used["line|E2.04|0"].road).toBe("shipped");
  expect(m.stats.played).toBe(1);
  expect(m.stats.truePeakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
  for (const ear of ["left", "right"] as const)
    expect(clip[ear].slice(stride, -stride)).toEqual(m[ear].slice(5 * stride, 17 * stride));
  expect(shares).toEqual([1, -1, 1]);
});

it("combines a held flame's move and a head turn without a snap", () => {
  const row = { tick: startTick - 4, id: "lighter.flame", key: "lighter.flame", kind: "sound",
    action: "play", source: "thing:stock", at: sal.mouth, loop: true };
  const thing = (t: number, dz: number) => [t, { list: [
    { id: "stock", kind: "lighter", p: [x, y, p[2] + dz], where: "hand", heldBy: "right" },
  ] }];
  const m = mix(take(turn, row, [thing(0, -1), thing(11, 1)]));
  const shares = [3, 8, 12, 17].map(i => side(m, i));
  const middle = 6.5 * stride;
  const rms = (a: Float32Array) => Math.sqrt(a.slice(middle - 8, middle + 8).reduce((s, v) => s + v * v, 0));
  const ratio = rms(m.left) / rms(m.right);
  console.log("lighter R-L shares at 3,8,12,17", shares, "midpoint L/R", ratio);
  expect(m.stats.played).toBe(1);
  expect(Math.abs(ratio - 1)).toBeLessThan(.02);
  expect(shares).toEqual([1, -1, 1, -1]);
});

it("projects onto local right and forward, keeps world fall and centers the local vertical", () => {
  const origin = [0, 0, 0];
  // This compound turn takes local X,Y,Z to world Y,Z,X.
  const q = [.5, .5, .5, .5];
  const ear = (at: number[], rot: number[]) => placeOf(at, origin, 1, "page", rot);
  const m = ear([-4, 3, 12], q);
  console.log("compound pose", m);
  expect(m.distanceM).toBe(13);
  expect(m.fall).toBe(1 / 13);
  expect(m.left ** 2 + m.right ** 2).toBeCloseTo(1, 12);
  expect(m.right).toBeCloseTo(Math.sin(.4 * Math.PI), 12);
  expect(ear([-4, 3, 12], q.map(v => -v))).toEqual(m);
  for (const a of [origin, [0, 0, 1], [1e-12, -1e-12, 1]]) {
    const over = ear(a, q);
    expect(over.left).toBeCloseTo(over.right, 12);
  }
  for (const mode of ["middle", "page"])
    expect(placeOf(null, origin, 1, mode, q)).toEqual(placeOf(null, origin, 1, mode));
});

it("keeps original stereo bytes for absent, invalid or identity poses, legacy tracks and unplaced room tone", () => {
  const plain = hash(mix(take([head(0)])));
  const invalid = [head(0, [0,0,0,1]), head(3, [0,0,0,0]), head(7, [0,1,0,NaN]),
    head(9, [0,1,0]), head(11, [Infinity,0,1,1]), head(16, [0,0,0,-1])];
  const legacy = { ...take(turn), tracks: { head: { width: 6,
    rows: Array.from({ length: ticks + 1 }, () => [...p, 1, 0, 0]).flat() } } };
  const room = { tick: startTick, id: "bed.room_tone", loop: true, key: "room" };
  const unplaced = mix(take(turn, room));
  console.log("fixed stereo SHA256", plain, "room SHA256", hash(unplaced));
  expect(unplaced.stats.played).toBe(1);
  expect(hash(unplaced)).toBe(hash(mix(take([head(0)], room))));
  expect(hash(mix(take(invalid)))).toBe(plain);
  expect(hash(mix(legacy))).toBe(plain);
});
