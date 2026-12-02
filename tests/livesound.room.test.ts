// THE ROOM'S KIND, held by measure (the manager's call M36, points 3a to 3e and 5; kit/addenda/010,
// sections 3.1 to 3.5). The room is one pure function, `roomEars` of src/sound/room.ts; every
// measure is taken on its answer to one sample at 48,000 samples a second and is written, with its
// definition in words, in src/sound/testing/room-measures.ts. Nobody in the build can hear: nothing
// here says how the room sounds. That is UNKNOWN until Brandon hears it at Review stop 2.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { ROOM_CLICK, ROOM_SHAPE, roomClick, roomEars, roomEarsOf, roomFold, roomTailOverDryDb, type RoomEars } from "../src/sound/room";
import { KIND, energyToCome, fallOf60, kindLine, kindOf, missedPoints, octaveBand } from "../src/sound/testing/room-measures";

const mix = config.mix;
const seconds = mix.roomReverbSeconds;
const below = mix.roomTailBelowDryDb;
const tolerance = mix.roomTailToleranceDb;
const RATE = 48000;

const real = roomEars(seconds, RATE, below);
const kind = kindOf(real, seconds, RATE);
const energy = (x: ArrayLike<number>) => energyToCome(x)[0];
const scaled = (x: ArrayLike<number>, g: number) => Float32Array.from(x as ArrayLike<number>, (v) => v * g);
/** A made-up answer brought to the room's level by one gain on both ears, so that it does not miss point e for its level alone. */
const levelled = (ears: RoomEars): RoomEars => {
  const g = Math.pow(10, (-below - roomTailOverDryDb(ears, seconds, RATE)) / 20);
  return { left: scaled(ears.left, g), right: scaled(ears.right, g) };
};
const missed = (ears: RoomEars) => missedPoints(kindOf(ears, seconds, RATE), below, tolerance);
const sha = (ears: RoomEars) => createHash("sha256").update(Buffer.from(ears.left.buffer, ears.left.byteOffset, ears.left.byteLength)).update(Buffer.from(ears.right.buffer, ears.right.byteOffset, ears.right.byteLength)).digest("hex");

describe("the room's kind: the function's answer to one sample at 48,000 samples a second (M36, 3a to 3e)", () => {
  it("reads the level and its tolerance from the config: mix.roomTailBelowDryDb and mix.roomTailToleranceDb", () => {
    expect(below).toBe(18.0);
    expect(tolerance).toBe(0.5);
    expect(seconds).toBeGreaterThan(0);
  });
  it("meets all five points, and says what each reads", () => {
    console.log(`The room's kind, MEASURED ${kindLine(kind)}`);
    expect(missedPoints(kind, below, tolerance)).toEqual([]);
  });
  it("a: starts at once: the first sample within 30 dB of the ear's own peak lies within 12 ms of the dry sample", () => {
    for (const ear of [kind.left, kind.right]) expect(ear.startSeconds).toBeLessThanOrEqual(KIND.startMaxSeconds);
  });
  it("b: is dense as noise: at least 0.7 in every window of 20 ms, the median at least 0.9, in each ear", () => {
    for (const ear of [kind.left, kind.right]) {
      expect(ear.windows).toBeGreaterThan(10);
      expect(ear.densityLowest).toBeGreaterThanOrEqual(KIND.densityMin);
      expect(ear.densityMedian).toBeGreaterThanOrEqual(KIND.densityMedianMin);
    }
  });
  it("c: has two unlike ears: their correlation between -0.2 and 0.2, their energies within 0.5 dB", () => {
    expect(Math.abs(kind.correlation)).toBeLessThanOrEqual(KIND.correlationMax);
    expect(Math.abs(kind.earsEnergyDb)).toBeLessThanOrEqual(KIND.earsEnergyMaxDb);
    // The function brings the two ears to the same energy itself.
    expect(Math.abs(kind.earsEnergyDb)).toBeLessThan(0.001);
  });
  it("d: the highs die first: the fall of 60 dB by octave band lies in the corrected ranges, in each ear", () => {
    for (const ear of [kind.left, kind.right])
      for (const [hz, [low, high]] of Object.entries(KIND.fall)) {
        expect(ear.fall[Number(hz)], `${hz} Hz`).toBeGreaterThanOrEqual(low);
        expect(ear.fall[Number(hz)], `${hz} Hz`).toBeLessThanOrEqual(high);
      }
    // And they do die first: each band read falls no slower than the one under it, within the spread of one stretch of noise.
    for (const ear of [kind.left, kind.right]) expect(ear.fall[8000]).toBeLessThan(ear.fall[1000]);
  });
  it("e: stands mix.roomTailBelowDryDb under the dry click by the click measure, set by its own gain", () => {
    expect(Math.abs(kind.tailOverDryDb + below)).toBeLessThanOrEqual(tolerance);
    // Its own gain sets it, so it is the number itself and not only inside the tolerance.
    expect(kind.tailOverDryDb).toBeCloseTo(-below, 3);
    // Another level asked for is another level given: nothing else sets it.
    expect(roomTailOverDryDb(roomEarsOf(ROOM_SHAPE, seconds, RATE, 24), seconds, RATE)).toBeCloseTo(-24, 3);
  });
  it("d, for knowing only: the same falls read through a band with upright walls beside the Butterworth band's", () => {
    // Not held. A band cut out of the spectrum with upright walls rings in time and smears the fall.
    const upright = (x: ArrayLike<number>, hz: number): Float64Array => {
      let n = 1;
      while (n < x.length) n <<= 1;
      const re = new Float64Array(n);
      const im = new Float64Array(n);
      re.set(x as ArrayLike<number>);
      const fft = (back: boolean) => {
        for (let i = 1, j = 0; i < n; i++) {
          let bit = n >> 1;
          for (; j & bit; bit >>= 1) j ^= bit;
          j ^= bit;
          if (i < j) [re[i], re[j], im[i], im[j]] = [re[j], re[i], im[j], im[i]];
        }
        for (let size = 2; size <= n; size <<= 1) {
          const a = ((back ? 2 : -2) * Math.PI) / size;
          for (let s = 0; s < n; s += size)
            for (let k = 0; k < size / 2; k++) {
              const [c, d] = [Math.cos(a * k), Math.sin(a * k)];
              const [p, q] = [s + k, s + k + size / 2];
              const [tr, ti] = [re[q] * c - im[q] * d, re[q] * d + im[q] * c];
              re[q] = re[p] - tr;
              im[q] = im[p] - ti;
              re[p] += tr;
              im[p] += ti;
            }
        }
      };
      fft(false);
      for (let k = 0; k < n; k++) {
        const f = (Math.min(k, n - k) * RATE) / n;
        if (f < hz / Math.SQRT2 || f > hz * Math.SQRT2) re[k] = im[k] = 0;
      }
      fft(true);
      return re.subarray(0, x.length).map((v) => v / n);
    };
    const line = (name: string, ear: Float32Array) => `${name}: ${KIND.bandsHz.map((hz) => `${hz} Hz ${(fallOf60(octaveBand(ear, hz, RATE), RATE) / seconds).toFixed(3)} / ${(fallOf60(upright(ear, hz), RATE) / seconds).toFixed(3)}`).join(", ")}`;
    console.log(`The fall of 60 dB over the room's seconds, MEASURED, Butterworth band / upright band (for knowing only). ${line("left", real.left)}. ${line("right", real.right)}.`);
  });
});

describe("a check of each check: a made-up answer that breaks one point misses that point and no other", () => {
  it("a: the real answer 20 ms late misses a alone", () => {
    const late = (ear: Float32Array) => {
      const out = new Float32Array(ear.length + 960);
      out.set(ear, 960);
      return out;
    };
    expect(missed({ left: late(real.left), right: late(real.right) })).toEqual(["a"]);
    // 11 ms late is still inside.
    const near = (ear: Float32Array) => {
      const out = new Float32Array(ear.length + 528);
      out.set(ear, 528);
      return out;
    };
    expect(missed({ left: near(real.left), right: near(real.right) })).toEqual([]);
  });
  it("b: the real answer with three samples of every four struck out, in runs, misses b alone", () => {
    // 1 ms kept of every 4 ms: the fall, the start, the ears and (by one gain) the level stay; the echo is thin.
    const thin = (ear: Float32Array) => ear.map((v, i) => (i % 192 < 48 ? v : 0));
    const made = levelled({ left: thin(real.left), right: thin(real.right) });
    const k = kindOf(made, seconds, RATE);
    expect(k.left.densityLowest).toBeLessThan(KIND.densityMin);
    expect(missedPoints(k, below, tolerance)).toEqual(["b"]);
  });
  it("c: one signal in both ears misses c alone; so do two unlike ears 1 dB apart", () => {
    expect(missed(levelled({ left: real.left.slice(), right: real.left.slice() }))).toEqual(["c"]);
    const apart = levelled({ left: scaled(real.left, Math.pow(10, 0.5 / 20)), right: scaled(real.right, Math.pow(10, -0.5 / 20)) });
    expect(Math.abs(kindOf(apart, seconds, RATE).correlation)).toBeLessThan(KIND.correlationMax);
    expect(missed(apart)).toEqual(["c"]);
  });
  it("d: every band dying at one speed misses d alone; so do highs that die far too fast", () => {
    const oneSpeed = roomEarsOf({ ...ROOM_SHAPE, speeds: ROOM_SHAPE.speeds.map(() => 1) }, seconds, RATE, below);
    expect(missed(oneSpeed)).toEqual(["d"]);
    // WHY NOT M36's first, withdrawn speeds (1.15, 1.10, 1.0, 1.0, 0.90, 0.75, 0.55, 0.40) as the made-up answer:
    // in the manager's trial they missed the corrected d; in this function they do not. MEASURED: its
    // 8 kHz band then reads 0.673 of the room's seconds, inside 0.65 to 0.90. The function's bands are
    // cut with gentle (second-order) edges and lie over one another, so late in its fall a fast band is
    // held up by the slower band under it. The check needs an answer that misses d here, so it makes its own.
    const withdrawn = kindOf(roomEarsOf({ ...ROOM_SHAPE, speeds: [1.15, 1.1, 1.0, 1.0, 0.9, 0.75, 0.55, 0.4] }, seconds, RATE, below), seconds, RATE);
    console.log(`M36's withdrawn speeds in this function, MEASURED (for knowing only): 8 kHz ${withdrawn.left.fall[8000].toFixed(3)} / ${withdrawn.right.fall[8000].toFixed(3)}, 4 kHz ${withdrawn.left.fall[4000].toFixed(3)} / ${withdrawn.right.fall[4000].toFixed(3)} of the room's seconds; points missed: ${missedPoints(withdrawn, below, tolerance).join(", ") || "none"}.`);
    const tooFast = roomEarsOf({ ...ROOM_SHAPE, speeds: [1.3, 1.2, 1.08, 1.0, 0.93, 0.5, 0.3, 0.2] }, seconds, RATE, below);
    expect(missed(tooFast)).toEqual(["d"]);
  });
  it("e: the real answer 1 dB down, or 1 dB up, misses e alone; 0.4 dB off is inside", () => {
    for (const db of [-1, 1]) expect(missed({ left: scaled(real.left, Math.pow(10, db / 20)), right: scaled(real.right, Math.pow(10, db / 20)) }), `${db} dB`).toEqual(["e"]);
    expect(missed({ left: scaled(real.left, Math.pow(10, 0.4 / 20)), right: scaled(real.right, Math.pow(10, 0.4 / 20)) })).toEqual([]);
  });
});

describe("the room is one pure function", () => {
  it("gives the same samples every time, and the samples pinned here on every machine", () => {
    expect(sha(roomEars(seconds, RATE, below))).toBe(sha(real));
    expect(sha(roomEarsOf(ROOM_SHAPE, seconds, RATE, below))).toBe(sha(real));
    // The caller gets its own copy: writing into one answer does not reach the next.
    const mine = roomEars(seconds, RATE, below);
    mine.left.fill(0);
    expect(sha(roomEars(seconds, RATE, below))).toBe(sha(real));
    // Pinned for mix.roomReverbSeconds 0.5 and mix.roomTailBelowDryDb 18 (the config's numbers on 2 December 2026).
    if (seconds === 0.5 && below === 18) {
      expect(sha(real)).toBe("54e0175979452061bc8a9bb3697f09770b54d7a0a4c239aedac4d28014859b4a");
      expect(sha(roomEars(seconds, 44100, below))).toBe("9826661192e1e9543b1b2fc1c4e019acc40f46493b427563338790c40807f21a");
    }
  });
  it("is two ears of twice the room's seconds at the rate asked for", () => {
    for (const rate of [48000, 44100]) {
      const ears = roomEars(seconds, rate, below);
      expect(ears.left.length).toBe(Math.round(2 * seconds * rate));
      expect(ears.right.length).toBe(ears.left.length);
    }
    // What the cut at the end takes away lies more than 80 dB under the whole.
    const cut = energyToCome(real.left)[real.left.length - 480] / energy(real.left);
    expect(10 * Math.log10(cut)).toBeLessThan(-80);
    // A room of no length is silent.
    expect(energy(roomEars(0, RATE, below).left)).toBe(0);
  });
  it("says what the five points read at 44,100 samples a second, where e is held too", () => {
    const k = kindOf(roomEars(seconds, 44100, below), seconds, 44100);
    console.log(`The room's kind, MEASURED ${kindLine(k)} Points missed at this rate: ${missedPoints(k, below, tolerance).join(", ") || "none"}.`);
    // The gain is set by the click measure at the rate asked for, so e holds at every rate. a to d are M36's at 48,000 only.
    expect(k.tailOverDryDb).toBeCloseTo(-below, 3);
  });
  it("uses no browser, no clock, no random number and no import, and only exact maths on the way to a sample", () => {
    const text = readFileSync("src/sound/room.ts", "utf8");
    const code = text.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code).not.toMatch(/Math\.random|Date\b|performance\b|\bimport\b|\brequire\b|window\b|AudioContext/);
    // Adding, multiplying, dividing, the square root and whole-number steps round the same way on every machine.
    // Math.log10 is used once, to say the click measure in decibels: it is on the way to no sample.
    const used = new Set([...code.matchAll(/Math\.(\w+)/g)].map((m) => m[1]));
    expect([...used].sort()).toEqual(["SQRT2", "abs", "imul", "log10", "max", "min", "round", "sqrt"]);
    expect([...code.matchAll(/Math\.log10/g)].length).toBe(1);
  });
});

describe("the click measure, one definition for both players", () => {
  it("is the mixer's click: 1000 Hz for 5 ms at -6 dB, 240 samples at 48,000, from its first sample with no fade", () => {
    expect(ROOM_CLICK).toEqual({ hz: 1000, seconds: 0.005, db: -6 });
    const click = roomClick(RATE);
    expect(click.length).toBe(240);
    for (const i of [0, 1, 12, 100, 239]) expect(click[i]).toBeCloseTo(Math.pow(10, -6 / 20) * Math.sin((2 * Math.PI * 1000 * i) / RATE), 12);
  });
  it("is 10 log10 of the answer's energy in both ears together over the click's own energy, with no send", () => {
    // By hand, the long way: the click in 120,000 samples, folded with each ear by the plain sum.
    const x = new Float64Array(Math.round((seconds * 3 + 1) * RATE));
    x.set(roomClick(RATE));
    let wet = 0;
    for (const ear of [real.left, real.right]) {
      const y = new Float64Array(x.length);
      for (let i = 0; i < 240; i++) for (let k = 0; k < ear.length && i + k < y.length; k++) y[i + k] += x[i] * ear[k];
      wet += energy(y);
    }
    expect(roomTailOverDryDb(real, seconds, RATE)).toBeCloseTo(10 * Math.log10(wet / energy(x)), 9);
    // One sample of 1 in each ear gives the click back in each: both ears together are twice the click, +3.01 dB.
    const through = { left: Float32Array.from([1]), right: Float32Array.from([1]) };
    expect(roomTailOverDryDb(through, seconds, RATE)).toBeCloseTo(10 * Math.log10(2), 9);
    // An ear that is silent adds nothing.
    expect(roomTailOverDryDb({ left: Float32Array.from([1]), right: Float32Array.from([0]) }, seconds, RATE)).toBeCloseTo(0, 9);
  });
});

describe("folding a sound with the room (roomFold, for the mixer)", () => {
  it("gives the plain sum, sample for sample, cut at the feed's own length", () => {
    // A feed longer than one block (83,073 samples for this room), with clicks either side of the block's edge.
    const feed = new Float32Array(200_000);
    const click = roomClick(RATE);
    for (const at of [0, 40_000, 83_000, 83_073, 150_000, 199_900]) for (let i = 0; i < click.length && at + i < feed.length; i++) feed[at + i] += click[i];
    const folded = roomFold(feed, real);
    expect(folded.left.length).toBe(feed.length);
    expect(folded.right.length).toBe(feed.length);
    let widest = 0;
    let top = 0;
    for (const [ear, got] of [[real.left, folded.left], [real.right, folded.right]] as const) {
      const plain = new Float64Array(feed.length);
      for (let i = 0; i < feed.length; i++) {
        if (feed[i] === 0) continue;
        for (let k = 0; k < ear.length && i + k < plain.length; k++) plain[i + k] += feed[i] * ear[k];
      }
      for (let i = 0; i < plain.length; i++) {
        widest = Math.max(widest, Math.abs(plain[i] - got[i]));
        top = Math.max(top, Math.abs(plain[i]));
      }
    }
    console.log(`roomFold against the plain sum, MEASURED: the widest difference ${widest.toExponential(2)} where the largest sample is ${top.toExponential(2)}.`);
    expect(widest).toBeLessThan(top * 1e-6);
  });
  it("gives silence for silence, and the ears themselves for one sample of 1", () => {
    expect(energy(roomFold(new Float32Array(1000), real).left)).toBe(0);
    const one = new Float32Array(real.left.length);
    one[0] = 1;
    const back = roomFold(one, real);
    let widest = 0;
    for (let i = 0; i < one.length; i++) widest = Math.max(widest, Math.abs(back.left[i] - real.left[i]), Math.abs(back.right[i] - real.right[i]));
    expect(widest).toBeLessThan(1e-7);
  });
});
