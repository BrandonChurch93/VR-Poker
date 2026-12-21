// THE LIMITER in front of the guard's fixed curve (the manager's call M41, point 4).
// "When the guard works it does not bend the wave": over mix.truePeakMaxDb the whole sum is turned
// down by ONE gain for both ears, in time, and comes back smoothly. The fixed curve of player.ts
// stays behind it, unchanged, as the last stop.
//
// How it works, sample by sample:
//   1. the gain this sample needs: threshold / (the larger of the two ears), or 1 under the threshold
//   2. the release: that gain may fall at once, and rises back towards 1 with a time constant of
//      `releaseSeconds`; it aims a little over 1 (`landOver`) and stops AT 1, so it gets there
//   3. the lowest of step 2 over the look-ahead (`lookSeconds`) and the sample itself
//   4. the mean of step 3 over half the look-ahead, and the mean of that over the other half: the
//      gain moves down in an S, with no corner, and is down in full when the sample arrives
//   5. the sample of `lookSeconds` ago leaves, times that gain
// So a sample over the threshold leaves AT the threshold (held by sample), and wherever the gain is
// exactly 1 a sample leaves bit for bit as it came, `delay` frames later.
// Nothing here is random and nothing reads a clock: the same samples in give the same samples out.
//
// `limiterCore` REFERS TO NOTHING OUTSIDE ITSELF. Its own text is what the browser's sound thread
// runs (`limiterSource`), so the page, the tests in node and the measures all run one function.

export interface LimiterCore {
  /** How many frames later a sample leaves: the look-ahead, in whole frames. */
  readonly delay: number;
  /**
   * Runs `count` frames. `outGain`, if given, gets the gain each leaving frame was given.
   * `inRight` may be `inLeft` (one channel for both ears).
   */
  run(inLeft: ArrayLike<number>, inRight: ArrayLike<number>, outLeft: Float32Array, outRight: Float32Array, count: number, outGain?: Float32Array | Float64Array): void;
  /** How it has worked so far: the frames that left with a gain under 1, and the lowest gain given. */
  counts(): { frames: number; turnedFrames: number; lowestGain: number };
}

/**
 * The limiter's arithmetic. `threshold` is a plain level (1 is full scale). Self-contained on
 * purpose: see the top of this file. Plain loops and typed arrays only.
 */
export function limiterCore(rate: number, threshold: number, lookSeconds: number, releaseSeconds: number, landOver: number): LimiterCore {
  const look = Math.max(2, Math.round(lookSeconds * rate));
  // Two means, one after the other: together they reach back `look - 1` frames, inside the lowest-of window.
  const lenA = Math.floor(look / 2) + 1;
  const lenB = look + 1 - lenA;
  const rise = 1 - Math.exp(-1 / Math.max(1, releaseSeconds * rate));
  const aim = 1 + landOver;
  // The largest level a float sample can have that is not over the threshold.
  let top32 = Math.fround(threshold);
  while (top32 > threshold) top32 = Math.fround(top32 * (1 - 1e-7));

  // The delayed samples and the gain each of them needs.
  const heldLeft = new Float32Array(look);
  const heldRight = new Float32Array(look);
  const heldNeed = new Float64Array(look).fill(1);
  let at = 0;
  // Step 2.
  let released = 1;
  // Step 3: the lowest of the last look + 1 values, by a line of candidates (value, frame), lowest first.
  const size = look + 2;
  const lineValue = new Float64Array(size);
  const lineFrame = new Float64Array(size);
  let head = 0;
  let count = 0;
  // Step 4: two running means. `under` counts the values under 1 in each, so a mean of ones is exactly 1.
  const ringA = new Float64Array(lenA).fill(1);
  const ringB = new Float64Array(lenB).fill(1);
  let atA = 0;
  let atB = 0;
  let sumA = lenA;
  let sumB = lenB;
  let underA = 0;
  let underB = 0;
  let frame = 0;
  let turnedFrames = 0;
  let lowestGain = 1;

  const run = (inLeft: ArrayLike<number>, inRight: ArrayLike<number>, outLeft: Float32Array, outRight: Float32Array, n: number, outGain?: Float32Array | Float64Array): void => {
    for (let i = 0; i < n; i++) {
      const l = inLeft[i];
      const r = inRight[i];
      const la = l < 0 ? -l : l;
      const ra = r < 0 ? -r : r;
      const top = la > ra ? la : ra;
      // 1. What this sample needs.
      const need = top > threshold ? threshold / top : 1;
      // 2. Down at once, back up slowly, and never past 1.
      let up = released + (aim - released) * rise;
      if (up > 1) up = 1;
      released = need < up ? need : up;
      // 3. The lowest of the last look + 1.
      while (count > 0 && lineValue[(head + count - 1) % size] >= released) count--;
      const tail = (head + count) % size;
      lineValue[tail] = released;
      lineFrame[tail] = frame;
      count++;
      if (lineFrame[head] < frame - look) {
        head = (head + 1) % size;
        count--;
      }
      const lowest = lineValue[head];
      // 4. The two means.
      const outA = ringA[atA];
      if (outA < 1) underA--;
      if (lowest < 1) underA++;
      sumA += lowest - outA;
      ringA[atA] = lowest;
      atA = atA + 1 === lenA ? 0 : atA + 1;
      let meanA = 1;
      if (underA === 0) sumA = lenA;
      else {
        // The running sum is made afresh once a turn of the ring, so rounding never builds up.
        if (atA === 0) {
          sumA = 0;
          for (let k = 0; k < lenA; k++) sumA += ringA[k];
        }
        meanA = sumA / lenA;
        if (meanA > 1) meanA = 1;
      }
      const outB = ringB[atB];
      if (outB < 1) underB--;
      if (meanA < 1) underB++;
      sumB += meanA - outB;
      ringB[atB] = meanA;
      atB = atB + 1 === lenB ? 0 : atB + 1;
      let gain = 1;
      if (underB === 0) sumB = lenB;
      else {
        if (atB === 0) {
          sumB = 0;
          for (let k = 0; k < lenB; k++) sumB += ringB[k];
        }
        gain = sumB / lenB;
        if (gain > 1) gain = 1;
      }
      // 5. The sample of `look` frames ago leaves.
      const oldNeed = heldNeed[at];
      // By the arithmetic the gain is already at or under what that sample needs; this holds it against rounding.
      if (gain > oldNeed) gain = oldNeed;
      let outL = heldLeft[at];
      let outR = heldRight[at];
      if (gain < 1) {
        outL = Math.fround(outL * gain);
        outR = Math.fround(outR * gain);
        // One step of a float's rounding may land a hair over: it leaves at the threshold.
        if (outL > top32) outL = top32;
        else if (outL < -top32) outL = -top32;
        if (outR > top32) outR = top32;
        else if (outR < -top32) outR = -top32;
        turnedFrames++;
        if (gain < lowestGain) lowestGain = gain;
      }
      outLeft[i] = outL;
      outRight[i] = outR;
      if (outGain) outGain[i] = gain;
      heldLeft[at] = l;
      heldRight[at] = r;
      heldNeed[at] = need;
      at = at + 1 === look ? 0 : at + 1;
      frame++;
    }
  };
  return { delay: look, run, counts: () => ({ frames: frame, turnedFrames, lowestGain }) };
}

/** The name the browser's sound thread knows the limiter by. */
export const LIMITER_NAME = "vr-poker-limiter";

/** What the node on the sound's thread is made with. */
export interface LimiterOptions {
  threshold: number;
  lookSeconds: number;
  releaseSeconds: number;
  landOver: number;
}

/**
 * The text the browser's sound thread loads: `limiterCore` itself, as written above, and a few lines
 * that hand it the node's samples. A node with no input yet, or with one channel, is fed silence or
 * that one channel for both ears.
 */
export const limiterSource = (): string => `
const __name = (f) => f;
const limiterCore = ${limiterCore.toString()};
registerProcessor(${JSON.stringify(LIMITER_NAME)}, class extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.retired = false;
    if (this.port) this.port.onmessage = ({ data }) => {
      if (data === "retire") {
        this.retired = true;
        this.port.close();
      }
    };
    const o = options.processorOptions;
    this.core = limiterCore(sampleRate, o.threshold, o.lookSeconds, o.releaseSeconds, o.landOver);
    this.silence = new Float32Array(128);
    this.spare = new Float32Array(128);
  }
  process(inputs, outputs) {
    if (this.retired) return false;
    const out = outputs[0];
    if (!out || !out[0]) return true;
    const n = out[0].length;
    if (this.silence.length < n) {
      this.silence = new Float32Array(n);
      this.spare = new Float32Array(n);
    }
    const input = inputs[0] || [];
    const left = input[0] || this.silence;
    const right = input[1] || left;
    this.core.run(left, right, out[0], out[1] || this.spare, n);
    return true;
  }
});
`;
