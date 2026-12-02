// THE ONE ROOM OF BOTH PLAYERS (decision B73). kit/12-SOUND.md gives the room one length,
// mix.roomReverbSeconds; this file says what the room IS: four comb filters side by side and two
// all-pass filters after them, as the mixer first built it (tools/lib/mixer.mjs, `reverbOf`). The
// live player plays it as one impulse in the browser's convolver, with the browser's own scaling
// of the impulse switched off; the mixer imports the same function. Nothing here is random and
// nothing reads a clock: the same numbers in give the same impulse.

/** The delays of the four comb filters, in samples at ROOM_RATE. */
export const ROOM_COMBS: readonly number[] = [1687, 1601, 2053, 2251];
/** The delays of the two all-pass filters, in samples at ROOM_RATE. */
export const ROOM_ALLPASS: readonly number[] = [347, 113];
/** The feedback of each all-pass filter. */
export const ROOM_ALLPASS_GAIN = 0.7;
/** The rate the delays are written for. At another rate they are scaled and rounded. */
export const ROOM_RATE = 48000;

/** A delay of the room at another rate: scaled by rate / ROOM_RATE and rounded, never under 1. */
export const roomDelayAt = (samples: number, rate: number): number => Math.max(1, Math.round((samples * rate) / ROOM_RATE));

/**
 * The room's answer to one channel of sound: no dry sound in it, only the tail. Each comb dies away
 * by 60 dB in `seconds`. The sums are kept in 32-bit numbers, as the mixer keeps them.
 */
export const roomOf = (x: Float32Array, seconds: number, rate: number = ROOM_RATE): Float32Array => {
  const out = new Float32Array(x.length);
  if (!(seconds > 0)) return out;
  for (const written of ROOM_COMBS) {
    const d = roomDelayAt(written, rate);
    const g = Math.pow(10, (-3 * d) / (seconds * rate));
    const line = new Float32Array(d);
    let p = 0;
    for (let i = 0; i < x.length; i++) {
      const y = line[p];
      line[p] = x[i] + y * g;
      p = p + 1 === d ? 0 : p + 1;
      out[i] += y / ROOM_COMBS.length;
    }
  }
  for (const written of ROOM_ALLPASS) {
    const d = roomDelayAt(written, rate);
    const line = new Float32Array(d);
    let p = 0;
    for (let i = 0; i < out.length; i++) {
      const delayed = line[p];
      const v = out[i] + delayed * ROOM_ALLPASS_GAIN;
      line[p] = v;
      p = p + 1 === d ? 0 : p + 1;
      out[i] = delayed - v * ROOM_ALLPASS_GAIN;
    }
  }
  return out;
};

/**
 * The room as one impulse: what the room gives back for one sample of 1, over `lengthSeconds`.
 * `seconds` is mix.roomReverbSeconds. Not scaled: the level of the tail is the send's alone.
 */
export const roomImpulse = (seconds: number, rate: number, lengthSeconds: number): Float32Array => {
  const x = new Float32Array(Math.max(1, Math.round(lengthSeconds * rate)));
  x[0] = 1;
  return roomOf(x, seconds, rate);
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
