// The pitch of a voice at the end of a stretch (B544 (3)(a)): does the last voiced 150 ms fall or hold? Pure.
// A frame's pitch is the lag of the highest peak of its normalized autocorrelation; a frame is voiced when that
// peak is at least `clarity` and the frame is not under the silence line. The sound owner's numbers, not the kit's.
export const PITCH = { frameSeconds: 0.04, hopSeconds: 0.005, minHz: 55, maxHz: 400, clarity: 0.5, silenceDbUnderPeak: 40, aroundMedian: 1.5, lastSeconds: 0.15, leastFrames: 6, holdsWithinSemitones: 1 };

const frameF0 = (x, rate, at, n, lo, hi) => {
  const len = Math.round(n.frameSeconds * rate);
  if (at < 0 || at + len > x.length) return null;
  let mean = 0;
  for (let i = 0; i < len; i++) mean += x[at + i];
  mean /= len;
  const minLag = Math.max(2, Math.floor(rate / hi));
  const maxLag = Math.min(len - 2, Math.ceil(rate / lo));
  let best = -1;
  let bestLag = 0;
  const corr = new Float64Array(maxLag + 2);
  for (let lag = minLag - 1; lag <= maxLag + 1; lag++) {
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let i = 0; i + lag < len; i++) {
      const a = x[at + i] - mean;
      const b = x[at + i + lag] - mean;
      ab += a * b;
      aa += a * a;
      bb += b * b;
    }
    corr[lag] = aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
  }
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (corr[lag] > corr[lag - 1] && corr[lag] >= corr[lag + 1] && corr[lag] > best + 0.02) {
      // the first clear peak wins over a later one that is only a little higher (an octave under)
      best = corr[lag];
      bestLag = lag;
    }
  }
  if (bestLag === 0) return null;
  // a parabola through the peak and its neighbours
  const a = corr[bestLag - 1];
  const b = corr[bestLag];
  const c = corr[bestLag + 1];
  const d = a - 2 * b + c;
  const lag = d !== 0 ? bestLag + (0.5 * (a - c)) / d : bestLag;
  return { hz: rate / lag, clarity: best };
};

/** The voiced frames of samples[from..to): [{ t (the frame's middle, seconds), hz }]. Two passes: the second keeps to the median's neighbourhood. */
export const voicedFrames = (samples, rate, from = 0, to = samples.length / rate, n = PITCH) => {
  let top = 0;
  for (let i = 0; i < samples.length; i++) top = Math.max(top, Math.abs(samples[i]));
  const line = top * 10 ** (-n.silenceDbUnderPeak / 20);
  const len = Math.round(n.frameSeconds * rate);
  const hop = Math.round(n.hopSeconds * rate);
  const pass = (lo, hi) => {
    const out = [];
    for (let at = Math.round(from * rate); at + len <= Math.min(samples.length, Math.round(to * rate)); at += hop) {
      let m = 0;
      for (let i = 0; i < len; i++) m = Math.max(m, Math.abs(samples[at + i]));
      if (m < line) continue;
      const f = frameF0(samples, rate, at, n, lo, hi);
      if (f && f.clarity >= n.clarity) out.push({ t: (at + len / 2) / rate, hz: f.hz });
    }
    return out;
  };
  const first = pass(n.minHz, n.maxHz);
  if (!first.length) return [];
  const sorted = first.map((f) => f.hz).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return pass(Math.max(n.minHz, median / n.aroundMedian), Math.min(n.maxHz, median * n.aroundMedian));
};

/**
 * The line through the pitch (in semitones) of the voiced frames of the last `lastSeconds` before the last voiced
 * frame. `semitones`: the line's change over those frames, minus is down. `ends`: "down" (falls more than the
 * hold), "held" (within it), "up", or null when fewer than `leastFrames` voiced frames lie there.
 */
export const endOfPitch = (frames, n = PITCH) => {
  if (!frames.length) return { ends: null, frames: 0, why: "no voiced frame" };
  const last = frames.slice(-Math.round(n.lastSeconds / n.hopSeconds)); // the last 150 ms that are voiced, a gap between them or not
  if (last.length < n.leastFrames) return { ends: null, frames: last.length, why: `only ${last.length} voiced frames (${Math.round(last.length * n.hopSeconds * 1000)} ms), fewer than ${n.leastFrames}` };
  const xs = last.map((f) => f.t);
  const ys = last.map((f) => 12 * Math.log2(f.hz));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
  }
  const slope = sxx > 0 ? sxy / sxx : 0;
  const semitones = slope * (xs[xs.length - 1] - xs[0]);
  const hzAt = (t) => 2 ** ((my + slope * (t - mx)) / 12);
  return { ends: semitones < -n.holdsWithinSemitones ? "down" : semitones <= n.holdsWithinSemitones ? "held" : "up", semitones, frames: last.length, from: xs[0], to: xs[xs.length - 1], hzFrom: hzAt(xs[0]), hzTo: hzAt(xs[xs.length - 1]) };
};
