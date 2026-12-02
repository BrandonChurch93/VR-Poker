// The checks that need no ears (kit/12-SOUND.md, section 6). Pure: samples in, facts out.
// Nobody in the build can hear; these say what was measured and never how a sound sounds.
// The numbers come from elevenlabs.checks in config/showcase.json and are passed in.
// samples: a Float32Array of one channel, -1 to 1. rate: samples a second.

export const FULL_SCALE = 32767 / 32768; // the largest value 16-bit sound can hold
export const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

export const peak = (samples) => {
  let p = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i]);
    if (v > p) p = v;
  }
  return p;
};

export const rms = (samples, from = 0, to = samples.length) => {
  let sum = 0;
  const a = Math.max(0, from);
  const b = Math.min(samples.length, to);
  for (let i = a; i < b; i++) sum += samples[i] * samples[i];
  return b > a ? Math.sqrt(sum / (b - a)) : 0;
};

/** Runs of `run` or more samples in a row at or over full scale. */
export const clipRuns = (samples, run) => {
  let runs = 0;
  let n = 0;
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) >= FULL_SCALE) {
      n++;
      if (n === run) runs++;
    } else n = 0;
  }
  return runs;
};

/** The loudest sample of each slice of `windowSeconds`. */
export const sliceLevels = (samples, rate, windowSeconds) => {
  const size = Math.max(1, Math.round(rate * windowSeconds));
  const out = new Float32Array(Math.ceil(samples.length / size));
  for (let s = 0; s < out.length; s++) {
    let p = 0;
    const end = Math.min(samples.length, (s + 1) * size);
    for (let i = s * size; i < end; i++) {
      const v = Math.abs(samples[i]);
      if (v > p) p = v;
    }
    out[s] = p;
  }
  return { size, levels: out };
};

/**
 * The sounding parts of a file, in seconds. A stretch is silence while its level stays more than
 * `silenceBelowPeakDb` dB under the file's own loudest peak; a silence shorter than `gapMinSeconds`
 * does not split a part.
 */
export const soundingParts = (samples, rate, checks, gapMinSeconds = 0) => {
  const { size, levels } = sliceLevels(samples, rate, checks.levelWindowSeconds);
  const top = peak(samples);
  if (top === 0) return [];
  const floor = top * Math.pow(10, -checks.silenceBelowPeakDb / 20);
  const sliceSeconds = size / rate;
  const parts = [];
  let start = -1;
  for (let s = 0; s <= levels.length; s++) {
    const loud = s < levels.length && levels[s] > floor;
    if (loud && start < 0) start = s;
    if (!loud && start >= 0) {
      parts.push({ start: start * sliceSeconds, end: Math.min(samples.length / rate, s * sliceSeconds) });
      start = -1;
    }
  }
  const joined = [];
  for (const p of parts) {
    const last = joined[joined.length - 1];
    if (last && p.start - last.end < gapMinSeconds) last.end = p.end;
    else joined.push({ ...p });
  }
  return joined;
};

const line = (name, pass, detail) => ({ name, pass, detail });
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));

/** Checks every take gets: it decodes to something, its length, clipping, not silent. */
export const checkBasics = (samples, rate, row, checks) => {
  const seconds = samples.length / rate;
  const top = peak(samples);
  const out = [];
  if (row && typeof row.seconds === "number") {
    const off = Math.abs(seconds - row.seconds);
    out.push(line("length", off <= checks.lengthToleranceFraction * row.seconds, `${f(seconds, 3)} s against the row's ${row.seconds} s (off by ${f(off, 3)} s; allowed ${f(checks.lengthToleranceFraction * row.seconds, 3)} s)`));
  }
  const runs = clipRuns(samples, checks.clipRunSamples);
  out.push(line("no clipping", runs === 0, `${runs} runs of ${checks.clipRunSamples} or more samples at full scale`));
  out.push(line("not silent", db(top) > checks.peakMinDb, `the loudest peak is ${f(db(top), 1)} dB (must be above ${checks.peakMinDb} dB)`));
  return out;
};

/** `one`: no silence longer than oneSilenceMaxSeconds between two sounding parts. */
export const checkOne = (samples, rate, checks) => {
  const parts = soundingParts(samples, rate, checks);
  let worst = 0;
  for (let i = 1; i < parts.length; i++) worst = Math.max(worst, parts[i].start - parts[i - 1].end);
  return [line("one sound, no hole", parts.length > 0 && worst <= checks.oneSilenceMaxSeconds, `${parts.length} sounding parts; the longest silence between two is ${f(worst, 3)} s (allowed ${checks.oneSilenceMaxSeconds} s)`)];
};

/** `perf`: cut at every silence of perfGapMinSeconds or longer; at least `keep` pieces. */
export const cutPerf = (samples, rate, checks) => soundingParts(samples, rate, checks, checks.perfGapMinSeconds);
export const checkPerf = (samples, rate, row, checks) => {
  const pieces = cutPerf(samples, rate, checks);
  return [line("separate pieces", pieces.length >= row.keep, `${pieces.length} pieces found at silences of ${checks.perfGapMinSeconds} s or longer (the row keeps ${row.keep}): ${pieces.map((p) => `${f(p.start)} to ${f(p.end)} s`).join(", ")}`)];
};

/** `loop`: the join from the last sample to the first, and the loudness of the two ends. */
export const checkLoop = (samples, rate, checks) => {
  const n = samples.length;
  const win = Math.max(2, Math.round(rate * checks.loopJoinWindowSeconds));
  let largest = 0;
  for (let i = 1; i < Math.min(win, n); i++) largest = Math.max(largest, Math.abs(samples[i] - samples[i - 1]));
  for (let i = Math.max(1, n - win); i < n; i++) largest = Math.max(largest, Math.abs(samples[i] - samples[i - 1]));
  const join = Math.abs(samples[0] - samples[n - 1]);
  const first = db(rms(samples, 0, rate));
  const last = db(rms(samples, n - rate, n));
  const ends = Math.abs(first - last);
  return [
    line("the loop's join", join <= checks.loopJoinStepMaxRatio * largest, `the step from the last sample to the first is ${f(join, 5)}; the largest step between neighbours within ${checks.loopJoinWindowSeconds} s of the join is ${f(largest, 5)} (allowed ${checks.loopJoinStepMaxRatio} times that)`),
    line("the loop's two ends", ends <= checks.loopEndsLoudnessMaxDb, `the first second is ${f(first, 1)} dB and the last ${f(last, 1)} dB (${f(ends, 2)} dB apart; allowed ${checks.loopEndsLoudnessMaxDb} dB)`),
  ];
};

/** Every check a sound row asks for, by its kind. */
export const checkSound = (samples, rate, row, checks) => {
  const out = checkBasics(samples, rate, row, checks);
  if (row.loop || row.kind === "loop") out.push(...checkLoop(samples, rate, checks));
  else if (row.kind === "perf") out.push(...checkPerf(samples, rate, row, checks));
  else if (row.kind === "one") out.push(...checkOne(samples, rate, checks));
  return out;
};
