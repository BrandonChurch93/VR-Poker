// The manager's call M50 (his mail of Dec 2, 2026, 1:26 PM MT, part 1 of 3, point 3): the two held rows of the buy
// menu, tape.load and rocket.launch, are bought by their parts, one sound a call, and the parts are joined at no
// cost into one kept file a row. THIS IS A PLAN ONLY. No call of it may be made until the lead passes on the
// manager's mail that says M50's calls are open (the buy is Brandon's to allow). Nothing here calls the service.
//
// What is here: the six parts as the manager wrote them, the six calls in the plan at the ledger's price, the join
// (silence between the tape's parts; a crossfade between the rocket's), the levels at the join, and the one measure
// more on R2 (its strongest pitch rises). What is NOT here yet: the buying road itself (`sound.mjs buy --part`).
import { callCost } from "./plan.mjs";
import { peak, db } from "../../../tools/lib/audiochecks.mjs";

/** The rows' own closing sentence, which follows each part's sentence (M50). */
export const PARTS_CLOSING = "Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.";

/** False until the lead passes on the manager's mail that says M50's calls are open. A plan only. */
export const M50_OPEN = false;
export const M50_WORDS = "M50 is a plan now: no call of it is made until the manager passes on Brandon's yes and says in that mail that M50's calls are open (the manager, Dec 2, 2026, 1:26 PM MT)";

/**
 * The parts, in the row's order, in the manager's words. `seconds` is what the call asks for.
 * The join's numbers and the levels are his starting numbers, "tuned by measure and logged".
 */
export const PART_ROWS = {
  "tape.load": {
    parts: [
      { key: "T1", seconds: 1, what: "the door opened", sentence: "The cassette door of a 1980s portable tape player popping open, one soft plastic clack." },
      { key: "T2", seconds: 1, what: "the cassette dropped in", sentence: "A cassette tape dropped into the open door of a 1980s portable tape player, one light plastic clatter." },
      { key: "T3", seconds: 1, what: "the door pressed shut", sentence: "The cassette door of a 1980s portable tape player pressed shut, one firm click." },
    ],
    // "0.15 to 0.45 s of silence between the parts"; the start is the middle.
    join: { kind: "silence", minSeconds: 0.15, maxSeconds: 0.45, startSeconds: 0.3 },
    // "the tape's three parts within 3 dB of each other at the peak, the door's shutting the loudest"
    levels: { loudest: "T3", under: { T1: { minDb: 0, maxDb: 3, startDb: 2 }, T2: { minDb: 0, maxDb: 3, startDb: 2 } } },
  },
  "rocket.launch": {
    parts: [
      { key: "R1", seconds: 1, what: "the fuse", sentence: "The fuse of a small bottle rocket firework burning, a short dry hiss, indoors." },
      { key: "R2", seconds: 1.5, what: "the flight", sentence: "A small bottle rocket firework flying off, one thin whistle rising in pitch, indoors.", rise: true },
      { key: "R3", seconds: 0.5, what: "the burst", sentence: "A small bottle rocket firework bursting, one sharp small pop, indoors." },
    ],
    // "no silence, a crossfade of 20 to 50 ms"
    join: { kind: "crossfade", minSeconds: 0.02, maxSeconds: 0.05, startSeconds: 0.03 },
    // "the rocket's pop the loudest, the whistle 4 to 8 dB under it, the fuse 10 to 14 dB under it"
    levels: { loudest: "R3", under: { R2: { minDb: 4, maxDb: 8, startDb: 6 }, R1: { minDb: 10, maxDb: 14, startDb: 12 } } },
  },
};
export const PART_ROW_IDS = Object.keys(PART_ROWS);
/** The peak the loudest part is brought to at the join, before the list's own levelling of the joined file. */
export const PARTS_TOP_DB = -3;
/** R2's rise: "its strongest pitch stands higher in its last third than in its first by about a semitone or more (a starting number, the buyer's to tune, logged)". */
export const RISE = { minSemitones: 1, fromHz: 200, frame: 4096, clearDb: 10 };

/** The words one part's call sends: the part's sentence, then the rows' own closing sentence. */
export const partPrompt = (part) => `${part.sentence} ${PARTS_CLOSING}`;

/**
 * The six calls in the plan, at the ledger's measured price for sounds, each call rounded up. `sounds` is the list
 * of sound/sounds.json (never edited): the row's own model setting and prompt_influence go with each part.
 */
export const partsPlan = ({ sounds, price, model }) => {
  const units = PART_ROW_IDS.flatMap((id) => {
    const row = sounds.find((s) => s.id === id);
    if (!row) throw new Error(`sound/sounds.json has no row ${id}`);
    return PART_ROWS[id].parts.map((p, i) => ({ id, part: i + 1, key: p.key, what: p.what, seconds: p.seconds, cost: callCost(p.seconds, price), prompt: partPrompt(p), model, prompt_influence: row.prompt_influence, wholeSeconds: row.seconds, wholeCost: callCost(row.seconds, price) }));
  });
  const planned = units.reduce((t, u) => t + u.cost, 0);
  const byRow = Object.fromEntries(PART_ROW_IDS.map((id) => [id, units.filter((u) => u.id === id).reduce((t, u) => t + u.cost, 0)]));
  return { open: M50_OPEN, why: M50_WORDS, units, calls: units.length, planned, withARemakeOfEveryPart: planned * 2, byRow };
};

/** The guard a buying road must ask first. It says no today. */
export const partsMayBuy = () => (M50_OPEN ? { ok: true, why: "M50's calls are open" } : { ok: false, why: `${M50_WORDS}.` });

const gained = (samples, gainDb) => {
  const g = Math.pow(10, gainDb / 20);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] * g;
  return out;
};

/** The gain of each part at the join: the loudest part's peak at PARTS_TOP_DB, every other part its starting number under it. */
export const partGains = (id, parts, under = {}) => {
  const rule = PART_ROWS[id].levels;
  return PART_ROWS[id].parts.map((p, i) => {
    const own = db(peak(parts[i].samples));
    const below = p.key === rule.loudest ? 0 : (under[p.key] ?? rule.under[p.key].startDb);
    const target = PARTS_TOP_DB - below;
    return { key: p.key, ownPeakDb: own, targetPeakDb: target, gainDb: target - own, underLoudestDb: below };
  });
};

/**
 * The join, at no cost. `parts`: one { samples, rate } a part, in the row's order, each already trimmed at its head
 * and tail only (no take is cut inside). Returns the joined samples, where each part starts and how long it is, and
 * the checks of the join itself: the join's own number inside the manager's range, the levels inside his ranges,
 * the whole no longer than the row's seconds.
 */
export const joinParts = (id, parts, { rowSeconds, joinSeconds = PART_ROWS[id].join.startSeconds, under = {} } = {}) => {
  const spec = PART_ROWS[id];
  if (parts.length !== spec.parts.length) throw new Error(`${id} has ${spec.parts.length} parts; ${parts.length} were given`);
  const rate = parts[0].rate;
  if (parts.some((p) => p.rate !== rate)) throw new Error(`${id}: the parts do not share one sample rate`);
  const gains = partGains(id, parts, under);
  const lev = parts.map((p, i) => gained(p.samples, gains[i].gainDb));
  const x = Math.round(joinSeconds * rate);
  const cross = spec.join.kind === "crossfade";
  const total = lev.reduce((t, s) => t + s.length, 0) + (cross ? -x : x) * (lev.length - 1);
  const out = new Float32Array(Math.max(0, total));
  const places = [];
  let at = 0;
  lev.forEach((s, i) => {
    places.push({ key: spec.parts[i].key, what: spec.parts[i].what, start: at / rate, seconds: s.length / rate, gainDb: gains[i].gainDb, peakDb: db(peak(s)) });
    for (let n = 0; n < s.length; n++) {
      let v = s[n];
      if (cross) {
        // Equal power: the part before fades out as this one fades in, over the same stretch.
        if (i > 0 && n < x) v *= Math.sin(((n + 0.5) / x) * (Math.PI / 2));
        if (i < lev.length - 1 && n >= s.length - x) v *= Math.cos(((n - (s.length - x) + 0.5) / x) * (Math.PI / 2));
      }
      if (at + n < out.length) out[at + n] += v;
    }
    at += s.length + (cross ? -x : x);
  });
  const seconds = out.length / rate;
  const f = (v, n = 2) => v.toFixed(n);
  const top = gains.find((g) => g.underLoudestDb === 0);
  const lines = [
    { name: "the join's own number", pass: joinSeconds >= spec.join.minSeconds - 1e-9 && joinSeconds <= spec.join.maxSeconds + 1e-9, detail: `${cross ? "a crossfade" : "silence"} of ${f(joinSeconds, 3)} s between the parts (${spec.join.minSeconds} to ${spec.join.maxSeconds} s asked, M50)` },
    { name: "the levels at the join", pass: gains.every((g) => g.key === top.key || (g.underLoudestDb >= spec.levels.under[g.key].minDb - 1e-9 && g.underLoudestDb <= spec.levels.under[g.key].maxDb + 1e-9)), detail: `${top.key} the loudest at ${f(top.targetPeakDb, 1)} dB; ${gains.filter((g) => g.key !== top.key).map((g) => `${g.key} ${f(g.underLoudestDb, 1)} dB under it (${spec.levels.under[g.key].minDb} to ${spec.levels.under[g.key].maxDb} asked)`).join("; ")}; the parts' own peaks before: ${gains.map((g) => `${g.key} ${f(g.ownPeakDb, 1)} dB`).join(", ")}` },
    ...(rowSeconds ? [{ name: "the whole is no longer than the row", pass: seconds <= rowSeconds + 1e-9, detail: `the joined file is ${f(seconds, 3)} s (no longer than the row's ${rowSeconds} s asked); the parts: ${places.map((p) => `${p.key} from ${f(p.start, 3)} s for ${f(p.seconds, 3)} s`).join(", ")}` }] : []),
  ];
  return { samples: out, rate, seconds, places, gains, lines, pass: lines.every((l) => l.pass) };
};

// A plain radix-2 FFT, in place, for the one measure of pitch below.
const fft = (re, im) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(ang * k), s = Math.sin(ang * k);
        const a = i + k, b = i + k + len / 2;
        const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
        re[b] = re[a] - xr; im[b] = im[a] - xi;
        re[a] += xr; im[a] += xi;
      }
    }
  }
};

/** The strongest pitch of a stretch: the peak of its mean power spectrum from RISE.fromHz up, and whether it stands clear. */
export const strongestPitch = (samples, rate, from = 0, to = samples.length) => {
  const N = RISE.frame;
  if (to - from < N) return { clear: false, hz: null, overDb: null, why: `the stretch is shorter than ${N} samples` };
  const power = new Float64Array(N / 2);
  let frames = 0;
  for (let s = from; s + N <= to; s += N / 2) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = samples[s + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
    fft(re, im);
    for (let k = 0; k < N / 2; k++) power[k] += re[k] * re[k] + im[k] * im[k];
    frames++;
  }
  const lo = Math.max(1, Math.ceil((RISE.fromHz * N) / rate));
  let best = lo;
  for (let k = lo; k < N / 2 - 1; k++) if (power[k] > power[best]) best = k;
  if (!(power[best] > 0)) return { clear: false, hz: null, overDb: null, why: "the stretch is silent" };
  const band = Array.from(power.subarray(lo, N / 2 - 1)).sort((a, b) => a - b);
  const median = band[Math.floor(band.length / 2)] || 1e-30;
  const overDb = 10 * Math.log10(power[best] / median);
  // The peak between two bins, read by a parabola through the bin and its two neighbours (in dB).
  const l = 10 * Math.log10(power[best - 1] || 1e-30), m = 10 * Math.log10(power[best]), r = 10 * Math.log10(power[best + 1] || 1e-30);
  const shift = l - 2 * m + r !== 0 ? (0.5 * (l - r)) / (l - 2 * m + r) : 0;
  return { clear: overDb >= RISE.clearDb, hz: ((best + shift) * rate) / N, overDb, frames };
};

/**
 * R2's one measure more: the strongest pitch of the last third against the first third. Where no clear pitch can
 * be read in either third the answer is NOT MEASURED, "and that decides nothing" (M50): `pass` is then null.
 */
export const pitchRise = (samples, rate) => {
  const third = Math.floor(samples.length / 3);
  const first = strongestPitch(samples, rate, 0, third);
  const last = strongestPitch(samples, rate, samples.length - third, samples.length);
  const f = (v, n = 1) => v.toFixed(n);
  if (!first.clear || !last.clear) {
    const which = [!first.clear ? "the first third" : null, !last.clear ? "the last third" : null].filter(Boolean).join(" and ");
    return { name: "the whistle rises", measured: false, pass: null, first, last, semitones: null, detail: `NOT MEASURED: no clear pitch can be read in ${which} (a peak ${RISE.clearDb} dB or more over the middle level of the spectrum from ${RISE.fromHz} Hz up is asked; first third ${first.overDb === null ? first.why : `${f(first.overDb)} dB`}, last third ${last.overDb === null ? last.why : `${f(last.overDb)} dB`}). This decides nothing (M50)` };
  }
  const semitones = 12 * Math.log2(last.hz / first.hz);
  return { name: "the whistle rises", measured: true, pass: semitones >= RISE.minSemitones - 1e-9, first, last, semitones, detail: `the strongest pitch is ${f(first.hz, 0)} Hz in the first third and ${f(last.hz, 0)} Hz in the last: ${semitones >= 0 ? "up" : "down"} ${f(Math.abs(semitones), 2)} semitones (${RISE.minSemitones} or more up asked: a starting number, M50)` };
};
