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

/**
 * The manager's call M13 (kit/addenda/007, section 3.1): "`not silent` is failed only by a take whose loudest peak
 * is under -45 dB. That number replaces `elevenlabs.checks.peakMinDb` for this check." A take at or above it and
 * under `elevenlabs.checks.peakMinDb` is quiet, not silent: it is kept and turned up at no cost when it is kept.
 */
export const NOT_SILENT_MIN_DB = -45;
/**
 * The manager's call M14 (kit/addenda/007, section 3.2): "A stretch of sound shorter than 0.05 s is not a piece.
 * It is not kept and does not count toward `keep`." A starting number.
 */
export const PIECE_MIN_SECONDS = 0.05;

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
  const quiet = db(top) >= NOT_SILENT_MIN_DB && db(top) < checks.peakMinDb;
  out.push(line("not silent", db(top) >= NOT_SILENT_MIN_DB, `the loudest peak is ${f(db(top), 1)} dB (silent is under ${NOT_SILENT_MIN_DB} dB: kit/addenda/007, M13)${quiet ? `; QUIET: under ${checks.peakMinDb} dB, so it is turned up at no cost when it is kept, not remade` : ""}`));
  return out;
};

/**
 * The lead's ruling B3641 (1), Dec 8, 2026 (setting (B) of the read asked by B3628 (1)): the check "one sound, no hole"
 * was too kind to slivers. A sounding part counts only if it lasts at least PIECE_MIN_SECONDS (the kit's own number
 * for a blip, M14) or its loudest sample stands within this many dB of the take's loudest peak.
 */
export const PART_NEAR_PEAK_DB = 30;
/**
 * The sounding parts that count toward "one sound, no hole", and how many slivers do not. A sliver is a part
 * shorter than PIECE_MIN_SECONDS whose loudest sample lies more than PART_NEAR_PEAK_DB under the take's loudest
 * peak. A sliver bounds no silence: not at the head of the take, not at its tail, and not between two parts (the
 * third take of rocket.launch passed at 0.730 s because a stretch of 0.01 s, 39.5 dB under the peak, cut a silence
 * of 0.90 s in two). A short part near the peak (a click, a tick) counts as before.
 */
export const countingParts = (samples, rate, checks) => {
  const all = soundingParts(samples, rate, checks);
  const top = peak(samples);
  const parts = all.filter((p) => {
    if (p.end - p.start >= PIECE_MIN_SECONDS - 1e-9) return true;
    let loudest = 0;
    for (let i = Math.round(p.start * rate); i < Math.min(samples.length, Math.round(p.end * rate)); i++) loudest = Math.max(loudest, Math.abs(samples[i]));
    return db(top) - db(loudest) <= PART_NEAR_PEAK_DB + 1e-9;
  });
  return { parts, slivers: all.length - parts.length };
};

/** `one`: no silence longer than oneSilenceMaxSeconds between two sounding parts that count (`countingParts`). */
export const checkOne = (samples, rate, checks) => {
  const { parts, slivers } = countingParts(samples, rate, checks);
  let worst = 0;
  for (let i = 1; i < parts.length; i++) worst = Math.max(worst, parts[i].start - parts[i - 1].end);
  // The margin of 1e-9 s is the one `strayTicks` below allows: a hole from 1.6 s to 2.8 s reads as 1.2000000000000002 s, and that is
  // no hole over 1.2 s (the lead's ruling B160, Dec 2, 2026, 9:54 AM MT). It is no number of the kit made wider.
  // With no sliver in the take the words are the words of before the rule.
  const words = slivers
    ? `${parts.length} sounding part${parts.length === 1 ? " counts" : "s count"}; ${slivers} sliver${slivers === 1 ? " does" : "s do"} not (a part counts only if it lasts at least ${PIECE_MIN_SECONDS} s or stands within ${PART_NEAR_PEAK_DB} dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is`
    : `${parts.length} sounding parts; the longest silence between two is`;
  return [line("one sound, no hole", parts.length > 0 && worst <= checks.oneSilenceMaxSeconds + 1e-9, `${words} ${f(worst, 3)} s (allowed ${checks.oneSilenceMaxSeconds} s)`)];
};

/** What is kept after the main sound when stray ticks are trimmed away with the tail, in seconds. */
export const STRAY_TAIL_SECONDS = 0.03;
/**
 * kit/addenda/008, section 3.2: "A stray tick after the main sound is trimmed away with the tail. It is not a
 * second sound." A tick is a stretch shorter than PIECE_MIN_SECONDS (M14's number for a blip). Ticks are stray
 * only where every stretch after a hole longer than oneSilenceMaxSeconds is a tick; a longer stretch there is a
 * second sound and nothing is trimmed. Returns null when there is nothing to trim, or
 * { end, ticks, hole }: the end of the main sound, the ticks cut away, and the hole before the first of them.
 */
export const strayTicks = (samples, rate, checks) => {
  // The parts that count (the lead's B3641 (1)): a sliver is no tick and no sound, and it does not move the main sound's end.
  let parts = countingParts(samples, rate, checks).parts;
  const cut = [];
  for (;;) {
    let at = -1;
    for (let i = 1; i < parts.length; i++) if (parts[i].start - parts[i - 1].end > checks.oneSilenceMaxSeconds + 1e-9) at = i;
    if (at < 0) break;
    const after = parts.slice(at);
    if (!after.every((p) => p.end - p.start < PIECE_MIN_SECONDS - 1e-9)) break;
    cut.unshift(...after);
    parts = parts.slice(0, at);
  }
  if (!cut.length) return null;
  // Where the main sound ends is where it ended before the rule, so that no shipped cut moves: a sliver that follows
  // the last part that counts, with no silence over the allowed between them, is the sound's own tail and is kept.
  let end = parts[parts.length - 1].end;
  for (const q of soundingParts(samples, rate, checks)) {
    if (q.start >= cut[0].start - 1e-9) break;
    if (q.end > end && q.start - end <= checks.oneSilenceMaxSeconds + 1e-9) end = q.end;
  }
  return { end, hole: cut[0].start - end, ticks: cut.map((p) => ({ start: p.start, end: p.end, seconds: p.end - p.start })) };
};
/**
 * `one`, as kit/addenda/008 has it: the take as it came back first; where it fails only because of stray ticks
 * after its main sound, the check is run on the take with the ticks trimmed away, and the line says what was cut.
 */
export const checkOneKept = (samples, rate, checks) => {
  const first = checkOne(samples, rate, checks);
  if (first[0].pass) return first;
  const t = strayTicks(samples, rate, checks);
  if (!t) return first;
  const again = checkOne(samples.subarray(0, Math.min(samples.length, Math.round((t.end + STRAY_TAIL_SECONDS) * rate))), rate, checks);
  return [line("one sound, no hole", again[0].pass, `${again[0].detail}, with ${t.ticks.length} stray tick${t.ticks.length === 1 ? "" : "s"} after the main sound trimmed away with the tail (${t.ticks.map((k) => `${f(k.start)} s for ${f(k.seconds, 3)} s`).join(", ")}; the main sound ends at ${f(t.end)} s and ${f(t.hole)} s of silence follow; a tick is not a second sound: kit/addenda/008, section 3.2); as the take came back: ${first[0].detail}`)];
};

/**
 * `perf`: cut at every silence of perfGapMinSeconds or longer; at least `keep` pieces. A stretch shorter than
 * PIECE_MIN_SECONDS is a blip, not a piece (M14): it is not kept and not counted. `gapSeconds` is the row's own
 * shorter silence where one was allowed (kit/addenda/007, section 3.3); the kit's number otherwise.
 */
export const cutPerfAll = (samples, rate, checks, gapSeconds = checks.perfGapMinSeconds) => soundingParts(samples, rate, checks, gapSeconds).map((p) => ({ ...p, seconds: p.end - p.start, blip: p.end - p.start < PIECE_MIN_SECONDS - 1e-9 }));
export const cutPerf = (samples, rate, checks, gapSeconds = checks.perfGapMinSeconds) => cutPerfAll(samples, rate, checks, gapSeconds).filter((p) => !p.blip);
export const checkPerf = (samples, rate, row, checks, gapSeconds = checks.perfGapMinSeconds) => {
  const all = cutPerfAll(samples, rate, checks, gapSeconds);
  const pieces = all.filter((p) => !p.blip);
  const blips = all.filter((p) => p.blip);
  return [
    line(
      "separate pieces",
      pieces.length >= row.keep,
      `${pieces.length} pieces found at silences of ${gapSeconds} s or longer (the row keeps ${row.keep}): ${pieces.map((p) => `${f(p.start)} s for ${f(p.seconds)} s`).join(", ")}${blips.length ? `; not counted, shorter than ${PIECE_MIN_SECONDS} s (M14): ${blips.map((p) => `${f(p.start)} s for ${f(p.seconds, 3)} s`).join(", ")}` : ""}`,
    ),
  ];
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

/** The longest crossfade that joins the two ends of a loop cut again at no cost (Decision B20). */
export const LOOP_FADE_MAX_SECONDS = 0.25;
/** The grid on which the stretches of a take are tried, in seconds. */
export const LOOP_CUT_STEP_SECONDS = 0.05;
/** The two fade laws, in the order they are tried: equal power suits noise, equal gain a steady tone. */
export const FADE_LAWS = ["equal power", "equal gain"];
/** The name of the check a crossfaded loop gets on top of the two loop checks (kit/addenda/008, section 3.3, change 2). */
export const CROSSFADE_CHECK = "the crossfade does not stand out";

/**
 * The stretch [a, b) of a channel made into a loop: its last `x` samples are faded out over its first `x` samples
 * fading in, and the loop starts after those. The result is b - a - x samples long; its last sample runs into its
 * first as the take itself runs on, so the join holds no step of its own.
 */
export const crossfadeLoop = (samples, a, b, x, law) => {
  const L = b - a - x;
  const out = new Float32Array(L);
  out.set(samples.subarray(a + x, b - x), 0);
  for (let j = 0; j < x; j++) {
    const t = (j + 0.5) / x;
    const up = law === "equal power" ? Math.sin((t * Math.PI) / 2) : t;
    const down = law === "equal power" ? Math.cos((t * Math.PI) / 2) : 1 - t;
    out[L - x + j] = samples[b - x + j] * down + samples[a + j] * up;
  }
  return out;
};

/** The level across the crossfade (the loop's last `x` samples) against stretches of the same length elsewhere in the loop. */
export const crossfadeLevel = (loop, x) => {
  const L = loop.length;
  const at = db(rms(loop, L - x, L));
  let lo = Infinity;
  let hi = -Infinity;
  for (let s = 0; s + x <= L - x; s += x) {
    const v = db(rms(loop, s, s + x));
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return { db: at, lo, hi, pass: at >= lo && at <= hi };
};

/**
 * A `loop` take cut again at no cost (kit/addenda/008, section 3.3; the Builder's Decision B20): the longest
 * stretch of the take, at least half of the row's `seconds`, whose first and last second are within
 * loopEndsLoudnessMaxDb; its ends joined by a crossfade of at most LOOP_FADE_MAX_SECONDS; both loop checks run
 * unchanged on the result; and the level across the crossfade inside the range of the levels of stretches of the
 * same length elsewhere in the loop. Equal power is tried first, then equal gain; if neither passes, the next
 * stretch. Returns null when no stretch passes.
 */
export const loopCut = (samples, rate, row, checks) => {
  const n = samples.length;
  const step = Math.max(1, Math.round(LOOP_CUT_STEP_SECONDS * rate));
  const x = Math.round(LOOP_FADE_MAX_SECONDS * rate);
  const least = Math.max(Math.ceil((row.seconds / 2) * rate), 2 * rate, 3 * x);
  const sq = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sq[i + 1] = sq[i] + samples[i] * samples[i];
  const level = (from, to) => db(Math.sqrt((sq[to] - sq[from]) / (to - from)));
  let tried = 0;
  let level1 = 0;
  for (let len = n - step; len >= least; len -= step) {
    for (let a = 0; a + len <= n; a += step) {
      const b = a + len;
      tried++;
      if (Math.abs(level(a, a + rate) - level(b - rate, b)) > checks.loopEndsLoudnessMaxDb) continue;
      level1++;
      for (const law of FADE_LAWS) {
        const loop = crossfadeLoop(samples, a, b, x, law);
        const lines = checkLoop(loop, rate, checks);
        if (!lines.every((l) => l.pass)) continue;
        const c = crossfadeLevel(loop, x);
        if (!c.pass) continue;
        return { a, b, x, law, start: a / rate, end: b / rate, fadeSeconds: x / rate, seconds: loop.length / rate, loop, lines, crossfade: c, tried, lawsTried: FADE_LAWS.slice(0, FADE_LAWS.indexOf(law) + 1) };
      }
    }
  }
  return { loop: null, tried, levelStretches: level1 };
};

/**
 * The loop checks of a kept take: on the whole take; and, where the whole take fails only its two ends, on the
 * stretch that `loopCut` finds (the same cut is what ships). A take with no such stretch fails as before.
 */
export const checkLoopKept = (samples, rate, row, checks) => {
  const whole = checkLoop(samples, rate, checks);
  const failed = whole.filter((l) => !l.pass).map((l) => l.name);
  if (failed.length !== 1 || failed[0] !== "the loop's two ends") return whole;
  const cut = loopCut(samples, rate, row, checks);
  const ends = whole.find((l) => l.name === "the loop's two ends");
  if (!cut.loop) return whole.map((l) => (l === ends ? line(l.name, false, `${l.detail}; cut again at no cost (kit/addenda/008, section 3.3): no cut of the take passes, no stretch of ${f(Math.max(row.seconds / 2, 2), 1)} s or longer passes (${cut.tried} stretches on a grid of ${LOOP_CUT_STEP_SECONDS} s; ${cut.levelStretches} of them with their first and last second within ${checks.loopEndsLoudnessMaxDb} dB, none of which passes both loop checks and the crossfade's level with either fade law)`) : l));
  const how = `on the stretch ${f(cut.start)} to ${f(cut.end)} s of the take, its ends joined by a crossfade of ${f(cut.fadeSeconds)} s (${cut.law}), a loop of ${f(cut.seconds)} s: cut again at no cost (kit/addenda/008, section 3.3; Decision B20)`;
  return [
    ...cut.lines.map((l) => line(l.name, l.pass, `${how}: ${l.detail}${l.name === ends.name ? `; the whole take: ${ends.detail}` : ""}`)),
    line(CROSSFADE_CHECK, cut.crossfade.pass, `the level across the crossfade is ${f(cut.crossfade.db, 1)} dB; stretches of the same length elsewhere in the loop run from ${f(cut.crossfade.lo, 1)} to ${f(cut.crossfade.hi, 1)} dB; fade laws tried: ${cut.lawsTried.join(", then ")}; kept: ${cut.law}`),
  ];
};

/**
 * The pass marks of a loop cut again for a fault inside it (kit/addenda/013, section 3.4; the manager's call M64),
 * "starting numbers": no 10 ms slice more than 6 dB over the median slice; no 0.1 s window more than 2 dB over the
 * median window; the 1 s windows within 2.5 dB of each other.
 */
export const LOOP_EVEN_MARKS = Object.freeze({ sliceSeconds: 0.01, sliceOverMedianDb: 6, windowSeconds: 0.1, windowOverMedianDb: 2, longSeconds: 1, longWithinDb: 2.5, by: "kit/addenda/013, section 3.4 (M64)" });
/** The RMS levels, in dB, of the whole windows of `seconds` that lie in `samples`, one after the other from its start. */
export const windowLevelsDb = (samples, rate, seconds) => {
  const size = Math.max(1, Math.round(rate * seconds));
  const out = [];
  for (let at = 0; at + size <= samples.length; at += size) out.push(db(rms(samples, at, at + size)));
  return out;
};
const medianOf = (list) => {
  const v = [...list].sort((a, b) => a - b);
  return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
};
/**
 * How even a loop is, as numbers: the median 10 ms slice and the loudest slice over it; the median 0.1 s window
 * and the loudest and the quietest window against it; the spread of the 1 s windows. `over` lists the stretches
 * of slices more than the mark over the median, in seconds. Pure; no ears.
 */
export const loopEvenness = (samples, rate, marks = LOOP_EVEN_MARKS) => {
  const slices = windowLevelsDb(samples, rate, marks.sliceSeconds);
  const windows = windowLevelsDb(samples, rate, marks.windowSeconds);
  const longs = windowLevelsDb(samples, rate, marks.longSeconds);
  const sliceMedian = medianOf(slices);
  const windowMedian = medianOf(windows);
  const over = [];
  slices.forEach((v, i) => {
    if (!(v - sliceMedian > marks.sliceOverMedianDb)) return;
    const last = over[over.length - 1];
    if (last && Math.abs(last.end - i * marks.sliceSeconds) < 1e-9) {
      last.end = (i + 1) * marks.sliceSeconds;
      last.overDb = Math.max(last.overDb, v - sliceMedian);
    } else over.push({ start: i * marks.sliceSeconds, end: (i + 1) * marks.sliceSeconds, overDb: v - sliceMedian });
  });
  return {
    sliceMedianDb: sliceMedian,
    sliceMaxOverDb: slices.length ? Math.max(...slices) - sliceMedian : 0,
    over,
    windowMedianDb: windowMedian,
    windowMaxOverDb: windows.length ? Math.max(...windows) - windowMedian : 0,
    windowMinUnderDb: windows.length ? windowMedian - Math.min(...windows) : 0,
    longSpreadDb: longs.length ? Math.max(...longs) - Math.min(...longs) : 0,
    longCount: longs.length,
  };
};
/** The three marks of M64 on a loop, as lines. */
export const checkLoopEven = (samples, rate, marks = LOOP_EVEN_MARKS) => {
  const e = loopEvenness(samples, rate, marks);
  return [
    line("an even loop: no slice stands out", e.sliceMaxOverDb <= marks.sliceOverMedianDb, `the loudest ${marks.sliceSeconds} s slice stands ${f(e.sliceMaxOverDb, 1)} dB over the median slice (${f(e.sliceMedianDb, 1)} dB); no more than ${marks.sliceOverMedianDb} dB asked${e.over.length ? `; over the mark: ${e.over.map((o) => `${f(o.start)} to ${f(o.end)} s (up to ${f(o.overDb, 1)} dB over)`).join(", ")}` : ""}`),
    line("an even loop: no window stands out", e.windowMaxOverDb <= marks.windowOverMedianDb, `the ${marks.windowSeconds} s windows lie between ${f(e.windowMaxOverDb)} dB over and ${f(e.windowMinUnderDb)} dB under their median (${f(e.windowMedianDb, 1)} dB); no more than ${marks.windowOverMedianDb} dB over asked`),
    line("an even loop: its seconds are alike", e.longSpreadDb <= marks.longWithinDb, `the ${e.longCount} windows of ${marks.longSeconds} s spread by ${f(e.longSpreadDb)} dB; within ${marks.longWithinDb} dB asked`),
  ];
};

/** Every check a sound row asks for, by its kind. */
export const checkSound = (samples, rate, row, checks) => {
  const out = checkBasics(samples, rate, row, checks);
  if (row.loop || row.kind === "loop") out.push(...checkLoopKept(samples, rate, row, checks));
  else if (row.kind === "perf") out.push(...checkPerf(samples, rate, row, checks));
  else if (row.kind === "one") out.push(...checkOneKept(samples, rate, checks));
  return out;
};

/**
 * The numbers of the read-back of a file that ships (the manager's mail of Dec 2, 2026, 1:08 AM MT: "A check reads
 * the file that ships"). They are not in elevenlabs.checks: they measure what the encoder did, not what was bought.
 * - lengthSeconds: an Opus or MP3 file decodes to its source's length to within a frame's padding at most.
 * - partSeconds, parts: the file is read in up to `parts` equal parts of `partSeconds` or longer.
 * - levelDb: a part of the shipped file may sit this far under the same part of its source and no further. A lossy
 *   encoder moves a part's level by a fraction of a dB; the edge fades of a cut piece move an edge part by a few dB.
 * - peakDb: the same for the loudest sample of the whole file.
 * - fromHz: the level of a part is read from this frequency up, on the source and on the shipped file alike (the
 *   lead's point 4 of Dec 2, 2026, 5:11 AM MT). MEASURED on the three files that failed (peanut.bowl.2,
 *   peanut.leather.1, felt.brush.3, set opus): the quiet end of each source holds a slow drift under 10 Hz, 8 to
 *   25 dB above everything else in that part; the Opus encoder takes the drift out and leaves every band from
 *   10 Hz up within 1 dB of its source; the MP3 encoder keeps the drift. A read over the whole band saw the lost
 *   drift as lost sound. No number here was changed for it: the 6 dB and the 3 dB stand, and the level over the
 *   whole band is still written in the line.
 */
export const READBACK = { lengthSeconds: 0.03, partSeconds: 0.05, parts: 10, levelDb: 6, peakDb: 3, fromHz: 20 };

/**
 * The samples with everything under `hz` taken out: a high-pass of the fourth order (two second-order stages,
 * 24 dB an octave), run once forward. Used by the read-back only; no file that ships goes through it.
 */
export const highPass = (samples, rate, hz) => {
  const w = (2 * Math.PI * hz) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / Math.SQRT2;
  const a0 = 1 + alpha;
  const b0 = (1 + cos) / 2 / a0;
  const b1 = -(1 + cos) / a0;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;
  let out = Float64Array.from(samples);
  for (let stage = 0; stage < 2; stage++) {
    const next = new Float64Array(out.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < out.length; i++) {
      const x = out[i];
      const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      next[i] = y;
    }
    out = next;
  }
  return out;
};

/**
 * A shipped file read back from disk, against the stretch of its source it was made from.
 * `source`: the samples the file should hold (the cut of the source, mono), at `sourceRate`, with `gainDb` (0 or
 * under) the level it was turned down by. `shipped`: the samples the file on disk decodes to, or null if it does
 * not decode. Three lines: it decodes; its length is its source's; it is not silent where its source is not
 * (the silence line of kit/12-SOUND.md, section 6: `silenceBelowPeakDb` under the source's own loudest peak).
 */
export const checkReadBack = (source, sourceRate, shipped, shippedRate, checks, gainDb = 0) => {
  const out = [];
  const decodes = !!shipped && shipped.length > 0 && shippedRate > 0;
  out.push(line("the shipped file decodes", decodes, decodes ? `${shipped.length} samples at ${shippedRate} Hz` : "the file on disk gave no samples"));
  if (!decodes) return out;
  const want = source.length / sourceRate;
  const got = shipped.length / shippedRate;
  out.push(line("the shipped file's length", Math.abs(got - want) <= READBACK.lengthSeconds, `${f(got, 3)} s on disk against ${f(want, 3)} s of its source (off by ${f(Math.abs(got - want), 3)} s; allowed ${READBACK.lengthSeconds} s)`));
  const gain = Math.pow(10, gainDb / 20);
  const top = peak(source) * gain;
  const topShipped = peak(shipped);
  if (top === 0) {
    out.push(line("the shipped file sounds where its source does", true, "the source's stretch is all zeros: there is nothing to keep"));
    return out;
  }
  const floor = top * Math.pow(10, -checks.silenceBelowPeakDb / 20);
  const n = Math.max(1, Math.min(READBACK.parts, Math.floor(Math.min(want, got) / READBACK.partSeconds)));
  const span = Math.min(want, got) / n;
  const lost = [];
  let worst = 0;
  let worstWhole = 0;
  // The level of a part is read from READBACK.fromHz up on both sides; the whole band is read too and written.
  const sourceUp = highPass(source, sourceRate, READBACK.fromHz);
  const shippedUp = highPass(shipped, shippedRate, READBACK.fromHz);
  for (let i = 0; i < n; i++) {
    const from = [Math.round(i * span * sourceRate), Math.min(source.length, Math.round((i + 1) * span * sourceRate))];
    const to = [Math.round(i * span * shippedRate), Math.min(shipped.length, Math.round((i + 1) * span * shippedRate))];
    const whole = rms(source, from[0], from[1]) * gain;
    if (whole > floor) worstWhole = Math.max(worstWhole, db(whole) - db(rms(shipped, to[0], to[1])));
    const a = rms(sourceUp, from[0], from[1]) * gain;
    const b = rms(shippedUp, to[0], to[1]);
    if (a <= floor) continue; // the source is silent here: nothing to lose
    const under = db(a) - db(b);
    if (under > worst) worst = under;
    if (under > READBACK.levelDb) lost.push(`${f(i * span)} to ${f((i + 1) * span)} s: ${f(db(b), 1)} dB on disk against ${f(db(a), 1)} dB in the source`);
  }
  const peakUnder = db(top) - db(topShipped);
  const pass = lost.length === 0 && peakUnder <= READBACK.peakDb;
  out.push(
    line(
      "the shipped file sounds where its source does",
      pass,
      `the loudest sample on disk is ${f(db(topShipped), 1)} dB against ${f(db(top), 1)} dB in the source (allowed ${READBACK.peakDb} dB under); read in ${n} parts from ${READBACK.fromHz} Hz up, the part that lost most is ${f(worst, 1)} dB under its source (allowed ${READBACK.levelDb} dB; with everything under ${READBACK.fromHz} Hz counted too: ${f(worstWhole, 1)} dB)${lost.length ? `; SILENT OR TOO QUIET where the source is not: ${lost.join("; ")}` : ""}`,
    ),
  );
  return out;
};

/**
 * The hits of a stretch, told apart by the dips between them. The level of each slice is taken over
 * `levelWindowSeconds` and smoothed over three slices; a hit is a top no more than `withinDb` under the stretch's
 * own loudest peak; two hits are separate when the level between them falls `dipDb` or more under them.
 */
export const hitsByDip = (samples, rate, checks, dipDb, withinDb = 20) => {
  const top = peak(samples);
  if (top === 0) return 0;
  const { levels } = sliceLevels(samples, rate, checks.levelWindowSeconds);
  const L = Array.from(levels, (v) => db(v / top));
  const S = L.map((_, i) => Math.max(L[i - 1] ?? -Infinity, L[i], L[i + 1] ?? -Infinity));
  let count = 0;
  let up = false;
  let curTop = -Infinity;
  let curLow = -Infinity; // before the stretch there is silence: a stretch that begins loud begins with a hit
  for (const v of S) {
    if (!up) {
      curLow = Math.min(curLow, v);
      if (v > -withinDb && v - curLow >= dipDb) {
        up = true;
        curTop = v;
        count++;
      }
    } else {
      curTop = Math.max(curTop, v);
      if (curTop - v >= dipDb) {
        up = false;
        curLow = v;
      }
    }
  }
  return count;
};

// ---- the pass marks of kit/addenda/012, section 3.2 (the manager's call M56) ----
// Brandon's notes of Dec 2, 2026, about 12:30 PM MT, opened four remakes. The manager gave each a few marks that
// need no ears: "starting numbers of mine for checks that need no ears. They are run beside the kit's own checks
// and reported with every take." They are tell-tales, never a word on how a sound sounds. A number here is tuned
// only with the reason logged and told to the lead first.

/** The marks' numbers, as the addendum has them. */
export const NOTE_MARKS = {
  lowHz: 500, // "the energy below 500 Hz"
  nearPeakSliceSeconds: 0.001, // "slices of 1 ms, by each slice's loudest sample"
  nearPeakWithinDb: 20, // "within 20 dB of its peak"
  runSliceSeconds: 0.01, // "slices of 10 ms"
  runWithinDb: 25, // "within 25 dB of the file's loudest slice"
  runJoinSeconds: 0.15, // "dips under 0.15 s joined"
  ash: { lowShareUnder: 0.25, crestMaxDb: 18, minSeconds: 0.25, maxSeconds: 1.0 },
  watch: { nearPeakMaxMs: 25, maxSeconds: 0.2, lowShareUnder: 0.1 },
  peanut: { silenceSeconds: 0.1, minSeconds: 0.1, maxSeconds: 0.5 },
  // kit/addenda/013, section 3.5 (M65): "the cut no longer than 4 s. The 3 s of addendum 012 was wrong: D2.10, in the
  // piece he called perfect, is 3.54 s." The number is the manager's, changed by his word, Dec 2, 2026.
  laugh: { runMinSeconds: 0.3, silenceMaxSeconds: 0.3, maxSeconds: 4 },
};

/** The power spectrum's sums of a whole cut: one transform of the cut, padded with silence to a power of two. */
const spectrumSums = (samples, rate, hz) => {
  let N = 1;
  while (N < samples.length) N <<= 1;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < samples.length; i++) re[i] = samples[i];
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const t = re[i];
      re[i] = re[j];
      re[j] = t;
    }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr0 = Math.cos(ang);
    const wi0 = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let wr = 1;
      let wi = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k;
        const b = a + len / 2;
        const xr = re[b] * wr - im[b] * wi;
        const xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
        const nwr = wr * wr0 - wi * wi0;
        wi = wr * wi0 + wi * wr0;
        wr = nwr;
      }
    }
  }
  let low = 0;
  let all = 0;
  for (let k = 0; k <= N / 2; k++) {
    const p = re[k] * re[k] + im[k] * im[k];
    all += p;
    if ((k * rate) / N < hz) low += p;
  }
  return { low, all };
};

/** The share of a cut's energy that lies under `hz` (0 to 1). A silent cut gives 0. */
export const lowShare = (samples, rate, hz = NOTE_MARKS.lowHz) => {
  if (!samples.length) return 0;
  const { low, all } = spectrumSums(samples, rate, hz);
  return all > 0 ? low / all : 0;
};

/** How far the loudest sample stands over the cut's mean level (its RMS over the whole cut), in dB. A hiss is even, a knock is a spike. */
export const crestDb = (samples) => db(peak(samples)) - db(rms(samples));

/** How many milliseconds of a cut lie within `withinDb` of its peak: slices of 1 ms, each by its loudest sample. */
export const msNearPeak = (samples, rate, withinDb = NOTE_MARKS.nearPeakWithinDb) => {
  const top = peak(samples);
  if (top === 0) return 0;
  const { size, levels } = sliceLevels(samples, rate, NOTE_MARKS.nearPeakSliceSeconds);
  const floor = top * Math.pow(10, -withinDb / 20);
  let n = 0;
  for (const v of levels) if (v >= floor) n++;
  return (n * size * 1000) / rate;
};

/**
 * The two ways a slice is measured. `sample`: by its loudest sample, against the cut's loudest sample (the sound
 * rows of kit/addenda/012). `level`: by its mean level (RMS), against the loudest slice measured the same way.
 * The laugh is measured by level: kit/addenda/013, section 3.5, gives the manager's own numbers on five cuts
 * ("runs of 10 ms slices within 25 dB of the take's loudest slice, dips under 0.15 s joined ... measured on C6.21's
 * cut alone as those cuts were"), and MEASURED Dec 2, 2026, 3:20 PM MT, only this way gives them: D1.r03 0.05 to
 * 1.16 s; D2.10 0.05 to 1.81 and 1.99 to 3.43 s; D1.14 0.10 to 0.93 and 1.19 to 3.01 s; D2.78 0.04 to 1.80 s; the
 * shipped C6.21 silences of 0.54, 0.56 and 0.66 s. By the loudest sample D1.14 reads a silence of 0.40 s.
 */
export const RUNS_BY = Object.freeze({ sample: "each slice by its loudest sample", level: "each slice by its mean level" });

/**
 * The runs of sound of a cut, as the addendum counts them: slices of 10 ms, each by its loudest sample; a slice
 * sounds when it is within 25 dB of the loudest slice; a dip shorter than `joinSeconds` does not part a run.
 * Returns [{ start, end }] in seconds.
 */
export const soundRuns = (samples, rate, joinSeconds = NOTE_MARKS.runJoinSeconds, withinDb = NOTE_MARKS.runWithinDb, by = RUNS_BY.sample) => {
  if (peak(samples) === 0) return [];
  let { size, levels } = sliceLevels(samples, rate, NOTE_MARKS.runSliceSeconds);
  // By level: each slice by its mean level (RMS), against the loudest slice measured the same way.
  if (by === RUNS_BY.level) levels = levels.map((_, s) => rms(samples, s * size, Math.min(samples.length, (s + 1) * size)));
  const top = by === RUNS_BY.level ? levels.reduce((t, v) => Math.max(t, v), 0) : peak(samples);
  const floor = top * Math.pow(10, -withinDb / 20);
  const sec = size / rate;
  const runs = [];
  let start = -1;
  for (let s = 0; s <= levels.length; s++) {
    const loud = s < levels.length && levels[s] >= floor;
    if (loud && start < 0) start = s;
    if (!loud && start >= 0) {
      runs.push({ start: start * sec, end: Math.min(samples.length / rate, s * sec) });
      start = -1;
    }
  }
  const joined = [];
  for (const r of runs) {
    const last = joined[joined.length - 1];
    if (last && r.start - last.end < joinSeconds - 1e-9) last.end = r.end;
    else joined.push({ ...r });
  }
  return joined;
};

const pct = (x) => `${(x * 100).toFixed(0)}%`;
const runWords = (runs) => runs.map((r) => `${f(r.start)} to ${f(r.end)} s (${f(r.end - r.start)} s)`).join("; ") || "none";

/** (1) cigar.ash: "under 25% of the energy below 500 Hz; the loudest sample no more than 18 dB over the cut's mean level; the cut 0.25 to 1.0 s long". */
export const marksAsh = (samples, rate) => {
  const M = NOTE_MARKS.ash;
  const share = lowShare(samples, rate);
  const crest = crestDb(samples);
  const seconds = samples.length / rate;
  return [
    { name: "ash: energy under 500 Hz", pass: share < M.lowShareUnder, value: share, detail: `${pct(share)} of the cut's energy lies under ${NOTE_MARKS.lowHz} Hz (under ${pct(M.lowShareUnder)} asked)` },
    { name: "ash: no spike", pass: crest <= M.crestMaxDb + 1e-9, value: crest, detail: `the loudest sample stands ${f(crest, 1)} dB over the cut's mean level (no more than ${M.crestMaxDb} dB asked: a hiss is even, a knock is a spike)` },
    { name: "ash: length", pass: seconds >= M.minSeconds - 1e-9 && seconds <= M.maxSeconds + 1e-9, value: seconds, detail: `the cut is ${f(seconds, 3)} s long (${M.minSeconds} to ${M.maxSeconds} s asked)` },
  ];
};

/** (2) watch.button: "no more than 25 ms within 20 dB of the peak; the cut no longer than 0.2 s; under 10% of the energy below 500 Hz". */
export const marksWatch = (samples, rate) => {
  const M = NOTE_MARKS.watch;
  const ms = msNearPeak(samples, rate);
  const share = lowShare(samples, rate);
  const seconds = samples.length / rate;
  return [
    { name: "watch: a tick, not a click", pass: ms <= M.nearPeakMaxMs + 1e-9, value: ms, detail: `${f(ms, 0)} ms of the cut lie within ${NOTE_MARKS.nearPeakWithinDb} dB of its peak, in slices of 1 ms by each slice's loudest sample (no more than ${M.nearPeakMaxMs} ms asked)` },
    { name: "watch: length", pass: seconds <= M.maxSeconds + 1e-9, value: seconds, detail: `the cut is ${f(seconds, 3)} s long (no longer than ${M.maxSeconds} s asked)` },
    { name: "watch: energy under 500 Hz", pass: share < M.lowShareUnder, value: share, detail: `${pct(share)} of the cut's energy lies under ${NOTE_MARKS.lowHz} Hz (under ${pct(M.lowShareUnder)} asked)` },
  ];
};

/** (3) peanut.ashtray, piece 1: "one hit only (no second sound after a silence of 0.1 s or more); the cut 0.1 to 0.5 s long". */
export const marksPeanut = (samples, rate) => {
  const M = NOTE_MARKS.peanut;
  const runs = soundRuns(samples, rate, M.silenceSeconds);
  const seconds = samples.length / rate;
  return [
    { name: "peanut: one hit only", pass: runs.length === 1, value: runs.length, detail: `${runs.length} sound${runs.length === 1 ? "" : "s"} parted by a silence of ${M.silenceSeconds} s or more (one asked): ${runWords(runs)}; counted in slices of 10 ms within ${NOTE_MARKS.runWithinDb} dB of the loudest slice` },
    { name: "peanut: length", pass: seconds >= M.minSeconds - 1e-9 && seconds <= M.maxSeconds + 1e-9, value: seconds, detail: `the cut is ${f(seconds, 3)} s long (${M.minSeconds} to ${M.maxSeconds} s asked)` },
  ];
};

/**
 * (4) Vince's laugh, C6.21. kit/addenda/013, section 3.5, gave: "one unbroken run of at least 0.3 s; no silence of
 * 0.3 s or more between the cut's first and its last sound; the cut no longer than 4 s". The ninth owner's brief
 * (Job 1, Dec 4, 2026) gives: the longest unbroken run at least 0.8 s; no silence of 0.3 s or more; the cut at
 * least 1.2 s and no longer than 4 s. The brief's numbers are the ones read here.
 */
export const marksLaugh = (samples, rate) => {
  // The marks as Brandon's word of Dec 4, 2026 has them (kit/notes/brief-sound-ninth-owner.md, Job 1; changed by
  // the sound's ninth owner, whom the brief gives this one function): the longest unbroken run at least 0.8 s (it
  // was 0.3 s: the take of Dec 2 passed that mark with runs of 0.52 s, and he heard "heh (pause) heh (pause)"),
  // and the cut at least 1.2 s long. The silence (under 0.3 s) and the longest cut (4 s) stand as kit/addenda/013 gave them.
  const M = { ...NOTE_MARKS.laugh, runMinSeconds: 0.8, minSeconds: 1.2 };
  const runs = soundRuns(samples, rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level);
  const longest = runs.reduce((t, r) => Math.max(t, r.end - r.start), 0);
  const gaps = runs.slice(1).map((r, i) => r.start - runs[i].end);
  const widest = gaps.reduce((t, g) => Math.max(t, g), 0);
  const seconds = samples.length / rate;
  return [
    { name: "laugh: one unbroken run", pass: longest >= M.runMinSeconds - 1e-9, value: longest, detail: `the longest unbroken run is ${f(longest)} s (at least ${M.runMinSeconds} s asked); ${runs.length} run${runs.length === 1 ? "" : "s"}: ${runWords(runs)}; counted in slices of 10 ms within ${NOTE_MARKS.runWithinDb} dB of the loudest slice, ${RUNS_BY.level}, dips under ${NOTE_MARKS.runJoinSeconds} s joined` },
    { name: "laugh: no silence inside", pass: widest < M.silenceMaxSeconds - 1e-9, value: widest, detail: `the widest silence between the first and the last sound is ${f(widest)} s (under ${M.silenceMaxSeconds} s asked)${gaps.length ? `; the silences: ${gaps.map((g) => f(g)).join(", ")} s` : ""}` },
    { name: "laugh: length", pass: seconds >= M.minSeconds - 1e-9 && seconds <= M.maxSeconds + 1e-9, value: seconds, detail: `the cut is ${f(seconds, 3)} s long (at least ${M.minSeconds} s and no longer than ${M.maxSeconds} s asked)` },
  ];
};

/** Which marks a row has: the three sound rows and the one voice row of kit/addenda/012, section 3.2. Null for every other row. */
export const NOTE_MARK_ROWS = { "cigar.ash": marksAsh, "watch.button": marksWatch, "peanut.ashtray": marksPeanut, "C6.21": marksLaugh };
export const passMarksOf = (rowId) => NOTE_MARK_ROWS[rowId] ?? null;
