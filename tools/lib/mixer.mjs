// The arithmetic of the offline mix (kit/05-ARCHITECTURE.md, The helper commands; kit/12-SOUND.md):
// a take's sound event log (src/core/CONTRACT.md, section E) becomes two channels of samples, by the
// numbers of `mix` in config/showcase.json. Pure: no file, no clock, no random number; the same log and
// the same sounds give the same samples. Nobody in the build can hear: everything here is measured.

import { gainDbOf } from "./levels.mjs";

export const RATE = 48000;
// Numbers the config does not hold; each is a starting number of this command and is written in every record.
export const OWN = {
  edgeFadeSeconds: 0.005, // the least fade at a start, a stop and a loop's cut, so that nothing clicks
  endFadeSeconds: 0.01, // the fade at the end of the take
  // M40 (b), the mixer follows the page. The page places a sound with the browser's head model; the mixer
  // splits it between the ears by equal power, which gives less to the two ears together. `placedDb` is the
  // one gain on every placed row, left and right alike, that brings a tone straight ahead (Sal's mouth) to the
  // page's figure, both ears together. `placeTrims` holds one more gain for each fixed place that still stood
  // more than 1.0 dB from the page after it; a trim holds at that place only (within `placeReachM` of `at`).
  // MEASURED by `npm run places` against the page's column (tools/places.mjs), Dec 2, 2026, one tone at
  // 1000 Hz: with no gain the mixer read 0.00 dB at Sal's mouth where the page reads +1.55 (STATED), so the
  // one gain is 1.55. With it alone the page less the mixer read: Sal 0.00, Donnie -0.18, Vince -0.18, the
  // radio's shelf -1.07, the tape at the shelf -1.06, the fan -4.53, the neon -2.78, the street -0.07, the
  // middle of the felt +0.97. So three places have a trim, and each then reads within 0.01 dB of the page.
  // Nobody has heard either player. tests/tools.places.test.ts holds every figure here.
  placedDb: 1.55,
  placeReachM: 0.02,
  placeTrims: [
    { place: "the radio's shelf", at: [-0.99, 0.98, -0.89], db: -1.07 },
    { place: "the fan", at: [-0.8, 2.1, -1.45], db: -4.53 },
    { place: "the neon", at: [1.27, 1.83, -2.77], db: -2.78 },
  ],
};

/**
 * The gain, in dB, the mixer lays on a placed row, both ears alike, so that the two ears together read what
 * the page's do (M40 (b)): OWN.placedDb, and the trim of the fixed place the row is at, if it is at one.
 * A row with no place gets none. Pure.
 */
export const placedDbOf = (at, own = OWN) => {
  if (!at) return 0;
  const trim = own.placeTrims.find((t) => Math.hypot(at[0] - t.at[0], at[1] - t.at[1], at[2] - t.at[2]) <= own.placeReachM);
  return own.placedDb + (trim ? trim.db : 0);
};

/**
 * The two ways a row with no place is played (M40 (a), and the lead's ruling B101).
 * "middle": the caller took the place away (a sampler, a dry file of test talking): the one channel sits in
 *   the middle at 0.7071 a side, so the two ears together hold the file's own level.
 * "page": the row has no place in the take, and the page plays its file as it is, each channel at 1. The
 *   mixer has one channel of every file (the mean of the file's two), so it gives that mean at 1 a side:
 *   the fold M40 (a) allows. What it costs against the page is in `NO_PLACE.foldUnderThePage`.
 */
export const NO_PLACE = {
  middle: { each: Math.SQRT1_2, words: "the caller took the place away: one channel in the middle at 0.7071 a side (the lead's ruling B101)" },
  page: { each: 1, words: "no place in the take: the file's two channels folded to their mean, at 1 a side (the fold M40 (a) allows)" },
  foldUnderThePage: { db: -0.15, on: "bed.room_tone, the one row of the take review.hand that has no place", words: "MEASURED on its shipped file (Dec 2, 2026): the two ears together, plain energy, the mean of the two channels at 1 a side less the two channels each at 1 (they correlate 0.93). In loudness (BS.1770, two channels) the fold reads 0.12 dB under. The manager's own rough figure was 0.15 dB (M40 (a))." },
};

/** A row of the log with the plain values filled in: play, sound, no place, gain 1, take 0, rate 1. */
export const plainRow = (row) => ({
  tick: row.tick,
  action: row.action ?? "play",
  id: row.id,
  kind: row.kind ?? "sound",
  at: row.at ?? null,
  source: row.source ?? null,
  gain: row.gain ?? 1,
  take: row.take ?? 0,
  rate: row.rate ?? 1,
  loop: row.loop ?? false,
  key: row.key ?? null,
  offsetTicks: row.offsetTicks ?? 0,
  fadeTicks: row.fadeTicks ?? 0,
  // A line the talk started silent (its voice or face file was not loaded at its start, the lead's B2264): the
  // mark is kept so that the mix passes the row over as the page's player does. Absent on every other row.
  ...(row.silent === true ? { silent: true } : {}),
});

/**
 * Why a line the talk started silent is not in the mix (the lead's B8637, Dec 16, 2026; M40 (b), the mixer follows
 * the page). The page's player passes such a row over before anything else (src/sound/player.ts, `play`): no file
 * is started, the key keeps what it had, and with no voice sounding the plain sounds are not turned down for it.
 */
export const SAID_SILENT = "the talk started this line silent (its voice or face file was not loaded at its start): the page's player passes the row over, and so does the mix";
/** Is this the row of a line the talk started silent? The page's own test (src/sound/player.ts: `row.kind === "line" && row.silent`). */
export const saidSilent = (row) => row.kind === "line" && row.silent === true;

// ---- Loudness (ITU-R BS.1770-4) at 48 kHz ----
const SHELF = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] };
const HIGH = { b: [1, -2, 1], a: [-1.99004745483398, 0.99007225036621] };
const biquad = (x, { b, a }) => {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = v;
    y[i] = v;
  }
  return y;
};
export const kWeighted = (samples) => biquad(biquad(samples, SHELF), HIGH);

// ---- The one small speaker of the radio: a narrow band ----
/**
 * The two filters src/sound/player.ts puts after a row of the radio: a `highpass` at the low number and a
 * `lowpass` at the high one, each a BiquadFilterNode left at its plain Q of 1 (for these two kinds the Web
 * Audio API reads Q in decibels). The numbers of the band are given by the caller, never kept here.
 */
export const bandFilter = (kind, hz, rate = RATE, q = 1) => {
  const w = (2 * Math.PI * hz) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * Math.pow(10, q / 20));
  const a0 = 1 + alpha;
  const b = kind === "highpass" ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2] : [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
  return { b: b.map((v) => v / a0), a: [(-2 * cos) / a0, (1 - alpha) / a0] };
};
/** One channel through the band [low, high] in hertz. */
export const narrowBand = (samples, [low, high], rate = RATE) => biquad(biquad(samples, bandFilter("highpass", low, rate)), bandFilter("lowpass", high, rate));

/**
 * The loudness of a piece after the band it plays through, as the mixer runs that band (the manager's call M39):
 * { lufs, measure } of `levelLufs` on one channel after `narrowBand`. The list's `lufsAfterBand` is this number,
 * measured once at ship on the shipped file. Pure.
 */
export const lufsAfterBand = (samples, band, rate = RATE) => levelLufs([Float32Array.from(narrowBand(samples, band, rate))], rate);

/** The energy of each 0.4 s block, hopping 0.1 s, summed over the channels (each already K-weighted). */
export const blockEnergies = (weighted, rate = RATE) => {
  const size = Math.round(0.4 * rate);
  const hop = Math.round(0.1 * rate);
  const n = weighted[0].length;
  const out = [];
  for (let start = 0; start + size <= n; start += hop) {
    let e = 0;
    for (const ch of weighted) {
      let s = 0;
      for (let i = start; i < start + size; i++) s += ch[i] * ch[i];
      e += s / size;
    }
    out.push(e);
  }
  return out;
};
const lufsOf = (energy) => (energy > 0 ? -0.691 + 10 * Math.log10(energy) : -Infinity);
const meanOf = (list) => list.reduce((n, v) => n + v, 0) / list.length;

/** Integrated loudness in LUFS of one or two channels, gated as the standard says. -Infinity for silence. */
export const integratedLufs = (channels, rate = RATE) => {
  if (rate !== RATE) throw new Error(`Loudness is measured at ${RATE} Hz, not ${rate}.`);
  const blocks = blockEnergies(channels.map(kWeighted), rate);
  const loud = blocks.filter((e) => lufsOf(e) > -70);
  if (!loud.length) return -Infinity;
  const gate = lufsOf(meanOf(loud)) - 10;
  const kept = loud.filter((e) => lufsOf(e) > gate);
  return kept.length ? lufsOf(meanOf(kept)) : -Infinity;
};

/** The two ways a file's loudness is measured for its level, as the record's `levels` names them. */
export const MEASURES = { gated: "integrated, gated (BS.1770)", whole: "whole file, under one block" };

/**
 * The loudness a file's level is set by: { lufs, measure }. A file of one 0.4 s block or more is measured as
 * `integratedLufs` does. A shorter one has no block to gate: its loudness is the same K-weighted formula over
 * its whole length as one block, with no gate (-0.691 + 10 log10 of the mean square, summed over the channels),
 * so a short bed, voice or piece of music is set by its class like any other (kit/12-SOUND.md, section 8).
 * Silence gives -Infinity either way.
 */
export const levelLufs = (channels, rate = RATE) => {
  if (rate !== RATE) throw new Error(`Loudness is measured at ${RATE} Hz, not ${rate}.`);
  const n = channels[0].length;
  if (n >= Math.round(0.4 * rate)) return { lufs: integratedLufs(channels, rate), measure: MEASURES.gated };
  if (!n) return { lufs: -Infinity, measure: MEASURES.whole };
  let e = 0;
  for (const ch of channels.map(kWeighted)) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += ch[i] * ch[i];
    e += sum / n;
  }
  return { lufs: lufsOf(e), measure: MEASURES.whole };
};

const TAPS = 6;
const PHASES = [1, 2, 3].map((p) => {
  const h = [];
  for (let k = -TAPS + 1; k <= TAPS; k++) {
    const t = k - p / 4;
    const sinc = Math.sin(Math.PI * t) / (Math.PI * t);
    h.push(sinc * (0.5 + 0.5 * Math.cos((Math.PI * t) / TAPS)));
  }
  return h;
});
/** The true peak in dB of full scale: the samples and three points between each pair, by a short sinc. */
export const truePeakDb = (channels) => {
  let top = 0;
  for (const x of channels) {
    for (let i = 0; i < x.length; i++) {
      const v = Math.abs(x[i]);
      if (v > top) top = v;
    }
  }
  if (top === 0) return -Infinity;
  let peak = top;
  for (const x of channels) {
    for (let i = TAPS; i < x.length - TAPS; i++) {
      if (Math.abs(x[i]) < 0.25 * peak && Math.abs(x[i + 1]) < 0.25 * peak) continue;
      for (const h of PHASES) {
        let s = 0;
        for (let k = 0; k < 2 * TAPS; k++) s += x[i + k - TAPS + 1] * h[k];
        if (Math.abs(s) > peak) peak = Math.abs(s);
      }
    }
  }
  return 20 * Math.log10(peak);
};

// ---- The room ----
const COMBS = [1687, 1601, 2053, 2251];
const ALLPASS = [347, 113];
/** A small fixed room: four combs and two all-passes, dying away by 60 dB in `seconds`. One channel in, one out. */
export const reverbOf = (x, seconds, rate = RATE) => {
  const out = new Float32Array(x.length);
  if (!(seconds > 0)) return out;
  for (const d of COMBS) {
    const g = 10 ** ((-3 * d) / (seconds * rate));
    const line = new Float32Array(d);
    let p = 0;
    for (let i = 0; i < x.length; i++) {
      const y = line[p];
      line[p] = x[i] + y * g;
      p = p + 1 === d ? 0 : p + 1;
      out[i] += y / COMBS.length;
    }
  }
  for (const d of ALLPASS) {
    const g = 0.7;
    const line = new Float32Array(d);
    let p = 0;
    for (let i = 0; i < out.length; i++) {
      const delayed = line[p];
      const v = out[i] + delayed * g;
      line[p] = v;
      p = p + 1 === d ? 0 : p + 1;
      out[i] = delayed - v * g;
    }
  }
  return out;
};

// The room of M36 (kit/addenda/010): two ears, given by the game's own roomEars of src/sound/room.ts. A feed
// of one channel is folded with each ear. The fold below is this file's own, for when the game gives none.
const fft = (re, im, inverse) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const a = re[i]; re[i] = re[j]; re[j] = a;
      const b = im[i]; im[i] = im[j]; im[j] = b;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len >> 1; k++) {
        const x = i + k, y = x + (len >> 1);
        const tr = re[y] * cr - im[y] * ci, ti = re[y] * ci + im[y] * cr;
        re[y] = re[x] - tr; im[y] = im[x] - ti;
        re[x] += tr; im[x] += ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
};

/** One channel folded with one answer of the room, cut to the feed's length. In blocks, so a long feed costs no more memory than a short one. Pure. */
export const foldOne = (feed, answer) => {
  const out = new Float32Array(feed.length);
  const m = answer.length;
  if (!m || !feed.length) return out;
  let size = 1;
  while (size < 2 * m) size <<= 1;
  const block = size - m + 1;
  const ar = new Float64Array(size), ai = new Float64Array(size);
  ar.set(answer);
  fft(ar, ai, false);
  const xr = new Float64Array(size), xi = new Float64Array(size);
  for (let from = 0; from < feed.length; from += block) {
    const to = Math.min(feed.length, from + block);
    let any = false;
    for (let i = from; i < to && !any; i++) any = feed[i] !== 0;
    if (!any) continue; // a block of silence gives silence
    xr.fill(0); xi.fill(0);
    for (let i = from; i < to; i++) xr[i - from] = feed[i];
    fft(xr, xi, false);
    for (let i = 0; i < size; i++) {
      const r = xr[i] * ar[i] - xi[i] * ai[i];
      xi[i] = xr[i] * ai[i] + xi[i] * ar[i];
      xr[i] = r;
    }
    fft(xr, xi, true);
    const end = Math.min(feed.length, from + size);
    for (let i = from; i < end; i++) out[i] += xr[i - from];
  }
  return out;
};

/** The feed folded with the room's two ears: { left, right }, each of the feed's length (M36). Pure. */
export const foldOf = (feed, ears) => ({ left: foldOne(feed, ears.left), right: foldOne(feed, ears.right) });

/**
 * Equal power in the listener's horizontal plane. With no head turn this is world XZ, facing -z.
 * A sound with no place: `noPlace` says which of the two ways it is played (NO_PLACE, above).
 */
export const placeOf = (at, listener, referenceM = null, noPlace = "middle", q = null) => {
  if (!at) {
    if (noPlace !== "middle" && noPlace !== "page") throw new Error(`A row with no place is played "middle" or "page" (NO_PLACE of tools/lib/mixer.mjs), never "${noPlace}".`);
    return { left: NO_PLACE[noPlace].each, right: NO_PLACE[noPlace].each, distanceM: null, fall: 1 };
  }
  // A placed sound is as loud as its file at the reference distance and falls as 1/distance beyond it. The
  // distance is the game's own, TUNING.pannerRefDistanceM of src/sound/tuning.ts: never a number of tools/.
  if (!Number.isFinite(referenceM)) throw new Error("A placed sound needs its reference distance: referenceDistanceM, the game's own TUNING.pannerRefDistanceM of src/sound/tuning.ts. It is never a number of tools/.");
  const dx = at[0] - listener[0];
  const dy = at[1] - listener[1];
  const dz = at[2] - listener[2];
  const distanceM = Math.hypot(dx, dy, dz);
  // Project the world offset onto the head's right and back axes. Only the
  // direct split turns: distance and the fixed-place calibration stay in world space.
  let right = dx, back = dz;
  if (Array.isArray(q) && q.length === 4 && q.every(Number.isFinite)) {
    const length = Math.hypot(q[0], q[1], q[2], q[3]);
    if (length > 0 && Number.isFinite(length)) {
      const x = q[0] / length, y = q[1] / length, z = q[2] / length, w = q[3] / length;
      right = dx * (1 - 2 * (y*y + z*z)) + dy * 2 * (x*y + z*w) + dz * 2 * (x*z - y*w);
      back = dx * 2 * (x*z + y*w) + dy * 2 * (y*z - x*w) + dz * (1 - 2 * (x*x + y*y));
    }
  }
  const flat = Math.hypot(right, back);
  const pan = flat > 1e-9 ? right / flat : 0; // -1 hard left, +1 hard right
  const angle = ((pan + 1) * Math.PI) / 4;
  return { left: Math.cos(angle), right: Math.sin(angle), distanceM, fall: Math.min(1, referenceM / Math.max(distanceM, 1e-9)) };
};

/** The test click the room is measured with: a tone of `hz` for `seconds` at `db` dBFS. A starting choice of this command. */
export const CLICK = { hz: 1000, seconds: 0.005, db: -6 };

/** The energy of the room's tail against the dry click's, in decibels, for a room of `seconds` fed at `sendDb`. Pure. */
export const roomTailOverDryDb = (seconds, sendDb, rate = RATE) => {
  const x = new Float32Array(Math.round((seconds * 3 + 1) * rate));
  const n = Math.round(CLICK.seconds * rate);
  const a = 10 ** (CLICK.db / 20);
  for (let i = 0; i < n; i++) x[i] = a * Math.sin((2 * Math.PI * CLICK.hz * i) / rate);
  const tail = reverbOf(x, seconds, rate);
  const g = 10 ** (sendDb / 20);
  let dry = 0, wet = 0;
  for (let i = 0; i < x.length; i++) {
    dry += x[i] * x[i];
    wet += tail[i] * g * tail[i] * g;
  }
  return 10 * Math.log10(wet / dry);
};

/** Where a number of a row's level came from, for the record. */
export const FROM = { listed: "listed", measured: "measured, not listed", listedAfterBand: "listed, after its band (lufsAfterBand)", measuredAfterBand: "measured after its band, not listed", listedFold: "listed, the one-channel fold's (foldLufs)" };

/**
 * The list's numbers of a piece as THIS player plays the row (the manager's call M42, the lead's ruling B115).
 * A piece of the list that says `lufsChannels: 2` has its `lufs` read over BOTH channels of its file: that is
 * the loudness of a row with no place played as the page plays it, both channels each at 1 (NO_PLACE.page).
 * Played any other way (in the middle, one channel at 0.7071 a side; or at a place) the sound is the
 * one-channel fold, and its loudness is the list's `foldLufs`. Where the list has none, the fold is measured.
 * A piece without `lufsChannels` comes back as it is.
 */
export const listedAsPlayed = (piece, { placed = false, noPlace = "middle" } = {}) => {
  if (!piece || piece.lufsChannels !== 2) return piece;
  if (!placed && noPlace === "page") return piece;
  const { lufs: _both, lufsChannels: _two, foldLufs, ...rest } = piece;
  return { ...rest, ...(Number.isFinite(foldLufs) ? { lufs: foldLufs, lufsIs: "foldLufs" } : {}) };
};

/**
 * The level of one piece, without mixing anything: its loudness and (for a voice) its peak from the list of
 * what ships where the list has them (`piece`: { lufs?, peakDb?, measure? }), else measured on the samples
 * `samplesOf()` gives (asked for only then); and the gain `gainOf(cls, { lufs, peakDb }, mix)` gives.
 * Returns { class, fileLufs, measure, lufsFrom, filePeakDb, peakFrom, targetLufs, gainDbExact, gain, heldDb }.
 * `heldDb` is how far under its level a voice is kept by its own peak (0 when it is not).
 */
export const levelOf = (cls, piece, samplesOf, mix, gainOf = gainDbOf, through = null) => {
  // `through` is { band, id } for a row that plays through a band (the radio's speaker, the tape's). Such a row
  // is levelled by its loudness AFTER that band (the manager's call M39): the list's lufsAfterBand. A row of the
  // list without that number stops the mix. A file that is not of the list is measured after its band here.
  const band = cls !== "sound" && through?.band ? through.band : null;
  const target = cls === "voice" ? mix.voiceLufs : cls === "bed" ? mix.voiceLufs - mix.bedsBelowVoiceDb : cls === "radio" ? mix.voiceLufs - mix.radioBelowVoiceDb : null;
  let lufs = null, measure = null, lufsFrom = null, peakDb = null, peakFrom = null;
  if (cls !== "sound") {
    if (band && Number.isFinite(piece?.lufsAfterBand)) {
      lufs = piece.lufsAfterBand;
      measure = piece.measure ?? null;
      lufsFrom = FROM.listedAfterBand;
    } else if (band && piece && (Number.isFinite(piece.lufs) || piece.listed === true)) {
      throw new Error(`The row ${through.id ?? "(no id)"} plays through a band (${band[0]} to ${band[1]} Hz) and the list gives it no lufsAfterBand. A piece that plays through a band is levelled by its loudness after that band (the manager's call M39); the number is measured once at ship (npm run sound -- ship) and never guessed here.`);
    } else if (band) {
      const m = lufsAfterBand(samplesOf(), band);
      lufs = m.lufs;
      measure = m.measure;
      lufsFrom = FROM.measuredAfterBand;
    } else if (Number.isFinite(piece?.lufs)) {
      lufs = piece.lufs;
      measure = piece.measure ?? null;
      lufsFrom = piece.lufsIs === "foldLufs" ? FROM.listedFold : FROM.listed;
    } else {
      const m = levelLufs([samplesOf()]);
      lufs = m.lufs;
      measure = m.measure;
      lufsFrom = FROM.measured;
    }
  }
  if (cls === "voice") {
    if (Number.isFinite(piece?.peakDb)) {
      peakDb = piece.peakDb;
      peakFrom = FROM.listed;
    } else {
      peakDb = truePeakDb([samplesOf()]);
      peakFrom = FROM.measured;
    }
  }
  // The rule answers with a number (tools/lib/levels.mjs) or with { gainDb, ... } (src/sound/levels.ts): both are read.
  const answer = gainOf(cls, { lufs: Number.isFinite(lufs) ? lufs : undefined, peakDb: Number.isFinite(peakDb) ? peakDb : undefined }, mix);
  const db = typeof answer === "number" ? answer : answer.gainDb;
  const heldDb = cls === "voice" && Number.isFinite(lufs) ? Math.max(0, mix.voiceLufs - lufs - db) : 0;
  return { class: cls, fileLufs: lufs, measure, lufsFrom, filePeakDb: peakDb, peakFrom, targetLufs: target, gainDbExact: db, gain: gainDb(db), heldDb, ...(band ? { band, beforeBandLufs: Number.isFinite(piece?.lufs) ? piece.lufs : null } : {}) };
};

/** Which level rule a row falls under: a voice, a bed, the radio or tape, or a plain sound. */
export const classOf = (row, bedIds = new Set()) => (row.kind === "line" ? "voice" : row.kind === "music" ? "radio" : bedIds.has(row.id) ? "bed" : "sound");

// B15833: the two rows of Play, not the hand on the buttons or a sound
// merely placed at the same machine. A bought deck can have its own source.
const deckPlay = (r) =>
  (r.key === "boombox.tape" && r.id === "tape.donnie" && r.kind === "music" && !r.loop) ||
  (r.key === "boombox.hiss" && r.id === "tape.hiss" && r.kind === "sound" && r.loop);

// A static loop may already have given up its key. Keep the old envelope
// through Play; from the value standing there, reach zero over the least
// fall, or on the earlier zero already written. Never advance an old stop.
const staticHandoff = (v, press, perTick, least, rise) => {
  const start = v.startTick * perTick;
  const fall = Math.max(least, v.fadeOutTicks * perTick);
  const zero = v.endTick === null ? Infinity : v.endTick * perTick + fall;
  if (press >= zero) return null;
  const standing = Math.min(1, (press - start) / rise) * Math.min(1, (zero - press) / fall);
  return { press, standing, originalZero: zero, zero: Math.min(zero, press + least) };
};

/**
 * The playing sounds of a log: every `play` with where it ends and how its gain and place change.
 * Returns { voices, notes, silent }. A `stop` or `set` whose key names nothing playing is a note, never a failure.
 * `silent`: the `play` rows of lines the talk started silent (saidSilent), in the log's order. Such a row is no
 * playing sound: it ends nothing on its key and gives no span to the turn under a voice, as on the page.
 */
export const voicesOf = (events, ticks, trackOf = null) => {
  const rows = events.map(plainRow).map((r, i) => ({ ...r, order: i })).sort((a, b) => a.tick - b.tick || a.order - b.order);
  const voices = [];
  const notes = [];
  const silent = [];
  const playing = new Map();
  // The page gives a registered load a private key. Keep the persistent row
  // a one-shot here too. Never tie the door to a button or a hiss-only stop.
  let door = null;
  for (const r of rows) {
    // A row before tick 0 began before the stretch being mixed (a take of the game starts inside a night):
    // it is followed like any other, and what is left of its sound at tick 0 is heard.
    if (r.tick > ticks) {
      notes.push({ tick: r.tick, id: r.id, note: "after the take's end; left out" });
      continue;
    }
    const load = r.id === "tape.load" && r.kind === "sound" && !r.loop && !r.key && r.action === "play";
    if (door && (load || (deckPlay(r) && r.kind === "music" &&
        (r.action === "stop" ? r.source === door.row.source : r.action === "play" && r.source !== door.row.source)))) {
      door.endTick = r.tick;
      door.fadeOutTicks = r.fadeTicks;
      door = null;
    }
    if (r.action === "play") {
      if (saidSilent(r)) {
        silent.push(r);
        continue;
      }
      if (r.key && playing.has(r.key)) playing.get(r.key).endTick = r.tick;
      const v = { row: r, startTick: r.tick, endTick: null, fadeOutTicks: 0, changes: [{ tick: r.tick, gain: r.gain, at: r.at }] };
      const track = trackOf?.(r);
      if (track) v.track = track;
      voices.push(v);
      if (load) door = v;
      if (r.key) playing.set(r.key, v);
    } else if (r.action === "stop" || r.action === "set") {
      const v = r.key ? playing.get(r.key) : null;
      if (!v) {
        notes.push({ tick: r.tick, id: r.id, note: `${r.action} with ${r.key ? `key ${r.key}` : "no key"}: nothing is playing under it` });
        continue;
      }
      if (r.action === "stop") {
        v.endTick = r.tick;
        v.fadeOutTicks = r.fadeTicks;
        playing.delete(r.key);
      } else {
        const last = v.changes[v.changes.length - 1];
        // A level-only set has no new place. Keep the original set for the
        // tracker so it can distinguish that case from an explicit handoff.
        v.changes.push({ tick: r.tick, gain: r.gain ?? last.gain, at: r.at ?? last.at, ...(v.track ? { set: r } : {}) });
      }
    } else notes.push({ tick: r.tick, id: r.id, note: `action ${r.action} is not play, stop or set; left out` });
  }
  return { voices, notes, silent };
};

const gainDb = (dbValue) => 10 ** (dbValue / 20);

/**
 * Where one line sounds, in seconds from tick 0, as the live player counts it (src/sound/player.ts): from the
 * tick of its `play` row to the end of its decoded file, or to the tick of its `stop` row (or of the next
 * `play` on its key) where that comes first. Not the checked start and end of the sound inside the file.
 * `v` is a playing sound of voicesOf; `fileSeconds` the length of its decoded file. Pure.
 */
export const lineSpanOf = (v, fileSeconds, tickHz) => {
  const r = v.row;
  const fromSeconds = v.startTick / tickHz;
  const natural = r.loop ? Infinity : fromSeconds + (fileSeconds - r.offsetTicks / tickHz) / r.rate;
  return { fromSeconds, toSeconds: v.endTick !== null ? Math.min(v.endTick / tickHz, natural) : natural };
};

/**
 * The gain of the plain sounds over time while lines sound (the manager's call M35), as the live player
 * makes it: 1 with no line, 10 ** (-depthDb / 20) under a line. Each time the first line starts or the last
 * one ends, the gain goes from where it then stands to its new value in a straight line of the gain's value
 * over `rampSeconds` (the player's cancelAndHoldAtTime, then linearRampToValueAtTime). Lines that touch or
 * overlap count as one. Pure: no number of its own.
 * Returns { depthDb, rampSeconds, spans: [{ fromSeconds, toSeconds }], points: [{ seconds, gain }],
 * gainAt(seconds), gainDbAt(seconds) }; seconds are from tick 0 and may be under 0.
 */
export const duckOf = ({ spans, depthDb, rampSeconds }) => {
  if (!(depthDb >= 0) || !(rampSeconds >= 0)) throw new Error("The turn under a voice needs its depth (mix.voiceOverRestMinDb) and its ramp (TUNING.duckSeconds of src/sound/tuning.ts): it is never a number of tools/.");
  const low = gainDb(-depthDb);
  const merged = [];
  for (const x of [...spans].filter((x) => x.toSeconds > x.fromSeconds).sort((a, b) => a.fromSeconds - b.fromSeconds)) {
    const last = merged[merged.length - 1];
    if (last && x.fromSeconds <= last.toSeconds) last.toSeconds = Math.max(last.toSeconds, x.toSeconds);
    else merged.push({ fromSeconds: x.fromSeconds, toSeconds: x.toSeconds });
  }
  const points = [];
  const gainAt = (seconds) => {
    if (!points.length || seconds <= points[0].seconds) return 1;
    let lo = 0, hi = points.length - 1;
    if (seconds >= points[hi].seconds) return points[hi].gain;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].seconds <= seconds) lo = mid;
      else hi = mid;
    }
    const a = points[lo], b = points[hi];
    return b.seconds > a.seconds ? a.gain + ((b.gain - a.gain) * (seconds - a.seconds)) / (b.seconds - a.seconds) : b.gain;
  };
  const turn = (seconds, target) => {
    const from = gainAt(seconds);
    while (points.length && points[points.length - 1].seconds > seconds) points.pop(); // a ramp still on its way is cut where it stands
    points.push({ seconds, gain: from }, { seconds: seconds + rampSeconds, gain: target });
  };
  for (const x of merged) {
    turn(x.fromSeconds, low);
    if (Number.isFinite(x.toSeconds)) turn(x.toSeconds, 1);
  }
  return { depthDb, rampSeconds, spans: merged, points, gainAt, gainDbAt: (seconds) => 20 * Math.log10(gainAt(seconds)) };
};

/**
 * The mix. `load(row)` gives one channel of samples at RATE for a row, or null when its file is not there:
 * the row is then logged and skipped. `listener(tick)` is where the player's head is.
 * Optional trackOf(play) gives one source's set(row) and at(localTick, stopTick), or null.
 */
export const renderMix = ({ events, gestures = [], ticks, tickHz, mix, load, listener = () => [0, 0, 0], trackOf = null, bedIds = new Set(), reverb = true, speakerBand = () => null, listed = () => null, gainOf = gainDbOf, room = null, referenceDistanceM = null, classOfRow = classOf, fallsWithDistance = (cls) => cls === "sound", duck = null, noPlace = "middle", placedDb = placedDbOf, aboveDb = () => 0, leastFadeSeconds = null }) => {
  // `leastFadeSeconds` is the live player's least fade (the lead's B3613 (3)): TUNING.stopFadeSeconds of
  // src/sound/tuning.ts, over which the page ends a sound whose key is stopped or taken again and brings a loop
  // in, where the row asks for less (src/sound/player.ts). The number is the caller's, the page's own; nothing of
  // it is kept here. Not given: the mixer's own edge alone, as before. A start that is no loop keeps the edge.
  if (leastFadeSeconds !== null && !(leastFadeSeconds >= 0)) throw new Error("The least fade is a number of seconds: TUNING.stopFadeSeconds of src/sound/tuning.ts (leastFadeArgs of tools/mix.mjs).");
  // `aboveDb(row, class)` is what a row is played over its class's level, in dB: the tape over the radio (the
  // lead's B107). The number is the caller's, the page's own; nothing of it is kept here. 0 for every other row.
  // `noPlace` is how a row with no place is played: "middle" or "page" (NO_PLACE, above). `placedDb(at)` is the
  // gain in dB on a placed row, both ears alike (M40 (b)); it is laid on after the room is fed, as the page's
  // head model sits after the room's feed. The split between the ears stays equal power.
  if (noPlace !== "middle" && noPlace !== "page") throw new Error(`A row with no place is played "middle" or "page" (NO_PLACE of tools/lib/mixer.mjs), never "${noPlace}".`);
  const placedAt = (at, tick, db = at ? placedDb(at) : 0) => {
    const head = listener(tick);
    const p = placeOf(at, head.p ?? head, referenceDistanceM, noPlace, head.q);
    if (!Number.isFinite(db)) throw new Error("The gain on a placed row is a number of decibels: placedDbOf of tools/lib/mixer.mjs.");
    const lift = Math.pow(10, db / 20);
    return { ...p, left: p.left * lift, right: p.right * lift, placedDb: db };
  };
  let rowsWithNoPlace = 0;
  // `room` is the room of M36 (kit/addenda/010, section 3.6): { ears: { left, right }, fold(feed, ears) }, the
  // game's own roomEars and roomFold of src/sound/room.ts. With it a sound is sent to the room BEFORE it is
  // placed and before its fall with distance, and the room gives back its two ears, added at 1: no send.
  // The mixer has no room of its own (the older one, one channel for both ears at a send, went out after join 30):
  // a mix that asks for the room and hands none throws.
  if (room && (!(room.ears?.left?.length > 0) || room.ears.left.length !== room.ears?.right?.length)) throw new Error("The room of M36 needs its two ears, of one length: roomEars of src/sound/room.ts. They are never made in tools/.");
  if (!room && reverb && mix.roomReverbSeconds > 0) throw new Error("The room needs its two ears: `room`, the game's own roomEars of src/sound/room.ts (roomArgsOf of tools/mix.mjs). The mixer has no room of its own.");
  const perTick = RATE / tickHz;
  if (!Number.isInteger(perTick)) throw new Error(`${RATE} samples a second do not divide evenly by ${tickHz} ticks.`);
  const length = ticks * perTick;
  // `duck` is the turn under a voice (M35): { depthDb, rampSeconds, turned(row), off }. The rows it names are the
  // plain sounds: they are mixed on a bus of their own, so that one gain can be laid on all of them and on what
  // they send to the room, as the live player's effects bus does. With `off` they are kept apart and not turned.
  // `duck.furtherDb(row)` (B8650, left out: none) names a plain sound that stands that many dB further down under
  // a voice than the others (the game's own furtherUnderVoiceDb of src/sound/levels.ts): such rows are laid on a
  // bus of their own for each number, turned by depthDb plus it over the same spans, and then joined to the plain
  // sounds, so every measure of "the plain sounds" has them in it. With no voice sounding they are as they were.
  if (duck && duck.furtherDb !== undefined && typeof duck.furtherDb !== "function") throw new Error("furtherDb of the turn under a voice is a function of a row (furtherUnderVoiceDb of src/sound/levels.ts).");
  if (duck && (typeof duck.turned !== "function" || !(duck.depthDb >= 0) || !(duck.rampSeconds >= 0))) throw new Error("The turn under a voice needs turned(row), depthDb (mix.voiceOverRestMinDb) and rampSeconds (TUNING.duckSeconds of src/sound/tuning.ts).");
  const pair = () => [new Float32Array(length), new Float32Array(length)];
  const bus = { voice: pair(), rest: pair(), plain: duck ? pair() : null };
  const send = { voice: new Float32Array(length), rest: new Float32Array(length), plain: duck ? new Float32Array(length) : null };
  // Only allocate for real deck music and speech together. Keep its dry pair and mono send
  // separate until the complete list of audible line spans (including later cuts) is known.
  let tapeMusic = null;
  /** The plain sounds turned further under a voice, by their number of dB: { pair, send, rows }. */
  const further = new Map();
  const furtherOf = (db) => {
    if (!further.has(db)) further.set(db, { pair: pair(), send: new Float32Array(length), rows: 0 });
    return further.get(db);
  };
  const lines = [];
  const ownTops = new Map();
  // Exclusive dry end by played ordinal. A later use of the key can outlast the file.
  const dryVoiceEnds = [];
  let turnedRows = 0;
  const { voices, notes, silent: saidSilentRows } = voicesOf(events, ticks, trackOf);
  // These are reader-owned voices, never fields accepted on a log row.
  voices.push(...gestures);
  const edge = Math.max(1, Math.round(OWN.edgeFadeSeconds * RATE));
  // The least fall of a sound whose key is stopped or taken again, and the least rise of a loop: the page's number where it is handed in.
  const least = leastFadeSeconds === null ? edge : Math.max(edge, Math.round(leastFadeSeconds * RATE));
  const presses = voices.filter((v) => deckPlay(v.row)).map((v) => v.startTick * perTick);
  let staticZero = -Infinity;
  const played = [];
  const skipped = [];
  // A line said silent is skipped whole, with its own reason: its file is never asked for (it may well be there).
  for (const r of saidSilentRows) skipped.push({ tick: r.tick, id: r.id, kind: r.kind, take: r.take, why: SAID_SILENT });
  const levels = new Map();
  // B8650: with no voice among the rows nothing is turned, and a row with a further number is laid with the plain
  // sounds as before: the no-voice mix is the mix it was, sample for sample.
  const anyVoice = voices.some((v) => classOfRow(v.row, bedIds) === "voice");
  for (const v of voices) {
    const r = v.row;
    const written = v.startTick * perTick;
    const start = deckPlay(r) ? Math.max(written, staticZero) : written;
    // A stop or a replacement before the deferred attack cancels it whole.
    // The press still took the radio down. Do not defer the stop itself.
    if (start > written && (start >= length || (v.endTick !== null && v.endTick * perTick <= start))) continue;
    // Stopped before the stretch begins: nothing of it is heard, and its file is not asked for.
    const stoppedDoor = r.id === "tape.load" && r.kind === "sound" && !r.loop && !r.key && v.endTick !== null;
    if (!stoppedDoor && v.endTick !== null && v.endTick * perTick + Math.max(least, v.fadeOutTicks * perTick) <= 0) {
      // A line stopped just before the stretch: the plain sounds may still be on their way back up at tick 0.
      if (classOfRow(r, bedIds) === "voice") lines.push({ tick: r.tick, id: r.id, fromSeconds: v.startTick / tickHz, toSeconds: v.endTick / tickHz, heard: false });
      continue;
    }
    const samples = load(r);
    if (!samples || !samples.length) {
      skipped.push({ tick: r.tick, id: r.id, kind: r.kind, take: r.take, why: samples ? "its file is empty" : "its file is not there" });
      continue;
    }
    // A later Stop cannot lengthen a finished load. Resolve after loading so
    // that an absent file is still counted exactly as it was without a key.
    if (stoppedDoor) {
      const frames = Math.floor((samples.length - r.offsetTicks * perTick) / r.rate);
      if ((v.endTick - v.startTick) * perTick >= frames) {
        v.endTick = null;
        v.fadeOutTicks = 0;
      } else if (v.endTick === v.startTick || v.endTick * perTick + Math.max(least, v.fadeOutTicks * perTick) <= 0) continue;
    }
    const cls = classOfRow(r, bedIds);
    const levelKey = `${r.kind}|${r.id}|${r.take}`;
    const band = speakerBand(r);
    if (!levels.has(levelKey)) {
      // The list's loudness as this row is played: a number read over both channels is for a row with no place played as the page plays it (M42).
      const l = levelOf(cls, listedAsPlayed(listed(r), { placed: !!r.at, noPlace }), () => samples, mix, gainOf, band ? { band, id: r.id } : null);
      const more = aboveDb(r, cls);
      if (!Number.isFinite(more)) throw new Error("What a row is played over its class's level is a number of decibels (aboveDb).");
      levels.set(levelKey, more ? { ...l, gainDbExact: l.gainDbExact + more, gain: l.gain * Math.pow(10, more / 20), targetLufs: l.targetLufs === null ? null : l.targetLufs + more, aboveItsClassDb: more } : l);
    }
    const fileGain = levels.get(levelKey).gain;
    const natural = r.loop ? Infinity : Math.floor((samples.length - r.offsetTicks * perTick) / r.rate);
    // A private interruption releases the feed, not the room. A seat
    // change has zero release; a speech ramp never runs beyond the file.
    const release = v.releaseFrames === undefined ? Math.max(least, v.fadeOutTicks * perTick)
      : Math.max(0, Math.min(v.releaseFrames, start + natural - v.endTick * perTick));
    const oldEnd = Math.min(length, v.endTick !== null ? v.endTick * perTick + release : start + natural,
      stoppedDoor ? start + natural : Infinity);
    const fadeIn = Math.max(r.loop ? least : edge, r.fadeTicks * perTick);
    const fadeOut = v.endTick !== null ? release : oldEnd === length ? Math.max(edge, v.fadeOutTicks * perTick) : edge;
    let handoff = null;
    if (r.id === "bed.radio_static" && r.key === r.id && r.loop && r.kind === "sound") {
      const press = presses.find((n) => n >= written);
      if (press !== undefined) handoff = staticHandoff(v, press, perTick, least, fadeIn);
      if (handoff) {
        // An unstarted rise (including same-tick replay) has no tail to wait for.
        if (!handoff.standing || !r.gain) continue;
        staticZero = Math.max(staticZero, handoff.zero);
      }
    }
    const end = handoff ? Math.min(length, handoff.zero) : oldEnd;
    // A clip boundary is not a stop. Do not backdate the fall when the
    // recorded stretch ends before the original static fade would finish.
    const fallEnd = handoff ? handoff.originalZero : oldEnd;
    const turned = duck !== null && cls !== "voice" && duck.turned(r) === true;
    const moreDb = turned && !duck.off && duck.furtherDb ? duck.furtherDb(r) : 0;
    if (!(moreDb >= 0)) throw new Error(`furtherDb of the turn under a voice gave ${moreDb} for ${r.id}: it is 0 or more dB.`);
    const deep = moreDb > 0 && anyVoice ? furtherOf(moreDb) : null;
    if (deep) deep.rows++;
    const deck = anyVoice && !duck?.off && duck?.tape?.matches(r);
    if (deck) {
      tapeMusic ??= { pair: pair(), send: new Float32Array(length), rows: 0 };
      tapeMusic.rows++;
    }
    const out = deck ? tapeMusic.pair : cls === "voice" ? bus.voice : deep ? deep.pair : turned ? bus.plain : bus.rest;
    // The room: the voices, the placed sounds and everything out of the radio's speaker (kit/12, section 8).
    const wet = deck ? tapeMusic.send : cls === "voice" ? send.voice : deep ? deep.send : turned ? send.plain : cls === "sound" || cls === "radio" || band ? send.rest : null;
    if (cls === "voice") lines.push({ tick: r.tick, id: r.id, ...lineSpanOf(v, samples.length / RATE, tickHz), heard: end > 0 });
    // A row out of the speaker is laid down alone first, so that the band can be put on it before its place.
    const n0 = Math.max(0, start);
    // M36's room is fed before the fall with distance: only a class that falls has a feed unlike its sound.
    const beforeFall = room !== null && wet !== null && fallsWithDistance(cls);
    const alone = band && end > n0 ? { s: new Float64Array(end - n0), fed: beforeFall ? new Float64Array(end - n0) : null, left: new Float32Array(end - n0), right: new Float32Array(end - n0) } : null;
    let change = 0;
    let place = placedAt(v.changes[0].at, v.changes[0].tick);
    if (!v.changes[0].at) rowsWithNoPlace++;
    const falls = fallsWithDistance(cls);
    let level = v.changes[0].gain * (falls ? place.fall : 1);
    // Keep the last event's place for the report and its trim for the whole move.
    // Only the direct ears follow the listener and source. Share adjacent endpoints.
    const trackedAt = v.track && ((tick) => placedAt(v.track.at(tick, v.endTick), tick, place.placedDb));
    let from = place, to = place, boundary = v.changes[0].tick * perTick;
    let moving = false, power = 0;
    let left = place.left, right = place.right, fall = place.fall;
    if (end <= 0) continue; // it ran out before the stretch began
    // A voice's own highest sample in the mix and when it is, for the record of what holds a file by its peak.
    let ownTop = 0;
    let ownTopAt = -1;
    let n = Math.max(0, start);
    for (; n < end; n++) {
      while (change + 1 < v.changes.length && v.changes[change + 1].tick * perTick <= n) {
        change++;
        v.track?.set(v.changes[change].set);
        place = placedAt(v.changes[change].at, v.changes[change].tick);
        to = place;
        boundary = v.changes[change].tick * perTick;
      }
      if (n >= boundary) {
        const { at, gain } = v.changes[change];
        const tick = Math.floor(n / perTick);
        // A pre-roll or deferred start can first be heard partway through a later tick.
        if (trackedAt && (n === n0 || n === v.changes[change].tick * perTick)) from = trackedAt(tick);
        else from = boundary === tick * perTick || !at ? to : placedAt(at, tick);
        boundary = at ? (tick + 1) * perTick : Infinity;
        to = trackedAt ? trackedAt(tick + 1) : at ? placedAt(at, tick + 1) : from;
        left = from.left;
        right = from.right;
        fall = from.fall;
        level = gain * (falls ? fall : 1);
        moving = left !== to.left || right !== to.right || (falls && fall !== to.fall);
        if (moving) power = left * left + right * right;
      }
      if (moving) {
        // Normalize the interpolated ear pair to keep equal power, including the placed lift.
        // Never interpolate a set: both endpoints use the same source ID and event gain.
        const t = 1 - (boundary - n) / perTick;
        const l = from.left + (to.left - from.left) * t;
        const rGain = from.right + (to.right - from.right) * t;
        const scale = Math.sqrt(power / (l * l + rGain * rGain));
        left = l * scale;
        right = rGain * scale;
        if (falls) {
          fall = from.fall + (to.fall - from.fall) * t;
          level = v.changes[change].gain * fall;
        }
      }
      let pos = r.offsetTicks * perTick + (n - start) * r.rate;
      if (r.loop) pos %= samples.length;
      const i = Math.floor(pos);
      if (i >= samples.length) break;
      const next = i + 1 < samples.length ? samples[i + 1] : r.loop ? samples[0] : 0;
      const f = pos - i;
      let s = (samples[i] * (1 - f) + next * f) * fileGain * level;
      if (handoff && n >= handoff.press) {
        s *= handoff.standing * (handoff.zero - n) / (handoff.zero - handoff.press);
      } else {
        if (n - start < fadeIn) s *= (n - start) / fadeIn;
        if (fallEnd - n <= fadeOut) s *= (fallEnd - n) / fadeOut;
      }
      // What goes to the room: with M36's room the sound before its fall with distance, else the sound as placed.
      const fed = beforeFall ? s / fall : s;
      if (alone) {
        alone.s[n - n0] = s;
        if (alone.fed) alone.fed[n - n0] = fed;
        alone.left[n - n0] = left;
        alone.right[n - n0] = right;
        continue;
      }
      out[0][n] += s * left;
      out[1][n] += s * right;
      if (wet) wet[n] += fed;
      if (cls === "voice") {
        const a = Math.abs(s) * Math.max(left, right);
        if (a > ownTop) { ownTop = a; ownTopAt = n; }
      }
    }
    if (alone) {
      const narrow = narrowBand(alone.s, band);
      const narrowFed = alone.fed ? narrowBand(alone.fed, band) : narrow;
      for (let i = 0; i < narrow.length; i++) {
        out[0][n0 + i] += narrow[i] * alone.left[i];
        out[1][n0 + i] += narrow[i] * alone.right[i];
        if (wet) wet[n0 + i] += narrowFed[i];
      }
    }
    if (turned) turnedRows++;
    if (cls === "voice") dryVoiceEnds[played.length] = n;
    if (cls === "voice" && ownTopAt >= 0) ownTops.set(`${r.tick}|${r.id}`, { value: ownTop, at: ownTopAt });
    played.push({ tick: r.tick, ...(start > written ? { startSample: start } : {}), id: r.id, kind: r.kind, class: cls, take: r.take, key: r.key, ...(duck ? { turnedUnderAVoice: turned } : {}), seconds: Number(((end - Math.max(0, start)) / RATE).toFixed(4)), fileGainDb: Number((20 * Math.log10(fileGain)).toFixed(2)), gain: v.changes[0].gain, distanceM: place.distanceM === null ? null : Number(place.distanceM.toFixed(3)), ...(place.placedDb ? { placedDb: Number(place.placedDb.toFixed(2)) } : {}), ...(band ? { bandHz: band } : {}) });
  }
  // The turn under a voice: one gain over time on the plain sounds and on what they send to the room.
  const ducked = duck ? duckOf({ spans: lines, depthDb: duck.depthDb, rampSeconds: duck.rampSeconds }) : null;
  let secondsDown = 0;
  /** One gain over time, by the points of a turn, laid on a pair and its feed; returns the seconds it is under 1. */
  const turnDown = (pts, chs, feed) => {
    let down = 0;
    let k = 0;
    for (let n = 0; n < length; n++) {
      const t = n / RATE;
      while (k + 1 < pts.length && pts[k + 1].seconds <= t) k++;
      let g = 1;
      if (pts.length && t > pts[0].seconds) {
        const a = pts[k], b = pts[k + 1];
        g = !b || !(b.seconds > a.seconds) ? a.gain : a.gain + ((b.gain - a.gain) * (t - a.seconds)) / (b.seconds - a.seconds);
      }
      if (g === 1) continue;
      down += 1 / RATE;
      chs[0][n] *= g;
      chs[1][n] *= g;
      feed[n] *= g;
    }
    return down;
  };
  if (ducked && !duck.off) secondsDown = turnDown(ducked.points, bus.plain, send.plain);
  // Same line spans and ramp as the table, independent depth. Fold it back into the
  // non-effects mix before room convolution so the existing tail is never gated.
  if (tapeMusic) {
    const turn = duckOf({ spans: lines, depthDb: duck.tape.depthDb, rampSeconds: duck.rampSeconds });
    turnDown(turn.points, tapeMusic.pair, tapeMusic.send);
    for (let n = 0; n < length; n++) {
      bus.rest[0][n] += tapeMusic.pair[0][n];
      bus.rest[1][n] += tapeMusic.pair[1][n];
      send.rest[n] += tapeMusic.send[n];
    }
  }
  // B8650: the rows turned further, each number by its own turn over the same spans, then joined to the plain sounds.
  const furtherRows = [];
  for (const [db, deep] of further) {
    turnDown(duckOf({ spans: lines, depthDb: duck.depthDb + db, rampSeconds: duck.rampSeconds }).points, deep.pair, deep.send);
    for (let n = 0; n < length; n++) {
      bus.plain[0][n] += deep.pair[0][n];
      bus.plain[1][n] += deep.pair[1][n];
      send.plain[n] += deep.send[n];
    }
    furtherRows.push({ furtherDb: db, depthDb: duck.depthDb + db, rows: deep.rows });
  }
  const names = duck ? ["voice", "rest", "plain"] : ["voice", "rest"];
  if (reverb && mix.roomReverbSeconds > 0 && room) {
    const fold = room.fold ?? foldOf;
    for (const name of names) {
      const back = fold(send[name], room.ears);
      if (back.left.length < length || back.right.length < length) throw new Error("The room gave back less than the feed's length.");
      for (let n = 0; n < length; n++) {
        bus[name][0][n] += back.left[n];
        bus[name][1][n] += back.right[n];
      }
    }
  }
  // The voices over everything else, where a voice sounds: one number over all of it (as before), the same
  // over the plain sounds alone, the share of the 0.4 s blocks with a voice in them that reach
  // mix.voiceOverRestMinDb, and one number for each line over the time it sounds.
  let voiceOverRestDb = null;
  let voiceOverPlainDb = null;
  let blocks = null;
  let lineLevels = [];
  const dbOver = (voice, other) => (other > 0 ? 10 * Math.log10(voice / other) : Infinity);
  if (length >= 0.4 * RATE) {
    const kv = bus.voice.map(kWeighted);
    const kp = duck ? bus.plain.map(kWeighted) : null;
    // Everything else together: the plain sounds are added to the rest here, and only here.
    const kr = bus.rest.map((ch, c) => kWeighted(duck ? ch.map((x, n) => x + bus.plain[c][n]) : ch));
    const ve = blockEnergies(kv);
    const re = blockEnergies(kr);
    const pe = kp ? blockEnergies(kp) : null;
    const where = ve.map((e, i) => i).filter((i) => lufsOf(ve[i]) > -70);
    if (where.length) {
      const voice = meanOf(where.map((i) => ve[i]));
      voiceOverRestDb = dbOver(voice, meanOf(where.map((i) => re[i])));
      if (pe) voiceOverPlainDb = dbOver(voice, meanOf(where.map((i) => pe[i])));
      const min = mix.voiceOverRestMinDb;
      const shareOf = (other) => Number((where.filter((i) => dbOver(ve[i], other[i]) >= min).length / where.length).toFixed(4));
      const lowest = where.reduce((a, i) => (dbOver(ve[i], re[i]) < dbOver(ve[a], re[a]) ? i : a), where[0]);
      blocks = {
        count: where.length, blockSeconds: 0.4, stepSeconds: 0.1, atOrOverDb: min,
        shareOverRest: shareOf(re), ...(pe ? { shareOverPlain: shareOf(pe) } : {}),
        lowestOverRest: { db: Number(dbOver(ve[lowest], re[lowest]).toFixed(2)), fromSeconds: Number((lowest * 0.1).toFixed(1)) },
        insideLines: (() => {
          // The same blocks, less those that reach past a line's start or end (where the room still rings, or the voice has not begun).
          const spans = (ducked ? ducked.spans : duckOf({ spans: lines, depthDb: 0, rampSeconds: 0 }).spans);
          const inside = where.filter((i) => spans.some((x) => x.fromSeconds <= i * 0.1 + 1e-9 && i * 0.1 + 0.4 <= x.toSeconds + 1e-9));
          const share = (other) => (inside.length ? Number((inside.filter((i) => dbOver(ve[i], other[i]) >= min).length / inside.length).toFixed(4)) : null);
          return { count: inside.length, shareOverRest: share(re), ...(pe ? { shareOverPlain: share(pe) } : {}) };
        })(),
        note: "MEASURED: a block counts where the voices in it are over -70 LUFS (the same blocks as voiceOverRestDb); for each, the voices' K-weighted energy over the other's in the same block. insideLines counts only the blocks that lie wholly between a line's first and last instant.",
      };
    }
    const energy = (chs, a, b) => chs.reduce((sum, ch) => { let e = 0; for (let n = a; n < b; n++) e += ch[n] * ch[n]; return sum + e; }, 0);
    const two = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : null);
    lineLevels = lines.filter((l) => l.heard).map((l) => {
      const a = Math.max(0, Math.round(l.fromSeconds * RATE));
      const b = Math.min(length, Math.round(Math.min(l.toSeconds, length / RATE) * RATE));
      const v = b > a ? energy(kv, a, b) : 0;
      // The 0.4 s blocks wholly inside this line, voice or pause alike: how many reach the config's number, and the lowest.
      const mine = ve.map((e, i) => i).filter((i) => l.fromSeconds <= i * 0.1 + 1e-9 && i * 0.1 + 0.4 <= l.toSeconds + 1e-9 && ve[i] > 0);
      const low = mine.length ? mine.reduce((x, i) => (dbOver(ve[i], re[i]) < dbOver(ve[x], re[x]) ? i : x), mine[0]) : null;
      return {
        tick: l.tick, id: l.id, fromSeconds: Number(l.fromSeconds.toFixed(3)), toSeconds: Number(Math.min(l.toSeconds, length / RATE).toFixed(3)),
        overRestDb: v > 0 ? two(dbOver(v, energy(kr, a, b))) : null, ...(kp ? { overPlainDb: v > 0 ? two(dbOver(v, energy(kp, a, b))) : null } : {}),
        blocks: mine.length, blocksAtOrOver: mine.filter((i) => dbOver(ve[i], re[i]) >= mix.voiceOverRestMinDb).length,
        lowestBlock: low === null ? null : { db: two(dbOver(ve[low], re[low])), fromSeconds: Number((low * 0.1).toFixed(1)) },
      };
    });
  }
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  const endFade = Math.min(length, Math.round(OWN.endFadeSeconds * RATE));
  for (let n = 0; n < length; n++) {
    const fade = length - n <= endFade ? (length - n) / endFade : 1;
    left[n] = (bus.voice[0][n] + bus.rest[0][n] + (duck ? bus.plain[0][n] : 0)) * fade;
    right[n] = (bus.voice[1][n] + bus.rest[1][n] + (duck ? bus.plain[1][n] : 0)) * fade;
  }
  // The program: brought to mix.programLufs, then held under mix.truePeakMaxDb.
  const before = { lufs: integratedLufs([left, right]), truePeakDb: truePeakDb([left, right]) };
  let programGainDb = 0;
  let heldByPeak = false;
  if (Number.isFinite(before.lufs)) programGainDb = mix.programLufs - before.lufs;
  if (Number.isFinite(before.truePeakDb) && before.truePeakDb + programGainDb > mix.truePeakMaxDb) {
    // Without a loudness to aim at (a take shorter than one 0.4 s block) the level is left alone unless it peaks.
    programGainDb = mix.truePeakMaxDb - before.truePeakDb - 0.01;
    heldByPeak = true;
  }
  const g = gainDb(programGainDb);
  if (g !== 1) {
    for (let n = 0; n < length; n++) {
      left[n] *= g;
      right[n] *= g;
    }
  }
  const lufs = integratedLufs([left, right]);
  const peak = truePeakDb([left, right]);
  const num = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : null);
  // The highest sample of the mix: when it is, which rows sound there, and how much of it is the voices'.
  // A file that the peak limit holds under mix.programLufs is held by this instant (decision B75).
  let top = -1;
  let topSide = 0;
  let topValue = 0;
  for (let n = 0; n < length; n++) {
    const l = Math.abs(left[n]);
    const r = Math.abs(right[n]);
    if (l > topValue) { topValue = l; top = n; topSide = 0; }
    if (r > topValue) { topValue = r; top = n; topSide = 1; }
  }
  const dbOf = (v) => (Math.abs(v) > 0 ? Number((20 * Math.log10(Math.abs(v))).toFixed(2)) : null);
  let highest = null;
  if (top >= 0) {
    const fade = length - top <= endFade ? (length - top) / endFade : 1;
    const voicePart = bus.voice[topSide][top] * fade * g;
    const restPart = (bus.rest[topSide][top] + (duck ? bus.plain[topSide][top] : 0)) * fade * g;
    const sounding = played.filter((r, i) => {
      const from = Math.max(0, r.startSample ?? r.tick * perTick);
      // highest.voices names direct file ownership, not the shared room return.
      return from <= top && top < (r.class === "voice" ? dryVoiceEnds[i] : from + r.seconds * RATE);
    });
    highest = {
      seconds: Number((top / RATE).toFixed(4)), side: topSide === 0 ? "left" : "right", sampleDb: dbOf(topValue),
      voicesDb: dbOf(voicePart), restDb: dbOf(restPart), byAVoice: Math.abs(voicePart) > Math.abs(restPart),
      voices: sounding.filter((r) => r.class === "voice").map((r) => {
        const own = ownTops.get(`${r.tick}|${r.id}`);
        return { tick: r.tick, id: r.id, ...(own ? { ownHighestDb: dbOf(own.value * g), ownHighestAtSeconds: Number((own.at / RATE).toFixed(4)), itsOwnHighestIsThisSample: own.at === top } : {}) };
      }),
      others: sounding.filter((r) => r.class !== "voice").map((r) => ({ tick: r.tick, id: r.id, class: r.class })),
      voicesAloneTruePeakDb: num(truePeakDb(bus.voice.map((ch) => ch.map((x) => x * g)))),
      note: "MEASURED on the mix after its one gain: the sample furthest from zero (not the true peak, which is read between samples), the voices' part and everything else's part of that one sample, the rows that sound at it (a row sounds to the end of its file, its last silence included; for a voice, its own highest sample before the room and when it is), and the true peak of the voices mixed alone at the same gain.",
    };
  }
  return {
    left,
    right,
    stats: {
      rate: RATE,
      samples: length,
      seconds: length / RATE,
      events: events.length,
      played: played.length,
      skipped: skipped.length,
      silent: !Number.isFinite(peak),
      beforeProgram: { lufs: num(before.lufs), truePeakDb: num(before.truePeakDb) },
      programGainDb: num(programGainDb),
      heldByPeak,
      lufs: num(lufs),
      truePeakDb: num(peak),
      highest,
      room: !(reverb && mix.roomReverbSeconds > 0) ? { on: false } : { on: true, kind: "two ears (M36, kit/addenda/010)", earSamples: room.ears.left.length, feed: "each sound before its place and before its fall with distance; the plain sounds after their turn under a voice", back: "the two ears added at 1, the same wherever the sound is; no send" },
      place: {
        placed: placedDb === placedDbOf ? { placedDb: OWN.placedDb, trims: OWN.placeTrims.map((t) => ({ place: t.place, db: t.db })), words: "a gain on every placed row, both ears alike, after the room is fed; the split between the ears is equal power (M40 (b))" } : { words: "the caller gave its own gain for a placed row" },
        noPlace: { how: noPlace, words: NO_PLACE[noPlace].words, rows: rowsWithNoPlace, ...(noPlace === "page" ? { foldUnderThePage: NO_PLACE.foldUnderThePage } : {}) },
      },
      voiceOverRestDb: voiceOverRestDb === Infinity ? "no other sound under the voices" : num(voiceOverRestDb),
      ...(duck ? { voiceOverPlainDb: voiceOverPlainDb === Infinity ? "no plain sound under the voices" : num(voiceOverPlainDb) } : {}),
      voiceBlocks: blocks,
      ...(tapeMusic ? { tapeUnderVoice: { depthDb: duck.tape.depthDb, rampSeconds: duck.rampSeconds, rows: tapeMusic.rows } } : {}),
      lines: lineLevels,
      duck: duck ? { on: !duck.off, depthDb: duck.depthDb, rampSeconds: duck.rampSeconds, rowsTurned: turnedRows, ...(furtherRows.length ? { further: furtherRows } : {}), lines: lines.length, stretches: ducked.spans.length, secondsDown: Number(secondsDown.toFixed(3)), instants: "a line sounds from the tick of its play row to the end of its decoded file, or to the tick of its stop row: the live player's own instants (src/sound/player.ts)" } : null,
      levels: Object.fromEntries([...levels].map(([k, v]) => [k, { class: v.class, fileLufs: num(v.fileLufs), measure: v.measure, ...(v.lufsFrom ? { lufsFrom: v.lufsFrom } : {}), targetLufs: v.targetLufs, gainDb: num(v.gainDbExact), ...(v.aboveItsClassDb ? { aboveItsClassDb: v.aboveItsClassDb } : {}), ...(v.band ? { band: v.band, beforeBandLufs: num(v.beforeBandLufs), afterBandAndGainLufs: num(v.fileLufs + v.gainDbExact) } : {}), ...(v.class === "voice" ? { filePeakDb: num(v.filePeakDb), peakFrom: v.peakFrom, heldByItsPeakDb: num(v.heldDb) } : {}) }])),
    },
    played,
    skipped,
    notes,
    // For a test: the turn under a voice as it was laid on the plain sounds (duckOf), and the one gain, exact.
    duck: ducked,
    programGain: g,
  };
};

/** 16-bit stereo WAV bytes. Rounded, never dithered: the same samples give the same file. */
export const wavBytes = (left, right, rate = RATE) => {
  const n = left.length;
  const data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0, "ascii");
  data.writeUInt32LE(36 + n * 4, 4);
  data.write("WAVEfmt ", 8, "ascii");
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36, "ascii");
  data.writeUInt32LE(n * 4, 40);
  const to16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(to16(left[i]), 44 + i * 4);
    data.writeInt16LE(to16(right[i]), 46 + i * 4);
  }
  return data;
};
