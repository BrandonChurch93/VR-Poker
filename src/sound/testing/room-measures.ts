// THE MEASURES OF THE ROOM'S KIND (the manager's call M36, points 3a to 3e; kit/addenda/010,
// sections 3.1 to 3.5). Each is a small pure function with its definition in words above it. They are
// taken on the room's answer to one sample (src/sound/room.ts, `roomEars`); M36 holds them at
// 48,000 samples a second. Nobody in the build can hear: these are numbers read off samples, never
// a word on how the room sounds. Never part of the site.
import { roomTailOverDryDb } from "../room";

type Samples = ArrayLike<number>;
export interface Ears {
  left: Samples;
  right: Samples;
}

/** The numbers of addendum 010, section 3. Point e's two are the config's (mix.roomTailBelowDryDb, mix.roomTailToleranceDb) and come in from the caller. */
export const KIND = {
  /** 3.1: "The first sample within 30 dB of the answer's own peak lies within 12 ms of the dry sample." */
  startWithinDb: 30,
  startMaxSeconds: 0.012,
  /** 3.2: "windows of 20 ms, one every 10 ms, from 20 ms after the start of 3.1 to the point where 40 dB of the energy still to come is gone". */
  windowSeconds: 0.02,
  hopSeconds: 0.01,
  afterStartSeconds: 0.02,
  energyGoneDb: 40,
  /** The share of a bell-shaped noise's samples that lie beyond one standard deviation. */
  noiseShare: 0.3173,
  /** 3.2: "At least 0.7 in every window. The median at least 0.9." */
  densityMin: 0.7,
  densityMedianMin: 0.9,
  /** 3.3: "Their correlation over the whole answer lies between -0.2 and 0.2. Their energies lie within 0.5 dB of each other." */
  correlationMax: 0.2,
  earsEnergyMaxDb: 0.5,
  /** 3.4: the fall of 60 dB by octave band, as a share of mix.roomReverbSeconds. 2 kHz has no range. */
  fall: { 250: [0.9, 1.4], 500: [0.9, 1.25], 1000: [0.9, 1.1], 4000: [0.75, 0.95], 8000: [0.65, 0.9] } as Record<number, [number, number]>,
  /** The bands that are read; 2000 is printed and not held. */
  bandsHz: [250, 500, 1000, 2000, 4000, 8000],
} as const;

/**
 * 3.1, THE START. The index of the first sample whose size is within `withinDb` decibels of the
 * ear's own largest sample, over the rate: seconds after the dry sample, which is index 0.
 */
export const startSeconds = (ear: Samples, rate: number, withinDb: number = KIND.startWithinDb): number => {
  let peak = 0;
  for (let i = 0; i < ear.length; i++) peak = Math.max(peak, Math.abs(ear[i]));
  if (peak === 0) return Infinity;
  const floor = peak * Math.pow(10, -withinDb / 20);
  for (let i = 0; i < ear.length; i++) if (Math.abs(ear[i]) >= floor) return i / rate;
  return Infinity;
};

/**
 * THE ENERGY STILL TO COME at each sample: the sum of the squares of that sample and of every
 * sample after it. Entry 0 is the whole energy.
 */
export const energyToCome = (x: Samples): Float64Array => {
  const left = new Float64Array(x.length + 1);
  for (let i = x.length - 1; i >= 0; i--) left[i] = left[i + 1] + x[i] * x[i];
  return left;
};

/** The first index at which the energy still to come is `db` decibels or more under the whole energy. */
export const goneIndex = (x: Samples, db: number): number => {
  const left = energyToCome(x);
  const floor = left[0] * Math.pow(10, -db / 10);
  for (let i = 0; i < left.length; i++) if (left[i] <= floor) return i;
  return x.length;
};

/**
 * 3.2, THE DENSITY of one ear. Windows of 20 ms, one every 10 ms; the first starts at `from`, the
 * last ends at or before `to` (both in samples). In each window: the share of its samples that lie
 * further than one standard deviation of that window from the window's mean, divided by 0.3173,
 * the share that noise gives. A fully mixed room reads about 1; a few separate echoes read low.
 */
export const densities = (ear: Samples, rate: number, from: number, to: number): number[] => {
  const size = Math.round(KIND.windowSeconds * rate);
  const hop = Math.round(KIND.hopSeconds * rate);
  const out: number[] = [];
  for (let at = from; at + size <= Math.min(to, ear.length); at += hop) {
    let mean = 0;
    for (let i = at; i < at + size; i++) mean += ear[i];
    mean /= size;
    let spread = 0;
    for (let i = at; i < at + size; i++) spread += (ear[i] - mean) * (ear[i] - mean);
    const deviation = Math.sqrt(spread / size);
    let beyond = 0;
    for (let i = at; i < at + size; i++) if (Math.abs(ear[i] - mean) > deviation) beyond++;
    out.push(beyond / size / KIND.noiseShare);
  }
  return out;
};

export const medianOf = (values: readonly number[]): number => {
  if (!values.length) return NaN;
  const s = [...values].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/**
 * 3.3, THE TWO EARS' CORRELATION over the whole answer: each ear less its own mean, the sum of
 * left times right over the square root of (the sum of left squared times the sum of right squared).
 * 1: the same signal in both ears. 0: nothing in common.
 */
export const earsCorrelation = (ears: Ears): number => {
  const n = Math.min(ears.left.length, ears.right.length);
  let ml = 0;
  let mr = 0;
  for (let i = 0; i < n; i++) {
    ml += ears.left[i];
    mr += ears.right[i];
  }
  ml /= n;
  mr /= n;
  let lr = 0;
  let ll = 0;
  let rr = 0;
  for (let i = 0; i < n; i++) {
    const l = ears.left[i] - ml;
    const r = ears.right[i] - mr;
    lr += l * r;
    ll += l * l;
    rr += r * r;
  }
  return lr / Math.sqrt(ll * rr);
};

/** 3.3, THE TWO EARS' ENERGIES: 10 * log10 of the left ear's energy over the right ear's. 0: the same. */
export const earsEnergyDb = (ears: Ears): number => 10 * Math.log10(energyToCome(ears.left)[0] / energyToCome(ears.right)[0]);

/**
 * AN OCTAVE BAND of a signal: what lies between the band's centre over the square root of two and
 * its centre times it (addendum 010, 3.4). M36 names the edges and not the filter. This one is a
 * Butterworth filter of the fourth order at each edge (two second-order steps each, 3 dB down at
 * the edge), run forwards. An edge at or over 0.45 of the rate is left open. A filter with upright
 * walls would ring for long and smear a band's own fall into the reading.
 */
export const octaveBand = (x: Samples, centreHz: number, rate: number): Float64Array => {
  let y = Float64Array.from(x as ArrayLike<number>);
  const step = (kind: "high" | "low", hz: number, q: number) => {
    const w = (2 * Math.PI * hz) / rate;
    const c = Math.cos(w);
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const edge = kind === "high" ? (1 + c) / 2 : (1 - c) / 2;
    const [b0, b1, b2, a1, a2] = [edge / a0, ((kind === "high" ? -2 : 2) * edge) / a0, edge / a0, (-2 * c) / a0, (1 - alpha) / a0];
    const out = new Float64Array(y.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const v = b0 * y[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = y[i];
      y2 = y1;
      y1 = v;
      out[i] = v;
    }
    y = out;
  };
  // The two steps of a fourth-order Butterworth filter.
  const qs = [0.5411961001461969, 1.3065629648763766];
  for (const q of qs) step("high", centreHz / Math.SQRT2, q);
  if (centreHz * Math.SQRT2 < 0.45 * rate) for (const q of qs) step("low", centreHz * Math.SQRT2, q);
  return y;
};

/**
 * 3.4, THE FALL OF 60 dB: twice the time from the point where the energy still to come is 5 dB
 * under the whole to the point where it is 35 dB under it, in seconds.
 */
export const fallOf60 = (x: Samples, rate: number): number => (2 * (goneIndex(x, 35) - goneIndex(x, 5))) / rate;

export interface EarKind {
  /** 3.1: seconds from the dry sample to the start. */
  startSeconds: number;
  /** 3.2: the lowest window, the median, how many windows. */
  densityLowest: number;
  densityMedian: number;
  windows: number;
  /** 3.4: the fall of 60 dB of each band over the room's seconds, by the band's centre in Hz. */
  fall: Record<number, number>;
}
export interface RoomKind {
  rate: number;
  seconds: number;
  left: EarKind;
  right: EarKind;
  /** 3.3 */
  correlation: number;
  earsEnergyDb: number;
  /** 3.5: the click measure, in dB (the tail over the dry click; 18 under reads -18). */
  tailOverDryDb: number;
}

/** Every measure of 3.1 to 3.5 read off one answer. `seconds` is mix.roomReverbSeconds. */
export const kindOf = (ears: Ears, seconds: number, rate: number): RoomKind => {
  // 3.2: the windows end where 40 dB of the energy still to come is gone, in the later of the two ears.
  const to = Math.max(goneIndex(ears.left, KIND.energyGoneDb), goneIndex(ears.right, KIND.energyGoneDb));
  const one = (ear: Samples): EarKind => {
    const start = startSeconds(ear, rate);
    const d = Number.isFinite(start) ? densities(ear, rate, Math.round((start + KIND.afterStartSeconds) * rate), to) : [];
    const fall: Record<number, number> = {};
    for (const hz of KIND.bandsHz) fall[hz] = fallOf60(octaveBand(ear, hz, rate), rate) / seconds;
    return { startSeconds: start, densityLowest: d.length ? Math.min(...d) : NaN, densityMedian: medianOf(d), windows: d.length, fall };
  };
  return { rate, seconds, left: one(ears.left), right: one(ears.right), correlation: earsCorrelation(ears), earsEnergyDb: earsEnergyDb(ears), tailOverDryDb: roomTailOverDryDb(ears, seconds, rate) };
};

/**
 * Which of the points a to e an answer misses: the letters, in order. Empty: it meets all five.
 * `belowDryDb` and `toleranceDb` are mix.roomTailBelowDryDb and mix.roomTailToleranceDb.
 */
export const missedPoints = (kind: RoomKind, belowDryDb: number, toleranceDb: number): string[] => {
  const missed: string[] = [];
  const ears = [kind.left, kind.right];
  if (!ears.every((e) => e.startSeconds <= KIND.startMaxSeconds)) missed.push("a");
  if (!ears.every((e) => e.windows > 0 && e.densityLowest >= KIND.densityMin && e.densityMedian >= KIND.densityMedianMin)) missed.push("b");
  if (!(Math.abs(kind.correlation) <= KIND.correlationMax && Math.abs(kind.earsEnergyDb) <= KIND.earsEnergyMaxDb)) missed.push("c");
  if (!ears.every((e) => Object.entries(KIND.fall).every(([hz, [low, high]]) => e.fall[Number(hz)] >= low && e.fall[Number(hz)] <= high))) missed.push("d");
  if (!(Math.abs(kind.tailOverDryDb + belowDryDb) <= toleranceDb)) missed.push("e");
  return missed;
};

/** A kind in one line of plain numbers, for a test's note and for the record. */
export const kindLine = (k: RoomKind): string => {
  const f = (e: EarKind) => KIND.bandsHz.map((hz) => `${hz} Hz ${e.fall[hz].toFixed(3)}`).join(", ");
  const ear = (name: string, e: EarKind) => `${name}: start ${(e.startSeconds * 1000).toFixed(2)} ms; density lowest ${e.densityLowest.toFixed(3)}, median ${e.densityMedian.toFixed(3)} over ${e.windows} windows; fall of 60 dB over the room's seconds: ${f(e)}`;
  return `at ${k.rate} Hz, room ${k.seconds} s. ${ear("left", k.left)}. ${ear("right", k.right)}. Ears: correlation ${k.correlation.toFixed(4)}, energies ${k.earsEnergyDb.toFixed(4)} dB apart. The click's tail over the dry click ${k.tailOverDryDb.toFixed(4)} dB.`;
};

/**
 * How long a tail takes to fall by `db` decibels, in seconds from its first sample that is not
 * silence: the first instant after which the energy still to come is `db` under the whole
 * energy. One measure for both players.
 */
export const fallSeconds = (tail: ArrayLike<number>, rate: number, db = 60): number => {
  let first = -1;
  let whole = 0;
  for (let i = 0; i < tail.length; i++) {
    if (first < 0 && tail[i] !== 0) first = i;
    whole += tail[i] * tail[i];
  }
  if (first < 0 || whole === 0) return 0;
  const floor = whole * Math.pow(10, -db / 10);
  let left = 0;
  for (let i = tail.length - 1; i >= first; i--) {
    left += tail[i] * tail[i];
    if (left > floor) return (i + 1 - first) / rate;
  }
  return 0;
};
