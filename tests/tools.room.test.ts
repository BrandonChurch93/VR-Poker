// The mixer's side of M36's room (kit/addenda/010, section 3.6): two ears, fed by each sound before its place
// and before its fall with distance, added back at 1 with no send. The ears are the game's own (roomEars of
// src/sound/room.ts); nothing of the room is a number of tools/.
// Nothing here sleeps, reads the time or asks the network.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { RATE, foldOf, renderMix } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { LIVE_ROOM, mixerRoomOf, roomArgsOf, roomOf } from "../tools/mix.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
// The game's room, where it is there: before the room join src/sound/room.ts is not, and these tests say so by skipping.
const liveFile = join(repo, "src", "sound", "room.ts");
const live: Record<string, unknown> = existsSync(liveFile) ? await import(/* @vite-ignore */ liveFile) : {};
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz: number = cfg.clock.tickHz;
const withRoom = typeof live.roomEars === "function";

/** A fixed noise: the same samples every run, nothing random. */
const noise = (n: number, seed = 12345) => {
  const x = new Float32Array(n);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    x[i] = ((s / 0x7fffffff) * 2 - 1) * 0.1;
  }
  return x;
};
const energy = (x: ArrayLike<number>) => {
  let e = 0;
  for (let i = 0; i < x.length; i++) e += x[i] * x[i];
  return e;
};
const widest = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let w = 0;
  for (let i = 0; i < a.length; i++) w = Math.max(w, Math.abs(a[i] - b[i]));
  return w;
};
type Row = { id: string };
type Mix = { left: Float32Array; right: Float32Array; programGain: number; stats: { room: { on: boolean } } };

describe("the mixer's own fold (foldOf)", () => {
  it("gives the plain sum of the feed with each ear, cut to the feed's length, and nothing for a silent feed", () => {
    const feed = noise(3000);
    feed.fill(0, 700, 1900); // a silent stretch in the middle
    const ears = { left: noise(257, 7), right: noise(257, 99) };
    const plain = (answer: Float32Array) => {
      const out = new Float64Array(feed.length);
      for (let n = 0; n < feed.length; n++) for (let k = 0; k < answer.length && k <= n; k++) out[n] += feed[n - k] * answer[k];
      return out;
    };
    const got = foldOf(feed, ears);
    expect(got.left.length).toBe(feed.length);
    expect(got.right.length).toBe(feed.length);
    expect(widest(got.left, plain(ears.left))).toBeLessThan(1e-6);
    expect(widest(got.right, plain(ears.right))).toBeLessThan(1e-6);
    const none = foldOf(new Float32Array(500), ears);
    expect(energy(none.left) + energy(none.right)).toBe(0);
  });
});

describe.runIf(withRoom)("M36's room in the mix (renderMix with the game's two ears)", () => {
  const quiet = { ...cfg.mix, programLufs: -40 }; // far under the peak limit, so the one gain never meets it
  const args = roomArgsOf(cfg.mix);
  const base = { ticks: 3 * tickHz, tickHz, mix: quiet, referenceDistanceM: 1, listener: () => [0, 1.2, 0.9] };
  const bank: Record<string, Float32Array> = { "chips.one": noise(RATE), "A1.01": noise(RATE, 5), "bed.room_tone": noise(3 * RATE, 9) };
  const load = (row: Row) => bank[row.id] ?? null;
  const tailOf = (events: object[], extra: object = {}) => {
    const on: Mix = renderMix({ ...base, load, events, ...args, ...extra });
    const off: Mix = renderMix({ ...base, load, events, reverb: false, ...extra });
    const side = (c: "left" | "right") => on[c].map((x, n) => x / on.programGain - off[c][n] / off.programGain);
    const dry = (c: "left" | "right") => off[c].map((x) => x / off.programGain);
    return { on, left: side("left"), right: side("right"), dryLeft: dry("left"), dryRight: dry("right") };
  };

  it("reads the game's ears and says so", () => {
    expect(LIVE_ROOM).toBe(true);
    expect(args.room.ears.left.length).toBe(Math.round(2 * cfg.mix.roomReverbSeconds * RATE));
    expect(args.room.ears.right.length).toBe(args.room.ears.left.length);
    expect(args).not.toHaveProperty("roomSendDb");
  });
  it("holds the tail of a test click against mix.roomTailBelowDryDb within mix.roomTailToleranceDb", () => {
    const r = roomOf(cfg.mix);
    expect(r.askedDb).toBe(-cfg.mix.roomTailBelowDryDb);
    expect(Math.abs(r.tailOverDryDb - r.askedDb)).toBeLessThanOrEqual(cfg.mix.roomTailToleranceDb);
    expect(r.holds).toBe(true);
  });
  it("gives the same samples as the game's own roomFold", () => {
    const feed = noise(20000);
    const mine = foldOf(feed, args.room.ears);
    const theirs = (live.roomFold as (f: Float32Array, e: unknown) => { left: ArrayLike<number>; right: ArrayLike<number> })(feed, args.room.ears);
    expect(widest(mine.left, theirs.left)).toBeLessThan(1e-6);
    expect(widest(mine.right, theirs.right)).toBeLessThan(1e-6);
  });
  it("feeds a plain sound before its place and before its fall with distance: near, far and with no place, the tail is the same", () => {
    const near = tailOf([{ tick: 0, id: "chips.one", at: [0, 1.2, -0.1] }]); // 1 m ahead
    const far = tailOf([{ tick: 0, id: "chips.one", at: [3, 1.2, -3.1] }]); // 5 m away, to the right
    const none = tailOf([{ tick: 0, id: "chips.one" }]);
    expect(near.on.stats.room.on).toBe(true);
    // The dry sound falls with distance and moves to the right ...
    expect(energy(far.dryLeft) + energy(far.dryRight)).toBeLessThan(0.5 * (energy(near.dryLeft) + energy(near.dryRight)));
    expect(energy(far.dryRight)).toBeGreaterThan(energy(far.dryLeft));
    // ... and the room's tail does neither.
    expect(energy(near.left)).toBeGreaterThan(0);
    for (const other of [far, none]) {
      expect(widest(other.left, near.left)).toBeLessThan(1e-6);
      expect(widest(other.right, near.right)).toBeLessThan(1e-6);
    }
    // The tail is the feed folded with the two ears, added at 1: no send. The feed is the dry sound with no place, both sides together over 0.7071 a side.
    const feed = none.dryLeft.map((x, n) => (x + none.dryRight[n]) / (2 * Math.SQRT1_2));
    const folded = foldOf(feed, args.room.ears);
    expect(widest(none.left, folded.left)).toBeLessThan(1e-5);
    expect(widest(none.right, folded.right)).toBeLessThan(1e-5);
  });
  it("says a placed click in numbers by its own fold (mixerRoomOf): the game's tail, the same in both ears wherever the click is", () => {
    const listener = [0, 1.2, 0.9];
    const none = mixerRoomOf({ mix: cfg.mix, listener });
    const ahead = mixerRoomOf({ mix: cfg.mix, at: [0, 1.2, -0.1], listener });
    const right = mixerRoomOf({ mix: cfg.mix, at: [3, 1.2, 0.9], listener });
    // The mixer's own measure of the tail against the game's own (roomTailOverDryDb through roomOf).
    expect(Math.abs(none.tailOverDryDb - roomOf(cfg.mix).tailOverDryDb)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(none.tailOverDryDb + cfg.mix.roomTailBelowDryDb)).toBeLessThanOrEqual(cfg.mix.roomTailToleranceDb);
    // The dry click moves to the right; the tail does not move and does not fall.
    expect(right.dryDb.right).toBeGreaterThan(right.dryDb.left + 3);
    expect(Math.abs(ahead.dryDb.left - ahead.dryDb.right)).toBeLessThanOrEqual(0.01);
    for (const m of [ahead, right]) {
      expect(m.tailDb).toEqual(none.tailDb);
      expect(m.tailOverDryDb).toBe(none.tailOverDryDb);
    }
    expect(none.click).toEqual((live as { ROOM_CLICK: unknown }).ROOM_CLICK);
  });
  it("feeds a voice, and leaves a bed dry", () => {
    const voice = tailOf([{ tick: 0, id: "A1.01", kind: "line", key: "line:sal" }]);
    expect(energy(voice.left) + energy(voice.right)).toBeGreaterThan(0);
    const bed = tailOf([{ tick: 0, id: "bed.room_tone", loop: true }], { bedIds: new Set(["bed.room_tone"]) });
    expect(energy(bed.left) + energy(bed.right)).toBeLessThan(1e-12);
  });
  it("stops on ears that are not two of one length", () => {
    const events = [{ tick: 0, id: "chips.one" }];
    expect(() => renderMix({ ...base, load, events, room: { ears: { left: new Float32Array(10), right: new Float32Array(9) } } })).toThrow(/two ears/);
    expect(() => renderMix({ ...base, load, events, room: { ears: {} } })).toThrow(/two ears/);
  });
});
