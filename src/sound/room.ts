// THE ONE ROOM OF BOTH PLAYERS (decision B73; its kind by the manager's call M36, kit/addenda/010).
// kit/12-SOUND.md, section 8: "One room: every dry sound goes through the same short room
// (mix.roomReverbSeconds), so the table, the men and the radio sit in one space."
//
// This file says what the room IS: its answer to one sample of 1, as two arrays, one for each ear.
// The live player hands the two to the browser's convolver (its own scaling switched off); the
// mixer imports the same function through tsx. A sound is sent to the room before it is placed and
// before it falls with distance, and the room gives back its two ears the same wherever the sound is.
//
// HOW IT IS BUILT. Noise in eight octave bands, 125 Hz to 16 kHz. Each band has its own stream of
// numbers for each ear, from the fixed seeds below, and dies away at its own speed: the highs first,
// as in a furnished room (addendum 010, section 2; STATED there, no room was measured). The two ears
// are brought to the same energy, and then ONE gain sets the level: the room's answer to the test
// click stands mix.roomTailBelowDryDb under the dry click (`roomTailOverDryDb`, below). Nothing else
// sets the level.
//
// PURE. No browser, no file, no clock, no Math.random, nothing imported. On the way to a sample
// there is only adding, multiplying, dividing and the square root, which every machine rounds the
// same way: the powers, sines and cosines are worked out here from their series (`expOf`, `sinOf`,
// `cosOf`), never by the machine's own maths library. So the same numbers in give the same samples
// on every machine and in every run; tests/livesound.room.test.ts pins their hash.
//
// Nobody in the build can hear. What this room sounds like is UNKNOWN until Brandon hears it at
// Review stop 2; every number here is a starting number, held by measure (tests/livesound.room.test.ts).

/** The two ears of the room: its answer to one sample of 1, the room's own gain in it. */
export interface RoomEars {
  left: Float32Array;
  right: Float32Array;
}

/** What the room is made of. `ROOM_SHAPE` is the room of the game; a test may try another. */
export interface RoomShape {
  /** The centre of each octave band, in Hz. A band runs from its centre over the square root of two to its centre times it. */
  bandsHz: readonly number[];
  /** For each band: the time it takes to fall 60 dB, as a share of mix.roomReverbSeconds. */
  speeds: readonly number[];
  /** One fixed seed for each ear. */
  seeds: { left: number; right: number };
  /** The length of the answer, as a multiple of mix.roomReverbSeconds. */
  lengthOverSeconds: number;
}

/**
 * The room of the game. The bands and their speeds are the manager's corrected trial (M36, point 5;
 * addendum 010, section 2). The seeds were picked on 2 December 2026 by measure, never by ear:
 * of the 40 pairs (left 1987 + 2k, right 1988 + 2k, k from 0 to 39), all of which met M36's points
 * a to d at 48,000 and at 44,100 samples a second, this is the pair whose answer to the test click
 * is nearest the same in both ears (0.15 dB apart at the wider of the two rates; the widest pair
 * read 3.33 dB). At 2 times the room's seconds the slowest band is 92 dB down, so the cut at the
 * end takes nothing away.
 */
export const ROOM_SHAPE: RoomShape = {
  bandsHz: [125, 250, 500, 1000, 2000, 4000, 8000, 16000],
  speeds: [1.3, 1.2, 1.08, 1.0, 0.93, 0.86, 0.78, 0.65],
  seeds: { left: 2035, right: 2036 },
  lengthOverSeconds: 2,
};

/**
 * THE TEST CLICK the room's level is measured with, one definition for both players (it was the
 * mixer's `CLICK`): a tone of `hz` for `seconds` at `db` decibels of full scale, from its first
 * sample, with no fade and no window. At 48,000 samples a second it is 240 samples.
 */
export const ROOM_CLICK = { hz: 1000, seconds: 0.005, db: -6 } as const;

// ---- the maths, from series: only adding, multiplying and dividing ----
const LN2 = 0.6931471805599453;
const LN10 = 2.302585092994046;
const PI = 3.141592653589793;

/** e to the power x. */
export const expOf = (x: number): number => {
  const k = Math.round(x / LN2);
  const r = x - k * LN2;
  let term = 1;
  let sum = 1;
  for (let n = 1; n <= 22; n++) {
    term = (term * r) / n;
    sum += term;
  }
  for (let i = 0; i < Math.abs(k); i++) sum = k > 0 ? sum * 2 : sum / 2;
  return sum;
};
/** 10 to the power x. */
export const tenTo = (x: number): number => expOf(x * LN10);
/** x brought into -pi to pi by whole turns. */
const turned = (x: number): number => x - 2 * PI * Math.round(x / (2 * PI));
/** The sine of x (x in radians). */
export const sinOf = (x: number): number => {
  const r = turned(x);
  let term = r;
  let sum = r;
  for (let n = 1; n <= 18; n++) {
    term = (-term * r * r) / (2 * n * (2 * n + 1));
    sum += term;
  }
  return sum;
};
/** The cosine of x (x in radians). */
export const cosOf = (x: number): number => {
  const r = turned(x);
  let term = 1;
  let sum = 1;
  for (let n = 1; n <= 18; n++) {
    term = (-term * r * r) / ((2 * n - 1) * 2 * n);
    sum += term;
  }
  return sum;
};

// ---- the seeded numbers ----
/** One whole number scrambled into another (the finishing steps of a common hash): whole-number maths only. */
const scramble = (n: number): number => {
  let h = n >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};
/** A stream of numbers from 0 up to 1 from one seed (mulberry32): whole-number maths only. */
const streamOf = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---- one band of noise ----
interface Filter {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}
/** A second-order filter that passes what lies over `hz` ("high") or under it ("low"), as flat as such a filter can be. */
const filterOf = (kind: "high" | "low", hz: number, rate: number): Filter => {
  const w = (2 * PI * hz) / rate;
  const c = cosOf(w);
  const alpha = sinOf(w) / Math.SQRT2;
  const a0 = 1 + alpha;
  const edge = kind === "high" ? (1 + c) / 2 : (1 - c) / 2;
  return { b0: edge / a0, b1: ((kind === "high" ? -2 : 2) * edge) / a0, b2: edge / a0, a1: (-2 * c) / a0, a2: (1 - alpha) / a0 };
};

/** How far under half the rate a band's edge must lie to be cut there; a band whose lower edge is over it is left out. */
const TOP_OF_RATE = 0.45;
/** How long each band's filters run on noise before the answer's first sample, in seconds, so that the answer starts at once. */
const RUN_IN_SECONDS = 0.1;

/**
 * One ear before any gain: for each band, noise from the band's own stream through the band's two
 * filters, times a level that falls 60 dB in `speed * seconds`; the bands added up. A noise sample
 * is four numbers of the stream added up, less 2, so that it lies around 0 as a bell does.
 */
const earOf = (shape: RoomShape, seed: number, seconds: number, rate: number, length: number): Float64Array => {
  const ear = new Float64Array(length);
  const runIn = Math.round(RUN_IN_SECONDS * rate);
  shape.bandsHz.forEach((centre, band) => {
    const low = centre / Math.SQRT2;
    const high = centre * Math.SQRT2;
    if (low >= TOP_OF_RATE * rate) return;
    const filters = [filterOf("high", low, rate)];
    if (high < TOP_OF_RATE * rate) filters.push(filterOf("low", high, rate));
    const next = streamOf(scramble(seed ^ Math.imul(band + 1, 0x9e3779b1)));
    const state = filters.map(() => [0, 0, 0, 0]);
    // The level falls by the same factor every sample: 60 dB over speed * seconds.
    const step = expOf((-3 * LN10) / (shape.speeds[band] * seconds * rate));
    let level = 1;
    for (let i = -runIn; i < length; i++) {
      let v = next() + next() + next() + next() - 2;
      for (let f = 0; f < filters.length; f++) {
        const q = filters[f];
        const s = state[f];
        const y = q.b0 * v + q.b1 * s[0] + q.b2 * s[1] - q.a1 * s[2] - q.a2 * s[3];
        s[1] = s[0];
        s[0] = v;
        s[3] = s[2];
        s[2] = y;
        v = y;
      }
      if (i < 0) continue;
      ear[i] += v * level;
      level *= step;
    }
  });
  return ear;
};

const energyOf = (x: ArrayLike<number>): number => {
  let e = 0;
  for (let i = 0; i < x.length; i++) e += x[i] * x[i];
  return e;
};

/** The test click as samples at `rate`. */
export const roomClick = (rate: number): Float64Array => {
  const click = new Float64Array(Math.round(ROOM_CLICK.seconds * rate));
  const level = tenTo(ROOM_CLICK.db / 20);
  for (let i = 0; i < click.length; i++) click[i] = level * sinOf((2 * PI * ROOM_CLICK.hz * i) / rate);
  return click;
};

/**
 * The energy of the room's answer to the test click, both ears together, over the energy of the
 * click itself, as a plain ratio. See `roomTailOverDryDb` for the definition in words.
 */
const tailOverDry = (ears: { left: ArrayLike<number>; right: ArrayLike<number> }, seconds: number, rate: number): number => {
  const click = roomClick(rate);
  const span = Math.round((seconds * 3 + 1) * rate);
  let wet = 0;
  for (const ear of [ears.left, ears.right]) {
    const last = Math.min(span, ear.length + click.length - 1);
    for (let n = 0; n < last; n++) {
      let y = 0;
      const from = Math.max(0, n - ear.length + 1);
      const to = Math.min(click.length - 1, n);
      for (let i = from; i <= to; i++) y += click[i] * ear[n - i];
      wet += y * y;
    }
  }
  return wet / energyOf(click);
};

/**
 * THE CLICK MEASURE, one definition for both players (it was `roomTailOverDryDb` of
 * tools/lib/mixer.mjs; M36, point e; addendum 010, section 3.5).
 *   The signal: one channel of round((seconds * 3 + 1) * rate) samples; the test click (ROOM_CLICK)
 *     is its first samples, the rest is silence. The click is taken before it is placed and before
 *     any fall with distance.
 *   The room's answer to it over the same samples: the click folded with each ear, nothing cut at
 *     either end.
 *   dry: the sum of the signal's samples squared. wet: the sum of the left ear's answer squared plus
 *     the sum of the right ear's answer squared.
 *   The number: 10 * log10(wet / dry). Plain energy: no weighting, no gate, no send.
 * `seconds` is mix.roomReverbSeconds.
 */
export const roomTailOverDryDb = (ears: { left: ArrayLike<number>; right: ArrayLike<number> }, seconds: number, rate: number): number =>
  10 * Math.log10(tailOverDry(ears, seconds, rate));

/**
 * The room built from a shape: both ears at the same energy, and one gain that puts the answer to
 * the test click `tailBelowDryDb` under the dry click. For tests that try another shape; the game
 * and the mixer call `roomEars`.
 */
export const roomEarsOf = (shape: RoomShape, seconds: number, rate: number, tailBelowDryDb: number): RoomEars => {
  const length = Math.max(1, Math.round(shape.lengthOverSeconds * seconds * rate));
  if (!(seconds > 0)) return { left: new Float32Array(length), right: new Float32Array(length) };
  const left = earOf(shape, shape.seeds.left, seconds, rate, length);
  const right = earOf(shape, shape.seeds.right, seconds, rate, length);
  // The two ears at the same energy: the right one is brought to the left one's.
  const balance = Math.sqrt(energyOf(left) / energyOf(right));
  for (let i = 0; i < length; i++) right[i] *= balance;
  // The one gain: the click's tail over the dry click is brought to -tailBelowDryDb.
  const gain = Math.sqrt(tenTo(-tailBelowDryDb / 10) / tailOverDry({ left, right }, seconds, rate));
  const out = { left: new Float32Array(length), right: new Float32Array(length) };
  for (let i = 0; i < length; i++) {
    out.left[i] = left[i] * gain;
    out.right[i] = right[i] * gain;
  }
  return out;
};

const kept = new Map<string, RoomEars>();
/**
 * THE ROOM: its answer to one sample of 1, at `rate` samples a second, for a room of `seconds`
 * (mix.roomReverbSeconds), standing `tailBelowDryDb` (mix.roomTailBelowDryDb) under the dry click by
 * the click measure. Two arrays of round(2 * seconds * rate) samples, one for each ear. The same
 * numbers in give the same samples, on every machine and in every run. An answer is worked out once
 * and kept; the caller gets its own copy.
 */
export const roomEars = (seconds: number, rate: number, tailBelowDryDb: number): RoomEars => {
  const key = `${seconds}|${rate}|${tailBelowDryDb}`;
  let ears = kept.get(key);
  if (!ears) {
    ears = roomEarsOf(ROOM_SHAPE, seconds, rate, tailBelowDryDb);
    kept.set(key, ears);
  }
  return { left: ears.left.slice(), right: ears.right.slice() };
};

// ---- folding a sound with the room, for a player that has no convolver of its own (the mixer) ----
/** The fast Fourier transform of `re` and `im` in place (their length a power of two); `back` undoes it. */
const transform = (re: Float64Array, im: Float64Array, back: boolean): void => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const r = re[i];
      re[i] = re[j];
      re[j] = r;
      const m = im[i];
      im[i] = im[j];
      im[j] = m;
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const angle = ((back ? 2 : -2) * PI) / size;
    const stepRe = cosOf(angle);
    const stepIm = sinOf(angle);
    for (let start = 0; start < n; start += size) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < half; k++) {
        const a = start + k;
        const b = a + half;
        const tRe = re[b] * wRe - im[b] * wIm;
        const tIm = re[b] * wIm + im[b] * wRe;
        re[b] = re[a] - tRe;
        im[b] = im[a] - tIm;
        re[a] += tRe;
        im[a] += tIm;
        const nextRe = wRe * stepRe - wIm * stepIm;
        wIm = wRe * stepIm + wIm * stepRe;
        wRe = nextRe;
      }
    }
  }
  if (back) for (let i = 0; i < n; i++) {
    re[i] /= n;
    im[i] /= n;
  }
};

/**
 * A sound folded with the room: what each ear gets back for the one channel `feed` (the sound as it
 * is sent to the room: before its place, before its fall with distance). Each ear has the feed's own
 * length: the tail past the feed's end is cut. Done in blocks, so a whole night can be handed in;
 * a block of silence costs nothing. It gives the same as the plain sum, sample for sample, to the
 * last places of a 32-bit number (tests/livesound.room.test.ts).
 */
export const roomFold = (feed: ArrayLike<number>, ears: RoomEars): RoomEars => {
  const out = { left: new Float32Array(feed.length), right: new Float32Array(feed.length) };
  const taps = ears.left.length;
  if (!feed.length || !taps) return out;
  let size = 2;
  while (size < 2 * taps) size <<= 1;
  const block = size - taps + 1;
  const answer = [ears.left, ears.right].map((ear) => {
    const re = new Float64Array(size);
    const im = new Float64Array(size);
    re.set(ear);
    transform(re, im, false);
    return { re, im };
  });
  const sum = [new Float64Array(feed.length), new Float64Array(feed.length)];
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  const yRe = new Float64Array(size);
  const yIm = new Float64Array(size);
  for (let at = 0; at < feed.length; at += block) {
    const count = Math.min(block, feed.length - at);
    re.fill(0);
    im.fill(0);
    let silent = true;
    for (let i = 0; i < count; i++) {
      re[i] = feed[at + i];
      if (re[i] !== 0) silent = false;
    }
    if (silent) continue;
    transform(re, im, false);
    for (let ear = 0; ear < 2; ear++) {
      const h = answer[ear];
      for (let i = 0; i < size; i++) {
        yRe[i] = re[i] * h.re[i] - im[i] * h.im[i];
        yIm[i] = re[i] * h.im[i] + im[i] * h.re[i];
      }
      transform(yRe, yIm, true);
      const into = sum[ear];
      const last = Math.min(size, feed.length - at);
      for (let i = 0; i < last; i++) into[at + i] += yRe[i];
    }
  }
  out.left.set(sum[0]);
  out.right.set(sum[1]);
  return out;
};
